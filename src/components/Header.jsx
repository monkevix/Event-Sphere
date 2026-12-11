import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";

const LINKS = [
  { id: "home", label: "Home", view: "home" },
  { id: "events", label: "Events", view: "events" },
  { id: "calendar", label: "Calendar", view: "calendar" },
  { id: "categories", label: "Categories", view: "categories" },
  { id: "about", label: "About Us", view: "about" },
  { id: "contact", label: "Contact Us", view: "contact" },
];

export default function Header({ view, onNavigate, theme, onToggleTheme, user, onLogout }) {
  // useState — mobile menu open/closed
  const [menuOpen, setMenuOpen] = useState(false);
  // useState — header gets a "scrolled" style after 10px
  const [scrolled, setScrolled] = useState(false);
  // useRef — DOM node of the menu, used for outside-click detection
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  // useEffect — scroll listener (adds/removes .scrolled) + Escape closes menu
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onKey = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onClickOutside = (e) => {
      if (!menuOpen) return;
      if (menuRef.current?.contains(e.target) || toggleRef.current?.contains(e.target)) return;
      setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClickOutside);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClickOutside);
    };
  }, [menuOpen]);

  const go = (link) => {
    setMenuOpen(false);
    onNavigate(link.view, link.hash);
  };

  const initials = user
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "";

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`} id="site-header">
      <nav className="navbar" aria-label="Primary navigation">
        <a href="#" className="logo" onClick={(e) => { e.preventDefault(); go({ id: "home", view: "home" }); }}>
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="32" height="32">
              <circle cx="20" cy="20" r="7" fill="url(#logoGradient)" />
              <ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="url(#logoGradient)" strokeWidth="2" />
              <defs>
                <linearGradient id="logoGradient" x1="0" y1="0" x2="40" y2="40">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span className="logo-text">Event<span>Sphere</span></span>
        </a>

        <button
          ref={toggleRef}
          className={`nav-toggle ${menuOpen ? "open" : ""}`}
          id="navToggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primaryMenu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="nav-toggle-bar"></span>
          <span className="nav-toggle-bar"></span>
          <span className="nav-toggle-bar"></span>
        </button>

        <div ref={menuRef} className={`nav-menu ${menuOpen ? "open" : ""}`} id="primaryMenu">
          <ul className="nav-links">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href="#"
                  className={`nav-link ${view === l.view ? "active" : ""}`}
                  aria-current={view === l.view ? "page" : undefined}
                  onClick={(e) => { e.preventDefault(); go(l); }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={onToggleTheme}
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? "Dark mode" : "Light mode"}
            </button>
            {user ? (
              <>
                <button
                  type="button"
                  className="nav-user-chip"
                  title={user.email + " — open my dashboard"}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}
                  onClick={() => { setMenuOpen(false); onNavigate("dashboard"); }}
                >
                  <span className="avatar" style={{ width: 32, height: 32, fontSize: "0.75rem" }}>{initials}</span>
                  <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text)" }}>{user.name}</span>
                </button>
                <button className="btn btn-ghost" type="button" onClick={onLogout}>Logout</button>
              </>
            ) : (
              <>
                <button className="btn btn-ghost" type="button" onClick={() => { setMenuOpen(false); onNavigate("signin"); }}>Sign In</button>
                <button className="btn btn-primary btn-small" type="button" onClick={() => { setMenuOpen(false); onNavigate("signup"); }}>Sign Up</button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
