/**
 * Transport layer for the Dastarkhan Fake API.
 *
 * Every public API function goes through `request()`. It behaves like a real
 * HTTP client: it is asynchronous, it can be aborted, it fails with a typed
 * error, and it never resolves synchronously. Components therefore cannot tell
 * the difference between this and a remote backend, which is what lets the
 * whole app keep proper loading / error / empty states.
 */

export class ApiError extends Error {
  constructor(message, status = 500, code = "api_error") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class AbortError extends Error {
  constructor() {
    super("Request aborted");
    this.name = "AbortError";
  }
}

const LATENCY_MIN = 180;
const LATENCY_MAX = 520;

const latency = () => LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN);

/**
 * Resolves `handler()` after a simulated network delay.
 * Rejects with AbortError if the caller's AbortSignal fires first, so a newer
 * request can cancel an older one instead of racing it.
 */
export function request(handler, { signal, delay } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new AbortError());
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);

      try {
        resolve(handler());
      } catch (error) {
        reject(
          error instanceof ApiError
            ? error
            : new ApiError(error.message ?? "Unexpected API failure")
        );
      }
    }, delay ?? latency());

    function onAbort() {
      clearTimeout(timer);
      reject(new AbortError());
    }

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export const isAbortError = (error) =>
  error?.name === "AbortError" || error?.code === 20;

/**
 * Tiny in-memory response cache keyed by the full query string.
 * Its job is the requirement "avoid duplicate requests for unchanged values":
 * going back to page 1 or re-typing the same search re-uses the cached payload
 * instead of hitting the API again.
 */
const CACHE_TTL = 60_000;
const cache = new Map();

export function withCache(key, producer) {
  const hit = cache.get(key);

  if (hit && Date.now() - hit.at < CACHE_TTL) {
    return { value: hit.value, cached: true };
  }

  const value = producer();
  cache.set(key, { value, at: Date.now() });
  return { value, cached: false };
}

export function invalidateCache(prefix = "") {
  if (!prefix) {
    cache.clear();
    return;
  }

  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

export const cacheSize = () => cache.size;
