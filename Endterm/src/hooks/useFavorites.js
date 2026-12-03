import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectUser } from "../store/authSlice";
import { loadFavorites, selectFavoriteIds, toggleFavorite } from "../store/favoritesSlice";
import { pushToast } from "../store/uiSlice";

/**
 * CUSTOM HOOK 6 — useFavorites
 *
 * Saved recipes for the current identity. Guests get a local list; signing in
 * promotes it to the account, which is handled inside the thunk.
 */
export function useFavorites() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const ids = useSelector(selectFavoriteIds);

  useEffect(() => {
    dispatch(loadFavorites(user?.uid ?? null));
  }, [dispatch, user?.uid]);

  const isFavorite = useCallback((recipeId) => ids.includes(Number(recipeId)), [ids]);

  const toggle = useCallback(
    async (recipeId, title) => {
      const adding = !ids.includes(Number(recipeId));
      const action = await dispatch(toggleFavorite({ uid: user?.uid ?? null, recipeId: Number(recipeId) }));

      if (action.meta.requestStatus === "fulfilled") {
        dispatch(
          pushToast(
            adding
              ? `${title ?? "Recipe"} saved${user ? "" : " on this device"}.`
              : `${title ?? "Recipe"} removed from saved.`,
            adding ? "success" : "info"
          )
        );
      }
    },
    [dispatch, ids, user]
  );

  return { ids, count: ids.length, isFavorite, toggle, isGuest: !user };
}

export default useFavorites;
