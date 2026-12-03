import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  clearAuthError,
  loginUser,
  selectAuthError,
  selectAuthStatus,
} from "../store/authSlice";
import { validateEmail } from "../services/authService";
import { isFirebaseConfigured } from "../services/firebase";
import { Spinner } from "../components/PageLoader";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const status = useSelector(selectAuthStatus);
  const serverError = useSelector(selectAuthError);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const redirectTo = location.state?.from?.pathname ?? "/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();

    const found = {
      email: validateEmail(form.email),
      password: form.password ? "" : "Password is required.",
    };

    setErrors(found);
    if (found.email || found.password) return;

    const action = await dispatch(loginUser(form));
    if (action.meta.requestStatus === "fulfilled") {
      navigate(redirectTo, { replace: true });
    }
  };

  const busy = status === "loading";

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <header>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to reach your plans and saved recipes.</p>
        </header>

        {!isFirebaseConfigured && (
          <p className="form-error" role="alert">
            Firebase is not configured for this build. Copy <code>.env.example</code> to{" "}
            <code>.env</code> and add your project keys.
          </p>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              aria-invalid={Boolean(errors.email)}
              placeholder="you@example.com"
            />
            {errors.email && <small className="form-error">{errors.email}</small>}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              aria-invalid={Boolean(errors.password)}
              placeholder="••••••••"
            />
            {errors.password && <small className="form-error">{errors.password}</small>}
          </label>

          {serverError && (
            <p className="form-error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" className="btn btn-primary full" disabled={busy}>
            {busy ? <Spinner size={14} /> : null}
            {busy ? "Signing in…" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          No account yet? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
