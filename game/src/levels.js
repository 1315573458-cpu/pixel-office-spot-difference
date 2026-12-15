// Level definitions: each difference knows where it hides and what to call it
// once found. The scene painter (scenes.js) draws the "changed" version of
// every difference listed for the level on the right-hand panel.

export const DIFFERENCES = {
  clockTime:    { x: 500, y: 100, r: 48, label: "The clock tells a different time" },
  posterShape:  { x: 278, y: 112, r: 44, label: "The poster star became a moon" },
  windowSky:    { x: 116, y: 112, r: 56, label: "Sun on one side, moon on the other" },
  mugColor:     { x: 450, y: 362, r: 32, label: "The mug changed colour" },
  monitorHeart: { x: 322, y: 332, r: 50, label: "A heart appeared on the screen" },
  catBow:       { x: 494, y: 452, r: 38, label: "The cat lost its bow" },
  plantFlower:  { x: 76,  y: 338, r: 38, label: "A flower bloomed on the plant" },
  bookSpine:    { x: 508, y: 242, r: 40, label: "One book spine changed colour" },
  stickyNotes:  { x: 314, y: 232, r: 44, label: "A sticky note went missing" },
  lampShade:    { x: 152, y: 344, r: 42, label: "The lamp shade changed colour" },
  rugStripe:    { x: 298, y: 478, r: 56, label: "The rug gained a stripe" },
  fairyBulb:    { x: 392, y: 40,  r: 34, label: "One fairy-light bulb changed colour" },
  chairCushion: { x: 202, y: 442, r: 40, label: "The chair cushion changed colour" },
  backpackStar: { x: 552, y: 438, r: 38, label: "The backpack star vanished" },
  curtainTie:   { x: 196, y: 196, r: 34, label: "The curtain tie changed colour" },
  shelfClock:   { x: 556, y: 206, r: 30, label: "The tiny shelf plant grew a sprout" },
};

export const LEVELS = [
  {
    name: "Day Shift",
    mood: "day",
    seconds: 90,
    hints: 3,
    radiusScale: 1.12,
    diffs: ["clockTime", "mugColor", "posterShape", "catBow", "plantFlower"],
    intro: "Morning in the pixel office. Five little changes to find.",
  },
  {
    name: "Afternoon Focus",
    mood: "afternoon",
    seconds: 85,
    hints: 3,
    radiusScale: 1.0,
    diffs: ["windowSky", "bookSpine", "stickyNotes", "lampShade", "rugStripe", "monitorHeart", "fairyBulb"],
    intro: "The light shifts and the changes get sneakier. Seven to find.",
  },
  {
    name: "Evening Glow",
    mood: "dusk",
    seconds: 80,
    hints: 2,
    radiusScale: 0.94,
    diffs: ["clockTime", "posterShape", "mugColor", "catBow", "bookSpine", "stickyNotes", "chairCushion", "backpackStar", "curtainTie"],
    intro: "Golden hour. Nine changes hide in the warm light.",
  },
  {
    name: "Midnight Deadline",
    mood: "night",
    seconds: 75,
    hints: 2,
    radiusScale: 0.88,
    diffs: ["windowSky", "clockTime", "fairyBulb", "monitorHeart", "lampShade", "plantFlower", "rugStripe", "catBow", "shelfClock", "chairCushion", "backpackStar"],
    intro: "The deadline looms. Eleven changes, one sleepy cat, no mercy.",
  },
];

export const PANEL = { w: 600, h: 520, leftX: 24, rightX: 656, y: 88 };
