import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { observeAuth } from "../services/authService";
import { sessionResolved } from "../store/authSlice";
import { clearPlans } from "../store/plansSlice";
import { resetFavorites } from "../store/favoritesSlice";

/**
 * Bridges Firebase's auth listener into Redux. Mounted once, above the router,
 * so every route sees the same reactive session. On sign-out it also clears the
 * previous user's plans and favourites from memory, so nothing of one account
 * is ever visible to the next.
 */
export default function AuthProvider({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    let previousUid = null;

    const unsubscribe = observeAuth((user) => {
      if (previousUid && previousUid !== user?.uid) {
        dispatch(clearPlans());
        dispatch(resetFavorites());
      }

      previousUid = user?.uid ?? null;
      dispatch(sessionResolved(user));
    });

    return unsubscribe;
  }, [dispatch]);

  return children;
}
