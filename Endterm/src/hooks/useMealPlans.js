import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectUser } from "../store/authSlice";
import {
  addPlan,
  clearMutation,
  editPlan,
  fetchPlans,
  removePlan,
  scheduleMeal,
  selectPlanMutation,
  selectPlans,
  selectPlansError,
  selectPlansStatus,
  unscheduleMeal,
  updateMeal,
} from "../store/plansSlice";
import { pushToast } from "../store/uiSlice";
import { getPlanInsights } from "../api/plannerApi";

/**
 * CUSTOM HOOK 3 — useMealPlans
 *
 * The business-logic hook. Pages call these methods and render the result;
 * none of them know about Redux thunks, Firestore or the API shape. It also
 * owns the side effects that belong to the feature rather than to any one
 * screen: loading on sign-in and raising a toast when an operation succeeds or
 * fails.
 */
export function useMealPlans({ autoLoad = true } = {}) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const plans = useSelector(selectPlans);
  const status = useSelector(selectPlansStatus);
  const error = useSelector(selectPlansError);
  const mutation = useSelector(selectPlanMutation);

  useEffect(() => {
    if (autoLoad && user?.uid) dispatch(fetchPlans(user.uid));
  }, [autoLoad, dispatch, user?.uid]);

  const run = useCallback(
    async (thunk, successMessage) => {
      const action = await dispatch(thunk);

      if (action.meta.requestStatus === "fulfilled") {
        if (successMessage) dispatch(pushToast(successMessage, "success"));
        return { ok: true, data: action.payload };
      }

      dispatch(pushToast(action.payload ?? "Something went wrong.", "error"));
      return { ok: false, error: action.payload };
    },
    [dispatch]
  );

  const create = useCallback(
    (draft) => run(addPlan({ uid: user?.uid, draft }), `"${draft.title}" created.`),
    [run, user?.uid]
  );

  const update = useCallback(
    (planId, patch) => run(editPlan({ uid: user?.uid, planId, patch }), "Plan updated."),
    [run, user?.uid]
  );

  const destroy = useCallback(
    (planId) => run(removePlan({ uid: user?.uid, planId }), "Plan deleted."),
    [run, user?.uid]
  );

  /** The custom business operation, exposed to the UI as one call. */
  const schedule = useCallback(
    ({ planId, recipeId, recipeTitle, day, slot, servings }) =>
      run(
        scheduleMeal({ uid: user?.uid, planId, recipeId, day, slot, servings }),
        `${recipeTitle ?? "Recipe"} added to the plan.`
      ),
    [run, user?.uid]
  );

  const unschedule = useCallback(
    (planId, entryId) =>
      run(unscheduleMeal({ uid: user?.uid, planId, entryId }), "Meal removed."),
    [run, user?.uid]
  );

  const changeEntry = useCallback(
    (planId, entryId, patch) =>
      run(updateMeal({ uid: user?.uid, planId, entryId, patch }), "Meal updated."),
    [run, user?.uid]
  );

  const reload = useCallback(() => {
    if (user?.uid) dispatch(fetchPlans(user.uid));
  }, [dispatch, user?.uid]);

  return {
    plans,
    status,
    error,
    mutation,
    isBusy: mutation.status === "loading",
    create,
    update,
    destroy,
    schedule,
    unschedule,
    changeEntry,
    reload,
    resetMutation: () => dispatch(clearMutation()),
  };
}

/** Derived per-plan statistics, memoised because the plan page re-renders a lot. */
export function usePlanInsights(plan) {
  return useMemo(() => getPlanInsights(plan), [plan]);
}

export default useMealPlans;
