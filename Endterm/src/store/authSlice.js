import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  authErrorMessage,
  changeDisplayName,
  signIn,
  signOutUser,
  signUp,
} from "../services/authService";

/**
 * Global authentication state.
 *
 * `observeAuth` (wired up in AuthProvider) is the source of truth: Firebase
 * tells us who is signed in, and `sessionResolved` records the answer. The
 * thunks below only start the operations and surface their loading / error
 * state to the forms.
 */

const initialState = {
  user: null,
  /** false until Firebase has reported the restored session — guards redirects. */
  ready: false,
  status: "idle", // idle | loading | succeeded | failed
  error: null,
};

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      return await signIn(credentials);
    } catch (error) {
      return rejectWithValue(authErrorMessage(error));
    }
  }
);

export const signupUser = createAsyncThunk(
  "auth/signup",
  async (payload, { rejectWithValue }) => {
    try {
      return await signUp(payload);
    } catch (error) {
      return rejectWithValue(authErrorMessage(error));
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await signOutUser();
      return true;
    } catch (error) {
      return rejectWithValue(authErrorMessage(error));
    }
  }
);

export const renameUser = createAsyncThunk(
  "auth/rename",
  async (displayName, { rejectWithValue }) => {
    try {
      return await changeDisplayName(displayName);
    } catch (error) {
      return rejectWithValue(authErrorMessage(error));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /** Called by the Firebase auth listener on every session change. */
    sessionResolved(state, action) {
      state.user = action.payload;
      state.ready = true;
      if (!action.payload) state.status = "idle";
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;
      })
      .addCase(renameUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addMatcher(
        (action) => action.type.startsWith("auth/") && action.type.endsWith("/pending"),
        (state) => {
          state.status = "loading";
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith("auth/") && action.type.endsWith("/fulfilled"),
        (state, action) => {
          state.status = "succeeded";
          if (action.payload && typeof action.payload === "object" && "uid" in action.payload) {
            state.user = action.payload;
          }
        }
      )
      .addMatcher(
        (action) => action.type.startsWith("auth/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.status = "failed";
          state.error = action.payload ?? "Something went wrong.";
        }
      );
  },
});

export const { sessionResolved, clearAuthError } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);
export const selectAuthReady = (state) => state.auth.ready;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
