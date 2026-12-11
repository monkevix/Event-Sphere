# EventSphere — Viva Cheat Sheet 🎤

> College Event Management Portal — **React 18 + Vite** front-end, localStorage-only (no backend).
> Built for FEE at **Chitkara University, Punjab**. Dark theme, amber accent, mobile-first.

## 0. One-liner pitch

*"EventSphere is a single-page React app where students discover campus events, sign up with a demo
account, get a QR ticket, and organizers manage everything from an admin panel — all data lives in
the browser's localStorage, so it runs with zero backend."*

## 1. How to run

```bash
npm install      # once
npm run dev      # → http://localhost:5173
npm run build    # production build → dist/
```

- No server needed for the logic; `localStorage` is the "database".
- Demo student login: **`student@eventsphere.demo` / `demo123`** (also `team@eventsphere.demo`).
- Admin panel passcode: **`admin123`** (session-only, shown on the gate).

## 2. Architecture (what to say)

```
index.html → src/main.jsx → src/App.jsx (view router + global state)
src/data/events.js      12 events dataset (+ relative-date shifting)
src/data/images.js      hero slides array
src/services/auth.js    Promise-based demo auth (localStorage users + session)
src/services/store.js   port of the data layer: registrations, waitlist, seats, saved,
                        reviews, notifications, badges, admin, calendar/CSV export + pub/sub
src/services/api.js     Promise-based fake API (fetchEvents/fetchStats/subscribe)
src/lib/qrcode.js       QR generator (Arase lib, ES module)
src/components/*.jsx  Header, Footer, Hero, EventCard, pages (Details/Dashboard/
                        Ticket/Certificate/Calendar/Admin), Modal, RegistrationModal, …
src/styles.css          design system (CSS variables)  ·  src/app.css React additions
```

- **"Router"**: `App.jsx` keeps a `view` state (`home | events | calendar | categories | about |
  contact | signin | signup | dashboard | event | ticket | certificate | admin`) — no react-router,
  just `navigate(view, hash?)` passed down as props. Deep links like `#event/<id>` work via
  `location.hash` on load.
- **Data flow**: components call `store.js` functions (which write localStorage and `emit()`);
  components `subscribe()` to re-render. `api.js` wraps reads in Promises with a fake delay.

## 3. Feature map — where everything lives & how to explain it

### Core (v1)
| Feature | Where | Viva one-liner |
|---|---|---|
| Home: hero slider, featured/upcoming, categories, stats, FAQ, newsletter | `Hero.jsx`, `App.jsx`, `Sections.jsx`, `Newsletter.jsx` | "Sections are mapped from arrays (`HERO_SLIDES`, `CATEGORY_TILES`) with `.map()`; hero auto-rotates via `useEffect` + `setInterval` with cleanup." |
| Events page: search + category pills + time/price filters + 4 sorts | `EventsSection.jsx` | "All controls are `useState`; the list is a `useMemo` that filters + sorts a copy of the events array — no reloads." |
| Event cards: poster image, pill, meta, seat badge, Details/Register | `EventCard.jsx` | "Images come from the `EVENTS` array (`ev.image`), rendered by mapping over the array." |
| Category colours everywhere | `CATEGORY_TONES` in `events.js` + `.tone-*` CSS vars in `styles.css` | "Each category sets `--cat`/`--cat-soft` CSS variables; pills, tiles, filter pills all consume them — one source of truth for colour." |
| Sign in / Sign up (validation + math CAPTCHA) | `SignInPage.jsx`, `SignUpPage.jsx`, `Captcha.jsx`, `auth.js` | "Forms validate inline (`.has-error`), auth calls return **Promises** (`registerUser`/`loginUser`) consumed with `async/await`." |
| About / Contact pages | `AboutPage.jsx`, `ContactPage.jsx` | "Contact form validates and stores messages in `localStorage: eventsphere_messages`." |
| Dark / light theme | `App.jsx` theme state + `index.html` inline script | "Theme is a CSS-variable swap (`html.light-mode`), persisted to localStorage and applied before first paint to avoid flash." |
| Countdown banner | `CountdownBanner.jsx` | "`useEffect` ticks every 1s; the next upcoming event is computed with `startAt()` date helpers." |
| Toasts | `App.jsx` `showToast` + `Toast.jsx` | "`useRef` holds the auto-hide timer; `clearTimeout` on re-trigger." |
| Relative dates | `events.js` shift block + `store.js` `currentShift()` | "Dataset dates are shifted at load so the 4th-earliest event is always tomorrow — demo always has past AND upcoming events." |

### Ported v2 (were in the old vanilla app, now React)
| Feature | Where | Viva one-liner |
|---|---|---|
| Event details (schedule/rules, seat meter, countdown, clash warning, reviews w/ stars, related events, share) | `EventDetailsPage.jsx` | "Reads event by id, computes seat fill `filled/capacity`, related = same category first then nearest dates (always 3)." |
| Registration modal (details form, team fields, demo payment, waitlist when full) | `RegistrationModal.jsx` + `store.js register()` | "`register()` creates a record with a ticket code; if `seatsLeft === 0` it becomes a **waitlist** record." |
| Seat limits / almost-full / waitlist auto-promotion | `store.js` `capacity/seatsLeft/seatState/cancel` | "Capacities are deterministic per event; on cancel, the earliest waitlisted user is promoted and notified." |
| My Dashboard (tickets, waitlist, past, saved, badges, points/level, notifications, recommendations) | `DashboardPage.jsx` + `store.js stats/recommend/myNotifs` | "Points = registrations×10 + attended×25 + reviews×5 + saved×2; badges are boolean rules; recommendations weight your categories." |
| QR e-ticket (SVG QR, PNG download, print) | `TicketPage.jsx` + `QrCode.jsx` + `lib/qrcode.js` | "QR payload is `EVENTSPHERE|<ticketId>|<eventId>|<email>`; PNG is drawn on a `<canvas>`." |
| Certificate after check-in | `CertificatePage.jsx` | "Unlocked only when `rec.attended` is true (set by admin check-in)." |
| Calendar (month + agenda, category legend, my-events toggle, .ics export, Google Calendar link) | `CalendarPage.jsx` + `store.js googleCalUrl/icsFor/downloadIcs` | "Month grid is plain date math (`parseDate/toISO/addDays`); .ics is generated as a Blob download." |
| Admin panel (passcode gate, overview charts, event CRUD, registrations table + CSV, check-in) | `AdminPage.jsx` + `store.js admin` | "Charts are inline SVG/CSS (bars, donut); event edits persist as overrides/custom/hidden in localStorage; CSV via `registrationsCsv`." |
| Notifications + 24h/1h reminders | `store.js notify/runReminders` | "Stored per user, shown on dashboard; reminder texts generated at load." |

### New small features (added in React)
| Feature | Where | Viva one-liner |
|---|---|---|
| 🔥 Trending on home (top 3 by seats filled, rank + fill bar) | `Sections.jsx` `Trending` | "`filter(status!=ended) → sort(filled desc) → slice(0,3)` — derived data, no extra storage." |
| Waitlist position ("#2 in line") | `store.js waitlistPosition` + details page + dashboard | "Waitlist is ordered by registration timestamp `ts`; position = index+1." |
| ☆ Interested RSVP (separate from Going/Register and Saved) | `store.js` `interestedIds/toggleInterested` (`eventsphere_interested`) + star button on cards & details | "Three independent per-user lists: registered (records), saved (heart), interested (star) — same localStorage pattern." |
| Recent searches chips on events page | `EventsSection.jsx` + `store.js recentSearches/pushRecentSearch` (`eventsphere_recent_searches`) | "On Enter/blur, query is pushed to a deduped, most-recent-first array capped at 5; chips re-apply the query." |
| WhatsApp share | `EventDetailsPage.jsx` share row | "`https://wa.me/?text=…` share URL with event summary + link." |
| Backup / restore data (JSON export/import) | `DashboardPage.jsx` quick actions + `store.js exportData/importData` | "All `eventsphere_*` keys exported to a downloadable JSON and re-imported with validation — shows exactly what localStorage holds and why a real backend would replace it." |

## 4. React concepts used (name them in the viva)
- **`useState`** — view, filters, forms, menu, theme, countdown, modal targets (`App.jsx`, `Header.jsx`, `EventsSection.jsx`, `Hero.jsx`, `CountdownBanner.jsx`, …)
- **`useEffect`** — data loading via `Promise.all`, theme persistence, scroll-to-top on view change, scroll listener, outside-click/Escape, intervals with cleanup, store `subscribe()`
- **`useRef`** — toast timer (`App.jsx`), search input focus + grid scroll target (`EventsSection.jsx`), menu/toggle nodes for outside-click (`Header.jsx`), hero interval (`Hero.jsx`), captcha handle (`SignUpPage.jsx` via `useImperativeHandle`)
- **`useMemo` / `useCallback`** — filtered+sorted event list (`EventsSection.jsx`), stable callbacks (`App.jsx`)
- **Promises / async-await** — `api.js` (fake API with `delay()`), `auth.js` login/register, consumed in `useEffect` + handlers
- **Arrays + `.map()`** — every list/grid (events, categories, hero slides, badges, notifications, calendar days)
- **Props drilling + lifting state** — `view`/`navigate` live in `App.jsx` and are passed to Header/Footer/every page
- **Conditional rendering** — views, skeletons while loading, empty states, login-gated UI

## 5. Data model (localStorage keys)
| Key | Contents |
|---|---|
| `eventsphere_users` / `eventsphere_session` | accounts (demo only, plain-text passwords — flagged in code) + current session |
| `eventsphere_regs_v2` | registration **records**: `{ id, ticketId, userId, eventId, status: registered|waitlist, attended, team, paid, attendee, ts }` |
| `eventsphere_saved` / `eventsphere_interested` | per-user id lists (heart / star) |
| `eventsphere_reviews` | `{ eventId, userId, name, rating, text, ts }` |
| `eventsphere_notifs` | per-user notifications (registrations, promotions, reminders, check-ins) |
| `eventsphere_event_overrides` / `_custom_events` / `_hidden_events` | admin edits/adds/deletes |
| `eventsphere_messages` / `eventsphere_newsletter` | contact form + newsletter subs |
| `eventsphere_theme` | `dark`/`light` |
| `eventsphere_recent_searches` | last 5 event searches |
| `eventsphere_admin` (sessionStorage) | admin passcode session flag |

## 6. Design system & quality points
- **CSS custom properties** for the whole theme (`styles.css :root` + `html.light-mode`); radii/shadows/motion tokens.
- **Category tones** as CSS vars (see §3) — one place to change a category colour.
- **Responsive**: mobile-first, breakpoints at 899px (hamburger), 640px, 480px; grids use `auto-fit minmax`.
- **Accessibility**: skip link, `aria-label`/`aria-current`/`aria-pressed`/`aria-live` on dynamic regions, focus-visible outlines, keyboard-operable calendar days and modals (Escape closes), `prefers-reduced-motion` respected.
- **Print stylesheet** hides chrome on ticket/certificate (`window.print()`).

## 7. Limitations (say these honestly — profs like it)
- Data is **per-browser** (localStorage) — not shared between devices; that's why backup/restore exists.
- Passwords are plain text **by design for the demo** (commented in `auth.js`).
- "API" calls are Promises with `setTimeout` delays to demonstrate async handling.
- No real payment (demo UPI/card radios), no real email delivery.

## 8. 3-minute demo script
1. Home → point at hero slider, countdown banner, **Trending** (top-3 by seats filled).
2. Events → type a search (watch **recent chips** appear), toggle a toned category pill, change sort.
3. Open an event → Details page: seat meter, countdown, **WhatsApp share**, star **Interested**.
4. Sign in (`student@eventsphere.demo` / `demo123`) → Register (fill modal; team event shows team fields) → toast.
5. Dashboard → QR ticket button → **Ticket page with scannable QR** → **Backup my data (.json)**.
6. Admin (footer → `admin123`) → Check-in tab → paste the ticket code → checked in.
7. Dashboard → past events → **Certificate** unlocked. Calendar → month view → export .ics.
8. Toggle light mode; resize to mobile → hamburger menu.

## 9. Likely viva questions → quick answers
- *"Why no backend?"* → FEE scope: front-end only; localStorage demonstrates state/persistence; `api.js` Promises simulate a server so swapping in fetch later is trivial.
- *"How does registration work?"* → `store.register()` validates login/ended/duplicate, checks `seatsLeft`, creates a record with ticket code, notifies; waitlist auto-promotes on cancel.
- *"How does the QR verify?"* → Payload format `EVENTSPHERE|ES-…|eventId|email`; admin check-in regex-extracts the `ES-` code and marks `attended`.
- *"Why are event dates always valid?"* → relative-date shifting at load (`events.js` / `store.js currentShift()`).
- *"State management?"* → React `useState` at the top (`App.jsx`), local store module with pub/sub (`store.js subscribe/emit`) — no Redux needed at this scale.
- *"How do you handle forms?"* → controlled inputs + `useState`, inline `.has-error` validation, CAPTCHA on signup.
- *"Performance?"* → `useMemo` for filtering/sorting, `loading="lazy"` images, skeleton loaders, single CSS file, Vite code-splitting at build.
