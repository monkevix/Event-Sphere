// EventSphere — events dataset (ES module version of vanilla/js/events.js)
// Each event carries an `image` path — cards render images by mapping over this array.

export const CATEGORIES = ["Technical", "Cultural", "Sports", "Workshops", "Competitions"];

// Per-category colour tone — used as a CSS class suffix (tone-tech …) so category
// UI (tiles, cards, filter pills) matches the pill colour on event cards.
export const CATEGORY_TONES = {
  Technical: "tech",
  Cultural: "cultural",
  Sports: "sports",
  Workshops: "workshop",
  Competitions: "competition",
};

// Per-category hex colours — used by calendar chips/dots, admin charts, etc.
export const CATEGORY_COLORS = {
  Technical: "#2F5CFF",
  Cultural: "#8B5CF6",
  Sports: "#34d399",
  Workshops: "#f59e0b",
  Competitions: "#fb7185",
};

const RAW_EVENTS = [
  {
    id: "codesphere-hackathon",
    title: "CodeSphere Hackathon",
    category: "Technical",
    pill: "pill-tech",
    date: "2026-08-22",
    displayDate: "Aug 22, 2026",
    time: "9:00 AM",
    endTime: "6:00 PM",
    venue: "CS Block, Auditorium",
    price: "Free",
    poster: "poster-blue",
    icon: "code",
    image: "/images/hackathon1.jpeg",
    attendees: 240,
    description:
      "A 12-hour hackathon where teams build, pitch, and ship real products. Mentors from industry, prizes worth ₹1.5L, and hiring interviews for top teams.",
    organizer: "CS Dept. & CodeCircle",
    tags: ["Hackathon", "Team 2–4", "Prizes ₹1.5L"],
  },
  {
    id: "rhythm-nite",
    title: "Rhythm Nite — Battle of Bands",
    category: "Cultural",
    pill: "pill-cultural",
    date: "2026-08-28",
    displayDate: "Aug 28, 2026",
    time: "6:00 PM",
    endTime: "10:30 PM",
    venue: "Open Air Theatre",
    price: "₹99",
    poster: "poster-purple",
    icon: "music",
    image: "/images/concert.jpeg",
    attendees: 520,
    description:
      "The loudest night of the semester. 12 bands, one stage, and a crowd that decides the winner. Co-hosted with the Music Society.",
    organizer: "Music Society",
    tags: ["Live Music", "Audience Vote", "Food Trucks"],
  },
  {
    id: "uiux-sprint",
    title: "UI/UX Design Sprint",
    category: "Workshops",
    pill: "pill-workshop",
    date: "2026-09-03",
    displayDate: "Sep 3, 2026",
    time: "11:00 AM",
    endTime: "4:00 PM",
    venue: "Innovation Lab",
    price: "Free",
    poster: "poster-blue",
    icon: "pen",
    image: "/images/session.jpeg",
    attendees: 80,
    description:
      "Hands-on sprint: from user interview to clickable prototype in 5 hours. Figma + real critique from product designers.",
    organizer: "Design Club",
    tags: ["Figma", "Certificate", "Portfolio Project"],
  },
  {
    id: "debate-cup",
    title: "Inter-College Debate Cup",
    category: "Competitions",
    pill: "pill-competition",
    date: "2026-09-10",
    displayDate: "Sep 10, 2026",
    time: "10:00 AM",
    endTime: "5:00 PM",
    venue: "Seminar Hall 2",
    price: "Free",
    poster: "poster-purple",
    icon: "mic",
    image: "/images/public-speaking.jpeg",
    attendees: 160,
    description:
      "Parliamentary debate across three knockouts. Motion drops 15 minutes before each round. Trophies + cash for best speaker.",
    organizer: "Literary & Debating Society",
    tags: ["Asian Parliamentary", "₹50k Prize", "Open to All"],
  },
  {
    id: "premier-league",
    title: "Campus Premier League",
    category: "Sports",
    pill: "pill-sports",
    date: "2026-09-15",
    displayDate: "Sep 15, 2026",
    time: "7:00 AM",
    endTime: "7:00 PM",
    venue: "Main Sports Ground",
    price: "₹199 / team",
    poster: "poster-blue",
    icon: "trophy",
    image: "/images/sports.jpeg",
    attendees: 320,
    description:
      "Cricket, football, and badminton — three leagues, one trophy. Department vs department for bragging rights.",
    organizer: "Sports Council",
    tags: ["3 Sports", "Department Trophy", "Live Commentary"],
  },
  {
    id: "ai-robotics-expo",
    title: "AI & Robotics Expo",
    category: "Technical",
    pill: "pill-tech",
    date: "2026-09-20",
    displayDate: "Sep 20, 2026",
    time: "10:00 AM",
    endTime: "5:00 PM",
    venue: "Engineering Block Foyer",
    price: "Free",
    poster: "poster-purple",
    icon: "cpu",
    image: "/images/aiexpo.jpg",
    attendees: 400,
    description:
      "Student-built bots, AI demos, and live project pitches evaluated by industry scouts hiring on the spot.",
    organizer: "Robotics Cell + AI Lab",
    tags: ["Live Demos", "Hiring Scouts", "Lab Grant"],
  },
  {
    id: "zenith-fest",
    title: "Annual Cultural Fest — Zenith",
    category: "Cultural",
    pill: "pill-cultural",
    date: "2026-10-02",
    displayDate: "Oct 2, 2026",
    time: "5:00 PM",
    endTime: "11:00 PM",
    venue: "Main Campus Grounds",
    price: "₹299",
    poster: "poster-blue",
    icon: "sparkles",
    image: "/images/bigfest.jpg",
    attendees: 2000,
    description:
      "Two days, four stages, 30+ performances — from classical to EDM. The cultural calendar's grand finale.",
    organizer: "Cultural Committee",
    tags: ["2 Days", "4 Stages", "Headliner Night"],
  },
  {
    id: "startup-pitch",
    title: "Startup Pitch Night",
    category: "Technical",
    pill: "pill-tech",
    date: "2026-09-25",
    displayDate: "Sep 25, 2026",
    time: "4:00 PM",
    endTime: "8:00 PM",
    venue: "Incubation Centre",
    price: "Free",
    poster: "poster-purple",
    icon: "rocket",
    image: "/images/pitchdeck.jpg",
    attendees: 120,
    description:
      "Pitch your idea to real founders and get feedback — or funding. Last year 3 teams got pre-seed.",
    organizer: "E-Cell",
    tags: ["Live Jury", "Pre-seed", "Mentorship"],
  },
  {
    id: "photo-walk",
    title: "Monsoon Photo Walk",
    category: "Cultural",
    pill: "pill-cultural",
    date: "2026-08-30",
    displayDate: "Aug 30, 2026",
    time: "6:30 AM",
    endTime: "10:00 AM",
    venue: "Heritage Trail, North Campus",
    price: "Free",
    poster: "poster-blue",
    icon: "camera",
    image: "/images/clgphotograph.jpeg",
    attendees: 45,
    description:
      "Sunrise walk with the photography club. Theme: monsoon stories. Best shot wins a feature on the campus gallery.",
    organizer: "Photography Club",
    tags: ["Sunrise", "Gallery Feature", "All Levels"],
  },
  {
    id: "codegolf",
    title: "CodeGolf — 100 Lines Challenge",
    category: "Competitions",
    pill: "pill-competition",
    date: "2026-09-08",
    displayDate: "Sep 8, 2026",
    time: "7:00 PM",
    endTime: "9:00 PM",
    venue: "Online (EventSphere)",
    price: "Free",
    poster: "poster-purple",
    icon: "terminal",
    image: "/images/latenight-hackathon.jpeg",
    attendees: 310,
    description:
      "Solve 5 puzzles in under 100 lines total. Shortest correct solution wins. Late-night, online, relentless.",
    organizer: "Coding Club",
    tags: ["Online", "Live Leaderboard", "∞ Slots"],
  },
  {
    id: "wellness-workshop",
    title: "Mind & Motion Wellness Workshop",
    category: "Workshops",
    pill: "pill-workshop",
    date: "2026-09-12",
    displayDate: "Sep 12, 2026",
    time: "8:00 AM",
    endTime: "10:00 AM",
    venue: "Yoga Lawn",
    price: "Free",
    poster: "poster-blue",
    icon: "heart",
    image: "/images/yogamat.jpg",
    attendees: 90,
    description:
      "Yoga, breathwork, and study-focus techniques from certified trainers. Mats provided, minds refreshed.",
    organizer: "Wellness Centre",
    tags: ["Mats Provided", "Beginner Friendly"],
  },
  {
    id: "esports-showdown",
    title: "Esports Showdown — Valorant & BGMI",
    category: "Sports",
    pill: "pill-sports",
    date: "2026-09-18",
    displayDate: "Sep 18, 2026",
    time: "2:00 PM",
    endTime: "9:00 PM",
    venue: "E-Sports Arena",
    price: "₹149 / team",
    poster: "poster-purple",
    icon: "gamepad",
    image: "/images/esports.jpg",
    attendees: 260,
    description:
      "Campus esports bracket. 32 teams, double elimination, casted finals on the big screen.",
    organizer: "Gaming Society",
    tags: ["32 Teams", "Double Elim", "Casted Finals"],
  },
];

// ----- small helpers used across components -----
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function parseDate(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function startAt(ev) {
  const d = parseDate(ev.date);
  const m = String(ev.time || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (m) {
    let h = Number(m[1]) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    d.setHours(h, Number(m[2]), 0, 0);
  }
  return d;
}

export function eventStatus(ev, now = Date.now()) {
  const s = startAt(ev).getTime();
  return now < s ? "upcoming" : "ended"; // simplified: no live window needed for the demo
}

export function fmtCountdown(ms) {
  if (ms <= 0) return { d: 0, h: 0, m: 0, s: 0 };
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

/* ---------- relative dates ----------
   The dataset ships with fixed 2026 dates; shift them at load so the demo
   always has some past events (reviews/past filter) and some upcoming ones
   (countdown banner, "upcoming" filter) — same trick as vanilla RELATIVE_DATES. */
const EVENTS = RAW_EVENTS.map((e) => ({ ...e, tags: (e.tags || []).slice() }));
const pad2 = (n) => String(n).padStart(2, "0");
function toISO(d) {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}
function addDays(iso, n) {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
function dayDiff(aIso, bIso) {
  return Math.round((parseDate(bIso) - parseDate(aIso)) / 86400000);
}
function fmtDisplayDate(iso) {
  const d = parseDate(iso);
  return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
}
(function shiftDates() {
  if (!EVENTS.length) return;
  const sorted = EVENTS.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const anchor = sorted[Math.min(3, sorted.length - 1)]; // 4th-earliest event lands tomorrow
  const shift = dayDiff(anchor.date, addDays(toISO(new Date()), 1));
  if (!shift) return;
  EVENTS.forEach((e) => {
    e.date = addDays(e.date, shift);
    e.displayDate = fmtDisplayDate(e.date);
  });
})();

export { MONTHS, EVENTS, RAW_EVENTS };
