import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { createPlan, deletePlan, listPlans, updatePlan } from "../api/plansApi";
import { rescheduleEntry, scheduleRecipe, unscheduleRecipe } from "../api/plannerApi";
import { isAbortError } from "../api/http";

/**
 * Meal plans live in global state because three separate screens read them:
 * the plans list, the plan detail page and the dashboard. Keeping them in one
 * slice means a plan created on one screen is immediately correct on the other
 * two without any of them re-fetching.
 */

const initialState = {
  items: [],
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  /** Per-operation flag so one button spinner never blocks the whole page. */
  mutation: { status: "idle", error: null, context: null },
  loadedFor: null,
};

const fail = (error) => error?.message ?? "Something went wrong.";

export const fetchPlans = createAsyncThunk(
  "plans/fetchAll",
  async (uid, { rejectWithValue }) => {
    try {
      return await listPlans(uid);
    } catch (error) {
      if (isAbortError(error)) throw error;
      return rejectWithValue(fail(error));
    }
  },
  {
    // Skips the request entirely when this user's plans are already loaded.
    condition: (uid, { getState }) => {
      const { plans } = getState();
      if (!uid) return false;
      return !(plans.status === "loading" || (plans.loadedFor === uid && plans.status === "succeeded"));
    },
  }
);

export const addPlan = createAsyncThunk(
  "plans/create",
  async ({ uid, draft }, { rejectWithValue }) => {
    try {
      return await createPlan(uid, draft);
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

export const editPlan = createAsyncThunk(
  "plans/update",
  async ({ uid, planId, patch }, { rejectWithValue }) => {
    try {
      return await updatePlan(uid, planId, patch);
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

export const removePlan = createAsyncThunk(
  "plans/delete",
  async ({ uid, planId }, { rejectWithValue }) => {
    try {
      await deletePlan(uid, planId);
      return planId;
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

/** The custom business operation: book a recipe into a day + slot. */
export const scheduleMeal = createAsyncThunk(
  "plans/schedule",
  async ({ uid, planId, recipeId, day, slot, servings }, { rejectWithValue }) => {
    try {
      const { plan } = await scheduleRecipe(uid, planId, { recipeId, day, slot, servings });
      return plan;
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

export const unscheduleMeal = createAsyncThunk(
  "plans/unschedule",
  async ({ uid, planId, entryId }, { rejectWithValue }) => {
    try {
      return await unscheduleRecipe(uid, planId, entryId);
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

export const updateMeal = createAsyncThunk(
  "plans/updateEntry",
  async ({ uid, planId, entryId, patch }, { rejectWithValue }) => {
    try {
      return await rescheduleEntry(uid, planId, entryId, patch);
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  }
);

const upsert = (state, plan) => {
  const index = state.items.findIndex((item) => item.id === plan.id);
  if (index === -1) state.items.unshift(plan);
  else state.items[index] = plan;
};

const plansSlice = createSlice({
  name: "plans",
  initialState,
  reducers: {
    clearPlans(state) {
      state.items = [];
      state.status = "idle";
      state.loadedFor = null;
      state.error = null;
    },
    clearMutation(state) {
      state.mutation = { status: "idle", error: null, context: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.loadedFor = action.meta.arg;
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Could not load your plans.";
      })
      .addCase(removePlan.fulfilled, (state, action) => {
        state.items = state.items.filter((plan) => plan.id !== action.payload);
        state.mutation = { status: "succeeded", error: null, context: "delete" };
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("plans/") &&
          action.type.endsWith("/pending") &&
          action.type !== fetchPlans.pending.type,
        (state, action) => {
          state.mutation = { status: "loading", error: null, context: action.type };
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("plans/") &&
          action.type.endsWith("/fulfilled") &&
          action.type !== fetchPlans.fulfilled.type &&
          action.type !== removePlan.fulfilled.type,
        (state, action) => {
          state.mutation = { status: "succeeded", error: null, context: action.type };
          if (action.payload?.id) upsert(state, action.payload);
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("plans/") &&
          action.type.endsWith("/rejected") &&
          action.type !== fetchPlans.rejected.type,
        (state, action) => {
          state.mutation = {
            status: "failed",
            error: action.payload ?? "Something went wrong.",
            context: action.type,
          };
        }
      );
  },
});

export const { clearPlans, clearMutation } = plansSlice.actions;

export const selectPlans = (state) => state.plans.items;
export const selectPlansStatus = (state) => state.plans.status;
export const selectPlansError = (state) => state.plans.error;
export const selectPlanMutation = (state) => state.plans.mutation;

export const selectPlanById = (planId) =>
  createSelector([selectPlans], (plans) => plans.find((plan) => plan.id === planId) ?? null);

/**
 * Memoised cross-plan aggregate for the dashboard. createSelector matters here
 * because this walks every entry of every plan and the dashboard re-renders on
 * each filter change.
 */
export const selectPlanTotals = createSelector([selectPlans], (plans) => {
  const entries = plans.flatMap((plan) => plan.entries ?? []);

  const cuisines = entries.reduce((acc, entry) => {
    acc[entry.cuisine] = (acc[entry.cuisine] ?? 0) + 1;
    return acc;
  }, {});

  const categories = entries.reduce((acc, entry) => {
    acc[entry.category] = (acc[entry.category] ?? 0) + 1;
    return acc;
  }, {});

  const totalCalories = entries.reduce((sum, entry) => sum + entry.calories * entry.servings, 0);
  const totalMinutes = entries.reduce((sum, entry) => sum + entry.minutes, 0);

  return {
    planCount: plans.length,
    mealCount: entries.length,
    uniqueRecipes: new Set(entries.map((entry) => entry.recipeId)).size,
    totalCalories,
    totalMinutes,
    avgCaloriesPerMeal: entries.length ? Math.round(totalCalories / entries.length) : 0,
    avgMinutesPerMeal: entries.length ? Math.round(totalMinutes / entries.length) : 0,
    vegetarianShare: entries.length
      ? Math.round((entries.filter((entry) => entry.isVegetarian).length / entries.length) * 100)
      : 0,
    byCuisine: Object.entries(cuisines)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byCategory: Object.entries(categories)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  };
});

export default plansSlice.reducer;
