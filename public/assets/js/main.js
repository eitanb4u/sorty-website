import { createBlob, CATEGORIES, MASCOTS } from "./blobs.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/* Words that JavaScript writes on the page, in English and Hebrew     */
/* ------------------------------------------------------------------ */

const HE = document.documentElement.lang === "he";
const RTL = document.documentElement.dir === "rtl";
const T = HE
  ? {
      version: (v) => `גרסה ${v}`,
      updated: (d) => `עודכנה ב-${d}`,
      locale: "he-IL",
      sorting: "ממיינת…",
      sorted: (n, f) => `${n} קבצים מוינו ל-${f} תיקיות.`,
      again: 'נסו שוב: לחצו על "לסדר עכשיו"',
      toSort: (n) => `${n} פריטים למיון`,
      allTidy: "הכול מסודר!",
      shots: "/assets/img/screens/he/",
      cat: {
        images: "תמונות",
        pdfs: "PDF",
        documents: "מסמכים",
        videos: "סרטונים",
        audio: "אודיו",
        archives: "ארכיונים",
        installers: "קובצי התקנה",
        code: "קוד",
        other: "אחר",
      },
    }
  : {
      version: (v) => `Version ${v}`,
      updated: (d) => `Updated ${d}`,
      locale: "en-US",
      sorting: "Sorting…",
      sorted: (n, f) => `${n} files sorted into ${f} folders.`,
      again: "Try it again: press Clean up",
      toSort: (n) => `${n} items to sort`,
      allTidy: "All tidy!",
      shots: "/assets/img/screens/",
      cat: {},
    };

/* ------------------------------------------------------------------ */
/* Theme: follows Windows until the visitor picks one.                 */
/* ------------------------------------------------------------------ */

const root = document.documentElement;
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function savedTheme() {
  try {
    return localStorage.getItem("sorty-theme");
  } catch {
    return null;
  }
}

systemDark.addEventListener("change", (e) => {
  if (!savedTheme()) root.dataset.theme = e.matches ? "dark" : "light";
});

$("#theme-toggle")?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    // Back to "follow Windows" when the choice matches the system again.
    if ((next === "dark") === systemDark.matches) localStorage.removeItem("sorty-theme");
    else localStorage.setItem("sorty-theme", next);
  } catch {}
});

/* ------------------------------------------------------------------ */
/* Nav border once the page scrolls                                    */
/* ------------------------------------------------------------------ */

const nav = $("#nav");
const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ------------------------------------------------------------------ */
/* Latest version, straight from GitHub                                */
/* ------------------------------------------------------------------ */

async function latestRelease() {
  const KEY = "sorty-release";
  try {
    const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.data;
  } catch {}
  const res = await fetch("https://api.github.com/repos/eitanb4u/sorty/releases/latest", {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json = await res.json();
  const asset = (json.assets || []).find((a) => a.name === "Sorty-Setup.exe");
  const data = {
    version: String(json.tag_name || "").replace(/^v/i, ""),
    date: json.published_at,
    size: asset ? asset.size : null,
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {}
  return data;
}

latestRelease()
  .then(({ version, date, size }) => {
    if (version) $$("[data-version-label]").forEach((el) => (el.textContent = T.version(version)));
    if (size) $$("[data-size-label]").forEach((el) => (el.textContent = `${(size / 1024 / 1024).toFixed(1)} MB`));
    if (date) {
      const d = new Date(date).toLocaleDateString(T.locale, { month: "long", day: "numeric", year: "numeric" });
      $$("[data-date-label]").forEach((el) => (el.textContent = T.updated(d)));
    }
  })
  .catch(() => {
    /* Keep the friendly fallback text that's already on the page. */
  });

/* ------------------------------------------------------------------ */
/* Static blobs placed with data-blob                                  */
/* ------------------------------------------------------------------ */

$$("[data-blob]").forEach((slot) => {
  const b = createBlob(slot.dataset.blob, { size: +(slot.dataset.size || 64), mood: slot.dataset.mood || "idle" });
  slot.replaceWith(b.el);
  // A little hop when the card is hovered (appeal + secondary action).
  b.el.closest(".card")?.addEventListener("pointerenter", () => b.pulse());
});

/* ------------------------------------------------------------------ */
/* The interactive demo                                                */
/* ------------------------------------------------------------------ */

const FILES = [
  // name, category, x %, y %, tilt
  ["beach.jpg", "images", 3, 6, -6],
  ["Invoice-0045.pdf", "pdfs", 21, 0, 4],
  ["CV final v3.docx", "documents", 41, 4, -3],
  ["birthday.mov", "videos", 61, 0, 5],
  ["podcast-ep12.mp3", "audio", 79, 6, -5],
  ["IMG_2041.PNG", "images", 2, 40, 3],
  ["project-files.zip", "archives", 19, 50, -4],
  ["Lease agreement.pdf", "pdfs", 64, 40, 2],
  ["script.py", "code", 86, 48, -2],
  ["weird-file.xyz", "other", 1, 82, 4],
  ["budget 2027.xlsx", "documents", 20, 78, 3],
  ["boarding-pass.pdf", "pdfs", 40, 84, -6],
  ["SetupTool.exe", "installers", 61, 78, 6],
  ["screenshot.png", "images", 79, 84, -3],
];


const demo = $("#demo");
if (demo) setupDemo();

function setupDemo() {
  const mess = $("#mess");
  const shelf = $("#shelf");
  const title = $("#demo-title");
  const sub = $("#demo-sub");
  const cleanBtn = $("#clean-btn");
  const resetBtn = $("#reset-btn");
  const small = window.matchMedia("(max-width: 760px)");

  // Shelf of blobs, one per category.
  const buckets = new Map();
  for (const c of CATEGORIES) {
    const wrap = document.createElement("div");
    wrap.className = "bucket";
    const blob = createBlob(c.mascot, { size: small.matches ? 48 : 64 });
    const count = document.createElement("span");
    count.className = "count";
    count.textContent = "0";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = T.cat[c.id] || c.name;
    wrap.append(blob.el, name, count);
    shelf.append(wrap);
    buckets.set(c.id, { wrap, blob, count, n: 0 });
  }

  // The messy files.
  const chips = FILES.map(([fileName, bucket, x, y, r], i) => {
    const look = MASCOTS[CATEGORIES.find((c) => c.id === bucket).mascot];
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.dataset.bucket = bucket;
    chip.style.setProperty("--r", `${r}deg`);
    chip.style.setProperty("--d", `${(-i * 0.37).toFixed(2)}s`);
    chip.style.setProperty("--pd", `${i * 45}ms`);
    chip.innerHTML = `<span class="chip-inner"><span class="chip-ico" style="--c1:${look.from};--c2:${look.to}"></span>${fileName}</span>`;
    mess.prepend(chip);
    return { chip, x, y, i };
  });

  for (const c of chips) {
    c.chip.style.setProperty("--x", `${c.x}%`);
    c.chip.style.setProperty("--y", `${c.y}%`);
  }

  let running = false;

  async function clean() {
    if (running) return;
    running = true;
    demo.classList.add("running");
    sub.textContent = T.sorting;

    // Anticipation: everyone crouches, then springs into action.
    buckets.forEach((b) => b.blob.windUp(true));
    await wait(reduceMotion ? 0 : 280);
    buckets.forEach((b) => {
      b.blob.windUp(false);
      b.blob.setMood("wow");
    });

    let sorted = 0;
    const order = [...chips].sort(() => Math.random() - 0.5);
    const flights = order.map((c, k) =>
      (async () => {
        await wait(reduceMotion ? 0 : 120 + k * 115);
        await fly(c.chip, buckets.get(c.chip.dataset.bucket));
        sorted++;
        title.textContent = sorted === chips.length ? T.allTidy : T.toSort(chips.length - sorted);
      })(),
    );
    await Promise.all(flights);

    buckets.forEach((b) => b.blob.setMood("happy"));
    const used = [...buckets.values()].filter((b) => b.n > 0).length;
    sub.textContent = T.sorted(chips.length, used);
    demo.classList.remove("running");
    demo.classList.add("done");
    running = false;
    resetBtn.focus({ preventScroll: true });
  }

  async function fly(chip, bucket) {
    const from = chip.getBoundingClientRect();
    const to = bucket.blob.el.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height * 0.45 - (from.top + from.height / 2);

    if (!reduceMotion) {
      // Arc: a quadratic curve that lifts first, then drops into the blob.
      const lift = Math.min(140, 60 + Math.abs(dx) * 0.18);
      const frames = [];
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cx = dx * 0.5;
        const cy = Math.min(0, dy) - lift;
        const x = 2 * (1 - t) * t * cx + t * t * dx;
        const y = 2 * (1 - t) * t * cy + t * t * dy;
        const scale = 1 - 0.75 * t ** 2.2;
        frames.push({
          transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(t * (dx > 0 ? 14 : -14)).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
          opacity: t > 0.88 ? 1 - (t - 0.88) / 0.12 : 1,
        });
      }
      await chip.animate(frames, { duration: 760, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" }).finished;
    }

    chip.classList.add("gone");
    bucket.n++;
    bucket.count.textContent = String(bucket.n);
    bucket.wrap.classList.add("has");
    bucket.wrap.classList.remove("bump");
    void bucket.wrap.offsetWidth;
    bucket.wrap.classList.add("bump");
    bucket.blob.pulse();
  }

  function reset() {
    demo.classList.remove("done");
    title.textContent = T.toSort(chips.length);
    sub.textContent = T.again;
    buckets.forEach((b) => {
      b.n = 0;
      b.count.textContent = "0";
      b.wrap.classList.remove("has", "bump");
      b.blob.setMood("idle");
    });
    chips.forEach(({ chip }) => {
      chip.getAnimations().forEach((a) => a.cancel());
      chip.classList.remove("gone", "pop");
      void chip.offsetWidth;
      chip.classList.add("pop");
    });
    cleanBtn.focus({ preventScroll: true });
  }

  cleanBtn.addEventListener("click", clean);
  resetBtn.addEventListener("click", reset);
}

/* ------------------------------------------------------------------ */
/* Screenshot showcase                                                 */
/* ------------------------------------------------------------------ */

const ALT = HE
  ? {
      home: "מסך הבית של Sorty: 18 פריטים למיון בתיקיית הורדות, עם כפתור \"לסדר עכשיו\" ובלוב לכל קטגוריה.",
      plan: "התצוגה המקדימה של Sorty: התוכנית מראה אילו קבצים עוברים לתמונות, PDF, מסמכים, סרטונים ואודיו.",
      categories: "מסך הקטגוריות של Sorty: לכל קטגוריה יש דמות בלוב, סוגי קבצים ומתג הפעלה.",
      schedules: "מסך התזמונים של Sorty: תיקיית ההורדות מסודרת כל יום ב-22:00.",
      history: "מסך ההיסטוריה של Sorty: ניקויים קודמים, לאן הלך כל קובץ וכפתור לביטול.",
    }
  : {
      home: "Sorty's Home screen: 18 items to sort in Downloads, with a Clean up button and a blob for each category.",
      plan: "Sorty's preview: the plan lists which files go into Images, PDFs, Documents, Videos and Audio.",
      categories: "Sorty's Categories screen: each category has a blob mascot, its file types and an on/off switch.",
      schedules: "Sorty's Schedules screen: Downloads is cleaned every day at 10:00 PM.",
      history: "Sorty's History screen: past cleans with where every file went and an Undo button.",
    };

const win = $("#window");
if (win) {
  const tabs = $$(".tab");
  const desc = $("#tab-desc");
  const imgs = {};
  for (const t of tabs) {
    const id = t.dataset.shot;
    imgs[id] = ["light", "dark"].map((theme) => {
      const img = new Image();
      img.className = theme;
      img.src = `${T.shots}${id}-${theme}.webp`;
      img.srcset = `${T.shots}${id}-${theme}.webp 1240w, ${T.shots}${id}-${theme}@2x.webp 2480w`;
      img.sizes = "(max-width: 960px) 100vw, 800px";
      img.width = 1240;
      img.height = 820;
      img.alt = ALT[id];
      img.loading = id === "home" ? "eager" : "lazy";
      img.decoding = "async";
      win.append(img);
      return img;
    });
  }

  function select(tab) {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    Object.entries(imgs).forEach(([id, pair]) => pair.forEach((img) => img.classList.toggle("on", id === tab.dataset.shot)));
    if (desc) desc.textContent = $("span", tab).textContent;
  }

  tabs.forEach((t) => t.addEventListener("click", () => select(t)));
  // Arrow keys move between tabs.
  $(".tabs")?.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    // In Hebrew the row runs right to left, so the side arrows swap.
    const fwd = RTL ? "ArrowLeft" : "ArrowRight";
    const back = RTL ? "ArrowRight" : "ArrowLeft";
    const next = e.key === "ArrowDown" || e.key === fwd ? 1 : e.key === "ArrowUp" || e.key === back ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const t = tabs[(i + next + tabs.length) % tabs.length];
    t.focus();
    select(t);
  });
  select(tabs[0]);
}

/* ------------------------------------------------------------------ */
/* Install steps drive the Windows warning drawing                     */
/* ------------------------------------------------------------------ */

const steps = $$("#install-steps li");
const screen = $("#smartscreen");
function showStep(li) {
  steps.forEach((s) => (s === li ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current")));
  if (screen) screen.dataset.step = li.dataset.step;
}
steps.forEach((li) => {
  li.addEventListener("click", () => showStep(li));
  li.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showStep(li);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Final call to action: the whole crowd                               */
/* ------------------------------------------------------------------ */

const crowd = $("#crowd");
if (crowd) {
  const order = ["pebble", "bloom", "ember", "sprout", "wave", "echo", "mint"];
  const sizes = [56, 64, 72, 88, 72, 64, 56];
  const members = order.map((m, i) => {
    const b = createBlob(m, { size: sizes[i] });
    crowd.append(b.el);
    return b;
  });
  // When the section comes into view, a little wave runs through the crowd.
  new IntersectionObserver(
    (entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      members.forEach((b, i) =>
        setTimeout(() => {
          b.pulse();
          b.setMood("happy");
          setTimeout(() => b.setMood("idle"), 1600);
        }, 300 + i * 90),
      );
    },
    { threshold: 0.5 },
  ).observe(crowd);
}

/* ------------------------------------------------------------------ */
/* Reveal sections as they scroll in                                   */
/* ------------------------------------------------------------------ */

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  },
  { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
);
$$(".reveal").forEach((el) => io.observe(el));
