// Promise-based auth service — ES-module port of vanilla/js/auth.js.
// localStorage demo only (no backend): accounts live in this browser.

const USERS_KEY = "eventsphere_users";
const SESSION_KEY = "eventsphere_session";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
}
function saveUsers(users) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); return true; } catch { return false; }
}
/* Verify the session really persisted so we never show a fake "logged in". */
function saveSession(user) {
  const val = JSON.stringify({ id: user.id, name: user.name, email: user.email });
  try {
    localStorage.setItem(SESSION_KEY, val);
    return localStorage.getItem(SESSION_KEY) === val;
  } catch { return false; }
}

/* Demo accounts are re-created on every device/browser automatically. */
const DEMO_USERS = [
  { id: "demo-student", name: "Demo Student", email: "student@eventsphere.demo", password: "demo123", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "demo-team", name: "Team Member", email: "team@eventsphere.demo", password: "demo123", createdAt: "2026-01-01T00:00:00.000Z" },
];
(function seedDemoUsers() {
  const users = loadUsers();
  let changed = false;
  DEMO_USERS.forEach((d) => {
    if (!users.some((u) => u.email.toLowerCase() === d.email)) { users.push(d); changed = true; }
  });
  if (changed) saveUsers(users);
})();

export function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}
export function isLoggedIn() { return !!getCurrentUser(); }
export function isEmailRegistered(email) {
  const e = String(email || "").trim().toLowerCase();
  return !!e && loadUsers().some((u) => u.email.toLowerCase() === e);
}

export function logoutUser() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

function registerSync({ name, email, password }) {
  if (!name || !email || !password) return { ok: false, message: "Please fill in all fields." };
  if (password.length < 6) return { ok: false, message: "Password must be at least 6 characters." };
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) return { ok: false, message: "Please enter a valid email address." };
  const users = loadUsers();
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, message: "An account with this email already exists." };
  }
  const user = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password, // demo only — never store plain text in production
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  if (!saveUsers(users) || !saveSession(user)) {
    return { ok: false, message: "Your browser is blocking storage, so the account can't be saved." };
  }
  return { ok: true, user, message: "Account created successfully!" };
}

function loginSync({ email, password }) {
  if (!email || !password) return { ok: false, message: "Please enter email and password." };
  const user = loadUsers().find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user) {
    return { ok: false, message: "No account found with this email in this browser. Sign up first, or use a demo account (student@eventsphere.demo / demo123)." };
  }
  if (user.password !== password) return { ok: false, message: "Incorrect password. Please try again." };
  if (!saveSession(user)) return { ok: false, message: "Your browser is blocking storage, so login can't be saved." };
  return { ok: true, user, message: "Welcome back, " + user.name + "!" };
}

/* Promise API — resolves with { ok, user, message }, rejects with Error on failure. */
export function registerUser(data) {
  return delay(600).then(() => {
    const r = registerSync(data);
    if (!r.ok) return Promise.reject(new Error(r.message));
    return r;
  });
}
export function loginUser(data) {
  return delay(500).then(() => {
    const r = loginSync(data);
    if (!r.ok) return Promise.reject(new Error(r.message));
    return r;
  });
}
