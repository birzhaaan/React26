import { createSlice, nanoid } from "@reduxjs/toolkit";

/**
 * Cross-cutting UI state: connectivity and the toast queue.
 * Form state, open/closed dialogs and other local concerns stay in the
 * components that own them — only state that more than one branch of the tree
 * needs lives here.
 */

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    online: typeof navigator === "undefined" ? true : navigator.onLine,
    toasts: [],
  },
  reducers: {
    setOnline(state, action) {
      state.online = action.payload;
    },
    pushToast: {
      reducer(state, action) {
        state.toasts.push(action.payload);
      },
      prepare(message, tone = "info") {
        return { payload: { id: nanoid(6), message, tone } };
      },
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { setOnline, pushToast, dismissToast } = uiSlice.actions;

export const selectOnline = (state) => state.ui.online;
export const selectToasts = (state) => state.ui.toasts;

export default uiSlice.reducer;
