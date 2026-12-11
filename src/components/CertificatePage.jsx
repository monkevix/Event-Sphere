import { useMemo } from "react";
import Icon from "./Icon.jsx";
import QrCode, { makeQr } from "./QrCode.jsx";
import { allRegs, getEvent, admin } from "../services/store.js";
import { isLoggedIn, getCurrentUser } from "../services/auth.js";

/* Certificate of participation — React port of vanilla/certificate.html. */
export default function CertificatePage({ ticketId, onOpenTicket, onNavigate }) {
  const code = String(ticketId || "").toUpperCase();
  const rec = allRegs().find((r) => r.ticketId === code);
  const u = getCurrentUser();
  const ev = rec && getEvent(rec.eventId);

  const certId = rec ? "CERT-" + rec.ticketId.replace("ES-", "") : "";
  const qrText = useMemo(() => (rec ? "EVENTSPHERE-CERT|" + certId + "|" + rec.email : ""), [rec, certId]);
  const issueDate = rec && rec.attendedAt
    ? new Date(rec.attendedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "";

  if (!rec || !ev || (!u && !admin.isAuthed()) || (u && rec.userId !== u.id && !admin.isAuthed())) {
    return (
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="es-empty">
            <h2>Certificate not found</h2>
            <p>Sign in with the account that attended the event.</p>
            <button className="btn btn-primary" type="button" onClick={() => onNavigate("dashboard")}>Back to dashboard</button>
          </div>
        </div>
      </section>
    );
  }
  if (!rec.attended) {
    return (
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="es-empty">
            <h2>Certificate locked</h2>
            <p>Certificates are issued after the organizer checks you in at the venue. Show your QR ticket at the entrance.</p>
            <button className="btn btn-primary" type="button" onClick={() => onOpenTicket(rec.ticketId)}>Open my ticket</button>
          </div>
        </div>
      </section>
    );
  }

  const downloadPng = async () => {
    const canvasToBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const W = 1600, H = 1131, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.fillStyle = "#fffdf7"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 14; x.strokeRect(40, 40, W - 80, H - 80);
    x.strokeStyle = "#1a1e2a"; x.lineWidth = 3; x.strokeRect(70, 70, W - 140, H - 140);
    x.textAlign = "center"; x.fillStyle = "#b45309"; x.font = "700 34px sans-serif"; x.fillText("EVENTSPHERE", W / 2, 170);
    x.fillStyle = "#1a1e2a"; x.font = "700 78px serif"; x.fillText("Certificate of Participation", W / 2, 290);
    x.fillStyle = "#475569"; x.font = "400 30px sans-serif"; x.fillText("This is proudly presented to", W / 2, 380);
    x.fillStyle = "#0f172a"; x.font = "italic 700 100px serif"; x.fillText(rec.name, W / 2, 510);
    x.fillStyle = "#f59e0b"; x.fillRect(W / 2 - 260, 540, 520, 5);
    x.fillStyle = "#475569"; x.font = "400 30px sans-serif"; x.fillText("for attending and participating in", W / 2, 610);
    x.fillStyle = "#0f172a"; x.font = "700 62px sans-serif"; x.fillText(ev.title, W / 2, 700);
    x.fillStyle = "#475569"; x.font = "400 28px sans-serif";
    x.fillText(ev.category + " event organised by " + ev.organizer + " at " + ev.venue + ",", W / 2, 770);
    x.fillText("Chitkara University, on " + ev.displayDate + ".", W / 2, 810);
    x.fillStyle = "#0f172a"; x.font = "italic 700 38px serif"; x.fillText("EventSphere", 340, 950); x.fillText(issueDate, W - 340, 950);
    x.strokeStyle = "#0f172a"; x.lineWidth = 2;
    [[220, 460], [W - 460, W - 220]].forEach((p) => { x.beginPath(); x.moveTo(p[0], 970); x.lineTo(p[1], 970); x.stroke(); });
    x.fillStyle = "#475569"; x.font = "400 24px sans-serif"; x.fillText("Event Coordinator", 340, 1005); x.fillText("Date of issue", W - 340, 1005);
    const q = makeQr(qrText);
    const n = q.getModuleCount(), size = 150, cs = size / n, ox = W / 2 - size / 2, oy = 880;
    x.fillStyle = "#0c0a09";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cs, oy + r * cs, Math.ceil(cs), Math.ceil(cs));
    x.fillStyle = "#475569"; x.font = "500 20px monospace"; x.fillText(certId, W / 2, oy + size + 30);
    const b = await canvasToBlob(c);
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "certificate-" + certId + ".png"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 800);
  };

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container">
        <button className="es-back" type="button" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("dashboard")}>← My dashboard</button>
        <div className="es-cert-wrap">
          <div className="es-cert">
            <div className="es-cert-inner">
              <div className="es-cert-brand"><Icon name="sparkles" /> EventSphere</div>
              <p className="es-cert-kicker">Certificate of Participation</p>
              <p className="es-cert-line">This is proudly presented to</p>
              <h1 className="es-cert-name">{rec.name}</h1>
              <p className="es-cert-line">for attending and participating in</p>
              <h2 className="es-cert-event">{ev.title}</h2>
              <p className="es-cert-line">
                {ev.category} event organised by {ev.organizer} at {ev.venue}, Chitkara University, on {ev.displayDate}.
              </p>
              <div className="es-cert-foot">
                <div className="es-cert-sign"><span className="es-cert-sig">EventSphere</span><small>Event Coordinator</small></div>
                <div className="es-cert-qr"><QrCode text={qrText} cellSize={3} /><small>{certId}</small></div>
                <div className="es-cert-sign"><span className="es-cert-sig">{issueDate}</span><small>Date of issue</small></div>
              </div>
            </div>
          </div>
        </div>
        <div className="es-ticket-actions" style={{ justifyContent: "center" }}>
          <button className="btn btn-primary" type="button" onClick={downloadPng}>Download PNG</button>
          <button className="btn btn-outline" type="button" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      </div>
    </section>
  );
}
