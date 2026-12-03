import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../services/firebase";
import { readJSON, scoped, writeJSON } from "../services/storageService";
import { ApiError, invalidateCache, request } from "./http";

/**
 * RESOURCE 2 — Meal Plans (secondary entity, full CRUD, per-user).
 *
 * Data model (MealPlan):
 *   id           string
 *   title        string    required, 3–60 characters
 *   goal         string    "balanced" | "budget" | "protein" | "vegetarian" | "quick"
 *   startDate    string    ISO date (Monday of the planned week)
 *   servings     number    default servings applied to scheduled recipes
 *   notes        string    optional, max 280 characters
 *   entries      PlanEntry[]   (see plannerApi — resource 3)
 *   createdAt    string    ISO timestamp
 *   updatedAt    string    ISO timestamp
 *
 * Endpoints:
 *   GET    /users/:uid/plans
 *   GET    /users/:uid/plans/:id
 *   POST   /users/:uid/plans
 *   PATCH  /users/:uid/plans/:id
 *   DELETE /users/:uid/plans/:id
 *
 * Storage: Cloud Firestore at users/{uid}/plans/{planId}. Firestore security
 * rules restrict every document to its owner, so one user can never read
 * another user's plans. If Firestore is unreachable (offline, or rules not yet
 * published) the service transparently falls back to per-user local storage so
 * the app stays usable; the active driver is reported by `getDriver()`.
 */

export const PLAN_GOALS = {
  balanced: "Balanced week",
  budget: "Budget friendly",
  protein: "High protein",
  vegetarian: "Vegetarian",
  quick: "Quick cooking",
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const SLOTS = ["breakfast", "lunch", "dinner"];

let driver = isFirebaseConfigured ? "firestore" : "local";
export const getDriver = () => driver;

function downgrade(error) {
  if (driver === "firestore") {
    driver = "local";
    console.warn("[plansApi] Firestore unavailable, falling back to local storage:", error?.code ?? error?.message);
  }
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function validatePlan(draft) {
  const errors = {};
  const title = (draft.title ?? "").trim();

  if (!title) errors.title = "Give the plan a name.";
  else if (title.length < 3) errors.title = "Name must be at least 3 characters.";
  else if (title.length > 60) errors.title = "Name must be 60 characters or fewer.";

  if (!draft.goal || !PLAN_GOALS[draft.goal]) errors.goal = "Choose a goal for the week.";
  if (!draft.startDate) errors.startDate = "Pick a start date.";
  else if (Number.isNaN(Date.parse(draft.startDate))) errors.startDate = "That date is not valid.";

  const servings = Number(draft.servings);
  if (!Number.isFinite(servings) || servings < 1 || servings > 12) {
    errors.servings = "Servings must be between 1 and 12.";
  }

  if ((draft.notes ?? "").length > 280) errors.notes = "Notes must be 280 characters or fewer.";

  return errors;
}

const newId = () =>
  `plan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const normalise = (plan) => ({
  entries: [],
  notes: "",
  servings: 2,
  ...plan,
});

/* ------------------------------------------------------------------ */
/* Local-storage driver                                                */
/* ------------------------------------------------------------------ */

const localKey = (uid) => scoped(uid, "plans");
const localAll = (uid) => readJSON(localKey(uid), []) ?? [];
const localSave = (uid, plans) => writeJSON(localKey(uid), plans);

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

function requireUid(uid) {
  if (!uid) throw new ApiError("You must be signed in to manage meal plans.", 401, "unauthorized");
}

/** GET /users/:uid/plans */
export function listPlans(uid, options = {}) {
  return request(async () => {
    requireUid(uid);

    if (driver === "firestore") {
      try {
        const snapshot = await getDocs(
          query(collection(db, "users", uid, "plans"), orderBy("createdAt", "desc"))
        );
        return snapshot.docs.map((entry) => normalise({ id: entry.id, ...entry.data() }));
      } catch (error) {
        downgrade(error);
      }
    }

    return localAll(uid)
      .map(normalise)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }, options);
}

/** GET /users/:uid/plans/:id */
export function getPlan(uid, planId, options = {}) {
  return request(async () => {
    requireUid(uid);
    if (!planId) throw new ApiError("Plan id is required.", 400, "bad_request");

    if (driver === "firestore") {
      try {
        const snapshot = await getDoc(doc(db, "users", uid, "plans", planId));
        if (!snapshot.exists()) throw new ApiError(`Plan ${planId} was not found.`, 404, "not_found");
        return normalise({ id: snapshot.id, ...snapshot.data() });
      } catch (error) {
        if (error instanceof ApiError) throw error;
        downgrade(error);
      }
    }

    const found = localAll(uid).find((plan) => plan.id === planId);
    if (!found) throw new ApiError(`Plan ${planId} was not found.`, 404, "not_found");
    return normalise(found);
  }, options);
}

/** POST /users/:uid/plans */
export function createPlan(uid, draft, options = {}) {
  return request(async () => {
    requireUid(uid);

    const errors = validatePlan(draft);
    if (Object.keys(errors).length) {
      throw new ApiError("Please fix the highlighted fields.", 422, "validation_failed");
    }

    const now = new Date().toISOString();
    const plan = normalise({
      id: newId(),
      title: draft.title.trim(),
      goal: draft.goal,
      startDate: draft.startDate,
      servings: Number(draft.servings),
      notes: (draft.notes ?? "").trim(),
      entries: [],
      createdAt: now,
      updatedAt: now,
    });

    if (driver === "firestore") {
      try {
        const { id, ...payload } = plan;
        await setDoc(doc(db, "users", uid, "plans", id), payload);
        invalidateCache("plans");
        return plan;
      } catch (error) {
        downgrade(error);
      }
    }

    localSave(uid, [plan, ...localAll(uid)]);
    return plan;
  }, options);
}

/** PATCH /users/:uid/plans/:id */
export function updatePlan(uid, planId, patch, options = {}) {
  return request(async () => {
    requireUid(uid);

    const isMetaUpdate = "title" in patch || "goal" in patch || "startDate" in patch || "servings" in patch;

    if (isMetaUpdate) {
      const errors = validatePlan({ ...patch });
      const relevant = Object.keys(errors).filter((field) => field in patch);
      if (relevant.length) {
        throw new ApiError("Please fix the highlighted fields.", 422, "validation_failed");
      }
    }

    const payload = { ...patch, updatedAt: new Date().toISOString() };
    if (typeof payload.title === "string") payload.title = payload.title.trim();
    if (typeof payload.servings !== "undefined") payload.servings = Number(payload.servings);

    if (driver === "firestore") {
      try {
        await updateDoc(doc(db, "users", uid, "plans", planId), payload);
        const snapshot = await getDoc(doc(db, "users", uid, "plans", planId));
        return normalise({ id: snapshot.id, ...snapshot.data() });
      } catch (error) {
        if (error?.code === "not-found") {
          throw new ApiError(`Plan ${planId} was not found.`, 404, "not_found");
        }
        downgrade(error);
      }
    }

    const plans = localAll(uid);
    const index = plans.findIndex((plan) => plan.id === planId);
    if (index === -1) throw new ApiError(`Plan ${planId} was not found.`, 404, "not_found");

    plans[index] = normalise({ ...plans[index], ...payload });
    localSave(uid, plans);
    return plans[index];
  }, options);
}

/** DELETE /users/:uid/plans/:id */
export function deletePlan(uid, planId, options = {}) {
  return request(async () => {
    requireUid(uid);

    if (driver === "firestore") {
      try {
        await deleteDoc(doc(db, "users", uid, "plans", planId));
        return { id: planId, deleted: true };
      } catch (error) {
        downgrade(error);
      }
    }

    const plans = localAll(uid);
    if (!plans.some((plan) => plan.id === planId)) {
      throw new ApiError(`Plan ${planId} was not found.`, 404, "not_found");
    }

    localSave(uid, plans.filter((plan) => plan.id !== planId));
    return { id: planId, deleted: true };
  }, options);
}
