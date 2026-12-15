# Pixel Office — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1315573458-cpu/pixel-office-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1315573458-cpu/pixel-office-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A cozy spot-the-difference game set in a pixel office, built for the
[make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
"Make the best spot the difference game" bounty.

Two near-identical pictures sit side by side. Click a difference on either
picture to mark it on both. Ten handcrafted scenes hold 90 differences in
total: eight office shifts from Day Shift to Midnight Deadline, then the
Server Room (a rubber duck is debugging the floor; the cat is in a box) and
Rooftop Night (a tiny UFO, a neon MEOW sign, cake on a blanket). Difficulty
comes from subtler changes, never stingier hitboxes — the click radius stays
generous on every level, re-clicking a found difference is free, and a wrong
click costs only 2 seconds. Fast finds build a streak multiplier with
floating score popups and confetti; hints sparkle around one hiding place
but cool down for 8 seconds. Clearing a scene shows a three-star settlement
card — differences, score, time left, best streak, accuracy, hints used —
with one star for finishing, two at 80% accuracy and three at 90% accuracy
with no hints. The scene-select wall shows a real thumbnail of every scene
with its stars and your total progress, remembered between visits. Play with
mouse, or move the golden lens with the arrow keys and mark with Enter
(H hint, P pause, R restart).

## Play

Open `game/index.html` in a desktop browser — it runs fully offline from
its own static files, no build step and no network requests. Or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` plus `src/` modules:
  `levels.js` difference definitions, `scenes.js` the scene painters (office, server room, rooftop),
  `audio.js` synthesized sound effects, `game.js` state and input)
- `screenshots/` — four real renders of the game
- `main.ts` — hand-in program that copies the game out and writes the dossier
- `vendor/makefun-game.ts` — the competition kit library, copied unchanged

MIT licensed. All art is drawn in code; all sounds are synthesized.
