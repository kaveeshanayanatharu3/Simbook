(function () {
"use strict";

const catalog = window.SIM_CATALOG || {};
const LESSONS = window.SIM_LESSONS || {};
const $ = id => document.getElementById(id);

/* ---------- Storage (same keys as the earlier BookSim, so stars, recents and notes carry over) ---------- */
function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
}
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
function loadText(key) { try { return localStorage.getItem(key) || ""; } catch { return ""; } }
function saveText(key, value) { try { localStorage.setItem(key, value); } catch {} }

let stars = new Set(load("booksim_stars", []));
let recent = load("booksim_recent", []);

/* ---------- Helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function hl(text, words) {
  if (!words || !words.length) return esc(text);
  const re = new RegExp(`(${words.map(escRe).join("|")})`, "ig");
  return String(text).split(re).map((p, i) => (i % 2 ? `<mark>${esc(p)}</mark>` : esc(p))).join("");
}

// "phy0101" or "phy-1-1" -> "PHY-01-01"
function normalizeCode(raw) {
  const trimmed = String(raw).trim().toUpperCase();
  const clean = trimmed.replace(/[^A-Z0-9]/g, "");
  if (clean.length === 7) return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 7)}`;
  const m = trimmed.match(/^([A-Z]+)\D+(\d+)\D+(\d+)$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  return trimmed;
}

const ICONS = {
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.6 1.6 0 0 0 1.4 2.4h12.2a1.6 1.6 0 0 0 1.4-2.4L14 9V3"/><path d="M7.5 15h9"/>',
  sigma: '<path d="M18 5H6.5l6 7-6 7H18"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
  bookmark: '<path d="M6.5 3.5h11v17L12 16.8 6.5 20.5z"/>',
  arrow: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  enter: '<path d="M20 5v6a3 3 0 0 1-3 3H5M9 10l-4 4 4 4"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  pencil: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  moon: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/>'
};
function icon(name, size = 20) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

/* ---------- Subjects, lessons, items ---------- */
const SUBJECTS = [
  { key: "phy", slug: "physics", label: "Physics", short: "Physics", eyebrow: "A/L Physics", rgb: "59,130,246", icon: "atom",
    desc: "Measurement, mechanics, waves, thermal physics, fields, electronics and modern physics." },
  { key: "chem", slug: "chemistry", label: "Chemistry", short: "Chemistry", eyebrow: "A/L Chemistry", rgb: "239,68,68", icon: "flask",
    desc: "Atomic structure, bonding, energetics, kinetics, equilibrium and organic chemistry." },
  { key: "math", slug: "maths", label: "Mathematics", short: "Maths", eyebrow: "A/L Combined Mathematics", rgb: "245,158,11", icon: "sigma",
    desc: "Pure and Applied: calculus, trigonometry, vectors, mechanics, statistics and probability." }
];
const subjKey = it => String(it.subject).toLowerCase();
if (Object.values(catalog).some(it => !SUBJECTS.some(s => s.key === subjKey(it)))) {
  SUBJECTS.push({ key: "other", slug: "other", label: "Other", short: "Other", eyebrow: "Other", rgb: "142,151,171", icon: "grid",
    desc: "Items that don't belong to a subject yet." });
}
const subjectOf = it => SUBJECTS.find(s => s.key === subjKey(it)) || SUBJECTS[SUBJECTS.length - 1];
const sty = s => `--c:rgb(${s.rgb});--c-soft:rgba(${s.rgb},0.16);--c-line:rgba(${s.rgb},0.55)`;

function normLesson(v) { return String(v ?? "").trim().toUpperCase().replace(/^(\d)$/, "0$1"); }
function lessonOf(item, sub) {
  const list = LESSONS[sub.key] || [];
  const want = normLesson(item.lesson);
  const i = want ? list.findIndex(l => normLesson(l[0]) === want) : -1;
  return i < 0 ? null : { id: list[i][0], name: list[i][1], order: i };
}
function lessonTag(id) {
  const m = /^([PA])(\d+)$/.exec(id);
  if (m) return `${m[1] === "P" ? "Pure" : "Applied"} ${m[2]}`;
  return /^\d+$/.test(id) ? `Lesson ${id}` : String(id);
}

const byCode = (a, b) => a.code.localeCompare(b.code, undefined, { numeric: true });
const ITEMS = Object.entries(catalog).map(([code, it]) => {
  const sub = subjectOf(it);
  return { code, ...it, sub, les: lessonOf(it, sub) };
}).sort(byCode);

function lessonsOf(sub, withEmpty) {
  const list = LESSONS[sub.key] || [];
  const items = ITEMS.filter(i => i.sub === sub);
  const out = list.map(([id, name], order) => ({ id, name, order, sub, items: items.filter(i => i.les && i.les.id === id) }));
  const unsorted = items.filter(i => !i.les);
  if (unsorted.length) out.push({ id: "other", name: "Unsorted", order: 1e9, sub, items: unsorted, unsorted: true });
  return withEmpty ? out : out.filter(l => l.items.length);
}
const lessonHash = i => (i.les ? `${i.sub.slug}-${i.les.id.toLowerCase()}` : i.sub.slug);
const kinds = list => ({
  n: list.length,
  sims: list.filter(i => i.type !== "video").length,
  vids: list.filter(i => i.type === "video").length
});

/* ---------- Page pieces ---------- */
function footStats(list) {
  const k = kinds(list);
  const parts = [`<span><b>${k.n}</b> ${k.n === 1 ? "item" : "items"}</span>`];
  if (k.sims) parts.push(`<span><b>${k.sims}</b> ${k.sims === 1 ? "sim" : "sims"}</span>`);
  if (k.vids) parts.push(`<span><b>${k.vids}</b> ${k.vids === 1 ? "video" : "videos"}</span>`);
  return parts.join("<i></i>");
}

function itemCard(i, showWhere) {
  const on = stars.has(i.code);
  const where = showWhere ? `<p class="card-where">${esc(i.sub.short)} · ${esc(i.les ? i.les.name : "Unsorted")}</p>` : "";
  return `
    <article class="card item" style="${sty(i.sub)}">
      <div class="card-top">
        <span class="tile">${icon(i.type === "video" ? "play" : "bolt", 20)}</span>
        <button type="button" class="star${on ? " on" : ""}" data-star="${esc(i.code)}" aria-pressed="${on}" aria-label="${on ? "Remove from starred" : "Add to starred"}" title="${on ? "Unstar" : "Star"}">${icon("bookmark", 18)}</button>
      </div>
      <h3 class="card-title"><button type="button" class="open" data-open="${esc(i.code)}">${esc(i.title)}</button></h3>
      ${where}
      <div class="card-foot"><span>${esc(i.code)}</span><i></i><span>${i.type === "video" ? "Video" : "Sim"}</span></div>
    </article>`;
}

function lessonCard(l) {
  const sub = l.sub;
  const tag = l.unsorted ? "—" : l.id;
  const top = `
    <div class="lc-top">
      <span class="tile">${icon(sub.icon, 22)}</span>
      <div class="lc-text"><span class="num mono">${esc(tag)}</span><h3>${esc(l.name)}</h3></div>
      ${l.items.length ? `<span class="arrow">${icon("arrow", 18)}</span>` : ""}
    </div>`;
  if (!l.items.length) {
    return `<div class="card lesson-card empty" style="${sty(sub)}">${top}<div class="card-foot"><span>No items yet</span></div></div>`;
  }
  return `<a class="card lesson-card" style="${sty(sub)}" href="#${sub.slug}-${l.id.toLowerCase()}">${top}<div class="card-foot">${footStats(l.items)}</div></a>`;
}

function banner({ sub, tile, eyebrow, title, text, stats }) {
  return `
    <header class="banner" style="${sty(sub)}">
      <span class="tile big">${icon(tile, 34)}</span>
      <div>
        <p class="eyebrow"><span class="dot"></span>${esc(eyebrow)}</p>
        <h1>${esc(title)}</h1>
        ${text ? `<p class="sub">${esc(text)}</p>` : ""}
      </div>
      <div class="stats">${stats.map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    </header>`;
}

/* ---------- Pages ---------- */
function pageHome(r) {
  const totalLessons = SUBJECTS.reduce((n, s) => n + lessonsOf(s, false).length, 0);
  const cards = SUBJECTS.map(s => {
    const items = ITEMS.filter(i => i.sub === s);
    const lessons = lessonsOf(s, false).length;
    return `
      <a class="card subject-card" style="${sty(s)}" href="#${s.slug}">
        <div class="card-top"><span class="tile">${icon(s.icon, 24)}</span><span class="arrow">${icon("arrow", 18)}</span></div>
        <h3>${esc(s.label)}</h3>
        <p class="desc">${esc(s.desc)}</p>
        <div class="card-foot"><span><b>${items.length}</b> ${items.length === 1 ? "item" : "items"}</span><i></i><span><b>${lessons}</b> ${lessons === 1 ? "lesson" : "lessons"}</span></div>
      </a>`;
  }).join("");

  const rec = recent.filter(c => catalog[c]).map(c => ITEMS.find(i => i.code === c)).filter(Boolean).slice(0, 6);

  return `
    ${r.notFound ? `<p class="notice">The code “${esc(r.notFound)}” isn't in the catalog yet.</p>` : ""}
    <section class="hero">
      <p class="eyebrow"><span class="dash"></span>Study with simulations</p>
      <h1>Open any simulation or animation from the book.</h1>
      <p class="lead">Browse by subject and lesson, or type the code printed in your textbook margin into the bar below.</p>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Browse by subject</h2>
        <span class="meta mono">${SUBJECTS.length} subjects · ${totalLessons} lessons · ${ITEMS.length} items</span>
      </div>
      <div class="grid">${cards}</div>
    </section>

    ${rec.length ? `
    <section class="section">
      <div class="section-head"><h2>Recent</h2><span class="meta mono">last opened</span></div>
      <div class="grid items">${rec.map(i => itemCard(i, true)).join("")}</div>
    </section>` : ""}`;
}

function pageSubject(r) {
  const sub = r.sub;
  const items = ITEMS.filter(i => i.sub === sub);
  const k = kinds(items);
  const withItems = lessonsOf(sub, false);
  const total = (LESSONS[sub.key] || []).length;
  const shown = lessonsOf(sub, state.showEmpty);
  const toggle = total > withItems.filter(l => !l.unsorted).length
    ? `<button type="button" class="chip" data-empty aria-pressed="${state.showEmpty}">Show all ${total} syllabus lessons</button>` : "";

  return `
    <a class="back" href="#">${icon("back", 16)}All subjects</a>
    ${banner({ sub, tile: sub.icon, eyebrow: sub.eyebrow, title: sub.label, text: sub.desc,
      stats: [[k.n, "Items"], [withItems.length, "Lessons"], [k.sims, "Sims"], [k.vids, "Videos"]] })}
    <section class="section">
      <div class="section-head">
        <h2>Lessons</h2>
        <span class="meta mono">${withItems.length} with items</span>
        <div class="tools">${toggle}</div>
      </div>
      ${shown.length ? `<div class="grid">${shown.map(lessonCard).join("")}</div>` : `<div class="empty-state">Nothing in ${esc(sub.label)} yet.</div>`}
    </section>`;
}

function pageLesson(r) {
  const sub = r.sub;
  const l = lessonsOf(sub, true).find(x => x.id.toLowerCase() === r.lesson);
  if (!l) {
    return `<a class="back" href="#${sub.slug}">${icon("back", 16)}${esc(sub.label)}</a><div class="empty-state">That lesson isn't in the catalog.</div>`;
  }
  const k = kinds(l.items);
  const list = l.items.filter(i => state.type === "all" || (state.type === "video" ? i.type === "video" : i.type !== "video"));
  const chip = (key, label, n) => `<button type="button" class="chip" data-type="${key}" aria-pressed="${state.type === key}">${label}<span class="n">${n}</span></button>`;
  return `
    <a class="back" href="#${sub.slug}">${icon("back", 16)}${esc(sub.label)}</a>
    ${banner({ sub, tile: sub.icon, eyebrow: `${sub.eyebrow}${l.unsorted ? "" : " · " + lessonTag(l.id)}`, title: l.name, text: "",
      stats: [[k.n, "Items"], [k.sims, "Sims"], [k.vids, "Videos"]] })}
    <section class="section">
      <div class="section-head">
        <h2>Items</h2>
        <div class="tools">${chip("all", "All", k.n)}${chip("sim", "Sims", k.sims)}${chip("video", "Videos", k.vids)}</div>
      </div>
      ${list.length ? `<div class="grid items">${list.map(i => itemCard(i, false)).join("")}</div>` : `<div class="empty-state">No ${state.type === "video" ? "videos" : "sims"} in this lesson yet.</div>`}
    </section>`;
}

function pageStarred() {
  const list = ITEMS.filter(i => stars.has(i.code));
  return `
    <a class="back" href="#">${icon("back", 16)}All subjects</a>
    <section class="section">
      <div class="section-head"><h2>Starred</h2><span class="meta mono">${list.length} ${list.length === 1 ? "item" : "items"}</span></div>
      ${list.length ? `<div class="grid items">${list.map(i => itemCard(i, true)).join("")}</div>` : `<div class="empty-state">No starred items yet. Tap the bookmark on any item to keep it here.</div>`}
    </section>`;
}

/* ---------- Routing (hash only: #physics, #physics-04, #maths-p14, #starred, #PHY-01-02) ---------- */
const state = { type: "all", showEmpty: false };
const app = $("app");
let renderedKey = null;
let lastPage = null;
let current = { view: "home" };

function parseHash() {
  const raw = decodeURIComponent((location.hash || "").replace(/^#/, "")).trim();
  if (!raw) return { view: "home" };
  const code = normalizeCode(raw);
  if (catalog[code]) return { view: "viewer", code };
  const low = raw.toLowerCase();
  if (low === "starred") return { view: "starred" };
  const m = /^([a-z]+)(?:-([a-z]?\d+|other))?$/.exec(low);
  if (m) {
    const sub = SUBJECTS.find(s => s.slug === m[1]);
    if (sub) return m[2] ? { view: "lesson", sub, lesson: m[2] } : { view: "subject", sub };
  }
  if (/^[A-Z]{3}-\d{2}-\d{2}$/.test(code)) return { view: "home", notFound: code };
  return { view: "home" };
}

function go(hash) {
  if (location.hash.replace(/^#/, "") !== hash) location.hash = hash;
  route();
}

const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const pillsEl = $("pills");
let indShown = false;
let navTimer = null;

// the highlight that slides between the subject pills
function placeIndicator(instant) {
  const ind = $("pill-ind");
  const on = pillsEl.querySelector(".pill.active");
  if (!ind) return;
  if (!on) { ind.style.opacity = "0"; indShown = false; return; }
  const jump = instant || !indShown;
  if (jump) ind.style.transition = "none";
  ind.style.opacity = "1";
  ind.style.width = on.offsetWidth + "px";
  ind.style.transform = `translateX(${on.offsetLeft}px)`;
  if (jump) { void ind.offsetWidth; ind.style.transition = ""; }
  indShown = true;
  if (pillsEl.scrollWidth > pillsEl.clientWidth + 2) {
    on.scrollIntoView({ inline: "center", block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }
}

function updateNav(r) {
  const activeKey = r.sub ? r.sub.key : (r.view === "home" ? "all" : "");
  document.querySelectorAll("#pills .pill").forEach(a => {
    const on = a.dataset.nav === activeKey;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  $("starred-link").classList.toggle("active", r.view === "starred");
  // background glow takes on the subject colour
  const rgb = r.sub ? r.sub.rgb : "42,139,255";
  const root = document.documentElement.style;
  root.setProperty("--g1", `rgb(${rgb})`);
  root.setProperty("--g2", r.sub ? "#7a5cff" : "#7a5cff");
  placeIndicator(false);
}

/* ---------- Motion ---------- */
// content fades and slides up as it scrolls into view
let io = null;
function markReveal(mode) {
  const sel = mode === "soft" ? ".card, .empty-state" : ".hero > *, .section-head, .card, .banner, .back, .empty-state, .notice";
  app.querySelectorAll(sel).forEach(el => el.classList.add("reveal"));
}
function showEl(el, n) {
  el.style.setProperty("--d", Math.min(n, 8) * 65 + "ms");
  el.classList.remove("pre");
  el.classList.add("in");
}
function setupReveal() {
  if (io) { io.disconnect(); io = null; }
  if (reduced || !("IntersectionObserver" in window)) return;
  const els = [...app.querySelectorAll(".reveal")];
  els.forEach(el => el.classList.add("pre"));
  const obs = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, n) => { showEl(e.target, n); obs.unobserve(e.target); });
  }, { threshold: 0.06, rootMargin: "0px 0px -5% 0px" });
  io = obs;
  els.forEach(el => obs.observe(el));
  // safety net: anything already on screen after a moment is shown even if the observer is slow
  setTimeout(() => app.querySelectorAll(".pre").forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight) showEl(el, 0); }), 1200);
}

// banner numbers count up
function countUp() {
  if (reduced) return;
  app.querySelectorAll(".stat b").forEach(b => {
    const to = Number(b.textContent);
    if (!to) return;
    const start = performance.now(), dur = 800;
    b.textContent = "0";
    const tick = now => {
      const t = Math.min(1, (now - start) / dur);
      b.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1 && b.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// "full" = page change, "soft" = a filter changed, "quiet" = no animation at all
function renderPage(r, mode, dir) {
  const html = r.view === "subject" ? pageSubject(r)
    : r.view === "lesson" ? pageLesson(r)
    : r.view === "starred" ? pageStarred(r)
    : pageHome(r);
  const cls = mode === "full" && dir ? (dir > 0 ? " in-fwd" : " in-back") : "";
  app.innerHTML = `<div class="page${cls}">${html}</div>`;
  updateNav(r);
  if (mode !== "quiet") { markReveal(mode); setupReveal(); }
  if (mode === "full") countUp();
}

// where a page sits in the flow: [depth, order], so we know which way to slide
function posOf(r) {
  const si = r.sub ? SUBJECTS.indexOf(r.sub) : -1;
  if (r.view === "home") return [0, 0];
  if (r.view === "starred") return [1, 99];
  if (r.view === "subject") return [1, si];
  return [2, si];
}
function direction(a, b) {
  if (a[0] !== b[0]) return b[0] > a[0] ? 1 : -1;
  return b[1] >= a[1] ? 1 : -1;
}

function route() {
  const key = location.hash;
  if (key === renderedKey) return;
  renderedKey = key;
  const r = parseHash();

  if (r.view === "viewer") { openViewer(r.code); return; }
  if (!$("viewer").hidden) closeViewer();

  const page = key.replace(/^#/, "");
  const returning = !!app.firstElementChild && page === lastPage; // back from the viewer
  const prev = current;
  lastPage = page;
  current = r;
  if (r.view !== "lesson" || prev.view !== "lesson" || prev.sub !== r.sub || prev.lesson !== r.lesson) state.type = "all";

  clearTimeout(navTimer);
  if (returning) { renderPage(r, "quiet"); return; }

  const old = app.firstElementChild;
  const dir = old ? direction(posOf(prev), posOf(r)) : 0;
  const show = () => { renderPage(r, "full", dir); window.scrollTo({ top: 0, behavior: "instant" }); };
  if (old && !reduced) {
    old.classList.add(dir >= 0 ? "out-fwd" : "out-back");
    navTimer = setTimeout(show, 170);
  } else {
    show();
  }
}

/* ---------- Viewer ---------- */
const viewer = $("viewer"), stage = $("stage"), pad = $("pad"), padText = $("pad-text"), saveHint = $("save-hint");
let activeCode = null, saveTimer = null, closeTimer = null;

function pushRecent(code) {
  recent = [code, ...recent.filter(c => c !== code)].slice(0, 6);
  save("booksim_recent", recent);
}

function reveal(el) {
  el.classList.add("ready");
  const l = stage.querySelector(".loader");
  if (l) l.remove();
}

function showMissing(file) {
  const l = stage.querySelector(".loader");
  if (l) l.remove();
  const v = stage.querySelector("video");
  if (v) v.remove();
  const note = document.createElement("div");
  note.className = "media-missing";
  note.innerHTML = `Couldn't load <code>${esc(file)}</code>.<br>Check that the file exists at that path next to this page.`;
  stage.appendChild(note);
}

function openViewer(code) {
  const entry = catalog[code];
  activeCode = code;
  pushRecent(code);
  $("v-code").textContent = code;
  $("v-title").textContent = entry.title;
  $("v-desc").textContent = entry.notes || "";
  saveHint.textContent = "Auto-saved locally";
  saveHint.classList.remove("saved");
  padText.value = loadText(`booksim_note_${code}`);

  stage.innerHTML = '<div class="loader"></div>';
  let el;
  if (entry.type === "video") {
    el = document.createElement("video");
    el.src = entry.file;
    el.controls = true;
    el.autoplay = true;
    el.addEventListener("loadeddata", () => reveal(el));
    el.addEventListener("error", () => showMissing(entry.file));
  } else {
    el = document.createElement("iframe");
    el.src = entry.file;
    el.title = entry.title;
    el.addEventListener("load", () => reveal(el));
  }
  stage.appendChild(el);

  clearTimeout(closeTimer);
  viewer.classList.remove("out");
  viewer.hidden = false;
  $("shell").inert = true;
  $("dock").hidden = true;
}

function closeViewer() {
  stage.innerHTML = "";
  activeCode = null;
  if (document.fullscreenElement === stage) { try { document.exitFullscreen(); } catch {} }
  $("shell").inert = false;
  $("dock").hidden = false;
  clearTimeout(closeTimer);
  if (reduced) { viewer.hidden = true; return; }
  viewer.classList.add("out");
  closeTimer = setTimeout(() => { viewer.classList.remove("out"); viewer.hidden = true; }, 200);
}

function leaveViewer() {
  const item = ITEMS.find(i => i.code === activeCode);
  go(lastPage !== null ? lastPage : (item ? lessonHash(item) : ""));
}

$("v-back").addEventListener("click", leaveViewer);

$("v-full").addEventListener("click", () => {
  try {
    if (document.fullscreenElement === stage) document.exitFullscreen();
    else if (stage.requestFullscreen) { const p = stage.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
  } catch {}
});

$("v-pad").addEventListener("click", () => {
  pad.hidden = !pad.hidden;
  $("v-pad").classList.toggle("active", !pad.hidden);
});

padText.addEventListener("input", () => {
  if (!activeCode) return;
  saveText(`booksim_note_${activeCode}`, padText.value);
  saveHint.textContent = "Saved ✓";
  saveHint.classList.add("saved");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveHint.textContent = "Auto-saved locally"; saveHint.classList.remove("saved"); }, 1500);
});

/* ---------- Stars ---------- */
function refreshStars() {
  const n = stars.size;
  const c = $("starred-count");
  c.textContent = n;
  c.hidden = n === 0;
  document.querySelectorAll("[data-star]").forEach(b => {
    const on = stars.has(b.dataset.star);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "Remove from starred" : "Add to starred");
    b.title = on ? "Unstar" : "Star";
  });
}

/* ---------- Find bar ---------- */
const q = $("q"), results = $("results"), dock = $("dock");
let hits = [], activeHit = 0;

function matchItems(query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const first = words[0].replace(/[^a-z0-9]/g, "");
  return ITEMS.map(i => {
    const hay = `${i.code} ${i.title} ${i.notes || ""} ${i.sub.label} ${i.les ? i.les.id + " " + i.les.name : ""}`.toLowerCase();
    const compact = hay.replace(/[^a-z0-9 ]/g, "");
    const ok = words.every(w => { const wc = w.replace(/[^a-z0-9]/g, ""); return hay.includes(w) || (wc && compact.includes(wc)); });
    if (!ok) return null;
    const codeStart = first && i.code.toLowerCase().replace(/-/g, "").startsWith(first);
    const rank = codeStart ? 0 : i.title.toLowerCase().includes(words[0]) ? 1 : 2;
    return { i, rank };
  }).filter(Boolean).sort((a, b) => a.rank - b.rank || byCode(a.i, b.i)).map(x => x.i);
}

function renderResults() {
  const val = q.value.trim();
  if (!val) { results.hidden = true; hits = []; return; }
  hits = matchItems(val);
  activeHit = 0;
  const words = val.toLowerCase().split(/\s+/).filter(Boolean);
  if (!hits.length) {
    results.innerHTML = `<p class="res-empty">No match for “${esc(val)}”. Try a code like PHY-01-02, or a topic word.</p>`;
  } else {
    results.innerHTML = hits.slice(0, 8).map((i, n) => `
      <button type="button" class="res${n === 0 ? " active" : ""}" role="option" data-open="${esc(i.code)}" style="${sty(i.sub)}">
        <span class="tile sm">${icon(i.type === "video" ? "play" : "bolt", 17)}</span>
        <span class="res-body">
          <span class="res-title">${hl(i.title, words)}</span>
          <span class="res-meta mono">${hl(i.code, words)} · ${esc(i.sub.short)}${i.les ? " · " + esc(i.les.name) : ""}</span>
        </span>
        <span class="res-type">${i.type === "video" ? "Video" : "Sim"}</span>
      </button>`).join("") + (hits.length > 8 ? `<p class="res-more">+${hits.length - 8} more, keep typing to narrow it down</p>` : "");
  }
  results.hidden = false;
}

function clearBar() { q.value = ""; results.hidden = true; hits = []; }

q.addEventListener("input", renderResults);
q.addEventListener("focus", () => { if (q.value.trim()) renderResults(); });
q.addEventListener("keydown", e => {
  if (results.hidden || !hits.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = Math.min(hits.length, 8);
    activeHit = (activeHit + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
    results.querySelectorAll(".res").forEach((b, i) => b.classList.toggle("active", i === activeHit));
    const a = results.querySelector(".res.active");
    if (a) a.scrollIntoView({ block: "nearest" });
  }
});
dock.addEventListener("focusout", e => { if (!dock.contains(e.relatedTarget)) results.hidden = true; });
results.addEventListener("mousedown", e => e.preventDefault());

$("bar").addEventListener("submit", e => {
  e.preventDefault();
  const val = q.value.trim();
  if (!val) return;
  const code = normalizeCode(val);
  if (catalog[code]) { clearBar(); q.blur(); go(code); return; }
  if (hits.length) { const c = hits[activeHit].code; clearBar(); q.blur(); go(c); return; }
  results.innerHTML = /^[A-Z]{3}-\d{2}-\d{2}$/.test(code)
    ? `<p class="res-empty">The code “${esc(code)}” isn't in the catalog yet.</p>`
    : `<p class="res-empty">No match for “${esc(val)}”. Try a code like PHY-01-02, or a topic word.</p>`;
  results.hidden = false;
});

/* ---------- Clicks and keys ---------- */
document.addEventListener("click", e => {
  const star = e.target.closest("[data-star]");
  if (star) {
    const code = star.dataset.star;
    stars.has(code) ? stars.delete(code) : stars.add(code);
    save("booksim_stars", [...stars]);
    if (current.view === "starred") renderPage(current, "quiet");
    refreshStars();
    if (stars.has(code) && star.isConnected) { star.classList.remove("pop"); void star.offsetWidth; star.classList.add("pop"); }
    return;
  }
  const open = e.target.closest("[data-open]");
  if (open) { clearBar(); go(open.dataset.open); return; }
  const type = e.target.closest("[data-type]");
  if (type) { state.type = type.dataset.type; renderPage(current, "soft"); return; }
  if (e.target.closest("[data-empty]")) { state.showEmpty = !state.showEmpty; renderPage(current, "soft"); }
});

document.addEventListener("keydown", e => {
  const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
  if (e.key === "Escape") {
    if (!viewer.hidden) { if (!document.fullscreenElement) leaveViewer(); return; }
    if (document.activeElement === q) { if (q.value) clearBar(); else q.blur(); }
    return;
  }
  if (viewer.hidden && ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"))) {
    e.preventDefault();
    q.focus();
    q.select();
  }
});

/* ---------- Full screen for the whole page ---------- */
const fullBtn = $("page-full");
if (!document.fullscreenEnabled) {
  fullBtn.hidden = true;            // some embedded views don't allow it
} else {
  fullBtn.addEventListener("click", () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    } catch {}
  });
  document.addEventListener("fullscreenchange", () => {
    const on = document.fullscreenElement === document.documentElement;
    fullBtn.classList.toggle("on", on);
    fullBtn.setAttribute("aria-label", on ? "Exit full screen" : "Enter full screen");
    fullBtn.title = on ? "Exit full screen" : "Full screen";
  });
}

/* ---------- Theme (dark / light) ---------- */
const root = document.documentElement;
function applyTheme(light, remember) {
  root.classList.toggle("light", light);
  const b = $("theme-btn");
  if (b) {
    b.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    b.title = light ? "Switch to dark" : "Switch to light";
  }
  if (remember) saveText("booksim_theme", light ? "light" : "dark");
}
$("theme-btn").addEventListener("click", () => applyTheme(!root.classList.contains("light"), true));

/* ---------- Start ---------- */
applyTheme(loadText("booksim_theme") === "light", false);
document.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, Number(el.dataset.size) || 18)));

$("pills").innerHTML =
  `<span class="pill-ind" id="pill-ind" aria-hidden="true"></span>` +
  `<a class="pill" href="#" data-nav="all">All</a>` +
  SUBJECTS.map(s => `<a class="pill" href="#${s.slug}" data-nav="${s.key}"><i class="dot" style="background:rgb(${s.rgb})"></i>${esc(s.short)}</a>`).join("");

window.addEventListener("hashchange", route);
window.addEventListener("scroll", () => document.querySelector(".topbar").classList.toggle("scrolled", window.scrollY > 6), { passive: true });
window.addEventListener("load", () => placeIndicator(true));
if ("ResizeObserver" in window) new ResizeObserver(() => placeIndicator(true)).observe(pillsEl);
refreshStars();

// direct launch with ?code=PHY-01-01 still works
if (!location.hash) {
  let c = null;
  try { c = new URLSearchParams(location.search).get("code"); } catch {}
  if (c) go(normalizeCode(c)); else route();
} else {
  route();
}
})();
