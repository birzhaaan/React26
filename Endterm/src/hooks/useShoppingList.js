import { useEffect, useState } from "react";
import { generateShoppingList } from "../api/plannerApi";

/**
 * CUSTOM HOOK 4 — useShoppingList
 *
 * Runs the consolidation step of the business feature: every recipe scheduled
 * in a plan is read, scaled to the plan's servings, and merged into one list.
 * It re-runs whenever the plan's entries change, so adding a meal updates the
 * list immediately.
 */
export function useShoppingList(plan) {
  const [state, setState] = useState({ list: null, status: "idle", error: null });

  // Depend on the entries themselves, not the plan object identity.
  const signature = (plan?.entries ?? [])
    .map((entry) => `${entry.recipeId}:${entry.servings}`)
    .sort()
    .join(",");

  useEffect(() => {
    if (!plan) return undefined;

    let alive = true;
    setState((previous) => ({ ...previous, status: "loading", error: null }));

    generateShoppingList(plan)
      .then((list) => {
        if (alive) setState({ list, status: "succeeded", error: null });
      })
      .catch((error) => {
        if (alive) {
          setState({ list: null, status: "failed", error: error.message ?? "Could not build the list." });
        }
      });

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return state;
}

export default useShoppingList;
