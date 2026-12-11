import { useEffect, useRef, useState } from "react";
import { HERO_SLIDES } from "../data/images.js";

export default function Hero({ onNavigate }) {
  // useState — which slide of the images array is visible
  const [slide, setSlide] = useState(0);
  // useRef — holds the auto-advance interval id so we can reset it on manual nav
  const timerRef = useRef(null);

  // useEffect — auto-rotate the slides every 4s; cleanup clears the interval
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timerRef.current);
  }, []);

  const goTo = (i) => {
    setSlide(i);
    clearInterval(timerRef.current); // restart the timer from scratch
    timerRef.current = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 4000);
  };

  const current = HERO_SLIDES[slide];

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-orb hero-orb--1"></div>
        <div className="hero-orb hero-orb--2"></div>
        <div className="hero-orb hero-orb--3"></div>
        <div className="hero-grid"></div>
      </div>

      <div className="container hero-inner">
        <div className="hero-content">
          <p className="eyebrow">Campus Events, Simplified</p>
          <h1 id="hero-heading">Discover and join events your college will remember.</h1>
          <p className="hero-subtext">
            EventSphere brings every tech fest, cultural night, workshop and competition from
            Chitkara University into one clean, organized place — so you never miss what matters.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-large" onClick={() => onNavigate("events")}>Browse Events</button>
            <button className="btn btn-secondary btn-large" onClick={() => onNavigate("home", "#why-choose")}>Learn More</button>
          </div>
          <ul className="hero-trust" aria-label="Platform highlights">
            <li>120+ Events Hosted</li>
            <li>15k+ Students</li>
            <li>40+ Clubs</li>
          </ul>
        </div>

        {/* Hero visual — IMAGES rendered by mapping over the HERO_SLIDES array */}
        <div className="hero-visual hero-slider" aria-hidden="true">
          {HERO_SLIDES.map((s, i) => (
            <img
              key={s.src}
              src={s.src}
              alt={s.alt}
              className={`hero-slide ${i === slide ? "active" : ""}`}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
          <span className="hero-slide-caption">{current.caption}</span>
          <div className="hero-dots" role="tablist" aria-label="Hero slides">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                role="tab"
                aria-selected={i === slide}
                aria-label={`Slide ${i + 1}: ${s.caption}`}
                className={`hero-dot ${i === slide ? "active" : ""}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
