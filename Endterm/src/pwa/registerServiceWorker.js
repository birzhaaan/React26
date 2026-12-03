/**
 * Registers the service worker and watches for a newer version.
 *
 * The worker lives at <base>/sw.js, so its scope covers the whole app even
 * though the app is served from a GitHub Pages subfolder. Registration is
 * deferred to the load event so it never competes with the first render.
 */
export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (import.meta.env.DEV) return; // the dev server has no built service worker

  window.addEventListener("load", async () => {
    const url = `${import.meta.env.BASE_URL}sw.js`;

    try {
      const registration = await navigator.serviceWorker.register(url, {
        scope: import.meta.env.BASE_URL,
      });

      registration.addEventListener("updatefound", () => {
        const incoming = registration.installing;
        if (!incoming) return;

        incoming.addEventListener("statechange", () => {
          // A new worker is ready while an old one is still controlling the page.
          if (incoming.state === "installed" && navigator.serviceWorker.controller) {
            window.dispatchEvent(new CustomEvent("sw:update-ready", { detail: registration }));
          }
        });
      });

      console.info("[pwa] service worker registered for", registration.scope);
    } catch (error) {
      console.error("[pwa] service worker registration failed:", error);
    }
  });

  // Reload once when the new worker takes over, so the UI matches the new build.
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

export function applyUpdate(registration) {
  registration?.waiting?.postMessage("SKIP_WAITING");
}
