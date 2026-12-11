import { useEffect, useReducer } from "react";
import Icon from "./Icon.jsx";
import { subscribe, myRecord, seatBadgeInfo, status, isInterested, toggleInterested } from "../services/store.js";
import { isLoggedIn } from "../services/auth.js";

export default function EventCard({ ev, onToast, onNeedLogin, onOpenEvent, onRegister, onCancel }) {
  // re-render when the store changes (registration, seats, admin edits…)
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => subscribe(force), []);

  const rec = myRecord(ev.id);
  const joined = !!rec && rec.status === "registered";
  const waitlisted = !!rec && rec.status === "waitlist";
  const ended = status(ev) === "ended";
  const badge = seatBadgeInfo(ev);
  const interested = isInterested(ev.id);

  const onRegisterClick = () => {
    // registration requires a (demo) account — same rule as the vanilla version
    if (!isLoggedIn()) return onNeedLogin?.();
    if (rec) onCancel?.(ev);
    else onRegister?.(ev);
  };

  const btnText = joined
    ? "Joined ✓ (tap to cancel)"
    : waitlisted
      ? "On waitlist (tap to leave)"
      : ended
        ? "Event ended"
        : "Register";

  return (
    <article className="event-card" id={ev.id}>
      {/* Event image comes from the events array (ev.image) */}
      <button
        type="button"
        className={`event-poster ${ev.poster} has-image`}
        aria-hidden="true"
        tabIndex={-1}
        onClick={() => onOpenEvent?.(ev.id)}
        style={{ border: "none", padding: 0, cursor: "pointer", width: "100%" }}
      >
        <img src={ev.image} alt={`${ev.title} poster`} loading="lazy" />
      </button>
      <button
        type="button"
        className={`es-heart${interested ? " on" : ""}`}
        aria-pressed={interested}
        aria-label={interested ? "Remove from interested" : "Mark as interested"}
        title={interested ? "Interested ✓" : "Mark as interested"}
        onClick={() => {
          if (!isLoggedIn()) return onNeedLogin?.();
          const res = toggleInterested(ev.id);
          onToast?.(res ? `Marked “${ev.title}” as interested ☆` : "Removed from interested.");
        }}
      >
        <Icon name="star" />
      </button>
      <div className="event-card-body">
        <span className={`pill ${ev.pill}`}>{ev.category}</span>
        <h3 className="event-title">
          <button
            type="button"
            onClick={() => onOpenEvent?.(ev.id)}
            style={{ background: "none", border: "none", padding: 0, color: "inherit", font: "inherit", cursor: "pointer", textAlign: "left" }}
          >
            {ev.title}
          </button>
        </h3>
        <ul className="event-meta">
          <li><Icon name="calendar" /> {ev.displayDate}</li>
          <li><Icon name="clock" /> {ev.time}</li>
          <li><Icon name="pin" /> {ev.venue}</li>
          <li><Icon name="users" /> {ev.attendees}+ interested · {ev.price}</li>
        </ul>
        <p className="event-desc">{ev.description}</p>
        <div className="es-card-status">
          <span className={`es-badge ${badge.cls}`}>{badge.label}</span>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
          <button
            type="button"
            className="btn btn-outline btn-small"
            style={{ flex: "1 1 90px", minWidth: 0, justifyContent: "center", padding: "9px 14px", fontSize: "0.82rem" }}
            onClick={() => onOpenEvent?.(ev.id)}
          >
            Details
          </button>
          <button
            type="button"
            className={`btn btn-small ${joined || waitlisted ? "btn-secondary" : "btn-primary"}`}
            style={{ flex: "1 1 90px", minWidth: 0, justifyContent: "center", padding: "9px 14px", fontSize: "0.82rem", whiteSpace: "nowrap" }}
            onClick={onRegisterClick}
            disabled={ended}
            aria-pressed={joined}
          >
            {btnText}
          </button>
        </div>
      </div>
    </article>
  );
}
