import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../services/firebase";
import { readJSON, scoped, writeJSON } from "../services/storageService";
import { request } from "./http";

/**
 * Personalised data — the user's saved recipes.
 *
 * Guests: kept in local storage under a "guest" scope (temporary preferences).
 * Signed-in users: stored in Firestore at users/{uid}/meta/favorites, so the
 * list follows the account across devices and survives logout → login.
 * On sign-in, anything saved as a guest is merged into the account once.
 *
 * Endpoints:
 *   GET /users/:uid/favorites
 *   PUT /users/:uid/favorites
 */

const GUEST_KEY = scoped(null, "favorites");

let driver = isFirebaseConfigured ? "firestore" : "local";

const localRead = (uid) => readJSON(uid ? scoped(uid, "favorites") : GUEST_KEY, []) ?? [];
const localWrite = (uid, ids) => writeJSON(uid ? scoped(uid, "favorites") : GUEST_KEY, ids);

export function getFavorites(uid, options = {}) {
  return request(async () => {
    if (!uid) return localRead(null);

    if (driver === "firestore") {
      try {
        const snapshot = await getDoc(doc(db, "users", uid, "meta", "favorites"));
        const ids = snapshot.exists() ? snapshot.data().recipeIds ?? [] : [];
        localWrite(uid, ids);
        return ids;
      } catch (error) {
        driver = "local";
        console.warn("[favoritesApi] falling back to local storage:", error?.code ?? error?.message);
      }
    }

    return localRead(uid);
  }, options);
}

export function saveFavorites(uid, recipeIds, options = {}) {
  return request(async () => {
    const unique = [...new Set(recipeIds.map(Number))];

    if (!uid) {
      localWrite(null, unique);
      return unique;
    }

    localWrite(uid, unique);

    if (driver === "firestore") {
      try {
        await setDoc(doc(db, "users", uid, "meta", "favorites"), {
          recipeIds: unique,
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        driver = "local";
        console.warn("[favoritesApi] falling back to local storage:", error?.code ?? error?.message);
      }
    }

    return unique;
  }, options);
}

/** Merges guest favourites into the account the first time that user signs in. */
export function mergeGuestFavorites(uid, accountIds) {
  const guestIds = readJSON(GUEST_KEY, []) ?? [];
  if (!guestIds.length) return accountIds;
  return [...new Set([...accountIds, ...guestIds])];
}

export const clearGuestFavorites = () => writeJSON(GUEST_KEY, []);
