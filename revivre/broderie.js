// Les points de broderie de la Tapisserie de Tharoiseau, à la manière de la tapisserie de Bayeux.
// Tout est dessiné par le code : toile de lin, points couchés (remplissages), point de tige (contours), visages au petit point.

export const WOOL = { red: '#a3442e', rust: '#b8623a', ochre: '#c4923a', gold: '#d8b257', green: '#6d7d3e', dkgreen: '#3f5233', blue: '#3c4b6d', ltblue: '#8196ab', brown: '#5b3c27', black: '#2a1f19', buff: '#dcc49b', cream: '#efe3c6', pink: '#c98a78', violet: '#6b4a73' };
const CORPO = ['#c8443a', '#9b59d0', '#3d8fd1', '#e08a2e'];   // Salmons, Cookies, Kbis, Ultrasons (couleurs du jeu)

let SEED = 1; const R = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
export const reseed = s => { SEED = s || 1; };
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function shade(c, k) { const [r, g, b] = hex(c); const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(r)},${f(g)},${f(b)})`; }

// ------------------------------------------------------------------ la toile de lin
export function linen(g, w, h, base = '#e4d5b3') {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const tr = g.getTransform(), DW = Math.round(w * tr.a), DH = Math.round(h * tr.d);   // la trame se tisse en pixels réels, quelle que soit l'échelle du canevas
  const im = g.getImageData(Math.round(tr.e), Math.round(tr.f), DW, DH), d = im.data;
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
    const i = (y * DW + x) * 4, weave = ((x % 3 === 0) ? -6 : 0) + ((y % 3 === 0) ? -5 : 0), n = (R() - 0.5) * 16 + weave;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8;
  }
  g.putImageData(im, Math.round(tr.e), Math.round(tr.f));
  // fils irréguliers (slubs) et taches de l'âge
  for (let i = 0; i < w * h / 900; i++) { g.strokeStyle = `rgba(${R() < 0.5 ? '120,95,60' : '255,248,230'},${0.06 + R() * 0.08})`; g.lineWidth = 0.8 + R(); const x = R() * w, y = R() * h; g.beginPath(); if (R() < 0.5) { g.moveTo(x, y); g.lineTo(x + 6 + R() * 30, y + (R() - 0.5)); } else { g.moveTo(x, y); g.lineTo(x + (R() - 0.5), y + 6 + R() * 24); } g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 90, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(140,100,50,.07)'); rg.addColorStop(1, 'rgba(140,100,50,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}

// ------------------------------------------------------------------ les points de broderie
// Point couché : de longs fils parallèles posés sur la forme, tenus par de petits points de couchure perpendiculaires.
export function laid(g, path, color, o = {}) {
  const ang = o.angle ?? 0.55, gap = o.gap ?? 2.3, lw = o.lw ?? 1.75, bb = o.bb || [0, 0, g.canvas.width, g.canvas.height];
  g.save(); g.clip(path);
  g.fillStyle = shade(color, -0.32); g.fill(path);
  const [x0, y0, x1, y1] = bb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, c = Math.cos(ang), s = Math.sin(ang);
  g.lineCap = 'round';
  for (let k = -rad; k <= rad; k += gap) {
    const j = (R() - 0.5) * 0.10; g.strokeStyle = shade(color, j + (R() < 0.08 ? -0.12 : 0)); g.lineWidth = lw * (0.85 + R() * 0.3);
    g.beginPath(); const px = cx - s * k, py = cy + c * k, wob = (R() - 0.5) * 0.8; g.moveTo(px - c * rad, py - s * rad + wob); g.lineTo(px + c * rad, py + s * rad - wob); g.stroke();
  }
  // reflet du fil
  g.globalAlpha = 0.18; g.strokeStyle = '#fff8e8'; g.lineWidth = 0.6;
  for (let k = -rad; k <= rad; k += gap * 3) { g.beginPath(); const px = cx - s * k + 0.5, py = cy + c * k - 0.4; g.moveTo(px - c * rad, py - s * rad); g.lineTo(px + c * rad, py + s * rad); g.stroke(); }
  g.globalAlpha = 1;
  if (o.couch !== false) { const cg = o.couchGap ?? 8.5; g.strokeStyle = shade(color, -0.42); g.lineWidth = 0.9; g.globalAlpha = 0.55;
    for (let k = -rad; k <= rad; k += cg) { g.setLineDash([1.6, 3.4 + R()]); g.lineDashOffset = R() * 5; g.beginPath(); const px = cx + c * k, py = cy + s * k; g.moveTo(px + s * rad, py - c * rad); g.lineTo(px - s * rad, py + c * rad); g.stroke(); }
    g.setLineDash([]); g.globalAlpha = 1; }
  g.restore();
}
// Point de tige : le contour, en petits points qui se chevauchent.
export function stem(g, path, color = WOOL.black, w = 2.1) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = shade(color, -0.25); g.lineWidth = w + 0.6; g.setLineDash([3.6, 1.0]); g.stroke(path);
  g.strokeStyle = color; g.lineWidth = w; g.lineDashOffset = 2.2; g.setLineDash([3.2, 1.4]); g.stroke(path);
  g.strokeStyle = shade(color, 0.25); g.lineWidth = w * 0.35; g.lineDashOffset = 1; g.setLineDash([2.2, 2.4]); g.stroke(path);
  g.restore();
}
const P = f => { const p = new Path2D(); f(p); return p; };
const bbOf = (x, y, w, h) => [x, y, x + w, y + h];

// Texte brodé (capitales romaines, comme les légendes de Bayeux) : des fils couchés à l'intérieur des lettres.
export function stitchText(g, txt, x, y, o = {}) {
  const size = o.size || 18, font = `${o.weight || 700} ${size}px ${o.font || 'Cinzel, serif'}`, color = o.color || WOOL.blue;
  const m = document.createElement('canvas').getContext('2d'); m.font = font; if (o.ls) m.letterSpacing = o.ls + 'px'; const tw = Math.ceil(m.measureText(txt).width) + 8, th = Math.ceil(size * 1.5);
  const c = document.createElement('canvas'); c.width = tw * 2; c.height = th * 2; const t = c.getContext('2d'); t.scale(2, 2);
  const mk = document.createElement('canvas'); mk.width = c.width; mk.height = c.height; const mt = mk.getContext('2d'); mt.scale(2, 2);
  mt.font = font; mt.textBaseline = 'middle'; mt.fillStyle = '#000'; if (o.ls) mt.letterSpacing = o.ls + 'px'; mt.fillText(txt, 4, th / 2);
  t.lineCap = 'round';
  for (let k = -th; k < tw + th; k += 1.5) { t.strokeStyle = shade(color, (R() - 0.5) * 0.18); t.lineWidth = 1.3; t.beginPath(); t.moveTo(k, 0); t.lineTo(k + th * 0.5, th); t.stroke(); }
  t.globalAlpha = 0.25; t.strokeStyle = '#fff6e0'; t.lineWidth = 0.4; for (let k = -th; k < tw + th; k += 4.5) { t.beginPath(); t.moveTo(k + 0.4, 0); t.lineTo(k + 0.4 + th * 0.5, th); t.stroke(); } t.globalAlpha = 1;
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'destination-in'; t.drawImage(mk, 0, 0); t.globalCompositeOperation = 'source-over';
  const ax = o.align === 'center' ? x - tw / 2 : o.align === 'right' ? x - tw : x;
  g.save(); g.shadowColor = 'rgba(40,25,10,.45)'; g.shadowBlur = 1.2; g.shadowOffsetY = 0.8; g.drawImage(c, ax, y - th / 2, tw, th); g.restore();
  return tw;
}

// Visage au petit point : le selfie réduit à une grille, chaque case devient un point oblique de laine.
export function tentFace(g, img, cx, cy, r, o = {}) {
  const n = o.cells || 26, cell = (2 * r) / n;
  if (img) {
    const c = document.createElement('canvas'); c.width = c.height = n; const t = c.getContext('2d'); const s = Math.min(img.width, img.height);
    t.drawImage(img, (img.width - s) / 2, (img.height - s) / 2 - s * 0.02, s, s, 0, 0, n, n);
    const d = t.getImageData(0, 0, n, n).data, q = v => Math.round(v / 36) * 36;
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = WOOL.black; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.lineCap = 'round';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4; let rr = d[i], gg = d[i + 1], bb = d[i + 2]; const l = 0.3 * rr + 0.59 * gg + 0.11 * bb;
      rr = l + (rr - l) * 0.8 + 10; gg = l + (gg - l) * 0.8 + 3; bb = l + (bb - l) * 0.8 - 8;   // couleurs de laine : un peu moins saturées, plus chaudes
      const col = `rgb(${q(rr)},${q(gg)},${q(bb)})`, px = cx - r + x * cell, py = cy - r + y * cell;
      g.strokeStyle = col; g.lineWidth = cell * 0.78; g.beginPath(); g.moveTo(px + cell * 0.12, py + cell * 0.88); g.lineTo(px + cell * 0.88, py + cell * 0.12); g.stroke();
    }
    g.globalAlpha = 0.16; g.strokeStyle = '#fff'; g.lineWidth = cell * 0.18; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const px = cx - r + x * cell, py = cy - r + y * cell; g.beginPath(); g.moveTo(px + cell * 0.3, py + cell * 0.55); g.lineTo(px + cell * 0.6, py + cell * 0.25); g.stroke(); }
    g.restore();
  } else { const p = P(p => p.arc(cx, cy, r, 0, 7)); laid(g, p, WOOL.buff, { bb: bbOf(cx - r, cy - r, 2 * r, 2 * r), angle: 1.2 }); }
  const ring = P(p => p.arc(cx, cy, r + 1.2, 0, 7)); stem(g, ring, o.ring || WOOL.ochre, 2.4);
}

// ------------------------------------------------------------------ personnages, à la manière de Bayeux (avec la tête du joueur)
// pose : 'stand' | 'walk' | 'point' | 'cheer' | 'bent' (au pilori) | 'photo' | 'hold'
export function figure(g, x, gy, s, o = {}) {
  const tunic = o.tunic || WOOL.green, legs = o.legs || WOOL.blue, dir = o.dir || 1, pose = o.pose || 'stand';
  const hip = gy - 44 * s, bend = pose === 'bent' ? 1 : 0;
  // jambes
  const lg = P(p => { const st = pose === 'walk' ? 9 : 5; p.moveTo(x - 4 * s, hip); p.lineTo(x - st * s, gy - 2 * s); p.moveTo(x + 4 * s, hip); p.lineTo(x + st * s * (pose === 'walk' ? 0.4 : 1) + (pose === 'walk' ? 6 * s * dir : 0), gy - 2 * s); });
  g.save(); g.lineCap = 'round'; g.strokeStyle = shade(legs, -0.3); g.lineWidth = 6.4 * s; g.stroke(lg); g.strokeStyle = legs; g.lineWidth = 5 * s; g.setLineDash([3, 1.2]); g.stroke(lg); g.restore();
  for (const fx of [-1, 1]) { const f = P(p => p.ellipse(x + fx * 6 * s + 2.5 * s * dir, gy - 1.5 * s, 4.5 * s, 2.2 * s, 0, 0, 7)); laid(g, f, WOOL.black, { bb: bbOf(x - 14 * s, gy - 6 * s, 28 * s, 8 * s), couch: false }); }
  // tunique (penchée en avant au pilori)
  g.save(); g.translate(x, hip); g.rotate(bend * 1.0 * dir);
  const tu = P(p => { p.moveTo(-10 * s, -36 * s); p.lineTo(10 * s, -36 * s); p.quadraticCurveTo(15 * s, -14 * s, 16 * s, 6 * s); p.lineTo(-16 * s, 6 * s); p.quadraticCurveTo(-15 * s, -14 * s, -10 * s, -36 * s); p.closePath(); });
  laid(g, tu, tunic, { bb: bbOf(-18 * s, -38 * s, 36 * s, 46 * s), angle: 1.35 });
  const belt = P(p => p.rect(-13 * s, -10 * s, 26 * s, 3.4 * s)); laid(g, belt, WOOL.gold, { bb: bbOf(-14 * s, -11 * s, 28 * s, 5 * s), couch: false, angle: 0 });
  stem(g, tu, WOOL.black, 1.8 * Math.max(1, s));
  if (o.cape) { const cp = P(p => { p.moveTo(-10 * s * dir, -36 * s); p.quadraticCurveTo(-22 * s * dir, -10 * s, -18 * s * dir, 8 * s); p.lineTo(-12 * s * dir, 6 * s); p.closePath(); }); laid(g, cp, o.cape, { bb: bbOf(-24 * s, -38 * s, 48 * s, 48 * s), angle: 0.3 }); stem(g, cp, WOOL.black, 1.6); }
  // bras
  const arm = (side, a1, a2) => { const sx = side * 10 * s, sy = -32 * s, ex = sx + Math.sin(a1) * 13 * s, ey = sy + Math.cos(a1) * 13 * s, hx = ex + Math.sin(a2) * 12 * s, hy = ey + Math.cos(a2) * 12 * s;
    const a = P(p => { p.moveTo(sx, sy); p.lineTo(ex, ey); p.lineTo(hx, hy); }); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = shade(tunic, -0.35); g.lineWidth = 5.6 * s; g.stroke(a); g.strokeStyle = tunic; g.lineWidth = 4.2 * s; g.setLineDash([3, 1]); g.stroke(a); g.restore();
    const h = P(p => p.arc(hx, hy, 2.6 * s, 0, 7)); laid(g, h, WOOL.buff, { bb: bbOf(hx - 4 * s, hy - 4 * s, 8 * s, 8 * s), couch: false }); return [hx, hy]; };
  const A = { stand: [[0.25, 0.1], [-0.25, -0.1]], walk: [[0.6, 0.3], [-0.5, -0.2]], point: [[0.3, 0.1], [2.5, 2.9]], cheer: [[2.7, 3.0], [-2.7, -3.0]], bent: [[1.5, 1.5], [-1.5, -1.5]], photo: [[0.35, 0.2], [2.4, 3.1]], hold: [[1.2, 2.2], [-1.2, -2.2]], hug: [[1.9, 1.7], [-1.9, -1.7]] }[pose] || [[0.25, 0.1], [-0.25, -0.1]];
  const hl = arm(-1 * dir, A[0][0] * -dir, A[0][1] * -dir), hr = arm(1 * dir, A[1][0] * -dir, A[1][1] * -dir);
  // tête : le selfie au petit point
  const hr0 = (o.head || 18.5) * s; tentFace(g, o.img, 0, -36 * s - hr0 - 1 * s, hr0, { cells: Math.max(18, Math.round(hr0 / 1.05)), ring: o.ring || WOOL.ochre });
  if (o.crown) { const cr = P(p => { const y = -36 * s - 2 * hr0 - 1 * s; p.moveTo(-9 * s, y + 3 * s); p.lineTo(-11 * s, y - 9 * s); p.lineTo(-4 * s, y - 2 * s); p.lineTo(0, y - 11 * s); p.lineTo(4 * s, y - 2 * s); p.lineTo(11 * s, y - 9 * s); p.lineTo(9 * s, y + 3 * s); p.closePath(); }); laid(g, cr, WOOL.gold, { bb: bbOf(-12 * s, -36 * s - 2 * hr0 - 13 * s, 24 * s, 18 * s), couch: false }); stem(g, cr, WOOL.brown, 1.4); }
  g.restore();
  return { hl: [x + hl[0], hip + hl[1]], hr: [x + hr[0], hip + hr[1]], head: [x, hip - 36 * s - hr0] };
}

// ------------------------------------------------------------------ décors
export function tree(g, x, gy, h, o = {}) {   // l'arbre entrelacé qui sépare les scènes
  const s = h / 100, c1 = o.c1 || WOOL.green, c2 = o.c2 || WOOL.ochre;
  const tr = P(p => { p.moveTo(x - 4 * s, gy); p.quadraticCurveTo(x - 2 * s, gy - 40 * s, x - 5 * s, gy - 55 * s); p.lineTo(x + 5 * s, gy - 55 * s); p.quadraticCurveTo(x + 2 * s, gy - 40 * s, x + 4 * s, gy); p.closePath(); });
  laid(g, tr, WOOL.brown, { bb: bbOf(x - 8 * s, gy - 60 * s, 16 * s, 60 * s), angle: 1.5 }); stem(g, tr, WOOL.black, 1.6);
  for (const side of [-1, 1]) {
    const br = P(p => { p.moveTo(x, gy - 52 * s); p.bezierCurveTo(x + side * 26 * s, gy - 60 * s, x + side * 30 * s, gy - 90 * s, x + side * 8 * s, gy - 92 * s); p.bezierCurveTo(x - side * 8 * s, gy - 93 * s, x - side * 10 * s, gy - 76 * s, x + side * 2 * s, gy - 72 * s); });
    g.save(); g.lineCap = 'round'; g.strokeStyle = WOOL.brown; g.lineWidth = 3.4 * s; g.setLineDash([3, 1]); g.stroke(br); g.restore();
    for (const [lx, ly, a, c] of [[30, 86, 0.6, c1], [12, 98, -0.2, c2], [20, 64, 1.2, c2], [-6, 80, -0.9, c1]]) { const lf = P(p => p.ellipse(x + side * lx * s, gy - ly * s, 9 * s, 4.6 * s, side * a, 0, 7)); laid(g, lf, c, { bb: bbOf(x + side * lx * s - 10 * s, gy - ly * s - 10 * s, 20 * s, 20 * s), angle: side * a + 0.4, couch: false }); stem(g, lf, WOOL.black, 1.2); }
  }
}
export function castleMotif(g, x, gy, s) {   // château brodé, pont-levis abaissé
  const bands = [WOOL.ochre, WOOL.green, WOOL.blue, WOOL.red];
  const tower = (tx, w, h, cap) => { const body = P(p => p.rect(tx - w / 2, gy - h, w, h)); laid(g, body, WOOL.buff, { bb: bbOf(tx - w / 2, gy - h, w, h), angle: 1.5 });
    for (let i = 0; i < 4; i++) { const b = P(p => p.rect(tx - w / 2, gy - h + 6 * s + i * (h / 4.4), w, 3.5 * s)); laid(g, b, bands[i % 4], { bb: bbOf(tx - w / 2, gy - h, w, h), couch: false, angle: 0 }); }
    stem(g, body, WOOL.black, 1.9);
    const top = P(p => { if (cap === 'dome') { p.moveTo(tx - w / 2 - 3 * s, gy - h); p.quadraticCurveTo(tx, gy - h - w * 0.95, tx + w / 2 + 3 * s, gy - h); p.closePath(); } else { p.moveTo(tx - w / 2 - 3 * s, gy - h); p.lineTo(tx, gy - h - w * 0.9); p.lineTo(tx + w / 2 + 3 * s, gy - h); p.closePath(); } });
    laid(g, top, cap === 'dome' ? WOOL.red : WOOL.blue, { bb: bbOf(tx - w, gy - h - w, 2 * w, w + 2), angle: 0.9 }); stem(g, top, WOOL.black, 1.8);
    const win = P(p => { p.moveTo(tx - 4 * s, gy - h * 0.55); p.lineTo(tx - 4 * s, gy - h * 0.55 - 9 * s); p.arc(tx, gy - h * 0.55 - 9 * s, 4 * s, Math.PI, 0); p.lineTo(tx + 4 * s, gy - h * 0.55); p.closePath(); }); laid(g, win, WOOL.black, { bb: bbOf(tx - 5 * s, gy - h, 10 * s, h), couch: false }); };
  tower(x - 52 * s, 30 * s, 120 * s, 'cone'); tower(x + 52 * s, 30 * s, 128 * s, 'dome');
  const wall = P(p => { p.rect(x - 38 * s, gy - 92 * s, 76 * s, 92 * s); }); laid(g, wall, WOOL.cream, { bb: bbOf(x - 38 * s, gy - 92 * s, 76 * s, 92 * s), angle: 1.5 });
  for (let i = 0; i < 6; i++) { const cr = P(p => p.rect(x - 38 * s + i * 13.5 * s, gy - 100 * s, 8 * s, 9 * s)); laid(g, cr, WOOL.cream, { bb: bbOf(x - 40 * s, gy - 102 * s, 80 * s, 12 * s), couch: false }); stem(g, cr, WOOL.black, 1.4); }
  for (const yy of [-70, -48]) { const b = P(p => p.rect(x - 38 * s, gy + yy * s, 76 * s, 3.5 * s)); laid(g, b, WOOL.red, { bb: bbOf(x - 40 * s, gy - 100 * s, 80 * s, 100 * s), couch: false, angle: 0 }); }
  stem(g, wall, WOOL.black, 1.9);
  const gate = P(p => { p.moveTo(x - 15 * s, gy); p.lineTo(x - 15 * s, gy - 30 * s); p.arc(x, gy - 30 * s, 15 * s, Math.PI, 0); p.lineTo(x + 15 * s, gy); p.closePath(); }); laid(g, gate, '#3a2a1e', { bb: bbOf(x - 16 * s, gy - 46 * s, 32 * s, 46 * s), angle: 1.5 }); stem(g, gate, WOOL.black, 1.8);
  // pont-levis abaissé et ses chaînes
  const br = P(p => { p.moveTo(x - 15 * s, gy); p.lineTo(x + 15 * s, gy); p.lineTo(x + 22 * s, gy + 16 * s); p.lineTo(x - 22 * s, gy + 16 * s); p.closePath(); }); laid(g, br, WOOL.brown, { bb: bbOf(x - 24 * s, gy, 48 * s, 18 * s), angle: 0 }); stem(g, br, WOOL.black, 1.6);
  g.save(); g.strokeStyle = WOOL.black; g.lineWidth = 1.3; g.setLineDash([2.4, 1.6]); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * 15 * s, gy - 52 * s); g.lineTo(x + sd * 21 * s, gy + 14 * s); g.stroke(); } g.restore();
  // les douves
  const moat = P(p => { p.moveTo(x - 90 * s, gy + 8 * s); for (let i = 0; i <= 12; i++) p.quadraticCurveTo(x - 90 * s + (i + 0.5) * 15 * s, gy + (i % 2 ? 4 : 12) * s, x - 90 * s + (i + 1) * 15 * s, gy + 8 * s); p.lineTo(x + 90 * s, gy + 20 * s); p.lineTo(x - 90 * s, gy + 20 * s); p.closePath(); });
  laid(g, moat, WOOL.ltblue, { bb: bbOf(x - 92 * s, gy, 184 * s, 22 * s), angle: 0.08 });
}
export function star(g, x, y, r, c = WOOL.gold, k = 4) { const p = P(p => { for (let i = 0; i < 2 * k; i++) { const a = i * Math.PI / k - Math.PI / 2, rr = i % 2 ? r * 0.38 : r; p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } p.closePath(); }); laid(g, p, c, { bb: bbOf(x - r, y - r, 2 * r, 2 * r), couch: false, angle: 0.7 }); stem(g, p, WOOL.brown, 1.1); }
export function falconMotif(g, x, y, s, flap = 0.5) {
  const body = P(p => { p.moveTo(x - 22 * s, y + 2 * s); p.quadraticCurveTo(x - 4 * s, y - 8 * s, x + 18 * s, y - 4 * s); p.quadraticCurveTo(x + 26 * s, y - 2 * s, x + 28 * s, y + 2 * s); p.quadraticCurveTo(x + 10 * s, y + 9 * s, x - 22 * s, y + 2 * s); p.closePath(); });
  const w1 = P(p => { p.moveTo(x - 6 * s, y - 3 * s); p.quadraticCurveTo(x - 10 * s, y - (26 + 16 * flap) * s, x + 16 * s, y - (34 + 10 * flap) * s); p.quadraticCurveTo(x + 6 * s, y - 16 * s, x + 8 * s, y - 4 * s); p.closePath(); });
  const tail = P(p => { p.moveTo(x - 20 * s, y + 2 * s); p.lineTo(x - 36 * s, y - 6 * s); p.lineTo(x - 34 * s, y + 8 * s); p.closePath(); });
  laid(g, tail, WOOL.brown, { bb: bbOf(x - 40 * s, y - 10 * s, 24 * s, 20 * s) }); stem(g, tail, WOOL.black, 1.4);
  laid(g, w1, WOOL.rust, { bb: bbOf(x - 14 * s, y - 46 * s, 34 * s, 46 * s), angle: 1.1 }); stem(g, w1, WOOL.black, 1.5);
  laid(g, body, WOOL.ochre, { bb: bbOf(x - 24 * s, y - 10 * s, 54 * s, 20 * s), angle: 0.2 }); stem(g, body, WOOL.black, 1.6);
  const eye = P(p => p.arc(x + 19 * s, y - 2 * s, 1.4 * s, 0, 7)); g.fillStyle = WOOL.black; g.fill(eye);
  const bk = P(p => { p.moveTo(x + 27 * s, y + 0); p.lineTo(x + 32 * s, y + 3 * s); p.lineTo(x + 27 * s, y + 4 * s); p.closePath(); }); laid(g, bk, WOOL.gold, { bb: bbOf(x + 26 * s, y - 2 * s, 8 * s, 8 * s), couch: false });
}
export function pilori(g, x, gy, s) {
  const wd = WOOL.brown;
  for (const sx of [-26, 26]) { const p = P(p => p.rect(x + sx * s - 3 * s, gy - 62 * s, 6 * s, 62 * s)); laid(g, p, wd, { bb: bbOf(x + sx * s - 4 * s, gy - 64 * s, 8 * s, 64 * s), angle: 1.5 }); stem(g, p, WOOL.black, 1.4); }
  const board = P(p => p.rect(x - 32 * s, gy - 52 * s, 64 * s, 13 * s)); laid(g, board, WOOL.ochre, { bb: bbOf(x - 34 * s, gy - 54 * s, 68 * s, 16 * s), angle: 0 }); stem(g, board, WOOL.black, 1.6);
  return { neck: [x, gy - 46 * s] };
}
export function tomato(g, x, y, r) { const p = P(p => p.arc(x, y, r, 0, 7)); laid(g, p, WOOL.red, { bb: bbOf(x - r, y - r, 2 * r, 2 * r), couch: false, angle: 0.4 }); stem(g, p, '#6a1f14', 1.1); const l = P(p => { p.moveTo(x - r * 0.5, y - r * 0.9); p.lineTo(x, y - r * 1.4); p.lineTo(x + r * 0.5, y - r * 0.9); }); g.save(); g.strokeStyle = WOOL.green; g.lineWidth = 2; g.stroke(l); g.restore(); }
export function splat(g, x, y, r) { const p = P(p => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, rr = r * (i % 2 ? 0.55 : 1) * (0.8 + R() * 0.4); p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6); } p.closePath(); }); laid(g, p, WOOL.red, { bb: bbOf(x - r, y - r, 2 * r, 2 * r), couch: false, angle: 0.2 }); }
export function jar(g, x, gy, s) {
  const b = P(p => { p.moveTo(x - 20 * s, gy - 52 * s); p.quadraticCurveTo(x - 26 * s, gy - 26 * s, x - 22 * s, gy); p.lineTo(x + 22 * s, gy); p.quadraticCurveTo(x + 26 * s, gy - 26 * s, x + 20 * s, gy - 52 * s); p.closePath(); });
  laid(g, b, '#8aa24e', { bb: bbOf(x - 27 * s, gy - 54 * s, 54 * s, 54 * s), angle: 1.45 }); stem(g, b, WOOL.dkgreen, 2);
  for (let i = 0; i < 4; i++) { const c = P(p => p.ellipse(x - 10 * s + i * 7 * s, gy - 24 * s + (i % 2) * 10 * s, 4 * s, 14 * s, 0.2 * (i - 1.5), 0, 7)); laid(g, c, WOOL.dkgreen, { bb: bbOf(x - 20 * s, gy - 42 * s, 40 * s, 40 * s), couch: false, angle: 1.4 }); }
  const lid = P(p => p.rect(x - 22 * s, gy - 62 * s, 44 * s, 10 * s)); laid(g, lid, WOOL.gold, { bb: bbOf(x - 23 * s, gy - 63 * s, 46 * s, 12 * s), angle: 0 }); stem(g, lid, WOOL.brown, 1.6);
}
export function scroll(g, x, y, s, glow = false) {
  if (glow) { const rg = g.createRadialGradient(x, y, 2, x, y, 40 * s); rg.addColorStop(0, 'rgba(255,220,130,.55)'); rg.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = rg; g.fillRect(x - 40 * s, y - 40 * s, 80 * s, 80 * s); }
  const p = P(p => { p.rect(x - 16 * s, y - 11 * s, 32 * s, 22 * s); }); laid(g, p, WOOL.cream, { bb: bbOf(x - 17 * s, y - 12 * s, 34 * s, 24 * s), angle: 0 }); stem(g, p, WOOL.brown, 1.4);
  for (const sx of [-1, 1]) { const r = P(p => p.ellipse(x + sx * 17 * s, y, 3.2 * s, 12 * s, 0, 0, 7)); laid(g, r, WOOL.buff, { bb: bbOf(x + sx * 17 * s - 4 * s, y - 13 * s, 8 * s, 26 * s), couch: false }); stem(g, r, WOOL.brown, 1.2); }
  const seal = P(p => p.arc(x, y + 6 * s, 4 * s, 0, 7)); laid(g, seal, WOOL.red, { bb: bbOf(x - 5 * s, y + 1 * s, 10 * s, 10 * s), couch: false });
  g.save(); g.strokeStyle = WOOL.brown; g.lineWidth = 1; g.setLineDash([2, 1.5]); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - 11 * s, y - 6 * s + i * 4.5 * s); g.lineTo(x + 11 * s, y - 6 * s + i * 4.5 * s); g.stroke(); } g.restore();
}
// les emblèmes des quatre corporations, en petit (bordure)
export function emblem(g, k, x, y, s) {
  const c = CORPO[k];
  if (k === 0) { const f = P(p => { p.moveTo(x - 14 * s, y); p.quadraticCurveTo(x - 2 * s, y - 9 * s, x + 8 * s, y - 2 * s); p.lineTo(x + 15 * s, y - 7 * s); p.lineTo(x + 13 * s, y); p.lineTo(x + 15 * s, y + 7 * s); p.lineTo(x + 8 * s, y + 2 * s); p.quadraticCurveTo(x - 2 * s, y + 9 * s, x - 14 * s, y); p.closePath(); }); laid(g, f, '#d9806a', { bb: bbOf(x - 16 * s, y - 10 * s, 32 * s, 20 * s), angle: 0.2 }); stem(g, f, WOOL.black, 1.2); }
  else if (k === 1) { const f = P(p => p.arc(x, y, 11 * s, 0, 7)); laid(g, f, '#c48a4a', { bb: bbOf(x - 12 * s, y - 12 * s, 24 * s, 24 * s), angle: 0.8 }); stem(g, f, WOOL.black, 1.2); for (const [dx, dy] of [[-4, -3], [4, 2], [-1, 5], [5, -5]]) { const d = P(p => p.arc(x + dx * s, y + dy * s, 1.8 * s, 0, 7)); g.fillStyle = WOOL.brown; g.fill(d); } }
  else if (k === 2) { const f = P(p => { p.moveTo(x - 8 * s, y - 11 * s); p.lineTo(x + 4 * s, y - 11 * s); p.lineTo(x + 9 * s, y - 6 * s); p.lineTo(x + 9 * s, y + 11 * s); p.lineTo(x - 8 * s, y + 11 * s); p.closePath(); }); laid(g, f, WOOL.cream, { bb: bbOf(x - 9 * s, y - 12 * s, 19 * s, 24 * s), angle: 0 }); stem(g, f, WOOL.black, 1.2); g.save(); g.strokeStyle = c; g.lineWidth = 1.3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - 5 * s, y - 3 * s + i * 4 * s); g.lineTo(x + 6 * s, y - 3 * s + i * 4 * s); g.stroke(); } g.restore(); }
  else { const f = P(p => { p.moveTo(x, y - 11 * s); p.lineTo(x - 12 * s, y + 8 * s); p.quadraticCurveTo(x, y + 14 * s, x + 12 * s, y + 8 * s); p.closePath(); }); laid(g, f, '#26324f', { bb: bbOf(x - 13 * s, y - 12 * s, 26 * s, 26 * s), angle: 0.3 }); stem(g, f, WOOL.black, 1.2); g.save(); g.strokeStyle = '#e0a84a'; g.lineWidth = 1.4; for (const r of [6, 10]) { g.beginPath(); g.arc(x, y - 6 * s, r * s, 0.35 * Math.PI, 0.65 * Math.PI); g.stroke(); } g.restore(); }
}
// bordure haute ou basse : barres obliques et petits motifs entre elles
export function border(g, x0, x1, y, h, motifs, off = 0) {
  g.save(); g.strokeStyle = WOOL.brown; g.lineWidth = 1.8; g.setLineDash([3, 1.2]); for (const yy of [y + 1.5, y + h - 1.5]) { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); } g.restore();
  const step = 74; let i = Math.floor((off + x0) / step);
  for (let x = x0 - ((off + x0) % step) + 10; x < x1 + step; x += step, i++) {
    const bar = P(p => { p.moveTo(x, y + h - 3); p.lineTo(x + 10, y + 3); p.lineTo(x + 17, y + 3); p.lineTo(x + 7, y + h - 3); p.closePath(); });
    laid(g, bar, [WOOL.red, WOOL.green, WOOL.blue, WOOL.ochre][i % 4], { bb: bbOf(x, y, 18, h), couch: false, angle: 1.2 }); stem(g, bar, WOOL.black, 1.1);
    const mx = x + step / 2 + 6, my = y + h / 2; motifs(g, i, mx, my);
  }
}
export { CORPO, shade, P, bbOf, R as rnd };
