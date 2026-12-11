// Succ Marry Kill — daily puzzle front page.

const NUM_QUESTIONS = 6;
const EPOCH = new Date(2027, 0, 1); // puzzle #1 date; change at launch
const EMOJI = { correct: "🟩", close: "🟨", missed: "🟥" };
const CATEGORY = {
  succeed: { tag: "Succ",  ask: "Who succeeded them?" },
  marry:   { tag: "Marry", ask: "Who married them?" },
  kill:    { tag: "Kill",  ask: "Who killed them?" },
};

// Per-question state: { result: null | "correct" | "close" | "missed" }
let state = [];

// ── Puzzle data ───────────────────────────────────────
// For now every page load deals a brand-new random set from the full deck.
// Later: seed the choice from dateKey so everyone gets the same daily set.
async function loadPuzzle(dateKey) {
  try {
    // A single-file build embeds the deck as window.EMBEDDED_CARDS;
    // otherwise load it from the site
    let data = window.EMBEDDED_CARDS;
    if (!data) {
      const res = await fetch("puzzles/cards.json", { cache: "no-store" });
      if (!res.ok) return null;
      data = await res.json();
    }
    return { id: "random", questions: pickSet(data.cards) };
  } catch {
    return null;
  }
}

// Six cards: at least one of each category, the rest random, no repeated
// person or answer, ordered from most to least famous answer (easy -> hard)
function pickSet(cards, size = NUM_QUESTIONS) {
  const deck = shuffle([...cards]);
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
  for (const category of Object.keys(CATEGORY)) {
    deck.find(card => card.category === category && take(card));
  }
  for (const card of deck) {
    if (chosen.length >= size) break;
    if (!chosen.includes(card)) take(card);
  }
  return chosen.sort((a, b) => b.fame - a.fame);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ── Helpers ───────────────────────────────────────────
function todayKey(d = new Date()) {
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

function puzzleNumber(d = new Date()) {
  const ms = new Date(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH;
  return Math.floor(ms / 86_400_000) + 1;
}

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
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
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

// ── Rendering ─────────────────────────────────────────
function renderHeaderInfo(puzzle) {
  const now = new Date();
  const n = puzzleNumber(now);
  document.getElementById("puzzle-number").textContent =
    puzzle?.id === "random" ? "Practice puzzle" : n > 0 ? `Puzzle #${n}` : "Preview";
  document.getElementById("puzzle-date").textContent =
    now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function renderProgress() {
  const el = document.getElementById("progress");
  el.replaceChildren(...state.map(s => {
    const dot = document.createElement("span");
    dot.className = "dot" + (s.result ? ` ${s.result}` : "");
    return dot;
  }));
}

function renderQuestions(puzzle) {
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
      card.querySelector(".q-meta").textContent = `${q.location} · ${q.date}`;
      card.querySelector(".q-input").placeholder = CATEGORY[q.category].ask;
      card.querySelectorAll(".q-input, .q-submit").forEach(el => (el.disabled = false));
      card.querySelector(".q-form").addEventListener("submit", e => {
        e.preventDefault();
        handleGuess(card, q, i);
      });
      card.querySelector(".q-close").addEventListener("click", () => markClose(card, i));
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

  const how = q.how ? ` · ${q.how}` : "";
  if (isCorrect(guess, q.answers)) {
    s.result = "correct";
    finishCard(card, "correct", "Correct", `✓ ${q.answers[0]}${how}`);
  } else {
    s.result = "missed";
    finishCard(card, "missed", "Missed", `${q.answers[0]}${how}`);
    card.classList.remove("shake");
    void card.offsetWidth; // restart animation
    card.classList.add("shake");
    card.querySelector(".q-close").hidden = false;
  }
  update();
}

function markClose(card, i) {
  if (state[i].result !== "missed") return;
  state[i].result = "close";
  card.classList.replace("missed", "close");
  card.querySelector(".q-status").textContent = "Close enough";
  card.querySelector(".q-close").hidden = true;
  update();
}

function finishCard(card, cls, status, message) {
  card.classList.add(cls);
  card.querySelector(".q-status").textContent = status;
  card.querySelector(".q-feedback").textContent = message;
  card.querySelectorAll(".q-input, .q-submit").forEach(el => (el.disabled = true));
}

function update() {
  renderProgress();
  if (state.every(x => x.result)) showResults();
}

function resultText() {
  const score = state.filter(s => s.result === "correct").length;
  const close = state.filter(s => s.result === "close").length;
  const grid = state.map(s => EMOJI[s.result]).join("");
  return { score, close, grid };
}

function showResults() {
  const { score, close, grid } = resultText();
  document.getElementById("results-score").textContent =
    `You got ${score} / ${NUM_QUESTIONS}` + (close ? ` (+${close} close)` : "");
  document.getElementById("results-grid").textContent = grid;
  const section = document.getElementById("results");
  section.hidden = false;
  section.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function shareResults(btn) {
  const { score, grid } = resultText();
  const label = document.getElementById("puzzle-number").textContent;
  try {
    await navigator.clipboard.writeText(`Succ Marry Kill ${label} — ${score}/${NUM_QUESTIONS}\n${grid}`);
    btn.textContent = "Copied!";
  } catch {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => (btn.textContent = "Copy result"), 1500);
}

// ── Chrome ────────────────────────────────────────────
function startCountdown() {
  const el = document.getElementById("countdown");
  const tick = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const s = Math.floor((midnight - now) / 1000);
    const pad = v => String(v).padStart(2, "0");
    el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  tick();
  setInterval(tick, 1000);
}

function wireModals() {
  document.querySelectorAll("[data-open]").forEach(btn =>
    btn.addEventListener("click", () => document.getElementById(btn.dataset.open).showModal()));
  document.querySelectorAll("[data-close]").forEach(btn =>
    btn.addEventListener("click", () => btn.closest("dialog").close()));
}

// ── Init ──────────────────────────────────────────────
(async function init() {
  state = Array.from({ length: NUM_QUESTIONS }, () => ({ result: null }));
  wireModals();
  startCountdown();
  renderProgress();

  const puzzle = await loadPuzzle(todayKey());
  renderHeaderInfo(puzzle);
  renderQuestions(puzzle);

  const shareBtn = document.getElementById("share-btn");
  shareBtn.addEventListener("click", () => shareResults(shareBtn));
})();