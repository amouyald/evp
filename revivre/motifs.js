// Les scènes brodées de la suite du week-end (vendredi soir, samedi, dimanche), à la manière de Bayeux.
// Chaque dessin reçoit le contexte, la largeur de la scène et le château figé (F.cast.S : qui a fait quoi, lu dans les données).
import * as B from './broderie.js?v=15';
const W0 = B.WOOL, GY = 440 - 48 - 26, { P, bbOf } = B;
const tun = h => B.CORPO[h] || W0.green;
const who = (F, id) => (id && F.by.get(id)) || null;
// un personnage du château, avec son visage s'il en a un
function fig(g, F, id, x, s, o = {}) {
  const p = who(F, id); return B.figure(g, x, GY + 8, s, { img: p ? F.img.get(p.id) : null, tunic: p ? tun(p.h) : (o.tunic || W0.green), legs: o.legs || W0.blue, pose: o.pose || 'stand', dir: o.dir || 1, crown: o.crown, cape: o.cape, head: o.head });
}
const fill = (g, path, c, bb, o = {}) => { B.laid(g, path, c, { bb, ...o }); };
const dots = (g, c, w, f) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.setLineDash([3, 2]); g.beginPath(); f(g); g.stroke(); g.restore(); };

function moon(g, x, y, r) {
  const m = P(p => { p.arc(x, y, r, -1.2, 4.3); p.arc(x + r * 0.45, y - r * 0.2, r * 0.82, 4.0, -1.0, true); p.closePath(); });
  fill(g, m, W0.cream, bbOf(x - r, y - r, 2 * r, 2 * r), { angle: 0.3, couch: false }); B.stem(g, m, W0.ochre, 1.3);
}
function owl(g, x, y, s) {
  const b = P(p => p.ellipse(x, y, 13 * s, 17 * s, 0, 0, 7)); fill(g, b, W0.brown, bbOf(x - 14 * s, y - 18 * s, 28 * s, 36 * s), { angle: 1.5 }); B.stem(g, b, W0.black, 1.3);
  for (const sx of [-1, 1]) { const e = P(p => p.arc(x + sx * 5.5 * s, y - 6 * s, 4.6 * s, 0, 7)); fill(g, e, W0.cream, bbOf(x - 12 * s, y - 12 * s, 24 * s, 12 * s), { couch: false }); B.stem(g, e, W0.black, 1); g.fillStyle = W0.black; g.beginPath(); g.arc(x + sx * 5.5 * s, y - 6 * s, 1.8 * s, 0, 7); g.fill();
    const ear = P(p => { p.moveTo(x + sx * 7 * s, y - 14 * s); p.lineTo(x + sx * 12 * s, y - 22 * s); p.lineTo(x + sx * 11 * s, y - 12 * s); p.closePath(); }); fill(g, ear, W0.brown, bbOf(x - 13 * s, y - 23 * s, 26 * s, 12 * s), { couch: false }); }
  const bk = P(p => { p.moveTo(x - 2 * s, y - 2 * s); p.lineTo(x + 2 * s, y - 2 * s); p.lineTo(x, y + 2.5 * s); p.closePath(); }); fill(g, bk, W0.gold, bbOf(x - 3 * s, y - 3 * s, 6 * s, 6 * s), { couch: false });
}
function tower(g, x, gy, r, h) {   // tour ronde vue de face : le fût, les créneaux, le toit
  const body = P(p => p.rect(x - r, gy - h, 2 * r, h)); fill(g, body, W0.buff, bbOf(x - r, gy - h, 2 * r, h), { angle: 1.5 });
  for (let i = 0; i < 3; i++) { const b = P(p => p.rect(x - r, gy - h + 14 + i * h / 3.4, 2 * r, 3.4)); fill(g, b, [W0.ochre, W0.blue, W0.red][i], bbOf(x - r, gy - h, 2 * r, h), { couch: false, angle: 0 }); }
  B.stem(g, body, W0.black, 1.8);
  const top = P(p => { p.moveTo(x - r - 4, gy - h); p.lineTo(x, gy - h - r * 1.1); p.lineTo(x + r + 4, gy - h); p.closePath(); }); fill(g, top, W0.blue, bbOf(x - r - 5, gy - h - r * 1.2, 2 * r + 10, r * 1.2), { angle: 0.9 }); B.stem(g, top, W0.black, 1.6);
}
function sword(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  const bl = P(p => { p.moveTo(-2.6 * s, 0); p.lineTo(-2.6 * s, -46 * s); p.lineTo(0, -52 * s); p.lineTo(2.6 * s, -46 * s); p.lineTo(2.6 * s, 0); p.closePath(); }); fill(g, bl, W0.ltblue, bbOf(-3 * s, -53 * s, 6 * s, 54 * s), { angle: 1.5 }); B.stem(g, bl, W0.black, 1.1);
  const gd = P(p => p.rect(-10 * s, -1 * s, 20 * s, 4 * s)); fill(g, gd, W0.gold, bbOf(-11 * s, -2 * s, 22 * s, 6 * s), { couch: false, angle: 0 }); B.stem(g, gd, W0.brown, 1);
  const hd = P(p => p.rect(-2 * s, 3 * s, 4 * s, 11 * s)); fill(g, hd, W0.brown, bbOf(-3 * s, 2 * s, 6 * s, 13 * s), { couch: false });
  g.restore();
}
function ghost(g, x, y, s) {
  const b = P(p => { p.moveTo(x - 16 * s, y + 18 * s); p.lineTo(x - 16 * s, y - 4 * s); p.quadraticCurveTo(x - 16 * s, y - 24 * s, x, y - 24 * s); p.quadraticCurveTo(x + 16 * s, y - 24 * s, x + 16 * s, y - 4 * s); p.lineTo(x + 16 * s, y + 18 * s);
    for (let i = 0; i < 4; i++) p.quadraticCurveTo(x + (12 - i * 8) * s, y + (i % 2 ? 24 : 12) * s, x + (8 - i * 8) * s, y + 18 * s); p.closePath(); });
  fill(g, b, W0.cream, bbOf(x - 17 * s, y - 25 * s, 34 * s, 50 * s), { angle: 1.2 }); B.stem(g, b, W0.ltblue, 1.3);
  g.fillStyle = W0.black; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(x + sx * 6 * s, y - 8 * s, 2.4 * s, 3.4 * s, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y + 2 * s, 3 * s, 4 * s, 0, 0, 7); g.fill();
}
function frame(g, x, y, w, h) {   // la toile du miracle : un cadre doré, un soleil, la mer
  const fr = P(p => p.rect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12)); fill(g, fr, W0.gold, bbOf(x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14), { angle: 0.8 }); B.stem(g, fr, W0.brown, 1.6);
  const sky = P(p => p.rect(x - w / 2, y - h / 2, w, h * 0.62)); fill(g, sky, '#8fb4cf', bbOf(x - w / 2, y - h / 2, w, h), { angle: 0 });
  const sea = P(p => p.rect(x - w / 2, y + h * 0.12, w, h * 0.38)); fill(g, sea, W0.blue, bbOf(x - w / 2, y, w, h / 2), { angle: 0.05 });
  const sun = P(p => p.arc(x + w * 0.2, y - h * 0.18, h * 0.16, 0, 7)); fill(g, sun, W0.gold, bbOf(x, y - h / 2, w / 2, h / 2), { couch: false }); B.stem(g, sun, W0.rust, 1.2);
  dots(g, W0.gold, 1.4, k => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; k.moveTo(x + w * 0.2 + Math.cos(a) * h * 0.2, y - h * 0.18 + Math.sin(a) * h * 0.2); k.lineTo(x + w * 0.2 + Math.cos(a) * h * 0.3, y - h * 0.18 + Math.sin(a) * h * 0.3); } });
  B.stem(g, P(p => p.rect(x - w / 2, y - h / 2, w, h)), W0.brown, 1.4);
}
function halo(g, x, y, r) { const rg = g.createRadialGradient(x, y, 2, x, y, r); rg.addColorStop(0, 'rgba(255,220,130,.6)'); rg.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function kneel(g, x, s, dir = 1, c = W0.green) {   // un villageois à genoux, bras levés
  const t = P(p => { p.moveTo(x - 9 * s, GY + 6); p.quadraticCurveTo(x - 12 * s, GY - 18 * s, x - 4 * s * dir, GY - 34 * s); p.lineTo(x + 6 * s * dir, GY - 30 * s); p.quadraticCurveTo(x + 12 * s, GY - 8 * s, x + 10 * s, GY + 6); p.closePath(); });
  fill(g, t, c, bbOf(x - 14 * s, GY - 36 * s, 28 * s, 44 * s), { angle: 1.3 }); B.stem(g, t, W0.black, 1.3);
  const h = P(p => p.arc(x + 2 * s * dir, GY - 42 * s, 7 * s, 0, 7)); fill(g, h, W0.buff, bbOf(x - 8 * s, GY - 50 * s, 18 * s, 16 * s), { couch: false }); B.stem(g, h, W0.brown, 1.1);
  dots(g, c, 3.2 * s, k => { k.moveTo(x, GY - 30 * s); k.lineTo(x + 14 * s * dir, GY - 52 * s); k.moveTo(x + 3 * s * dir, GY - 30 * s); k.lineTo(x + 20 * s * dir, GY - 46 * s); });
}
function globe(g, x, y, r) {   // le boulier : un globe de verre sur deux montants, des boules aux couleurs des corporations
  for (const sx of [-1, 1]) { const m = P(p => p.rect(x + sx * (r + 6) - 3, y - 4, 6, GY - y + 4)); fill(g, m, W0.brown, bbOf(x + sx * (r + 6) - 4, y - 5, 8, GY - y + 6), { angle: 1.5 }); B.stem(g, m, W0.black, 1.1); }
  const ba = P(p => p.rect(x - r - 16, GY - 6, 2 * r + 32, 8)); fill(g, ba, W0.brown, bbOf(x - r - 17, GY - 7, 2 * r + 34, 10), { angle: 0 }); B.stem(g, ba, W0.black, 1.1);
  const gl = P(p => p.arc(x, y, r, 0, 7)); fill(g, gl, '#cfdbe0', bbOf(x - r, y - r, 2 * r, 2 * r), { angle: 0.7, gap: 3.2, lw: 1.1 }); B.stem(g, gl, W0.ochre, 1.8);
  dots(g, W0.ochre, 1.1, k => { k.ellipse(x, y, r * 0.38, r, 0, 0, 7); k.moveTo(x - r, y); k.lineTo(x + r, y); });
  [[-0.4, 0.5], [0.1, 0.62], [0.45, 0.4], [-0.15, 0.28], [0.3, 0.05], [-0.5, 0.12]].forEach(([a, b], i) => { const p = P(p => p.arc(x + a * r, y + b * r, r * 0.16, 0, 7)); fill(g, p, B.CORPO[i % 4], bbOf(x - r, y - r, 2 * r, 2 * r), { couch: false }); B.stem(g, p, W0.black, 0.9); });
  B.scroll(g, x + r + 34, y + r * 0.55, 0.9);
}
function disco(g, x, y, r) {
  dots(g, W0.brown, 1.2, k => { k.moveTo(x, 118); k.lineTo(x, y - r); });
  const b = P(p => p.arc(x, y, r, 0, 7)); fill(g, b, W0.ltblue, bbOf(x - r, y - r, 2 * r, 2 * r), { angle: 0 }); B.stem(g, b, W0.black, 1.4);
  g.save(); g.clip(b); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; for (let i = -r; i <= r; i += r / 3.5) { g.beginPath(); g.moveTo(x - r, y + i); g.lineTo(x + r, y + i); g.stroke(); g.beginPath(); g.ellipse(x, y, Math.abs(i) + 0.1, r, 0, 0, 7); g.stroke(); } g.restore();
  for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.6; B.star(g, x + Math.cos(a) * r * 2.3, y + Math.sin(a) * r * 1.4 + 18, 5 + (i % 3), [W0.gold, W0.cream, W0.pink][i % 3]); }
}
function podium(g, x, s) {
  const steps = [[-1, 42, '2'], [0, 64, '1'], [1, 28, '3']];
  for (const [i, h, t] of steps) { const st = P(p => p.rect(x + i * 46 * s - 23 * s, GY + 8 - h * s, 46 * s, h * s)); fill(g, st, i === 0 ? W0.gold : W0.buff, bbOf(x + i * 46 * s - 24 * s, GY + 8 - h * s, 48 * s, h * s), { angle: 1.5 }); B.stem(g, st, W0.black, 1.6);
    B.stitchText(g, t, x + i * 46 * s, GY + 8 - h * s / 2, { size: 18, align: 'center', color: W0.red }); }
}
function torch(g, x, y, s) { dots(g, W0.brown, 3 * s, k => { k.moveTo(x, y); k.lineTo(x - 4 * s, y + 40 * s); }); const f = P(p => { p.moveTo(x - 6 * s, y); p.quadraticCurveTo(x - 4 * s, y - 14 * s, x + 2 * s, y - 20 * s); p.quadraticCurveTo(x + 8 * s, y - 8 * s, x + 6 * s, y); p.closePath(); }); fill(g, f, W0.rust, bbOf(x - 7 * s, y - 21 * s, 15 * s, 22 * s), { couch: false }); B.stem(g, f, W0.gold, 1); }
function cake(g, x, gy, s) {
  const b = P(p => p.rect(x - 22 * s, gy - 22 * s, 44 * s, 22 * s)); fill(g, b, W0.pink, bbOf(x - 23 * s, gy - 23 * s, 46 * s, 24 * s), { angle: 0 }); B.stem(g, b, W0.brown, 1.4);
  const ic = P(p => { p.moveTo(x - 22 * s, gy - 22 * s); for (let i = 0; i <= 8; i++) p.quadraticCurveTo(x - 22 * s + (i + 0.5) * 5.5 * s, gy - (i % 2 ? 14 : 18) * s, x - 22 * s + (i + 1) * 5.5 * s, gy - 22 * s); p.lineTo(x + 22 * s, gy - 26 * s); p.lineTo(x - 22 * s, gy - 26 * s); p.closePath(); });
  fill(g, ic, W0.cream, bbOf(x - 23 * s, gy - 27 * s, 46 * s, 14 * s), { couch: false }); B.stem(g, ic, W0.brown, 1);
  const cd = P(p => p.rect(x - 1.6 * s, gy - 38 * s, 3.2 * s, 12 * s)); fill(g, cd, W0.red, bbOf(x - 2 * s, gy - 39 * s, 4 * s, 14 * s), { couch: false });
  const fl = P(p => p.ellipse(x, gy - 42 * s, 2.4 * s, 4 * s, 0, 0, 7)); fill(g, fl, W0.gold, bbOf(x - 3 * s, gy - 47 * s, 6 * s, 9 * s), { couch: false });
}

export const DESSINS2 = {
  defis: (g, w, F) => {   // le premier défi : faire sursauter l'hôte. Il sursaute… ou pas.
    const S = F.cast.S, X = w / 2;
    fig(g, F, F.cast.host.id, X + 60, 1.3, { pose: 'hold', dir: -1, crown: true, cape: W0.red });
    fig(g, F, S.defiBy, X - 62, 1.24, { pose: 'cheer', dir: 1, legs: W0.ochre });
    dots(g, W0.red, 1.6, k => { for (let i = 0; i < 3; i++) { k.moveTo(X - 18, GY - 196 + i * 18); k.lineTo(X + 4, GY - 204 + i * 20); } });
    B.stitchText(g, 'BOUH !', X - 30, GY - 236, { size: 20, align: 'center', color: W0.red });
    B.star(g, X + 120, GY - 210, 9, W0.gold); B.star(g, X - 130, GY - 150, 7, W0.cream);
  },
  cornichons: (g, w, F) => {   // le pot photographié comme un groupe, l'œil qui refuse
    const S = F.cast.S, X = w / 2;
    B.jar(g, X + 4, GY + 4, 1.6);
    fig(g, F, S.jarBy, X - 104, 1.2, { pose: 'photo', dir: 1, legs: W0.blue });
    fig(g, F, S.jarNo, X + 108, 1.2, { pose: 'point', dir: -1, legs: W0.red });
    g.save(); g.strokeStyle = W0.red; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X - 40, GY - 150); g.lineTo(X + 48, GY - 64); g.moveTo(X + 48, GY - 150); g.lineTo(X - 40, GY - 64); g.stroke(); g.restore();
    halo(g, X + 4, GY - 104, 70);
  },
  parchemins: (g, w, F) => {   // le premier parchemin, le faucon qui en sort
    const S = F.cast.S, X = w / 2;
    fig(g, F, S.qr[2] && S.qr[2].p, X - 70, 1.28, { pose: 'point', dir: 1, legs: W0.ochre });
    B.scroll(g, X + 30, GY - 44, 1.5, true); B.falconMotif(g, X + 34, GY - 170, 1.3, 0.7);
    dots(g, W0.gold, 1.3, k => { k.moveTo(X + 30, GY - 70); k.quadraticCurveTo(X + 60, GY - 120, X + 40, GY - 150); });
    B.star(g, X + 128, GY - 220, 8, W0.gold); B.star(g, X - 140, GY - 210, 6, W0.cream);
  },
  nuit: (g, w, F) => {   // minuit passé : deux duellistes infatigables, un luth, la lune
    const S = F.cast.S, X = w / 2;
    moon(g, X + 120, 170, 26); for (const [a, b, r] of [[-150, 150, 6], [-60, 130, 5], [40, 160, 4], [150, 230, 5]]) B.star(g, X + a, b, r, W0.cream);
    fig(g, F, S.eclair[0], X - 96, 1.16, { pose: 'cheer', dir: 1, legs: W0.blue });
    fig(g, F, S.eclair[1], X - 10, 1.16, { pose: 'point', dir: -1, legs: W0.red });
    fig(g, F, S.luthBy, X + 96, 1.16, { pose: 'hold', dir: -1, legs: W0.ochre });
    const lu = P(p => p.ellipse(X + 76, GY - 60, 11, 15, 0.5, 0, 7)); B.laid(g, lu, W0.ochre, { bb: bbOf(X + 62, GY - 78, 28, 34), couch: false }); B.stem(g, lu, W0.brown, 1.3);
    dots(g, W0.brown, 2.6, k => { k.moveTo(X + 84, GY - 74); k.lineTo(X + 104, GY - 112); });
    for (const [a, b] of [[30, -150], [44, -172], [22, -190]]) B.stitchText(g, '♪', X + a, GY + b, { size: 16, align: 'center', color: W0.violet });
  },
  faucon: (g, w, F) => {   // le faucon emporte la question de son porteur à tout le château
    const S = F.cast.S, X = w / 2;
    fig(g, F, S.falconBy, X - 90, 1.3, { pose: 'point', dir: 1, legs: W0.ochre });
    B.falconMotif(g, X + 40, GY - 190, 1.5, 0.9); B.scroll(g, X + 60, GY - 150, 0.7);
    tower(g, X + 120, GY + 8, 22, 120);
    dots(g, W0.gold, 1.3, k => { k.moveTo(X - 50, GY - 150); k.quadraticCurveTo(X - 10, GY - 230, X + 10, GY - 196); });
  },
  miracle: (g, w, F) => {   // la toile au soleil, le village à genoux, la peintre au béret
    const S = F.cast.S, X = w / 2;
    halo(g, X + 10, GY - 170, 110); frame(g, X + 10, GY - 170, 120, 78);
    kneel(g, X - 40, 1.15, 1, W0.green); kneel(g, X + 20, 1.1, 1, W0.ochre); kneel(g, X + 70, 1.12, -1, W0.blue);
    const a = fig(g, F, S.mirBy, X - 128, 1.18, { pose: 'hold', dir: 1, legs: W0.violet });
    const be = P(p => p.ellipse(a.head[0] + 2, a.head[1] - 20, 18, 6, -0.2, 0, 7)); B.laid(g, be, W0.black, { bb: bbOf(a.head[0] - 18, a.head[1] - 28, 40, 16), couch: false }); B.stem(g, be, W0.black, 1);
    dots(g, W0.brown, 2.4, k => { k.moveTo(a.hr[0], a.hr[1]); k.lineTo(a.hr[0] + 18, a.hr[1] - 26); });
  },
  apresmidi: (g, w, F) => {   // le samedi après-midi : on court, on goûte, une percée
    const S = F.cast.S, X = w / 2;
    fig(g, F, S.percee, X - 110, 1.2, { pose: 'walk', dir: 1, legs: W0.blue });
    fig(g, F, S.footBy, X - 40, 1.2, { pose: 'walk', dir: 1, legs: W0.red, crown: true });
    cake(g, X + 70, GY + 4, 1.3); B.star(g, X + 70, GY - 90, 8, W0.gold);
    dots(g, W0.green, 1.4, k => { k.moveTo(X - 160, GY - 20); k.lineTo(X - 140, GY - 20); k.moveTo(X - 168, GY - 40); k.lineTo(X - 146, GY - 40); });
    const sun = P(p => p.arc(X + 130, 170, 18, 0, 7)); B.laid(g, sun, W0.gold, { bb: bbOf(X + 110, 150, 40, 40), couch: false }); B.stem(g, sun, W0.rust, 1.2);
  },
  enigme: (g, w, F) => {   // la tour ronde, la guirlande tirée en un point, la main qui mesure
    const S = F.cast.S, X = w / 2, tx = X - 30, r = 46;
    tower(g, tx, GY + 8, r, 150);
    g.save(); g.strokeStyle = W0.gold; g.lineWidth = 2.4; g.setLineDash([4, 2]); g.beginPath(); g.moveTo(tx - r, GY - 70); g.lineTo(tx + r + 56, GY - 70); g.lineTo(tx + r, GY - 92); g.stroke(); g.restore();
    for (let i = 0; i < 6; i++) B.star(g, tx - r + 10 + i * 18, GY - 70, 3.6, [W0.red, W0.gold, W0.ltblue][i % 3], 4);
    fig(g, F, S.enigOk, X + 100, 1.2, { pose: 'point', dir: -1, legs: W0.ochre });
    dots(g, W0.red, 1.4, k => { k.moveTo(tx + r + 4, GY - 54); k.lineTo(tx + r + 52, GY - 54); });
    B.stitchText(g, '? cm', tx + r + 28, GY - 38, { size: 15, align: 'center', color: W0.red, font: 'Fondamento, serif', weight: 400 });
  },
  rumeurs: (g, w, F) => {   // le boulier tourne, un billet sort ; la silhouette reste anonyme, il fallait être là
    const X = w / 2;
    globe(g, X - 40, GY - 130, 62);
    fig(g, F, null, X + 110, 1.2, { pose: 'hold', dir: -1, legs: W0.blue, tunic: W0.brown });
    B.stitchText(g, '?', X - 40, GY - 230, { size: 26, align: 'center', color: W0.red });
    B.stitchText(g, '?', X + 110, GY - 132, { size: 22, align: 'center', color: W0.red });
  },
  epee: (g, w, F) => {   // l'épée volée : l'un la brandit, l'autre perd la mise
    const S = F.cast.S, X = w / 2;
    const a = fig(g, F, S.epeeBy, X - 60, 1.3, { pose: 'cheer', dir: 1, legs: W0.ochre });
    sword(g, a.hr[0] + 2, a.hr[1] + 6, 1.3, 0.35);
    fig(g, F, S.epeeTo, X + 76, 1.2, { pose: 'bent', dir: -1, legs: W0.red });
    for (let i = 0; i < 5; i++) { const c = P(p => p.arc(X + 10 + i * 12, GY - 120 + (i % 2) * 14, 6, 0, 7)); B.laid(g, c, W0.gold, { bb: bbOf(X - 10, GY - 140, 100, 40), couch: false }); B.stem(g, c, W0.brown, 1); }
    dots(g, W0.gold, 1.3, k => { k.moveTo(X + 70, GY - 110); k.quadraticCurveTo(X + 20, GY - 170, X - 30, GY - 150); });
  },
  rapt: (g, w, F) => {   // le socle vide, les fourches et les torches, et elle, cachée derrière l'arbre
    const S = F.cast.S, X = w / 2;
    const so = P(p => p.rect(X - 22, GY - 26, 44, 34)); B.laid(g, so, W0.buff, { bb: bbOf(X - 23, GY - 27, 46, 36), angle: 1.5 }); B.stem(g, so, W0.black, 1.4);
    B.stitchText(g, '?', X, GY - 62, { size: 34, align: 'center', color: W0.red });
    for (const [dx, d] of [[-120, 1], [-66, 1], [80, -1]]) { B.figure(g, X + dx, GY + 8, 1.05, { tunic: [W0.green, W0.ochre, W0.blue][(dx + 120) % 3 === 0 ? 0 : 1], legs: W0.brown, pose: 'point', dir: d }); torch(g, X + dx + 18 * d, GY - 110, 1.1); }
    B.tree(g, X + 140, GY + 10, 150, { c1: W0.green, c2: W0.dkgreen });
    const p = who(F, S.raptWho); if (p) B.tentFace(g, F.img.get(p.id), X + 162, GY - 116, 16, { ring: tun(p.h) });
  },
  soiree: (g, w, F) => {   // la boule à facettes, la piste, et le hibou qui veille
    const S = F.cast.S, X = w / 2;
    disco(g, X - 20, 170, 26);
    fig(g, F, S.dj, X - 90, 1.18, { pose: 'cheer', dir: 1, legs: W0.blue });
    fig(g, F, S.dance2, X + 10, 1.18, { pose: 'cheer', dir: -1, legs: W0.red });
    B.tree(g, X + 128, GY + 10, 150, { c1: W0.dkgreen, c2: W0.green }); owl(g, X + 140, GY - 160, 1.25);
    moon(g, X + 170, 150, 16);
  },
  matin: (g, w, F) => {   // dimanche matin : le fantôme à la fenêtre, enfin débusqué
    const S = F.cast.S, X = w / 2;
    tower(g, X + 40, GY + 8, 40, 170);
    const win = P(p => p.rect(X + 22, GY - 132, 36, 46)); B.laid(g, win, '#f3d27a', { bb: bbOf(X + 20, GY - 134, 40, 50), couch: false }); B.stem(g, win, W0.black, 1.4);
    ghost(g, X + 40, GY - 106, 0.92);
    fig(g, F, S.ghost[0], X - 110, 1.2, { pose: 'point', dir: 1, legs: W0.blue });
    fig(g, F, S.ghost[1], X - 40, 1.16, { pose: 'cheer', dir: 1, legs: W0.red });
  },
  ceremonie: (g, w, F) => {   // le podium : l'héritier couronné, à un point près
    const S = F.cast.S, X = w / 2;
    podium(g, X, 1.25);
    const L = S.podium || [];
    if (L[1]) fig(g, F, L[1].id, X - 57, 1.06, { pose: 'cheer', dir: 1, legs: W0.blue });
    if (L[2]) fig(g, F, L[2].id, X + 57, 1.0, { pose: 'cheer', dir: -1, legs: W0.ochre });
    g.save(); g.translate(0, -80); if (L[0]) fig(g, F, L[0].id, X, 1.12, { pose: 'cheer', dir: 1, legs: W0.red, crown: true, cape: W0.red }); g.restore();
    for (let i = 0; i < 9; i++) B.star(g, X - 150 + i * 38, 130 + (i % 3) * 22, 5 + (i % 2) * 3, [W0.gold, W0.red, W0.ltblue][i % 3]);
  },
  epilogue: (g, w, F) => {   // tout le monde, en rang, comme à la fin d'une tapisserie : on salue
    const L = F.cast.S.tous || [], n = L.length, span = (w - 40) / 1.25, x0 = w / 2 - span / 2, s = Math.min(0.9, span / Math.max(1, n) / 20);   // la scène est agrandie de 1,25 autour de son centre
    L.forEach((id, i) => { const x = x0 + (i + 0.5) * span / n, row = i % 2; g.save(); g.translate(0, row ? 0 : -6); fig(g, F, id, x, s * (row ? 1 : 0.94), { pose: i % 3 ? 'cheer' : 'stand', dir: i % 2 ? -1 : 1, legs: [W0.blue, W0.red, W0.ochre, W0.green][i % 4] }); g.restore(); });
  },
};
