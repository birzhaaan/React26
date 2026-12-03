import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dismissToast, selectToasts } from "../store/uiSlice";

/** Global feedback channel — success and error messages from every mutation. */
export default function ToastStack() {
  const dispatch = useDispatch();
  const toasts = useSelector(selectToasts);

  useEffect(() => {
    if (!toasts.length) return undefined;

    const timers = toasts.map((toast) =>
      setTimeout(() => dispatch(dismissToast(toast.id)), 4200)
    );

    return () => timers.forEach(clearTimeout);
  }, [dispatch, toasts]);

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dispatch(dismissToast(toast.id))}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
