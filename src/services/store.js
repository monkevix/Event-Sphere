// EventSphere store — ES-module port of vanilla/js/store.js.
// All state lives in localStorage (front-end prototype); a tiny pub/sub
// (subscribe/emit) lets React components re-render on any change.

import { RAW_EVENTS, CATEGORIES } from "../data/events.js";
import { getCurrentUser } from "./auth.js";

const K = {
  regs: "eventsphere_regs_v2",
  saved: "eventsphere_saved",
  reviews: "eventsphere_reviews",
  custom: "eventsphere_custom_events",
  overrides: "eventsphere_event_overrides",
  hidden: "eventsphere_hidden_events",
  notifs: "eventsphere_notifs",
  legacy: "eventsphere_registrations",
  interest: "eventsphere_interested",
  recentSearch: "eventsphere_recent_searches",
};

/* ---------- tiny storage helpers ---------- */
const read = (k, d) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v == null ? d : v;
  } catch { return d; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
};
const uid = (p) => (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, "0");

/* ---------- pub/sub ---------- */
const listeners = new Set();
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((f) => { try { f(); } catch { /* ignore */ } });

/* ---------- date helpers (all local time) ---------- */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function parseDate(s) {
  const p = String(s).split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
}
function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function fmtDate(iso) { const d = parseDate(iso); return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
function addDays(iso, n) { const d = parseDate(iso); d.setDate(d.getDate() + n); return toISO(d); }
function dayDiff(aIso, bIso) { return Math.round((parseDate(bIso) - parseDate(aIso)) / 86400000); }
function timeToMin(t) {
  const m = String(t || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 0;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + Number(m[2]);
}
function to12h(hhmm) {
  const p = String(hhmm).split(":").map(Number);
  const h = p[0] % 12 || 12;
  return h + ":" + pad(p[1] || 0) + " " + (p[0] >= 12 ? "PM" : "AM");
}
function to24h(t) {
  const m = timeToMin(t);
  return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
}
function startAt(ev) {
  const d = parseDate(ev.date);
  const m = timeToMin(ev.time);
  d.setHours(Math.floor(m / 60), m % 60, 0, 0);
  return d;
}
function endAt(ev) {
  const d = parseDate(ev.date);
  let m = timeToMin(ev.endTime || ev.time);
  if (m <= timeToMin(ev.time)) m = timeToMin(ev.time) + 120;
  d.setHours(Math.floor(m / 60), m % 60, 0, 0);
  return d;
}
function status(ev) {
  const now = Date.now();
  if (now < startAt(ev).getTime()) return "upcoming";
  if (now <= endAt(ev).getTime()) return "live";
  return "ended";
}

/* ---------- event list (pristine + admin overrides/custom/hidden) ---------- */
const CAT = {
  Technical: { pill: "pill-tech", poster: "poster-blue", icon: "code" },
  Cultural: { pill: "pill-cultural", poster: "poster-purple", icon: "music" },
  Sports: { pill: "pill-sports", poster: "poster-blue", icon: "trophy" },
  Workshops: { pill: "pill-workshop", poster: "poster-blue", icon: "pen" },
  Competitions: { pill: "pill-competition", poster: "poster-purple", icon: "medal" },
};

const PRISTINE = RAW_EVENTS.map((e) => Object.assign({}, e, { tags: (e.tags || []).slice() }));

function currentShift() {
  // shift so the 4th-earliest event lands tomorrow (always some past + upcoming)
  const sorted = PRISTINE.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const anchor = sorted[Math.min(3, sorted.length - 1)];
  return dayDiff(anchor.date, addDays(toISO(new Date()), 1));
}

let LIST = [];
function buildList() {
  const shift = currentShift();
  const hidden = read(K.hidden, []);
  const ov = read(K.overrides, {});
  const out = PRISTINE.filter((e) => hidden.indexOf(e.id) < 0).map((e) => {
    const c = Object.assign({}, e, { tags: (e.tags || []).slice() }, ov[e.id] || {});
    if (!ov[e.id] || !ov[e.id].date) { c.date = addDays(e.date, shift); }
    c.displayDate = fmtDate(c.date);
    return c;
  });
  read(K.custom, []).forEach((e) => {
    const c = Object.assign({ attendees: 0, tags: [], organizer: "Campus Admin", endTime: "", image: "" }, CAT[e.category] || CAT.Technical, e);
    c.displayDate = fmtDate(c.date);
    c.longDescription = c.longDescription || c.description;
    if (!c.endTime) {
      const t = to24h(c.time);
      c.endTime = to12h(pad((Number(t.slice(0, 2)) + 2) % 24) + ":" + t.slice(3));
    }
    out.push(c);
  });
  LIST = out;
  return LIST;
}
function refreshEvents() { buildList(); emit(); return LIST; }
buildList();
const getEvents = () => LIST;
const getEvent = (id) => LIST.find((e) => e.id === id);

/* ---------- seats ---------- */
function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
const DEMO_CAP = { "wellness-workshop": 90, "startup-pitch": 128 };
function capacity(ev) {
  if (ev.capacity) return Number(ev.capacity);
  if (DEMO_CAP[ev.id]) return DEMO_CAP[ev.id];
  const f = 0.62 + (hash(ev.id) % 30) / 100;
  return Math.max(10, Math.ceil(((ev.attendees || 0) || 20) / f / 5) * 5);
}
const allRegs = () => read(K.regs, []);
function confirmedCount(eventId) {
  return allRegs().filter((r) => r.eventId === eventId && r.status === "registered").length;
}
function filled(ev) { return (ev.attendees || 0) + confirmedCount(ev.id); }
function seatsLeft(ev) { return Math.max(0, capacity(ev) - filled(ev)); }
function seatState(ev) {
  const left = seatsLeft(ev);
  const cap = capacity(ev);
  if (left === 0) return { key: "full", label: "Full — waitlist open", left, cap };
  if (left <= Math.max(5, Math.round(cap * 0.1))) return { key: "almost", label: "Almost full — " + left + " left", left, cap };
  return { key: "open", label: left + " seats left", left, cap };
}
function seatBadgeInfo(ev) {
  const st = status(ev);
  if (st === "ended") return { cls: "es-badge-ended", label: "Ended", key: "ended" };
  if (st === "live") return { cls: "es-badge-live", label: "● Live now", key: "live" };
  const s = seatState(ev);
  return { cls: "es-badge-" + s.key, label: s.label, key: s.key };
}

/* ---------- user + registrations ---------- */
const user = () => getCurrentUser();

// one-time migration of the old "list of ids" format (and of this React app's earlier key)
(function migrate() {
  const u = user();
  const old = read(K.legacy, null);
  if (!u || !Array.isArray(old) || !old.length) return;
  const regs = allRegs();
  old.forEach((id) => {
    if (getEvent(id) && !regs.some((r) => r.userId === u.id && r.eventId === id)) {
      regs.push(makeRecord(u, id, "registered", null));
    }
  });
  write(K.regs, regs);
  localStorage.removeItem(K.legacy);
})();

function ticketCode() {
  const s = Math.random().toString(36).slice(2, 8).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();
  return "ES-" + s;
}
function makeRecord(u, eventId, st, extra) {
  const ev = getEvent(eventId) || {};
  return Object.assign(
    { id: uid("r_"), ticketId: ticketCode(), userId: u.id, name: u.name, email: u.email, eventId, status: st, ts: Date.now(), attended: false, team: null, paid: 0 },
    extra || {}
  );
}
function myRecords(userId) {
  const u = userId || (user() && user().id);
  return u ? allRegs().filter((r) => r.userId === u) : [];
}
const myRecord = (eventId) => myRecords().find((r) => r.eventId === eventId) || null;
const isRegistered = (eventId) => { const r = myRecord(String(eventId)); return !!r && r.status === "registered"; };
const isWaitlisted = (eventId) => { const r = myRecord(String(eventId)); return !!r && r.status === "waitlist"; };

function overlaps(a, b) {
  return a.date === b.date && startAt(a) < endAt(b) && startAt(b) < endAt(a);
}
function findClash(ev) {
  const mine = myRecords().filter((r) => r.status === "registered" && r.eventId !== ev.id);
  for (let i = 0; i < mine.length; i++) {
    const other = getEvent(mine[i].eventId);
    if (other && overlaps(ev, other)) return other;
  }
  return null;
}

function notify(userId, text, id, href) {
  const list = read(K.notifs, []);
  if (id && list.some((n) => n.id === id)) return;
  list.unshift({ id: id || uid("n_"), userId, text, href: href || "", ts: Date.now(), seen: false });
  write(K.notifs, list.slice(0, 80));
}

/* register: { ok, status, record } or { ok:false, reason, message } */
function register(eventId, opts) {
  opts = opts || {};
  const u = user();
  const ev = getEvent(eventId);
  if (!u) return { ok: false, reason: "login", message: "Please sign in to register." };
  if (!ev) return { ok: false, reason: "missing", message: "Event not found." };
  if (status(ev) === "ended") return { ok: false, reason: "ended", message: "This event has already ended." };
  if (myRecord(eventId)) return { ok: false, reason: "dup", message: "You are already on the list for this event." };
  const regs = allRegs();
  const full = seatsLeft(ev) === 0;
  const rec = makeRecord(u, eventId, full ? "waitlist" : "registered", {
    team: opts.team || null,
    paid: opts.paid || 0,
    attendee: opts.attendee || null,
    name: (opts.attendee && opts.attendee.name) || u.name,
  });
  regs.push(rec);
  write(K.regs, regs);
  if (!full) notify(u.id, "You're registered for " + ev.title + ". Your QR ticket is ready.", "reg-" + rec.id, "ticket/" + rec.ticketId);
  emit();
  return { ok: true, status: rec.status, record: rec };
}

function cancel(eventId) {
  const u = user();
  if (!u) return { ok: false };
  let regs = allRegs();
  const mine = regs.find((r) => r.userId === u.id && r.eventId === eventId);
  if (!mine) return { ok: false };
  regs = regs.filter((r) => r.id !== mine.id);
  let promoted = null;
  if (mine.status === "registered") {
    const next = regs.filter((r) => r.eventId === eventId && r.status === "waitlist").sort((a, b) => a.ts - b.ts)[0];
    const ev = getEvent(eventId);
    if (next && ev && seatsLeft(ev) > 0) {
      next.status = "registered";
      promoted = next;
      notify(next.userId, "Good news! A seat opened up — you're now registered for " + ev.title + ".", "promo-" + next.id, "ticket/" + next.ticketId);
    }
  }
  write(K.regs, regs);
  emit();
  return { ok: true, promoted, wasStatus: mine.status };
}

function checkIn(code) {
  const raw = String(code || "").trim();
  const m = raw.match(/ES-[A-Z0-9]+/i);
  if (!m) return { ok: false, message: "That doesn't look like an EventSphere ticket code." };
  const id = m[0].toUpperCase();
  const regs = allRegs();
  const r = regs.find((x) => x.ticketId === id);
  if (!r) return { ok: false, message: "Ticket " + id + " not found in this browser's data." };
  if (r.status !== "registered") return { ok: false, message: "Ticket " + id + " is on the waitlist — not valid for entry." };
  if (r.attended) return { ok: false, message: r.name + " is already checked in.", record: r };
  r.attended = true;
  r.attendedAt = Date.now();
  write(K.regs, regs);
  const ev = getEvent(r.eventId);
  notify(r.userId, "Checked in at " + (ev ? ev.title : "the event") + ". Your certificate is ready!", "att-" + r.id, "cert/" + r.ticketId);
  emit();
  return { ok: true, record: r, message: "Checked in: " + r.name + " → " + (ev ? ev.title : r.eventId) };
}

/* ---------- saved / bookmarks ---------- */
function savedIds() {
  const u = user();
  if (!u) return [];
  return (read(K.saved, {})[u.id] || []).slice();
}
const isSaved = (id) => savedIds().indexOf(id) >= 0;
function toggleSaved(id) {
  const u = user();
  if (!u) return null;
  const all = read(K.saved, {});
  const list = all[u.id] || [];
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1);
  else list.push(id);
  all[u.id] = list;
  write(K.saved, all);
  emit();
  return i < 0;
}

/* ---------- "interested" RSVP (separate from registration / saved) ---------- */
function interestedIds() {
  const u = user();
  if (!u) return [];
  return (read(K.interest, {})[u.id] || []).slice();
}
const isInterested = (id) => interestedIds().indexOf(id) >= 0;
function toggleInterested(id) {
  const u = user();
  if (!u) return null;
  const all = read(K.interest, {});
  const list = all[u.id] || [];
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1);
  else list.push(id);
  all[u.id] = list;
  write(K.interest, all);
  emit();
  return i < 0;
}

/* 1-based position in the waitlist (ordered by registration time) */
function waitlistPosition(eventId) {
  const u = user();
  if (!u) return null;
  const wl = allRegs()
    .filter((r) => r.eventId === eventId && r.status === "waitlist")
    .sort((a, b) => a.ts - b.ts);
  const i = wl.findIndex((r) => r.userId === u.id);
  return i < 0 ? null : i + 1;
}

/* ---------- backup / restore (export-import all eventsphere_* keys as JSON) ---------- */
function exportData() {
  const keys = [K.regs, K.saved, K.reviews, K.custom, K.overrides, K.hidden, K.notifs, K.interest, K.legacy, K.recentSearch,
    "eventsphere_users", "eventsphere_session", "eventsphere_messages", "eventsphere_newsletter"];
  const data = {};
  keys.forEach((k) => { try { const v = localStorage.getItem(k); if (v != null) data[k] = v; } catch { /* ignore */ } });
  return JSON.stringify({ app: "eventsphere", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}
function importData(json) {
  const obj = JSON.parse(json);
  if (!obj || obj.app !== "eventsphere" || !obj.data || typeof obj.data !== "object") {
    throw new Error("Not an EventSphere backup file.");
  }
  Object.entries(obj.data).forEach(([k, v]) => {
    if (typeof k === "string" && k.startsWith("eventsphere_")) {
      try { localStorage.setItem(k, v); } catch { /* ignore */ }
    }
  });
  refreshEvents();
  emit();
  return true;
}

/* ---------- recent searches (events page) ---------- */
function recentSearches() { return read(K.recentSearch, []); }
function pushRecentSearch(q) {
  q = String(q || "").trim();
  if (q.length < 2) return;
  const list = [q, ...read(K.recentSearch, []).filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5);
  write(K.recentSearch, list);
}
function clearRecentSearches() { write(K.recentSearch, []); emit(); }

/* ---------- reviews ---------- */
const reviewsFor = (eventId) => read(K.reviews, []).filter((r) => r.eventId === eventId).sort((a, b) => b.ts - a.ts);
function ratingSummary(eventId) {
  const l = reviewsFor(eventId);
  if (!l.length) return { avg: 0, count: 0 };
  return { avg: l.reduce((s, r) => s + r.rating, 0) / l.length, count: l.length };
}
function canReview(ev) {
  const r = myRecord(ev.id);
  return !!r && r.status === "registered" && status(ev) !== "upcoming";
}
function saveReview(eventId, rating, text) {
  const u = user();
  if (!u) return false;
  const all = read(K.reviews, []).filter((r) => !(r.eventId === eventId && r.userId === u.id));
  all.push({ id: uid("v_"), eventId, userId: u.id, name: u.name, rating: Number(rating), text: String(text || "").trim().slice(0, 500), ts: Date.now() });
  write(K.reviews, all);
  emit();
  return true;
}

/* ---------- stats, badges, recommendations ---------- */
function stats(userId) {
  const u = userId || (user() && user().id);
  const recs = myRecords(u).filter((r) => r.status === "registered");
  const attended = recs.filter((r) => r.attended);
  const reviews = read(K.reviews, []).filter((r) => r.userId === u);
  const saved = (read(K.saved, {})[u] || []).length;
  const cats = {};
  recs.forEach((r) => { const e = getEvent(r.eventId); if (e) cats[e.category] = (cats[e.category] || 0) + 1; });
  const points = recs.length * 10 + attended.length * 25 + reviews.length * 5 + saved * 2;
  const badges = [
    { id: "first", name: "First Step", desc: "Register for your first event", icon: "rocket", earned: recs.length >= 1 },
    { id: "regular", name: "Regular", desc: "Register for 3 events", icon: "zap", earned: recs.length >= 3 },
    { id: "allround", name: "All-rounder", desc: "Join events in 3 categories", icon: "sparkles", earned: Object.keys(cats).length >= 3 },
    { id: "present", name: "Showed Up", desc: "Get checked in at an event", icon: "check", earned: attended.length >= 1 },
    { id: "hero", name: "Hackathon Hero", desc: "Attend a Technical event", icon: "code", earned: attended.some((r) => (getEvent(r.eventId) || {}).category === "Technical") },
    { id: "critic", name: "Critic", desc: "Leave a review", icon: "pen", earned: reviews.length >= 1 },
    { id: "collector", name: "Collector", desc: "Save 3 events", icon: "heart", earned: saved >= 3 },
  ];
  const level = points >= 150 ? "Campus Legend" : points >= 80 ? "Insider" : points >= 30 ? "Explorer" : "Newcomer";
  return { registered: recs.length, attended: attended.length, saved, reviews: reviews.length, points, badges, level, categories: cats };
}

function recommend(n) {
  const u = user();
  const w = {};
  if (u) {
    myRecords().forEach((r) => { const e = getEvent(r.eventId); if (e) w[e.category] = (w[e.category] || 0) + 2; });
    savedIds().forEach((id) => { const e = getEvent(id); if (e) w[e.category] = (w[e.category] || 0) + 1; });
  }
  const mineIds = myRecords().map((r) => r.eventId);
  return LIST.filter((e) => status(e) !== "ended" && mineIds.indexOf(e.id) < 0)
    .map((e) => ({ e, s: (w[e.category] || 0) * 1000 + (e.attendees || 0) / 10 - dayDiff(toISO(new Date()), e.date) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n || 3)
    .map((x) => x.e);
}

/* ---------- countdown ---------- */
function countdown(ev) {
  const st = status(ev);
  if (st === "ended") return { state: "ended", text: "Event ended" };
  if (st === "live") return { state: "live", text: "Live now" };
  let s = Math.floor((startAt(ev) - Date.now()) / 1000);
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return { state: "upcoming", text: (d ? d + "d " : "") + pad(h) + "h " + pad(m) + "m " + pad(s) + "s", d, h, m, s };
}

/* ---------- calendar export ---------- */
function stamp(d) {
  return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
}
function googleCalUrl(ev) {
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
    encodeURIComponent(ev.title) +
    "&dates=" + stamp(startAt(ev)) + "/" + stamp(endAt(ev)) +
    "&details=" + encodeURIComponent(ev.description || "") +
    "&location=" + encodeURIComponent(ev.venue + ", Chitkara University")
  );
}
const icsEsc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
function icsFor(events) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EventSphere//Campus Events//EN", "CALSCALE:GREGORIAN"];
  events.forEach((ev) => {
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + ev.id + "@eventsphere.local",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
      "DTSTART:" + stamp(startAt(ev)),
      "DTEND:" + stamp(endAt(ev)),
      "SUMMARY:" + icsEsc(ev.title),
      "DESCRIPTION:" + icsEsc(ev.description),
      "LOCATION:" + icsEsc(ev.venue + ", Chitkara University"),
      "BEGIN:VALARM",
      "TRIGGER:-PT1H",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + icsEsc("Starting soon: " + ev.title),
      "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
function download(name, text, mime) {
  const blob = new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const downloadIcs = (events, name) => download(name || "eventsphere.ics", icsFor(events), "text/calendar");

/* ---------- team / price helpers ---------- */
function teamInfo(ev) {
  const tagTxt = (ev.tags || []).join(" ");
  const isTeam = /team/i.test(ev.price || "") || /team/i.test(tagTxt);
  if (!isTeam) return null;
  const m = tagTxt.match(/(\d)\s*[–-]\s*(\d)/);
  return { min: m ? Number(m[1]) : 2, max: m ? Number(m[2]) : 5 };
}
function priceAmount(ev) {
  const m = String(ev.price || "").match(/(\d[\d,]*)/);
  return m ? Number(m[1].replace(/,/g, "")) : 0;
}

/* ---------- reminders + notifications ---------- */
function runReminders() {
  const u = user();
  if (!u) return;
  myRecords()
    .filter((r) => r.status === "registered")
    .forEach((r) => {
      const ev = getEvent(r.eventId);
      if (!ev || status(ev) !== "upcoming") return;
      const hrs = (startAt(ev) - Date.now()) / 3600000;
      if (hrs <= 24) notify(u.id, "Reminder: " + ev.title + " starts in under 24 hours (" + ev.time + ", " + ev.venue + ").", "rem24-" + r.id, "ticket/" + r.ticketId);
      if (hrs <= 1) notify(u.id, "Starting soon: " + ev.title + " begins within the hour. Keep your QR ticket ready.", "rem1-" + r.id, "ticket/" + r.ticketId);
    });
}
runReminders();
const myNotifs = () => {
  const u = user();
  return u ? read(K.notifs, []).filter((n) => n.userId === u.id) : [];
};
function markNotifsSeen() {
  const u = user();
  if (!u) return;
  const all = read(K.notifs, []);
  all.forEach((n) => { if (n.userId === u.id) n.seen = true; });
  write(K.notifs, all);
}
function clearNotifs() {
  const u = user();
  if (!u) return;
  write(K.notifs, read(K.notifs, []).filter((n) => n.userId !== u.id));
  emit();
}

/* ---------- admin (demo passcode, session only) ---------- */
const ADMIN_PASS = "admin123";
const admin = {
  pass: ADMIN_PASS,
  isAuthed: () => {
    try { return sessionStorage.getItem("eventsphere_admin") === "1"; } catch { return false; }
  },
  login: (p) => {
    if (p !== ADMIN_PASS) return false;
    try { sessionStorage.setItem("eventsphere_admin", "1"); } catch { /* ignore */ }
    return true;
  },
  logout: () => { try { sessionStorage.removeItem("eventsphere_admin"); } catch { /* ignore */ } },
  saveEvent: (data) => {
    const isBuiltIn = PRISTINE.some((e) => e.id === data.id);
    if (isBuiltIn) {
      const ov = read(K.overrides, {});
      ov[data.id] = Object.assign({}, ov[data.id], data);
      write(K.overrides, ov);
    } else {
      const list = read(K.custom, []);
      const i = list.findIndex((e) => e.id === data.id);
      if (i >= 0) list[i] = Object.assign({}, list[i], data);
      else list.push(data);
      write(K.custom, list);
    }
    refreshEvents();
  },
  deleteEvent: (id) => {
    if (PRISTINE.some((e) => e.id === id)) {
      const h = read(K.hidden, []);
      if (h.indexOf(id) < 0) h.push(id);
      write(K.hidden, h);
    } else write(K.custom, read(K.custom, []).filter((e) => e.id !== id));
    refreshEvents();
  },
  restoreDefaults: () => {
    [K.custom, K.overrides, K.hidden].forEach((k) => localStorage.removeItem(k));
    refreshEvents();
  },
  isBuiltIn: (id) => PRISTINE.some((e) => e.id === id),
  users: () => read("eventsphere_users", []),
  updateRecord: (id, patch) => {
    const regs = allRegs();
    const r = regs.find((x) => x.id === id);
    if (r) Object.assign(r, patch);
    write(K.regs, regs);
    emit();
  },
};

/* ---------- CSV export ---------- */
function csvEscape(v) {
  const s = String(v == null ? "" : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function registrationsCsv(rows) {
  const head = ["Ticket ID", "Name", "Email", "Event", "Date", "Status", "Team", "Teammates", "Phone", "Roll no.", "Course", "Year", "Paid (INR)", "Checked in", "Registered at"];
  const out = [head.join(",")];
  rows.forEach((r) => {
    const ev = getEvent(r.eventId) || { title: r.eventId, displayDate: "" };
    out.push(
      [r.ticketId, r.name, r.email, ev.title, ev.displayDate, r.status, r.team ? r.team.name : "", r.team ? r.team.members.join(" | ") : "", r.attendee ? r.attendee.phone : "", r.attendee ? r.attendee.roll : "", r.attendee ? r.attendee.branch : "", r.attendee ? r.attendee.year : "", r.paid || 0, r.attended ? "Yes" : "No", new Date(r.ts).toLocaleString()]
        .map(csvEscape)
        .join(",")
    );
  });
  return out.join("\n");
}

export {
  K, CAT, CATEGORIES, pad,
  parseDate, toISO, fmtDate, addDays, dayDiff, to12h, to24h, timeToMin, startAt, endAt, status,
  getEvents, getEvent, refreshEvents,
  capacity, filled, seatsLeft, seatState, seatBadgeInfo, confirmedCount,
  user, allRegs, myRecords, myRecord, isRegistered, isWaitlisted,
  register, cancel, checkIn, findClash,
  savedIds, isSaved, toggleSaved,
  interestedIds, isInterested, toggleInterested, waitlistPosition,
  exportData, importData, recentSearches, pushRecentSearch, clearRecentSearches,
  reviewsFor, ratingSummary, canReview, saveReview,
  stats, recommend,
  countdown,
  googleCalUrl, icsFor, download, downloadIcs,
  teamInfo, priceAmount,
  notify, myNotifs, markNotifsSeen, clearNotifs,
  admin, registrationsCsv,
};
