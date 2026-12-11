import { useEffect, useReducer, useState } from "react";
import Icon from "./Icon.jsx";
import Modal from "./Modal.jsx";
import {
  subscribe, getEvents, getEvent, allRegs, capacity, filled, admin,
  CATEGORIES, CAT, seatBadgeInfo, checkIn, download, registrationsCsv,
  toISO, addDays, fmtDate, parseDate, to12h, to24h, status,
} from "../services/store.js";
import { CATEGORY_COLORS } from "../data/events.js";

const IMAGES = ["", "/images/hackathon1.jpeg", "/images/latenight-hackathon.jpeg", "/images/concert.jpeg", "/images/bigfest.jpg", "/images/session.jpeg", "/images/public-speaking.jpeg", "/images/sports.jpeg", "/images/esports.jpg", "/images/aiexpo.jpg", "/images/pitchdeck.jpg", "/images/yogamat.jpg", "/images/clgphotograph.jpeg"];
const TABS = [["overview", "Overview"], ["events", "Events"], ["regs", "Registrations"], ["checkin", "Check-in"]];

/* Admin panel — React port of vanilla/admin.html (demo passcode admin123, session only). */
export default function AdminPage({ onToast, onOpenEvent }) {
  const [, force] = useReducer((x) => x + 1, 0);
  const [authed, setAuthed] = useState(admin.isAuthed());
  const [tab, setTab] = useState("overview");
  const [regEvent, setRegEvent] = useState("all");
  const [regQuery, setRegQuery] = useState("");
  const [editing, setEditing] = useState(null); // event object or "new"
  const [deleting, setDeleting] = useState(null);
  const [ciMsg, setCiMsg] = useState(null);
  useEffect(() => subscribe(force), []);

  if (!authed) {
    return (
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <section className="page-hero" style={{ padding: "24px 0" }}>
            <div className="container" style={{ paddingInline: 0 }}>
              <p className="eyebrow">Organizer Tools</p>
              <h1>Admin Panel</h1>
              <p className="page-hero-sub">Manage events, view registrations, check attendees in and export data. Everything is stored in this browser only.</p>
            </div>
          </section>
          <form className="form-card es-admin-gate" noValidate onSubmit={(e) => {
            e.preventDefault();
            const p = e.target.pass.value;
            if (admin.login(p)) setAuthed(true);
            else onToast?.("Wrong passcode.", "error");
          }}>
            <h1 style={{ fontSize: "1.5rem" }}>Admin sign-in</h1>
            <p className="subtitle">Demo passcode: <code>{admin.pass}</code> (kept only for this tab's session).</p>
            <div className="form-group">
              <label htmlFor="pass">Passcode</label>
              <input id="pass" name="pass" type="password" autoComplete="off" />
            </div>
            <button className="btn btn-primary btn-block" type="submit">Unlock admin panel</button>
          </form>
        </div>
      </section>
    );
  }

  const evs = getEvents();
  const regs = allRegs();

  /* ---------- overview ---------- */
  const conf = regs.filter((r) => r.status === "registered");
  const cap = evs.reduce((s, x) => s + capacity(x), 0);
  const fil = evs.reduce((s, x) => s + filled(x), 0);
  const revenue = regs.reduce((s, r) => s + (r.paid || 0), 0);
  const catParts = CATEGORIES.map((c) => ({ l: c, c: CATEGORY_COLORS[c], v: evs.filter((x) => x.category === c).length }));
  const today = toISO(new Date());
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const iso = addDays(today, -i);
    days.push({ label: fmtDate(iso), short: parseDate(iso).getDate(), v: regs.filter((r) => toISO(new Date(r.ts)) === iso).length });
  }
  const top = evs.slice()
    .sort((a, b) => filled(b) / capacity(b) - filled(a) / capacity(a))
    .slice(0, 12)
    .map((x) => ({ label: x.title, filled: filled(x), cap: capacity(x), color: CATEGORY_COLORS[x.category] }));

  const barChart = (rows) => {
    const max = Math.max(...rows.map((r) => r.cap), 1);
    return (
      <div className="es-bars">
        {rows.map((r) => (
          <div className="es-bar-row" key={r.label} title={`${r.label}: ${r.filled} of ${r.cap}`}>
            <span className="es-bar-label">{r.label}</span>
            <div className="es-bar-track">
              <div className="es-bar-cap" style={{ width: "100%" }}>
                <div className="es-bar-fill" style={{ width: Math.min(100, (r.filled / r.cap) * 100) + "%", background: r.color }} />
              </div>
            </div>
            <span className="es-bar-val">{r.filled}/{r.cap}</span>
          </div>
        ))}
      </div>
    );
  };
  const donut = (parts) => {
    const total = parts.reduce((s, p) => s + p.v, 0) || 1;
    const R = 15.9155;
    let off = 25;
    const segs = parts.filter((p) => p.v > 0).map((p) => {
      const len = (p.v / total) * 100;
      const s = <circle key={p.l} r={R} cx="21" cy="21" fill="transparent" stroke={p.c} strokeWidth="6" strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={off} />;
      off -= len;
      return s;
    });
    return (
      <div className="es-donut-wrap">
        <svg viewBox="0 0 42 42" className="es-donut" role="img" aria-label="Events by category">
          <circle r={R} cx="21" cy="21" fill="transparent" stroke="var(--color-border)" strokeWidth="6" />
          {segs}
          <text x="21" y="22.5" textAnchor="middle" className="es-donut-n">{total}</text>
        </svg>
        <ul className="es-donut-leg">
          {parts.map((p) => <li key={p.l}><i style={{ background: p.c }} />{p.l} <strong>{p.v}</strong></li>)}
        </ul>
      </div>
    );
  };
  const dayBars = () => {
    const max = Math.max(...days.map((d) => d.v), 1);
    return (
      <div className="es-days">
        {days.map((d) => (
          <div className="es-daycol" key={d.label} title={`${d.label}: ${d.v}`}>
            <div className="es-daybar"><span style={{ height: (d.v / max) * 100 + "%" }} /></div>
            <small>{d.short}</small>
          </div>
        ))}
      </div>
    );
  };

  /* ---------- registrations tab ---------- */
  let regList = regs.slice().sort((a, b) => b.ts - a.ts);
  if (regEvent !== "all") regList = regList.filter((r) => r.eventId === regEvent);
  if (regQuery) {
    const q = regQuery.toLowerCase();
    regList = regList.filter((r) => (r.name + " " + r.email + " " + r.ticketId).toLowerCase().includes(q));
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Organizer Tools</p>
          <h1>Admin Panel</h1>
          <p className="page-hero-sub">Manage events, view registrations, check attendees in and export data. Everything is stored in this browser only.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="es-tabs" role="tablist">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" className={tab === id ? "active" : ""} data-tab={id} type="button" onClick={() => setTab(id)}>{label}</button>
            ))}
            <span className="es-tabs-sp" />
            <button className="btn btn-ghost btn-small" type="button" onClick={() => { admin.logout(); setAuthed(false); }}>Lock panel</button>
          </div>

          <div className="es-tab-body">
            {tab === "overview" && (
              <>
                <div className="es-stat-grid es-stat-grid-6">
                  <div className="es-stat"><strong>{evs.length}</strong><span>Events</span></div>
                  <div className="es-stat"><strong>{fil}<small>/{cap}</small></strong><span>Seats filled</span></div>
                  <div className="es-stat"><strong>{conf.length}</strong><span>Registrations here</span></div>
                  <div className="es-stat"><strong>{regs.filter((r) => r.status === "waitlist").length}</strong><span>On waitlists</span></div>
                  <div className="es-stat"><strong>{conf.filter((r) => r.attended).length}</strong><span>Checked in</span></div>
                  <div className="es-stat"><strong>₹{revenue}</strong><span>Demo revenue</span></div>
                </div>
                <div className="es-chart-grid">
                  <div className="aside-card">
                    <h3>Seat fill by event</h3>
                    <p className="es-muted" style={{ fontSize: ".8rem", marginBottom: 12, color: "var(--color-text-secondary)" }}>Each bar shows how full the event is (seats taken ÷ capacity).</p>
                    {barChart(top)}
                  </div>
                  <div className="aside-card">
                    <h3>Events by category</h3>
                    {donut(catParts)}
                    <h3 style={{ marginTop: 24 }}>Registrations — last 14 days</h3>
                    <p className="es-muted" style={{ fontSize: ".8rem", marginBottom: 8, color: "var(--color-text-secondary)" }}>From this browser's data.</p>
                    {dayBars()}
                  </div>
                </div>
              </>
            )}

            {tab === "events" && (
              <>
                <div className="es-toolbar-row">
                  <button className="btn btn-primary" type="button" onClick={() => setEditing("new")}>+ Add event</button>
                  <button className="btn btn-ghost" type="button" onClick={() => {
                    admin.restoreDefaults();
                    onToast?.("Defaults restored.");
                  }}>Restore default events</button>
                </div>
                <div className="es-table-wrap">
                  <table className="es-table">
                    <thead><tr><th>Event</th><th>Category</th><th>When</th><th>Seats</th><th>Price</th><th /></tr></thead>
                    <tbody>
                      {evs.slice().sort((a, b) => startAtSort(a, b)).map((x) => (
                        <tr key={x.id}>
                          <td><strong>{x.title}</strong><br /><span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{x.venue}</span></td>
                          <td><span className={`pill ${x.pill}`}>{x.category}</span></td>
                          <td>{x.displayDate}<br /><span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{x.time}</span></td>
                          <td>{filled(x)} / {capacity(x)}</td>
                          <td>{x.price}</td>
                          <td className="es-td-actions">
                            <button className="btn btn-outline btn-small" type="button" onClick={() => setEditing(x)}>Edit</button>
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => setDeleting(x)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                      {!evs.length && <tr><td colSpan={6}>No events. Add one!</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === "regs" && (
              <>
                <div className="es-toolbar-row">
                  <select aria-label="Filter by event" value={regEvent} onChange={(e) => setRegEvent(e.target.value)}>
                    <option value="all">All events</option>
                    {evs.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
                  </select>
                  <input type="search" placeholder="Search name, email or ticket…" value={regQuery} onChange={(e) => setRegQuery(e.target.value)} />
                  <button className="btn btn-outline" type="button" onClick={() => {
                    if (!regList.length) return onToast?.("No registrations to export.", "error");
                    download("eventsphere-registrations.csv", registrationsCsv(regList), "text/csv");
                  }}>Export CSV</button>
                </div>
                <div className="es-table-wrap">
                  <table className="es-table">
                    <thead><tr><th>Ticket</th><th>Attendee</th><th>Event</th><th>Status</th><th>Team</th><th>Paid</th><th>Check-in</th></tr></thead>
                    <tbody>
                      {regList.map((r) => {
                        const ev = getEvent(r.eventId);
                        return (
                          <tr key={r.id}>
                            <td><code>{r.ticketId}</code></td>
                            <td>
                              {r.name}<br /><span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{r.email}</span>
                              {r.attendee && <><br /><span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{r.attendee.phone} · {r.attendee.roll} · {r.attendee.branch}, {r.attendee.year}</span></>}
                            </td>
                            <td>{ev ? ev.title : r.eventId}</td>
                            <td><span className={`es-badge es-badge-${r.status === "registered" ? "open" : "almost"}`}>{r.status}</span></td>
                            <td>{r.team ? <>{r.team.name}<br /><span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{r.team.members.length + 1} members</span></> : "—"}</td>
                            <td>{r.paid ? "₹" + r.paid : "—"}</td>
                            <td>
                              {r.status !== "registered" ? "—" : r.attended
                                ? <button className="btn btn-ghost btn-small" type="button" onClick={() => { admin.updateRecord(r.id, { attended: false, attendedAt: null }); }}>✓ In · Undo</button>
                                : <button className="btn btn-outline btn-small" type="button" onClick={() => { const res = checkIn(r.ticketId); onToast?.(res.message, res.ok ? "success" : "error"); }}>Check in</button>}
                            </td>
                          </tr>
                        );
                      })}
                      {!regList.length && <tr><td colSpan={7}>No registrations yet. Register for an event from a student account, then come back.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === "checkin" && (
              <>
                <div className="aside-card es-checkin">
                  <h3>Check in an attendee</h3>
                  <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>Type the ticket code (e.g. <code>ES-AB12CD34</code>) or paste the text a QR scanner reads from the ticket.</p>
                  <form className="es-ci-form" onSubmit={(e) => {
                    e.preventDefault();
                    const v = e.target.ciCode.value;
                    const r = checkIn(v);
                    setCiMsg({ ok: r.ok, text: r.message });
                    if (r.ok) e.target.reset();
                  }}>
                    <input id="ciCode" name="ciCode" placeholder="ES-XXXXXXXXX" autoComplete="off" />
                    <button className="btn btn-primary" type="submit">Check in</button>
                  </form>
                  {ciMsg && <p className={`es-ci-msg ${ciMsg.ok ? "ok" : "bad"}`} role="status">{ciMsg.text}</p>}
                </div>
                <div className="aside-card" style={{ marginTop: 16 }}>
                  <h3>Recent check-ins</h3>
                  {(() => {
                    const recent = allRegs().filter((r) => r.attended).sort((a, b) => (b.attendedAt || 0) - (a.attendedAt || 0)).slice(0, 8);
                    return recent.length ? (
                      <ul className="es-notifs">
                        {recent.map((r) => (
                          <li key={r.id}>{r.name} — {(getEvent(r.eventId) || {}).title || r.eventId}<time>{new Date(r.attendedAt).toLocaleString()}</time></li>
                        ))}
                      </ul>
                    ) : <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>Nobody checked in yet.</p>;
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {editing && (
        <EventFormModal
          ev={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onToast={onToast}
        />
      )}
      {deleting && (
        <Modal onClose={() => setDeleting(null)}>
          <button className="es-modal-x" data-close aria-label="Close" onClick={() => setDeleting(null)}>✕</button>
          <h3>Delete “{deleting.title}”?</h3>
          <p className="es-modal-sub">
            It will disappear from the site{admin.isBuiltIn(deleting.id) ? ' (you can bring it back with "Restore default events")' : ""}.
          </p>
          <div className="es-modal-actions">
            <button className="btn btn-ghost" data-close type="button" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={() => {
              admin.deleteEvent(deleting.id);
              setDeleting(null);
              onToast?.("Event deleted.");
            }}>Delete</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function startAtSort(a, b) {
  return a.date === b.date ? 0 : a.date < b.date ? -1 : 1;
}

/* ---------- add / edit event form ---------- */
function EventFormModal({ ev, onClose, onToast }) {
  const isNew = !ev;
  const x = ev || {
    title: "", category: "Technical", date: addDays(toISO(new Date()), 7),
    time: "10:00 AM", endTime: "1:00 PM", venue: "", price: "Free", capacity: 100, image: "",
    description: "", organizer: "", tags: [],
  };
  const [f, setF] = useState({
    title: x.title, category: x.category, date: x.date, start: to24h(x.time), end: to24h(x.endTime || x.time),
    venue: x.venue, price: x.price, cap: capacity(x), img: x.image || "", org: x.organizer || "",
    tags: (x.tags || []).join(", "), desc: x.description || "",
  });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setErr("");
    if (f.title.trim().length < 3) return setErr("Title is required (min 3 characters).");
    if (!f.date || !f.start || !f.end) return setErr("Date, start and end time are required.");
    if (f.end <= f.start) return setErr("End time must be after start time.");
    if (!f.venue.trim()) return setErr("Venue is required.");
    if (!(Number(f.cap) >= 1)) return setErr("Capacity must be at least 1.");
    const meta = CAT[f.category];
    const data = {
      id: x.id || (f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36).slice(-4)),
      title: f.title.trim(), category: f.category, pill: meta.pill, poster: meta.poster, icon: meta.icon,
      date: f.date, time: to12h(f.start), endTime: to12h(f.end),
      venue: f.venue.trim(), price: f.price.trim() || "Free", capacity: Number(f.cap),
      image: f.img, organizer: f.org.trim() || "Campus Admin",
      tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
      description: f.desc.trim() || f.title.trim(),
      longDescription: f.desc.trim() || f.title.trim(),
    };
    if (isNew) data.attendees = 0;
    admin.saveEvent(data);
    onClose();
    onToast?.(isNew ? "Event created." : "Event updated.");
  };

  return (
    <Modal onClose={onClose} wide>
      <button className="es-modal-x" data-close aria-label="Close" onClick={onClose}>✕</button>
      <h3>{isNew ? "Add event" : "Edit event"}</h3>
      <form noValidate className="es-grid-form" onSubmit={submit}>
        <div className="form-group span2">
          <label htmlFor="fTitle">Title</label>
          <input id="fTitle" value={f.title} maxLength={80} onChange={set("title")} />
        </div>
        <div className="form-group">
          <label htmlFor="fCat">Category</label>
          <select id="fCat" value={f.category} onChange={set("category")}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="fDate">Date</label>
          <input id="fDate" type="date" value={f.date} onChange={set("date")} />
        </div>
        <div className="form-group">
          <label htmlFor="fStart">Starts</label>
          <input id="fStart" type="time" value={f.start} onChange={set("start")} />
        </div>
        <div className="form-group">
          <label htmlFor="fEnd">Ends</label>
          <input id="fEnd" type="time" value={f.end} onChange={set("end")} />
        </div>
        <div className="form-group">
          <label htmlFor="fVenue">Venue</label>
          <input id="fVenue" value={f.venue} onChange={set("venue")} />
        </div>
        <div className="form-group">
          <label htmlFor="fPrice">Price (e.g. Free, ₹99, ₹199 / team)</label>
          <input id="fPrice" value={f.price} onChange={set("price")} />
        </div>
        <div className="form-group">
          <label htmlFor="fCap">Capacity (seats)</label>
          <input id="fCap" type="number" min="1" value={f.cap} onChange={set("cap")} />
        </div>
        <div className="form-group">
          <label htmlFor="fImg">Poster</label>
          <select id="fImg" value={f.img} onChange={set("img")}>
            {IMAGES.map((i) => <option key={i} value={i}>{i ? i.replace("/images/", "") : "No image (icon)"}</option>)}
          </select>
        </div>
        <div className="form-group span2">
          <label htmlFor="fOrg">Organizer</label>
          <input id="fOrg" value={f.org} onChange={set("org")} />
        </div>
        <div className="form-group span2">
          <label htmlFor="fTags">Tags (comma separated — use “Team 2–4” to make it a team event)</label>
          <input id="fTags" value={f.tags} onChange={set("tags")} />
        </div>
        <div className="form-group span2">
          <label htmlFor="fDesc">Description</label>
          <textarea id="fDesc" rows={3} value={f.desc} onChange={set("desc")} />
        </div>
        <p className="es-form-error span2" role="alert">{err}</p>
        <div className="es-modal-actions span2">
          <button type="button" className="btn btn-ghost" data-close onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="submit">{isNew ? "Create event" : "Save changes"}</button>
        </div>
      </form>
    </Modal>
  );
}
