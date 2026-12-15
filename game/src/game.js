// Pixel Office — Spot the Difference.
// Game state, input (mouse + keyboard lens), timer pressure, combo scoring,
// hints, particles and the side-by-side panel rendering.

import { LEVELS, DIFFERENCES, PANEL } from "./levels.js";
import { drawOffice } from "./scenes.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const els = Object.fromEntries(
  ["levelText", "remainText", "foundText", "scoreText", "comboText", "timeText",
   "timerBar", "hintBtn", "hintCount", "pauseBtn", "restartBtn", "overlay",
   "overlayBadge", "overlayTitle", "overlayText", "overlayBtn", "overlayTiny",
   "toast", "dots", "message"].map((id) => [id, document.getElementById(id)]),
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
  hintsLeft: 3,
  timeLeft: 90,
  hintId: null,
  hintUntil: 0,
  shakeUntil: 0,
  lens: { panel: 0, x: 300, y: 260, visible: false },
  particles: [],
  ripples: [],
  toastTimer: 0,
  lastTickSecond: -1,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.filter((id) => !state.found.has(id));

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
  els.comboText.textContent = `×${state.combo}`;
  els.hintCount.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = state.screen !== "playing" || state.hintsLeft <= 0;
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  els.timeText.textContent = `${secs}s`;
  els.timerBar.style.width = `${Math.max(0, (state.timeLeft / lv.seconds) * 100)}%`;
  els.timerBar.classList.toggle("low", state.timeLeft <= 15 && state.screen === "playing");
  els.dots.innerHTML = lv.diffs
    .map((id) => `<i class="${state.found.has(id) ? "found" : ""}"></i>`)
    .join("");
  els.pauseBtn.textContent = state.screen === "paused" ? "Resume" : "Pause";
}

function showOverlay({ badge, title, text, button, tiny }) {
  els.overlayBadge.textContent = badge;
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayBtn.textContent = button;
  els.overlayTiny.textContent = tiny;
  els.overlay.classList.remove("hidden");
}
function hideOverlay() { els.overlay.classList.add("hidden"); }

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 1;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.timeLeft = level().seconds;
  state.hintId = null;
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
  state.lastFindAt = now;
  state.found.add(id);
  state.foundAt.set(id, now);
  const gained = 100 * state.combo;
  state.score += gained;
  const d = DIFFERENCES[id];
  burst(panel === 0 ? PANEL.leftX : PANEL.rightX, d.x, d.y);
  burst(panel === 0 ? PANEL.rightX : PANEL.leftX, d.x, d.y);
  sfx.found(state.combo);
  toast(`✓ Found! +${gained}${state.combo > 1 ? `  combo ×${state.combo}` : ""}`);
  say(`${d.label}. ${remaining().length} still hiding.`);
  if (state.hintId === id) state.hintId = null;
  syncHud();
  if (remaining().length === 0) levelCleared();
}

function levelCleared() {
  const timeBonus = Math.ceil(state.timeLeft) * 10;
  state.score += timeBonus;
  if (state.levelIndex === LEVELS.length - 1) {
    state.screen = "win";
    sfx.win();
    const stars = state.score >= 5200 ? "★★★" : state.score >= 3800 ? "★★☆" : "★☆☆";
    showOverlay({
      badge: "OFFICE FULLY INSPECTED",
      title: `You found them all! ${stars}`,
      text: `Every mug, moon and missing bow accounted for. Final score ${state.score} (including +${timeBonus} time bonus). The cat approves.`,
      button: "▶ Play again",
      tiny: "Try for a faster clear to raise your combo and stars.",
    });
  } else {
    state.screen = "clear";
    sfx.levelClear();
    showOverlay({
      badge: `LEVEL ${state.levelIndex + 1} CLEAR`,
      title: "Sharp eyes! 🎉",
      text: `All ${level().diffs.length} differences found with ${Math.ceil(state.timeLeft)}s to spare (+${timeBonus} time bonus). Next: ${LEVELS[state.levelIndex + 1].name} — ${LEVELS[state.levelIndex + 1].diffs.length} differences, ${LEVELS[state.levelIndex + 1].seconds} seconds.`,
      button: `▶ Start level ${state.levelIndex + 2}`,
      tiny: LEVELS[state.levelIndex + 1].intro,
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

function guess(panel, x, y) {
  if (state.screen !== "playing") return;
  const scale = level().radiusScale;
  let best = null;
  let bestDist = Infinity;
  for (const id of remaining()) {
    const d = DIFFERENCES[id];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * scale && dist < bestDist) { best = id; bestDist = dist; }
  }
  if (best) {
    markFound(best, panel);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 3);
    state.shakeUntil = performance.now() + 320;
    state.ripples.push({ panel, x, y, at: performance.now(), bad: true });
    sfx.wrong();
    toast("✗ Not there — −3s");
    say("That spot is identical on both sides. Keep scanning…");
    syncHud();
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.screen !== "playing" || state.hintsLeft <= 0) return;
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
  drawOffice(ctx, level(), changed);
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
  ctx.fillText(left === 1 ? "1 difference remaining" : `${left} differences remaining`, 1254, 38);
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

// ---------- screenshot staging (real game states, frozen timer) ----------
function stageShot() {
  const setups = {
    cover:    { level: 0, found: 2, time: 64, score: 300, combo: 2 },
    hunt:     { level: 1, found: 3, time: 47, score: 950, combo: 3 },
    hint:     { level: 2, found: 4, time: 38, score: 1750, combo: 2, hint: true },
    midnight: { level: 3, found: 5, time: 29, score: 2900, combo: 4 },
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
  if (setup.hint) {
    state.hintsLeft = 1;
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
  syncHud();
}
requestAnimationFrame(frame);
