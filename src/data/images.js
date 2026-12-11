// IMAGES THROUGH AN ARRAY — every image in the app is rendered by mapping
// over an array of { src, alt, caption } objects instead of hardcoding <img> tags.

// Hero slider slides (auto-rotating, driven by useState + useEffect in Hero.jsx)
export const HERO_SLIDES = [
  { src: "/images/hackathon1.jpeg", alt: "CodeSphere Hackathon on campus", caption: "Hackathons & tech fests" },
  { src: "/images/concert.jpeg", alt: "Rhythm Nite battle of bands", caption: "Cultural nights that slap" },
  { src: "/images/bigfest.jpg", alt: "Zenith annual cultural fest", caption: "The annual mega fest" },
  { src: "/images/sports.jpeg", alt: "Campus Premier League sports ground", caption: "Sports leagues & showdowns" },
  { src: "/images/aiexpo.jpg", alt: "AI and Robotics expo demos", caption: "AI demos & expos" },
];
