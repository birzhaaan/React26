import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectOnline } from "../store/uiSlice";

/**
 * In-app offline route. The service worker also serves a standalone
 * public/offline.html when a navigation request fails before React has loaded.
 */
export default function OfflinePage() {
  const online = useSelector(selectOnline);

  return (
    <div className="page narrow center">
      <p className="code-404" aria-hidden="true">
        {online ? "✓" : "⚡"}
      </p>

      <h1>{online ? "You are back online" : "You are offline"}</h1>

      <p className="lead">
        {online
          ? "The connection is back. Everything you changed while offline is syncing now."
          : "This part of the app needs a connection. Recipes and plans you have already opened are still available from the cache."}
      </p>

      <div className="cta-row center">
        <Link className="btn btn-primary" to="/recipes">
          Browse cached recipes
        </Link>
        <button type="button" className="btn btn-soft" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    </div>
  );
}
