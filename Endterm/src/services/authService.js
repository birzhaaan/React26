import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./firebase";

/**
 * RESOURCE 4 — Authentication (Firebase Auth).
 *
 * Session persistence is Firebase's default (browserLocalPersistence), so a
 * reload keeps the user signed in. `observeAuth` is the single source of truth
 * for auth state and feeds the Redux store.
 */

const FRIENDLY_ERRORS = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/invalid-email": "That email address is not valid.",
  "auth/user-not-found": "No account exists for that email.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password is too weak — use at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a minute and try again.",
  "auth/network-request-failed": "Network unavailable. Check your connection and retry.",
};

export const authErrorMessage = (error) =>
  FRIENDLY_ERRORS[error?.code] ?? error?.message ?? "Authentication failed.";

function assertConfigured() {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured. Copy .env.example to .env and fill in your project keys."
    );
  }
}

/* ------------------------------------------------------------------ */
/* Validation rules required by the brief                              */
/* ------------------------------------------------------------------ */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function validateEmail(email) {
  if (!email.trim()) return "Email is required.";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  return "";
}

/** At least 8 characters, one number and one special character. */
export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/\d/.test(password)) return "Password must contain at least one number.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain one special character.";
  return "";
}

export function validateConfirmation(password, confirmation) {
  if (!confirmation) return "Please confirm your password.";
  if (password !== confirmation) return "Passwords do not match.";
  return "";
}

export function passwordStrength(password) {
  const checks = [
    password.length >= 8,
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
    /[A-Z]/.test(password) && password.length >= 12,
  ];
  return checks.filter(Boolean).length;
}

/* ------------------------------------------------------------------ */
/* Firebase calls                                                      */
/* ------------------------------------------------------------------ */

const toUser = (user) =>
  user
    ? {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName ?? user.email?.split("@")[0] ?? "Cook",
        createdAt: user.metadata?.creationTime ?? null,
        lastLoginAt: user.metadata?.lastSignInTime ?? null,
      }
    : null;

export async function signUp({ email, password, displayName }) {
  assertConfigured();
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);

  if (displayName?.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }

  return toUser(credential.user);
}

export async function signIn({ email, password }) {
  assertConfigured();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toUser(credential.user);
}

export async function signOutUser() {
  assertConfigured();
  await signOut(auth);
}

export async function changeDisplayName(displayName) {
  assertConfigured();
  if (!auth.currentUser) throw new Error("Not signed in.");
  await updateProfile(auth.currentUser, { displayName: displayName.trim() });
  return toUser(auth.currentUser);
}

/** Subscribes to auth changes. Returns the unsubscribe function. */
export function observeAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, (user) => callback(toUser(user)));
}
