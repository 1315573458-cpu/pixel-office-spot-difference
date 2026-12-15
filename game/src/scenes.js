// The pixel-office scene painter. One function draws the whole room;
// `changed` is the set of difference ids whose alternate version this
// panel shows, so the two panels differ exactly where the level says.

const PALETTES = {
  day:       { wall: "#ffe9d6", wallLow: "#ffd9c2", floor: "#c98d5f", floorLine: "#b57a4e", sky: "#aee6ff", skyLow: "#e6f9ff", glow: "rgba(255,214,120,.35)" },
  morning:   { wall: "#fff3d9", wallLow: "#ffe3ba", floor: "#cf9568", floorLine: "#ba7f52", sky: "#bdeaff", skyLow: "#fff6da", glow: "rgba(255,226,140,.45)" },
  afternoon: { wall: "#ffe3c8", wallLow: "#ffcfae", floor: "#c07f52", floorLine: "#a96f43", sky: "#ffd9a0", skyLow: "#fff0d0", glow: "rgba(255,180,90,.4)" },
  rainy:     { wall: "#d9e2ee", wallLow: "#bccadd", floor: "#9a7a5c", floorLine: "#82644a", sky: "#8fa8c4", skyLow: "#c3d2e2", glow: "rgba(180,205,235,.35)" },
  dusk:      { wall: "#e8c8e0", wallLow: "#d3a8cc", floor: "#9c6a52", floorLine: "#86573f", sky: "#ffb28a", skyLow: "#ffe0c0", glow: "rgba(255,150,110,.45)" },
  festival:  { wall: "#ffe0ec", wallLow: "#ffc7dd", floor: "#c98d5f", floorLine: "#b57a4e", sky: "#a8dcff", skyLow: "#ffeef7", glow: "rgba(255,170,210,.45)" },
  evening:   { wall: "#cdb8e2", wallLow: "#b39bd1", floor: "#8f6550", floorLine: "#79543f", sky: "#7a6bb0", skyLow: "#c9a8d8", glow: "rgba(255,190,130,.45)" },
  night:     { wall: "#4a4470", wallLow: "#3c3760", floor: "#6e4f42", floorLine: "#5c4136", sky: "#232a52", skyLow: "#39406e", glow: "rgba(255,214,120,.5)" },
};

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function fill(c, color, x, y, w, h, r = 0) {
  c.fillStyle = color;
  if (r > 0) { rr(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h);
}
function circle(c, color, x, y, r) {
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function line(c, color, x1, y1, x2, y2, w = 3) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function star(c, color, x, y, r) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}
function heart(c, color, x, y, s) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.3, y, x, y + s * 0.9);
  c.fill();
}
function leaf(c, color, x, y, len, angle) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = color;
  c.beginPath(); c.ellipse(0, -len / 2, len * 0.22, len / 2, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawWindow(c, p, changed, mood) {
  fill(c, "#ffffff", 32, 52, 168, 188, 14);
  const grad = c.createLinearGradient(0, 60, 0, 232);
  grad.addColorStop(0, p.sky); grad.addColorStop(1, p.skyLow);
  c.fillStyle = grad; rr(c, 42, 62, 148, 168, 10); c.fill();
  c.save(); rr(c, 42, 62, 148, 168, 10); c.clip();
  if (changed.has("windowSky")) {
    circle(c, "#fff3b0", 116, 112, 26);
    circle(c, p.sky, 130, 102, 23);
    star(c, "#ffffff", 70, 92, 7); star(c, "#ffffff", 158, 150, 6); star(c, "#ffe9a8", 84, 160, 5);
  } else {
    circle(c, "#ffd93d", 116, 112, 27);
    circle(c, "#ffe98a", 116, 112, 20);
    c.fillStyle = "rgba(255,255,255,.9)";
    c.beginPath(); c.ellipse(74, 158, 26, 11, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(150, 182, 30, 12, 0, 0, Math.PI * 2); c.fill();
  }
  // little city rooftops
  const roofs = [[42, 196, 34, 34], [76, 182, 30, 48], [106, 202, 38, 28], [144, 188, 46, 42]];
  for (const [x, y, w, h] of roofs) {
    fill(c, "#8d7bb8", x, y, w, h);
    fill(c, "#ffe9a8", x + 6, y + 8, 6, 8); fill(c, "#ffe9a8", x + w - 13, y + 16, 6, 8);
  }
  if (mood === "rainy") {
    c.strokeStyle = "rgba(230,242,255,.75)"; c.lineWidth = 2.4; c.lineCap = "round";
    for (let i = 0; i < 26; i++) {
      const x = 50 + ((i * 37) % 132), y = 70 + ((i * 53) % 140);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke();
    }
  }
  c.restore();
  line(c, "#ffffff", 116, 62, 116, 230, 7);
  line(c, "#ffffff", 42, 146, 190, 146, 7);
  // curtains
  fill(c, changed.has("curtainColor") ? "#7b61c9" : "#ff8fb5", 30, 48, 26, 196, 12);
  fill(c, "#ff8fb5", 176, 48, 26, 196, 12);
  fill(c, changed.has("curtainColor") ? "#6449ad" : "#f2729c", 38, 48, 5, 196); fill(c, "#f2729c", 188, 48, 5, 196);
  circle(c, changed.has("curtainTie") ? "#43c6ac" : "#ffd93d", 196, 196, 10);
  circle(c, "#ffd93d", 36, 196, 10);
  fill(c, "#e8b48c", 26, 240, 180, 10, 5);
  if (changed.has("windowBird")) {
    // a round little bird on the sill
    c.fillStyle = "#5cb8e6";
    c.beginPath(); c.ellipse(150, 226, 15, 12, 0, 0, Math.PI * 2); c.fill();
    circle(c, "#5cb8e6", 162, 216, 9);
    c.fillStyle = "#dff3ff";
    c.beginPath(); c.ellipse(148, 230, 9, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffb84d";
    c.beginPath(); c.moveTo(170, 216); c.lineTo(179, 219); c.lineTo(170, 222); c.closePath(); c.fill();
    circle(c, "#24304a", 164, 214, 2.2);
    line(c, "#e08a2e", 146, 238, 146, 244, 2.4); line(c, "#e08a2e", 154, 238, 154, 244, 2.4);
  }
}

function drawPosterAndClock(c, changed) {
  fill(c, "#37264f", 224, 52, 108, 124, 10);
  fill(c, "#2b2140", 232, 60, 92, 108, 7);
  circle(c, "#4a4470", 278, 112, 40);
  if (changed.has("posterShape")) {
    circle(c, "#fff3b0", 278, 112, 24);
    circle(c, "#4a4470", 292, 102, 20);
  } else {
    star(c, "#ffd93d", 278, 112, 27);
  }
  star(c, "#ffffff", 248, 82, 6); star(c, "#ffb7d5", 308, 142, 6); star(c, "#8fd8ff", 252, 146, 5);
  fill(c, "#ffd9e8", 252, 156, 52, 6, 3);

  // wall calendar between poster and clock
  fill(c, "#ffffff", 356, 62, 60, 84, 6);
  fill(c, "#ff5d8f", 356, 62, 60, 20, 6);
  circle(c, "#ffffff", 368, 72, 3.4); circle(c, "#ffffff", 404, 72, 3.4);
  c.fillStyle = "#37264f";
  c.font = "900 34px Trebuchet MS, sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(changed.has("calendarDay") ? "16" : "15", 386, 108);
  fill(c, "#e3d5f2", 366, 130, 40, 5, 2.5);

  // little framed photo, top right
  fill(c, "#a06a42", 544, 58, 46, 54, 5);
  fill(c, changed.has("wallPhoto") ? "#ffe0ec" : "#dff3ff", 549, 63, 36, 44, 3);
  if (changed.has("wallPhoto")) {
    heart(c, "#ff5d8f", 567, 88, 11);
  } else {
    circle(c, "#ffd93d", 559, 76, 6);
    c.fillStyle = "#57c785";
    c.beginPath(); c.moveTo(549, 107); c.lineTo(563, 88); c.lineTo(574, 99); c.lineTo(580, 92); c.lineTo(585, 107); c.closePath(); c.fill();
  }

  // clock
  circle(c, changed.has("clockFrame") ? "#ff5d8f" : "#37264f", 500, 100, 50);
  circle(c, "#fffaf0", 500, 100, 43);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(c, "#c9b8e8", 500 + Math.sin(a) * 35, 100 - Math.cos(a) * 35, i % 3 === 0 ? 4 : 2.4);
  }
  const hourA = changed.has("clockTime") ? 4.6 : 2.1;
  const minA = changed.has("clockTime") ? 0.7 : 5.5;
  line(c, "#37264f", 500, 100, 500 + Math.sin(hourA) * 22, 100 - Math.cos(hourA) * 22, 6);
  line(c, "#ff5d8f", 500, 100, 500 + Math.sin(minA) * 32, 100 - Math.cos(minA) * 32, 4);
  circle(c, "#ff5d8f", 500, 100, 5);
}

function drawFairyLights(c, changed) {
  c.strokeStyle = "rgba(55,38,79,.55)"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(8, 16);
  c.quadraticCurveTo(150, 58, 300, 26);
  c.quadraticCurveTo(450, 58, 592, 16);
  c.stroke();
  const colors = ["#ffd93d", "#ff8fb5", "#8fd8ff", "#9bf0c9", "#ffb84d", "#c9a8ff"];
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    const x = 22 + t * 556;
    const y = 24 + Math.sin(t * Math.PI * 2) * -8 + Math.sin(t * Math.PI) * 22;
    let col = colors[i % colors.length];
    if (changed.has("fairyBulb") && i === 8) col = "#ff4d6d";
    circle(c, "rgba(255,240,180,.45)", x, y + 9, 11);
    circle(c, col, x, y + 9, 6);
    fill(c, "#37264f", x - 2, y, 4, 5);
  }
}

function drawBoardAndShelf(c, changed) {
  // whiteboard with sticky notes
  fill(c, "#ffffff", 224, 190, 180, 92, 10);
  fill(c, "#eef6ff", 232, 198, 164, 76, 7);
  line(c, "#b9cfe8", 244, 262, 340, 262, 4);
  const notes = [
    [252, 210, "#ffe08a"], [292, 206, "#ffb7d5"], [334, 212, "#9bf0c9"], [272, 240, "#a8dcff"],
  ];
  notes.forEach(([x, y, col], i) => {
    if (changed.has("stickyNotes") && i === 1) return;
    c.save(); c.translate(x + 15, y + 13); c.rotate(i % 2 ? 0.06 : -0.05);
    fill(c, col, -15, -13, 30, 26, 3);
    line(c, "rgba(55,38,79,.45)", -9, -4, 9, -4, 2.4);
    line(c, "rgba(55,38,79,.35)", -9, 3, 5, 3, 2.4);
    c.restore();
  });
  circle(c, "#ff5d8f", 388, 204, 6);
  if (changed.has("boardHeart")) heart(c, "#ff5d8f", 372, 252, 12);
  else { line(c, "#b9cfe8", 356, 246, 388, 246, 3.4); line(c, "#b9cfe8", 356, 256, 380, 256, 3.4); }

  // shelf with books + tiny plant
  fill(c, "#a06a42", 448, 272, 132, 10, 4);
  fill(c, "#8a5834", 458, 282, 8, 14); fill(c, "#8a5834", 560, 282, 8, 14);
  const books = ["#ff5d8f", "#43c6ac", "#ffd93d", "#7b61c9", "#ff8a5c"];
  books.forEach((col, i) => {
    const use = changed.has("bookSpine") && i === 2 ? "#43c6ac" : col;
    const x = 458 + i * 19;
    fill(c, use, x, 220 - (i % 2) * 6, 16, 52 + (i % 2) * 6, 3);
    fill(c, "rgba(255,255,255,.75)", x + 3, 232 - (i % 2) * 6, 10, 4, 2);
  });
  // tiny shelf plant
  fill(c, "#ff8fb5", 544, 246, 26, 26, 5);
  leaf(c, "#3fae6a", 557, 248, 30, -0.5);
  leaf(c, "#57c785", 557, 248, 34, 0.1);
  leaf(c, "#3fae6a", 557, 248, 28, 0.6);
  if (changed.has("shelfClock")) {
    line(c, "#57c785", 557, 246, 557, 222, 3);
    leaf(c, "#9bf0c9", 557, 224, 16, -0.8);
    leaf(c, "#9bf0c9", 557, 224, 16, 0.8);
    circle(c, "#ffd93d", 557, 214, 5);
  }
}

function drawDesk(c, changed) {
  // desk top + legs
  fill(c, "#b57a4e", 92, 392, 420, 18, 8);
  fill(c, "#96633c", 112, 410, 14, 74); fill(c, "#96633c", 478, 410, 14, 74);
  fill(c, "#a06a42", 404, 410, 92, 58, 6);
  fill(c, "#8a5834", 404, 436, 92, 4);
  circle(c, "#ffd93d", 450, 424, 4); circle(c, "#ffd93d", 450, 452, 4);

  // lamp
  line(c, "#37264f", 152, 392, 152, 352, 6);
  fill(c, "#37264f", 128, 388, 48, 8, 4);
  const shade = changed.has("lampShade") ? "#43c6ac" : "#ffd93d";
  c.fillStyle = shade;
  c.beginPath();
  c.moveTo(126, 352); c.lineTo(140, 318); c.lineTo(164, 318); c.lineTo(178, 352);
  c.closePath(); c.fill();
  circle(c, "rgba(255,240,180,.5)", 152, 352, 26);
  circle(c, "#fff3b0", 152, 350, 8);

  // monitor with code
  fill(c, "#37264f", 238, 284, 168, 102, 12);
  fill(c, "#1d2440", 247, 293, 150, 84, 8);
  fill(c, "#2b3560", 247, 293, 150, 16);
  circle(c, "#ff5d8f", 258, 301, 4); circle(c, "#ffd93d", 270, 301, 4); circle(c, "#43e8b0", 282, 301, 4);
  const codeCols = ["#8fd8ff", "#ffb7d5", "#9bf0c9", "#ffe08a", "#c9a8ff"];
  for (let row = 0; row < 5; row++) {
    let x = 258 + (row % 2) * 14;
    const y = 320 + row * 11;
    for (let seg = 0; seg < 3; seg++) {
      const w = 22 + ((row * 7 + seg * 13) % 26);
      fill(c, codeCols[(row + seg) % codeCols.length], x, y, w, 5, 2.5);
      x += w + 8;
      if (x > 380) break;
    }
  }
  if (changed.has("monitorHeart")) heart(c, "#ff5d8f", 368, 356, 13);
  else fill(c, "#43e8b0", 356, 350, 24, 6, 3);
  fill(c, "#37264f", 312, 386, 20, 8);
  // keyboard
  fill(c, changed.has("keyboardColor") ? "#37264f" : "#fff7ea", 256, 398, 132, 12, 6);
  for (let i = 0; i < 9; i++) fill(c, changed.has("keyboardColor") ? "#8fd8ff" : "#e3d5f2", 264 + i * 13, 402, 9, 4, 2);

  // mug with steam
  const mug = changed.has("mugColor") ? "#43c6ac" : "#ff5d8f";
  fill(c, mug, 434, 352, 32, 34, 7);
  c.strokeStyle = mug; c.lineWidth = 6;
  c.beginPath(); c.arc(470, 369, 10, -1.2, 1.2); c.stroke();
  fill(c, "#6b4226", 437, 355, 26, 7, 3);
  heart(c, "#ffffff", 450, 372, 7);
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.lineCap = "round";
  for (const dx of [-7, 5]) {
    c.beginPath();
    c.moveTo(450 + dx, 344);
    c.bezierCurveTo(444 + dx, 334, 456 + dx, 328, 450 + dx, 318);
    c.stroke();
  }
  // notebook + pencil
  c.save(); c.translate(214, 392); c.rotate(-0.08);
  fill(c, "#ffffff", -26, -6, 52, 14, 3);
  line(c, "#b9cfe8", -20, 0, 18, 0, 2.4);
  c.restore();
  line(c, "#ffd93d", 196, 382, 224, 394, 5);
}

function drawChairCatAndFloor(c, changed) {
  // rug
  c.fillStyle = "#7b61c9";
  c.beginPath(); c.ellipse(300, 478, 218, 38, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#8f76d6";
  c.beginPath(); c.ellipse(300, 478, 178, 29, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#ffb7d5"; c.lineWidth = 5;
  c.beginPath(); c.ellipse(300, 478, 140, 21, 0, 0, Math.PI * 2); c.stroke();
  if (changed.has("rugStripe")) {
    c.strokeStyle = "#ffd93d"; c.lineWidth = 6;
    c.beginPath(); c.ellipse(300, 478, 104, 15, 0, 0, Math.PI * 2); c.stroke();
  }

  if (changed.has("yarnBall")) {
    circle(c, "#ff8fb5", 368, 472, 17);
    c.strokeStyle = "#f2729c"; c.lineWidth = 3;
    c.beginPath(); c.arc(368, 472, 12, 0.4, 2.6); c.stroke();
    c.beginPath(); c.arc(368, 472, 7, 2.2, 5.4); c.stroke();
    c.beginPath(); c.moveTo(382, 482); c.quadraticCurveTo(404, 492, 420, 482); c.stroke();
  }
  if (changed.has("slippers")) {
    for (const dx of [-20, 14]) {
      c.fillStyle = "#ffd93d";
      c.beginPath(); c.ellipse(300 + dx, 504, 17, 8, 0, 0, Math.PI * 2); c.fill();
      fill(c, "#ff8a5c", 300 + dx - 15, 494, 13, 9, 4);
    }
  }

  // chair (front left of desk)
  fill(c, "#4a4470", 160, 398, 84, 78, 20);
  fill(c, changed.has("chairCushion") ? "#ffd93d" : "#ff8fb5", 172, 414, 60, 46, 14);
  heart(c, "rgba(255,255,255,.8)", 202, 438, 10);
  line(c, "#37264f", 202, 476, 202, 494, 7);
  line(c, "#37264f", 176, 498, 228, 498, 7);
  circle(c, "#37264f", 176, 502, 6); circle(c, "#37264f", 228, 502, 6);

  // floor plant on a stool (left)
  fill(c, "#a06a42", 48, 382, 56, 8, 4);
  line(c, "#8a5834", 58, 390, 54, 430, 6); line(c, "#8a5834", 94, 390, 98, 430, 6);
  fill(c, changed.has("plantPotColor") ? "#43c6ac" : "#e2725b", 54, 348, 44, 36, 7);
  fill(c, changed.has("plantPotColor") ? "#35a58d" : "#c95a44", 50, 342, 52, 12, 5);
  leaf(c, "#3fae6a", 76, 346, 52, -0.7);
  leaf(c, "#57c785", 76, 346, 62, -0.15);
  leaf(c, "#3fae6a", 76, 346, 54, 0.45);
  leaf(c, "#2f9457", 76, 346, 42, 0.9);
  if (changed.has("plantFlower")) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      circle(c, "#ff8fb5", 76 + Math.cos(a) * 9, 330 + Math.sin(a) * 9, 7);
    }
    circle(c, "#ffd93d", 76, 330, 6);
  }

  // backpack (right floor)
  fill(c, "#43c6ac", 524, 404, 56, 68, 18);
  fill(c, "#35a58d", 524, 404, 56, 20, 10);
  fill(c, changed.has("backpackPocket") ? "#ff8fb5" : "#ffd93d", 538, 438, 28, 24, 8);
  if (!changed.has("backpackStar")) star(c, "#ffffff", 552, 438, 11);
  line(c, "#2b7a68", 524, 430, 580, 430, 4);

  // sleeping cat on the rug (right)
  c.fillStyle = "#ffb84d";
  c.beginPath(); c.ellipse(494, 462, 46, 24, 0, 0, Math.PI * 2); c.fill();
  circle(c, "#ffb84d", 462, 448, 22);
  c.fillStyle = "#ffb84d";
  c.beginPath(); c.moveTo(446, 436); c.lineTo(448, 418); c.lineTo(462, 430); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(464, 430); c.lineTo(478, 418); c.lineTo(480, 438); c.closePath(); c.fill();
  c.fillStyle = "#ff8fb5";
  c.beginPath(); c.moveTo(450, 432); c.lineTo(451, 424); c.lineTo(458, 430); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(468, 429); c.lineTo(475, 424); c.lineTo(476, 433); c.closePath(); c.fill();
  // closed happy eyes + nose
  c.strokeStyle = "#7a4a1e"; c.lineWidth = 3; c.lineCap = "round";
  c.beginPath(); c.arc(454, 448, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.arc(472, 448, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  circle(c, "#ff8fb5", 463, 455, 3.4);
  // stripes + tail
  line(c, "#e08a2e", 500, 444, 506, 458, 5);
  line(c, "#e08a2e", 518, 448, 522, 462, 5);
  c.strokeStyle = "#ffb84d"; c.lineWidth = 11;
  c.beginPath(); c.moveTo(536, 466); c.quadraticCurveTo(562, 452, 556, 428); c.stroke();
  line(c, "#e08a2e", 554, 438, 560, 444, 5);
  if (!changed.has("catBow")) {
    c.fillStyle = "#ff5d8f";
    c.beginPath(); c.ellipse(484, 430, 10, 6, -0.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(498, 424, 10, 6, 0.6, 0, Math.PI * 2); c.fill();
    circle(c, "#ffd93d", 491, 428, 4.5);
  }
  if (changed.has("catBell")) {
    c.strokeStyle = "#ff5d8f"; c.lineWidth = 6;
    c.beginPath(); c.arc(464, 462, 15, 0.25 * Math.PI, 0.8 * Math.PI); c.stroke();
    circle(c, "#ffd93d", 464, 478, 7);
    circle(c, "#e0a81e", 464, 481, 2.4);
  }
  // "Z z" sleep marks
  c.fillStyle = "rgba(255,255,255,.9)";
  c.font = "900 17px Trebuchet MS, sans-serif";
  c.fillText("z", 436, 424);
  c.font = "900 23px Trebuchet MS, sans-serif";
  c.fillText("Z", 424, 404);
}

export function drawOffice(c, level, changed) {
  const p = PALETTES[level.mood] ?? PALETTES.day;
  // wall + floor
  const wall = c.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, p.wall); wall.addColorStop(0.78, p.wallLow);
  c.fillStyle = wall; c.fillRect(0, 0, 600, 520);
  fill(c, p.floor, 0, 428, 600, 92);
  c.strokeStyle = p.floorLine; c.lineWidth = 3;
  for (let x = -40; x < 640; x += 86) {
    c.beginPath(); c.moveTo(x, 428); c.lineTo(x - 26, 520); c.stroke();
  }
  line(c, p.floorLine, 0, 428, 600, 428, 4);
  // soft window glow
  const glow = c.createRadialGradient(116, 150, 30, 116, 150, 320);
  glow.addColorStop(0, p.glow); glow.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = glow; c.fillRect(0, 0, 600, 520);
  // wall sparkles
  star(c, "rgba(255,255,255,.55)", 356, 70, 6);
  star(c, "rgba(255,255,255,.45)", 424, 150, 5);
  star(c, "rgba(255,255,255,.5)", 66, 292, 5);

  drawFairyLights(c, changed);
  if (level.mood === "festival") {
    // party bunting under the fairy lights
    const cols = ["#ff5d8f", "#ffd93d", "#43c6ac", "#8fd8ff", "#c9a8ff"];
    c.strokeStyle = "rgba(55,38,79,.5)"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(6, 64); c.quadraticCurveTo(300, 118, 594, 64); c.stroke();
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12;
      const x = 6 + t * 588;
      const y = 64 + Math.sin(t * Math.PI) * 40;
      c.fillStyle = cols[i % cols.length];
      c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 26); c.closePath(); c.fill();
    }
  }
  drawWindow(c, p, changed, level.mood);
  drawPosterAndClock(c, changed);
  drawBoardAndShelf(c, changed);
  drawDesk(c, changed);
  drawChairCatAndFloor(c, changed);
}

// ---------- level 9: the server room ----------
function drawRack(c, x, seed) {
  fill(c, "#232946", x, 84, 132, 336, 12);
  fill(c, "#2e3560", x + 8, 92, 116, 320, 8);
  const cols = ["#43e8b0", "#8fd8ff", "#ffd93d", "#ff8fb5"];
  for (let row = 0; row < 6; row++) {
    const y = 104 + row * 52;
    fill(c, "#1a1f3a", x + 16, y, 100, 42, 6);
    for (let i = 0; i < 5; i++) {
      circle(c, cols[(seed + row + i) % cols.length], x + 30 + i * 16, y + 14, 4);
    }
    fill(c, "#3d4678", x + 24, y + 26, 62, 6, 3);
    fill(c, "#232946", x + 92, y + 24, 16, 10, 3);
  }
}

export function drawServer(c, level, changed) {
  const wall = c.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, "#1b1f3d"); wall.addColorStop(0.8, "#252b52");
  c.fillStyle = wall; c.fillRect(0, 0, 600, 520);
  fill(c, "#141830", 0, 428, 600, 92);
  c.strokeStyle = "#2e3560"; c.lineWidth = 3;
  for (let x = -40; x < 640; x += 86) {
    c.beginPath(); c.moveTo(x, 428); c.lineTo(x - 26, 520); c.stroke();
  }
  line(c, "#43e8b0", 0, 428, 600, 428, 3);
  // neon sign
  fill(c, "#10142c", 196, 22, 208, 48, 12);
  c.strokeStyle = changed.has("srvSign") ? "#ff8fb5" : "#43e8b0"; c.lineWidth = 3;
  rr(c, 196, 22, 208, 48, 12); c.stroke();
  c.fillStyle = changed.has("srvSign") ? "#ffb7d5" : "#9bf0c9";
  c.font = "900 30px Trebuchet MS, sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(changed.has("srvSign") ? "♥ CATS ♥" : "ONLINE", 300, 47);
  // warning beacon
  fill(c, "#10142c", 516, 84, 32, 12, 4);
  circle(c, changed.has("srvLight") ? "rgba(67,232,176,.35)" : "rgba(255,77,109,.35)", 532, 70, 24);
  c.fillStyle = changed.has("srvLight") ? "#43e8b0" : "#ff4d6d";
  c.beginPath(); c.arc(532, 84, 15, Math.PI, 0); c.closePath(); c.fill();
  circle(c, "#ffffff", 527, 72, 4);
  // rocket / moon poster on the left wall strip
  fill(c, "#10142c", 36, 104, 60, 92, 8);
  fill(c, "#2b3560", 42, 110, 48, 80, 5);
  if (changed.has("srvPoster")) {
    circle(c, "#fff3b0", 66, 146, 17);
    circle(c, "#2b3560", 76, 138, 14);
    star(c, "#ffffff", 52, 122, 5); star(c, "#ffe9a8", 80, 172, 5);
  } else {
    c.fillStyle = "#ff8fb5";
    c.beginPath(); c.ellipse(66, 146, 11, 22, 0.5, 0, Math.PI * 2); c.fill();
    circle(c, "#dff3ff", 70, 138, 6);
    c.fillStyle = "#ffd93d";
    c.beginPath(); c.moveTo(54, 164); c.lineTo(48, 180); c.lineTo(62, 172); c.closePath(); c.fill();
    star(c, "#ffffff", 50, 120, 5);
  }

  drawRack(c, 104, 0);
  drawRack(c, 234, 2);
  drawRack(c, 364, 1);
  // temperature display on rack 1
  fill(c, "#10142c", 104, 108, 72, 44, 8);
  c.fillStyle = changed.has("srvTemp") ? "#ff8a5c" : "#8fd8ff";
  c.font = "900 26px Trebuchet MS, sans-serif";
  c.fillText(changed.has("srvTemp") ? "27°" : "18°", 140, 131);
  // sticky notes on rack 1
  fill(c, "#ffe08a", 116, 248, 26, 26, 3);
  if (!changed.has("srvSticky")) fill(c, "#ffb7d5", 146, 252, 26, 26, 3);
  // monitor screen on rack 2
  fill(c, "#10142c", 252, 150, 96, 84, 8);
  fill(c, "#1d2440", 258, 156, 84, 72, 5);
  if (changed.has("srvScreen")) {
    heart(c, "#ff5d8f", 300, 196, 24);
  } else {
    c.strokeStyle = "#43e8b0"; c.lineWidth = 4; c.lineJoin = "round";
    c.beginPath();
    c.moveTo(264, 212); c.lineTo(282, 190); c.lineTo(296, 202);
    c.lineTo(312, 176); c.lineTo(336, 186);
    c.stroke();
    line(c, "#3d4678", 264, 220, 336, 220, 3);
  }
  // hanging cable between rack 1 and 2
  c.strokeStyle = changed.has("srvCable") ? "#43c6ac" : "#ff8fb5";
  c.lineWidth = 7; c.lineCap = "round";
  c.beginPath();
  c.moveTo(206, 250);
  c.bezierCurveTo(196, 300, 216, 330, 206, 372);
  c.stroke();
  fill(c, "#ffd93d", 198, 368, 16, 18, 4);
  // cooling fan on rack 3
  circle(c, "#10142c", 452, 196, 42);
  circle(c, "#1d2440", 452, 196, 36);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + 0.4;
    c.save(); c.translate(452, 196); c.rotate(a);
    c.fillStyle = changed.has("srvFan") ? "#ff8fb5" : "#8fd8ff";
    c.beginPath(); c.ellipse(0, -17, 6.5, 14, 0.55, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  circle(c, "#ffd93d", 452, 196, 9);
  // plant on top of rack 3
  fill(c, "#e2725b", 438, 100, 28, 22, 5);
  leaf(c, "#3fae6a", 452, 102, 30, -0.6);
  leaf(c, "#57c785", 452, 102, 36, 0.1);
  leaf(c, "#3fae6a", 452, 102, 28, 0.7);
  if (changed.has("srvPlant")) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      circle(c, "#ff8fb5", 452 + Math.cos(a) * 8, 82 + Math.sin(a) * 8, 6.5);
    }
    circle(c, "#ffd93d", 452, 82, 5.5);
  }
  // crate + mug (bottom left)
  fill(c, "#8a5834", 52, 428, 72, 52, 6);
  line(c, "#6e4525", 52, 454, 124, 454, 4);
  const mug = changed.has("srvMug") ? "#43c6ac" : "#ff5d8f";
  fill(c, mug, 74, 398, 28, 30, 6);
  heart(c, "#ffffff", 88, 414, 6.5);
  // rubber duck on the floor
  if (changed.has("srvDuck")) {
    c.fillStyle = "#ffd93d";
    c.beginPath(); c.ellipse(150, 472, 24, 16, 0, 0, Math.PI * 2); c.fill();
    circle(c, "#ffd93d", 168, 454, 13);
    c.fillStyle = "#ff8a5c";
    c.beginPath(); c.ellipse(181, 457, 8, 5, 0, 0, Math.PI * 2); c.fill();
    circle(c, "#24304a", 171, 450, 2.6);
    c.fillStyle = "#f2c230";
    c.beginPath(); c.ellipse(144, 470, 12, 8, -0.4, 0, Math.PI * 2); c.fill();
  }
  // cardboard box, cat may pop out
  fill(c, "#c98d5f", 416, 452, 104, 54, 6);
  fill(c, "#b57a4e", 416, 452, 104, 16, 6);
  line(c, "#96633c", 468, 452, 468, 506, 4);
  c.fillStyle = "#a06a42";
  c.beginPath(); c.moveTo(416, 452); c.lineTo(398, 432); c.lineTo(440, 446); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(520, 452); c.lineTo(538, 432); c.lineTo(496, 446); c.closePath(); c.fill();
  if (changed.has("srvCat")) {
    circle(c, "#ffb84d", 468, 438, 24);
    c.fillStyle = "#ffb84d";
    c.beginPath(); c.moveTo(450, 426); c.lineTo(452, 406); c.lineTo(466, 420); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(472, 420); c.lineTo(486, 406); c.lineTo(488, 428); c.closePath(); c.fill();
    c.fillStyle = "#ff8fb5";
    c.beginPath(); c.moveTo(454, 422); c.lineTo(455, 414); c.lineTo(461, 420); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(477, 419); c.lineTo(483, 414); c.lineTo(484, 423); c.closePath(); c.fill();
    circle(c, "#24304a", 459, 438, 3); circle(c, "#24304a", 477, 438, 3);
    circle(c, "#ff8fb5", 468, 445, 3.6);
    c.fillStyle = "#ffb84d";
    c.beginPath(); c.ellipse(438, 456, 13, 9, 0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(498, 456, 13, 9, -0.5, 0, Math.PI * 2); c.fill();
  }
  void level;
}

// ---------- level 10: rooftop night ----------
export function drawRooftop(c, level, changed) {
  const sky = c.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, "#1c2150"); sky.addColorStop(0.62, "#3a3a75"); sky.addColorStop(1, "#5a4a86");
  c.fillStyle = sky; c.fillRect(0, 0, 600, 520);
  for (let i = 0; i < 40; i++) {
    const x = (i * 83) % 592 + 4, y = (i * 47) % 210 + 8;
    star(c, i % 3 ? "rgba(255,255,255,.8)" : "#ffe9a8", x, y, i % 4 === 0 ? 5 : 3);
  }
  // moon
  circle(c, "rgba(255,243,176,.25)", 498, 88, 52);
  circle(c, "#fff3b0", 498, 88, 34);
  if (changed.has("roofMoon")) circle(c, "#262a5e", 516, 76, 29);
  else { circle(c, "#f2df9a", 486, 78, 7); circle(c, "#f2df9a", 508, 100, 5); }
  // UFO visitor
  if (changed.has("roofUfo")) {
    circle(c, "rgba(155,240,201,.3)", 148, 132, 34);
    c.fillStyle = "#9bf0c9";
    c.beginPath(); c.ellipse(148, 108, 44, 15, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#dff3ff";
    c.beginPath(); c.ellipse(148, 98, 24, 15, 0, Math.PI, 0); c.closePath(); c.fill();
    circle(c, "#57c785", 148, 96, 8);
    for (const dx of [-30, -10, 10, 30]) circle(c, "#ffd93d", 148 + dx, 112, 4);
    c.fillStyle = "rgba(255,243,176,.35)";
    c.beginPath(); c.moveTo(132, 120); c.lineTo(164, 120); c.lineTo(180, 168); c.lineTo(116, 168); c.closePath(); c.fill();
  }
  // string lights
  c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(6, 34); c.quadraticCurveTo(300, 96, 594, 34); c.stroke();
  const bulbCols = ["#ffd93d", "#ff8fb5", "#8fd8ff", "#9bf0c9"];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = 6 + t * 588;
    const y = 34 + Math.sin(t * Math.PI) * 44;
    let col = bulbCols[i % bulbCols.length];
    if (changed.has("roofLights") && i === 6) col = "#ff4d6d";
    circle(c, "rgba(255,240,180,.4)", x, y + 8, 10);
    circle(c, col, x, y + 8, 5.5);
  }
  // skyline
  const towers = [[0, 210, 74, 190], [70, 168, 62, 232], [128, 232, 84, 168], [208, 186, 66, 214],
                  [270, 150, 58, 250], [324, 218, 78, 182], [398, 178, 64, 222], [458, 236, 70, 164], [524, 196, 76, 204]];
  towers.forEach(([x, y, w, h], ti) => {
    fill(c, ti % 2 ? "#2b2f5e" : "#23274f", x, y, w, h);
    for (let wy = y + 16; wy < y + h - 14; wy += 26) {
      for (let wx = x + 10; wx < x + w - 12; wx += 20) {
        const lit = ((wx * 7 + wy * 13 + ti) % 5) < 3;
        fill(c, lit ? "#ffe9a8" : "#3d4678", wx, wy, 10, 13, 2);
      }
    }
  });
  // heart window on the left tower
  if (changed.has("roofWindow")) {
    fill(c, "#2b2f5e", 98, 286, 40, 40, 4);
    heart(c, "#ff5d8f", 118, 306, 14);
  }
  // neon sign on the middle tower
  fill(c, "#171a38", 238, 188, 116, 46, 10);
  c.strokeStyle = changed.has("roofNeon") ? "#ff8fb5" : "#8fd8ff"; c.lineWidth = 3;
  rr(c, 238, 188, 116, 46, 10); c.stroke();
  c.fillStyle = changed.has("roofNeon") ? "#ffb7d5" : "#aee6ff";
  c.font = "900 27px Trebuchet MS, sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(changed.has("roofNeon") ? "MEOW" : "OPEN", 296, 212);
  // water tower (right)
  line(c, "#4a3a63", 428, 300, 440, 238, 7); line(c, "#4a3a63", 484, 300, 472, 238, 7);
  fill(c, "#7a5a8f", 420, 168, 72, 72, 10);
  c.fillStyle = "#5a4470";
  c.beginPath(); c.moveTo(414, 170); c.lineTo(456, 136); c.lineTo(498, 170); c.closePath(); c.fill();
  line(c, "#4a3a63", 420, 196, 492, 196, 4); line(c, "#4a3a63", 420, 218, 492, 218, 4);
  line(c, "#e3d5f2", 456, 136, 456, 112, 4);
  c.fillStyle = changed.has("roofTower") ? "#43c6ac" : "#ff5d8f";
  c.beginPath(); c.moveTo(456, 112); c.lineTo(482, 119); c.lineTo(456, 127); c.closePath(); c.fill();
  // antenna + dish (far right)
  line(c, "#c9b8e8", 540, 330, 540, 238, 5);
  line(c, "#c9b8e8", 520, 262, 560, 262, 4);
  line(c, "#c9b8e8", 526, 286, 554, 286, 4);
  circle(c, changed.has("roofAntenna") ? "rgba(67,232,176,.4)" : "rgba(255,77,109,.4)", 540, 232, 16);
  circle(c, changed.has("roofAntenna") ? "#43e8b0" : "#ff4d6d", 540, 232, 7);
  c.fillStyle = "#e3d5f2";
  c.beginPath(); c.ellipse(566, 306, 22, 10, -0.7, 0, Math.PI * 2); c.fill();

  // rooftop floor + railing
  fill(c, "#3d3560", 0, 400, 600, 120);
  fill(c, "#4a4272", 0, 400, 600, 14);
  c.strokeStyle = "#c9b8e8"; c.lineWidth = 5; c.lineCap = "round";
  line(c, "#c9b8e8", 0, 356, 600, 356, 6);
  line(c, "#8f76d6", 0, 384, 600, 384, 4);
  for (let x = 24; x < 600; x += 48) line(c, "#8f76d6", x, 356, x, 400, 4);
  // telescope (left)
  line(c, "#37264f", 206, 430, 186, 478, 7);
  line(c, "#37264f", 206, 430, 228, 478, 7);
  line(c, "#37264f", 206, 430, 206, 480, 7);
  c.save(); c.translate(206, 404); c.rotate(changed.has("roofTelescope") ? -0.85 : -0.45);
  fill(c, "#ffd93d", -14, -52, 28, 62, 10);
  fill(c, "#ff8a5c", -14, -52, 28, 14, 7);
  fill(c, "#37264f", -8, 8, 16, 16, 5);
  c.restore();
  if (changed.has("roofTelescope")) star(c, "#ffe9a8", 158, 330, 10);
  // planter (bottom left)
  fill(c, "#a06a42", 44, 452, 88, 40, 8);
  leaf(c, "#3fae6a", 66, 456, 40, -0.6);
  leaf(c, "#57c785", 88, 456, 46, 0);
  leaf(c, "#3fae6a", 110, 456, 38, 0.6);
  if (changed.has("roofPlant")) {
    for (const fx of [62, 88, 114]) {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        circle(c, "#ff8fb5", fx + Math.cos(a) * 7, 428 + Math.sin(a) * 7, 6);
      }
      circle(c, "#ffd93d", fx, 428, 5);
    }
  }
  // cat sitting on the railing, scarf when changed
  c.fillStyle = "#ffb84d";
  c.beginPath(); c.ellipse(362, 338, 26, 20, 0, 0, Math.PI * 2); c.fill();
  circle(c, "#ffb84d", 362, 310, 18);
  c.beginPath(); c.moveTo(348, 300); c.lineTo(350, 284); c.lineTo(362, 296); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(364, 296); c.lineTo(376, 284); c.lineTo(378, 302); c.closePath(); c.fill();
  c.fillStyle = "#ff8fb5";
  c.beginPath(); c.moveTo(351, 297); c.lineTo(352, 290); c.lineTo(358, 296); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(368, 295); c.lineTo(374, 290); c.lineTo(375, 298); c.closePath(); c.fill();
  circle(c, "#24304a", 355, 310, 2.8); circle(c, "#24304a", 369, 310, 2.8);
  circle(c, "#ff8fb5", 362, 316, 3.2);
  c.strokeStyle = "#ffb84d"; c.lineWidth = 10;
  c.beginPath(); c.moveTo(386, 346); c.quadraticCurveTo(410, 340, 406, 316); c.stroke();
  if (changed.has("roofCat")) {
    fill(c, "#ff5d8f", 342, 322, 40, 12, 6);
    fill(c, "#f2729c", 372, 330, 12, 30, 5);
    line(c, "#ffd93d", 372, 348, 384, 348, 4);
  }
  // picnic blanket + cake (bottom right)
  c.fillStyle = "#ff8fb5";
  c.beginPath(); c.ellipse(472, 478, 92, 30, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffb7d5";
  c.beginPath(); c.ellipse(472, 478, 64, 20, 0, 0, Math.PI * 2); c.fill();
  if (changed.has("roofCake")) {
    fill(c, "#ffffff", 446, 452, 52, 22, 6);
    fill(c, "#ff8fb5", 446, 452, 52, 9, 5);
    fill(c, "#fff7ea", 454, 434, 36, 20, 6);
    circle(c, "#ff4d6d", 472, 430, 7);
    line(c, "#57c785", 472, 424, 478, 416, 3);
  } else {
    fill(c, "#43c6ac", 458, 448, 28, 26, 6);
    heart(c, "#ffffff", 472, 462, 7);
  }
  void level;
}

export function drawScene(c, level, changed) {
  if (level.scene === "server") return drawServer(c, level, changed);
  if (level.scene === "rooftop") return drawRooftop(c, level, changed);
  return drawOffice(c, level, changed);
}
