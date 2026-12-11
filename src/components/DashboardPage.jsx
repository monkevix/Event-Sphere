import { useEffect, useReducer, useState } from "react";
import Icon from "./Icon.jsx";
import {
  subscribe, stats, myRecords, getEvent, savedIds, recommend, myNotifs,
  markNotifsSeen, clearNotifs, status, startAt, seatBadgeInfo, googleCalUrl, downloadIcs, toggleSaved,
  reviewsFor, countdown, waitlistPosition, exportData, importData, download,
} from "../services/store.js";

function Row({ ev, rec, extra, actions }) {
  return (
    <article className="es-row">
      <button type="button" className={`es-row-img ${ev.poster}`} onClick={() => actions.onOpenEvent(ev.id)} style={{ border: "none", padding: 0, cursor: "pointer" }}>
        {ev.image ? <img src={encodeURI(ev.image)} alt="" loading="lazy" /> : <Icon name={ev.icon} size="1.6rem" />}
      </button>
      <div className="es-row-body">
        <div className="es-row-top"><span className={`pill ${ev.pill}`}>{ev.category}</span>{extra}</div>
        <h3><button type="button" onClick={() => actions.onOpenEvent(ev.id)} style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", cursor: "pointer" }}>{ev.title}</button></h3>
        <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>
          <Icon name="calendar" /> {ev.displayDate} · <Icon name="clock" /> {ev.time} &nbsp; <Icon name="pin" /> {ev.venue}
        </p>
        {rec && (
          <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>
            Ticket <code>{rec.ticketId}</code>
            {rec.team ? <> · Team <strong>{rec.team.name}</strong></> : null}
            {rec.paid ? ` · Paid ₹${rec.paid} (demo)` : null}
          </p>
        )}
      </div>
      <div className="es-row-actions">{actions.children}</div>
    </article>
  );
}

export default function DashboardPage({ user, onToast, onOpenEvent, onOpenTicket, onOpenCert, onCancel, onNavigate }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    const unsub = subscribe(force);
    markNotifsSeen();
    return unsub;
  }, []);

  if (!user) {
    return (
      <section className="section">
        <div className="container">
          <div className="es-empty">
            <h2>Sign in to see your dashboard</h2>
            <p>Your registrations, QR tickets, saved events and certificates are tied to your account.</p>
            <button className="btn btn-primary" onClick={() => onNavigate("signin")}>Sign in</button>{" "}
            <button className="btn btn-outline" onClick={() => onNavigate("signup")}>Create account</button>
          </div>
        </div>
      </section>
    );
  }

  const st = stats();
  const recs = myRecords().map((r) => ({ r, ev: getEvent(r.eventId) })).filter((x) => x.ev);
  const upcoming = recs.filter((x) => x.r.status === "registered" && status(x.ev) !== "ended").sort((a, b) => startAt(a.ev) - startAt(b.ev));
  const wait = recs.filter((x) => x.r.status === "waitlist" && status(x.ev) !== "ended");
  const past = recs.filter((x) => x.r.status === "registered" && status(x.ev) === "ended").sort((a, b) => startAt(b.ev) - startAt(a.ev));
  const saved = savedIds().map((id) => getEvent(id)).filter(Boolean);
  const recommended = recommend(3);
  const notifs = myNotifs();
  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const next = upcoming[0];
  const nextLvl = st.points >= 150 ? null : st.points >= 80 ? 150 : st.points >= 30 ? 80 : 30;
  const actions = { onOpenEvent };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Your Space</p>
          <h1>My Dashboard</h1>
          <p className="page-hero-sub">Tickets, saved events, certificates, badges and reminders — all in one place.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="es-profile">
            <span className="avatar es-avatar-lg">{initials}</span>
            <div className="es-profile-text"><h2>{user.name}</h2><p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{user.email}</p></div>
            <div className="es-level">
              <span className="es-level-name">{st.level}</span>
              <span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{st.points} pts{nextLvl ? ` · ${nextLvl - st.points} to next level` : " · top level!"}</span>
            </div>
          </div>

          <div className="es-stat-grid">
            <div className="es-stat"><strong>{st.registered}</strong><span>Registered</span></div>
            <div className="es-stat"><strong>{st.attended}</strong><span>Attended</span></div>
            <div className="es-stat"><strong>{st.saved}</strong><span>Saved</span></div>
            <div className="es-stat"><strong>{st.points}</strong><span>Points</span></div>
          </div>

          {next && (
            <div className="es-next">
              <div>
                <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>Next up</p>
                <h3>{next.ev.title}</h3>
                <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{next.ev.displayDate} · {next.ev.time} · {next.ev.venue}</p>
              </div>
              <button className="btn btn-primary" type="button" onClick={() => onOpenTicket(next.r.ticketId)}>Open ticket</button>
            </div>
          )}

          <div className="es-dash-grid">
            <div className="es-dash-main">
              <h2 className="es-h">Upcoming tickets <span className="es-count">{upcoming.length}</span></h2>
              {upcoming.length ? upcoming.map((x) => (
                <Row key={x.r.id} ev={x.ev} rec={x.r} actions={actions}
                  extra={<CountdownChip ev={x.ev} />}>
                  <button className="btn btn-primary btn-small" type="button" onClick={() => onOpenTicket(x.r.ticketId)}>QR ticket</button>
                  <a className="btn btn-outline btn-small" target="_blank" rel="noopener" href={googleCalUrl(x.ev)} title="Opens Google Calendar with this event filled in.">Add to Google Calendar</a>
                  <button className="btn btn-ghost btn-small" type="button" onClick={() => downloadIcs([x.ev], x.ev.id + ".ics")} title="Downloads a calendar file for Apple/Outlook calendar">.ics file</button>
                  <button className="btn btn-ghost btn-small" type="button" onClick={() => onCancel(x.ev)}>Cancel</button>
                </Row>
              )) : <div className="es-empty-sm">No upcoming tickets yet. <button type="button" style={{ background: "none", border: "none", color: "var(--color-link)", fontWeight: 600, cursor: "pointer", padding: 0 }} onClick={() => onNavigate("events")}>Browse events →</button></div>}

              {wait.length > 0 && (
                <>
                  <h2 className="es-h">Waitlist <span className="es-count">{wait.length}</span></h2>
                  {wait.map((x) => {
                    const pos = waitlistPosition(x.ev.id);
                    return (
                      <Row key={x.r.id} ev={x.ev} rec={null} actions={actions}
                        extra={<span className="es-badge es-badge-almost">Waitlisted{pos ? ` · #${pos} in line` : ""}</span>}>
                        <button className="btn btn-ghost btn-small" type="button" onClick={() => onCancel(x.ev)}>Leave waitlist</button>
                      </Row>
                    );
                  })}
                </>
              )}

              <h2 className="es-h">Past events <span className="es-count">{past.length}</span></h2>
              {past.length ? past.map((x) => (
                <Row key={x.r.id} ev={x.ev} rec={x.r} actions={actions}
                  extra={x.r.attended ? <span className="es-badge es-badge-open">✓ Attended</span> : <span className="es-badge es-badge-ended">Not checked in</span>}>
                  {x.r.attended
                    ? <button className="btn btn-primary btn-small" type="button" onClick={() => onOpenCert(x.r.ticketId)}>Certificate</button>
                    : <span className="es-muted" style={{ fontSize: ".8rem", color: "var(--color-text-secondary)" }}>Certificate unlocks after check-in</span>}
                  <button className="btn btn-outline btn-small" type="button" onClick={() => onOpenEvent(x.ev.id)}>
                    {reviewsFor(x.ev.id).some((r) => r.userId === user.id) ? "Edit review" : "Review"}
                  </button>
                </Row>
              )) : <div className="es-empty-sm">Events you attend will show up here.</div>}

              <h2 className="es-h">Saved events <span className="es-count">{saved.length}</span></h2>
              {saved.length ? saved.map((ev) => (
                <Row key={ev.id} ev={ev} rec={null} actions={actions} extra={<span className={`es-badge ${seatBadgeInfo(ev).cls}`}>{seatBadgeInfo(ev).label}</span>}>
                  <button className="btn btn-primary btn-small" type="button" onClick={() => onOpenEvent(ev.id)}>Details</button>
                  <button className="btn btn-ghost btn-small" type="button" onClick={() => { toggleSaved(ev.id); onToast?.("Removed from saved."); }}>Remove</button>
                </Row>
              )) : <div className="es-empty-sm">Tap the heart on any event to save it.</div>}
            </div>

            <aside className="es-dash-side">
              <div className="aside-card">
                <div className="es-side-head">
                  <h3>Notifications</h3>
                  {notifs.length > 0 && <button className="btn btn-ghost btn-small" type="button" onClick={() => { clearNotifs(); force(); }}>Clear</button>}
                </div>
                {notifs.length ? (
                  <ul className="es-notifs">
                    {notifs.slice(0, 8).map((n) => (
                      <li key={n.id} className={n.seen ? "" : "unseen"}>
                        {n.href ? (
                          <button type="button" style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer" }}
                            onClick={() => {
                              const m = n.href.match(/^(event|ticket|cert)\/(.+)$/);
                              if (m) onOpenByHref(m[1], m[2]);
                            }}>{n.text}</button>
                        ) : n.text}
                        <time>{new Date(n.ts).toLocaleString()}</time>
                      </li>
                    ))}
                  </ul>
                ) : <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>You're all caught up. Reminders appear here 24 hours and 1 hour before your events.</p>}
              </div>

              <div className="aside-card" style={{ marginTop: 16 }}>
                <h3 style={{ marginBottom: 12 }}>Badges</h3>
                <div className="es-badges">
                  {st.badges.map((b) => (
                    <div className={`es-bdg${b.earned ? " earned" : ""}`} key={b.id} title={b.desc}>
                      <Icon name={b.icon} size="1.3rem" /><span>{b.name}</span>
                    </div>
                  ))}
                </div>
                <p className="es-muted" style={{ marginTop: 10, fontSize: ".8rem", color: "var(--color-text-secondary)" }}>
                  {st.badges.filter((b) => b.earned).length} of {st.badges.length} earned. Hover a badge to see how to unlock it.
                </p>
              </div>

              <div className="aside-card" style={{ marginTop: 16 }}>
                <h3 style={{ marginBottom: 6 }}>Suggested for you</h3>
                <p className="es-muted" style={{ marginBottom: 10, fontSize: ".82rem", color: "var(--color-text-secondary)" }}>Based on events you joined and saved.</p>
                {recommended.length ? recommended.map((ev) => (
                  <button key={ev.id} type="button" className="es-mini" style={{ background: "none", border: "none", padding: 0, width: "100%", textAlign: "left", cursor: "pointer", display: "block" }}
                    onClick={() => onOpenEvent(ev.id)}>
                    <strong>{ev.title}</strong>
                    <span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{ev.displayDate} · {ev.category}</span>
                  </button>
                )) : <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>Nothing new right now.</p>}
              </div>

              <div className="aside-card" style={{ marginTop: 16 }}>
                <h3 style={{ marginBottom: 10 }}>Quick actions</h3>
                <button className="btn btn-outline btn-block" type="button" disabled={!upcoming.length}
                  onClick={() => downloadIcs(upcoming.map((x) => x.ev), "my-eventsphere-events.ics")}>
                  Download my events (.ics)
                </button>
                <button className="btn btn-ghost btn-block" type="button" style={{ marginTop: 8 }} onClick={() => onNavigate("calendar")}>Open calendar</button>
                <button className="btn btn-outline btn-block" type="button" style={{ marginTop: 8 }}
                  onClick={() => download("eventsphere-backup.json", exportData(), "application/json")}>
                  Backup my data (.json)
                </button>
                <label className="btn btn-ghost btn-block" style={{ marginTop: 8, cursor: "pointer" }}>
                  Restore from backup…
                  <input
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        importData(await f.text());
                        onToast?.("Backup restored — your registrations, saved events and reviews are back.");
                        force();
                      } catch (err) {
                        onToast?.("Could not read that file: " + err.message, "error");
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );

  function onOpenByHref(kind, id) {
    if (kind === "event") onOpenEvent(id);
    else if (kind === "ticket") onOpenTicket(id);
    else onOpenCert(id);
  }
}

function CountdownChip({ ev }) {
  const [txt, setTxt] = useState("");
  useEffect(() => {
    const tick = () => {
      const c = countdown(ev);
      setTxt(c.state === "upcoming" ? c.text : "");
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [ev]);
  if (!txt) return null;
  return <span className="es-countdown">{txt}</span>;
}
