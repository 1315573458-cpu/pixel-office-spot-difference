// Pixel Office — Spot the Difference.
// Game state, input (mouse + keyboard lens), timer pressure, combo scoring,
// hints, particles and the side-by-side panel rendering.

import { LEVELS, DIFFERENCES, PANEL, TOTAL_DIFFS } from "./levels.js";
import { drawScene } from "./scenes.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const els = Object.fromEntries(
  ["levelText", "remainText", "foundText", "scoreText", "comboText", "timeText",
   "timerBar", "hintBtn", "hintCount", "pauseBtn", "restartBtn", "overlay",
   "overlayBadge", "overlayTitle", "overlayText", "overlayBtn", "overlayTiny",
   "toast", "dots", "message", "levelGrid", "overlayExtra", "overlayBtn2"].map((id) => [id, document.getElementById(id)]),
);

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  screen: "menu", // menu | playing | paused | clear | over | win
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 1,
  lastFindAt: 0,
  mistakes: 0,
  clicks: 0,
  bestCombo: 1,
  hintsLeft: 3,
  timeLeft: 90,
  hintId: null,
  hintUntil: 0,
  hintReadyAt: 0,
  hintsUsed: 0,
  floaters: [],
  shakeUntil: 0,
  lens: { panel: 0, x: 300, y: 260, visible: false },
  particles: [],
  ripples: [],
  toastTimer: 0,
  lastTickSecond: -1,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.filter((id) => !state.found.has(id));

const progress = (() => {
  try { return JSON.parse(localStorage.getItem("pixel-office-progress") ?? "{}"); }
  catch { return {}; }
})();
function saveProgress() {
  try { localStorage.setItem("pixel-office-progress", JSON.stringify(progress)); } catch { /* offline file:// may block */ }
}
function starRow(n) {
  return `<span class="stars">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
}
const thumbCache = new Map();
function levelThumb(i) {
  if (!thumbCache.has(i)) {
    const off = document.createElement("canvas");
    off.width = 300; off.height = 260;
    const oc = off.getContext("2d");
    oc.scale(0.5, 0.5);
    drawScene(oc, LEVELS[i], new Set());
    thumbCache.set(i, off.toDataURL("image/jpeg", 0.72));
  }
  return thumbCache.get(i);
}
function totalStars() {
  return LEVELS.reduce((sum, _lv, i) => sum + (progress[i]?.stars ?? 0), 0);
}
function clearedCount() {
  return LEVELS.filter((_lv, i) => (progress[i]?.stars ?? 0) > 0).length;
}
function renderLevelGrid() {
  els.levelGrid.innerHTML = LEVELS.map((lv, i) => {
    const stars = progress[i]?.stars ?? 0;
    return `<button type="button" data-level="${i}"><img alt="" src="${levelThumb(i)}"><b>${i + 1}. ${lv.name}</b><span>${lv.diffs.length} diffs · ${lv.seconds}s</span>${starRow(stars)}</button>`;
  }).join("");
  els.levelGrid.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => startLevel(Number(btn.dataset.level), false));
  });
}
function progressHeader() {
  return `<div class="progressHead">★ ${totalStars()} / ${LEVELS.length * 3} stars &nbsp;·&nbsp; ${clearedCount()} / ${LEVELS.length} scenes cleared &nbsp;·&nbsp; ${TOTAL_DIFFS} differences in all</div>`;
}

function toast(text) {
  els.toast.textContent = text;
  els.toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1500);
}

function say(text) { els.message.textContent = text; }

function syncHud() {
  const lv = level();
  els.levelText.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  els.remainText.textContent = String(remaining().length);
  els.foundText.textContent = `${state.found.size} / ${lv.diffs.length}`;
  els.scoreText.textContent = String(state.score);
  els.comboText.textContent = state.combo > 1 ? `🔥×${state.combo}` : "×1";
  els.hintCount.textContent = String(state.hintsLeft);
  const cooling = performance.now() < state.hintReadyAt;
  els.hintBtn.disabled = state.screen !== "playing" || state.hintsLeft <= 0 || cooling;
  els.hintBtn.firstChild.textContent = cooling
    ? `💡 ${Math.ceil((state.hintReadyAt - performance.now()) / 1000)}s `
    : "💡 Hint ";
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  els.timeText.textContent = `${secs}s`;
  els.timerBar.style.width = `${Math.max(0, (state.timeLeft / lv.seconds) * 100)}%`;
  els.timerBar.classList.toggle("low", state.timeLeft <= 15 && state.screen === "playing");
  els.dots.innerHTML = lv.diffs
    .map((id) => `<i class="${state.found.has(id) ? "found" : ""}"></i>`)
    .join("");
  els.pauseBtn.textContent = state.screen === "paused" ? "Resume" : "Pause";
}

function showOverlay({ badge, title, text, button, tiny, grid = false, extra = "", button2 = null, wide = false }) {
  els.overlayBadge.textContent = badge;
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayBtn.textContent = button;
  els.overlayTiny.textContent = tiny;
  els.overlayExtra.innerHTML = extra;
  els.overlayBtn2.classList.toggle("hiddenBtn", !button2);
  if (button2) els.overlayBtn2.textContent = button2;
  els.levelGrid.classList.toggle("show", grid);
  document.querySelector(".how").style.display =
    state.screen === "menu" ? "" : "none";
  els.overlay.querySelector(".card").classList.toggle("wide", wide || grid);
  if (grid) renderLevelGrid();
  els.overlay.classList.remove("hidden");
}
function hideOverlay() { els.overlay.classList.add("hidden"); }

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 1;
  state.mistakes = 0;
  state.clicks = 0;
  state.bestCombo = 1;
  state.hintsLeft = level().hints;
  state.timeLeft = level().seconds;
  state.hintId = null;
  state.hintReadyAt = 0;
  state.hintsUsed = 0;
  state.floaters = [];
  state.particles = [];
  state.ripples = [];
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  state.screen = "playing";
  hideOverlay();
  say(`${level().name} — ${level().intro}`);
  syncHud();
}

function burst(panelX, x, y) {
  const colors = ["#ffd93d", "#ff8fb5", "#43e8b0", "#8fd8ff", "#ffffff"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    state.particles.push({
      x: panelX + x, y: PANEL.y + y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      life: 0.75, maxLife: 0.75, size: 3 + Math.random() * 4,
      color: colors[i % colors.length],
    });
  }
}

function markFound(id, panel) {
  const now = performance.now();
  state.combo = now - state.lastFindAt < 6000 && state.found.size > 0
    ? Math.min(state.combo + 1, 8) : 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.lastFindAt = now;
  state.found.add(id);
  state.foundAt.set(id, now);
  const gained = 100 * state.combo;
  state.score += gained;
  const d = DIFFERENCES[id];
  burst(panel === 0 ? PANEL.leftX : PANEL.rightX, d.x, d.y);
  burst(panel === 0 ? PANEL.rightX : PANEL.leftX, d.x, d.y);
  sfx.found(state.combo);
  state.floaters.push({ x: (panel === 0 ? PANEL.leftX : PANEL.rightX) + d.x, y: PANEL.y + d.y - d.r, text: `+${gained}`, at: now });
  toast(`✓ Found! +${gained}${state.combo > 1 ? `  streak 🔥×${state.combo}` : ""}`);
  say(`${d.label}. ${remaining().length} still hiding.`);
  if (state.hintId === id) state.hintId = null;
  syncHud();
  if (remaining().length === 0) levelCleared();
}

function starsFor(accuracy) {
  if (accuracy >= 90 && state.hintsUsed === 0) return 3;
  if (accuracy >= 80) return 2;
  return 1;
}
function resultStats(stars, timeBonus) {
  const total = level().diffs.length;
  const accuracy = state.clicks ? Math.round((total / state.clicks) * 100) : 100;
  const big = `<div class="bigStars">${"★".repeat(stars)}<span class="off">${"★".repeat(3 - stars)}</span></div>`;
  const cells = [
    [`${total} / ${total}`, "DIFFERENCES"],
    [`${state.score}`, "SCORE"],
    [`${Math.ceil(state.timeLeft)}s`, "TIME LEFT"],
    [`🔥 ×${state.bestCombo}`, "BEST STREAK"],
    [`${accuracy}%`, "ACCURACY"],
    [`${state.hintsUsed}`, "HINTS USED"],
  ].map(([v, l]) => `<div class="statCell"><b>${v}</b><span>${l}</span></div>`).join("");
  return `${big}<div class="statGrid">${cells}</div><p class="starRule">★ finish &nbsp;·&nbsp; ★★ 80% accuracy &nbsp;·&nbsp; ★★★ 90% accuracy, no hints &nbsp;(+${timeBonus} time bonus)</p>`;
}
function levelCleared() {
  const timeBonus = Math.ceil(state.timeLeft) * 10;
  state.score += timeBonus;
  const accuracy = state.clicks ? (level().diffs.length / state.clicks) * 100 : 100;
  const stars = starsFor(accuracy);
  const prev = progress[state.levelIndex]?.stars ?? 0;
  progress[state.levelIndex] = { stars: Math.max(prev, stars) };
  saveProgress();
  if (state.levelIndex === LEVELS.length - 1) {
    state.screen = "win";
    sfx.win();
    showOverlay({
      badge: "EVERY SCENE INSPECTED",
      title: "You found them all!",
      text: `All ${TOTAL_DIFFS} differences across ${LEVELS.length} scenes accounted for. The cat approves.`,
      button: "▶ Play again",
      button2: "↻ Replay rooftop",
      tiny: "Replay any scene below to chase the missing stars.",
      extra: resultStats(stars, timeBonus) + progressHeader(),
      grid: true,
    });
  } else {
    state.screen = "clear";
    sfx.levelClear();
    const next = LEVELS[state.levelIndex + 1];
    showOverlay({
      badge: `LEVEL ${state.levelIndex + 1} CLEAR · ${level().name.toUpperCase()}`,
      title: "Sharp eyes!",
      text: `Next unlocked: ${next.name} — ${next.diffs.length} differences, ${next.seconds} seconds. ${next.intro}`,
      button: `▶ Next: ${next.name}`,
      button2: "↻ Replay",
      tiny: "",
      extra: resultStats(stars, timeBonus),
    });
  }
  syncHud();
}

function timeUp() {
  state.screen = "over";
  sfx.gameOver();
  const left = remaining().length;
  showOverlay({
    badge: "TIME'S UP",
    title: "The office keeps its secrets…",
    text: `You found ${state.found.size} of ${level().diffs.length} on ${level().name}; ${left} ${left === 1 ? "difference was" : "differences were"} still hiding. Score so far: ${state.score}.`,
    button: `↻ Retry level ${state.levelIndex + 1}`,
    tiny: "Tip: scan in rows — window, wall, desk, floor — and save hints for the last two.",
  });
  syncHud();
}

const CLICK_SCALE = 1.12; // generous and identical on every level
function guess(panel, x, y) {
  if (state.screen !== "playing") return;
  // Re-clicking an already-found difference is free, never a mistake.
  for (const id of state.found) {
    const d = DIFFERENCES[id];
    if (Math.hypot(x - d.x, y - d.y) <= d.r * CLICK_SCALE) {
      toast("✓ Already found that one");
      return;
    }
  }
  state.clicks += 1;
  let best = null;
  let bestDist = Infinity;
  for (const id of remaining()) {
    const d = DIFFERENCES[id];
    const spots = d.alt ? [{ x: d.x, y: d.y }, d.alt] : [{ x: d.x, y: d.y }];
    for (const spot of spots) {
      const dist = Math.hypot(x - spot.x, y - spot.y);
      if (dist <= d.r * CLICK_SCALE && dist < bestDist) { best = id; bestDist = dist; }
    }
  }
  if (best) {
    markFound(best, panel);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.score = Math.max(0, state.score - 10);
    state.timeLeft = Math.max(0, state.timeLeft - 2);
    state.shakeUntil = performance.now() + 320;
    state.ripples.push({ panel, x, y, at: performance.now(), bad: true });
    sfx.wrong();
    toast("✗ Not there — −2s");
    say("That spot is identical on both sides. Keep scanning…");
    syncHud();
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.screen !== "playing" || state.hintsLeft <= 0) return;
  if (performance.now() < state.hintReadyAt) return;
  state.hintReadyAt = performance.now() + 8000;
  state.hintsUsed += 1;
  const left = remaining();
  if (!left.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  sfx.hint();
  say("A hint sparkles around one hiding place… (−50)");
  syncHud();
}

function togglePause() {
  if (state.screen === "playing") {
    state.screen = "paused";
    showOverlay({
      badge: "PAUSED", title: "Tea break ☕",
      text: "The differences will wait. Probably. The cat is still asleep.",
      button: "▶ Keep hunting", tiny: "Press P to resume any time.",
    });
  } else if (state.screen === "paused") {
    state.screen = "playing";
    hideOverlay();
  }
  syncHud();
}

// ---------- rendering ----------
function drawPanel(panelX, label, changed, now) {
  ctx.save();
  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  ctx.translate(panelX + shake, PANEL.y);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL.w, PANEL.h, 18); ctx.clip();
  drawScene(ctx, level(), changed);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL.w, PANEL.h, 18); ctx.stroke();

  // label chip
  ctx.fillStyle = "rgba(43,33,64,.88)";
  ctx.beginPath(); ctx.roundRect(14, 12, label === "ORIGINAL" ? 118 : 104, 30, 15); ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "900 15px Trebuchet MS, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, 14 + (label === "ORIGINAL" ? 59 : 52), 28);

  // found markers: satisfying double ring + check
  for (const id of state.found) {
    const d = DIFFERENCES[id];
    const age = Math.min(1, (now - (state.foundAt.get(id) ?? now)) / 260);
    const pop = 1 + Math.sin(age * Math.PI) * 0.35;
    const r = (d.r * 0.78 + 8) * pop;
    ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#43e8b0";
    ctx.beginPath(); ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 6, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 5);
    ctx.lineTo(d.x + r * 0.72 + 7, d.y - r * 0.72 - 5);
    ctx.stroke();
  }

  // hint pulse
  if (state.hintId && now < state.hintUntil && !state.found.has(state.hintId)) {
    const d = DIFFERENCES[state.hintId];
    const pulse = 1 + Math.sin(now / 130) * 0.14;
    ctx.strokeStyle = "#ffd93d"; ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now / 28;
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 26) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "26px Trebuchet MS, sans-serif";
    ctx.fillText("💡", d.x, d.y - d.r - 34);
  }
  ctx.restore();
}

function drawHeader(now) {
  ctx.fillStyle = "#fff7ea";
  ctx.font = "900 30px Trebuchet MS, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(`Level ${state.levelIndex + 1} · ${level().name}`, 26, 38);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd9e8";
  ctx.font = "800 21px Trebuchet MS, sans-serif";
  const left = remaining().length;
  ctx.fillText(`${left} difference${left === 1 ? "" : "s"} remaining${state.combo > 1 ? `   🔥 streak ×${state.combo}` : ""}`, 1254, 38);
  // centre versus badge
  ctx.fillStyle = "#ff5d8f";
  ctx.beginPath(); ctx.arc(640, PANEL.y + PANEL.h / 2, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 19px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VS", 640, PANEL.y + PANEL.h / 2 + 1);
  void now;
}

function render(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#37264f"); grad.addColorStop(1, "#241b3a");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawHeader(now);
  drawPanel(PANEL.leftX, "ORIGINAL", new Set(), now);
  drawPanel(PANEL.rightX, "CHANGED", new Set(level().diffs), now);

  // wrong-click ripples
  state.ripples = state.ripples.filter((r) => now - r.at < 450);
  for (const r of state.ripples) {
    const t = (now - r.at) / 450;
    const px = (r.panel === 0 ? PANEL.leftX : PANEL.rightX) + r.x;
    ctx.strokeStyle = `rgba(255,77,109,${1 - t})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px, PANEL.y + r.y, 10 + t * 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - t})`; ctx.lineWidth = 4; ctx.lineCap = "round";
    const s = 9;
    ctx.beginPath();
    ctx.moveTo(px - s, PANEL.y + r.y - s); ctx.lineTo(px + s, PANEL.y + r.y + s);
    ctx.moveTo(px + s, PANEL.y + r.y - s); ctx.lineTo(px - s, PANEL.y + r.y + s);
    ctx.stroke();
  }

  // keyboard lens
  if (state.lens.visible && state.screen === "playing") {
    const px = (state.lens.panel === 0 ? PANEL.leftX : PANEL.rightX) + state.lens.x;
    const py = PANEL.y + state.lens.y;
    ctx.strokeStyle = "#ffd93d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px, py, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py, 36, 0, Math.PI * 2); ctx.stroke();
    line2(px - 44, py, px - 18, py); line2(px + 18, py, px + 44, py);
    line2(px, py - 44, px, py - 18); line2(px, py + 18, px, py + 44);
    ctx.fillStyle = "#ffd93d";
    ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  // confetti particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // floating score popups
  state.floaters = state.floaters.filter((f) => now - f.at < 1100);
  ctx.font = "900 26px Trebuchet MS, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const f of state.floaters) {
    const t = (now - f.at) / 1100;
    ctx.globalAlpha = 1 - t;
    ctx.lineWidth = 5; ctx.strokeStyle = "#37264f";
    ctx.strokeText(f.text, f.x, f.y - t * 56);
    ctx.fillStyle = "#ffe08a";
    ctx.fillText(f.text, f.x, f.y - t * 56);
  }
  ctx.globalAlpha = 1;
}
function line2(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// ---------- main loop ----------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === "playing" && !shotMode) {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs >= 1 && secs !== state.lastTickSecond) {
      state.lastTickSecond = secs;
      sfx.tick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; syncHud(); timeUp(); }
    else syncHud();
  }
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  render(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}
canvas.addEventListener("pointerdown", (event) => {
  const { x, y } = canvasPoint(event);
  const localY = y - PANEL.y;
  if (localY < 0 || localY > PANEL.h) return;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) guess(0, x - PANEL.leftX, localY);
  else if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) guess(1, x - PANEL.rightX, localY);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  // Ignore key auto-repeat so holding H/P/R cannot burn hints or flicker pause.
  if (event.repeat && (key === "h" || key === "p" || key === "r")) return;
  if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "r" && state.screen !== "menu") startLevel(state.levelIndex, state.levelIndex > 0);
  else if (key.startsWith("arrow")) {
    event.preventDefault();
    state.lens.visible = true;
    const step = event.shiftKey ? 42 : 18;
    if (key === "arrowleft") state.lens.x -= step;
    if (key === "arrowright") state.lens.x += step;
    if (key === "arrowup") state.lens.y -= step;
    if (key === "arrowdown") state.lens.y += step;
    if (state.lens.x < 0 && state.lens.panel === 1) { state.lens.panel = 0; state.lens.x = PANEL.w - 20; }
    if (state.lens.x > PANEL.w && state.lens.panel === 0) { state.lens.panel = 1; state.lens.x = 20; }
    state.lens.x = Math.max(8, Math.min(PANEL.w - 8, state.lens.x));
    state.lens.y = Math.max(8, Math.min(PANEL.h - 8, state.lens.y));
  } else if ((key === "enter" || key === " ") && state.lens.visible) {
    event.preventDefault();
    guess(state.lens.panel, state.lens.x, state.lens.y);
  }
});

els.hintBtn.addEventListener("click", useHint);
els.pauseBtn.addEventListener("click", togglePause);
els.restartBtn.addEventListener("click", () => {
  if (state.screen !== "menu") startLevel(state.levelIndex, state.levelIndex > 0);
});
els.overlayBtn.addEventListener("click", () => {
  if (state.screen === "menu" || state.screen === "win") startLevel(0, false);
  else if (state.screen === "clear") startLevel(state.levelIndex + 1, true);
  else if (state.screen === "over") startLevel(state.levelIndex, state.levelIndex > 0);
  else if (state.screen === "paused") togglePause();
});

els.overlayBtn2.addEventListener("click", () => {
  if (state.screen === "clear" || state.screen === "win") startLevel(state.levelIndex, state.levelIndex > 0);
});

// ---------- screenshot staging (real game states, frozen timer) ----------
function stageShot() {
  const setups = {
    cover:   { level: 5, found: 4, time: 58, score: 1800, combo: 4 },
    hunt:    { level: 9, found: 4, time: 63, score: 2600, combo: 3, hint: true },
    levels:  { level: 0, found: 0, time: 90, score: 0, combo: 1, menu: true },
    results: { level: 5, found: 9, time: 41, score: 0, combo: 6, results: true },
  };
  const setup = setups[shotMode];
  if (!setup) return false;
  startLevel(setup.level, false);
  const now = performance.now();
  level().diffs.slice(0, setup.found).forEach((id, i) => {
    state.found.add(id);
    state.foundAt.set(id, now - 900 - i * 120);
  });
  state.timeLeft = setup.time;
  state.score = setup.score;
  state.combo = setup.combo;
  state.bestCombo = setup.combo;
  if (setup.menu) {
    state.screen = "menu";
    [3, 3, 2, 3, 2, 3, 1, 2].forEach((stars, i) => { progress[i] = { stars }; });
    showOverlay({
      badge: `A COZY PIXEL HUNT · ${LEVELS.length} SCENES · ${TOTAL_DIFFS} DIFFERENCES`,
      title: "Find every little change",
      text: "Two pictures look almost the same. Click a difference on either one — a mug, a server, a cat in a box. From tea break to a rooftop under the moon.",
      button: "▶ Start level 1",
      tiny: "Fast finds build your streak 🔥 · ★★★ at 90% accuracy with no hints · wrong click −2s",
      extra: progressHeader(),
      grid: true,
    });
    say("Pick a scene, or start from the morning.");
  } else if (setup.results) {
    state.clicks = 10; // 9 found, 1 miss: 90% accuracy, no hints, three stars
    state.hintsUsed = 0;
    state.score = 3650;
    levelCleared();
    say("Office Party cleared — every difference found.");
  } else if (setup.hint) {
    state.hintsLeft = 1;
    state.hintReadyAt = now + 6000;
    state.hintsUsed = 1;
    state.hintId = remaining()[0];
    state.hintUntil = now + 60000;
    say("A hint sparkles around one hiding place… (−50)");
  } else {
    say(`${level().name} — ${remaining().length} differences still hiding. Click either picture!`);
  }
  syncHud();
  return true;
}

if (!stageShot()) {
  state.screen = "menu";
  els.overlayExtra.innerHTML = progressHeader();
  els.levelGrid.classList.add("show");
  els.overlay.querySelector(".card").classList.add("wide");
  renderLevelGrid();
  syncHud();
}
requestAnimationFrame(frame);
