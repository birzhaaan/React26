import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { HashRouter } from "react-router-dom";
import App from "./App";
import AuthProvider from "./providers/AuthProvider";
import { store } from "./store";
import { registerServiceWorker } from "./pwa/registerServiceWorker";
import "./index.css";

/**
 * HashRouter is deliberate: the app is served from a GitHub Pages subfolder,
 * where a deep link like /React26/Endterm/recipes/12 would hit the static host
 * before React ever loads and return a 404. With hash routing every deep link,
 * refresh and offline navigation resolves to the one cached index.html.
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <HashRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </HashRouter>
    </Provider>
  </StrictMode>
);

registerServiceWorker();
