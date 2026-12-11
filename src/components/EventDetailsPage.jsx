import { useEffect, useReducer, useState } from "react";
import Icon from "./Icon.jsx";
import {
  subscribe, getEvent, getEvents, myRecord, status, seatState, seatBadgeInfo, filled, capacity,
  teamInfo, priceAmount, findClash, ratingSummary, reviewsFor, canReview, saveReview,
  toggleSaved, isSaved, toggleInterested, isInterested, waitlistPosition,
  startAt, countdown, googleCalUrl, downloadIcs,
} from "../services/store.js";

const stars = (n) => "★★★★★".slice(0, Math.round(n)) + "☆☆☆☆☆".slice(0, 5 - Math.round(n));

export default function EventDetailsPage({ eventId, user, onToast, onOpenEvent, onOpenTicket, onOpenCert, onRegister, onCancel, onNeedLogin, onNavigate }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => subscribe(force), []);
  const [cd, setCd] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewErr, setReviewErr] = useState("");

  const ev = getEvent(eventId);

  // live countdown in the aside
  useEffect(() => {
    if (!ev) return;
    const tick = () => setCd(countdown(ev));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [ev?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ev) {
    return (
      <section className="section">
        <div className="container">
          <div className="es-empty">
            <h2>Event not found</h2>
            <p>It may have been removed by an admin.</p>
            <button className="btn btn-primary" onClick={() => onNavigate("events")}>Browse all events</button>
          </div>
        </div>
      </section>
    );
  }

  const rec = myRecord(ev.id);
  const st = status(ev);
  const seat = seatState(ev);
  const pct = Math.min(100, Math.round((filled(ev) / capacity(ev)) * 100));
  const team = teamInfo(ev);
  const clash = !rec ? findClash(ev) : null;
  const ratingSum = ratingSummary(ev.id);
  const reviews = reviewsFor(ev.id);
  const myReview = user ? reviews.find((r) => r.userId === user.id) : null;
  const reviewable = user && canReview(ev);
  const saved = isSaved(ev.id);
  const interested = isInterested(ev.id);
  const wlPos = waitlistPosition(ev.id);

  let btnText, btnCls, btnDisabled = false, hint;
  if (rec && rec.status === "registered") { btnText = "Registered — tap to cancel"; btnCls = "btn-secondary"; hint = "You’re registered! Your QR ticket is ready below."; }
  else if (rec) { btnText = "On waitlist — tap to leave"; btnCls = "btn-secondary"; hint = wlPos ? `You’re #${wlPos} in the waitlist — you’ll get a seat automatically if someone cancels.` : "You’ll get a seat automatically if someone cancels."; }
  else if (st === "ended") { btnText = "Event ended"; btnCls = "btn-outline"; btnDisabled = true; hint = "Registration is closed for this event."; }
  else if (seat.key === "full") { btnText = "Join waitlist"; btnCls = "btn-primary"; hint = "This event is full — join the waitlist."; }
  else { btnText = priceAmount(ev) ? "Register · " + ev.price : "Register for this event"; btnCls = "btn-primary"; hint = user ? (team ? "Team event — you’ll add your team on the next step." : "Takes one click.") : "Sign in required to register."; }

  const onRegisterClick = () => {
    if (!user) return onNeedLogin();
    if (rec) onCancel(ev);
    else onRegister(ev);
  };

  const shareUrl = location.origin + location.pathname + "#event/" + ev.id;
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); onToast?.("Link copied to clipboard!"); }
    catch { onToast?.(shareUrl); }
  };
  const nativeShare = () => {
    if (navigator.share) navigator.share({ title: ev.title, text: ev.description, url: shareUrl }).catch(() => {});
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!rating) { setReviewErr("Please pick a star rating."); return; }
    saveReview(ev.id, rating, reviewText);
    onToast?.("Thanks for your review!");
    setRating(0);
    setReviewText("");
    setReviewErr("");
  };

  // related: same category first, then nearest dates, always 3
  const sameCategory = getEvents().filter((e) => e.category === ev.category && e.id !== ev.id);
  const related = [...sameCategory];
  if (related.length < 3) {
    const filler = getEvents()
      .filter((e) => e.id !== ev.id && !related.some((r) => r.id === e.id))
      .sort((a, b) => startAt(a) - startAt(b));
    while (related.length < 3 && filler.length) related.push(filler.shift());
  }

  const badge = seatBadgeInfo(ev);

  return (
    <>
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="details-layout">
            <div className="details-main">
              <div className={`details-poster ${ev.poster}${ev.image ? " has-image" : ""}`}>
                {ev.image
                  ? <img src={encodeURI(ev.image)} alt={`${ev.title} poster`} loading="lazy" />
                  : <Icon name={ev.icon} size="3rem" />}
              </div>
              <div className="details-meta-top">
                <span className={`pill ${ev.pill}`}>{ev.category}</span>
                <span className={`es-badge ${badge.cls}`}>{badge.label}</span>
                <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{filled(ev)}+ attending</span>
                {ratingSum.count ? <span className="es-rating-chip">★ {ratingSum.avg.toFixed(1)} · {ratingSum.count} review{ratingSum.count > 1 ? "s" : ""}</span> : null}
                <span style={{ marginLeft: "auto", display: "inline-flex", gap: 8 }}>
                  <button
                    type="button"
                    className={`es-heart${interested ? " on" : ""}`}
                    style={{ position: "static" }}
                    aria-pressed={interested}
                    aria-label={interested ? "Remove from interested" : "Mark as interested"}
                    title="Interested"
                    onClick={() => {
                      if (!user) return onNeedLogin();
                      const res = toggleInterested(ev.id);
                      onToast?.(res ? "Marked as interested ☆" : "Removed from interested.");
                    }}
                  >
                    <Icon name="star" />
                  </button>
                  <button
                    type="button"
                    className={`es-heart${saved ? " on" : ""}`}
                    style={{ position: "static" }}
                    aria-pressed={saved}
                    aria-label={saved ? "Remove from saved" : "Save event"}
                    onClick={() => {
                      if (!user) return onNeedLogin();
                      const res = toggleSaved(ev.id);
                      onToast?.(res ? "Saved to your dashboard." : "Removed from saved.");
                    }}
                  >
                    <Icon name="heart" />
                  </button>
                </span>
              </div>
              <h1 className="details-title">{ev.title}</h1>
              <p className="details-organizer">by {ev.organizer} · <span style={{ color: "var(--color-success)", fontWeight: 600 }}>{ev.price}</span></p>
              <p className="details-desc">{ev.longDescription || ev.description}</p>

              <div className="details-tags">
                {(ev.tags || []).map((t) => <span className="detail-tag" key={t}>{t}</span>)}
              </div>

              <div className="details-sections">
                <div className="details-section">
                  <h3>Schedule</h3>
                  <ul className="details-list">
                    <li><strong>Date:</strong> {ev.displayDate}</li>
                    <li><strong>Time:</strong> {ev.time} – {ev.endTime}</li>
                    <li><strong>Venue:</strong> {ev.venue}</li>
                  </ul>
                </div>
                <div className="details-section">
                  <h3>What to bring</h3>
                  <ul className="details-list">
                    <li>College ID card (mandatory)</li>
                    <li>Your QR ticket (from your dashboard)</li>
                    <li>For workshops: laptop + charger</li>
                  </ul>
                </div>
                <div className="details-section">
                  <h3>Rules</h3>
                  <ul className="details-list">
                    <li>Verified college email required to register</li>
                    <li>Reach venue 15 minutes early</li>
                    <li>Follow code of conduct — respect, inclusion, fun</li>
                  </ul>
                </div>
              </div>

              <div className="details-share">
                <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-secondary)" }}>Share:</span>
                <button className="btn btn-ghost btn-small" type="button" onClick={copyLink}>Copy link</button>
                {typeof navigator !== "undefined" && navigator.share && (
                  <button className="btn btn-ghost btn-small" type="button" onClick={nativeShare}>Share</button>
                )}
                <a
                  className="btn btn-ghost btn-small"
                  target="_blank"
                  rel="noopener"
                  href={"https://wa.me/?text=" + encodeURIComponent(`Check out “${ev.title}” on EventSphere! 📅 ${ev.displayDate} · ${ev.time} · ${ev.venue} — ${shareUrl}`)}
                >
                  WhatsApp
                </a>
                <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-secondary)", marginLeft: 10 }}>Calendar:</span>
                <a className="btn btn-ghost btn-small" href={googleCalUrl(ev)} target="_blank" rel="noopener">Google</a>
                <button className="btn btn-ghost btn-small" type="button" onClick={() => downloadIcs([ev], ev.id + ".ics")}>.ics file</button>
              </div>

              <div className="es-reviews" id="reviews">
                <h3>Reviews {ratingSum.count ? <span className="es-rating-chip">★ {ratingSum.avg.toFixed(1)} · {ratingSum.count}</span> : null}</h3>
                {reviewable ? (
                  <form className="es-review-form" noValidate onSubmit={submitReview}>
                    <div className="es-star-input" role="radiogroup" aria-label="Your rating">
                      {[5, 4, 3, 2, 1].map((n) => (
                        <span key={n} style={{ position: "relative" }}>
                          <input type="radio" name="rating" id={`st${n}`} value={n} checked={rating === n} onChange={() => setRating(n)} />
                          <label htmlFor={`st${n}`} title={`${n} star${n > 1 ? "s" : ""}`}>★</label>
                        </span>
                      ))}
                    </div>
                    <textarea rows={3} maxLength={500} placeholder="How was it? (optional)" value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
                    <p className="es-form-error" role="alert">{reviewErr}</p>
                    <button className="btn btn-primary btn-small" type="submit">{myReview ? "Update review" : "Post review"}</button>
                  </form>
                ) : (
                  <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>
                    {!user ? "Sign in to review events you attended." : st === "upcoming" ? "Reviews open once the event has started." : "Only registered attendees can review."}
                  </p>
                )}
                <div className="es-review-list">
                  {reviews.length ? reviews.map((r) => (
                    <div className="es-review" key={r.id}>
                      <div className="es-review-head">
                        <strong>{r.name}</strong>
                        <span className="es-stars">{stars(r.rating)}</span>
                        <span className="es-muted" style={{ color: "var(--color-text-secondary)" }}>{new Date(r.ts).toLocaleDateString()}</span>
                      </div>
                      {r.text ? <p>{r.text}</p> : null}
                    </div>
                  )) : <p className="es-muted" style={{ color: "var(--color-text-secondary)" }}>No reviews yet.</p>}
                </div>
              </div>
            </div>

            <aside className="details-aside">
              <div className="aside-card">
                <h3 style={{ marginBottom: 14 }}>Event snapshot</h3>
                {st !== "ended" && cd && cd.state === "upcoming" && (
                  <div className="es-cd-big" style={{ marginBottom: 16 }} aria-label="Time remaining">
                    <span className="cd-cell"><b>{cd.d}</b><i>days</i></span>
                    <span className="cd-cell"><b>{String(cd.h).padStart(2, "0")}</b><i>hrs</i></span>
                    <span className="cd-cell"><b>{String(cd.m).padStart(2, "0")}</b><i>min</i></span>
                    <span className="cd-cell"><b>{String(cd.s).padStart(2, "0")}</b><i>sec</i></span>
                  </div>
                )}
                {st !== "ended" && cd && cd.state === "live" && (
                  <p style={{ marginBottom: 16 }}><span className="es-badge es-badge-live">● Live now</span></p>
                )}
                <ul className="aside-list">
                  <li><span><Icon name="calendar" />Date</span><strong>{ev.displayDate}</strong></li>
                  <li><span><Icon name="clock" />Time</span><strong>{ev.time} – {ev.endTime}</strong></li>
                  <li><span><Icon name="pin" />Venue</span><strong>{ev.venue}</strong></li>
                  <li><span><Icon name="tag" />Price</span><strong>{ev.price}</strong></li>
                  <li><span><Icon name="medal" />Category</span><strong>{ev.category}</strong></li>
                  {team && <li><span><Icon name="users" />Team size</span><strong>{team.min}–{team.max}</strong></li>}
                </ul>
                <div className="es-seatmeter" title={`${filled(ev)} of ${capacity(ev)} seats taken`}>
                  <div className="es-seatmeter-bar"><span className={`es-fill-${seat.key}`} style={{ width: pct + "%" }} /></div>
                  <div className="es-seatmeter-label">
                    <span>{filled(ev)} / {capacity(ev)} seats taken</span>
                    <strong>{st === "ended" ? "Closed" : seat.key === "full" ? "Full" : seat.left + " left"}</strong>
                  </div>
                </div>
                {clash && (
                  <div className="es-note es-note-warn" style={{ marginTop: 14 }}>
                    ⚠ Clashes with <strong>{clash.title}</strong> ({clash.time}–{clash.endTime}).
                  </div>
                )}
                <button
                  type="button"
                  disabled={btnDisabled}
                  className={`btn ${btnCls} btn-block`}
                  style={{ marginTop: 18, padding: 14 }}
                  onClick={onRegisterClick}
                >
                  {btnText}
                </button>
                <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)", textAlign: "center", marginTop: 10 }}>{hint}</p>
                {rec && rec.status === "registered" && (
                  <div className="es-ticket-cta">
                    <div className="es-ticket-code">{rec.ticketId}</div>
                    <button className="btn btn-primary btn-block" type="button" onClick={() => onOpenTicket(rec.ticketId)}>View QR ticket</button>
                    {rec.attended && (
                      <button className="btn btn-outline btn-block" type="button" style={{ marginTop: 8 }} onClick={() => onOpenCert(rec.ticketId)}>Get certificate</button>
                    )}
                  </div>
                )}
              </div>

              <div className="aside-card" style={{ marginTop: 16 }}>
                <h3 style={{ marginBottom: 10, fontSize: "1rem" }}>Need help?</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: "0 0 12px" }}>Questions about registration, venue, or timings?</p>
                <button className="btn btn-outline btn-block" type="button" onClick={() => onNavigate("contact")}>Contact Support</button>
                <button className="btn btn-ghost btn-block" type="button" style={{ marginTop: 8 }} onClick={() => onNavigate("events")}>← Back to all events</button>
              </div>

              <div className="aside-card" style={{ marginTop: 16, background: "var(--color-gradient-amber)", color: "#0c0a09", border: "none" }}>
                <h3 style={{ color: "#0c0a09", marginBottom: 8 }}>Never miss an event</h3>
                <p style={{ color: "#0c0a09", opacity: 0.85, margin: "0 0 12px", fontSize: "0.875rem" }}>Get weekly digests of new events — straight to your college email.</p>
                <button className="btn" style={{ background: "#0c0a09", color: "white", width: "100%" }} type="button" onClick={() => onNavigate("home", "#newsletter")}>Subscribe</button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-heading" style={{ marginBottom: "1.5rem" }}>
              <h2>You might also like</h2>
              <p className="section-subtext">More events to explore — starting with the same category.</p>
            </div>
            <div className="card-grid card-grid-3" id="relatedGrid">
              {related.slice(0, 3).map((r) => (
                <article className="event-card event-card--compact" key={r.id}>
                  <div className={`event-poster ${r.poster}${r.image ? " has-image" : ""}`} aria-hidden="true">
                    {r.image ? <img src={encodeURI(r.image)} alt={`${r.title} poster`} loading="lazy" /> : <Icon name={r.icon} size="1.4rem" />}
                  </div>
                  <div className="event-card-body">
                    <span className={`pill ${r.pill}`}>{r.category}</span>
                    <h3 className="event-title" style={{ marginTop: 10 }}>{r.title}</h3>
                    <ul className="event-meta">
                      <li><Icon name="calendar" /> {r.displayDate} · <Icon name="clock" /> {r.time}</li>
                      <li><Icon name="pin" /> {r.venue}</li>
                    </ul>
                    <div className="es-card-status">
                      <span className={`es-badge ${seatBadgeInfo(r).cls}`}>{seatBadgeInfo(r).label}</span>
                    </div>
                    <button className="btn btn-primary btn-small btn-block" style={{ fontSize: "0.82rem", padding: "9px 14px" }} type="button" onClick={() => onOpenEvent(r.id)}>Details</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
