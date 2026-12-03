import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import favoritesReducer from "./favoritesSlice";
import plansReducer from "./plansSlice";
import uiReducer from "./uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    plans: plansReducer,
    favorites: favoritesReducer,
    ui: uiReducer,
  },
  devTools: import.meta.env.DEV,
});
