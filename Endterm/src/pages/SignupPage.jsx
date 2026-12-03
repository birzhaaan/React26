import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  clearAuthError,
  selectAuthError,
  selectAuthStatus,
  signupUser,
} from "../store/authSlice";
import {
  passwordStrength,
  validateConfirmation,
  validateEmail,
  validatePassword,
} from "../services/authService";
import { isFirebaseConfigured } from "../services/firebase";
import { Spinner } from "../components/PageLoader";

const STRENGTH_LABELS = ["too weak", "weak", "fair", "good", "strong"];

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectAuthStatus);
  const serverError = useSelector(selectAuthError);

  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmation: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const validate = (next = form) => ({
    displayName: next.displayName.trim().length < 2 ? "Tell us what to call you." : "",
    email: validateEmail(next.email),
    password: validatePassword(next.password),
    confirmation: validateConfirmation(next.password, next.confirmation),
  });

  const set = (field) => (event) => {
    const next = { ...form, [field]: event.target.value };
    setForm(next);
    if (touched[field]) setErrors(validate(next));
  };

  const blur = (field) => () => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validate());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const found = validate();
    setErrors(found);
    setTouched({ displayName: true, email: true, password: true, confirmation: true });

    if (Object.values(found).some(Boolean)) return;

    const action = await dispatch(signupUser(form));
    if (action.meta.requestStatus === "fulfilled") navigate("/dashboard", { replace: true });
  };

  const strength = passwordStrength(form.password);
  const busy = status === "loading";
  const show = (field) => (touched[field] ? errors[field] : "");

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <header>
          <h1>Create your account</h1>
          <p className="muted">Plans and saved recipes follow your account, not this device.</p>
        </header>

        {!isFirebaseConfigured && (
          <p className="form-error" role="alert">
            Firebase is not configured for this build. Copy <code>.env.example</code> to{" "}
            <code>.env</code> and add your project keys.
          </p>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Name</span>
            <input
              value={form.displayName}
              onChange={set("displayName")}
              onBlur={blur("displayName")}
              autoComplete="name"
              placeholder="Birzhan"
              aria-invalid={Boolean(show("displayName"))}
            />
            {show("displayName") && <small className="form-error">{show("displayName")}</small>}
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              onBlur={blur("email")}
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(show("email"))}
            />
            {show("email") && <small className="form-error">{show("email")}</small>}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              onBlur={blur("password")}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={Boolean(show("password"))}
            />

            <span className="strength" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <i key={index} className={index < strength ? `on level-${strength}` : ""} />
              ))}
            </span>
            <small className="hint">
              {form.password ? STRENGTH_LABELS[strength] : "8+ characters, one number, one special character"}
            </small>

            {show("password") && <small className="form-error">{show("password")}</small>}
          </label>

          <label className="field">
            <span>Confirm password</span>
            <input
              type="password"
              value={form.confirmation}
              onChange={set("confirmation")}
              onBlur={blur("confirmation")}
              autoComplete="new-password"
              aria-invalid={Boolean(show("confirmation"))}
            />
            {show("confirmation") && <small className="form-error">{show("confirmation")}</small>}
          </label>

          {serverError && (
            <p className="form-error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" className="btn btn-primary full" disabled={busy}>
            {busy ? <Spinner size={14} /> : null}
            {busy ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
