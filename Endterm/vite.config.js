import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The app is published to https://<user>.github.io/React26/Endterm/, so every
// asset URL has to be prefixed with that subfolder.
export default defineConfig({
  base: "/React26/Endterm/",
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keeps the vendor code in its own long-lived chunk so a change to the
        // app does not invalidate React and Firebase in the service worker cache.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("firebase") || id.includes("@firebase")) return "firebase";
          if (id.includes("reduxjs") || id.includes("react-redux")) return "redux";
          if (id.includes("react-router") || id.includes("/react-dom/") || id.includes("/react/")) {
            return "react";
          }
          return "vendor";
        },
      },
    },
  },
});
