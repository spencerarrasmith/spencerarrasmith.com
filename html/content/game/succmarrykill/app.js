// Succ Marry Kill — a daily history puzzle, plus a Practice mode.
//
// Daily:    everyone gets the same six cards, from data/schedule.json.
//           A new puzzle starts at midnight MST (UTC-7) all year round.
//           Progress and stats are saved in localStorage.
// Practice: index.html?mode=practice deals a random six on every load or
//           "New set". Nothing is saved.

const NUM_QUESTIONS = 6;
const MST_OFFSET_MS = 7 * 3_600_000;           // MST is UTC-7; no daylight saving
const DAY_MS = 86_400_000;
const CATEGORIES = ["succeed", "marry", "kill"];
const EMOJI = { correct: "🟩", close: "🟨", missed: "🟥" };
const CATEGORY = {
  succeed: { tag: "Succ",  ask: "Who succeeded them?" },
  marry:   { tag: "Marry", ask: "Who married them?" },
  kill:    { tag: "Kill",  ask: "Who killed them?" },
};
const MODE = new URLSearchParams(location.search).get("mode") === "practice" ? "practice" : "daily";

// Per-question state: { result: null | "correct" | "close" | "missed", guess }
let state = [];
let puzzle = null;   // { key, number, questions }

// ── Data ──────────────────────────────────────────────
// A single-file build embeds everything as window.EMBEDDED_DATA;
// otherwise the four JSON files are fetched from data/.
async function loadData() {
  if (window.EMBEDDED_DATA) return window.EMBEDDED_DATA;
  const get = async name => {
    const res = await fetch(`data/${name}.json`, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${name}.json: HTTP ${res.status}`);
    return res.json();
  };
  const [succeed, marry, kill, schedule] = await Promise.all(
    [...CATEGORIES, "schedule"].map(get));
  return { succeed, marry, kill, schedule };
}

function allCards(data) {
  return CATEGORIES.flatMap(category =>
    data[category].cards.map(card => ({ ...card, category })));
}

// ── Dates (all in MST) ────────────────────────────────
// "2026-12-14" for the MST calendar day containing `now`
function mstDateKey(now = Date.now()) {
  return new Date(now - MST_OFFSET_MS).toISOString().slice(0, 10);
}

function msUntilNextPuzzle(now = Date.now()) {
  const mst = now - MST_OFFSET_MS;
  return (Math.floor(mst / DAY_MS) + 1) * DAY_MS - mst;
}

function daysBetween(fromKey, toKey) {
  return Math.round((Date.parse(toKey) - Date.parse(fromKey)) / DAY_MS);
}

function formatDateKey(key) {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString(undefined, {
    timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// ── Choosing cards ────────────────────────────────────
function dailyPuzzle(data, key) {
  const cards = new Map(allCards(data).map(c => [c.id, c]));
  const { start, days } = data.schedule;
  const index = Math.max(0, daysBetween(start, key));
  const ids = days[index];
  const questions = ids?.map(id => cards.get(id)).filter(Boolean);
  if (questions?.length === NUM_QUESTIONS) return { key, number: index + 1, questions };
  // Past the end of the schedule (or a card was removed): a repeatable pick for the day
  return { key, number: index + 1, questions: pickSet([...cards.values()], seededRandom(key)) };
}

function practicePuzzle(data) {
  return { key: null, number: null, questions: pickSet(allCards(data)) };
}

// Six cards: at least one of each category, the rest random, no repeated
// person or answer, ordered from most to least famous answer (easy -> hard)
function pickSet(cards, random = Math.random) {
  const deck = shuffle([...cards], random);
  const chosen = [];
  const people = new Set();
  const answers = new Set();
  const take = card => {
    const answer = normalize(card.answers[0]);
    if (people.has(card.person) || answers.has(answer)) return false;
    people.add(card.person);
    answers.add(answer);
    chosen.push(card);
    return true;
  };
  for (const category of CATEGORIES) {
    deck.find(card => card.category === category && take(card));
  }
  for (const card of deck) {
    if (chosen.length >= NUM_QUESTIONS) break;
    if (!chosen.includes(card)) take(card);
  }
  return chosen.sort((a, b) => b.fame - a.fame);
}

function shuffle(arr, random = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Small seeded generator (mulberry32) so a date always gives the same pick
function seededRandom(text) {
  let a = [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 2654435761), 1779033703) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Answer matching ───────────────────────────────────
// "Queen Catherine of Aragón!" -> "catherine of aragon"
// Keep in step with normalize() in data/aliases.py, which dedupes the answer lists.
const CHAR_MAP = { "ł": "l", "ø": "o", "đ": "d", "ß": "ss", "æ": "ae", "œ": "oe", "ı": "i", "ð": "d", "þ": "th" };
const TITLES = new Set(("the king queen emperor empress tsar czar pharaoh prince princess lord lady sir " +
  "pope saint st president general chairman ayatollah mullah sultan caliph shah chancellor premier").split(" "));
const ORDINALS = ("zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth " +
  "thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth").split(" ");
const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };

function roman(tok) {
  if (!/^[ivxlc]+$/.test(tok)) return null;
  let total = 0;
  for (let k = 0; k < tok.length; k++) {
    const v = ROMAN[tok[k]], next = ROMAN[tok[k + 1]];
    total += next > v ? -v : v;
  }
  return total < 40 ? String(total) : null;
}

// "Tsar Nicholas the Second" -> "nicholas 2"; "Lech Wałęsa" -> "lech walesa"
function normalize(s) {
  const toks = s.toLowerCase()
    .replace(/[łøđßæœıðþ]/g, ch => CHAR_MAP[ch])
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(t => t && !TITLES.has(t));
  return toks.map((t, i) => {
    t = t.replace(/^(\d+)(st|nd|rd|th)$/, "$1");
    const ord = ORDINALS.indexOf(t);
    if (ord >= 0) t = String(ord);
    return i > 0 ? (roman(t) ?? t) : t;   // first word stays: "Xi Jinping"
  }).join(" ");
}

function isCorrect(guess, answers) {
  const g = normalize(guess);
  return g.length > 0 && answers.some(a => normalize(a) === g);
}

// ── Saved progress and stats (daily only) ─────────────
// localStorage can be missing or throw (private windows, sandboxes); the game
// still works, it just forgets.
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } },
};
const progressKey = key => `smk:day:${key}`;
const STATS_KEY = "smk:stats";   // { "2026-12-14": { score, close }, ... }

function saveProgress() {
  if (MODE !== "daily") return;
  store.set(progressKey(puzzle.key), state);
}

function recordResult() {
  if (MODE !== "daily") return;
  const history = store.get(STATS_KEY) || {};
  const { score, close } = resultText();
  history[puzzle.key] = { score, close };
  store.set(STATS_KEY, history);
}

function computeStats(todayKey = mstDateKey()) {
  const history = store.get(STATS_KEY) || {};
  const keys = Object.keys(history).sort();
  const played = keys.length;
  const average = played ? keys.reduce((sum, k) => sum + history[k].score, 0) / played : 0;
  let max = 0, run = 0, prev = null;
  for (const k of keys) {
    run = prev && daysBetween(prev, k) === 1 ? run + 1 : 1;
    max = Math.max(max, run);
    prev = k;
  }
  // The streak is still alive if the last game was today or yesterday
  const current = prev && daysBetween(prev, todayKey) <= 1 ? run : 0;
  return { played, average, current, max };
}

function renderStats() {
  const { played, average, current, max } = computeStats();
  document.getElementById("stat-played").textContent = played;
  document.getElementById("stat-average").textContent = played ? average.toFixed(1) : "–";
  document.getElementById("stat-streak").textContent = current;
  document.getElementById("stat-max").textContent = max;
}

// ── Rendering ─────────────────────────────────────────
function renderHeaderInfo() {
  document.querySelectorAll(".mode-tab").forEach(tab =>
    tab.classList.toggle("active", tab.dataset.mode === MODE));
  document.body.dataset.mode = MODE;
  if (MODE === "practice") {
    document.getElementById("puzzle-number").textContent = "Practice";
    document.getElementById("puzzle-date").textContent = "Random cards, not saved";
  } else {
    document.getElementById("puzzle-number").textContent = puzzle ? `Puzzle #${puzzle.number}` : "Puzzle";
    document.getElementById("puzzle-date").textContent = formatDateKey(mstDateKey());
  }
}

function renderProgress() {
  const el = document.getElementById("progress");
  el.replaceChildren(...state.map(s => {
    const dot = document.createElement("span");
    dot.className = "dot" + (s.result ? ` ${s.result}` : "");
    return dot;
  }));
}

// Kill:  "⚔️ · Battle of Hastings · 1066 CE"
// Succ:  "Pope · Vatican City · 1978 CE", or "President of France · 2012 CE"
//        when the office already names the realm
// Marry: "England · 1533 CE"
function metaLine(q) {
  const where = q.event || q.location;
  const parts = q.office
    ? [q.office, officeNamesRealm(q.office, where) ? null : where, q.date]
    : [q.emoji, where, q.date];
  return parts.filter(Boolean).join(" · ");
}

// True when the realm only repeats the office: "Roman Emperor" / "Roman Empire",
// "Queen of England" / "Kingdom of England", "President of France" / "France"
const GENERIC = new Set(["kingdom", "empire", "republic", "united", "states", "state", "people",
  "federal", "democratic", "socialist", "islamic", "ancient", "crown"]);
function officeNamesRealm(office, realm) {
  // lower case, no accents or punctuation, no "the" (normalize() would also drop "King")
  const plain = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ").replace(/\bthe\b/g, " ").replace(/\s+/g, " ").trim();
  const o = plain(office), r = plain(realm);
  const tail = o.split(" of ").pop();   // "king of the united kingdom" -> "united kingdom"
  if (o.includes(r) || (tail !== o && r.includes(tail))) return true;
  const stems = text => text.split(" ").filter(w => w.length >= 5 && !GENERIC.has(w)).map(w => w.slice(0, 5));
  const officeStems = new Set(stems(o));
  return stems(r).some(stem => officeStems.has(stem));
}

function renderQuestions() {
  const list = document.getElementById("questions");
  const tpl = document.getElementById("question-template");
  list.replaceChildren();

  for (let i = 0; i < NUM_QUESTIONS; i++) {
    const frag = tpl.content.cloneNode(true);
    const card = frag.querySelector(".card");
    const q = puzzle?.questions?.[i];
    if (q) {
      card.dataset.cat = q.category;
      const cat = card.querySelector(".q-cat");
      cat.textContent = CATEGORY[q.category].tag;
      cat.classList.add(`c-${q.category}`);
      card.querySelector(".q-person").textContent = q.person;
      card.querySelector(".q-meta").textContent = metaLine(q);
      card.querySelector(".q-input").placeholder = CATEGORY[q.category].ask;
      card.querySelectorAll(".q-input, .q-submit").forEach(el => (el.disabled = false));
      card.querySelector(".q-form").addEventListener("submit", e => {
        e.preventDefault();
        if (state[i].result === "missed") markClose(card, i);   // the "Close enough?" button
        else handleGuess(card, q, i);
      });
      if (state[i].result) showResult(card, q, i, false);   // restored from a saved game
    } else {
      card.querySelector(".q-cat").remove();
    }
    list.appendChild(frag);
  }
}

// ── Game logic ────────────────────────────────────────
// One guess per card. A miss offers an honor-system "Close enough" upgrade.
function handleGuess(card, q, i) {
  const s = state[i];
  if (s.result) return;
  const guess = card.querySelector(".q-input").value;
  if (!normalize(guess)) return;

  s.guess = guess;
  s.result = isCorrect(guess, q.answers) ? "correct" : "missed";
  showResult(card, q, i, true);
  update();
}

function showResult(card, q, i, animate) {
  const s = state[i];
  const how = q.how ? ` · ${q.how}` : "";
  const input = card.querySelector(".q-input");
  if (s.guess) input.value = s.guess;
  const correct = s.result === "correct";
  finishCard(card, s.result, { correct: "Correct", missed: "Missed", close: "Close enough" }[s.result],
    `${correct ? "✓ " : ""}${q.answers[0]}${how}`);
  if (s.result !== "correct") showCloseButton(card, s.result === "missed");
  if (s.result === "missed") {
    if (animate) {
      card.classList.remove("shake");
      void card.offsetWidth; // restart animation
      card.classList.add("shake");
    }
  }
}

// After a miss the Guess button becomes "Close enough?" (honor system).
// It stays in place once used, dimmed, so the card doesn't shift.
function showCloseButton(card, enabled) {
  const btn = card.querySelector(".q-submit");
  btn.textContent = "Close\nenough?";
  btn.classList.add("q-closeable");
  btn.disabled = !enabled;
}

function markClose(card, i) {
  if (state[i].result !== "missed") return;
  state[i].result = "close";
  card.classList.replace("missed", "close");
  card.querySelector(".q-status").textContent = "Close enough";
  showCloseButton(card, false);
  update();
}

function finishCard(card, cls, status, message) {
  card.classList.add(cls);
  card.querySelector(".q-status").textContent = status;
  card.querySelector(".q-feedback").textContent = message;
  card.querySelectorAll(".q-input, .q-submit").forEach(el => (el.disabled = true));
}

function update({ scroll = true } = {}) {
  renderProgress();
  saveProgress();
  if (state.every(x => x.result)) {
    recordResult();
    showResults(scroll);
  }
}

function resultText() {
  const score = state.filter(s => s.result === "correct").length;
  const close = state.filter(s => s.result === "close").length;
  const grid = state.map(s => EMOJI[s.result]).join("");
  return { score, close, grid };
}

function showResults(scroll) {
  const { score, close, grid } = resultText();
  document.getElementById("results-score").textContent =
    `You got ${score} / ${NUM_QUESTIONS}` + (close ? ` (+${close} close)` : "");
  document.getElementById("results-grid").textContent = grid;
  const section = document.getElementById("results");
  section.hidden = false;
  if (scroll) section.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function shareResults(btn) {
  const { score, close, grid } = resultText();
  const label = MODE === "daily" ? `#${puzzle.number}` : "(practice)";
  const extra = close ? ` +${close}🌀` : "";
  try {
    await navigator.clipboard.writeText(`SUCC MARRY KILL ${label} — ${score}/${NUM_QUESTIONS}${extra}\n${grid}`);
    btn.textContent = "Copied!";
  } catch {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => (btn.textContent = "Copy result"), 1500);
}

// ── Chrome ────────────────────────────────────────────
function startCountdown() {
  const el = document.getElementById("countdown");
  const pad = v => String(v).padStart(2, "0");
  const tick = () => {
    const ms = msUntilNextPuzzle();
    if (ms < 1000) return location.reload();   // midnight MST: load the new puzzle
    const s = Math.floor(ms / 1000);
    el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  tick();
  setInterval(tick, 1000);
}

function wireModals() {
  document.querySelectorAll("[data-open]").forEach(btn =>
    btn.addEventListener("click", () => {
      if (btn.dataset.open === "stats-modal") renderStats();
      document.getElementById(btn.dataset.open).showModal();
    }));
  document.querySelectorAll("[data-close]").forEach(btn =>
    btn.addEventListener("click", () => btn.closest("dialog").close()));
}

function newGame(data) {
  puzzle = MODE === "daily" ? dailyPuzzle(data, mstDateKey()) : practicePuzzle(data);
  const saved = MODE === "daily" ? store.get(progressKey(puzzle.key)) : null;
  state = Array.isArray(saved) && saved.length === NUM_QUESTIONS
    ? saved
    : Array.from({ length: NUM_QUESTIONS }, () => ({ result: null }));
  document.getElementById("results").hidden = true;
  renderHeaderInfo();
  renderQuestions();
  renderProgress();
  if (state.every(x => x.result)) showResults(false);
}

// ── Init ──────────────────────────────────────────────
(async function init() {
  wireModals();
  renderHeaderInfo();
  renderProgress();

  let data;
  try {
    data = await loadData();
  } catch (err) {
    console.error(err);
    renderQuestions();   // leaves the "Coming soon" placeholders
    return;
  }

  newGame(data);
  if (MODE === "daily") startCountdown();
  document.getElementById("new-set-btn").addEventListener("click", () => {
    newGame(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  const shareBtn = document.getElementById("share-btn");
  shareBtn.addEventListener("click", () => shareResults(shareBtn));
})();
