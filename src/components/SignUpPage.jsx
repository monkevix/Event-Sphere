import { useRef, useState } from "react";
import Icon from "./Icon.jsx";
import Captcha from "./Captcha.jsx";
import { registerUser } from "../services/auth.js";

/* Sign-up page — React port of vanilla/signup.html (math captcha + Promise-based register). */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpPage({ onToast, onLogin, onNavigate }) {
  const [fields, setFields] = useState({ name: "", email: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const captchaRef = useRef(null);

  const set = (k) => (e) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    captchaRef.current?.clearError();
    const er = {};
    if (!fields.name.trim()) er.name = true;
    if (!EMAIL_RE.test(fields.email.trim())) er.email = true;
    if (fields.password.length < 6) er.password = true;
    if (fields.password !== fields.confirm || !fields.confirm) er.confirm = true;
    setErrors(er);
    if (!agree) { setFormError("Please agree to the Terms & Conditions."); return; }
    if (Object.keys(er).length) { setFormError("Please correct the highlighted fields."); return; }
    if (!captchaRef.current?.validate()) {
      setFormError("Incorrect CAPTCHA answer. Please try again.");
      captchaRef.current?.showError();
      return;
    }
    setBusy(true);
    try {
      const result = await registerUser({ name: fields.name.trim(), email: fields.email.trim(), password: fields.password });
      onToast?.("Account created! Welcome to EventSphere.");
      onLogin?.(result.user);
      onNavigate("home");
    } catch (err) {
      setFormError(err.message || "Sign up failed.");
      setBusy(false);
    }
  };

  const group = (k) => `form-group ${errors[k] ? "has-error" : ""}`;

  return (
    <div className="form-page">
      <div className="form-card">
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 12, background: "var(--color-gradient-amber)", color: "#0c0a09" }}>
            <Icon name="sparkles" size="1.35rem" />
          </span>
        </div>
        <h1 style={{ textAlign: "center" }}>Create your account</h1>
        <p className="subtitle" style={{ textAlign: "center" }}>Join 15,000+ students discovering campus events.</p>

        <div className="form-error" role="alert" aria-live="polite" style={formError ? { display: "block", background: "var(--color-error-bg)", color: "var(--color-danger)", border: "1px solid rgba(251,113,133,0.25)", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: "0.875rem" } : { display: "none" }}>
          {formError}
        </div>

        <form noValidate onSubmit={submit}>
          <div className={group("name")}>
            <label htmlFor="name">Full Name</label>
            <input type="text" id="name" name="name" required placeholder="Jordan Blake" autoComplete="name" value={fields.name} onChange={set("name")} />
            <span className="error-text">Please enter your full name.</span>
          </div>

          <div className={group("email")}>
            <label htmlFor="email">College Email</label>
            <input type="email" id="email" name="email" required placeholder="you@college.edu" autoComplete="email" value={fields.email} onChange={set("email")} />
            <span className="error-text">Please enter a valid college email.</span>
          </div>

          <div className={group("password")}>
            <label htmlFor="password">Password</label>
            <input type="password" id="password" name="password" required minLength={6} placeholder="At least 6 characters" autoComplete="new-password" value={fields.password} onChange={set("password")} />
            <span className="error-text">Password must be at least 6 characters.</span>
          </div>

          <div className={group("confirm")}>
            <label htmlFor="confirm-password">Confirm Password</label>
            <input type="password" id="confirm-password" name="confirm-password" required minLength={6} placeholder="Repeat password" autoComplete="new-password" value={fields.confirm} onChange={set("confirm")} />
            <span className="error-text">Passwords do not match.</span>
          </div>

          <label className="form-row-check">
            <input type="checkbox" id="agree" checked={agree} onChange={(e) => { setAgree(e.target.checked); setFormError(""); }} />{" "}
            I agree to the{" "}
            <button type="button" className="form-link" style={{ background: "none", border: "none", padding: 0, fontSize: "inherit" }} onClick={(e) => e.preventDefault()}>Terms &amp; Conditions</button>
          </label>

          <Captcha ref={captchaRef} />

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 18 }} disabled={busy}>
            {busy ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="form-footnote" style={{ textAlign: "center", marginTop: 22, color: "var(--color-text-secondary)", fontSize: "0.92rem" }}>
          Already have an account?{" "}
          <button type="button" className="form-link" style={{ background: "none", border: "none", padding: 0, fontSize: "inherit" }} onClick={() => onNavigate("signin")}>Sign In</button>
        </p>
      </div>
    </div>
  );
}
