// Twin Lanterns — level generation: one picture, and the five ways its
// twin lies about it (vanished, appeared, recoloured, resized, moved).

import { DIFFERENCE_TYPES } from './worlds.js';
import { mulberry32, hashString } from './backdrops.js';

export const PANEL_W = 584;
export const PANEL_H = 472;

const ROWS = [
  { y: 84, size: 17 },
  { y: 150, size: 19 },
  { y: 218, size: 21 },
  { y: 288, size: 23 },
  { y: 360, size: 25 },
  { y: 428, size: 27 },
];
const COLS = 8;

function shuffled(rand, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Lay out the cast of props for one world. Seeded, so a world always deals
// the same picture; the seed changes per mode/run so replays differ.
export function layoutProps(world, seedText) {
  const rand = mulberry32(hashString(seedText));
  const props = [];
  let typeBag = shuffled(rand, world.props);
  for (let row = 0; row < ROWS.length; row++) {
    for (let col = 0; col < COLS; col++) {
      if (rand() < 0.1) continue; // breathing room
      if (typeBag.length === 0) typeBag = shuffled(rand, world.props);
      const type = typeBag.pop();
      const x = 46 + col * ((PANEL_W - 92) / (COLS - 1)) + (rand() - 0.5) * 26;
      const y = ROWS[row].y + (rand() - 0.5) * 18;
      props.push({
        type,
        x,
        y,
        size: ROWS[row].size * (0.9 + rand() * 0.25),
        colour: world.colours[Math.floor(rand() * world.colours.length)],
        flip: rand() < 0.5,
        seed: rand(),
        diff: null,
      });
    }
  }
  return props;
}

// Choose which props lie, spread across the picture, cycling through all
// five lie types so every level uses the full vocabulary.
export function plantDifferences(world, props, count, seedText) {
  const rand = mulberry32(hashString(seedText + '-lies'));
  const candidates = shuffled(rand, props.slice());
  const chosen = [];
  for (const prop of candidates) {
    if (chosen.length >= count) break;
    const tooClose = chosen.some(
      (other) => Math.hypot(other.x - prop.x, other.y - prop.y) < 92,
    );
    if (!tooClose) chosen.push(prop);
  }
  // dense late worlds may need a second pass with a tighter radius
  if (chosen.length < count) {
    for (const prop of candidates) {
      if (chosen.length >= count) break;
      if (chosen.includes(prop)) continue;
      const tooClose = chosen.some(
        (other) => Math.hypot(other.x - prop.x, other.y - prop.y) < 58,
      );
      if (!tooClose) chosen.push(prop);
    }
  }

  const lieBag = [];
  while (lieBag.length < chosen.length) {
    lieBag.push(...shuffled(rand, DIFFERENCE_TYPES.map((d) => d.id)));
  }

  chosen.forEach((prop, i) => {
    const kind = lieBag[i];
    const right = {
      x: prop.x, y: prop.y, size: prop.size,
      colour: prop.colour, flip: prop.flip, present: true,
    };
    let leftPresent = true;
    if (kind === 'vanished') {
      right.present = false;
    } else if (kind === 'appeared') {
      leftPresent = false;
    } else if (kind === 'recoloured') {
      const idx = world.colours.indexOf(prop.colour);
      right.colour = world.colours[(idx + 2 + Math.floor(rand() * 3)) % world.colours.length];
      if (right.colour === prop.colour) {
        right.colour = world.colours[(idx + 1) % world.colours.length];
      }
    } else if (kind === 'resized') {
      right.size = prop.size * (rand() < 0.5 ? 1.55 : 0.58);
    } else if (kind === 'moved') {
      const towardCentre = prop.x < PANEL_W / 2 ? 1 : -1;
      right.x = prop.x + towardCentre * (32 + rand() * 10);
      right.flip = !prop.flip;
    }
    prop.diff = {
      kind,
      leftPresent,
      right,
      found: false,
      foundAt: 0,
      radius: Math.max(36, prop.size * 1.6),
    };
  });
  return chosen;
}

export function generateLevel(world, seedText, differenceCount) {
  const props = layoutProps(world, seedText);
  const differences = plantDifferences(world, props, differenceCount, seedText);
  return { world, props, differences, total: differences.length };
}

// Which unfound difference (if any) sits under a click, in panel coords.
export function differenceAt(level, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const prop of level.props) {
    if (!prop.diff || prop.diff.found) continue;
    // a click on either picture counts: test the left spot and the twin spot
    const spots = [
      { x: prop.x, y: prop.y },
      { x: prop.diff.right.x, y: prop.diff.right.y },
    ];
    for (const spot of spots) {
      const dist = Math.hypot(spot.x - x, spot.y - y);
      if (dist < prop.diff.radius && dist < bestDist) {
        best = prop;
        bestDist = dist;
      }
    }
  }
  return best;
}

export function remainingCount(level) {
  return level.differences.filter((p) => !p.diff.found).length;
}

export function foundCount(level) {
  return level.differences.filter((p) => p.diff.found).length;
}
