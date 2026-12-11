import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import EventCard from "./EventCard.jsx";
import { CATEGORIES, CATEGORY_TONES, eventStatus, startAt } from "../data/events.js";
import { recentSearches, pushRecentSearch, clearRecentSearches } from "../services/store.js";

const SORTS = [
  { value: "date-asc", label: "Date — Soonest first" },
  { value: "date-desc", label: "Date — Latest first" },
  { value: "name-asc", label: "Name — A → Z" },
  { value: "attendees-desc", label: "Popularity" },
];

export default function EventsSection({ events, loading, initialFilter = "all", onToast, onNeedLogin, onOpenEvent, onRegister, onCancel, scrollToId }) {
  // useState — all toolbar controls
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialFilter);
  const [sortBy, setSortBy] = useState("date-asc");
  const [whenBy, setWhenBy] = useState("all");
  const [priceBy, setPriceBy] = useState("all");
  const [recent, setRecent] = useState(() => recentSearches());

  // useRef — the search input element (focus it after clearing, scroll into view)
  const searchRef = useRef(null);
  // useRef — the grid container, used to scroll to a specific event card
  const gridRef = useRef(null);

  // sync the category when App navigates with a hash/filter (e.g. from Categories)
  useEffect(() => {
    if (initialFilter && initialFilter !== "all") setCategory(initialFilter);
  }, [initialFilter]);

  // useEffect — when a specific event id is requested, scroll the card into view
  useEffect(() => {
    if (!scrollToId || !gridRef.current) return;
    const el = gridRef.current.querySelector(`#${CSS.escape(scrollToId)}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [scrollToId, events]);

  // Derived list — pure computation from state (useMemo)
  const filtered = useMemo(() => {
    let list = [...events];
    if (category !== "all") list = list.filter((e) => e.category === category);
    if (whenBy === "upcoming") list = list.filter((e) => eventStatus(e) === "upcoming");
    if (whenBy === "past") list = list.filter((e) => eventStatus(e) === "ended");
    if (priceBy === "free") list = list.filter((e) => e.price === "Free");
    if (priceBy === "paid") list = list.filter((e) => e.price !== "Free");
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organizer.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.tags.join(" ").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      if (sortBy === "date-asc") return startAt(a) - startAt(b);
      if (sortBy === "date-desc") return startAt(b) - startAt(a);
      if (sortBy === "name-asc") return a.title.localeCompare(b.title);
      return b.attendees - a.attendees;
    });
    return list;
  }, [events, category, whenBy, priceBy, query, sortBy]);

  const hasFilters = category !== "all" || query !== "" || sortBy !== "date-asc" || whenBy !== "all" || priceBy !== "all";

  const reset = () => {
    setCategory("all"); setQuery(""); setSortBy("date-asc"); setWhenBy("all"); setPriceBy("all");
    searchRef.current?.focus(); // useRef — put focus back in the search box
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Discover What's Happening</p>
          <h1>All Events</h1>
          <p className="page-hero-sub">Filter by category, search by name, and register in one click. Every event on campus — right here.</p>
        </div>
      </section>

      <section className="events-toolbar-section">
        <div className="container">
          <div className="events-toolbar">
            <div className="search-wrap">
              <Icon name="search" className="search-icon" />
              <input
                ref={searchRef}
                type="search"
                id="searchInput"
                placeholder="Search events, venues, keywords…"
                aria-label="Search events"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value.trimStart())}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim().length >= 2) {
                    pushRecentSearch(query.trim());
                    setRecent(recentSearches());
                  }
                }}
                onBlur={() => {
                  if (query.trim().length >= 2) {
                    pushRecentSearch(query.trim());
                    setRecent(recentSearches());
                  }
                }}
              />
              {query && (
                <button className="btn btn-ghost btn-small" type="button" aria-label="Clear search" onClick={() => { setQuery(""); searchRef.current?.focus(); }}>✕</button>
              )}
            </div>
            <div className="toolbar-actions">
              <select aria-label="Filter by time" value={whenBy} onChange={(e) => setWhenBy(e.target.value)}>
                <option value="all">Any time</option>
                <option value="upcoming">Upcoming</option>
                <option value="past">Past events</option>
              </select>
              <select aria-label="Filter by price" value={priceBy} onChange={(e) => setPriceBy(e.target.value)}>
                <option value="all">Free &amp; paid</option>
                <option value="free">Free only</option>
                <option value="paid">Paid only</option>
              </select>
              <select aria-label="Sort events" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {!query && recent.length > 0 && (
            <div className="filter-pills" style={{ paddingBottom: 10, alignItems: "center" }}>
              <span className="es-muted" style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)" }}>Recent:</span>
              {recent.map((r) => (
                <button key={r} type="button" className="filter-pill" onClick={() => { setQuery(r); searchRef.current?.focus(); }}>
                  {r}
                </button>
              ))}
              <button type="button" className="btn btn-ghost btn-small" onClick={() => { clearRecentSearches(); setRecent([]); }}>Clear</button>
            </div>
          )}

          <div className="filter-pills" role="group" aria-label="Filter by category">
            <button className={`filter-pill ${category === "all" ? "active" : ""}`} type="button" onClick={() => setCategory("all")}>
              All <span className="pill-count">· {events.length}</span>
            </button>
            {CATEGORIES.map((c) => (
              <button key={c} className={`filter-pill tone-${CATEGORY_TONES[c]} ${category === c ? "active" : ""}`} type="button" onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="results-meta">
            <p aria-live="polite">
              {loading
                ? "Loading events…"
                : `${filtered.length} event${filtered.length !== 1 ? "s" : ""} found${category !== "all" ? ` in ${category}` : ""}${query ? ` for “${query}”` : ""}`}
            </p>
            {hasFilters && <button type="button" className="btn btn-ghost btn-small" onClick={reset}>Clear filters ✕</button>}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          {loading ? (
            // skeleton cards while the promise resolves
            <div className="card-grid card-grid-3" aria-busy="true" aria-label="Loading events">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="event-card skeleton-card" key={i}>
                  <div className="event-poster skeleton-block" />
                  <div className="event-card-body">
                    <div className="skeleton-block skeleton-line w40" />
                    <div className="skeleton-block skeleton-line w80" />
                    <div className="skeleton-block skeleton-line w60" />
                    <div className="skeleton-block skeleton-btn" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <Icon name="search" size="2rem" />
              <h3>No events found</h3>
              <p>Try a different search or category filter.</p>
              <button className="btn btn-secondary" type="button" onClick={reset}>Reset filters</button>
            </div>
          ) : (
            <div ref={gridRef} className="card-grid card-grid-3" aria-live="polite">
              {filtered.map((ev) => <EventCard key={ev.id} ev={ev} onToast={onToast} onNeedLogin={onNeedLogin} onOpenEvent={onOpenEvent} onRegister={onRegister} onCancel={onCancel} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
