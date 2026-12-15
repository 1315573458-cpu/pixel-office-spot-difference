// Level definitions: each difference knows where it hides and what to call it
// once found. The scene painter (scenes.js) draws the "changed" version of
// every difference listed for the level on the right-hand panel.
// 10 scenes, 90 differences total. Click radius stays generous on every
// level; difficulty comes from subtler changes, never from stingy hitboxes.

export const DIFFERENCES = {
  clockTime:    { x: 500, y: 100, r: 48, label: "The clock tells a different time" },
  clockFrame:   { x: 500, y: 56,  r: 30, label: "The clock frame changed colour" },
  posterShape:  { x: 278, y: 112, r: 44, label: "The poster star became a moon" },
  calendarDay:  { x: 386, y: 104, r: 38, label: "The calendar flipped to another day" },
  wallPhoto:    { x: 566, y: 84,  r: 32, label: "The little photo changed its picture" },
  windowSky:    { x: 116, y: 112, r: 56, label: "Sun on one side, moon on the other" },
  windowBird:   { x: 150, y: 228, r: 32, label: "A bird landed on the windowsill" },
  curtainTie:   { x: 196, y: 196, r: 34, label: "The curtain tie changed colour" },
  curtainColor: { x: 43,  y: 140, r: 36, label: "One curtain changed colour" },
  fairyBulb:    { x: 392, y: 40,  r: 34, label: "One fairy-light bulb changed colour" },
  stickyNotes:  { x: 314, y: 232, r: 44, label: "A sticky note went missing" },
  boardHeart:   { x: 372, y: 252, r: 32, label: "Someone doodled a heart on the board" },
  bookSpine:    { x: 508, y: 242, r: 40, label: "One book spine changed colour" },
  shelfClock:   { x: 556, y: 206, r: 30, label: "The tiny shelf plant grew a sprout" },
  lampShade:    { x: 152, y: 344, r: 42, label: "The lamp shade changed colour" },
  monitorHeart: { x: 322, y: 332, r: 50, label: "A heart appeared on the screen" },
  keyboardColor:{ x: 322, y: 404, r: 34, label: "The keyboard changed colour" },
  mugColor:     { x: 450, y: 362, r: 32, label: "The mug changed colour" },
  plantFlower:  { x: 76,  y: 338, r: 38, label: "A flower bloomed on the plant" },
  plantPotColor:{ x: 76,  y: 366, r: 32, label: "The plant pot changed colour" },
  chairCushion: { x: 202, y: 442, r: 40, label: "The chair cushion changed colour" },
  rugStripe:    { x: 298, y: 478, r: 56, label: "The rug gained a stripe" },
  yarnBall:     { x: 368, y: 472, r: 34, label: "A ball of yarn rolled onto the rug" },
  slippers:     { x: 300, y: 502, r: 34, label: "A pair of slippers appeared" },
  catBow:       { x: 494, y: 452, r: 38, label: "The cat lost its bow" },
  catBell:      { x: 464, y: 472, r: 30, label: "The cat gained a collar bell" },
  backpackStar: { x: 552, y: 438, r: 38, label: "The backpack star vanished" },
  backpackPocket:{ x: 552, y: 460, r: 30, label: "The backpack pocket changed colour" },
  // --- server room (level 9) ---
  srvSign:    { x: 300, y: 46,  r: 42, label: "The neon sign now says CATS" },
  srvLight:   { x: 532, y: 72,  r: 34, label: "The warning beacon turned green" },
  srvTemp:    { x: 140, y: 132, r: 38, label: "The temperature jumped to 27 degrees" },
  srvScreen:  { x: 300, y: 196, r: 50, label: "The monitor graph became a heart" },
  srvCable:   { x: 206, y: 308, r: 38, label: "The hanging cable changed colour" },
  srvSticky:  { x: 128, y: 262, r: 36, label: "A sticky note vanished from the rack" },
  srvFan:     { x: 452, y: 196, r: 44, label: "The cooling fan blades turned pink" },
  srvPlant:   { x: 452, y: 108, r: 34, label: "The rack-top plant bloomed" },
  srvDuck:    { x: 150, y: 468, r: 36, label: "A rubber duck is debugging the floor" },
  srvMug:     { x: 88,  y: 424, r: 34, label: "The mug on the crate changed colour" },
  srvCat:     { x: 468, y: 458, r: 46, label: "The office cat popped out of the box" },
  srvPoster:  { x: 66,  y: 150, r: 36, label: "The rocket poster became a moon poster" },
  // --- rooftop night (level 10) ---
  roofMoon:   { x: 498, y: 88,  r: 46, label: "The full moon became a crescent" },
  roofUfo:    { x: 148, y: 108, r: 46, label: "A tiny UFO came to visit" },
  roofLights: { x: 300, y: 66,  r: 36, label: "One string-light bulb changed colour" },
  roofNeon:   { x: 296, y: 214, r: 48, label: "The neon sign now says MEOW" },
  roofWindow: { x: 118, y: 304, r: 42, label: "One lit window became a heart" },
  roofTower:  { x: 452, y: 196, r: 38, label: "The water-tower flag changed colour" },
  roofAntenna:{ x: 540, y: 268, r: 36, label: "The antenna light turned green" },
  roofTelescope:{ x: 206, y: 386, r: 44, label: "The telescope found a new star" },
  roofCat:    { x: 362, y: 352, r: 42, label: "The cat put on a scarf" },
  roofPlant:  { x: 88,  y: 444, r: 38, label: "The planter flowers bloomed" },
  roofCake:   { x: 472, y: 462, r: 40, label: "A cake appeared on the picnic blanket" },
};

export const LEVELS = [
  {
    name: "Day Shift", mood: "day", seconds: 90, hints: 3,
    diffs: ["clockTime", "mugColor", "posterShape", "catBow", "plantFlower"],
    intro: "Morning in the pixel office. Five little changes to find.",
  },
  {
    name: "Tea Break", mood: "morning", seconds: 90, hints: 3,
    diffs: ["calendarDay", "windowBird", "keyboardColor", "yarnBall", "curtainColor", "plantPotColor", "boardHeart"],
    intro: "Tea's poured, someone's been rearranging. Seven to find.",
  },
  {
    name: "Afternoon Focus", mood: "afternoon", seconds: 85, hints: 3,
    diffs: ["windowSky", "bookSpine", "stickyNotes", "lampShade", "rugStripe", "monitorHeart", "fairyBulb", "slippers"],
    intro: "The light shifts and the changes get sneakier. Eight to find.",
  },
  {
    name: "Rainy Window", mood: "rainy", seconds: 85, hints: 2,
    diffs: ["wallPhoto", "catBell", "backpackPocket", "clockFrame", "calendarDay", "mugColor", "chairCushion", "windowBird"],
    intro: "Rain on the glass, quiet room, eight quiet changes.",
  },
  {
    name: "Evening Glow", mood: "dusk", seconds: 80, hints: 2,
    diffs: ["clockTime", "posterShape", "mugColor", "catBow", "bookSpine", "stickyNotes", "chairCushion", "backpackStar", "curtainTie"],
    intro: "Golden hour. Nine changes hide in the warm light.",
  },
  {
    name: "Office Party", mood: "festival", seconds: 80, hints: 2,
    diffs: ["fairyBulb", "boardHeart", "yarnBall", "plantFlower", "keyboardColor", "wallPhoto", "lampShade", "catBell", "rugStripe"],
    intro: "Bunting up, cake somewhere, nine changes in the confetti.",
  },
  {
    name: "Late Meeting", mood: "evening", seconds: 75, hints: 2,
    diffs: ["stickyNotes", "monitorHeart", "calendarDay", "curtainColor", "shelfClock", "slippers", "backpackPocket", "posterShape", "plantPotColor", "clockFrame"],
    intro: "The meeting ran long. Ten small things moved while nobody watched.",
  },
  {
    name: "Midnight Deadline", mood: "night", seconds: 75, hints: 2,
    diffs: ["windowSky", "clockTime", "fairyBulb", "monitorHeart", "lampShade", "plantFlower", "rugStripe", "catBow", "shelfClock", "chairCushion", "backpackStar"],
    intro: "The deadline looms. Eleven changes, one sleepy cat, no mercy.",
  },
  {
    name: "Server Room", mood: "server", scene: "server", seconds: 90, hints: 2,
    diffs: ["srvSign", "srvLight", "srvTemp", "srvScreen", "srvCable", "srvSticky",
            "srvFan", "srvPlant", "srvDuck", "srvMug", "srvCat", "srvPoster"],
    intro: "Downstairs the servers hum. Twelve changes blink in the blue dark.",
  },
  {
    name: "Rooftop Night", mood: "rooftop", scene: "rooftop", seconds: 90, hints: 2,
    diffs: ["roofMoon", "roofUfo", "roofLights", "roofNeon", "roofWindow", "roofTower",
            "roofAntenna", "roofTelescope", "roofCat", "roofPlant", "roofCake"],
    intro: "Up on the roof the city glows. Eleven changes under the moon.",
  },
];

export const TOTAL_DIFFS = LEVELS.reduce((sum, lv) => sum + lv.diffs.length, 0);
export const PANEL = { w: 600, h: 520, leftX: 24, rightX: 656, y: 88 };
