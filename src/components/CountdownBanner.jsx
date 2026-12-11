import { useEffect, useState } from "react";
import { eventStatus, fmtCountdown, startAt } from "../data/events.js";

export default function CountdownBanner({ events, onOpenEvent }) {
  // useState — remaining time for the next event
  const [left, setLeft] = useState(null);

  const next = events
    .filter((e) => eventStatus(e) === "upcoming")
    .sort((a, b) => startAt(a) - startAt(b))[0];

  // useEffect — tick every second to update the countdown
  useEffect(() => {
    if (!next) return;
    const tick = () => setLeft(startAt(next).getTime() - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [next?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!next || left === null || left <= 0) return null;
  const { d, h, m, s } = fmtCountdown(left);
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="es-nextbanner" aria-label="Next event countdown">
      <div className="container">
        <div className="es-nextbanner-inner">
          <div>
            <p className="es-muted">Next up on campus</p>
            <h3>{next.title}</h3>
            <p className="es-muted">{next.displayDate} · {next.time} · {next.venue}</p>
          </div>
          <div className="es-cd-big" aria-label="Time remaining">
            <span className="cd-cell"><b>{d}</b><i>days</i></span>
            <span className="cd-cell"><b>{pad(h)}</b><i>hrs</i></span>
            <span className="cd-cell"><b>{pad(m)}</b><i>min</i></span>
            <span className="cd-cell"><b>{pad(s)}</b><i>sec</i></span>
          </div>
          <button className="btn btn-primary" onClick={() => onOpenEvent(next.id)}>View event</button>
        </div>
      </div>
    </section>
  );
}
