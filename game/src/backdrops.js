// Twin Lanterns — backdrop painters for the twelve worlds.
// A backdrop is pure scenery: layered silhouettes, lit windows, string
// lights and ground texture. It is identical in both pictures; only the
// props (props.js) ever lie. Everything is seeded, so the twin matches.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function skyGradient(ctx, world, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, world.sky[0]);
  g.addColorStop(1, world.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function celestial(ctx, world, w, t) {
  if (world.celestial === 'sun') {
    const x = w * 0.82, y = 62;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
    g.addColorStop(0, 'rgba(255,224,150,0.95)');
    g.addColorStop(0.35, 'rgba(255,196,110,0.55)');
    g.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  } else if (world.celestial === 'moon') {
    const x = w * 0.85, y = 56;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 74);
    g.addColorStop(0, 'rgba(240,244,255,0.8)');
    g.addColorStop(1, 'rgba(240,244,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2f5ff';
    ctx.beginPath();
    ctx.arc(x, y, 26, Math.PI * 0.4, Math.PI * 1.6);
    ctx.quadraticCurveTo(x + 15, y, x + Math.cos(Math.PI * 0.4) * 26, y + Math.sin(Math.PI * 0.4) * 26);
    ctx.closePath(); ctx.fill();
  }
  void t;
}

function starField(ctx, rand, w, h, count, colour) {
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = rand() * w, y = rand() * h * 0.55, r = 0.8 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function silhouetteHills(ctx, rand, w, baseY, amp, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const peaks = 5 + Math.floor(rand() * 3);
  for (let i = 0; i <= peaks; i++) {
    const x = (w / peaks) * i;
    const y = baseY - rand() * amp;
    ctx.quadraticCurveTo(x - w / peaks / 2, y - amp * 0.4, x, y);
  }
  ctx.lineTo(w, baseY + 200); ctx.lineTo(0, baseY + 200);
  ctx.closePath(); ctx.fill();
}

function skyline(ctx, rand, w, baseY, colour, litColour, towers) {
  let x = -10;
  while (x < w + 10) {
    const bw = 34 + rand() * 52;
    const bh = 70 + rand() * 130;
    ctx.fillStyle = colour;
    ctx.fillRect(x, baseY - bh, bw, bh + 4);
    if (towers && rand() < 0.4) { // clock-tower cap
      ctx.beginPath();
      ctx.moveTo(x - 3, baseY - bh); ctx.lineTo(x + bw + 3, baseY - bh);
      ctx.lineTo(x + bw / 2, baseY - bh - 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = litColour;
      ctx.beginPath(); ctx.arc(x + bw / 2, baseY - bh + 20, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = litColour;
    const cols = Math.max(1, Math.floor(bw / 16));
    const rows = Math.max(1, Math.floor(bh / 22));
    for (let cx = 0; cx < cols; cx++) {
      for (let cy = 0; cy < rows; cy++) {
        if (rand() < 0.55) {
          ctx.globalAlpha = 0.5 + rand() * 0.5;
          ctx.fillRect(x + 6 + cx * 16, baseY - bh + 10 + cy * 22, 7, 10);
        }
      }
    }
    ctx.globalAlpha = 1;
    x += bw + 4 + rand() * 14;
  }
}

function pineRow(ctx, rand, w, baseY, colour, scale) {
  for (let x = -14; x < w + 14; x += 26 + rand() * 22) {
    const th = (64 + rand() * 70) * scale;
    ctx.fillStyle = colour;
    for (let tier = 0; tier < 3; tier++) {
      const tw = th * (0.52 - tier * 0.13);
      const ty = baseY - th * (0.32 + tier * 0.3);
      ctx.beginPath();
      ctx.moveTo(x - tw / 2, ty); ctx.lineTo(x + tw / 2, ty); ctx.lineTo(x, ty - th * 0.42);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(x - 3, baseY - th * 0.18, 6, th * 0.2);
  }
}

function bambooRow(ctx, rand, w, baseY, colour) {
  for (let x = 4; x < w; x += 17 + rand() * 20) {
    const bh = 190 + rand() * 190;
    ctx.fillStyle = colour;
    ctx.fillRect(x, baseY - bh, 7, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let y = baseY - bh + 34; y < baseY - 8; y += 38) ctx.fillRect(x, y, 7, 3);
    ctx.fillStyle = colour;
    for (let leaf = 0; leaf < 4; leaf++) {
      const ly = baseY - bh + 16 + rand() * 90;
      ctx.beginPath();
      ctx.ellipse(x + (rand() < 0.5 ? -17 : 24), ly, 19, 5, rand() - 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function stringLights(ctx, rand, w, y, sag, colours) {
  const spans = 3;
  for (let sIdx = 0; sIdx < spans; sIdx++) {
    const x0 = (w / spans) * sIdx - 8, x1 = (w / spans) * (sIdx + 1) + 8;
    ctx.strokeStyle = 'rgba(16,12,34,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
    ctx.stroke();
    const bulbs = 9;
    for (let i = 1; i < bulbs; i++) {
      const u = i / bulbs;
      const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const by = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + sag * 2) + u * u * y;
      const colour = colours[Math.floor(rand() * colours.length)];
      const g = ctx.createRadialGradient(bx, by + 7, 1, bx, by + 7, 15);
      g.addColorStop(0, colour);
      g.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by + 7, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.ellipse(bx, by + 7, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function bunting(ctx, rand, w, y, colours) {
  const spans = 3;
  for (let sIdx = 0; sIdx < spans; sIdx++) {
    const x0 = (w / spans) * sIdx - 6, x1 = (w / spans) * (sIdx + 1) + 6;
    ctx.strokeStyle = 'rgba(16,12,34,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + 52, x1, y);
    ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const by = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + 52) + u * u * y;
      ctx.fillStyle = colours[Math.floor(rand() * colours.length)];
      ctx.beginPath();
      ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 10, by); ctx.lineTo(bx, by + 22);
      ctx.closePath(); ctx.fill();
    }
  }
}

function groundBand(ctx, world, w, h, groundY) {
  ctx.fillStyle = world.ground;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = world.groundDark;
  ctx.fillRect(0, groundY, w, 5);
}

function groundSpeckle(ctx, rand, w, h, groundY, colour, count) {
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = groundY + 8 + rand() * (h - groundY - 14);
    ctx.globalAlpha = 0.18 + rand() * 0.3;
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + rand() * 9, 1.6 + rand() * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function waterShimmer(ctx, rand, w, h, groundY, t) {
  ctx.strokeStyle = 'rgba(190,240,255,0.5)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = rand() * w;
    const y = groundY + 14 + rand() * (h - groundY - 26);
    const len = 16 + rand() * 34 + Math.sin(t * 1.7 + i * 1.9) * 5;
    ctx.globalAlpha = 0.25 + rand() * 0.45;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // lantern reflections
  for (let i = 0; i < 12; i++) {
    const x = rand() * w;
    ctx.fillStyle = 'rgba(255,184,77,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 20 + rand() * (h - groundY - 40), 4, 12 + rand() * 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cafeInterior(ctx, rand, world, w, h, groundY) {
  // wallpaper stripes and wainscot
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = 0; x < w; x += 36) ctx.fillRect(x, 0, 17, groundY);
  ctx.fillStyle = world.mid;
  ctx.fillRect(0, groundY - 58, w, 58);
  ctx.fillStyle = 'rgba(255,217,160,0.5)';
  ctx.fillRect(0, groundY - 62, w, 4);
  // arched window with night outside
  const wx = w * 0.72, wy = 44, ww = 128, wh = 178;
  ctx.fillStyle = '#2b3a6e';
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2);
  ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
  ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  starField(ctx, rand, ww, wh, 16, '#ffffff');
  ctx.save();
  ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.translate(-wx, -wy);
  starField(ctx, rand, ww, wh, 0, '#ffffff');
  ctx.restore();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2);
  ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
  ctx.lineTo(wx + ww, wy + wh); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy + 4); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx + 3, wy + wh * 0.58); ctx.lineTo(wx + ww - 3, wy + wh * 0.58); ctx.stroke();
  // shelves with jars on the left wall
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 96 + shelf * 74;
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(26, sy, 210, 9);
    let jx = 36;
    while (jx < 216) {
      const jw = 16 + rand() * 16, jh = 26 + rand() * 22;
      ctx.fillStyle = world.colours[Math.floor(rand() * world.colours.length)];
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.roundRect(jx, sy - jh, jw, jh, 5); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(jx + 3, sy - jh + 4, 4, jh - 10);
      jx += jw + 8 + rand() * 10;
    }
  }
  void h;
}

function marketStalls(ctx, rand, world, w, groundY) {
  for (let i = 0; i < 4; i++) {
    const sx = 14 + i * (w / 4) + rand() * 12;
    const sw = w / 4 - 26;
    ctx.fillStyle = world.mid;
    ctx.fillRect(sx, groundY - 96, sw, 96);
    // striped awning
    const awn = world.colours[i % world.colours.length];
    for (let stripe = 0; stripe < 6; stripe++) {
      ctx.fillStyle = stripe % 2 === 0 ? awn : '#fff3e0';
      const ax = sx - 8 + (stripe * (sw + 16)) / 6;
      ctx.beginPath();
      ctx.moveTo(ax, groundY - 128);
      ctx.lineTo(ax + (sw + 16) / 6, groundY - 128);
      ctx.lineTo(ax + (sw + 16) / 6 - 4, groundY - 94);
      ctx.lineTo(ax + 4, groundY - 94);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,209,102,0.85)';
    ctx.fillRect(sx + 10, groundY - 84, sw - 20, 44);
    ctx.fillStyle = 'rgba(58,40,71,0.8)';
    for (let crate = 0; crate < 3; crate++) {
      ctx.fillRect(sx + 12 + crate * ((sw - 24) / 3), groundY - 34, (sw - 30) / 3, 30);
    }
  }
}

function reefBackdrop(ctx, rand, world, w, h, groundY, t) {
  // light rays from the surface
  ctx.fillStyle = 'rgba(190,240,255,0.10)';
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * (w / 4.4) + Math.sin(t * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 44, 0); ctx.lineTo(x + 110, groundY); ctx.lineTo(x + 30, groundY);
    ctx.closePath(); ctx.fill();
  }
  // coral silhouettes
  for (let i = 0; i < 9; i++) {
    const x = rand() * w, ch = 40 + rand() * 90;
    ctx.strokeStyle = world.mid;
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, groundY + 6); ctx.lineTo(x, groundY - ch); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, groundY - ch * 0.6); ctx.lineTo(x - 20, groundY - ch * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, groundY - ch * 0.75); ctx.lineTo(x + 20, groundY - ch); ctx.stroke();
  }
  // rising bubbles (identical phase in both pictures)
  ctx.strokeStyle = 'rgba(220,248,255,0.65)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 30; i++) {
    const bx = rand() * w;
    const by = h - ((rand() * h + t * 22) % h);
    ctx.beginPath(); ctx.arc(bx, by, 2 + rand() * 4.5, 0, Math.PI * 2); ctx.stroke();
  }
}

function observatoryBackdrop(ctx, rand, world, w, groundY) {
  starField(ctx, rand, w, groundY, 130, '#ffffff');
  // milky way band
  ctx.save();
  ctx.translate(w / 2, groundY / 2);
  ctx.rotate(-0.5);
  const g = ctx.createLinearGradient(0, -70, 0, 70);
  g.addColorStop(0, 'rgba(180,200,255,0)');
  g.addColorStop(0.5, 'rgba(180,200,255,0.16)');
  g.addColorStop(1, 'rgba(180,200,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-w, -70, w * 2, 140);
  ctx.restore();
  // dome on the hill
  const dx = w * 0.24, dy = groundY - 6;
  ctx.fillStyle = world.mid;
  ctx.fillRect(dx - 74, dy - 78, 148, 78);
  ctx.beginPath(); ctx.arc(dx, dy - 78, 74, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = world.sky[0];
  ctx.save();
  ctx.translate(dx, dy - 78);
  ctx.rotate(-0.7);
  ctx.fillRect(-11, -86, 22, 60);
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(dx - 52, dy - 52, 16, 22);
  ctx.fillRect(dx + 34, dy - 52, 16, 22);
  ctx.fillRect(dx - 10, dy - 44, 20, 44);
}

export function drawBackdrop(ctx, world, w, h, t) {
  const rand = mulberry32(hashString('backdrop-' + world.id));
  const groundY = Math.round(h * 0.74);
  skyGradient(ctx, world, w, h);
  celestial(ctx, world, w, t);

  switch (world.kind) {
    case 'harbor':
      starField(ctx, rand, w, h, 40, '#ffffff');
      silhouetteHills(ctx, rand, w, groundY - 66, 56, world.far);
      skyline(ctx, rand, w, groundY - 8, world.mid, '#ffd166', false);
      groundBand(ctx, world, w, h, groundY);
      waterShimmer(ctx, rand, w, h, groundY, t);
      stringLights(ctx, rand, w, 26, 30, world.colours);
      break;
    case 'forest':
      starField(ctx, rand, w, h, 60, '#d8ffe9');
      pineRow(ctx, rand, w, groundY - 30, world.far, 1.25);
      pineRow(ctx, rand, w, groundY + 6, world.mid, 0.95);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#a7f3c9', 60);
      // fireflies
      for (let i = 0; i < 26; i++) {
        const fx = rand() * w;
        const fy = 60 + rand() * (groundY - 60) + Math.sin(t * 1.8 + i * 2.1) * 6;
        ctx.fillStyle = 'rgba(249,231,132,0.85)';
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'cafe':
      cafeInterior(ctx, rand, world, w, h, groundY);
      groundBand(ctx, world, w, h, groundY);
      // floor boards
      ctx.strokeStyle = 'rgba(60,36,24,0.45)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 58) {
        ctx.beginPath(); ctx.moveTo(x, groundY + 4); ctx.lineTo(x - 26, h); ctx.stroke();
      }
      stringLights(ctx, rand, w, 18, 24, world.colours);
      break;
    case 'desert':
      silhouetteHills(ctx, rand, w, groundY - 92, 70, world.far);
      silhouetteHills(ctx, rand, w, groundY - 34, 52, world.mid);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#b83a48', 36);
      bunting(ctx, rand, w, 30, world.colours);
      break;
    case 'snow':
      starField(ctx, rand, w, h, 50, '#ffffff');
      silhouetteHills(ctx, rand, w, groundY - 84, 84, world.far);
      pineRow(ctx, rand, w, groundY + 4, world.mid, 0.9);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#ffffff', 50);
      for (let i = 0; i < 70; i++) { // falling snow, same phase both sides
        const sx = (rand() * w + t * 14) % w;
        const sy = (rand() * h + t * 34) % h;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.arc(sx, sy, 1.6 + rand() * 1.8, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'reef':
      reefBackdrop(ctx, rand, world, w, h, groundY, t);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#ff8fa3', 44);
      break;
    case 'market':
      starField(ctx, rand, w, h, 36, '#ffffff');
      skyline(ctx, rand, w, groundY - 118, world.far, '#ffd166', false);
      marketStalls(ctx, rand, world, w, groundY);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#ffd166', 40);
      stringLights(ctx, rand, w, 22, 34, world.colours);
      stringLights(ctx, rand, w, 74, 26, world.colours);
      break;
    case 'clockwork':
      skyline(ctx, rand, w, groundY - 40, world.far, '#ffd166', true);
      skyline(ctx, rand, w, groundY + 2, world.mid, '#ffd166', true);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#ffd166', 34);
      bunting(ctx, rand, w, 26, world.colours);
      break;
    case 'shrine':
      starField(ctx, rand, w, h, 34, '#ffffff');
      bambooRow(ctx, rand, w, groundY + 4, world.far);
      // torii gate silhouette
      ctx.fillStyle = '#a63d40';
      const gx = w * 0.5;
      ctx.fillRect(gx - 96, 120, 192, 15);
      ctx.fillRect(gx - 78, 158, 156, 11);
      ctx.fillRect(gx - 72, 120, 15, groundY - 116);
      ctx.fillRect(gx + 57, 120, 15, groundY - 116);
      ctx.fillRect(gx - 7, 135, 14, 34);
      groundBand(ctx, world, w, h, groundY);
      // stone path
      ctx.fillStyle = 'rgba(230,235,225,0.5)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(gx, groundY + 16 + i * 24, 34 + i * 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      groundSpeckle(ctx, rand, w, h, groundY, '#ff8fa3', 46);
      break;
    case 'pirate':
      starField(ctx, rand, w, h, 30, '#ffffff');
      silhouetteHills(ctx, rand, w, groundY - 70, 64, world.far);
      // ship silhouette on the horizon
      ctx.fillStyle = world.mid;
      const shx = w * 0.78, shy = groundY - 46;
      ctx.beginPath();
      ctx.moveTo(shx - 62, shy); ctx.lineTo(shx + 62, shy);
      ctx.lineTo(shx + 40, shy + 24); ctx.lineTo(shx - 40, shy + 24);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(shx - 3, shy - 96, 6, 96);
      ctx.beginPath();
      ctx.moveTo(shx + 4, shy - 92); ctx.lineTo(shx + 4, shy - 14); ctx.lineTo(shx + 52, shy - 14);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(shx - 4, shy - 80); ctx.lineTo(shx - 4, shy - 14); ctx.lineTo(shx - 44, shy - 14);
      ctx.closePath(); ctx.fill();
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#8a5a2b', 40);
      bunting(ctx, rand, w, 28, world.colours);
      break;
    case 'balloons':
      silhouetteHills(ctx, rand, w, groundY - 60, 60, world.far);
      silhouetteHills(ctx, rand, w, groundY - 16, 44, world.mid);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#ffffff', 52);
      // clouds
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      for (let i = 0; i < 6; i++) {
        const cx = ((rand() * w + t * 9) % (w + 160)) - 80;
        const cy = 36 + rand() * 110;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 44, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 28, cy + 5, 30, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 30, cy + 5, 32, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'observatory':
      observatoryBackdrop(ctx, rand, world, w, groundY);
      silhouetteHills(ctx, rand, w, groundY - 26, 44, world.far);
      groundBand(ctx, world, w, h, groundY);
      groundSpeckle(ctx, rand, w, h, groundY, '#f9e784', 36);
      stringLights(ctx, rand, w, 20, 26, world.colours);
      break;
    default:
      silhouetteHills(ctx, rand, w, groundY - 50, 60, world.far);
      groundBand(ctx, world, w, h, groundY);
  }
  return groundY;
}
