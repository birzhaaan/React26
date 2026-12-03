import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ToastStack from "../components/ToastStack";
import OfflineBanner from "../components/OfflineBanner";
import useOnlineStatus from "../hooks/useOnlineStatus";

/** Shared shell rendered around every route. */
export default function RootLayout() {
  useOnlineStatus();
  const { pathname } = useLocation();

  // Scroll to the top on navigation, but not when only the query string
  // changes — paging through results should not jump the page.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Navbar />
      <OfflineBanner />

      <main id="main" className="main">
        <Outlet />
      </main>

      <Footer />
      <ToastStack />
    </div>
  );
}
