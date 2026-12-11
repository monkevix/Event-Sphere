import Icon from "./Icon.jsx";
import { CATEGORIES, CATEGORY_TONES } from "../data/events.js";

/* Categories page — React port of vanilla/categories.html.
   Detailed cards show live counts from the events array; clicking one
   deep-links into the events view pre-filtered by that category. */

const DETAILS = {
  Technical: { icon: "code", desc: "Hackathons, expos, pitch nights and code sprints. Build, demo, and get hired. For builders and tinkerers." },
  Cultural: { icon: "music", desc: "Battle of bands, photowalks, dance battles and the grand Zenith fest. Where the campus comes alive." },
  Sports: { icon: "trophy", desc: "CPL, esports arenas, and inter-department leagues. Play hard, cheer louder." },
  Workshops: { icon: "pen", desc: "Hands-on sprints — Figma, wellness, robotics. Small groups, real mentors, portfolio-ready outcomes." },
  Competitions: { icon: "medal", desc: "Debate cups and CodeGolf — timed, judged, and rewarded. Bring your A-game." },
};

const HELP = [
  { icon: "search", title: "Discover faster", text: "Filter by category, search by venue or keyword, sort by date or popularity — all without reloading." },
  { icon: "sparkles", title: "Personal vibe", text: "Technical for builders, Cultural for performers, Sports for competitors — find your people." },
  { icon: "zap", title: "One-click register", text: "Once you pick a category, registration is instant. No forms, no queues." },
  { icon: "bell", title: "Stay updated", text: "We send category-specific digests — only the events you care about land in your inbox." },
];

export default function CategoriesPage({ events, onPickCategory, onNavigate }) {
  const counts = {};
  CATEGORIES.forEach((c) => { counts[c] = 0; });
  events.forEach((e) => { if (counts[e.category] !== undefined) counts[e.category]++; });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Find Your Vibe</p>
          <h1>Browse by Category</h1>
          <p className="page-hero-sub">Five tracks, dozens of experiences. Pick what excites you and dive straight into the events you’ll love.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="category-grid categories-page-grid">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`category-card detailed category-card--btn tone-${CATEGORY_TONES[c]}`}
                onClick={() => onPickCategory(c)}
              >
                <span className="category-icon" aria-hidden="true"><Icon name={DETAILS[c].icon} /></span>
                <span className="category-name">{c}</span>
                <p className="category-desc">{DETAILS[c].desc}</p>
                <span className="category-meta">
                  <span className="category-count">{counts[c] || 0} event{(counts[c] || 0) !== 1 ? "s" : ""}</span>
                  <span className="category-cta">Explore →</span>
                </span>
              </button>
            ))}
          </div>

          <div style={{ marginTop: 28, background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 14, padding: "18px 20px", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--color-text-secondary)" }}>
              <strong style={{ color: "var(--color-text)" }}>Not sure?</strong> Start with all events and filter as you go.
            </p>
            <button type="button" className="btn btn-primary btn-small" onClick={() => onNavigate("events")}>View All Events</button>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">How it works</p>
            <h2>From curiosity to front row</h2>
            <p className="section-subtext">We tag every event so you don’t have to hunt through posters.</p>
          </div>
          <div className="feature-grid">
            {HELP.map((f) => (
              <article className="feature-card" key={f.title}>
                <span className="feature-icon" aria-hidden="true"><Icon name={f.icon} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="stats-band" aria-label="Category statistics">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item"><span className="stat-number">{counts.Technical || 0}</span><span className="stat-label">Technical Events</span></div>
            <div className="stat-item"><span className="stat-number">{counts.Cultural || 0}</span><span className="stat-label">Cultural Events</span></div>
            <div className="stat-item"><span className="stat-number">{counts.Sports || 0}</span><span className="stat-label">Sports Events</span></div>
            <div className="stat-item"><span className="stat-number">{events.length}</span><span className="stat-label">Total Events</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
