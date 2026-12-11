import { useState } from "react";
import Modal from "./Modal.jsx";
import { register, findClash, teamInfo, priceAmount, seatsLeft, status } from "../services/store.js";

/* Registration modal — React port of vanilla store.js startRegistration().
   Handles: clash warning, full→waitlist note, attendee details form,
   team fields for team events, demo payment for paid events. */
export default function RegistrationModal({ ev, user, onClose, onDone, onToast }) {
  const [f, setF] = useState({ name: user?.name || "", phone: "", roll: "", branch: "", year: "", teamName: "", teamMembers: "" });
  const [pay, setPay] = useState("UPI");
  const [err, setErr] = useState("");

  if (!ev) return null;
  const team = teamInfo(ev);
  const amount = priceAmount(ev);
  const full = seatsLeft(ev) === 0;
  const clash = findClash(ev);
  const ended = status(ev) === "ended";

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setErr("");
    const attendee = { name: f.name.trim(), email: user.email, phone: f.phone.trim(), roll: f.roll.trim(), branch: f.branch.trim(), year: f.year };
    if (attendee.name.length < 2) return setErr("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(attendee.phone)) return setErr("Enter a valid 10-digit mobile number.");
    if (attendee.roll.length < 4) return setErr("Please enter your roll number / student ID.");
    if (attendee.branch.length < 2) return setErr("Please enter your course / department.");
    if (!attendee.year) return setErr("Please select your year of study.");
    let teamData = null;
    if (team) {
      const name = f.teamName.trim();
      const members = f.teamMembers.split("\n").map((x) => x.trim()).filter(Boolean);
      if (name.length < 2) return setErr("Please enter a team name.");
      if (members.length < team.min - 1 || members.length > team.max - 1) {
        return setErr("Add " + (team.min - 1) + " to " + (team.max - 1) + " teammates (one per line).");
      }
      teamData = { name, members };
    }
    const r = register(ev.id, { attendee, team: teamData, paid: amount && !full && pay !== "Cash" ? amount : 0 });
    onClose();
    if (!r.ok) onToast?.(r.message, "error");
    else onToast?.(r.status === "waitlist" ? "You're on the waitlist for " + ev.title + "." : "Registered for " + ev.title + "! Your ticket is in your dashboard.");
    onDone?.(r);
  };

  return (
    <Modal onClose={onClose}>
      <button className="es-modal-x" data-close aria-label="Close" onClick={onClose}>✕</button>
      <h3>{full ? "Join the waitlist" : "Register"} — {ev.title}</h3>
      <p className="es-modal-sub">{ev.displayDate} · {ev.time} · {ev.venue}</p>
      {clash && (
        <div className="es-note es-note-warn">
          ⚠ Time clash: you are already registered for <strong>{clash.title}</strong> ({clash.time} – {clash.endTime}) on the same day. You can still continue.
        </div>
      )}
      {full && <div className="es-note">This event is full. Join the waitlist and you'll get a seat automatically if someone cancels.</div>}
      {ended && <div className="es-note es-note-warn">This event has already ended.</div>}

      <form noValidate onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="esName">Full name</label>
          <input id="esName" maxLength={60} autoComplete="name" value={f.name} onChange={set("name")} />
        </div>
        <div className="form-group">
          <label htmlFor="esEmail">Registered email</label>
          <input id="esEmail" type="email" value={user?.email || ""} readOnly />
          <small className="es-muted" style={{ color: "var(--color-text-secondary)" }}>Your ticket is linked to the email you signed up with.</small>
        </div>
        <div className="form-group">
          <label htmlFor="esPhone">Mobile number</label>
          <input id="esPhone" type="tel" inputMode="numeric" maxLength={10} autoComplete="tel" placeholder="10-digit mobile number" value={f.phone} onChange={set("phone")} />
        </div>
        <div className="form-group">
          <label htmlFor="esRoll">Roll number / Student ID</label>
          <input id="esRoll" maxLength={20} placeholder="e.g. 2410990123" value={f.roll} onChange={set("roll")} />
        </div>
        <div className="form-group">
          <label htmlFor="esBranch">Course / Department</label>
          <input id="esBranch" maxLength={40} placeholder="e.g. B.E. CSE" value={f.branch} onChange={set("branch")} />
        </div>
        <div className="form-group">
          <label htmlFor="esYear">Year of study</label>
          <select id="esYear" value={f.year} onChange={set("year")}>
            <option value="">Select year</option>
            <option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>Other</option>
          </select>
        </div>
        {team && (
          <>
            <div className="form-group">
              <label htmlFor="esTeamName">Team name</label>
              <input id="esTeamName" maxLength={40} placeholder="e.g. Byte Builders" value={f.teamName} onChange={set("teamName")} />
            </div>
            <div className="form-group">
              <label htmlFor="esTeamMembers">Teammates (one per line, {team.min - 1}–{team.max - 1} people besides you)</label>
              <textarea id="esTeamMembers" rows={3} placeholder="Name or college email" value={f.teamMembers} onChange={set("teamMembers")} />
            </div>
          </>
        )}
        {amount > 0 && !full && (
          <div className="es-pay">
            <div className="es-pay-head"><strong>Pay ₹{amount}</strong><span className="es-demo-tag" style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)" }}>Demo payment — no real money</span></div>
            <label className="es-radio"><input type="radio" name="esPay" value="UPI" checked={pay === "UPI"} onChange={() => setPay("UPI")} /> UPI</label>
            <label className="es-radio"><input type="radio" name="esPay" value="Card" checked={pay === "Card"} onChange={() => setPay("Card")} /> Card</label>
            <label className="es-radio"><input type="radio" name="esPay" value="Cash" checked={pay === "Cash"} onChange={() => setPay("Cash")} /> Pay at venue</label>
          </div>
        )}
        <p className="es-form-error" role="alert">{err}</p>
        <div className="es-modal-actions">
          <button type="button" className="btn btn-ghost" data-close onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={ended}>
            {full ? "Join waitlist" : amount ? "Pay ₹" + amount + " & register" : "Confirm registration"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
