// Promise-based "API" layer — simulates a backend with Promises + setTimeout.
// Components consume these with await inside useEffect / event handlers.

import { getEvents } from "./store.js";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Simulated async fetch of the full events catalogue (from the store, so admin edits show up). Returns a Promise. */
export function fetchEvents() {
  return delay(900).then(() => {
    // resolve with a fresh copy sorted by date, like a real API would
    return getEvents().slice().sort((a, b) => a.date.localeCompare(b.date));
  });
}

/** Simulated async fetch of platform stats. Returns a Promise. */
export function fetchStats() {
  return delay(600).then(() => [
    { number: "120+", label: "Events Hosted" },
    { number: "15,000+", label: "Active Students" },
    { number: "40+", label: "Departments & Clubs" },
    { number: "300+", label: "Awards Given" },
  ]);
}

/** Fetch events + stats together with Promise.all. */
export function fetchHomeData() {
  return Promise.all([fetchEvents(), fetchStats()]);
}

/** Simulated newsletter subscribe — resolves on valid email, rejects otherwise. */
export function subscribeNewsletter(email) {
  return delay(700).then(() => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ok) return Promise.reject(new Error("Please enter a valid email address."));
    try {
      const key = "eventsphere_newsletter";
      const subs = JSON.parse(localStorage.getItem(key) || "[]");
      if (subs.includes(email.toLowerCase())) {
        return Promise.reject(new Error("You're already subscribed with this email."));
      }
      subs.push(email.toLowerCase());
      localStorage.setItem(key, JSON.stringify(subs));
    } catch (e) {
      /* storage unavailable — still resolve */
    }
    return { email, ok: true };
  });
}

// Registration logic (records, tickets, waitlist) now lives in src/services/store.js —
// re-exported here for convenience so components can import from one place.
export { register, cancel, isRegistered, isWaitlisted, myRecord, subscribe } from "./store.js";
