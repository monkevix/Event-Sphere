import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import CountdownBanner from "./components/CountdownBanner.jsx";
import EventsSection from "./components/EventsSection.jsx";
import EventCard from "./components/EventCard.jsx";
import { Categories, WhyChoose, Stats, HowItWorks, Faq, Trending } from "./components/Sections.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import AboutPage from "./components/AboutPage.jsx";
import ContactPage from "./components/ContactPage.jsx";
import SignInPage from "./components/SignInPage.jsx";
import SignUpPage from "./components/SignUpPage.jsx";
import EventDetailsPage from "./components/EventDetailsPage.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import TicketPage from "./components/TicketPage.jsx";
import CertificatePage from "./components/CertificatePage.jsx";
import CalendarPage from "./components/CalendarPage.jsx";
import AdminPage from "./components/AdminPage.jsx";
import RegistrationModal from "./components/RegistrationModal.jsx";
import Modal from "./components/Modal.jsx";
import Newsletter from "./components/Newsletter.jsx";
import Toast from "./components/Toast.jsx";
import { fetchHomeData } from "./services/api.js"; // PROMISE-based "API"
import { getCurrentUser, logoutUser } from "./services/auth.js";
import { subscribe, getEvents, cancel as cancelReg, myRecord } from "./services/store.js";

const VIEWS = ["home", "events", "categories", "about", "contact", "signin", "signup", "calendar", "dashboard", "event", "ticket", "certificate", "admin"];

export default function App() {
  // ----- useState: app-level state -----
  const [view, setView] = useState("home");            // lightweight router (see VIEWS)
  const [events, setEvents] = useState([]);             // filled by a Promise
  const [stats, setStats] = useState([]);               // filled by a Promise
  const [loading, setLoading] = useState(true);         // true while promises resolve
  const [toast, setToast] = useState(null);             // { message, tone }
  const [theme, setTheme] = useState(() => {           // lazy init from localStorage
    try { return localStorage.getItem("eventsphere_theme") === "light" ? "light" : "dark"; }
    catch { return "dark"; }
  });
  const [categoryFilter, setCategoryFilter] = useState("all"); // deep-link from category tiles
  const [scrollToId, setScrollToId] = useState(null);           // deep-link to an event card
  const [user, setUser] = useState(() => getCurrentUser());     // auth session (localStorage demo)
  const [eventId, setEventId] = useState(null);         // event details view param
  const [ticketId, setTicketId] = useState(null);       // ticket / certificate view param
  const [regEvent, setRegEvent] = useState(null);         // registration modal target event
  const [cancelEv, setCancelEv] = useState(null);       // cancel-confirm modal target event

  // ----- useRef: toast auto-hide timer -----
  const toastTimer = useRef(null);

  const showToast = useCallback((message, tone = "success") => {
    setToast({ message, tone });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // ----- useEffect: load events + stats via Promise.all on mount -----
  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchHomeData() // returns Promise.all([fetchEvents(), fetchStats()])
      .then(([evs, sts]) => {
        if (!alive) return;
        setEvents(evs);
        setStats(sts);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setLoading(false);
        showToast("Could not load events. Please retry.", "error");
      });
    return () => { alive = false; };
  }, [showToast]);

  // ----- useEffect: keep events in sync with the store (admin edits etc.) -----
  useEffect(() => {
    return subscribe(() => setEvents(getEvents().slice().sort((a, b) => a.date.localeCompare(b.date))));
  }, []);

  // ----- useEffect: deep links in the URL hash (#event/<id>, #ticket/<code>, #cert/<code>) -----
  useEffect(() => {
    const m = location.hash.match(/^#(event|ticket|cert)\/(.+)$/);
    if (!m) return;
    const [, kind, id] = m;
    if (kind === "event") { setEventId(id); setView("event"); }
    else if (kind === "ticket") { setTicketId(id); setView("ticket"); }
    else { setTicketId(id); setView("certificate"); }
  }, []);

  // ----- useEffect: persist + apply theme -----
  useEffect(() => {
    document.documentElement.classList.toggle("light-mode", theme === "light");
    try { localStorage.setItem("eventsphere_theme", theme); } catch { /* ignore */ }
  }, [theme]);

  // ----- useEffect: scroll to top whenever the view changes -----
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const navigate = useCallback((nextView, hash) => {
    const v = VIEWS.includes(nextView) ? nextView : "home";
    setView(v);
    setScrollToId(null);
    if (hash?.startsWith("#") && hash.length > 1) {
      const id = hash.slice(1);
      // an event id deep-link scrolls to the card on the events view
      const isEvent = events.some((e) => e.id === id);
      if (isEvent) {
        setView("events");
        setScrollToId(id);
        return;
      }
      // plain section hash on home — scroll after render
      if (v === "home") {
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
      }
    }
  }, [events]);

  const openEvent = useCallback((id) => { setEventId(id); setView("event"); }, []);
  const openTicket = useCallback((code) => { setTicketId(code); setView("ticket"); }, []);
  const openCert = useCallback((code) => { setTicketId(code); setView("certificate"); }, []);

  const pickCategory = useCallback((cat) => {
    setCategoryFilter(cat);
    setView("events");
  }, []);

  // Registration requires a (demo) account — same rule as the vanilla version
  const needLogin = useCallback(() => {
    showToast("Please sign in to register for events.", "error");
    setView("signin");
  }, [showToast]);

  const handleLogin = useCallback((u) => setUser(u), []);
  const handleLogout = useCallback(() => {
    logoutUser();
    setUser(null);
    showToast("You’ve been logged out.");
    setView("home");
  }, [showToast]);

  const onRegister = useCallback((ev) => setRegEvent(ev), []);
  const onCancel = useCallback((ev) => setCancelEv(ev), []);

  // Featured = first 4 upcoming by date; Upcoming = next 3 after those
  const upcoming = events
    .filter((e) => new Date(e.date + "T12:00:00") > new Date())
    .sort((a, b) => a.date.localeCompare(b.date));
  const featured = (upcoming.length ? upcoming : events.slice().sort((a, b) => a.date.localeCompare(b.date))).slice(0, 4);
  const rest = events.filter((e) => !featured.includes(e)).slice(0, 3);

  const cardProps = { onToast: showToast, onNeedLogin: needLogin, onOpenEvent, onRegister, onCancel };

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header
        view={view}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        user={user}
        onLogout={handleLogout}
      />

      <main id="main-content">
        {view === "home" && (
          <>
            <Hero onNavigate={navigate} onOpenEvent={openEvent} />
            <CountdownBanner events={events} onOpenEvent={openEvent} />

            {/* Featured events — cards map over the events array, images included */}
            <section className="section" aria-labelledby="featured-heading">
              <div className="container">
                <div className="section-heading">
                  <p className="eyebrow">Don't Miss Out</p>
                  <h2 id="featured-heading">Featured Events</h2>
                  <p className="section-subtext">The most anticipated events happening on campus right now.</p>
                </div>
                {loading ? (
                  <div className="card-grid card-grid-4" aria-busy="true">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div className="event-card skeleton-card" key={i}>
                        <div className="event-poster skeleton-block" />
                        <div className="event-card-body">
                          <div className="skeleton-block skeleton-line w40" />
                          <div className="skeleton-block skeleton-line w80" />
                          <div className="skeleton-block skeleton-btn" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card-grid card-grid-4">
                    {featured.map((ev) => <EventCard key={ev.id} ev={ev} {...cardProps} />)}
                  </div>
                )}
              </div>
            </section>

            {/* Upcoming strip */}
            <section className="section section-alt" aria-labelledby="upcoming-heading">
              <div className="container">
                <div className="section-heading">
                  <p className="eyebrow">Mark Your Calendar</p>
                  <h2 id="upcoming-heading">Upcoming Events</h2>
                  <p className="section-subtext">Freshly announced events opening for registration soon.</p>
                </div>
                <div className="card-grid card-grid-3">
                  {rest.map((ev) => <EventCard key={ev.id} ev={ev} {...cardProps} />)}
                </div>
                <div className="section-cta">
                  <button className="btn btn-secondary" onClick={() => navigate("events")}>View All Events</button>
                </div>
              </div>
            </section>

            <Trending events={events} onOpenEvent={openEvent} />
            <Categories onPickCategory={pickCategory} />
            <WhyChoose />
            <Stats stats={stats.length ? stats : [
              { number: "120+", label: "Events Hosted" },
              { number: "15,000+", label: "Active Students" },
              { number: "40+", label: "Departments & Clubs" },
              { number: "300+", label: "Awards Given" },
            ]} />
            <HowItWorks />
            <Faq />
            <Newsletter onToast={showToast} />
          </>
        )}

        {view === "events" && (
          <EventsSection
            events={events}
            loading={loading}
            initialFilter={categoryFilter}
            scrollToId={scrollToId}
            onToast={showToast}
            onNeedLogin={needLogin}
            onOpenEvent={openEvent}
            onRegister={onRegister}
            onCancel={onCancel}
          />
        )}

        {view === "categories" && (
          <CategoriesPage events={events} onPickCategory={pickCategory} onNavigate={navigate} />
        )}

        {view === "about" && <AboutPage onNavigate={navigate} />}

        {view === "contact" && <ContactPage onToast={showToast} onNavigate={navigate} />}

        {view === "signin" && (
          <SignInPage onToast={showToast} onLogin={handleLogin} onNavigate={navigate} />
        )}

        {view === "signup" && (
          <SignUpPage onToast={showToast} onLogin={handleLogin} onNavigate={navigate} />
        )}

        {view === "calendar" && <CalendarPage onOpenEvent={openEvent} />}

        {view === "dashboard" && (
          <DashboardPage
            user={user}
            onToast={showToast}
            onOpenEvent={openEvent}
            onOpenTicket={openTicket}
            onOpenCert={openCert}
            onCancel={onCancel}
            onNavigate={navigate}
          />
        )}

        {view === "event" && (
          <EventDetailsPage
            eventId={eventId}
            user={user}
            onToast={showToast}
            onOpenEvent={openEvent}
            onOpenTicket={openTicket}
            onOpenCert={openCert}
            onRegister={onRegister}
            onCancel={onCancel}
            onNeedLogin={needLogin}
            onNavigate={navigate}
          />
        )}

        {view === "ticket" && (
          <TicketPage ticketId={ticketId} onOpenEvent={openEvent} onOpenCert={openCert} onNavigate={navigate} />
        )}

        {view === "certificate" && (
          <CertificatePage ticketId={ticketId} onOpenTicket={openTicket} onNavigate={navigate} />
        )}

        {view === "admin" && <AdminPage onToast={showToast} onOpenEvent={openEvent} />}
      </main>

      <Footer onNavigate={navigate} />
      <Toast toast={toast} />

      {regEvent && (
        <RegistrationModal
          ev={regEvent}
          user={user}
          onClose={() => setRegEvent(null)}
          onToast={showToast}
        />
      )}
      {cancelEv && (
        <Modal onClose={() => setCancelEv(null)}>
          <button className="es-modal-x" data-close aria-label="Close" onClick={() => setCancelEv(null)}>✕</button>
          <h3>Cancel your {myRecord(cancelEv.id)?.status === "waitlist" ? "waitlist spot" : "registration"}?</h3>
          <p className="es-modal-sub">{cancelEv.title} · {cancelEv.displayDate}</p>
          <div className="es-modal-actions">
            <button className="btn btn-ghost" data-close type="button" onClick={() => setCancelEv(null)}>Keep it</button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                cancelReg(cancelEv.id);
                setCancelEv(null);
                showToast("Registration cancelled.");
              }}
            >
              Yes, cancel
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
