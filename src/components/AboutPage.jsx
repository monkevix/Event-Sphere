import Icon from "./Icon.jsx";

/* About page — React port of vanilla/about.html */

const PRINCIPLES = [
  { icon: "target", title: "Student-first", text: "Every decision starts with: does this help a student discover or join an event faster?" },
  { icon: "users", title: "Inclusive by default", text: "Accessible design, vernacular-friendly copy, low-bandwidth friendly pages." },
  { icon: "wrench", title: "Always up to date", text: "Listings are updated by the university — you always see the official time, venue, and registration status." },
  { icon: "lock", title: "Trust & safety", text: "College-email verification, clear data use, and respect for your inbox." },
];

const TIMELINE = [
  { date: "2024 — The Poster Problem", title: "Idea born in a corridor", text: "Two friends missed a hackathon because the poster was behind a pillar. They sketched EventSphere on a napkin that night." },
  { date: "2025 — First Campus Pilot", title: "One college, 18 events", text: "Launched with the Cultural Committee. 600 sign-ups in week one. Zero queues at registration desks." },
  { date: "2026 — Live at Chitkara", title: "Growing across campus", text: "Now covering tech fests, sports leagues, workshops and competitions across every department at Chitkara University." },
];

const TEAM = [
  { initials: "AS", name: "Ananya Sharma", role: "Product & Design — 4th Year, CSE", bio: "Obsessed with clean UI and faster flows. Led the redesign that cut registration to 12 seconds.", grad: undefined },
  { initials: "RS", name: "Rohan Singh", role: "Engineering — 3rd Year, ECE", bio: "Built the event filtering and offline caching. Can explain a regex at 2 AM.", grad: "linear-gradient(135deg,#ec4899 0%, #a855f7 100%)" },
  { initials: "PK", name: "Priya Kulkarni", role: "Community Lead — Event Coordinator", bio: "Keeps every listing accurate — from venue changes to registration deadlines.", grad: undefined },
  { initials: "AD", name: "Aman Desai", role: "Content & Outreach — 2nd Year, ME", bio: "Writes the event copy you actually want to read. Also runs the Instagram.", grad: "linear-gradient(135deg,#34d399 0%, #2F5CFF 100%)" },
  { initials: "NV", name: "Neha Verma", role: "Operations — MBA", bio: "Coordinates venues and schedules so every listing matches the official campus calendar.", grad: undefined },
  { initials: "You", name: "You?", role: "Student Volunteer", bio: "Want to help test new features or give feedback? Say hello on the contact page — we'd love to hear from you.", grad: "linear-gradient(135deg,#f59e0b 0%, #ec4899 100%)", you: true },
];

export default function AboutPage({ onNavigate }) {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Our Story</p>
          <h1>Built by students, for students.</h1>
          <p className="page-hero-sub">We were tired of missing events because info was scattered across posters, WhatsApp groups and last-minute announcements. So we built EventSphere — one clean place for every campus event.</p>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div>
            <h2 style={{ marginBottom: 16 }}>Our Mission</h2>
            <p style={{ fontSize: "1.05rem", color: "var(--color-text-secondary)", lineHeight: 1.7, marginBottom: 18 }}>
              Make campus life discoverable. Whether it’s a hackathon at midnight or a cultural fest that takes over the grounds — no student should hear about it after it’s over.
            </p>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, marginBottom: 22 }}>
              EventSphere started as a final-year FEE project for Chitkara University. We handle discovery, registration, and reminders so students can focus on showing up — everything listed here is curated by the university.
            </p>
            <div className="about-checks">
              <span>✓ One-click registration</span>
              <span>✓ Verified college emails</span>
              <span>✓ Mobile-first, fast, accessible</span>
            </div>
            <div style={{ marginTop: 26, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate("events")}>Explore Events</button>
              <button type="button" className="btn btn-outline" onClick={() => onNavigate("contact")}>Contact Us</button>
            </div>
          </div>
          <div className="about-visual">
            <div className="about-card-stack">
              <div className="about-stat-card">
                <span className="about-stat-num">120+</span>
                <span className="about-stat-label">Events Hosted</span>
              </div>
              <div className="about-stat-card">
                <span className="about-stat-num">15k+</span>
                <span className="about-stat-label">Students</span>
              </div>
              <div className="about-stat-card" style={{ gridColumn: "1 / -1", background: "var(--color-gradient-amber)", color: "#0c0a09", border: "none" }}>
                <span className="about-stat-num" style={{ color: "#0c0a09" }}>40+</span>
                <span className="about-stat-label" style={{ color: "#0c0a09", opacity: 0.9 }}>Departments &amp; Clubs</span>
              </div>
            </div>
            <p style={{ textAlign: "center", fontSize: "0.82rem", color: "var(--color-text-secondary)", marginTop: 12 }}>Built for students of Chitkara University, Punjab</p>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">What we value</p>
            <h2>Principles we build on</h2>
          </div>
          <div className="feature-grid">
            {PRINCIPLES.map((p) => (
              <article className="feature-card" key={p.title}>
                <span className="feature-icon" aria-hidden="true"><Icon name={p.icon} /></span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">Journey</p>
            <h2>How we got here</h2>
          </div>
          <div className="timeline">
            {TIMELINE.map((t) => (
              <div className="timeline-item" key={t.date}>
                <span className="timeline-dot"></span>
                <div className="timeline-content">
                  <span className="timeline-date">{t.date}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="team">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">People behind the portal</p>
            <h2>Meet the Team</h2>
            <p className="section-subtext">Students, designers and engineers who keep EventSphere running between lectures.</p>
          </div>
          <div className="team-grid">
            {TEAM.map((m) => (
              <article className="team-card" key={m.name}>
                <span className="avatar" style={{ width: 56, height: 56, fontSize: "1rem", ...(m.grad ? { background: m.grad } : {}) }}>{m.initials}</span>
                <h3>{m.name}</h3>
                <p className="team-role">{m.role}</p>
                <p className="team-bio">{m.you ? <>Want to help test new features or give feedback? <button type="button" className="form-link" style={{ background: "none", border: "none", padding: 0, fontSize: "inherit" }} onClick={() => onNavigate("contact")}>Say hello</button> — we'd love to hear from you.</> : m.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="stats-band" style={{ marginTop: 0 }}>
        <div className="container" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center" }}>
          <h2 style={{ color: "#0c0a09", margin: 0 }}>Ready to join EventSphere?</h2>
          <p style={{ color: "#0c0a09", opacity: 0.85, maxWidth: 560, margin: 0 }}>Create a free account in 30 seconds and never miss what’s happening on your campus again.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <button type="button" className="btn" style={{ background: "#0c0a09", color: "white" }} onClick={() => onNavigate("signup")}>Create Account</button>
            <button type="button" className="btn" style={{ background: "rgba(12,10,9,0.1)", color: "#0c0a09", border: "1px solid rgba(12,10,9,0.2)" }} onClick={() => onNavigate("events")}>Browse Events</button>
          </div>
        </div>
      </section>
    </>
  );
}
