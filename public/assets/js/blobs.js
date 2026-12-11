/*
 * Sorty's blob mascots, for the website.
 * Same shapes, colors and face as the app (src/lib/mascots.ts and
 * src/components/Blob.tsx), rebuilt without React.
 */

export const MASCOTS = {
  bloom: { from: "#FF8AD8", to: "#B56CFF", glow: "#FFD1F1", lobes: 5, depth: 0.16, squircle: 0, rotate: -18, aspect: 1.02, eyes: "pill" },
  ember: { from: "#FF6A6A", to: "#FFB547", glow: "#FFE08A", lobes: 4, depth: 0.05, squircle: 0.65, rotate: 45, aspect: 1, eyes: "dot" },
  sprout: { from: "#4FE08A", to: "#E3F25A", glow: "#9BF0FF", lobes: 0, depth: 0, squircle: 0, rotate: 0, aspect: 1, eyes: "pill" },
  wave: { from: "#4FA8FF", to: "#5EF2F2", glow: "#C6B5FF", lobes: 3, depth: 0.09, squircle: 0.25, rotate: 10, aspect: 1.08, eyes: "pill" },
  echo: { from: "#8B7BFF", to: "#FF8BC8", glow: "#9CE7FF", lobes: 7, depth: 0.08, squircle: 0, rotate: 0, aspect: 1, eyes: "dot" },
  pebble: { from: "#FFB24A", to: "#FF6E4A", glow: "#FFE6A3", lobes: 2, depth: 0.06, squircle: 0.2, rotate: 0, aspect: 1.16, eyes: "pill" },
  mint: { from: "#2EE6A8", to: "#3C9BFF", glow: "#D7FF7A", lobes: 4, depth: 0, squircle: 0.8, rotate: 0, aspect: 1, eyes: "dot" },
  pixel: { from: "#6B5CFF", to: "#3CD3FF", glow: "#FF9BE6", lobes: 6, depth: 0.12, squircle: 0, rotate: 15, aspect: 1, eyes: "pill" },
  cloud: { from: "#C7CCD8", to: "#EEF0F5", glow: "#D9C9FF", lobes: 4, depth: 0.14, squircle: 0, rotate: 0, aspect: 1.12, eyes: "dot" },
  nest: { from: "#FFD25E", to: "#FF9A5C", glow: "#FFF0B0", lobes: 2, depth: 0.03, squircle: 0.7, rotate: 0, aspect: 1.2, eyes: "pill" },
};

/** The default categories and their mascots, as in the app. */
export const CATEGORIES = [
  { id: "images", name: "Images", mascot: "bloom" },
  { id: "pdfs", name: "PDFs", mascot: "ember" },
  { id: "documents", name: "Documents", mascot: "sprout" },
  { id: "videos", name: "Videos", mascot: "wave" },
  { id: "audio", name: "Audio", mascot: "echo" },
  { id: "archives", name: "Archives", mascot: "pebble" },
  { id: "installers", name: "Installers", mascot: "mint" },
  { id: "code", name: "Code", mascot: "pixel" },
  { id: "other", name: "Other", mascot: "cloud" },
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Smooth closed SVG path for a mascot shape (Catmull-Rom → Bézier). */
function blobPath(look, cx, cy, r) {
  const n = 72;
  const pts = [];
  const rot = (look.rotate * Math.PI) / 180;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const p = 2 + look.squircle * 4;
    const c = Math.abs(Math.cos(t)) ** p;
    const s = Math.abs(Math.sin(t)) ** p;
    const sq = (c + s) ** (-1 / p);
    const base = 1 + (sq - 1) * Math.min(1, look.squircle * 1.2);
    const lobe = look.lobes > 0 ? look.depth * Math.cos(look.lobes * (t + rot)) : 0;
    const rr = r * (base + lobe) * (1 - look.depth * 0.5);
    pts.push([cx + Math.cos(t) * rr * look.aspect, cy + Math.sin(t) * rr]);
  }
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + " Z";
}

// One shared pointer listener for every blob on the page.
const watchers = new Set();
let px = window.innerWidth / 2;
let py = window.innerHeight / 3;
let frame = 0;
window.addEventListener(
  "pointermove",
  (e) => {
    px = e.clientX;
    py = e.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      watchers.forEach((fn) => fn());
    });
  },
  { passive: true },
);

let uidCounter = 0;

/**
 * Creates a blob element. Returns { el, setMood, pulse, windUp }.
 * mood: "idle" | "happy" | "wow"
 */
export function createBlob(mascot, { size = 96, mood = "idle", watch = true } = {}) {
  const look = MASCOTS[mascot] ?? MASCOTS.cloud;
  const u = `b${++uidCounter}`;
  const d = blobPath(look, 60, 56, 40);
  const eyeY = 46;
  const gap = look.eyes === "pill" ? 11 : 12;

  const el = document.createElement("div");
  el.className = "blob";
  el.style.width = el.style.height = `${size}px`;
  el.setAttribute("aria-hidden", "true");

  const openEyes =
    look.eyes === "pill"
      ? `<rect x="${60 - gap - 4.5}" y="${eyeY - 9}" width="9" height="18" rx="4.5" class="eye-pill"/>
         <rect x="${60 + gap - 4.5}" y="${eyeY - 9}" width="9" height="18" rx="4.5" class="eye-pill"/>`
      : `<circle cx="${60 - gap}" cy="${eyeY}" r="7.5" class="eye-white"/>
         <circle cx="${60 + gap}" cy="${eyeY}" r="7.5" class="eye-white"/>
         <circle cx="${60 - gap + 1.5}" cy="${eyeY + 1}" r="3.8" class="eye-pupil"/>
         <circle cx="${60 + gap + 1.5}" cy="${eyeY + 1}" r="3.8" class="eye-pupil"/>`;
  const happyEyes = `<path d="M ${60 - gap - 6} ${eyeY + 3} q 6 -9 12 0" class="eye-line"/>
                     <path d="M ${60 + gap - 6} ${eyeY + 3} q 6 -9 12 0" class="eye-line"/>`;

  el.innerHTML = `
  <svg viewBox="0 0 120 120" width="${size}" height="${size}" overflow="visible">
    <defs>
      <linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${look.from}"/><stop offset="1" stop-color="${look.to}"/>
      </linearGradient>
      <radialGradient id="glow${u}" cx="0.85" cy="0.2" r="0.6">
        <stop offset="0" stop-color="${look.glow}" stop-opacity="0.95"/><stop offset="1" stop-color="${look.glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="hl${u}" cx="0.33" cy="0.25" r="0.42">
        <stop offset="0" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="sh${u}" cx="0.62" cy="0.95" r="0.6">
        <stop offset="0" stop-color="#1a0b3a" stop-opacity="0.28"/><stop offset="1" stop-color="#1a0b3a" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="clip${u}"><path d="${d}"/></clipPath>
      <filter id="soft${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter>
    </defs>
    <ellipse class="blob-ground" cx="60" cy="108" rx="30" ry="4.5" filter="url(#soft${u})"/>
    <g class="blob-body" style="animation-delay:${(-Math.random() * 4).toFixed(2)}s">
      <path d="${d}" fill="${look.to}" class="blob-glowshadow" filter="url(#soft${u})" transform="translate(0 6)"/>
      <path d="${d}" fill="url(#g${u})"/>
      <g clip-path="url(#clip${u})">
        <rect width="120" height="120" fill="url(#glow${u})"/>
        <rect width="120" height="120" fill="url(#sh${u})"/>
        <rect width="120" height="120" fill="url(#hl${u})"/>
      </g>
      <g class="blob-eyes"><g class="blob-eyes-inner"></g></g>
    </g>
  </svg>`;

  const eyes = el.querySelector(".blob-eyes");
  const inner = el.querySelector(".blob-eyes-inner");
  let current = "";

  function setMood(m) {
    if (m === current) return;
    current = m;
    inner.innerHTML = m === "happy" ? happyEyes : openEyes;
    inner.classList.toggle("mood-wow", m === "wow");
  }
  setMood(mood);

  // Blinking at a random, human-ish rhythm.
  let blinkTimer = 0;
  const blinkLoop = () => {
    blinkTimer = window.setTimeout(() => {
      if (current !== "happy" && !document.hidden) {
        inner.classList.add("blink");
        setTimeout(() => inner.classList.remove("blink"), 130);
      }
      blinkLoop();
    }, 2400 + Math.random() * 4200);
  };
  if (!reduceMotion.matches) blinkLoop();

  // Eyes follow the pointer a little (secondary action).
  if (watch) {
    const follow = () => {
      if (!el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height * 0.42);
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 400);
      eyes.style.transform = `translate(${((dx / dist) * 4 * k).toFixed(2)}px, ${((dy / dist) * 3 * k).toFixed(2)}px)`;
    };
    watchers.add(follow);
    requestAnimationFrame(follow);
  }

  /** Squash & stretch with follow-through (a file landed). */
  function pulse() {
    if (reduceMotion.matches) return;
    el.animate(
      [
        { transform: "translateY(0) scale(1, 1)" },
        { transform: "translateY(4px) scale(1.24, 0.76)", offset: 0.2 },
        { transform: "translateY(-6px) scale(0.9, 1.14)", offset: 0.45 },
        { transform: "translateY(1px) scale(1.05, 0.96)", offset: 0.65 },
        { transform: "translateY(0) scale(0.99, 1.01)", offset: 0.85 },
        { transform: "translateY(0) scale(1, 1)" },
      ],
      { duration: 600, easing: "ease-out" },
    );
  }

  /** Anticipation: crouch before the action, then release. */
  let crouch = null;
  function windUp(on) {
    if (reduceMotion.matches) return;
    if (on) {
      crouch = el.animate([{ transform: "translateY(0) scale(1, 1)" }, { transform: "translateY(5px) scale(1.1, 0.86)" }], {
        duration: 260,
        easing: "cubic-bezier(.3,0,.5,1)",
        fill: "forwards",
      });
    } else if (crouch) {
      const prev = crouch;
      crouch = null;
      const release = el.animate(
        [{ transform: "translateY(5px) scale(1.1, 0.86)" }, { transform: "translateY(-3px) scale(0.96, 1.06)", offset: 0.45 }, { transform: "translateY(0) scale(1, 1)" }],
        { duration: 420, easing: "ease-out" },
      );
      prev.cancel();
      release.onfinish = () => release.cancel();
    }
  }

  return { el, setMood, pulse, windUp };
}
