// Twin Lanterns — twenty little prop painters.
// Every object in every world is drawn by one of these, in code, at any size
// and colour. A difference is just one prop drawn differently in the twin.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
const INK = 'rgba(20,16,40,0.55)';

const PAINTERS = {
  lantern(ctx, s, c, t, seed) {
    const glow = 0.75 + 0.25 * Math.sin(t * 2.4 + seed * 9);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.7);
    g.addColorStop(0, 'rgba(255,205,110,' + (0.5 * glow).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g; circle(ctx, 0, 0, s * 1.7, g);
    line(ctx, 0, -s * 1.5, 0, -s * 0.95, INK, s * 0.09);
    ellipse(ctx, 0, 0, s * 0.78, s * 0.95, c);
    ctx.strokeStyle = 'rgba(120,40,20,0.45)'; ctx.lineWidth = s * 0.07;
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s + s * 0.12, s * 0.95, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rrect(ctx, -s * 0.34, -s * 1.08, s * 0.68, s * 0.2, s * 0.06, '#8a5a2b');
    rrect(ctx, -s * 0.34, s * 0.9, s * 0.68, s * 0.2, s * 0.06, '#8a5a2b');
    line(ctx, 0, s * 1.1, 0, s * 1.45, '#c0392b', s * 0.1);
    circle(ctx, 0, s * 1.5, s * 0.13, '#c0392b');
  },
  cat(ctx, s, c) {
    ellipse(ctx, 0, s * 0.42, s * 0.72, s * 0.55, c);                    // body
    circle(ctx, -s * 0.42, -s * 0.28, s * 0.46, c);                     // head
    tri(ctx, -s * 0.82, -s * 0.55, -s * 0.72, -s * 1.0, -s * 0.38, -s * 0.68, c);
    tri(ctx, -s * 0.38, -s * 0.68, -s * 0.14, -s * 1.02, -s * 0.04, -s * 0.52, c);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.62, s * 0.62);
    ctx.quadraticCurveTo(s * 1.25, s * 0.55, s * 1.12, -s * 0.25); ctx.stroke(); // tail
    circle(ctx, -s * 0.56, -s * 0.32, s * 0.07, '#22223a');
    circle(ctx, -s * 0.26, -s * 0.32, s * 0.07, '#22223a');
    tri(ctx, -s * 0.45, -s * 0.16, -s * 0.36, -s * 0.16, -s * 0.4, -s * 0.08, '#ff8fa3');
    line(ctx, -s * 0.9, -s * 0.14, -s * 0.62, -s * 0.18, INK, s * 0.045);
    line(ctx, -s * 0.16, -s * 0.18, s * 0.1, -s * 0.14, INK, s * 0.045);
    ellipse(ctx, -s * 0.3, s * 0.92, s * 0.26, s * 0.13, c);
    ellipse(ctx, s * 0.34, s * 0.92, s * 0.26, s * 0.13, c);
  },
  boat(ctx, s, c, t, seed) {
    const bob = Math.sin(t * 1.6 + seed * 7) * s * 0.05;
    ctx.translate(0, bob);
    line(ctx, 0, -s * 1.25, 0, s * 0.35, '#6b4a2b', s * 0.1);
    tri(ctx, s * 0.08, -s * 1.2, s * 0.08, s * 0.28, s * 0.95, s * 0.28, c);
    tri(ctx, -s * 0.08, -s * 1.05, -s * 0.08, s * 0.28, -s * 0.72, s * 0.28, '#f4f1de');
    tri(ctx, 0, -s * 1.25, s * 0.55, -s * 1.12, 0, -s * 0.98, '#ff6b6b');
    ctx.beginPath();
    ctx.moveTo(-s * 1.15, s * 0.38); ctx.lineTo(s * 1.15, s * 0.38);
    ctx.lineTo(s * 0.78, s * 0.92); ctx.lineTo(-s * 0.78, s * 0.92); ctx.closePath();
    ctx.fillStyle = '#8a5a2b'; ctx.fill();
    rrect(ctx, -s * 1.15, s * 0.3, s * 2.3, s * 0.18, s * 0.06, c);
    circle(ctx, -s * 0.45, s * 0.66, s * 0.13, '#ffd166');
    circle(ctx, s * 0.05, s * 0.66, s * 0.13, '#ffd166');
    circle(ctx, s * 0.55, s * 0.66, s * 0.13, '#ffd166');
  },
  tree(ctx, s, c) {
    rrect(ctx, -s * 0.13, s * 0.25, s * 0.26, s * 0.85, s * 0.08, '#6b4a2b');
    circle(ctx, 0, -s * 0.42, s * 0.72, c);
    circle(ctx, -s * 0.55, -s * 0.05, s * 0.5, c);
    circle(ctx, s * 0.55, -s * 0.05, s * 0.5, c);
    circle(ctx, -s * 0.3, -s * 0.55, s * 0.11, '#ff6b6b');
    circle(ctx, s * 0.34, -s * 0.3, s * 0.11, '#ffd166');
    circle(ctx, s * 0.05, -s * 0.05, s * 0.11, '#ff6b6b');
    circle(ctx, -s * 0.62, s * 0.08, s * 0.1, '#ffd166');
  },
  house(ctx, s, c) {
    rrect(ctx, -s * 0.78, -s * 0.05, s * 1.56, s * 1.1, s * 0.06, '#f4ead8');
    tri(ctx, -s * 0.98, -s * 0.02, s * 0.98, -s * 0.02, 0, -s * 0.95, c);
    rrect(ctx, s * 0.42, -s * 0.85, s * 0.3, s * 0.55, s * 0.04, '#9a8a7a');
    rrect(ctx, -s * 0.2, s * 0.32, s * 0.42, s * 0.73, s * 0.16, '#8a5a2b');
    circle(ctx, s * 0.12, s * 0.68, s * 0.055, '#ffd166');
    rrect(ctx, -s * 0.66, s * 0.18, s * 0.36, s * 0.36, s * 0.04, '#ffd166');
    rrect(ctx, s * 0.34, s * 0.18, s * 0.36, s * 0.36, s * 0.04, '#ffd166');
    line(ctx, -s * 0.48, s * 0.18, -s * 0.48, s * 0.54, '#8a5a2b', s * 0.05);
    line(ctx, s * 0.52, s * 0.18, s * 0.52, s * 0.54, '#8a5a2b', s * 0.05);
  },
  star(ctx, s, c, t, seed) {
    const tw = 1 + 0.1 * Math.sin(t * 3 + seed * 11);
    ctx.scale(tw, tw);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, -s * 0.14, -s * 0.05, s * 0.07, '#22223a');
    circle(ctx, s * 0.16, -s * 0.05, s * 0.07, '#22223a');
  },
  moon(ctx, s, c) {
    // crescent as a single path (never destination-out: it would eat the sky)
    ctx.beginPath();
    ctx.arc(0, 0, s, Math.PI * 0.42, Math.PI * 1.58);
    ctx.quadraticCurveTo(s * 0.55, 0, Math.cos(Math.PI * 0.42) * s, Math.sin(Math.PI * 0.42) * s);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, -s * 0.45, s * 0.18, s * 0.08, '#22223a');
  },
  flower(ctx, s, c) {
    line(ctx, 0, s * 1.05, 0, s * 0.1, '#3f7d4e', s * 0.11);
    ellipse(ctx, -s * 0.3, s * 0.55, s * 0.32, s * 0.16, '#4c995f');
    ellipse(ctx, s * 0.3, s * 0.78, s * 0.32, s * 0.16, '#4c995f');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, Math.cos(a) * s * 0.48, -s * 0.35 + Math.sin(a) * s * 0.48, s * 0.34, s * 0.34, c);
    }
    circle(ctx, 0, -s * 0.35, s * 0.3, '#ffd166');
    circle(ctx, -s * 0.1, -s * 0.4, s * 0.05, '#22223a');
    circle(ctx, s * 0.12, -s * 0.4, s * 0.05, '#22223a');
  },
  mushroom(ctx, s, c) {
    rrect(ctx, -s * 0.34, -s * 0.05, s * 0.68, s * 1.0, s * 0.24, '#f4ead8');
    ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.95, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    circle(ctx, -s * 0.45, -s * 0.5, s * 0.17, '#fff8ec');
    circle(ctx, s * 0.3, -s * 0.68, s * 0.13, '#fff8ec');
    circle(ctx, s * 0.58, -s * 0.28, s * 0.11, '#fff8ec');
    circle(ctx, -s * 0.12, s * 0.42, s * 0.06, '#22223a');
    circle(ctx, s * 0.14, s * 0.42, s * 0.06, '#22223a');
  },
  balloon(ctx, s, c, t, seed) {
    ctx.translate(0, Math.sin(t * 1.1 + seed * 8) * s * 0.07);
    ellipse(ctx, 0, -s * 0.35, s * 0.85, s * 0.98, c);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.35, s * 0.85, s * 0.98, 0, 0, Math.PI * 2); ctx.clip();
    ellipse(ctx, 0, -s * 0.35, s * 0.34, s * 0.98, 'rgba(255,255,255,0.4)');
    ellipse(ctx, -s * 0.62, -s * 0.35, s * 0.2, s * 0.98, 'rgba(20,16,40,0.18)');
    ellipse(ctx, s * 0.62, -s * 0.35, s * 0.2, s * 0.98, 'rgba(20,16,40,0.18)');
    ctx.restore();
    line(ctx, -s * 0.4, s * 0.5, -s * 0.3, s * 0.95, INK, s * 0.05);
    line(ctx, s * 0.4, s * 0.5, s * 0.3, s * 0.95, INK, s * 0.05);
    rrect(ctx, -s * 0.34, s * 0.92, s * 0.68, s * 0.42, s * 0.08, '#8a5a2b');
  },
  flag(ctx, s, c, t, seed) {
    line(ctx, -s * 0.55, -s * 1.15, -s * 0.55, s * 1.1, '#6b4a2b', s * 0.1);
    const wave = Math.sin(t * 4 + seed * 6) * s * 0.08;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 1.12);
    ctx.quadraticCurveTo(s * 0.25, -s * 1.25 + wave, s * 0.95, -s * 1.02 + wave);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.72 + wave, -s * 0.5, -s * 0.55);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, s * 0.12, -s * 0.9 + wave * 0.6, s * 0.16, '#fff8ec');
    circle(ctx, -s * 0.55, -s * 1.22, s * 0.11, '#ffd166');
  },
  fish(ctx, s, c, t, seed) {
    ctx.translate(0, Math.sin(t * 2 + seed * 9) * s * 0.06);
    ellipse(ctx, -s * 0.1, 0, s * 0.85, s * 0.5, c);
    tri(ctx, s * 0.62, 0, s * 1.2, -s * 0.55, s * 1.2, s * 0.55, c);
    tri(ctx, -s * 0.1, -s * 0.42, s * 0.3, -s * 0.85, s * 0.42, -s * 0.35, 'rgba(255,255,255,0.45)');
    ctx.strokeStyle = 'rgba(20,16,40,0.3)'; ctx.lineWidth = s * 0.07;
    for (const k of [-0.35, 0.05]) {
      ctx.beginPath(); ctx.arc(k * s, 0, s * 0.34, -1.1, 1.1); ctx.stroke();
    }
    circle(ctx, -s * 0.58, -s * 0.12, s * 0.11, '#fff');
    circle(ctx, -s * 0.6, -s * 0.12, s * 0.06, '#22223a');
    circle(ctx, -s * 0.95, -s * 0.55, s * 0.1, 'rgba(255,255,255,0.65)');
    circle(ctx, -s * 1.12, -s * 0.85, s * 0.07, 'rgba(255,255,255,0.5)');
  },
  shell(ctx, s, c) {
    ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.95, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,60,0.4)'; ctx.lineWidth = s * 0.07;
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (i * Math.PI) / 4;
      line(ctx, 0, s * 0.35, Math.cos(a) * s * 0.95, s * 0.35 + Math.sin(a) * s * 0.95,
           'rgba(120,50,60,0.4)', s * 0.07);
    }
    ellipse(ctx, 0, s * 0.42, s * 0.42, s * 0.2, '#fff1e0');
    circle(ctx, 0, s * 0.1, s * 0.24, '#fff8ec');
    circle(ctx, -s * 0.08, s * 0.06, s * 0.09, 'rgba(255,255,255,0.9)');
  },
  clock(ctx, s, c, t) {
    rrect(ctx, -s * 0.55, s * 0.72, s * 1.1, s * 0.34, s * 0.08, '#6b4a2b');
    circle(ctx, 0, -s * 0.1, s * 0.92, c);
    circle(ctx, 0, -s * 0.1, s * 0.76, '#fff8ec');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circle(ctx, Math.cos(a) * s * 0.62, -s * 0.1 + Math.sin(a) * s * 0.62, s * 0.045, '#8a5a2b');
    }
    const mins = t * 0.5, hrs = t * 0.5 / 12 + 2.2;
    line(ctx, 0, -s * 0.1, Math.cos(hrs - Math.PI / 2) * s * 0.42,
         -s * 0.1 + Math.sin(hrs - Math.PI / 2) * s * 0.42, '#22223a', s * 0.1);
    line(ctx, 0, -s * 0.1, Math.cos(mins - Math.PI / 2) * s * 0.62,
         -s * 0.1 + Math.sin(mins - Math.PI / 2) * s * 0.62, '#22223a', s * 0.07);
    circle(ctx, 0, -s * 0.1, s * 0.09, '#c0392b');
  },
  umbrella(ctx, s, c) {
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 1.05, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 1.05, Math.PI, 0); ctx.closePath(); ctx.clip();
    tri(ctx, 0, -s * 1.0, -s * 0.55, s * 0.1, s * 0.55, s * 0.1, 'rgba(255,255,255,0.35)');
    ctx.restore();
    for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.beginPath(); ctx.arc(k * s, s * 0.05, s * 0.18, 0, Math.PI);
      ctx.fillStyle = 'rgba(20,16,40,0.16)'; ctx.fill();
    }
    line(ctx, 0, -s * 1.0, 0, s * 0.95, '#6b4a2b', s * 0.09);
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(s * 0.18, s * 0.95, s * 0.18, Math.PI, 0, true); ctx.stroke();
    circle(ctx, 0, -s * 1.08, s * 0.09, '#ffd166');
  },
  kite(ctx, s, c, t, seed) {
    ctx.rotate(Math.sin(t * 1.8 + seed * 5) * 0.09);
    tri(ctx, 0, -s * 1.05, s * 0.72, -s * 0.1, 0, s * 0.55, c);
    tri(ctx, 0, -s * 1.05, -s * 0.72, -s * 0.1, 0, s * 0.55, 'rgba(255,255,255,0.4)');
    tri(ctx, -s * 0.72, -s * 0.1, s * 0.72, -s * 0.1, 0, s * 0.55, 'rgba(20,16,40,0.15)');
    ctx.strokeStyle = INK; ctx.lineWidth = s * 0.045;
    ctx.beginPath(); ctx.moveTo(0, s * 0.55);
    ctx.quadraticCurveTo(s * 0.5, s * 1.0, s * 0.15, s * 1.5); ctx.stroke();
    tri(ctx, s * 0.28, s * 0.95, s * 0.62, s * 0.85, s * 0.5, s * 1.18, '#ffd166');
    tri(ctx, s * 0.05, s * 1.3, s * 0.4, s * 1.22, s * 0.3, s * 1.52, '#ff6b6b');
  },
  candle(ctx, s, c, t, seed) {
    const flick = Math.sin(t * 9 + seed * 13) * s * 0.05;
    const g = ctx.createRadialGradient(0, -s * 0.85, 2, 0, -s * 0.85, s * 1.25);
    g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    circle(ctx, 0, -s * 0.85, s * 1.25, g);
    rrect(ctx, -s * 0.36, -s * 0.35, s * 0.72, s * 1.3, s * 0.12, c);
    ellipse(ctx, 0, -s * 0.35, s * 0.36, s * 0.12, 'rgba(255,255,255,0.55)');
    ellipse(ctx, flick, -s * 0.82, s * 0.17, s * 0.34, '#ffb84d');
    ellipse(ctx, flick, -s * 0.74, s * 0.09, s * 0.2, '#fff3c4');
    ellipse(ctx, 0, s * 1.02, s * 0.62, s * 0.14, '#8a5a2b');
  },
  teapot(ctx, s, c, t, seed) {
    ellipse(ctx, 0, s * 0.32, s * 0.82, s * 0.62, c);
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, s * 0.05);
    ctx.quadraticCurveTo(-s * 1.3, -s * 0.35, -s * 1.18, -s * 0.72);
    ctx.quadraticCurveTo(-s * 0.85, -s * 0.3, -s * 0.55, -s * 0.18);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(s * 0.85, s * 0.3, s * 0.38, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, 0, -s * 0.3, s * 0.42, s * 0.16, 'rgba(20,16,40,0.2)');
    circle(ctx, 0, -s * 0.48, s * 0.15, '#ffd166');
    circle(ctx, -s * 0.25, s * 0.35, s * 0.13, 'rgba(255,255,255,0.5)');
    circle(ctx, s * 0.25, s * 0.5, s * 0.1, 'rgba(255,255,255,0.5)');
    const steam = 0.35 + 0.2 * Math.sin(t * 3 + seed * 7);
    ctx.strokeStyle = 'rgba(255,255,255,' + steam.toFixed(2) + ')'; ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(-s * 1.15, -s * 0.85);
    ctx.quadraticCurveTo(-s * 1.0, -s * 1.1, -s * 1.18, -s * 1.35); ctx.stroke();
  },
  bird(ctx, s, c, t, seed) {
    ctx.translate(0, Math.sin(t * 2.6 + seed * 10) * s * 0.06);
    ellipse(ctx, 0, s * 0.15, s * 0.72, s * 0.52, c);
    circle(ctx, -s * 0.55, -s * 0.28, s * 0.4, c);
    tri(ctx, -s * 0.88, -s * 0.32, -s * 1.3, -s * 0.18, -s * 0.86, -s * 0.08, '#ffb84d');
    ellipse(ctx, s * 0.08, s * 0.18, s * 0.44, s * 0.3, 'rgba(255,255,255,0.4)');
    tri(ctx, s * 0.6, s * 0.05, s * 1.25, -s * 0.3, s * 1.15, s * 0.35, c);
    circle(ctx, -s * 0.64, -s * 0.36, s * 0.09, '#fff');
    circle(ctx, -s * 0.66, -s * 0.36, s * 0.05, '#22223a');
    circle(ctx, -s * 0.42, -s * 0.12, s * 0.11, 'rgba(255,143,163,0.8)');
    line(ctx, -s * 0.1, s * 0.62, -s * 0.1, s * 0.9, '#ffb84d', s * 0.07);
    line(ctx, s * 0.2, s * 0.62, s * 0.2, s * 0.9, '#ffb84d', s * 0.07);
  },
  book(ctx, s, c) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.95, -s * 0.95, -s * 0.8);
    ctx.lineTo(-s * 0.95, s * 0.72);
    ctx.quadraticCurveTo(-s * 0.55, s * 0.55, 0, s * 0.78);
    ctx.quadraticCurveTo(s * 0.55, s * 0.55, s * 0.95, s * 0.72);
    ctx.lineTo(s * 0.95, -s * 0.8);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.95, 0, -s * 0.72);
    ctx.closePath(); ctx.fillStyle = '#fff8ec'; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.14; ctx.stroke();
    line(ctx, 0, -s * 0.72, 0, s * 0.78, 'rgba(20,16,40,0.25)', s * 0.06);
    for (let i = 0; i < 3; i++) {
      const y = -s * 0.38 + i * s * 0.34;
      line(ctx, -s * 0.72, y, -s * 0.22, y - s * 0.06, 'rgba(20,16,40,0.4)', s * 0.07);
      line(ctx, s * 0.22, y - s * 0.06, s * 0.72, y, 'rgba(20,16,40,0.4)', s * 0.07);
    }
    tri(ctx, s * 0.55, s * 0.6, s * 0.8, s * 0.66, s * 0.62, s * 1.05, '#c0392b');
  },
  key(ctx, s, c) {
    ctx.rotate(-0.6);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.24;
    ctx.beginPath(); ctx.arc(-s * 0.55, 0, s * 0.48, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -s * 0.12, 0, s * 1.05, 0, c, s * 0.24);
    line(ctx, s * 0.72, 0, s * 0.72, s * 0.45, c, s * 0.2);
    line(ctx, s * 1.02, 0, s * 1.02, s * 0.58, c, s * 0.2);
    circle(ctx, -s * 0.72, -s * 0.3, s * 0.1, 'rgba(255,255,255,0.7)');
  },
};

export const PROP_TYPES = Object.keys(PAINTERS);

// Draw one prop centred at (x, y); s is roughly its half-height.
export function drawProp(ctx, type, x, y, s, colour, flip, t, seed) {
  const painter = PAINTERS[type] || PAINTERS.star;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  // soft ground shadow so props sit in the scene instead of floating on it
  ellipse(ctx, 0, s * 1.02, s * 0.72, s * 0.16, 'rgba(10,8,26,0.22)');
  painter(ctx, s, colour, t, seed);
  ctx.restore();
}
