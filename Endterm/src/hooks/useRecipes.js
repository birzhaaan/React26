import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getFacets, getRecipeById, listRecipes } from "../api/recipesApi";
import { isAbortError } from "../api/http";

/**
 * CUSTOM HOOK 2 — useRecipes
 *
 * The data-fetching hook: owns loading / error / data for the recipe list and
 * protects against two classic race conditions.
 *
 *   1. Every new query aborts the previous request (AbortController), so a
 *      cancelled response never arrives at all.
 *   2. Each request still carries an incrementing id, and a response is only
 *      applied when its id is the newest one. That is the guarantee the brief
 *      calls "prevent stale responses from overwriting newer results" — if the
 *      request for "ch" resolves after the request for "chicken", it is dropped.
 */
export function useRecipes(query) {
  const [state, setState] = useState({
    items: [],
    total: 0,
    totalPages: 1,
    page: 1,
    pageSize: 12,
    appliedFilters: 0,
    cached: false,
    status: "idle", // idle | loading | succeeded | failed | empty
    error: null,
  });

  const requestId = useRef(0);
  const controller = useRef(null);

  // Serialised so the effect only re-runs when a value actually changed, not
  // when the parent happens to rebuild the object.
  const key = JSON.stringify(query);

  useEffect(() => {
    const id = requestId.current + 1;
    requestId.current = id;

    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;

    setState((previous) => ({ ...previous, status: "loading", error: null }));

    listRecipes(JSON.parse(key), { signal: abort.signal })
      .then((result) => {
        if (id !== requestId.current) return; // a newer request has started
        setState({
          ...result,
          status: result.items.length ? "succeeded" : "empty",
          error: null,
        });
      })
      .catch((error) => {
        if (isAbortError(error) || id !== requestId.current) return;
        setState((previous) => ({
          ...previous,
          status: "failed",
          error: error.message ?? "Could not load recipes.",
        }));
      });

    return () => abort.abort();
  }, [key]);

  return state;
}

/** Details endpoint — fetched separately from the list, by id. */
export function useRecipe(id) {
  const [state, setState] = useState({ recipe: null, status: "loading", error: null });

  const load = useCallback(() => {
    const abort = new AbortController();
    setState({ recipe: null, status: "loading", error: null });

    getRecipeById(id, { signal: abort.signal })
      .then((recipe) => setState({ recipe, status: "succeeded", error: null }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setState({
          recipe: null,
          status: error.status === 404 ? "not_found" : "failed",
          error: error.message ?? "Could not load this recipe.",
        });
      });

    return () => abort.abort();
  }, [id]);

  useEffect(() => load(), [load]);

  return { ...state, reload: load };
}

/** Filter options for the toolbar, fetched once. */
export function useFacets() {
  const [facets, setFacets] = useState(null);

  useEffect(() => {
    let alive = true;
    getFacets().then((result) => {
      if (alive) setFacets(result);
    });
    return () => {
      alive = false;
    };
  }, []);

  return useMemo(
    () =>
      facets ?? {
        cuisines: [],
        categories: [],
        difficulties: [],
        tags: [],
        minutesRange: [0, 240],
        caloriesRange: [0, 800],
        total: 0,
      },
    [facets]
  );
}
