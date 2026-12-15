# Twin Lanterns — 12 Worlds, 180 Differences, 5 Ways a Picture Lies

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/naipi11/spot-diff-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/naipi11/spot-diff-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about two lantern-lit pictures that are almost —
but not quite — the same. Click every place the twin lies. **12 hand-built
worlds, 180 differences in total, 5 kinds of lie, 4 modes, 36 stars to
earn, 20 kinds of prop, zero image files**: every scene is drawn in code,
offline, in one static folder.

![Cover](screenshots/1-cover.jpg)

## The five ways a picture lies

Every level deals the full vocabulary, spread across the picture:

1. **Vanished** — it was there, now it is gone
2. **Appeared** — something snuck into the twin
3. **Recoloured** — same shape, wrong colour
4. **Resized** — grown or shrunk overnight
5. **Moved** — it shuffled sideways

## 12 worlds, 180 differences

| # | World | Differences | | # | World | Differences |
|---|-------|-------------|-|---|-------|-------------|
| 1 | Lantern Harbor | 10 | | 7 | Night Market | 15 |
| 2 | Mushroom Forest | 11 | | 8 | Clockwork Town | 16 |
| 3 | Cat Café | 12 | | 9 | Bamboo Shrine | 17 |
| 4 | Desert Caravan | 13 | | 10 | Pirate Cove | 18 |
| 5 | Snow Village | 14 | | 11 | Balloon Festival | 19 |
| 6 | Coral Reef | 15 | | 12 | Star Observatory | 20 |

Each world has its own palette, backdrop painter (harbor water, café
shelves, market stalls, bamboo, an observatory dome…), cast of props and
weather — falling snow, rising bubbles, fireflies, drifting clouds — all
animated identically in both pictures so only the lies differ.

## 4 modes

- **Story** — 12 worlds in order against the clock; unlock, earn up to
  3 stars per world (36 total), S/A/B/C grade on every clear.
- **Blitz** — 60 seconds, +6s per find, +10s per world cleared, endless
  random worlds until the clock wins.
- **Zen** — no clock, no penalties, 9 hints; just looking.
- **Mirror** — the twin is flipped left-to-right; your eyes will protest.

## How it plays

- Click either picture to mark a lie: gold ring + check badge on both,
  particle burst, pentatonic chime that climbs with your **combo**
  (100 + 25 per combo step).
- Wrong clicks cost 5 seconds and your combo; the panel shakes, a red ✕
  marks the spot.
- **Hints** (3 per world) pulse a dashed ring around one hiding lie.
- **Magnifier lens**: hold the mouse (or Shift) to inspect at 1.8×.
- **Keyboard**: arrows/WASD move a crosshair, Enter marks, H hints,
  P pauses. Progress and stars persist between visits.
- The counter is always on screen: `5 FOUND • 5 TO GO`, one dot per
  difference in the footer, and the remaining count between the pictures.

## Screenshots

1. `1-cover.jpg` — Lantern Harbor mid-game: 5 lies ringed, 5 still hiding.
2. `2-worlds.jpg` — all 12 worlds with difference counts, stars and modes.
3. `3-blitz.jpg` — Night Market in Blitz: hint ring, magnifier, +6s, combo ×5.
4. `4-victory.jpg` — Cat Café clear: S grade, 3 stars, lie tally.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # http://localhost:8080
# hand-in check:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/worlds.js` (12 worlds, modes, lie types),
`backdrops.js` (12 scene painters), `props.js` (20 prop painters),
`differences.js` (layout + the five lies), `audio.js` (synthesised sound),
`main.js` (screens, HUD, input, scoring). MIT licensed.
