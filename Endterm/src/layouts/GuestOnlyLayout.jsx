import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { selectAuthReady, selectIsAuthenticated } from "../store/authSlice";
import PageLoader from "../components/PageLoader";

/** Keeps a signed-in user away from the login and signup forms. */
export default function GuestOnlyLayout() {
  const ready = useSelector(selectAuthReady);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!ready) return <PageLoader label="Checking your session…" />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
