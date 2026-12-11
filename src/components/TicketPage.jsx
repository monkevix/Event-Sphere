import { useMemo } from "react";
import Icon from "./Icon.jsx";
import QrCode, { makeQr } from "./QrCode.jsx";
import { allRegs, getEvent, admin } from "../services/store.js";
import { isLoggedIn, getCurrentUser } from "../services/auth.js";

/* QR e-ticket — React port of vanilla/ticket.html (SVG QR + PNG download + print). */
export default function TicketPage({ ticketId, onOpenEvent, onOpenCert, onNavigate }) {
  const code = String(ticketId || "").toUpperCase();
  const rec = allRegs().find((r) => r.ticketId === code);
  const u = getCurrentUser();
  const ev = rec && getEvent(rec.eventId);

  const qrText = useMemo(
    () => (rec ? "EVENTSPHERE|" + rec.ticketId + "|" + rec.eventId + "|" + rec.email : ""),
    [rec]
  );

  if (!rec || (!u && !admin.isAuthed()) || (u && rec.userId !== u.id && !admin.isAuthed())) {
    return (
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container container-narrow">
          <div className="es-empty">
            <h2>{!isLoggedIn() ? "Sign in to view your ticket" : "Ticket not found"}</h2>
            <p>{!isLoggedIn() ? "Tickets are tied to the account that registered." : "This ticket doesn't exist in this browser or belongs to another account."}</p>
            <button className="btn btn-primary" type="button" onClick={() => (isLoggedIn() ? onNavigate("dashboard") : onNavigate("signin"))}>
              {isLoggedIn() ? "Back to dashboard" : "Sign in"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!ev) {
    return (
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container container-narrow">
          <div className="es-empty">
            <h2>This event was removed</h2>
            <button className="btn btn-primary" type="button" onClick={() => onNavigate("dashboard")}>Back to dashboard</button>
          </div>
        </div>
      </section>
    );
  }

  const valid = rec.status === "registered";

  const downloadPng = async () => {
    const canvasToBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const W = 1100, H = 440, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#13161f"); g.addColorStop(1, "#1a1e2a");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#f59e0b"; x.fillRect(0, 0, 10, H);
    x.fillStyle = "#8b93a8"; x.font = "600 16px sans-serif"; x.fillText("EVENTSPHERE · CHITKARA UNIVERSITY", 50, 60);
    x.fillStyle = "#eef0f6"; x.font = "700 40px sans-serif";
    const words = ev.title.split(" "); let line = "", y = 120;
    words.forEach((w) => { const t = line + w + " "; if (x.measureText(t).width > 640 && line) { x.fillText(line, 50, y); line = w + " "; y += 48; } else line = t; });
    x.fillText(line, 50, y);
    x.font = "400 22px sans-serif"; x.fillStyle = "#c9cfdd";
    const info = [ev.displayDate + " · " + ev.time + " – " + ev.endTime, ev.venue, "Attendee: " + rec.name];
    info.forEach((t, i) => x.fillText(t, 50, y + 54 + i * 36));
    x.fillStyle = "#f59e0b"; x.font = "600 20px sans-serif";
    x.fillText(rec.attended ? "CHECKED IN" : valid ? "VALID — ADMIT ONE" : "WAITLIST", 50, H - 36);
    x.setLineDash([8, 8]); x.strokeStyle = "#3a4158"; x.beginPath(); x.moveTo(760, 24); x.lineTo(760, H - 24); x.stroke(); x.setLineDash([]);
    const q = makeQr(qrText);
    const n = q.getModuleCount(), size = 260, cs = size / n, ox = 800, oy = 60;
    x.fillStyle = "#fff"; x.fillRect(ox - 14, oy - 14, size + 28, size + 28);
    x.fillStyle = "#0c0a09";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cs, oy + r * cs, Math.ceil(cs), Math.ceil(cs));
    x.fillStyle = "#eef0f6"; x.font = "600 22px monospace"; x.textAlign = "center"; x.fillText(rec.ticketId, ox + size / 2, oy + size + 52);
    const b = await canvasToBlob(c);
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "ticket-" + rec.ticketId + ".png"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 800);
  };

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container container-narrow">
        <button className="es-back" type="button" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("dashboard")}>← My dashboard</button>
        <div className={`es-ticket${rec.attended ? " used" : ""}`}>
          <div className="es-ticket-main">
            <div className="es-ticket-brand"><Icon name="sparkles" /> EventSphere · Chitkara University</div>
            <span className={`pill ${ev.pill}`}>{ev.category}</span>
            <h1>{ev.title}</h1>
            <ul className="es-ticket-meta">
              <li><Icon name="calendar" /><span><small>Date</small>{ev.displayDate}</span></li>
              <li><Icon name="clock" /><span><small>Time</small>{ev.time} – {ev.endTime}</span></li>
              <li><Icon name="pin" /><span><small>Venue</small>{ev.venue}</span></li>
              <li><Icon name="users" /><span><small>Attendee</small>{rec.name}</span></li>
            </ul>
            {rec.team && <p className="es-ticket-team"><strong>Team {rec.team.name}</strong> · {[rec.name].concat(rec.team.members).join(", ")}</p>}
            <div className="es-ticket-foot"><span>Admit one · bring your college ID</span><span>{rec.paid ? "Paid ₹" + rec.paid + " (demo)" : ev.price}</span></div>
          </div>
          <div className="es-ticket-stub">
            <div className="es-qr" role="img" aria-label={"QR code for ticket " + rec.ticketId}>
              <QrCode text={qrText} cellSize={6} />
            </div>
            <div className="es-ticket-code">{rec.ticketId}</div>
            <div className={`es-ticket-status ${rec.attended ? "in" : valid ? "ok" : "wait"}`}>
              {rec.attended ? "✓ CHECKED IN" : valid ? "VALID" : "WAITLIST — NOT VALID"}
            </div>
          </div>
        </div>
        <div className="es-ticket-actions">
          <button className="btn btn-primary" type="button" onClick={downloadPng}>Download PNG</button>
          <button className="btn btn-outline" type="button" onClick={() => window.print()}>Print / Save as PDF</button>
          <button className="btn btn-ghost" type="button" onClick={() => onOpenEvent(ev.id)}>Event page</button>
          {rec.attended && <button className="btn btn-secondary" type="button" onClick={() => onOpenCert(rec.ticketId)}>Get certificate</button>}
        </div>
        <p className="es-muted" style={{ marginTop: 14, fontSize: ".85rem", color: "var(--color-text-secondary)" }}>
          Show this QR at the entrance. The organizer scans it (or types the code) in the admin check-in page to mark you present — that unlocks your certificate.
        </p>
      </div>
    </section>
  );
}
