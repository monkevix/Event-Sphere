import { useEffect, useMemo, useReducer, useState } from "react";
import Icon from "./Icon.jsx";
import {
  subscribe, getEvents, myRecord, myRecords, seatBadgeInfo, status, startAt,
  parseDate, toISO, pad, fmtDate, addDays, googleCalUrl, downloadIcs, CATEGORIES,
} from "../services/store.js";
import { CATEGORY_COLORS } from "../data/events.js";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage({ onOpenEvent }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => subscribe(force), []);

  const today = toISO(new Date());
  const [view, setView] = useState("month");
  const [mineOnly, setMineOnly] = useState(false);
  const [cat, setCat] = useState("all");
  const [selected, setSelected] = useState(today);

  // jump to the month of the next upcoming event if this month is empty
  const [cur, setCur] = useState(() => {
    const d = parseDate(today);
    d.setDate(1);
    const hasThisMonth = getEvents().some((x) => x.date.slice(0, 7) === today.slice(0, 7));
    if (hasThisMonth) return d;
    const upcoming = getEvents().filter((x) => status(x) !== "ended").sort((a, b) => startAt(a) - startAt(b))[0];
    if (upcoming) { const u = parseDate(upcoming.date); u.setDate(1); setSelected(upcoming.date); return u; }
    return d;
  });

  const list = useMemo(() => {
    let l = getEvents().slice();
    if (cat !== "all") l = l.filter((x) => x.category === cat);
    if (mineOnly) {
      const ids = myRecords().map((r) => r.eventId);
      l = l.filter((x) => ids.indexOf(x.id) >= 0);
    }
    return l.sort((a, b) => startAt(a) - startAt(b));
  }, [cat, mineOnly, view, cur]); // eslint-disable-line react-hooks/exhaustive-deps

  const y = cur.getFullYear(), m = cur.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const lead = new Date(y, m, 1).getDay();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(<div className="es-day blank" key={"b" + i} />);
  for (let d = 1; d <= days; d++) {
    const iso = y + "-" + pad(m + 1) + "-" + pad(d);
    const evs = list.filter((x) => x.date === iso);
    cells.push(
      <div
        key={iso}
        className={`es-day${iso === today ? " today" : ""}${iso === selected ? " sel" : ""}${evs.length ? " has" : ""}`}
        data-date={iso}
        tabIndex={0}
        role="button"
        aria-label={`${iso}, ${evs.length} events`}
        onClick={(e) => { if (e.target.closest("button")) return; setSelected(iso); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(iso); } }}
      >
        <span className="es-dnum">{d}</span>
        <div className="es-chips">
          {evs.slice(0, 2).map((x) => (
            <button
              key={x.id}
              type="button"
              className="es-chip"
              style={{ "--c": CATEGORY_COLORS[x.category] }}
              title={`${x.title} · ${x.time}`}
              onClick={() => onOpenEvent(x.id)}
            >
              {myRecord(x.id) ? "✓ " : ""}{x.title}
            </button>
          ))}
          {evs.length > 2 && <span className="es-more">+{evs.length - 2} more</span>}
        </div>
        <div className="es-dots">{evs.map((x) => <i key={x.id} style={{ background: CATEGORY_COLORS[x.category] }} />)}</div>
      </div>
    );
  }

  const sideEvs = list.filter((x) => x.date === selected);
  const inMonthAgenda = list.filter((x) => { const d = parseDate(x.date); return d.getFullYear() === y && d.getMonth() === m; });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Plan Your Month</p>
          <h1>Events Calendar</h1>
          <p className="page-hero-sub">See everything happening on campus at a glance, switch to an agenda list, and add events to your own calendar.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="es-cal-bar">
            <div className="es-cal-nav">
              <button className="btn btn-outline btn-small" type="button" aria-label="Previous month" onClick={() => setCur(new Date(y, m - 1, 1))}>‹</button>
              <h2 aria-live="polite">{cur.toLocaleString("en-US", { month: "long", year: "numeric" })}</h2>
              <button className="btn btn-outline btn-small" type="button" aria-label="Next month" onClick={() => setCur(new Date(y, m + 1, 1))}>›</button>
              <button className="btn btn-ghost btn-small" type="button" onClick={() => { const d = parseDate(today); d.setDate(1); setCur(d); setSelected(today); }}>Today</button>
            </div>
            <div className="es-cal-tools">
              <div className="es-seg" role="group" aria-label="View">
                <button type="button" className={view === "month" ? "active" : ""} onClick={() => setView("month")}>Month</button>
                <button type="button" className={view === "agenda" ? "active" : ""} onClick={() => setView("agenda")}>Agenda</button>
              </div>
              <label className="es-check">
                <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} /> My events only
              </label>
              <button className="btn btn-outline btn-small" type="button" onClick={() => downloadIcs(list, "eventsphere-calendar.ics")}>Export .ics</button>
            </div>
          </div>

          <div className="es-legend">
            <button type="button" className={`es-leg${cat === "all" ? " on" : ""}`} onClick={() => setCat("all")}>All</button>
            {CATEGORIES.map((c) => (
              <button key={c} type="button" className={`es-leg${cat === c ? " on" : ""}`} onClick={() => setCat(c)}>
                <i style={{ background: CATEGORY_COLORS[c] }} />{c}
              </button>
            ))}
          </div>

          <div className="es-cal-layout">
            <div>
              {view === "month" ? (
                <div className="es-cal-grid">
                  {DOW.map((d) => <div className="es-dow" key={d}>{d}</div>)}
                  {cells}
                </div>
              ) : (
                inMonthAgenda.length ? (
                  <div className="es-agenda">
                    {inMonthAgenda.map((x) => {
                      const rec = myRecord(x.id);
                      const badge = seatBadgeInfo(x);
                      return (
                        <article className="es-agenda-item" key={x.id} style={{ "--c": CATEGORY_COLORS[x.category] }}>
                          <div className="es-agenda-date"><strong>{parseDate(x.date).getDate()}</strong><span>{DOW[parseDate(x.date).getDay()]}</span></div>
                          <div className="es-agenda-body">
                            <h3><button type="button" onClick={() => onOpenEvent(x.id)} style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", cursor: "pointer" }}>{x.title}</button></h3>
                            <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{x.time} – {x.endTime} · {x.venue} · {x.category}</p>
                            <div className="es-card-status">
                              <span className={`es-badge ${badge.cls}`}>{badge.label}</span>
                              {rec && <span className="es-badge es-badge-open">{rec.status === "waitlist" ? "Waitlisted" : "You're going"}</span>}
                            </div>
                          </div>
                          <div className="es-agenda-actions">
                            <a className="btn btn-ghost btn-small" target="_blank" rel="noopener" href={googleCalUrl(x)}>Google</a>
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => downloadIcs([x], x.id + ".ics")}>.ics</button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="es-empty-sm">No events this month{cat !== "all" || mineOnly ? " for the current filters" : ""}.</div>
                )
              )}
            </div>
            <aside className="aside-card es-cal-side">
              <h3>{fmtDate(selected)}</h3>
              {sideEvs.length ? sideEvs.map((x) => {
                const badge = seatBadgeInfo(x);
                return (
                  <div className="es-side-ev" key={x.id} style={{ "--c": CATEGORY_COLORS[x.category] }}>
                    <button type="button" onClick={() => onOpenEvent(x.id)} style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", cursor: "pointer" }}>
                      <strong>{x.title}</strong>
                    </button>
                    <span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{x.time} – {x.endTime} · {x.venue}</span>
                    <span className={`es-badge ${badge.cls}`}>{badge.label}</span>
                  </div>
                );
              }) : <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>No events on this day. Pick a highlighted date.</p>}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
