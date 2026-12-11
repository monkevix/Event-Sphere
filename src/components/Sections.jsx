import Icon from "./Icon.jsx";
import { CATEGORY_TONES } from "../data/events.js";
import { filled, capacity, status, seatBadgeInfo } from "../services/store.js";

/* ---------- Categories — icon tiles mapped from an array, click → filtered events view ---------- */
const CATEGORY_TILES = [
  { filter: "Technical", icon: "code", name: "Technical" },
  { filter: "Cultural", icon: "music", name: "Cultural" },
  { filter: "Sports", icon: "trophy", name: "Sports" },
  { filter: "Workshops", icon: "pen", name: "Workshops" },
  { filter: "Competitions", icon: "medal", name: "Competitions" },
];

export function Categories({ onPickCategory }) {
  return (
    <section className="section" id="categories" aria-labelledby="categories-heading">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Explore by Interest</p>
          <h2 id="categories-heading">Event Categories</h2>
          <p className="section-subtext">Find exactly the kind of event you're looking for.</p>
        </div>
        <div className="category-grid">
          {CATEGORY_TILES.map((c) => (
            <button
              key={c.filter}
              type="button"
              className={`category-card category-card--btn tone-${CATEGORY_TONES[c.filter]}`}
              onClick={() => onPickCategory(c.filter)}
            >
              <span className="category-icon" aria-hidden="true"><Icon name={c.icon} /></span>
              <span className="category-name">{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Trending — top 3 upcoming events by seats filled (sort + slice) ---------- */
export function Trending({ events, onOpenEvent }) {
  const list = events
    .filter((e) => status(e) !== "ended")
    .sort((a, b) => filled(b) - filled(a))
    .slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="trending-heading">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">🔥 Hot right now</p>
          <h2 id="trending-heading">Trending on Campus</h2>
          <p className="section-subtext">The events filling up fastest — ranked by seats taken right now.</p>
        </div>
        <div className="card-grid card-grid-3">
          {list.map((ev, i) => {
            const badge = seatBadgeInfo(ev);
            const pct = Math.min(100, Math.round((filled(ev) / capacity(ev)) * 100));
            const fillKey = ["open", "almost", "full"].includes(badge.key) ? badge.key : "open";
            return (
              <article className="event-card event-card--compact" key={ev.id}>
                <div className={`event-poster ${ev.poster} has-image`} aria-hidden="true">
                  <img src={ev.image} alt="" loading="lazy" />
                </div>
                <div className="event-card-body">
                  <div className="es-row-top">
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "var(--color-accent)" }}>#{i + 1}</span>
                    <span className={`pill ${ev.pill}`}>{ev.category}</span>
                  </div>
                  <h3 className="event-title">
                    <button type="button" onClick={() => onOpenEvent(ev.id)} style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", cursor: "pointer", textAlign: "left" }}>
                      {ev.title}
                    </button>
                  </h3>
                  <ul className="event-meta">
                    <li><Icon name="calendar" /> {ev.displayDate} · {ev.time}</li>
                    <li><Icon name="pin" /> {ev.venue}</li>
                  </ul>
                  <div className="es-seatmeter" title={`${filled(ev)} of ${capacity(ev)} seats taken`}>
                    <div className="es-seatmeter-bar"><span className={`es-fill-${fillKey}`} style={{ width: pct + "%" }} /></div>
                    <div className="es-seatmeter-label"><span>{filled(ev)}/{capacity(ev)} seats</span><strong>{pct}% full</strong></div>
                  </div>
                  <div className="es-card-status"><span className={`es-badge ${badge.cls}`}>{badge.label}</span></div>
                  <button className="btn btn-primary btn-small btn-block" type="button" onClick={() => onOpenEvent(ev.id)}>Details</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Why choose / features ---------- */
const FEATURES = [
  { icon: "zap", title: "One-Click Registration", text: "Sign up for any event on campus in seconds, no paperwork or queues required." },
  { icon: "bell", title: "Never Miss an Event", text: "Browse a single, organized calendar of everything happening across your college." },
  { icon: "lock", title: "Verified College Access", text: "Only verified college email IDs can register, keeping the community authentic." },
  { icon: "smartphone", title: "Built for Every Screen", text: "A clean, responsive experience whether you're on a laptop or your phone." },
];

export function WhyChoose() {
  return (
    <section className="section section-alt" id="why-choose" aria-labelledby="why-heading">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">The EventSphere Advantage</p>
          <h2 id="why-heading">Why Choose EventSphere</h2>
          <p className="section-subtext">Built by students, for students — everything you need in one place.</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature-card" key={f.title}>
              <span className="feature-icon" aria-hidden="true"><Icon name={f.icon} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Stats band — numbers arrive via a Promise (fetchStats) ---------- */
export function Stats({ stats }) {
  return (
    <section className="stats-band" aria-labelledby="stats-heading">
      <div className="container">
        <h2 id="stats-heading" className="visually-hidden">EventSphere Statistics</h2>
        <div className="stats-grid">
          {stats.map((s) => (
            <div className="stat-item" key={s.label}>
              <span className="stat-number">{s.number}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */
const STEPS = [
  { n: 1, title: "Discover", text: "Browse every campus event in one place. Filter by category, search by name or venue, and sort by date." },
  { n: 2, title: "Register", text: "Create a free account with your college email and join any event in a single click." },
  { n: 3, title: "Attend", text: "Show your college ID at the venue. Your registrations stay saved to your account." },
];

export function HowItWorks() {
  return (
    <section className="section" id="how-it-works" aria-labelledby="how-heading">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">How It Works</p>
          <h2 id="how-heading">Three steps to your next event</h2>
          <p className="section-subtext">No paperwork, no queues — EventSphere keeps it simple.</p>
        </div>
        <div className="feature-grid">
          {STEPS.map((s) => (
            <article className="feature-card" key={s.n}>
              <span className="step-num" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ (native details/summary accordion) ---------- */
const FAQS = [
  { q: "Who can register on EventSphere?", a: "Any currently enrolled student with a valid college email ID can create an account and register for events." },
  { q: "Is there a fee to use EventSphere?", a: "Creating an account and browsing events is completely free. Some events may have their own participation fee, shown on the event's details page." },
  { q: "Can I register for multiple events?", a: "Yes, you can register for as many events as you like, as long as their schedules don't clash." },
  { q: "How do I get updates about an event?", a: "Once registered, updates are shared via your registered college email and shown on the event's details page." },
];

export function Faq() {
  return (
    <section className="section section-alt" id="faq" aria-labelledby="faq-heading">
      <div className="container container-narrow">
        <div className="section-heading">
          <p className="eyebrow">Have Questions?</p>
          <h2 id="faq-heading">Frequently Asked Questions</h2>
        </div>
        <div className="faq-list">
          {FAQS.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
