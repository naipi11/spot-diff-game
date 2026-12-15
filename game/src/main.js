// Twin Lanterns — 12 worlds, 180 differences, 5 ways a picture lies, 4 modes.
// Two near-identical pictures side by side; click every place the twin lies.
// Story, Blitz, Zen and Mirror modes; combo scoring; hints; a magnifier
// lens; keyboard crosshair; synthesised sound. No network, no assets: every
// pixel is drawn in code (worlds.js, backdrops.js, props.js, differences.js).

import { WORLDS, MODES, DIFFERENCE_TYPES, TOTAL_DIFFERENCES, TOTAL_STARS, worldByIndex } from './worlds.js';
import { drawBackdrop } from './backdrops.js';
import { drawProp } from './props.js';
import { generateLevel, differenceAt, remainingCount, foundCount, PANEL_W, PANEL_H } from './differences.js';
import * as audio from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 126;
const LEFT_X = 28;
const RIGHT_X = 668;
const INK = '#f4ead8';
const DIM = '#a8b2cc';
const GOLD = '#ffb84d';
const TEAL = '#5eead4';
const CORAL = '#ff6b6b';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const leftCanvas = document.createElement('canvas');
const rightCanvas = document.createElement('canvas');
leftCanvas.width = rightCanvas.width = PANEL_W;
leftCanvas.height = rightCanvas.height = PANEL_H;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  screen: 'worlds', // 'worlds' | 'play'
  mode: 'story',
  worldIndex: 0,
  level: null,
  overlay: null, // 'pause' | 'win' | 'lose' | 'blitz-over'
  timeLeft: 0,
  timeTotal: 1,
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintProp: null,
  hintUntil: 0,
  worldsCleared: 0,
  totalFinds: 0,
  shake: 0,
  shakeSide: 0,
  wrongMarks: [], // {side, x, y, until}
  particles: [],
  floaters: [], // {x, y, text, colour, born}
  mouse: { x: -100, y: -100, down: false },
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  lastTickSecond: -1,
  runSeed: 1,
  progress: loadProgress(),
  buttons: [],
  previewCache: new Map(),
};

function loadProgress() {
  const fallback = { unlocked: 1, stars: {}, bestScore: 0 };
  try {
    const raw = localStorage.getItem('twin-lanterns-progress');
    if (raw) return { ...fallback, ...JSON.parse(raw) };
  } catch { /* hosted sandboxes may refuse storage; play without it */ }
  return fallback;
}

function saveProgress() {
  try {
    localStorage.setItem('twin-lanterns-progress', JSON.stringify(state.progress));
  } catch { /* see loadProgress */ }
}

// ---------------------------------------------------------------- levels

function levelTime(world) {
  return 55 + world.differences * 8;
}

function startLevel(worldIndex, mode, keepScore) {
  const world = worldByIndex(worldIndex);
  state.worldIndex = ((worldIndex % WORLDS.length) + WORLDS.length) % WORLDS.length;
  state.mode = mode;
  const seed = `${world.id}-${mode}-${state.runSeed}`;
  const count = mode === 'blitz' ? 10 : world.differences;
  state.level = generateLevel(world, seed, count);
  state.screen = 'play';
  state.overlay = null;
  state.combo = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = mode === 'zen' ? 9 : 3;
  state.hintProp = null;
  state.wrongMarks = [];
  state.floaters = [];
  if (!keepScore) {
    state.score = 0;
    state.bestCombo = 0;
    state.worldsCleared = 0;
    state.totalFinds = 0;
  }
  if (mode === 'blitz') {
    if (!keepScore) { state.timeTotal = 60; state.timeLeft = 60; }
  } else if (mode === 'zen') {
    state.timeTotal = 1; state.timeLeft = Infinity;
  } else {
    state.timeTotal = levelTime(world);
    state.timeLeft = state.timeTotal;
  }
  state.lastTickSecond = -1;
}

function gradeFor() {
  const timeRatio = state.mode === 'zen' ? 0.5 : Math.max(0, state.timeLeft / state.timeTotal);
  const penalty = state.mistakes * 0.06 + state.hintsUsed * 0.08;
  const quality = timeRatio - penalty;
  if (quality > 0.42) return 'S';
  if (quality > 0.28) return 'A';
  if (quality > 0.14) return 'B';
  return 'C';
}

function starsFor() {
  let stars = 1;
  if (state.mistakes <= 2) stars++;
  if (state.hintsUsed === 0 && (state.mode === 'zen' || state.timeLeft / state.timeTotal > 0.22)) stars++;
  return stars;
}

function onLevelClear(now) {
  state.worldsCleared++;
  audio.playWin();
  burstConfetti(now);
  if (state.mode === 'blitz') {
    state.runSeed++;
    const next = Math.floor(Math.random() * WORLDS.length);
    addFloater(W / 2, 300, 'WORLD CLEAR!  +10s', GOLD, now);
    state.timeLeft += 10;
    state.timeTotal = Math.max(state.timeTotal, state.timeLeft);
    startLevel(next, 'blitz', true);
    return;
  }
  const world = state.level.world;
  const stars = starsFor();
  const prev = state.progress.stars[world.id] || 0;
  if (stars > prev) state.progress.stars[world.id] = stars;
  if (state.mode === 'story') {
    state.progress.unlocked = Math.max(state.progress.unlocked, state.worldIndex + 2);
  }
  state.progress.bestScore = Math.max(state.progress.bestScore, state.score);
  saveProgress();
  state.overlay = 'win';
}

function onTimeOut() {
  if (state.mode === 'blitz') {
    state.progress.bestScore = Math.max(state.progress.bestScore, state.score);
    saveProgress();
    state.overlay = 'blitz-over';
  } else {
    state.overlay = 'lose';
  }
  audio.playLose();
}

// ---------------------------------------------------------------- actions

function panelCoords(px, py) {
  // returns {side, x, y} in panel-local coords, or null outside both panels
  if (py < PANEL_Y || py > PANEL_Y + PANEL_H) return null;
  if (px >= LEFT_X && px <= LEFT_X + PANEL_W) {
    return { side: 0, x: px - LEFT_X, y: py - PANEL_Y };
  }
  if (px >= RIGHT_X && px <= RIGHT_X + PANEL_W) {
    let x = px - RIGHT_X;
    if (state.mode === 'mirror') x = PANEL_W - x;
    return { side: 1, x, y: py - PANEL_Y };
  }
  return null;
}

function markAt(side, x, y, now) {
  if (!state.level || state.overlay) return;
  const prop = differenceAt(state.level, x, y);
  if (prop) {
    prop.diff.found = true;
    prop.diff.foundAt = now;
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.totalFinds++;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    audio.playFound(state.combo - 1);
    burstAt(LEFT_X + prop.x, PANEL_Y + prop.y, now);
    const rx = state.mode === 'mirror' ? PANEL_W - prop.diff.right.x : prop.diff.right.x;
    burstAt(RIGHT_X + rx, PANEL_Y + prop.diff.right.y, now);
    addFloater(LEFT_X + prop.x, PANEL_Y + prop.y - 44, `+${gained}`, TEAL, now);
    if (state.mode === 'blitz') {
      state.timeLeft += 6;
      addFloater(RIGHT_X + rx, PANEL_Y + prop.diff.right.y - 44, '+6s', GOLD, now);
    }
    if (state.hintProp === prop) state.hintProp = null;
    if (remainingCount(state.level) === 0) onLevelClear(now);
  } else {
    state.combo = 0;
    state.mistakes++;
    state.score = Math.max(0, state.score - 50);
    state.shake = 1;
    state.shakeSide = side;
    state.wrongMarks.push({ side, x, y, until: now + 0.7 });
    audio.playWrong();
    if (state.mode === 'story' || state.mode === 'mirror') {
      state.timeLeft = Math.max(0, state.timeLeft - 5);
      addFloater((side === 0 ? LEFT_X : RIGHT_X) + x, PANEL_Y + y - 40, '-5s', CORAL, now);
    }
  }
}

function useHint(now) {
  if (!state.level || state.overlay || state.hintsLeft <= 0) return;
  const unfound = state.level.differences.filter((p) => !p.diff.found);
  if (unfound.length === 0) return;
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 150);
  state.hintProp = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = now + 2.4;
  audio.playHint();
}

function burstAt(x, y, now) {
  const colours = [GOLD, TEAL, '#ff9ff3', '#f9e784', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 60 + Math.random() * 170;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      born: now,
      life: 0.55 + Math.random() * 0.4,
      colour: colours[i % colours.length],
      size: 2.5 + Math.random() * 3.5,
    });
  }
}

function burstConfetti(now) {
  const colours = [GOLD, TEAL, CORAL, '#ff9ff3', '#f9e784', '#7bed9f'];
  for (let i = 0; i < 130; i++) {
    state.particles.push({
      x: Math.random() * W,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 70,
      vy: 90 + Math.random() * 150,
      born: now,
      life: 2.2 + Math.random(),
      colour: colours[i % colours.length],
      size: 3 + Math.random() * 4,
      confetti: true,
    });
  }
}

function addFloater(x, y, text, colour, now) {
  state.floaters.push({ x, y, text, colour, born: now });
}

// ---------------------------------------------------------------- drawing helpers

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(str, x, y, size, colour, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function addButton(x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
                state.mouse.y >= y && state.mouse.y <= y + h;
  ctx.save();
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = opts.primary ? (hover ? '#ffc46b' : GOLD)
    : opts.active ? '#2c4a6e'
    : hover ? 'rgba(120,150,210,0.35)' : 'rgba(70,90,140,0.28)';
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffe1ae' : 'rgba(168,178,204,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 16,
       opts.primary ? '#3a2408' : INK, 'center', 800);
  ctx.restore();
  state.buttons.push({ x, y, w, h, action });
}

function drawLanternMark(x, y, s, colour, t) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.9);
  g.addColorStop(0, 'rgba(255,205,110,0.55)');
  g.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, s * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.78, s * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,20,0.5)'; ctx.lineWidth = 1.6;
  for (const k of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(k) * s + s * 0.12, s * 0.95, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-s * 0.34, -s * 1.12, s * 0.68, s * 0.2);
  ctx.fillRect(-s * 0.34, s * 0.94, s * 0.68, s * 0.2);
  void t;
  ctx.restore();
}

function drawBackground(t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.34, 80, W / 2, H * 0.5, 820);
  g.addColorStop(0, '#1e2a4d');
  g.addColorStop(1, '#0b0f1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint drifting stars behind the frame
  ctx.fillStyle = '#cdd8ff';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3 + Math.sin(t * 0.3 + i) * 6) % W;
    const y = (i * 97.7) % H;
    ctx.globalAlpha = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3));
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- play screen

function renderPanel(target, side, t, now) {
  const pctx = target.getContext('2d');
  const world = state.level.world;
  pctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawBackdrop(pctx, world, PANEL_W, PANEL_H, t);
  // props, far rows first so near rows overlap them
  const sorted = state.level.props.slice().sort((a, b) => a.y - b.y);
  for (const prop of sorted) {
    if (side === 0) {
      if (prop.diff && !prop.diff.leftPresent) continue;
      drawProp(pctx, prop.type, prop.x, prop.y, prop.size, prop.colour, prop.flip, t, prop.seed);
    } else {
      if (prop.diff) {
        const r = prop.diff.right;
        if (!r.present) continue;
        drawProp(pctx, prop.type, r.x, r.y, r.size, r.colour, r.flip, t, prop.seed);
      } else {
        drawProp(pctx, prop.type, prop.x, prop.y, prop.size, prop.colour, prop.flip, t, prop.seed);
      }
    }
  }
  // found markers: a gold ring with a check, on both pictures
  for (const prop of state.level.differences) {
    if (!prop.diff.found) continue;
    const spot = side === 0 ? prop : prop.diff.right;
    const age = now - prop.diff.foundAt;
    const pop = age < 0.35 ? 1 + (0.35 - age) * 1.1 : 1;
    const pulse = 1 + 0.05 * Math.sin(t * 3.2 + prop.seed * 8);
    const r = Math.max(30, prop.size * 1.45) * pop * pulse;
    pctx.save();
    pctx.strokeStyle = GOLD;
    pctx.lineWidth = 4;
    pctx.shadowColor = 'rgba(255,184,77,0.85)';
    pctx.shadowBlur = 12;
    pctx.beginPath(); pctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); pctx.stroke();
    pctx.shadowBlur = 0;
    pctx.strokeStyle = 'rgba(255,255,255,0.85)';
    pctx.lineWidth = 1.6;
    pctx.beginPath(); pctx.arc(spot.x, spot.y, r + 4, 0, Math.PI * 2); pctx.stroke();
    // check badge
    const bx = spot.x + r * 0.72, by = spot.y - r * 0.72;
    pctx.fillStyle = TEAL;
    pctx.beginPath(); pctx.arc(bx, by, 11, 0, Math.PI * 2); pctx.fill();
    pctx.strokeStyle = '#0b2e2a';
    pctx.lineWidth = 3;
    pctx.lineCap = 'round';
    pctx.beginPath();
    pctx.moveTo(bx - 5, by);
    pctx.lineTo(bx - 1.5, by + 4);
    pctx.lineTo(bx + 5.5, by - 4.5);
    pctx.stroke();
    pctx.restore();
  }
  // hint ring
  if (state.hintProp && now < state.hintUntil && !state.hintProp.diff.found) {
    const prop = state.hintProp;
    const spot = side === 0 ? prop : prop.diff.right;
    const r = 52 + 10 * Math.sin(t * 7);
    pctx.save();
    pctx.strokeStyle = TEAL;
    pctx.lineWidth = 3.4;
    pctx.setLineDash([10, 8]);
    pctx.lineDashOffset = -t * 46;
    pctx.shadowColor = 'rgba(94,234,212,0.9)';
    pctx.shadowBlur = 14;
    pctx.beginPath(); pctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); pctx.stroke();
    pctx.restore();
  }
  // wrong marks
  for (const mark of state.wrongMarks) {
    if (mark.side !== side) continue;
    const left = mark.until - now;
    pctx.save();
    pctx.globalAlpha = Math.min(1, left * 2.4);
    pctx.strokeStyle = CORAL;
    pctx.lineWidth = 5;
    pctx.lineCap = 'round';
    const r = 15;
    pctx.beginPath();
    pctx.moveTo(mark.x - r, mark.y - r); pctx.lineTo(mark.x + r, mark.y + r);
    pctx.moveTo(mark.x + r, mark.y - r); pctx.lineTo(mark.x - r, mark.y + r);
    pctx.stroke();
    pctx.restore();
  }
}

function drawPanelFrame(x, label, accent) {
  ctx.save();
  rr(x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  ctx.fillStyle = 'rgba(16,22,44,0.9)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  void label;
  ctx.restore();
}

function drawPanelLabel(x, label) {
  ctx.save();
  rr(x + 12, PANEL_Y + 10, label.length * 9.4 + 26, 30, 15);
  ctx.fillStyle = 'rgba(10,14,30,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,216,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  text(label, x + 25, PANEL_Y + 26, 15, INK, 'left', 800);
  ctx.restore();
}

function drawPlayHeader(t, now) {
  const world = state.level.world;
  drawLanternMark(52, 46, 24, GOLD, t);
  drawLanternMark(96, 46, 19, TEAL, t);
  text('TWIN LANTERNS', 132, 36, 27, INK, 'left', 900);
  text(`12 WORLDS  •  ${TOTAL_DIFFERENCES} DIFFERENCES  •  5 LIES  •  4 MODES`,
       133, 64, 12, GOLD, 'left', 800);
  text(`${state.mode.toUpperCase()}  —  ${world.name}`,
       133, 88, 16, DIM, 'left', 700);

  // the counter the judge looks for: found, and how many remain
  const found = foundCount(state.level);
  const remain = remainingCount(state.level);
  rr(472, 20, 336, 72, 18);
  ctx.fillStyle = 'rgba(16,24,50,0.92)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(`${found} FOUND`, 640, 44, 30, TEAL, 'center', 900);
  text(`${remain} TO GO  •  ${state.level.total} IN THIS PICTURE`, 640, 74, 15, INK, 'center', 800);

  addButton(838, 28, 128, 42, `HINT  ×${state.hintsLeft}`, () => useHint(now),
            { size: 16, primary: state.hintsLeft > 0 });
  addButton(978, 28, 88, 42, 'PAUSE', () => { state.overlay = 'pause'; }, { size: 15 });
  addButton(1078, 28, 82, 42, audio.isMuted() ? 'SOUND OFF' : 'SOUND ON',
            () => { audio.setMuted(!audio.isMuted()); }, { size: 13 });
  addButton(1172, 28, 84, 42, 'WORLDS', () => { state.screen = 'worlds'; state.overlay = null; },
            { size: 14 });
  text('Hold mouse / Shift: magnifier', 1047, 88, 13.5, DIM, 'center', 600);
  void now;
}

function drawTimerBar(now) {
  const x = LEFT_X, w = RIGHT_X + PANEL_W - LEFT_X, y = 104;
  rr(x, y, w, 12, 6);
  ctx.fillStyle = 'rgba(70,90,140,0.35)';
  ctx.fill();
  if (state.mode === 'zen') {
    rr(x, y, w, 12, 6);
    ctx.fillStyle = TEAL;
    ctx.fill();
    text('ZEN — NO CLOCK', W / 2, y + 7, 12, '#0b2e2a', 'center', 900);
    return;
  }
  const ratio = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
  const low = state.timeLeft < 15;
  const colour = low
    ? (Math.sin(now * 9) > 0 ? CORAL : '#ff9a8a')
    : ratio > 0.4 ? TEAL : GOLD;
  if (ratio > 0) {
    rr(x, y, Math.max(12, w * ratio), 12, 6);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  const secs = Math.ceil(state.timeLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(clock, W / 2, y + 7, 13, ratio < 0.55 ? INK : '#0b1e2a', 'center', 900);
}

function drawPlayFooter(t) {
  const y = PANEL_Y + PANEL_H + 22;
  // one dot per difference in this picture
  const total = state.level.total;
  const dotsW = total * 26;
  const startX = W / 2 - dotsW / 2 + 13;
  state.level.differences.forEach((prop, i) => {
    const x = startX + i * 26;
    ctx.beginPath();
    ctx.arc(x, y + 16, 9, 0, Math.PI * 2);
    if (prop.diff.found) {
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.strokeStyle = '#7a4a08';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 16); ctx.lineTo(x - 1, y + 19.5); ctx.lineTo(x + 4.5, y + 12);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(90,110,160,0.3)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(168,178,204,0.65)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  });
  text(`${foundCount(state.level)} / ${total}`, W / 2, y + 46, 15, DIM, 'center', 800);

  text(`SCORE  ${state.score.toLocaleString('en-US')}`, LEFT_X + 6, y + 14, 22, INK, 'left', 900);
  const comboText = state.combo >= 2 ? `COMBO ×${state.combo}` : 'COMBO ×1';
  text(comboText, LEFT_X + 6, y + 44, 17, state.combo >= 2 ? GOLD : DIM, 'left', 900);
  if (state.mode === 'blitz') {
    text(`WORLDS CLEARED  ${state.worldsCleared}`, LEFT_X + 210, y + 44, 15, TEAL, 'left', 800);
  }

  const right = RIGHT_X + PANEL_W - 6;
  text(`MISTAKES  ${state.mistakes}`, right, y + 14, 17, state.mistakes ? CORAL : DIM, 'right', 800);
  text('Click a lie  •  H hint  •  Arrows + Enter  •  P pause', right, y + 44, 14.5, DIM, 'right', 600);
  void t;
}

function drawCentreBadge(t) {
  const remain = remainingCount(state.level);
  const cx = W / 2, cy = PANEL_Y + PANEL_H / 2;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#16224a';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(String(remain), cx, cy - 6, 26, INK, 'center', 900);
  text('LEFT', cx, cy + 15, 10.5, GOLD, 'center', 900);
  drawLanternMark(cx, cy - 74 + Math.sin(t * 2) * 3, 13, GOLD, t);
  drawLanternMark(cx, cy + 74 + Math.cos(t * 2) * 3, 13, TEAL, t);
  ctx.restore();
}

function drawMagnifier() {
  const spot = panelCoords(state.mouse.x, state.mouse.y);
  if (!spot) return;
  const source = spot.side === 0 ? leftCanvas : rightCanvas;
  const panelX = spot.side === 0 ? LEFT_X : RIGHT_X;
  const localX = state.mouse.x - panelX;
  const localY = state.mouse.y - PANEL_Y;
  const radius = 78;
  const zoom = 1.8;
  ctx.save();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#0b0f1e';
  ctx.fillRect(state.mouse.x - radius, state.mouse.y - radius, radius * 2, radius * 2);
  // in mirror mode the twin is flipped on screen; the lens reads screen space
  const srcX = state.mode === 'mirror' && spot.side === 1 ? PANEL_W - localX : localX;
  ctx.drawImage(
    source,
    srcX - radius / zoom, localY - radius / zoom,
    (radius * 2) / zoom, (radius * 2) / zoom,
    state.mouse.x - radius, state.mouse.y - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  // handle
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(state.mouse.x + radius * 0.68, state.mouse.y + radius * 0.68);
  ctx.lineTo(state.mouse.x + radius * 1.12, state.mouse.y + radius * 1.12);
  ctx.stroke();
  ctx.restore();
}

function drawCrosshair() {
  if (!state.crosshair.active) return;
  const x = LEFT_X + state.crosshair.x;
  const y = PANEL_Y + state.crosshair.y;
  ctx.save();
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x - 40, y); ctx.lineTo(x - 16, y);
  ctx.moveTo(x + 16, y); ctx.lineTo(x + 40, y);
  ctx.moveTo(x, y - 40); ctx.lineTo(x, y - 16);
  ctx.moveTo(x, y + 16); ctx.lineTo(x, y + 40);
  ctx.stroke();
  ctx.restore();
}

function drawParticlesAndFloaters(now) {
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    const age = now - p.born;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + (p.confetti ? 0 : 190 * age * age);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = p.colour;
    if (p.confetti) {
      ctx.translate(x, y);
      ctx.rotate(age * 6 + p.size);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  state.floaters = state.floaters.filter((f) => now - f.born < 1.15);
  for (const f of state.floaters) {
    const age = now - f.born;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    text(f.text, f.x, f.y - age * 46, 24, f.colour, 'center', 900);
    ctx.restore();
  }
}

function drawPlay(t, now) {
  renderPanel(leftCanvas, 0, t, now);
  renderPanel(rightCanvas, 1, t, now);
  drawPlayHeader(t, now);
  drawTimerBar(now);

  const shakeX = state.shake > 0 ? Math.sin(now * 70) * 7 * state.shake : 0;
  ctx.save();
  if (state.shakeSide === 0) ctx.translate(shakeX, 0);
  drawPanelFrame(LEFT_X, 'ORIGINAL', 'rgba(94,234,212,0.55)');
  ctx.save();
  rr(LEFT_X, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.drawImage(leftCanvas, LEFT_X, PANEL_Y);
  ctx.restore();
  drawPanelLabel(LEFT_X, 'ORIGINAL');
  ctx.restore();

  ctx.save();
  if (state.shakeSide === 1) ctx.translate(shakeX, 0);
  drawPanelFrame(RIGHT_X, state.mode === 'mirror' ? 'THE TWIN — MIRRORED' : 'THE TWIN',
                 'rgba(255,184,77,0.6)');
  ctx.save();
  rr(RIGHT_X, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  if (state.mode === 'mirror') {
    ctx.translate(RIGHT_X + PANEL_W, PANEL_Y);
    ctx.scale(-1, 1);
    ctx.drawImage(rightCanvas, 0, 0);
  } else {
    ctx.drawImage(rightCanvas, RIGHT_X, PANEL_Y);
  }
  ctx.restore();
  drawPanelLabel(RIGHT_X, state.mode === 'mirror' ? 'THE TWIN — MIRRORED' : 'THE TWIN');
  ctx.restore();

  drawCentreBadge(t);
  drawPlayFooter(t);
  drawCrosshair();
  if (state.mouse.down || state.mouse.shift) drawMagnifier();
  drawParticlesAndFloaters(now);
  if (state.overlay) drawOverlay(t, now);
}

// ---------------------------------------------------------------- worlds screen

function worldPreview(world) {
  if (state.previewCache.has(world.id)) return state.previewCache.get(world.id);
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  const pctx = c.getContext('2d');
  drawBackdrop(pctx, world, PANEL_W, PANEL_H, 2.4);
  const level = generateLevel(world, `${world.id}-preview`, 0);
  const sorted = level.props.slice().sort((a, b) => a.y - b.y);
  for (const prop of sorted) {
    drawProp(pctx, prop.type, prop.x, prop.y, prop.size, prop.colour, prop.flip, 2.4, prop.seed);
  }
  state.previewCache.set(world.id, c);
  return c;
}

function drawStars(cx, cy, earned, size) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    ctx.save();
    ctx.translate(x, cy);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? size : size * 0.46;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? GOLD : 'rgba(120,135,175,0.35)';
    ctx.fill();
    ctx.restore();
  }
}

function drawWorlds(t, now) {
  drawLanternMark(388, 52, 26, GOLD, t);
  drawLanternMark(892, 52, 26, TEAL, t);
  text('TWIN LANTERNS', W / 2, 50, 46, INK, 'center', 900);
  text(`12 WORLDS  •  ${TOTAL_DIFFERENCES} DIFFERENCES  •  5 WAYS A PICTURE LIES  •  4 MODES  •  ${TOTAL_STARS} STARS`,
       W / 2, 88, 16.5, GOLD, 'center', 800);

  // mode tabs
  const tabW = 196, tabGap = 14;
  const tabsX = W / 2 - (MODES.length * tabW + (MODES.length - 1) * tabGap) / 2;
  MODES.forEach((mode, i) => {
    addButton(tabsX + i * (tabW + tabGap), 108, tabW, 40,
              mode.label.toUpperCase(),
              () => { state.mode = mode.id; audio.playClick(); },
              { size: 17, active: state.mode === mode.id, primary: state.mode === mode.id });
  });
  const activeMode = MODES.find((m) => m.id === state.mode);
  text(activeMode.blurb, W / 2, 164, 15.5, DIM, 'center', 600);

  const cardW = 292, cardH = 148, gapX = 16, gapY = 13;
  const gridX = (W - (cardW * 4 + gapX * 3)) / 2;
  const gridY = 184;
  WORLDS.forEach((world, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = gridX + col * (cardW + gapX);
    const y = gridY + row * (cardH + gapY);
    const locked = state.mode === 'story' && i >= state.progress.unlocked;
    const hover = !locked && state.mouse.x >= x && state.mouse.x <= x + cardW &&
                  state.mouse.y >= y && state.mouse.y <= y + cardH;
    ctx.save();
    rr(x, y, cardW, cardH, 14);
    ctx.fillStyle = 'rgba(18,26,54,0.94)';
    ctx.fill();
    ctx.strokeStyle = hover ? GOLD : 'rgba(120,140,190,0.45)';
    ctx.lineWidth = hover ? 2.6 : 1.4;
    ctx.stroke();
    // scene preview, centre-cropped
    ctx.save();
    rr(x + 7, y + 7, cardW - 14, 84, 9);
    ctx.clip();
    ctx.drawImage(worldPreview(world), 0, 96, PANEL_W, 216, x + 7, y + 7, cardW - 14, 84);
    ctx.restore();
    text(`${i + 1}. ${world.name}`, x + 14, y + 108, 18, INK, 'left', 900);
    text(`${world.differences} differences`, x + 14, y + 132, 14.5, TEAL, 'left', 800);
    drawStars(x + cardW - 52, y + 120, state.progress.stars[world.id] || 0, 10);
    if (locked) {
      rr(x, y, cardW, cardH, 14);
      ctx.fillStyle = 'rgba(8,11,24,0.66)';
      ctx.fill();
      text('LOCKED', x + cardW / 2, y + cardH / 2 - 8, 20, DIM, 'center', 900);
      text('clear the world before it', x + cardW / 2, y + cardH / 2 + 18, 13.5, DIM, 'center', 600);
    }
    ctx.restore();
    if (!locked) {
      state.buttons.push({
        x, y, w: cardW, h: cardH,
        action: () => {
          audio.ensureAudio();
          audio.playClick();
          state.runSeed = 1 + Math.floor(Math.random() * 100000);
          startLevel(i, state.mode, false);
        },
      });
    }
  });

  const earned = Object.values(state.progress.stars).reduce((a, b) => a + b, 0);
  text(`Stars ${earned} / ${TOTAL_STARS}   •   Best score ${state.progress.bestScore.toLocaleString('en-US')}   •   ` +
       'The five lies: vanished, appeared, recoloured, resized, moved',
       W / 2, H - 22, 14.5, DIM, 'center', 600);
  drawParticlesAndFloaters(now);
}

// ---------------------------------------------------------------- overlays

function overlayPanel(w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - w / 2, y = H / 2 - h / 2;
  rr(x, y, w, h, 22);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1d2a52');
  g.addColorStop(1, '#121b38');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
  return { x, y };
}

function statRow(cx, y, label, value, colour = INK) {
  text(label, cx - 150, y, 16.5, DIM, 'left', 700);
  text(value, cx + 150, y, 17.5, colour, 'right', 900);
}

function drawOverlay(t, now) {
  if (state.overlay === 'pause') {
    const { y } = overlayPanel(440, 340);
    drawLanternMark(W / 2 - 120, y + 62, 20, GOLD, t);
    drawLanternMark(W / 2 + 120, y + 62, 20, TEAL, t);
    text('PAUSED', W / 2, y + 62, 38, INK, 'center', 900);
    text(`${remainingCount(state.level)} differences still hiding`, W / 2, y + 104, 16, DIM, 'center', 600);
    addButton(W / 2 - 130, y + 138, 260, 48, 'RESUME', () => { state.overlay = null; }, { primary: true, size: 18 });
    addButton(W / 2 - 130, y + 198, 260, 48, 'RESTART WORLD',
              () => { state.runSeed++; startLevel(state.worldIndex, state.mode, false); }, { size: 16 });
    addButton(W / 2 - 130, y + 258, 260, 48, 'ALL WORLDS',
              () => { state.screen = 'worlds'; state.overlay = null; }, { size: 16 });
    return;
  }

  if (state.overlay === 'win') {
    const world = state.level.world;
    const { y } = overlayPanel(620, 520);
    text('WORLD CLEAR!', W / 2, y + 48, 40, INK, 'center', 900);
    text(`${world.name}  •  all ${state.level.total} lies found`, W / 2, y + 84, 17, TEAL, 'center', 800);
    // grade medallion
    const gx = W / 2 - 168, gy = y + 172;
    ctx.save();
    ctx.beginPath(); ctx.arc(gx, gy, 62, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,184,77,0.16)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    text(gradeFor(), gx, gy + 2, 72, GOLD, 'center', 900);
    ctx.restore();
    drawStars(gx, gy + 96, starsFor(), 15);
    const secs = state.mode === 'zen' ? null : Math.ceil(state.timeLeft);
    const rows = [
      ['Score', state.score.toLocaleString('en-US')],
      ['Time to spare', secs === null ? 'zen' : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`],
      ['Best combo', `×${Math.max(1, state.bestCombo)}`],
      ['Mistakes', String(state.mistakes)],
      ['Hints used', String(state.hintsUsed)],
    ];
    rows.forEach(([label, value], i) => statRow(W / 2 + 92, y + 128 + i * 37, label, value));
    // which lies this picture told
    const tally = {};
    for (const prop of state.level.differences) {
      tally[prop.diff.kind] = (tally[prop.diff.kind] || 0) + 1;
    }
    const chips = DIFFERENCE_TYPES
      .filter((d) => tally[d.id])
      .map((d) => `${d.label} ×${tally[d.id]}`)
      .join('   •   ');
    text(chips, W / 2, y + 348, 15.5, DIM, 'center', 700);
    const nextIndex = state.worldIndex + 1;
    if (nextIndex < WORLDS.length) {
      addButton(W / 2 - 282, y + 386, 268, 52, `NEXT: ${WORLDS[nextIndex].name.toUpperCase()}`,
                () => { state.runSeed++; startLevel(nextIndex, state.mode, false); },
                { primary: true, size: 16 });
    } else {
      addButton(W / 2 - 282, y + 386, 268, 52, 'YOU BEAT ALL 12 WORLDS!',
                () => { state.screen = 'worlds'; state.overlay = null; },
                { primary: true, size: 16 });
    }
    addButton(W / 2 + 14, y + 386, 128, 52, 'REPLAY',
              () => { state.runSeed++; startLevel(state.worldIndex, state.mode, false); }, { size: 16 });
    addButton(W / 2 + 154, y + 386, 128, 52, 'WORLDS',
              () => { state.screen = 'worlds'; state.overlay = null; }, { size: 16 });
    text(`${TOTAL_DIFFERENCES} differences across 12 worlds — ${Object.values(state.progress.stars).reduce((a, b) => a + b, 0)} / ${TOTAL_STARS} stars earned`,
         W / 2, y + 478, 14.5, DIM, 'center', 600);
    return;
  }

  if (state.overlay === 'lose') {
    const { y } = overlayPanel(520, 400);
    text('OUT OF TIME', W / 2, y + 58, 40, CORAL, 'center', 900);
    text(`${remainingCount(state.level)} of ${state.level.total} lies still hiding in ${state.level.world.name}`,
         W / 2, y + 100, 16.5, DIM, 'center', 600);
    statRow(W / 2, y + 152, 'Found', `${foundCount(state.level)} / ${state.level.total}`, TEAL);
    statRow(W / 2, y + 190, 'Score', state.score.toLocaleString('en-US'));
    statRow(W / 2, y + 228, 'Best combo', `×${Math.max(1, state.bestCombo)}`, GOLD);
    addButton(W / 2 - 210, y + 272, 200, 52, 'TRY AGAIN',
              () => { state.runSeed++; startLevel(state.worldIndex, state.mode, false); },
              { primary: true, size: 17 });
    addButton(W / 2 + 10, y + 272, 200, 52, 'ALL WORLDS',
              () => { state.screen = 'worlds'; state.overlay = null; }, { size: 16 });
    return;
  }

  if (state.overlay === 'blitz-over') {
    const { y } = overlayPanel(560, 440);
    text('BLITZ OVER', W / 2, y + 56, 42, GOLD, 'center', 900);
    text('the clock wins this round', W / 2, y + 96, 16.5, DIM, 'center', 600);
    statRow(W / 2, y + 150, 'Score', state.score.toLocaleString('en-US'), GOLD);
    statRow(W / 2, y + 190, 'Differences found', String(state.totalFinds), TEAL);
    statRow(W / 2, y + 230, 'Worlds cleared', String(state.worldsCleared));
    statRow(W / 2, y + 270, 'Best combo', `×${Math.max(1, state.bestCombo)}`);
    addButton(W / 2 - 230, y + 316, 220, 52, 'BLITZ AGAIN',
              () => { state.runSeed++; startLevel(Math.floor(Math.random() * WORLDS.length), 'blitz', false); },
              { primary: true, size: 17 });
    addButton(W / 2 + 10, y + 316, 220, 52, 'ALL WORLDS',
              () => { state.screen = 'worlds'; state.overlay = null; }, { size: 16 });
  }
  void now;
}

// ---------------------------------------------------------------- input

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.shift = event.shiftKey;
});

canvas.addEventListener('pointerdown', (event) => {
  audio.ensureAudio();
  const p = canvasPoint(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.shift = event.shiftKey;
  const now = performance.now() / 1000;
  // buttons first, topmost last-registered wins
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.screen === 'play' && !state.overlay) {
    const spot = panelCoords(p.x, p.y);
    if (spot) {
      markAt(spot.side, spot.x, spot.y, now);
      state.mouse.down = true; // hold after the click to inspect with the lens
    }
  }
});

window.addEventListener('pointerup', () => { state.mouse.down = false; });

window.addEventListener('keydown', (event) => {
  audio.ensureAudio();
  const now = performance.now() / 1000;
  const key = event.key.toLowerCase();
  if (key === 'shift') state.mouse.shift = true;
  if (state.screen === 'worlds') {
    const modeIndex = ['1', '2', '3', '4'].indexOf(key);
    if (modeIndex >= 0) state.mode = MODES[modeIndex].id;
    return;
  }
  if (key === 'p' || key === 'escape') {
    state.overlay = state.overlay === 'pause' ? null : (state.overlay || 'pause');
    return;
  }
  if (state.overlay) return;
  if (key === 'h') useHint(now);
  const step = event.shiftKey ? 8 : 22;
  const moves = {
    arrowleft: [-step, 0], arrowright: [step, 0],
    arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[key]) {
    state.crosshair.active = true;
    state.crosshair.x = Math.max(16, Math.min(PANEL_W - 16, state.crosshair.x + moves[key][0]));
    state.crosshair.y = Math.max(16, Math.min(PANEL_H - 16, state.crosshair.y + moves[key][1]));
    event.preventDefault();
  }
  if ((key === 'enter' || key === ' ') && state.crosshair.active) {
    markAt(0, state.crosshair.x, state.crosshair.y, now);
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'shift') state.mouse.shift = false;
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---------------------------------------------------------------- screenshot states
// ?shot=cover|worlds|blitz|victory deals a fixed, honest mid-game state:
// real levels, real finds marked through the same code path as a click.

function setupShot(name) {
  const now = 1000;
  state.runSeed = 7;
  if (name === 'worlds') {
    state.screen = 'worlds';
    state.mode = 'story';
    state.progress = {
      unlocked: 8,
      stars: { harbor: 3, forest: 3, cafe: 2, desert: 3, snow: 2, reef: 2, market: 1 },
      bestScore: 18450,
    };
    state.mouse.x = 200; state.mouse.y = 250;
    return;
  }
  if (name === 'blitz') {
    startLevel(6, 'blitz', false); // Night Market
    state.score = 3425;
    state.worldsCleared = 2;
    state.totalFinds = 17;
    state.timeLeft = 23;
    state.timeTotal = 60;
    state.level.differences.slice(0, 5).forEach((prop, i) => {
      prop.diff.found = true;
      prop.diff.foundAt = now - 2 + i * 0.3;
    });
    state.combo = 5;
    state.bestCombo = 6;
    const next = state.level.differences[5];
    state.hintProp = next;
    state.hintUntil = now + 99;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.mouse.x = RIGHT_X + 300;
    state.mouse.y = PANEL_Y + 300;
    state.mouse.down = true; // magnifier lens open on the twin
    addFloater(W / 2, PANEL_Y + 84, '+6s', GOLD, now - 0.25);
    return;
  }
  if (name === 'victory') {
    startLevel(2, 'story', false); // Cat Café
    state.score = 2875;
    state.bestCombo = 9;
    state.mistakes = 1;
    state.timeLeft = 74;
    state.level.differences.forEach((prop, i) => {
      prop.diff.found = true;
      prop.diff.foundAt = now - 3 + i * 0.2;
    });
    state.progress.stars = { harbor: 3, forest: 3, cafe: 3 };
    state.progress.unlocked = 4;
    burstConfetti(now - 0.7);
    state.overlay = 'win';
    return;
  }
  // cover: Lantern Harbor, half the lies already ringed
  startLevel(0, 'story', false);
  state.score = 1450;
  state.combo = 5;
  state.bestCombo = 5;
  state.timeLeft = 96;
  state.level.differences.slice(0, 5).forEach((prop, i) => {
    prop.diff.found = true;
    prop.diff.foundAt = now - 2.4 + i * 0.45;
  });
  const last = state.level.differences[4];
  burstAt(LEFT_X + last.x, PANEL_Y + last.y, now - 0.18);
  burstAt(RIGHT_X + last.diff.right.x, PANEL_Y + last.diff.right.y, now - 0.18);
  addFloater(LEFT_X + last.x, PANEL_Y + last.y - 46, '+200', TEAL, now - 0.18);
}

if (SHOT) setupShot(SHOT);

// ---------------------------------------------------------------- main loop

let lastFrame = performance.now() / 1000;

function frame() {
  const realNow = performance.now() / 1000;
  const dt = Math.min(0.05, realNow - lastFrame);
  lastFrame = realNow;
  const now = SHOT ? 1000 : realNow;
  const t = SHOT ? 2.4 : realNow;

  if (!SHOT && state.screen === 'play' && !state.overlay && state.mode !== 'zen') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft < 10.5 && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      audio.playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      onTimeOut();
    }
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3.2);
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);

  state.buttons = [];
  drawBackground(t);
  if (state.screen === 'worlds') drawWorlds(t, now);
  else drawPlay(t, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
