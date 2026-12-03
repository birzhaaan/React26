import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  clearGuestFavorites,
  getFavorites,
  mergeGuestFavorites,
  saveFavorites,
} from "../api/favoritesApi";

const initialState = {
  ids: [],
  status: "idle",
  error: null,
  loadedFor: null,
};

export const loadFavorites = createAsyncThunk(
  "favorites/load",
  async (uid, { rejectWithValue }) => {
    try {
      const stored = await getFavorites(uid);

      if (uid) {
        // First sign-in on this device: adopt anything saved as a guest.
        const merged = mergeGuestFavorites(uid, stored);
        if (merged.length !== stored.length) {
          await saveFavorites(uid, merged);
          clearGuestFavorites();
          return merged;
        }
      }

      return stored;
    } catch (error) {
      return rejectWithValue(error.message ?? "Could not load your saved recipes.");
    }
  },
  {
    condition: (uid, { getState }) => {
      const { favorites } = getState();
      const scope = uid ?? "guest";
      return !(favorites.status === "loading" || favorites.loadedFor === scope);
    },
  }
);

export const toggleFavorite = createAsyncThunk(
  "favorites/toggle",
  async ({ uid, recipeId }, { getState, rejectWithValue }) => {
    const current = getState().favorites.ids;
    const next = current.includes(recipeId)
      ? current.filter((id) => id !== recipeId)
      : [...current, recipeId];

    try {
      return await saveFavorites(uid, next);
    } catch (error) {
      return rejectWithValue(error.message ?? "Could not save that recipe.");
    }
  }
);

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    resetFavorites(state) {
      state.ids = [];
      state.status = "idle";
      state.loadedFor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFavorites.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.ids = action.payload;
        state.loadedFor = action.meta.arg ?? "guest";
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        state.ids = action.payload;
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { resetFavorites } = favoritesSlice.actions;

export const selectFavoriteIds = (state) => state.favorites.ids;
export const selectIsFavorite = (recipeId) => (state) =>
  state.favorites.ids.includes(recipeId);

export default favoritesSlice.reducer;
