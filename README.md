# Pixel Office — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1315573458-cpu/pixel-office-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1315573458-cpu/pixel-office-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A cozy spot-the-difference game set in a pixel office, built for the
[make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
"Make the best spot the difference game" bounty.

Two near-identical offices sit side by side. Click a difference on either
picture to mark it on both. Eight shifts — Day Shift, Tea Break, Afternoon
Focus, Rainy Window, Evening Glow, Office Party, Late Meeting and Midnight
Deadline — hold 67 differences in total, rising from 5 to 11 per shift while
the light, weather and click radius tighten. Fast finds build a streak
multiplier with floating score popups and confetti; wrong clicks cost
3 seconds and 25 points; hints sparkle around one hiding place but cool
down for 8 seconds. Every shift awards up to three stars (flawless play
earns all three), and the shift-select grid remembers your stars between
visits. Play with mouse, or move the golden lens with the arrow keys and
mark with Enter (H hint, P pause, R restart).

## Play

Open `game/index.html` in a desktop browser — it runs fully offline from
its own static files, no build step and no network requests. Or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` plus `src/` modules:
  `levels.js` difference definitions, `scenes.js` the office painter,
  `audio.js` synthesized sound effects, `game.js` state and input)
- `screenshots/` — four real renders of the game
- `main.ts` — hand-in program that copies the game out and writes the dossier
- `vendor/makefun-game.ts` — the competition kit library, copied unchanged

MIT licensed. All art is drawn in code; all sounds are synthesized.
