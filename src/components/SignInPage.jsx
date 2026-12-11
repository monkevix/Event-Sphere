import { useState } from "react";
import Icon from "./Icon.jsx";
import { loginUser } from "../services/auth.js";

/* Sign-in page — React port of vanilla/signin.html (Promise-based auth). */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage({ onToast, onLogin, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const er = {};
    if (!EMAIL_RE.test(email.trim())) er.email = true;
    if (!password) er.password = true;
    setErrors(er);
    if (Object.keys(er).length) {
      setFormError("Please correct the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      const result = await loginUser({ email: email.trim(), password });
      onToast?.(result.message);
      onLogin?.(result.user);
      onNavigate("home");
    } catch (err) {
      setFormError(err.message || "Sign in failed.");
      setBusy(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 12, background: "var(--color-gradient-amber)", color: "#0c0a09" }}>
            <Icon name="arrow" size="1.35rem" />
          </span>
        </div>
        <h1 style={{ textAlign: "center" }}>Welcome back</h1>
        <p className="subtitle" style={{ textAlign: "center" }}>Sign in to your EventSphere account.</p>

        <div className="form-error" role="alert" aria-live="polite" style={formError ? { display: "block", background: "var(--color-error-bg)", color: "var(--color-danger)", border: "1px solid rgba(251,113,133,0.25)", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: "0.875rem" } : { display: "none" }}>
          {formError}
        </div>

        <form noValidate onSubmit={submit}>
          <div className={`form-group ${errors.email ? "has-error" : ""}`}>
            <label htmlFor="email">College Email</label>
            <input type="email" id="email" name="email" required placeholder="you@college.edu" autoComplete="email"
              value={email} onChange={(e) => { setEmail(e.target.value); setErrors((er) => ({ ...er, email: false })); }} />
            <span className="error-text">Please enter a valid email.</span>
          </div>

          <div className={`form-group ${errors.password ? "has-error" : ""}`}>
            <label htmlFor="password">Password</label>
            <input type="password" id="password" name="password" required placeholder="••••••••" autoComplete="current-password"
              value={password} onChange={(e) => { setPassword(e.target.value); setErrors((er) => ({ ...er, password: false })); }} />
            <span className="error-text">Password is required.</span>
          </div>

          <div className="form-between">
            <label className="form-row-check" style={{ marginBottom: 0 }}>
              <input type="checkbox" id="remember" /> Remember me
            </label>
            <button type="button" className="form-link" style={{ background: "none", border: "none", padding: 0, fontSize: "0.875rem" }}
              onClick={() => onToast?.("Demo: password reset would be emailed to your college ID.")}>
              Forgot password?
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 18 }} disabled={busy}>
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="form-footnote" style={{ textAlign: "center", marginTop: 22, color: "var(--color-text-secondary)", fontSize: "0.92rem" }}>
          Don’t have an account?{" "}
          <button type="button" className="form-link" style={{ background: "none", border: "none", padding: 0, fontSize: "inherit" }} onClick={() => onNavigate("signup")}>Sign Up</button>
        </p>

        <p style={{ textAlign: "center", marginTop: 14, fontSize: "0.82rem", color: "var(--color-text-secondary)" }}>
          Demo accounts (work on any device): <strong>student@eventsphere.demo</strong> or <strong>team@eventsphere.demo</strong> · password <strong>demo123</strong>.<br />
          Accounts you create are stored only in this browser.
        </p>
      </div>
    </div>
  );
}
