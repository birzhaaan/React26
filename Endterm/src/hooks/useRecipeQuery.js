import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULT_QUERY } from "../api/recipesApi";
import { useDebounce } from "./useDebounce";

/**
 * Keeps search, filters, sorting and pagination in the URL.
 *
 * The query string is the single source of truth: reloading the page, sharing
 * the link or pressing Back all reproduce the same result set, because the
 * state is read out of `useSearchParams` rather than kept in component state.
 *
 * The one exception is the raw text in the search box, which is local so the
 * input stays responsive; it is debounced before it reaches the URL, which is
 * also what stops a request firing on every keystroke.
 */

const FILTER_KEYS = ["cuisine", "category", "difficulty", "tag", "maxMinutes", "maxCalories", "vegetarian"];

export function useRecipeQuery() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = useMemo(() => {
    const result = { ...DEFAULT_QUERY };

    Object.keys(DEFAULT_QUERY).forEach((field) => {
      const value = searchParams.get(field);
      if (value !== null && value !== "") result[field] = value;
    });

    result.page = Math.max(1, Number(result.page) || 1);
    result.pageSize = Number(result.pageSize) || DEFAULT_QUERY.pageSize;

    return result;
  }, [searchParams]);

  const [searchInput, setSearchInput] = useState(urlQuery.q);
  const debouncedSearch = useDebounce(searchInput, 400);

  // Keep the box in sync when the URL changes from outside (Back, a reset
  // button, a shared link) without clobbering what the user is typing.
  useEffect(() => {
    setSearchInput((current) => (current === urlQuery.q ? current : urlQuery.q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery.q]);

  const write = useCallback(
    (changes, { resetPage = true } = {}) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);

          Object.entries(changes).forEach(([field, value]) => {
            if (value === "" || value === null || value === undefined) next.delete(field);
            else next.set(field, String(value));
          });

          if (resetPage && !("page" in changes)) next.delete("page");
          if (next.get("page") === "1") next.delete("page");

          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Debounced search text flows into the URL.
  useEffect(() => {
    if (debouncedSearch === urlQuery.q) return;
    write({ q: debouncedSearch });
  }, [debouncedSearch, urlQuery.q, write]);

  const setFilter = useCallback((field, value) => write({ [field]: value }), [write]);

  const setSort = useCallback(
    (sort, order) => write({ sort, order }, { resetPage: true }),
    [write]
  );

  const setPage = useCallback((page) => write({ page }, { resetPage: false }), [write]);

  const setPageSize = useCallback((pageSize) => write({ pageSize }), [write]);

  const resetAll = useCallback(() => {
    setSearchInput("");
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const activeFilters = FILTER_KEYS.filter((field) => urlQuery[field] !== "" && urlQuery[field] !== undefined);

  return {
    query: urlQuery,
    searchInput,
    setSearchInput,
    setFilter,
    setSort,
    setPage,
    setPageSize,
    resetAll,
    activeFilters,
    isFiltered: activeFilters.length > 0 || Boolean(urlQuery.q),
  };
}

export default useRecipeQuery;
