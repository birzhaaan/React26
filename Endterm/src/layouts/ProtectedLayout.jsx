import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { selectAuthReady, selectIsAuthenticated } from "../store/authSlice";
import PageLoader from "../components/PageLoader";

/**
 * Guards every authenticated route.
 *
 * It waits for `ready` before deciding: Firebase restores the session
 * asynchronously, so redirecting immediately would bounce a signed-in user to
 * the login page on every refresh. The attempted location is passed along so
 * login can send the user back where they were going.
 */
export default function ProtectedLayout() {
  const ready = useSelector(selectAuthReady);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (!ready) return <PageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
