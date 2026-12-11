import { useRef, useState } from "react";
import { subscribeNewsletter } from "../services/api.js";

export default function Newsletter({ onToast }) {
  // useState — form fields + busy state
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  // useRef — the email input, used for focus + aria-invalid toggling
  const inputRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    const val = email.trim();
    setBusy(true);
    try {
      // PROMISE — simulated async subscribe (rejects on invalid/already-subscribed)
      await subscribeNewsletter(val);
      onToast?.("You're subscribed! Weekly digests coming soon.");
      setEmail("");
      inputRef.current?.removeAttribute("aria-invalid");
    } catch (err) {
      onToast?.(err.message || "Subscription failed.", "error");
      inputRef.current?.setAttribute("aria-invalid", "true");
      inputRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="newsletter-band" id="newsletter" aria-labelledby="newsletter-heading">
      <div className="container container-narrow newsletter-content">
        <h2 id="newsletter-heading">Stay in the loop</h2>
        <p>Get a weekly digest of new and upcoming campus events, straight to your inbox.</p>
        <form className="newsletter-form" noValidate onSubmit={submit}>
          <label htmlFor="newsletterEmail" className="visually-hidden">Email address</label>
          <input
            ref={inputRef}
            type="email"
            id="newsletterEmail"
            name="newsletterEmail"
            placeholder="you@college.edu"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
      </div>
    </section>
  );
}
