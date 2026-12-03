import { useEffect, useRef, useState } from "react";

/**
 * CUSTOM HOOK 1 — useDebounce
 *
 * Holds a rapidly changing value (the search box) still for `delay`
 * milliseconds. The search effect depends on the debounced copy, so typing
 * "carbonara" fires one request instead of nine.
 */
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/** Same idea for callbacks — used to throttle writes back to the URL. */
export function useDebouncedCallback(callback, delay = 400) {
  const latest = useRef(callback);
  const timer = useRef(null);

  useEffect(() => {
    latest.current = callback;
  }, [callback]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latest.current(...args), delay);
  };
}

export default useDebounce;
