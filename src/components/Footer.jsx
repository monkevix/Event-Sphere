import Icon from "./Icon.jsx";

export default function Footer({ onNavigate }) {
  const go = (e, view, hash) => {
    e.preventDefault();
    onNavigate(view, hash);
  };

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a href="#" className="logo" onClick={(e) => go(e, "home")}>
            <span className="logo-mark" aria-hidden="true">
              <svg viewBox="0 0 40 40" width="28" height="28">
                <circle cx="20" cy="20" r="7" fill="url(#footerLogoGradient)" />
                <ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="url(#footerLogoGradient)" strokeWidth="2" />
                <defs>
                  <linearGradient id="footerLogoGradient" x1="0" y1="0" x2="40" y2="40">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="logo-text">Event<span>Sphere</span></span>
          </a>
          <p className="footer-tagline">The campus event management portal built for students, by students.</p>
          <div className="social-icons">
            <a href="#" aria-label="EventSphere on Instagram" onClick={(e) => e.preventDefault()}><Icon name="instagram" /></a>
            <a href="#" aria-label="EventSphere on LinkedIn" onClick={(e) => e.preventDefault()}><Icon name="linkedin" /></a>
            <a href="#" aria-label="EventSphere on Twitter/X" onClick={(e) => e.preventDefault()}><Icon name="twitter" /></a>
            <a href="#" aria-label="EventSphere on YouTube" onClick={(e) => e.preventDefault()}><Icon name="youtube" /></a>
          </div>
        </div>

        <nav className="footer-col" aria-label="Quick links">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="#" onClick={(e) => go(e, "home")}>Home</a></li>
            <li><a href="#" onClick={(e) => go(e, "events")}>Events</a></li>
            <li><a href="#" onClick={(e) => go(e, "calendar")}>Calendar</a></li>
            <li><a href="#" onClick={(e) => go(e, "dashboard")}>My Dashboard</a></li>
            <li><a href="#" onClick={(e) => go(e, "categories")}>Categories</a></li>
            <li><a href="#" onClick={(e) => go(e, "about")}>About Us</a></li>
            <li><a href="#" onClick={(e) => go(e, "contact")}>Contact Us</a></li>
            <li><a href="#" onClick={(e) => go(e, "admin")}>Admin</a></li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="About">
          <h3>About</h3>
          <ul>
            <li><a href="#" onClick={(e) => go(e, "about")}>Our Mission</a></li>
            <li><a href="#" onClick={(e) => go(e, "home", "#how-it-works")}>How It Works</a></li>
            <li><a href="#" onClick={(e) => go(e, "signup")}>Join EventSphere</a></li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Legal">
          <h3>Legal</h3>
          <ul>
            <li><a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()}>Terms &amp; Conditions</a></li>
            <li><a href="#" onClick={(e) => go(e, "home", "#faq")}>Support</a></li>
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 EventSphere. All rights reserved. Built for academic project purposes.</p>
      </div>
    </footer>
  );
}
