import { useState } from "react";
import Icon from "./Icon.jsx";

/* Contact page — React port of vanilla/contact.html.
   Form validates inline and stores messages in localStorage: eventsphere_messages. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FAQS = [
  { q: "How fast do you reply?", a: "Under 12 hours on weekdays, under 24 hours on weekends. For urgent event-day issues, call the helpline." },
  { q: "Can I get a refund for a paid event?", a: "Refunds follow the official department's policy for that event. Contact us and we’ll connect you to the concerned department." },
  { q: "Can I attend events from other departments?", a: "Yes — if your eligibility matches the event (usually open to all Chitkara students). Check the event details for “Who can join”." },
];

export default function ContactPage({ onToast, onNavigate }) {
  const [fields, setFields] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const set = (k) => (e) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
    setFormError("");
    setSuccess("");
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!fields.name.trim()) er.name = true;
    if (!EMAIL_RE.test(fields.email.trim())) er.email = true;
    if (!fields.subject) er.subject = true;
    if (fields.message.trim().length < 10) er.message = true;
    setErrors(er);
    if (Object.keys(er).length) {
      setFormError("Please correct the highlighted fields.");
      return;
    }
    try {
      const inbox = JSON.parse(localStorage.getItem("eventsphere_messages") || "[]");
      inbox.push({ name: fields.name.trim(), email: fields.email.trim(), subject: fields.subject, message: fields.message.trim(), at: new Date().toISOString() });
      localStorage.setItem("eventsphere_messages", JSON.stringify(inbox));
    } catch { /* storage unavailable — still show success */ }
    setSuccess(`Thanks, ${fields.name.trim().split(" ")[0]}! Your message is sent. We'll reply to ${fields.email.trim()} within 24 hours.`);
    onToast?.("Message sent! We'll reply soon.");
    setFields({ name: "", email: "", subject: "", message: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const group = (k) => `form-group ${errors[k] ? "has-error" : ""}`;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">We’re here to help</p>
          <h1>Contact Us</h1>
          <p className="page-hero-sub">Questions about an event or trouble registering? Drop us a line — we reply within 24 hours.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="container contact-layout">
          <div className="contact-form-wrap">
            <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 18, padding: 28 }}>
              <h2 style={{ fontSize: "1.35rem", marginBottom: 6 }}>Send a message</h2>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.92rem", marginBottom: 22 }}>Fill the form and our team will get back to you on your college email.</p>

              <div role="alert" aria-live="polite" style={{ display: formError ? "block" : "none", background: "var(--color-error-bg)", color: "var(--color-danger)", border: "1px solid rgba(251,113,133,0.25)", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: "0.875rem" }}>
                {formError}
              </div>
              <div role="status" aria-live="polite" style={{ display: success ? "block" : "none", background: "var(--color-success-bg)", color: "var(--color-success)", border: "1px solid rgba(52,211,153,0.25)", borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontSize: "0.92rem" }}>
                {success}
              </div>

              <form noValidate onSubmit={submit}>
                <div className="form-row-2">
                  <div className={group("name")}>
                    <label htmlFor="c-name">Full Name</label>
                    <input type="text" id="c-name" required placeholder="Jordan Blake" autoComplete="name" value={fields.name} onChange={set("name")} />
                    <span className="error-text">Please enter your name.</span>
                  </div>
                  <div className={group("email")}>
                    <label htmlFor="c-email">College Email</label>
                    <input type="email" id="c-email" required placeholder="you@college.edu" autoComplete="email" value={fields.email} onChange={set("email")} />
                    <span className="error-text">Please enter a valid email.</span>
                  </div>
                </div>

                <div className={group("subject")}>
                  <label htmlFor="c-subject">Subject</label>
                  <select id="c-subject" required value={fields.subject} onChange={set("subject")}>
                    <option value="">Select a topic</option>
                    <option value="registration">Registration help</option>
                    <option value="event-info">Event information</option>
                    <option value="feedback">Feedback / Suggestion</option>
                    <option value="technical">Technical support</option>
                    <option value="other">Other</option>
                  </select>
                  <span className="error-text">Please select a subject.</span>
                </div>

                <div className={group("message")}>
                  <label htmlFor="c-message">Message</label>
                  <textarea id="c-message" required placeholder="Tell us how we can help..." rows="5" value={fields.message} onChange={set("message")}></textarea>
                  <span className="error-text">Please enter your message (min 10 characters).</span>
                </div>

                <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 18 }}>Send Message</button>
                <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)", textAlign: "center", marginTop: 10 }}>Avg. reply time: under 12 hours on weekdays</p>
              </form>
            </div>
          </div>

          <div className="contact-info">
            <div className="info-card">
              <span className="info-icon" aria-hidden="true"><Icon name="mail" /></span>
              <h3>Email</h3>
              <p><a href="mailto:support@eventsphere.edu" className="form-link">support@eventsphere.edu</a></p>
              <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)" }}>For registrations, refunds, and general help.</p>
            </div>
            <div className="info-card">
              <span className="info-icon" aria-hidden="true"><Icon name="phone" /></span>
              <h3>Phone</h3>
              <p><a href="tel:+919876543210" className="form-link">+91 98765 43210</a></p>
              <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)" }}>Mon–Sat, 10 AM – 6 PM IST</p>
            </div>
            <div className="info-card">
              <span className="info-icon" aria-hidden="true"><Icon name="pin" /></span>
              <h3>Campus Office</h3>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Chitkara University, Punjab<br />
                Chandigarh–Patiala National Highway (NH-64)<br />
                Village Jhansla, Tehsil Rajpura<br />
                District Patiala, Punjab — 140401
              </p>
              <a href="https://maps.google.com/?q=Chitkara+University+Punjab+Jhansla+Rajpura" target="_blank" rel="noopener" className="btn btn-outline btn-small" style={{ marginTop: 12 }}>Open in Maps ↗</a>
            </div>
            <div className="info-card">
              <span className="info-icon" aria-hidden="true"><Icon name="clock" /></span>
              <h3>Visit Hours</h3>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>Mon–Sat, 9:00 AM – 5:00 PM IST<br />Student Help Desk, Admin Block<br />Closed on university holidays</p>
              <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)", marginTop: 8 }}>For directions, use the map below.</p>
            </div>
            <div className="map-placeholder" aria-hidden="true">
              <div className="map-grid"></div>
              <div className="map-pin"><Icon name="pin" size="1.8rem" /></div>
              <p className="map-label">Chitkara University, Rajpura — NH-64</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container container-narrow" style={{ textAlign: "center" }}>
          <h2 style={{ marginBottom: 12 }}>Often asked</h2>
          <div className="faq-list" style={{ textAlign: "left" }}>
            {FAQS.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <button type="button" className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => onNavigate("home", "#faq")}>View full FAQ</button>
        </div>
      </section>
    </>
  );
}
