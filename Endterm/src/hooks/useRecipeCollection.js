import { useEffect, useState } from "react";
import { getRecipesByIds } from "../api/recipesApi";

/**
 * Loads a known set of recipes by id — used by the favourites page and by the
 * plan page, which both hold ids rather than full records.
 */
export function useRecipeCollection(ids) {
  const [state, setState] = useState({ recipes: [], status: "idle", error: null });
  const key = [...ids].sort((a, b) => a - b).join(",");

  useEffect(() => {
    if (!key) {
      setState({ recipes: [], status: "succeeded", error: null });
      return undefined;
    }

    const abort = new AbortController();
    setState((previous) => ({ ...previous, status: "loading", error: null }));

    getRecipesByIds(key.split(",").map(Number), { signal: abort.signal })
      .then((recipes) => setState({ recipes, status: "succeeded", error: null }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({ recipes: [], status: "failed", error: error.message });
      });

    return () => abort.abort();
  }, [key]);

  return state;
}

export default useRecipeCollection;
