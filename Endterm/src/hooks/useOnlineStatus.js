import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectOnline, setOnline } from "../store/uiSlice";

/**
 * CUSTOM HOOK 5 — useOnlineStatus
 *
 * Mirrors the browser's connectivity into global state so the offline banner,
 * the navbar indicator and any disabled buttons all react to the same value.
 */
export function useOnlineStatus() {
  const dispatch = useDispatch();
  const online = useSelector(selectOnline);

  useEffect(() => {
    const goOnline = () => dispatch(setOnline(true));
    const goOffline = () => dispatch(setOnline(false));

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    // Re-sync in case connectivity changed before the listeners attached.
    dispatch(setOnline(navigator.onLine));

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [dispatch]);

  return online;
}

export default useOnlineStatus;
