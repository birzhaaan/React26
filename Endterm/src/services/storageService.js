/**
 * The ONLY module in the project allowed to touch window.localStorage.
 *
 * UI components never read or write storage directly — they go through hooks,
 * hooks go through services, and persistence lives here. Every call is wrapped
 * in try/catch because storage throws in private mode and in some in-app
 * browsers.
 */

const PREFIX = "dastarkhan:";

const key = (name) => `${PREFIX}${name}`;

export function readJSON(name, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key(name));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(name, value) {
  try {
    window.localStorage.setItem(key(name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(name) {
  try {
    window.localStorage.removeItem(key(name));
  } catch {
    /* storage unavailable — nothing to clean up */
  }
}

/** Scopes a storage key to a user, so two accounts on one device stay separate. */
export const scoped = (uid, name) => `u:${uid ?? "guest"}:${name}`;

export function listScopedKeys(uid) {
  try {
    const prefix = `${PREFIX}u:${uid}:`;
    return Object.keys(window.localStorage).filter((item) => item.startsWith(prefix));
  } catch {
    return [];
  }
}
