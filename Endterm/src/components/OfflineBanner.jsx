import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectOnline } from "../store/uiSlice";

/**
 * Connectivity indicator. Shows a persistent warning while offline and a
 * short-lived confirmation when the connection comes back, so reconnection is
 * visible during the defense demo.
 */
export default function OfflineBanner() {
  const online = useSelector(selectOnline);
  const [reconnected, setReconnected] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!online) {
      setWasOffline(true);
      setReconnected(false);
      return undefined;
    }

    if (wasOffline) {
      setReconnected(true);
      const timer = setTimeout(() => setReconnected(false), 3500);
      return () => clearTimeout(timer);
    }

    return undefined;
  }, [online, wasOffline]);

  if (!online) {
    return (
      <div className="banner banner-offline" role="status">
        <strong>You are offline.</strong> Recipes you have already opened stay available; saving
        and syncing will resume automatically.
      </div>
    );
  }

  if (reconnected) {
    return (
      <div className="banner banner-online" role="status">
        <strong>Back online.</strong> Your changes are syncing again.
      </div>
    );
  }

  return null;
}
