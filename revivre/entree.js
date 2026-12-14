// L'entrée du souvenir : la même page à gratter, le même château, le même majordome que le jeu.
// Ces fonctions sont copiées d'app.js (portraits de l'escalier, page à gratter), presque mot pour mot ; seuls changent le bouton
// (« Revivre l'EVP »), les répliques du majordome et le grand cadre du haut de l'escalier.
const $ = s => document.querySelector(s);
// ----------------------------------------------------------------- portraits de l'escalier (copié d'app.js)
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Un portrait d'ancêtre : cadre doré, costume et coiffe tirés au sort d'après le prénom. Sans selfie, il n'y manque que la tête.
export function drawPortrait(cv, name, face) {
  const c = cv.getContext('2d'), k = cv.width / 256, W = 256, H = 340, r = rng(hashStr(name));
  const pick = a => a[Math.floor(r() * a.length)];
  const bgH = pick([18, 150, 215, 280, 350]), coat = pick(['#6b1f2a', '#1f3a6b', '#234f37', '#4a2a6b', '#7a5a1e', '#2b2b33']), hat = Math.floor(r() * 6), acc = Math.floor(r() * 4);
  c.setTransform(k, 0, 0, k, 0, 0);
  let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f3d98a'); g.addColorStop(0.5, '#a97c26'); g.addColorStop(1, '#ecd07a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(60,40,5,.55)'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10); c.strokeRect(15, 15, W - 30, 256);
  const cx = W / 2, cy = 124, rx = 47, ry = 57;
  c.save(); c.beginPath(); c.rect(18, 18, W - 36, 250); c.clip();
  g = c.createRadialGradient(cx, 120, 20, cx, 140, 190); g.addColorStop(0, `hsl(${bgH},34%,34%)`); g.addColorStop(1, `hsl(${bgH},40%,9%)`);
  c.fillStyle = g; c.fillRect(18, 18, W - 36, 250);
  c.fillStyle = coat; c.beginPath(); c.ellipse(cx, 292, 108, 86, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(0,0,0,.28)';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, 222); c.lineTo(cx + s * 46, 270); c.lineTo(cx + s * 12, 270); c.closePath(); c.fill(); }
  c.fillStyle = '#e6c463'; for (const y of [238, 254]) { c.beginPath(); c.arc(cx, y, 4, 0, 7); c.fill(); }
  c.fillStyle = '#f4efe2'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(cx + i * 13, 204 + Math.abs(i) * 2.5, 11, 0, 7); c.fill(); }
  c.save(); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.clip();
  if (face) { const s = ry * 2 + 6; c.drawImage(face, cx - s / 2, cy - s / 2, s, s); }
  else {
    c.fillStyle = '#eadfc6'; c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    c.fillStyle = 'rgba(90,70,40,.5)'; c.font = '700 64px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', cx, cy - 2);
  }
  c.restore();
  c.strokeStyle = 'rgba(40,25,10,.65)'; c.lineWidth = 2; if (!face) c.setLineDash([5, 4]);
  c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke(); c.setLineDash([]);
  if (!face && (acc & 1)) { // moustache
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 5; c.lineCap = 'round';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, cy + 34); c.quadraticCurveTo(cx + s * 14, cy + 44, cx + s * 27, cy + 30); c.stroke(); }
  }
  if (!face && (acc & 2)) { // monocle
    c.strokeStyle = '#e6c463'; c.lineWidth = 3; c.beginPath(); c.arc(cx + 20, cy - 12, 13, 0, 7); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + 31, cy - 5); c.quadraticCurveTo(cx + 46, cy + 30, cx + 38, cy + 66); c.stroke();
  }
  if (hat === 0 || hat === 5) { // perruque poudrée
    c.fillStyle = '#eceae4';
    for (const [dx, dy, rr] of [[-34, -52, 22], [0, -66, 25], [34, -52, 22], [-55, -16, 18], [55, -16, 18], [-58, 20, 16], [58, 20, 16], [-54, 50, 14], [54, 50, 14]]) { c.beginPath(); c.arc(cx + dx, cy + dy, rr, 0, 7); c.fill(); }
  } else if (hat === 1) { // couronne
    c.fillStyle = '#e8c452'; c.beginPath(); c.moveTo(cx - 40, cy - 46); c.lineTo(cx - 46, cy - 92); c.lineTo(cx - 22, cy - 68); c.lineTo(cx, cy - 100); c.lineTo(cx + 22, cy - 68); c.lineTo(cx + 46, cy - 92); c.lineTo(cx + 40, cy - 46); c.closePath(); c.fill();
    c.fillStyle = '#b3202e'; for (const dx of [-22, 0, 22]) { c.beginPath(); c.arc(cx + dx, cy - 55, 4.5, 0, 7); c.fill(); }
  } else if (hat === 2) { // tricorne
    c.fillStyle = '#1d1a22'; c.beginPath(); c.moveTo(cx - 74, cy - 44); c.quadraticCurveTo(cx, cy - 76, cx + 74, cy - 44); c.quadraticCurveTo(cx + 30, cy - 100, cx, cy - 104); c.quadraticCurveTo(cx - 30, cy - 100, cx - 74, cy - 44); c.fill();
    c.strokeStyle = '#e8c452'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 74, cy - 44); c.quadraticCurveTo(cx, cy - 76, cx + 74, cy - 44); c.stroke();
  } else if (hat === 3) { // haut-de-forme
    c.fillStyle = '#17151c'; c.fillRect(cx - 36, cy - 118, 72, 70); c.fillRect(cx - 62, cy - 52, 124, 10); c.fillStyle = '#8e1f2b'; c.fillRect(cx - 36, cy - 66, 72, 10);
  } else { // couronne de lauriers
    c.fillStyle = '#5c8a3a';
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.1125); c.save(); c.translate(cx + Math.cos(a) * 54, cy + Math.sin(a) * 60); c.rotate(a + 1.2); c.beginPath(); c.ellipse(0, 0, 13, 5.5, 0, 0, 7); c.fill(); c.restore(); }
  }
  c.restore();
  g = c.createLinearGradient(0, 282, 0, 326); g.addColorStop(0, '#f6e3a1'); g.addColorStop(1, '#b98f35');
  c.fillStyle = g; c.fillRect(36, 282, W - 72, 42); c.strokeStyle = 'rgba(60,40,5,.6)'; c.lineWidth = 1.5; c.strokeRect(36.5, 282.5, W - 73, 41);
  c.fillStyle = '#2a1c06'; c.textAlign = 'center'; c.textBaseline = 'middle';
  let fs = 26; c.font = `700 ${fs}px Georgia, serif`;
  while (c.measureText(name).width > W - 88 && fs > 12) { fs -= 2; c.font = `700 ${fs}px Georgia, serif`; }
  c.fillText(name, cx, 304);
}

// ----------------------------------------------------------------- la page à gratter (copiée d'app.js)
export const SC = { on: false, done: false, cv: null, g: null, fx: null, w: 0, h: 0, r: 26, cell: 20, gw: 0, gh: 0, grid: null, n: 0, cta: null, pts: new Map(), mouse: null, wy: null, wx: 0, touched: false, name: '', nohall: false, idle: 0, at: 0, self: 0, parts: [], raf: 0, ft: 0, key: null, onEnter: null };
const SC_PAGE = [   // la page d'arrivée, volontairement banale, au passé : [genre, texte]
  ['h1', 'EVP'], ['sub', 'Enterrement de vie professionnelle de David'], ['hr'],
  ['hi', 'Le week-end au château de Tharoiseau a eu lieu du 11 au 13 décembre 2026.'],
  ['p', 'Cette page en conserve les archives. Merci de la lire jusqu\'en bas.'],
  ['h2', 'Sommaire'], ['a', '1. Le château'], ['v', '2. Le programme'], ['v', '3. Les participants'], ['a', '4. Le règlement intérieur'], ['a', '5. Questions fréquentes'], ['sp'],
  ['h2', '1. Le château'], ['p', 'Il se trouve toujours à Tharoiseau, dans l\'Yonne, à quelques minutes de Vézelay.'],
  ['h2', '2. Le programme'], ['p', 'Il n\'a pas été communiqué à l\'avance. Il ne le sera pas davantage après.'],
  ['h2', '3. Les participants'], ['p', 'Ils sont rentrés chez eux.'],
  ['h2', '4. Le règlement intérieur'], ['p', 'Il se découvrait sur place.'],
  ['h2', '5. Questions fréquentes'], ['p', 'Y a-t-il autre chose sur cette page ? Toujours.'],
];
// La page est dessinée dans un canevas (et non écrite en HTML) : c'est ce qui permet de l'effacer sous le doigt, texte compris.
function scratchDraw() {
  const cv = SC.cv; if (!cv) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const k = Math.min(2, window.devicePixelRatio || 1), g = SC.g = cv.getContext('2d');
  SC.w = w; SC.h = h; cv.width = Math.round(w * k); cv.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0);
  SC.r = Math.max(22, Math.min(38, Math.min(w, h) * 0.062)); SC.cell = Math.max(14, w / 24); SC.gw = Math.ceil(w / SC.cell); SC.gh = Math.ceil(h / SC.cell); SC.grid = new Uint8Array(SC.gw * SC.gh); SC.n = 0;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  const m = w < 600 ? 16 : 26, W = w - 2 * m, F = '"Times New Roman",Times,serif'; let y = m - 6;
  const put = (s, size, o = {}) => {
    g.font = `${o.i ? 'italic ' : ''}${o.b ? '700 ' : ''}${size}px ${F}`; const lh = Math.round(size * 1.28), x0 = m + (o.x || 0), dy = Math.round(size * 0.3); let line = '';
    const flush = () => { if (!line) return; y += lh; g.fillStyle = o.c || '#000'; g.fillText(line, x0, y - dy); if (o.u) g.fillRect(x0, y - dy + 2, g.measureText(line).width, 1); line = ''; };
    for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (line && g.measureText(t).width > W - (o.x || 0)) { flush(); line = wd; } else line = t; }
    flush(); y += o.gap == null ? Math.round(size * 0.8) : o.gap;
  };
  for (const [kind, txt] of SC_PAGE) {
    if (kind === 'h1') put(txt, 36, { b: 1, gap: 4 });
    else if (kind === 'sub') put(txt, 21, { i: 1, gap: 12 });
    else if (kind === 'hr') { g.fillStyle = '#8a8a8a'; g.fillRect(m, y, W, 1); g.fillStyle = '#e4e4e4'; g.fillRect(m, y + 1, W, 1); y += 16; }
    else if (kind === 'h2') put(txt, 25, { b: 1, gap: 8 });
    else if (kind === 'a' || kind === 'v') put(txt, 18, { c: kind === 'a' ? '#0000ee' : '#551a8b', u: 1, x: 24, gap: 5 });
    else if (kind === 'sp') y += 14;
    else put(kind === 'hi' && SC.name ? `Bonjour ${SC.name}. ${txt}` : txt, 18, { gap: 16 });
  }
  const b = $('#enter'), hr = $('#hero'); if (b && hr) { const a = b.getBoundingClientRect(), c = hr.getBoundingClientRect(); SC.cta = { x: a.left - c.left, y: a.top - c.top, w: a.width, h: a.height }; }
}
// Un trait de grattage : il efface le canevas, coche la grille qui mesure ce qui est découvert, et fait tomber quelques miettes.
function scratchLine(x0, y0, x1, y1, r) {
  const g = SC.g; if (!g || SC.done) return; const d = Math.hypot(x1 - x0, y1 - y0);
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = r * 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + 0.01, y1); g.stroke();
  for (let i = Math.max(1, Math.round(d / 12)); i > 0; i--) {   // bord déchiqueté : quelques éclats autour du trait
    const u = Math.random(), a = Math.random() * 6.283, rr = r * (0.78 + Math.random() * 0.26);
    g.beginPath(); g.arc(x0 + (x1 - x0) * u + Math.cos(a) * rr, y0 + (y1 - y0) * u + Math.sin(a) * rr, r * (0.12 + Math.random() * 0.2), 0, 6.283); g.fill();
  }
  const c = SC.cell, st = Math.max(1, Math.ceil(d / (c * 0.5)));
  for (let s = 0; s <= st; s++) {
    const px = x0 + (x1 - x0) * s / st, py = y0 + (y1 - y0) * s / st;
    for (let gy = Math.max(0, Math.floor((py - r) / c)); gy <= Math.min(SC.gh - 1, Math.floor((py + r) / c)); gy++)
      for (let gx = Math.max(0, Math.floor((px - r) / c)); gx <= Math.min(SC.gw - 1, Math.floor((px + r) / c)); gx++) {
        const k = gy * SC.gw + gx, cx = (gx + 0.5) * c - px, cy = (gy + 0.5) * c - py;
        if (!SC.grid[k] && cx * cx + cy * cy <= r * r) { SC.grid[k] = 1; SC.n++; }
      }
  }
  if (SC.parts.length < 70) for (let i = 0; i < 2; i++) SC.parts.push({ x: x1 + (Math.random() - 0.5) * r, y: y1 + (Math.random() - 0.5) * r, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 90, a: 1, s: 2 + Math.random() * 4, q: Math.random() * 6.283 });
  if (!SC.raf) SC.raf = requestAnimationFrame(scratchFx);
}
function scratchFx(now) {   // les miettes de papier tombent, puis le canevas se repose
  SC.raf = 0; const fx = SC.fx; if (!fx || !fx.isConnected) return; const g = fx.getContext('2d'), dt = Math.min(0.05, SC.ft ? (now - SC.ft) / 1000 : 0.016); SC.ft = now;
  if (fx.width !== Math.round(SC.w) || fx.height !== Math.round(SC.h)) { fx.width = Math.round(SC.w); fx.height = Math.round(SC.h); }
  g.clearRect(0, 0, fx.width, fx.height); g.fillStyle = '#f4f2ec';
  SC.parts = SC.parts.filter(p => {
    p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.5; p.q += dt * 7; if (p.a <= 0 || p.y > SC.h) return false;
    g.globalAlpha = Math.min(1, p.a * 1.4); g.setTransform(Math.cos(p.q), Math.sin(p.q), -Math.sin(p.q), Math.cos(p.q), p.x, p.y); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); return true;
  });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (SC.parts.length) SC.raf = requestAnimationFrame(scratchFx); else SC.ft = 0;
}
// Assez gratté ? Dès que le bouton est aux deux tiers visible, ou plus d'un bon tiers de la page partie, le reste s'efface tout seul.
function scratchCheck() {
  if (SC.done || !SC.grid) return; const c = SC.cta, k = SC.cell; let tot = 0, ok = 0;
  if (c) for (let gy = Math.max(0, Math.floor(c.y / k)); gy <= Math.min(SC.gh - 1, Math.floor((c.y + c.h) / k)); gy++) for (let gx = Math.max(0, Math.floor(c.x / k)); gx <= Math.min(SC.gw - 1, Math.floor((c.x + c.w) / k)); gx++) { tot++; ok += SC.grid[gy * SC.gw + gx]; }
  if ((tot && ok / tot >= 0.6) || SC.n / SC.grid.length >= 0.38) scratchOpen();
}
// Le château gratte de lui-même : un trait qui passe sur le bouton (personne n'a rien tenté, ou on est au clavier).
function scratchSelf() {
  const c = SC.cta; if (!SC.on || SC.done || !c) return; const n = SC.self++; if (n >= 3) return scratchOpen();
  const ya = c.y + c.h * [0.3, 0.72, 0.5][n], sl = [-0.16, 0.14, 0][n] * c.w / 2, xa = c.x - 26, xb = c.x + c.w + 26, t0 = performance.now(); let lx = xa, ly = ya - sl;
  const step = now => {
    if (!SC.on || SC.done) return; const u = Math.min(1, Math.max(0, (now - t0) / 900)), e = u * u * (3 - 2 * u), x = xa + (xb - xa) * e, y = ya - sl + 2 * sl * e + Math.sin(e * 11) * 3;
    scratchLine(lx, ly, x, y, Math.max(5, SC.r * 0.22)); lx = x; ly = y; if (u < 1) requestAnimationFrame(step); else scratchCheck();
  };
  requestAnimationFrame(step);
}
export function scratchOpen() {
  if (SC.done) return; SC.done = true; clearInterval(SC.idle); if (SC.key) document.removeEventListener('keydown', SC.key);
  const cv = SC.cv, fx = SC.fx; if (cv) { cv.classList.add('out'); setTimeout(() => { cv.remove(); if (fx) fx.remove(); }, 800); }
  const b = $('#enter'); if (b) b.classList.add('ready');
}
export function scratchKill() {
  if (!SC.on && !SC.cv) return; SC.on = false; SC.done = true; clearInterval(SC.idle); if (SC.key) document.removeEventListener('keydown', SC.key);
  for (const x of [SC.cv, SC.fx, $('#enter')]) if (x) x.remove(); SC.cv = SC.fx = SC.g = null;
}
export function scratchMount() {
  const cv = $('#scratch'), fx = $('#scratchfx'); if (!cv) return;
  Object.assign(SC, { on: true, done: false, cv, fx, touched: false, nohall: false, self: 0, at: performance.now(), mouse: null, wy: null, parts: [] }); SC.pts.clear();
  scratchDraw();
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * SC.w / (r.width || 1), y: (e.clientY - r.top) * SC.h / (r.height || 1) }; };
  const act = () => { SC.touched = true; SC.at = performance.now(); };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const p = pos(e); SC.pts.set(e.pointerId, { x: p.x, y: p.y, mv: 0 }); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (e.pointerType !== 'mouse') { scratchLine(p.x, p.y, p.x, p.y, SC.r); act(); }
  });
  cv.addEventListener('pointermove', e => {
    const p = pos(e), q = SC.pts.get(e.pointerId);
    if (q) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 2) return; scratchLine(q.x, q.y, p.x, p.y, SC.r); q.mv += d; q.x = p.x; q.y = p.y; act(); if (q.mv > 60) scratchCheck(); }
    else if (e.pointerType === 'mouse') { const o = SC.mouse; SC.mouse = p; if (o && Math.hypot(p.x - o.x, p.y - o.y) < 160) { scratchLine(o.x, o.y, p.x, p.y, SC.r * 0.8); act(); scratchCheck(); } }   // à la souris, le simple survol gratte
  });
  const up = e => {
    const q = SC.pts.get(e.pointerId); SC.pts.delete(e.pointerId); if (!q) return; const c = SC.cta;
    if (q.mv < 8 && c && q.x >= c.x && q.x <= c.x + c.w && q.y >= c.y && q.y <= c.y + c.h && SC.grid[Math.floor(q.y / SC.cell) * SC.gw + Math.floor(q.x / SC.cell)]) return SC.onEnter && SC.onEnter();   // le bouton se voit déjà à cet endroit : le toucher suffit
    scratchCheck();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {   // la molette : on croit faire défiler, on creuse une tranchée sous le pointeur
    e.preventDefault(); const p = pos(e); if (SC.wy == null || Math.abs(p.x - SC.wx) > 50) SC.wy = p.y; SC.wx = p.x;
    const y1 = Math.max(0, Math.min(SC.h, SC.wy + Math.max(-160, Math.min(160, e.deltaY)))); scratchLine(p.x, SC.wy, p.x + (Math.random() - 0.5) * 14, y1, SC.r * 1.25);
    SC.wy = y1 <= 0 || y1 >= SC.h ? p.y : y1; act(); scratchCheck();
  }, { passive: false });
  SC.key = e => { if (!SC.on || SC.done || !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) return; e.preventDefault(); SC.at = performance.now(); scratchSelf(); };
  document.addEventListener('keydown', SC.key);
  clearInterval(SC.idle); SC.idle = setInterval(() => { if (!SC.on || SC.done) return clearInterval(SC.idle); if (!document.hidden && performance.now() - SC.at > 7000) { SC.at = performance.now() - 3000; scratchSelf(); } }, 500);   // premier trait après 7 s sans geste, puis un toutes les 4 s : la page s'efface vers 19 s (15 s et 27 s avant la version 77, le temps de la refermer sans rien avoir vu)
}
