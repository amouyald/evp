// ---------------------------------------------------------------------------
// DEV (David) : à retirer avant vendredi !!
//  - console admin : ajouter ?debug=1 à l'URL, PIN admin provisoire 1937
//  - corriger un score à la main : rpc('admin_add_points', { p_prenom: 'David', p_points: 50 })
//  - table de secours si les RPC plantent : POST /rest/v1/bonus_points { prenom, points }
// ---------------------------------------------------------------------------
const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
const KEY = 'sb_publishable_XSWkGRPhxqtXuanimcNf5Q_peLNeNFc';
const V = '4';

const HOUSES = [
  { n: 'La Chasse', e: '🦌', c: '#c8443a', d: 'Les compétiteurs. Un billard, un adversaire, et la nuit est réussie.' },
  { n: 'Le Grenier', e: '🪩', c: '#9b59d0', d: 'Les fêtards. Derniers couchés, premiers sur la piste.' },
  { n: 'La Tour', e: '🗝️', c: '#3d8fd1', d: 'Les stratèges. Toujours un coup d\'avance, et une bonne nuit de sommeil.' },
  { n: 'L\'Étuve', e: '🍲', c: '#e08a2e', d: 'Les gourmands. On verra bien demain, d\'abord on mange.' },
];
const Q = {
  q1: { t: 'Samedi, 3h du matin, tu es…', o: ['en train de défier quelqu\'un au billard', 'sur la piste', 'couché', 'devant le four à pizzas'] },
  q3: { t: 'Si tu enterrais ta vie pro demain, tu ferais quoi ?', o: ['un Ironman', 'six mois de fêtes et voyages', 'je (re)monte une boîte', 'aucune idée...'] },
  q5: { t: 'Ton tout premier job ?' },
  q6: { t: 'Ton talent caché ou inutile ?' },
};
const COUR = ['👑 Sa Majesté', '⚔️ Chevalier', '🃏 Bouffon', '🛎️ Valet'];
const HOOK = 'La vie pro de David est enterrée. Reste à savoir qui hérite du château.';
const TITRES = ['Altesse de la Raclette', 'Majesté du Dancefloor', 'Éminence du Bourguignon', 'Excellence du Ping-Pong', 'Légende du Billard', 'Gloire de la Pétanque',
  'Terreur du Mario Kart', 'Mystère du Grenier', 'Mémoire de la Cave', 'Âme de la Flambée', 'Sentinelle de la Pizza de 3h', 'Sommité de l\'Apéro', 'Autorité du Champagne',
  'Vigie de la Tour', 'Science de la Purée', 'Élégance du Peignoir', 'Fierté de la Fléchette', 'Sagesse de la Sieste', 'Ardeur du Brunch', 'Rumeur du Couloir',
  'Flamme du Brasero', 'Grâce du Tennis', 'Patience de la Queue de Bœuf', 'Noblesse de la Gougère', 'Étoile du Petit Matin', 'Voix de la Salle de Chasse'];

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Une image venue du serveur n'est affichée que si c'est strictement un JPEG en base64 (rien d'autre ne peut se glisser dans la page).
const IMG_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const okImg = s => (typeof s === 'string' && IMG_RE.test(s)) ? s : '';
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3400); }

const S = { token: store.get('evp_token'), st: null, sig: '', selfies: {}, known: {}, tab: 'cour', offline: false, smallSent: false };
let authMode = 0;
async function rpc(fn, args = {}, ms = 15000) {
  const h = { apikey: KEY, 'Content-Type': 'application/json' };
  if (authMode === 0) h.Authorization = 'Bearer ' + KEY;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  let r;
  try { r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(args), signal: ctl.signal }); }
  catch (e) { throw new Error(e && e.name === 'AbortError' ? 'Le réseau est trop lent, réessaie' : 'Pas de réseau, réessaie'); }
  finally { clearTimeout(timer); }
  if (r.status === 401 && authMode === 0) { authMode = 1; return rpc(fn, args, ms); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('Le château ne répond pas (' + r.status + '), réessaie');
  if (j && j.err) { if (j.err === 'auth') { logout(); throw new Error('Session expirée'); } throw new Error(j.err); }
  return j;
}
const call = (fn, args = {}, ms) => rpc(fn, { p_token: S.token, ...args }, ms);
async function act(fn, args, okMsg, ms) {
  try { const r = await call(fn, args, ms); if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); await refresh(true).catch(() => {}); return r; }
  catch (e) { toast(e.message); return null; }
}
function logout() { S.token = null; store.set('evp_token', null); S.st = null; if (cour) cour.setActive(false); welcome(); }

// La 3D est chargée à part : si elle ne se charge pas, tout le reste du jeu marche quand même.
let mod3d = null;
function load3d() { return mod3d || (mod3d = import('./scenes.js?v=' + V).catch(() => { mod3d = null; return null; })); }

// ----------------------------------------------------------------- images
function loadImg(src) {
  return new Promise((res, rej) => {
    const isFile = typeof src !== 'string', url = isFile ? URL.createObjectURL(src) : src, i = new Image();
    i.onload = () => { if (isFile) URL.revokeObjectURL(url); res(i); };
    i.onerror = () => { if (isFile) URL.revokeObjectURL(url); rej(new Error('Image illisible, essaie une autre photo')); };
    i.src = url;
  });
}
function shrink(img, max, q) {
  const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
}
// Réduit jusqu'à tenir sous la limite du serveur, quelle que soit la photo.
function fit(img, max, q, limit) {
  let s = shrink(img, max, q);
  while (s.length > limit && max > 320) { max = Math.round(max * 0.8); q = Math.max(0.5, q - 0.07); s = shrink(img, max, q); }
  return s;
}
function loadCache() {
  try { const c = JSON.parse(store.get('evp_selfies') || '{}'); for (const id in c) if (c[id] && okImg(c[id].img)) { S.selfies[id] = c[id].img; S.known[id] = c[id].v; } } catch (e) {}
}
function saveCache() {
  const c = {}; for (const p of S.st.players) if (S.selfies[p.id]) c[p.id] = { v: S.known[p.id], img: S.selfies[p.id] };
  store.set('evp_selfies', JSON.stringify(c));
}

// ----------------------------------------------------------------- portraits de l'escalier
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Un portrait d'ancêtre : cadre doré, costume et coiffe tirés au sort d'après le prénom. Sans selfie, il n'y manque que la tête.
function drawPortrait(cv, name, face) {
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

// ----------------------------------------------------------------- accueil
const PT = new Map();   // prénom → { cv, pris, i }
let hall = null, wSeq = 0;
function stopHall() { if (hall) { hall.dispose(); hall = null; } }
async function welcome() {
  stopHall(); const my = ++wSeq;
  app.innerHTML = `<div class="hero" id="hero"><canvas id="hall"></canvas><div class="herotxt"><h1>EVP</h1><p>${esc(HOOK)}</p></div></div>
    <div class="pad"><h3>Qui es-tu ?</h3><p class="mut">Touche ton portrait : il n'y manque que ta tête. Déjà inscrit ? Pareil, avec ton code.</p>
    <div class="cards" id="cards"><p class="mut">Chargement de la liste…</p></div></div>`;
  let list;
  try { list = await rpc('roster_list'); }
  catch (e) { if (my === wSeq && $('#cards')) $('#cards').innerHTML = `<div class="card" style="grid-column:1/-1">Impossible de joindre le château : ${esc(e.message)}<br><br><button class="btn" data-act="home">Réessayer</button></div>`; return; }
  if (my !== wSeq || !$('#cards')) return;
  PT.clear();
  $('#cards').replaceChildren(...list.map((x, i) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; drawPortrait(cv, x.p, null);
    PT.set(x.p, { cv, pris: !!x.pris, i });
    const b = document.createElement('button'); b.className = 'pcard'; b.dataset.act = 'who'; b.dataset.p = x.p;
    const n = document.createElement('span'); n.textContent = x.p; b.append(cv, n);
    if (x.pris) { const s = document.createElement('small'); s.textContent = '✓ inscrit'; b.append(s); }
    return b;
  }));
  // les vraies têtes des inscrits
  rpc('portraits', {}, 30000).then(l => {
    if (my !== wSeq) return;
    for (const x of l) { const t = PT.get(x.p); if (t && okImg(x.img)) loadImg(x.img).then(im => { drawPortrait(t.cv, x.p, im); if (hall) hall.touch(x.p); }).catch(() => {}); }
  }).catch(() => {});
  // l'entrée dans le château en 3D
  load3d().then(m => {
    if (!m || my !== wSeq || !$('#hall') || hall) return;
    const big = document.createElement('canvas'); big.width = 512; big.height = 680; drawPortrait(big, 'Et toi ?', null);
    hall = m.createHall($('#hall'), [...PT].map(([name, t]) => ({ name, cv: t.cv })), big, name => ACT.who({ p: name }));
    if (hall) $('#hero').classList.add('on');
  });
}
const R = { prenom: '', pin: '', selfie: '', selfieS: '', answers: {}, change: false };
function loginView(p) {
  app.innerHTML = `<div class="pad"><h2>Re-bonjour ${esc(p)}</h2><p>Tape ton code à 4 chiffres :</p><input class="pin" id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off">
    <p></p><button class="btn" data-act="login" data-p="${esc(p)}">Entrer</button><p></p><button class="btn sec" data-act="home">Ce n'est pas moi</button>
    <p class="mut" style="margin-top:14px">Code oublié ? Demande à David, il peut t'en donner un nouveau.</p></div>`;
  const i = $('#pin'); i.focus();
  i.addEventListener('input', () => { if (/^\d{4}$/.test(i.value)) ACT.login({ p }); });
}
function pinView() {
  const t = PT.get(R.prenom), titre = t ? TITRES[(t.i * 7 + 3) % TITRES.length] : '';
  app.innerHTML = `<div class="pad"><h2>Bienvenue ${esc(R.prenom)}${titre ? ',<br>' + esc(titre) : ''} !</h2><p>Choisis un code à 4 chiffres. Il te servira à te reconnecter si tu changes de téléphone.</p>
    <input class="pin" id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off"><p></p><button class="btn" data-act="pinok">Continuer</button><p></p><button class="btn sec" data-act="home">Ce n'est pas moi</button></div>`;
  $('#pin').focus();
}
const crop = { img: null, z: 1, x: 0, y: 0 };
function selfieView() {
  app.innerHTML = `<div class="pad"><h2>${R.change ? 'Refaire mon selfie' : 'Ton selfie'}</h2><p>Il ira sur ton portrait dans l'escalier et sur la tête de ton pantin dans la cour. Cadre bien ton visage dans le rond.</p>
    <div id="cropzone"></div>
    <label class="btn ${crop.img ? 'sec' : ''}">${crop.img ? 'Reprendre la photo' : '📸 Prendre mon selfie'}<input id="selfin" type="file" accept="image/*" capture="user" hidden></label>
    <p></p><button class="btn" data-act="selfok" ${crop.img ? '' : 'disabled'}>C'est bon</button>${R.change ? '<p></p><button class="btn sec" data-act="back">Annuler</button>' : ''}</div>`;
  $('#selfin').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { crop.img = await loadImg(f); crop.z = 1; crop.x = 0; crop.y = 0; selfieView(); } catch (er) { toast(er.message); }
  });
  if (!crop.img) return;
  $('#cropzone').innerHTML = `<div class="crop"><canvas id="cropc" width="560" height="560"></canvas></div><input id="zoom" type="range" min="1" max="3" step="0.01" value="${crop.z}"><p class="mut" style="text-align:center">Glisse pour déplacer, curseur pour zoomer</p>`;
  const cv = $('#cropc'); drawCrop(cv);
  $('#zoom').addEventListener('input', e => { crop.z = +e.target.value; drawCrop(cv); });
  let last = null;
  cv.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!last) return; crop.x += (e.clientX - last[0]) * 2; crop.y += (e.clientY - last[1]) * 2; last = [e.clientX, e.clientY]; drawCrop(cv); });
  cv.addEventListener('pointerup', () => { last = null; }); cv.addEventListener('pointercancel', () => { last = null; });
}
function drawCrop(cv) {
  const s = cv.width, i = crop.img, k = Math.max(s / i.naturalWidth, s / i.naturalHeight) * crop.z, w = i.naturalWidth * k, h = i.naturalHeight * k;
  crop.x = Math.max(-(w - s) / 2, Math.min((w - s) / 2, crop.x)); crop.y = Math.max(-(h - s) / 2, Math.min((h - s) / 2, crop.y));
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, s, s);
  c.drawImage(i, (s - w) / 2 + crop.x, (s - h) / 2 + crop.y, w, h);
}
function questionsView() {
  const a = R.answers;
  const mc = k => `<div class="card"><h3>${esc(Q[k].t)}</h3>${Q[k].o.map((o, i) => `<button class="opt ${a[k] === i ? 'on' : ''}" data-act="ans" data-k="${k}" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  const tx = k => `<div class="card"><h3>${esc(Q[k].t)}</h3><input type="text" maxlength="80" data-k="${k}" class="qtxt" value="${esc(a[k] || '')}" placeholder="Ta réponse (les autres devront la deviner)"></div>`;
  app.innerHTML = `<div class="pad"><h2>4 questions</h2><p class="mut">Tes réponses décident de ta maison et serviront au quiz : les autres devront deviner qui a répondu quoi.</p>
    ${mc('q1')}${mc('q3')}${tx('q5')}${tx('q6')}<button class="btn" data-act="register">Découvrir ma maison</button></div>`;
  app.querySelectorAll('.qtxt').forEach(i => i.addEventListener('input', e => { a[e.target.dataset.k] = e.target.value; }));
}
function reveal(house, depart) {
  const el = document.createElement('div'); el.className = 'reveal'; document.body.appendChild(el);
  let i = 0, delay = 70;
  const tick = () => {
    const h = HOUSES[i % 4]; el.style.setProperty('--hc', h.c);
    el.innerHTML = `<p class="mut">Le château délibère…</p><div class="em">${h.e}</div><h1>${esc(h.n)}</h1>`;
    i++; delay *= 1.09;
    if (delay < 420 || (i - 1) % 4 !== house) setTimeout(tick, Math.min(delay, 420)); else fin();
  };
  const fin = () => {
    const h = HOUSES[house]; el.classList.add('fin'); el.style.setProperty('--hc', h.c);
    let conf = '';
    for (let k = 0; k < 60; k++) conf += `<i class="conf" style="left:${Math.random() * 100}%;background:${[h.c, '#e7c36a', '#fff'][k % 3]};animation-duration:${2 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s"></i>`;
    el.innerHTML = `${conf}<p>${esc(R.prenom || '')}, tu rejoins</p><div class="em">${h.e}</div><h1>${esc(h.n)}</h1><p>${esc(h.d)}</p>
      <p class="mut">Tu démarres avec ${+depart} points.</p><button class="btn" style="max-width:320px">Entrer dans la cour</button>`;
    el.querySelector('button').addEventListener('click', () => { el.remove(); });
  };
  tick();
}

// ----------------------------------------------------------------- coque
let cour = null, courCanvas = null, courBusy = false;
const P = id => S.st.players.find(p => p.id === id) || { id, p: '?', h: 0, s: 0 };
const img = id => S.selfies[id] ? `<img src="${S.selfies[id]}" alt="">` : `<span class="ph"></span>`;
const face = (id, cls = '', act = '', extra = '') => { const p = P(id); return `<button class="face ${cls}" style="--hc:${HOUSES[p.h].c}" ${act ? `data-act="${act}"` : ''} ${extra} data-id="${esc(id)}">${img(id)}${esc(p.p)}</button>`; };
const names = ids => ids.map(id => esc(P(id).p)).join(', ');
const todo = st => {
  const me = st.me.id;
  return { ph: st.photos.filter(p => p.members.some(m => m.id === me && m.c === null)).length,
    du: st.duels.filter(d => (d.status === 'invite' && d.members.some(m => m.id === me && m.a === null)) || (d.status === 'playing' && d.members.some(m => m.id === me && !m.v))).length };
};

function shell() {
  app.innerHTML = `<header class="top" id="top"></header><main><div class="pad" id="alerts" style="padding-bottom:0"></div><div id="view"></div></main>
    <nav class="tabs" id="tabs"></nav>`;
}
function paintChrome() {
  const st = S.st, me = P(st.me.id), rank = st.players.findIndex(p => p.id === me.id) + 1, h = HOUSES[me.h], n = todo(st);
  $('#top').style.setProperty('--hc', h.c);
  $('#top').innerHTML = `${img(me.id)}<div><b>${esc(me.p)}</b><br><span class="chip" style="--hc:${h.c}">${h.e} ${esc(h.n)}</span></div>
    <div class="sc">${+me.s}<small>${rank}ᵉ sur ${st.players.length}${st.frozen ? ' · figé' : ''}${S.offline ? ' · hors ligne' : ''}</small></div>`;
  const tabs = [['cour', '🏰', 'Cour', 0], ['photo', '📸', 'Photo', n.ph], ['quiz', '❓', 'Quiz', 0], ['defi', '⚔️', 'Défi', n.du], ['galerie', '🖼️', 'Galerie', 0]];
  if (st.me.admin) tabs.push(['admin', '🛠️', 'Admin', 0]);
  $('#tabs').innerHTML = tabs.map(t => `<button class="${S.tab === t[0] ? 'on' : ''}" data-act="tab" data-t="${t[0]}"><b>${t[1]}</b>${t[2]}${t[3] ? `<span class="dot">${t[3]}</span>` : ''}</button>`).join('');
  paintAlerts();
}
function paintAlerts() {
  const st = S.st, me = st.me.id, n = todo(st); let h = '';
  if (S.tab !== 'photo' && n.ph) h += `<button class="btn sm" style="width:100%;margin-bottom:8px" data-act="tab" data-t="photo">📸 ${n.ph} photo${n.ph > 1 ? 's' : ''} à confirmer</button>`;
  if (S.tab !== 'defi' && n.du) h += `<button class="btn sm" style="width:100%;margin-bottom:8px" data-act="tab" data-t="defi">⚔️ ${n.du} défi${n.du > 1 ? 's' : ''} t'attend${n.du > 1 ? 'ent' : ''}</button>`;
  for (const p of (S.tab === 'photo' ? st.photos : [])) {
    const mine = p.members.find(m => m.id === me), th = okImg(p.thumb);
    if (mine && mine.c === null) h += `<div class="card alert"><b>${esc(P(p.creator).p)}</b> t'a tagué sur une photo avec ${names(p.members.filter(m => m.id !== me && m.id !== p.creator).map(m => m.id)) || 'vous deux'}.
      ${th ? `<img class="shot" src="${th}" alt="">` : ''}<div class="row"><button class="btn sm" data-act="photoyes" data-id="${esc(p.id)}">Oui, j'y suis</button><button class="btn sm sec" data-act="photono" data-id="${esc(p.id)}">Non</button></div></div>`;
  }
  for (const d of (S.tab === 'defi' ? st.duels : [])) {
    const mine = d.members.find(m => m.id === me), others = d.members.filter(m => m.id !== me).map(m => m.id);
    if (!mine) continue;
    if (d.status === 'invite' && mine.a === null) h += `<div class="card alert">⚔️ <b>${esc(P(d.creator).p)}</b> te lance un défi${others.length > 1 ? ` (avec ${names(others.filter(i => i !== d.creator))})` : ''}. Mise : 10 points chacun, le gagnant rafle ${+d.pot}.
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="duelyes" data-id="${esc(d.id)}">J'accepte</button><button class="btn sm sec" data-act="duelno" data-id="${esc(d.id)}">Je refuse</button></div></div>`;
    if (d.status === 'playing' && !mine.v) h += `<div class="card alert">⚔️ Défi en cours avec ${names(others)}, ${+d.pot} points en jeu. Quand c'est joué : <b>qui a gagné ?</b>
      <div class="faces" style="margin-top:8px">${d.members.map(m => face(m.id, '', 'vote', `data-duel="${esc(d.id)}"`)).join('')}</div></div>`;
  }
  $('#alerts').innerHTML = h;
}
function go(tab) { S.tab = tab; paintChrome(); render(); }
function render() {
  if (cour) cour.setActive(S.tab === 'cour' && !document.hidden);
  ({ cour: viewCour, photo: viewPhoto, quiz: viewQuiz, defi: viewDefi, galerie: viewGalerie, admin: viewAdmin }[S.tab] || viewCour)();
}
async function backToGame() { shell(); await refresh(true).catch(() => {}); if ($('#top') && S.st) { paintChrome(); render(); } }

// ----------------------------------------------------------------- cour
function viewCour() {
  $('#view').innerHTML = `<div id="courSlot"></div><div class="pad" id="courList"></div>`;
  paintCourList(); mountCour();
}
async function mountCour() {
  if (cour && cour.isLost()) { cour.dispose(); if (courCanvas) courCanvas.remove(); cour = null; courCanvas = null; }
  if (!cour && !courBusy) {
    courBusy = true;
    const m = await load3d();
    if (m) { const cv = document.createElement('canvas'); cv.id = 'cour'; const c = m.createCour(cv, HOUSES, id => playerCard(id)); if (c) { cour = c; courCanvas = cv; } }
    courBusy = false;
  }
  const slot = $('#courSlot');
  if (!cour || !S.st) return;
  if (slot && courCanvas.parentNode !== slot) slot.appendChild(courCanvas);
  cour.update(S.st.players, S.selfies, S.st.me.id); cour.setActive(S.tab === 'cour' && !!slot && !document.hidden);
}
function paintCourList() {
  const el = $('#courList'); if (!el) return; const st = S.st;
  const hs = HOUSES.map((h, i) => { const l = st.players.filter(p => p.h === i); return { ...h, cnt: l.length, avg: l.length ? Math.round(l.reduce((a, p) => a + p.s, 0) / l.length) : 0 }; });
  let fz = '';
  if (st.frozen) fz = 'Les scores sont figés. Rendez-vous au brunch pour le verdict.';
  else if (st.freeze_at) { const d = new Date(st.freeze_at); if (!isNaN(d)) fz = `Les scores seront figés ${d.toLocaleDateString('fr-FR', { weekday: 'long' })} à ${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}.`; }
  el.innerHTML = `<p class="mut">Glisse pour tourner autour de la cour, touche un pantin pour voir qui c'est. Plus le socle est haut, plus le score est élevé. Le premier porte la couronne, suivi de sa cour : chevalier, bouffon, valet.</p>
    <div class="houses">${hs.map(h => `<div class="house" style="--hc:${h.c}">${h.e}<b>${h.avg}</b><span>${h.cnt ? h.cnt + ' joueur' + (h.cnt > 1 ? 's' : '') : 'vide'}<br>${esc(h.n)}</span></div>`).join('')}</div>
    <p class="mut">Score d'une maison = moyenne des points de ses membres. ${esc(fz)}</p>
    ${st.players.map((p, i) => `<div class="rank ${p.id === st.me.id ? 'me' : ''}" style="--hc:${HOUSES[p.h].c}" data-act="card" data-id="${esc(p.id)}"><i>${i + 1}</i>${img(p.id)}<span>${esc(p.p)} ${HOUSES[p.h].e}${i < 4 && p.s > 0 ? `<small>${COUR[i]}</small>` : ''}</span><b>${+p.s}</b></div>`).join('')}
    <p></p><div class="row"><button class="btn sec sm" data-act="chgselfie">Refaire mon selfie</button><button class="btn sec sm" data-act="logout">Me déconnecter</button></div>`;
}
function playerCard(id) {
  const p = P(id), h = HOUSES[p.h], rank = S.st.players.findIndex(x => x.id === id) + 1;
  modal(`<div class="face big" style="--hc:${h.c}">${img(id)}</div><h2>${esc(p.p)}</h2><span class="chip" style="--hc:${h.c}">${h.e} ${esc(h.n)}</span><p>${rank <= 4 && p.s > 0 ? COUR[rank - 1] + ' · ' : ''}${+p.s} points · ${rank}ᵉ</p>`);
}
function modal(html) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = html + `<button class="btn sec" style="max-width:240px">Fermer</button>`;
  const close = () => { if (!m.isConnected) return; m.remove(); try { if (history.state && history.state.evpModal) history.back(); } catch (e) {} };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('button.btn.sec')) close(); });
  document.body.appendChild(m);
  try { history.pushState({ evpModal: 1 }, ''); } catch (e) {}
  return m;
}
window.addEventListener('popstate', () => { document.querySelectorAll('.modal').forEach(m => m.remove()); });

// ----------------------------------------------------------------- photo
const PH = { thumb: null, full: null, sel: new Set(), busy: false };
function viewPhoto() {
  const st = S.st, me = st.me.id, mine = st.photos.filter(p => p.creator === me);
  let h = `<div class="pad"><h2>Photo de groupe</h2><p class="mut">À 3 ou 4 sur la photo. Chacun gagne 5 points par personne avec qui il n'avait jamais posé, plus un bonus si les maisons sont mélangées (2 maisons +2, 3 maisons +5, 4 maisons +10). Tu as posé avec ${+st.me.heads} personne${st.me.heads > 1 ? 's' : ''} sur ${st.players.length - 1}.</p>`;
  if (!PH.full) h += `<label class="btn">📸 Prendre la photo<input class="phin" type="file" accept="image/*" capture="environment" hidden></label><p></p>
      <label class="btn sec">Choisir dans mes photos<input class="phin" type="file" accept="image/*" hidden></label>`;
  else h += `<div class="card"><img src="${PH.thumb}" alt="" style="width:100%;border-radius:10px"><h3 style="margin-top:10px">Qui est sur la photo avec toi ? (2 ou 3 personnes)</h3>
      <div class="faces">${st.players.filter(p => p.id !== me).map(p => face(p.id, PH.sel.has(p.id) ? 'on' : '', 'phsel')).join('')}</div><p></p>
      <button class="btn" data-act="phsend" ${PH.sel.size >= 2 && PH.sel.size <= 3 && !PH.busy ? '' : 'disabled'}>${PH.busy ? 'Envoi…' : 'Envoyer : ils devront confirmer'}</button><p></p><button class="btn sec" data-act="phcancel">Annuler</button></div>`;
  if (mine.length) h += `<h3 style="margin-top:18px">En attente de confirmation</h3>` + mine.map(p => `<div class="card">En attente de : <b>${names(p.members.filter(m => m.c !== true).map(m => m.id))}</b>. Dis-leur d'ouvrir l'app.<p></p><button class="btn sm sec" data-act="photono" data-id="${esc(p.id)}">Annuler cette photo</button></div>`).join('');
  $('#view').innerHTML = h + `</div>`;
  document.querySelectorAll('.phin').forEach(inp => inp.addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const i = await loadImg(f); PH.full = fit(i, 1280, 0.76, 520000); PH.thumb = fit(i, 360, 0.62, 60000); PH.sel.clear(); if (S.tab === 'photo') viewPhoto(); } catch (er) { toast(er.message); }
  }));
}

// ----------------------------------------------------------------- quiz
const QZ = { q: null, res: null, loading: false };
async function viewQuiz() {
  const v = $('#view');
  if (!QZ.q && !QZ.loading) {
    QZ.loading = true; v.innerHTML = `<div class="pad"><h2>Quiz</h2><p class="mut">Je cherche une question…</p></div>`;
    try { QZ.q = await call('quiz_next'); QZ.res = null; } catch (e) { QZ.q = { done: true, why: e.message }; }
    QZ.loading = false; if (S.tab !== 'quiz' || !$('#view')) return;
  }
  const q = QZ.q; if (!q) return;
  let h = `<div class="pad"><h2>Quiz : qui a répondu ça ?</h2><p class="mut">+5 si tu trouves, −2 si tu te trompes, +8 si la bonne réponse est un joueur du dernier tiers du classement. 20 questions par jour, il t'en reste ${+S.st.me.quiz_left}.</p>`;
  if (q.done) h += `<div class="card">${esc(q.why)}</div><button class="btn sec" data-act="qznext">Réessayer</button>`;
  else {
    const def = Q[q.qkey];
    const text = q.text ? esc(q.text) : def ? `${esc(def.t)}<br><br><b style="font-size:1.25rem;color:var(--gold)">« ${esc(def.o ? def.o[q.answer] : q.answer)} »</b>` : '';
    h += `<div class="card"><p>${text}</p><div class="faces" style="grid-template-columns:repeat(2,1fr)">${q.options.map(id => face(id, 'big ' + (QZ.res ? (id === QZ.res.subject ? 'good' : (id === QZ.res.choice ? 'bad' : '')) : ''), QZ.res ? '' : 'qzans')).join('')}</div></div>`;
    if (QZ.res) h += `<div class="card" style="border-color:${QZ.res.correct ? 'var(--ok)' : 'var(--ko)'}">${QZ.res.correct ? `Bien vu ! +${+QZ.res.pts} points` : `Raté, c'était ${esc(P(QZ.res.subject).p)}. ${+QZ.res.pts} point${QZ.res.pts < -1 ? 's' : ''}`}</div><button class="btn" data-act="qznext">Question suivante</button>`;
  }
  $('#view').innerHTML = h + `</div>`;
}

// ----------------------------------------------------------------- défi
const DF = { sel: new Set() };
function viewDefi() {
  const st = S.st, me = st.me.id;
  let h = `<div class="pad"><h2>Défi</h2><p class="mut">Billard, ping-pong, pétanque, fléchettes, Mario Kart, ce que vous voulez, à 2, 3 ou 4. Chacun mise 10 points et le gagnant rafle tout. La première fois qu'un même groupe s'affronte, le château ajoute 5 points par joueur. Il te reste ${+st.me.duels_left} défi${st.me.duels_left > 1 ? 's' : ''} aujourd'hui.</p>`;
  const live = st.duels.filter(d => d.status !== 'invite' || d.creator === me || d.members.some(m => m.id === me && m.a));
  h += live.map(d => {
    const ids = d.members.map(m => m.id);
    if (d.status === 'invite') return `<div class="card">Défi lancé à ${names(ids.filter(i => i !== me))} (${+d.pot} points en jeu). En attente de : <b>${names(d.members.filter(m => !m.a).map(m => m.id))}</b>${d.creator === me ? `<p></p><button class="btn sm sec" data-act="duelno" data-id="${esc(d.id)}">Annuler</button>` : ''}</div>`;
    if (d.status === 'playing') { const my = d.members.find(m => m.id === me); return `<div class="card">⚔️ En jeu : ${names(ids)}. ${my && my.v ? `Tu as désigné <b>${esc(P(my.v).p)}</b>. En attente du vote de : ${names(d.members.filter(m => !m.v).map(m => m.id)) || 'personne'}` : 'Désigne le gagnant ci-dessus.'}</div>`; }
    if (d.status === 'dispute') return `<div class="card" style="border-color:var(--ko)">Désaccord sur le gagnant entre ${names(ids)}. David arbitre.</div>`;
    if (d.status === 'done') return `<div class="card" style="border-color:var(--ok)">🏆 <b>${esc(P(d.winner).p)}</b> a gagné le défi (${names(ids)}) et rafle ${+d.pot} points.</div>`;
    return `<div class="card mut">Défi ${d.status === 'refused' ? 'refusé' : 'annulé'} (${names(ids)}).</div>`;
  }).join('');
  h += `<h3 style="margin-top:14px">Lancer un défi</h3><p class="mut">Touche 1 à 3 adversaires. Ils devront accepter.</p><div class="faces">${st.players.filter(p => p.id !== me).map(p => face(p.id, DF.sel.has(p.id) ? 'on' : '', 'dfsel')).join('')}</div><p></p>
    <button class="btn" data-act="dfsend" ${DF.sel.size >= 1 && DF.sel.size <= 3 ? '' : 'disabled'}>⚔️ Lancer le défi (mise 10 points)</button></div>`;
  $('#view').innerHTML = h;
}

// ----------------------------------------------------------------- galerie
const GA = { items: [], more: true, loaded: false };
async function viewGalerie(append) {
  if (!GA.loaded || append) {
    try { const r = await call('gallery', { p_offset: append ? GA.items.length : 0 }, 30000); GA.items = append ? GA.items.concat(r) : r; GA.more = r.length === 12; GA.loaded = true; }
    catch (e) { toast(e.message); }
    if (S.tab !== 'galerie' || !$('#view')) return;
  }
  $('#view').innerHTML = `<div class="pad"><h2>Galerie</h2>${GA.items.length ? '' : '<p class="mut">Aucune photo validée pour l\'instant. À vous de jouer.</p>'}
    <div class="grid">${GA.items.filter(p => okImg(p.thumb)).map(p => `<figure data-act="full" data-id="${esc(p.id)}"><img src="${p.thumb}" alt="" loading="lazy"><figcaption>${names(p.members.map(m => m.id))}</figcaption></figure>`).join('')}</div>
    <p></p>${GA.more ? '<button class="btn sec" data-act="gamore">Plus de photos</button>' : ''}<p></p><button class="btn sec sm" data-act="garefresh">Actualiser</button></div>`;
}

// ----------------------------------------------------------------- admin
let AD = null;
async function viewAdmin() {
  $('#view').innerHTML = `<div class="pad"><h2>Admin</h2><p class="mut">Chargement…</p></div>`;
  try { AD = await call('admin_state'); } catch (e) { if ($('#view')) $('#view').innerHTML = `<div class="pad">${esc(e.message)}</div>`; return; }
  if (S.tab !== 'admin' || !$('#view')) return;
  const a = AD, nm = id => esc((a.players.find(p => p.id === id) || {}).p || '?');
  const split = k => Q[k].o.map((o, i) => `${esc(o)} : ${a.players.filter(p => p.answers[k] === i).length}`).join(' · ');
  const arg = o => esc(JSON.stringify(o));
  let auto = 'désactivé'; if (a.freeze_at) { const d = new Date(a.freeze_at); if (!isNaN(d)) auto = d.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  $('#view').innerHTML = `<div class="pad"><h2>Admin</h2>
    <div class="card"><b>Scores ${a.frozen ? 'figés' : 'ouverts'}</b> · figeage automatique : ${esc(auto)}<p></p>
      <button class="btn sm" data-act="adm" data-a="freeze" data-arg="${arg({ on: !a.frozen })}">${a.frozen ? 'Rouvrir le jeu' : 'Figer les scores maintenant'}</button>
      <button class="btn sm sec" data-act="admphotos">Télécharger toutes les photos</button><p></p>
      <span class="mut">Base : ${+a.db_mb} Mo utilisés sur 500.</span> <button class="btn sm ko" data-act="admreset">Remise à zéro</button></div>
    <div class="card"><h3>Pas encore inscrits (${a.missing.length})</h3><p>${a.missing.map(esc).join(', ') || 'Tout le monde est là.'}</p>
      <div class="row"><input type="text" id="addname" maxlength="30" placeholder="Ajouter un invité (prénom)"><button class="btn sm" style="flex:0 0 auto" data-act="admadd">Ajouter</button></div></div>
    <div class="card"><h3>Défis à arbitrer (${a.disputes.length})</h3>${a.disputes.map(d => `<div class="log">${d.status === 'dispute' ? 'Désaccord' : 'Sans résultat depuis 3h'} : ${d.members.map(m => `${nm(m.id)} vote ${m.v ? nm(m.v) : 'rien'}`).join(' ; ')}<br>
      ${d.members.map(m => `<button class="btn sm" data-act="adm" data-a="resolve" data-arg="${arg({ duel: d.id, winner: m.id })}">${nm(m.id)} gagne</button>`).join(' ')} <button class="btn sm sec" data-act="adm" data-a="resolve" data-arg="${arg({ duel: d.id, winner: '' })}">Rembourser</button></div>`).join('') || '<p class="mut">Rien.</p>'}</div>
    <div class="card"><h3>Journal des tricheurs (${a.cheats.length})</h3>${a.cheats.map(c => `<div class="log"><b>${esc(c.p || (c.suspects && c.suspects.length ? 'anonyme, même réseau que ' + c.suspects.join(', ') : 'anonyme'))}</b> · ${esc(c.what)} · ${esc(new Date(c.at).toLocaleString('fr-FR'))}<br><span class="mut">${esc(JSON.stringify(c.detail))} · ${esc(c.ip || '')} · ${esc((c.ua || '').slice(0, 90))}</span></div>`).join('') || '<p class="mut">Personne n\'a mordu.</p>'}</div>
    <div class="card"><h3>Paires qui se défient souvent</h3>${a.pairs.map(x => `<div class="log">${nm(x.a)} et ${nm(x.b)} : ${+x.n} défis</div>`).join('') || '<p class="mut">Rien de suspect.</p>'}</div>
    <div class="card"><h3>Répartition des réponses</h3><p class="mut">${split('q1')}</p><p class="mut">${split('q3')}</p></div>
    <div class="card"><h3>Questions bonus du quiz</h3>${a.seeds.map(s => `<div class="log">${esc(s.q)} → <b>${esc(s.a)}</b> <button class="btn sm ${s.on ? '' : 'sec'}" data-act="adm" data-a="seed" data-arg="${arg({ id: s.id, on: !s.on })}">${s.on ? 'Active' : 'Inactive'}</button></div>`).join('')}</div>
    <div class="card"><h3>Joueurs (${a.players.length})</h3>${a.players.map(p => `<div class="log"><b>${esc(p.p)}</b> ${HOUSES[p.h].e} · ${+p.s} pts${p.fails ? ` · ${+p.fails} codes faux` : ''}<br>
      ${['q5', 'q6'].map(k => `${esc(Q[k].t)} « ${esc(p.answers[k])} » <button class="btn sm sec" data-act="adm" data-a="${p.hidden.includes(k) ? 'unhide' : 'hide'}" data-arg="${arg({ player: p.id, qkey: k })}">${p.hidden.includes(k) ? 'Masquée, réafficher' : 'Masquer du quiz'}</button>`).join('<br>')}<br>
      <button class="btn sm sec" data-act="admpin" data-id="${esc(p.id)}">Nouveau code</button> <button class="btn sm sec" data-act="adm" data-a="make_admin" data-arg="${arg({ player: p.id })}">Rendre admin</button> <button class="btn sm sec" data-act="admdel" data-id="${esc(p.id)}" data-p="${esc(p.p)}">Supprimer</button></div>`).join('')}</div></div>`;
}

// ----------------------------------------------------------------- actions
let loginBusy = false;
const ACT = {
  reload: () => location.reload(),
  home: () => welcome(),
  back: () => { R.change = false; backToGame(); },
  logout: () => { if (confirm('Te déconnecter ? Il te faudra ton code pour revenir.')) logout(); },
  who: d => {
    const t = PT.get(d.p); if (!t) return;
    stopHall();
    if (t.pris) loginView(d.p); else { R.prenom = d.p; R.pin = ''; R.selfie = ''; R.selfieS = ''; R.answers = {}; R.change = false; crop.img = null; pinView(); }
  },
  login: async d => {
    if (loginBusy || !$('#pin')) return; loginBusy = true;
    try { const r = await rpc('login', { p_prenom: d.p, p_pin: $('#pin').value }); await enter(r.token); }
    catch (e) { toast(e.message); const i = $('#pin'); if (i) { i.value = ''; i.focus(); } }
    loginBusy = false;
  },
  pinok: () => { const v = $('#pin').value; if (!/^\d{4}$/.test(v)) return toast('Il faut 4 chiffres'); R.pin = v; selfieView(); },
  selfok: async (d, el) => {
    const src = $('#cropc'); if (!src) return;
    const mk = (n, q) => { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(src, 0, 0, n, n); return c.toDataURL('image/jpeg', q); };
    R.selfie = mk(256, 0.72); R.selfieS = mk(112, 0.7);
    if (!R.change) return questionsView();
    el.disabled = true;
    try { await call('set_selfie', { p_selfie: R.selfie, p_selfie_s: R.selfieS }); R.change = false; toast('Selfie mis à jour'); await backToGame(); }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  chgselfie: () => { R.change = true; crop.img = null; if (cour) cour.setActive(false); selfieView(); },
  ans: d => { R.answers[d.k] = +d.i; const y = window.scrollY; questionsView(); window.scrollTo(0, y); },
  register: async (d, el) => {
    const a = R.answers; if (a.q1 == null || a.q3 == null || !(a.q5 || '').trim() || !(a.q6 || '').trim()) return toast('Réponds aux 4 questions');
    el.disabled = true;
    try {
      const r = await rpc('register', { p_prenom: R.prenom, p_pin: R.pin, p_answers: a, p_selfie: R.selfie }, 30000);
      S.smallSent = true; await enter(r.token); reveal(r.house, r.depart);
      call('set_selfie', { p_selfie: null, p_selfie_s: R.selfieS }).catch(() => {});
    } catch (e) {
      // la première tentative est peut-être passée sans que la réponse arrive : on tente la connexion avec le code choisi
      if (/déjà inscrit/.test(e.message)) { try { const r = await rpc('login', { p_prenom: R.prenom, p_pin: R.pin }); await enter(r.token); return; } catch (e2) {} }
      toast(e.message); el.disabled = false;
    }
  },
  tab: d => go(d.t),
  card: d => playerCard(d.id),
  photoyes: d => act('respond_photo', { p_photo: d.id, p_ok: true }, r => r.status === 'valid' ? `Photo validée ! +${+r.gained} points` : 'Confirmé, on attend les autres'),
  photono: d => act('respond_photo', { p_photo: d.id, p_ok: false }, 'Photo annulée'),
  phsel: d => { PH.sel.has(d.id) ? PH.sel.delete(d.id) : (PH.sel.size < 3 && PH.sel.add(d.id)); viewPhoto(); },
  phcancel: () => { PH.full = PH.thumb = null; PH.sel.clear(); viewPhoto(); },
  phsend: async () => {
    if (PH.busy) return; PH.busy = true; viewPhoto();
    const r = await act('create_photo', { p_members: [...PH.sel], p_thumb: PH.thumb, p_full: PH.full }, 'Envoyé ! Les autres doivent confirmer sur leur téléphone.', 60000);
    PH.busy = false; if (r) { PH.full = PH.thumb = null; PH.sel.clear(); GA.loaded = false; } if (S.tab === 'photo' && $('#view')) viewPhoto();
  },
  qzans: async d => { if (!QZ.q || QZ.res) return; try { const r = await call('quiz_answer', { p_qid: QZ.q.qid, p_choice: d.id }); QZ.res = { ...r, choice: d.id }; await refresh(true).catch(() => {}); } catch (e) { toast(e.message); QZ.q = null; } if (S.tab === 'quiz') viewQuiz(); },
  qznext: () => { QZ.q = null; QZ.res = null; viewQuiz(); },
  dfsel: d => { DF.sel.has(d.id) ? DF.sel.delete(d.id) : (DF.sel.size < 3 && DF.sel.add(d.id)); viewDefi(); },
  dfsend: async () => { const r = await act('create_duel', { p_members: [...DF.sel] }, 'Défi lancé ! Ils doivent accepter sur leur téléphone.'); if (r) DF.sel.clear(); if (S.tab === 'defi' && $('#view')) viewDefi(); },
  duelyes: d => act('respond_duel', { p_duel: d.id, p_ok: true }, r => r.msg || (r.status === 'playing' ? 'C\'est parti ! 10 points misés.' : 'Accepté, on attend les autres')),
  duelno: d => act('respond_duel', { p_duel: d.id, p_ok: false }, 'Défi annulé'),
  vote: d => act('vote_duel', { p_duel: d.duel, p_winner: d.id }, r => r.status === 'done' ? `${P(r.winner).p} rafle le pot !` : r.status === 'dispute' ? 'Désaccord : David va arbitrer' : 'Vote enregistré'),
  full: async d => { try { const r = await call('photo_full', { p_photo: d.id }, 45000); const s = okImg(r && r.img); if (s) modal(`<img class="full" src="${s}" alt="">`); } catch (e) { toast(e.message); } },
  gamore: () => viewGalerie(true),
  garefresh: () => { GA.loaded = false; viewGalerie(); },
  adm: async d => { try { await call('admin_action', { p_action: d.a, p_arg: JSON.parse(d.arg || '{}') }); toast('Fait'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  admadd: () => { const v = ($('#addname').value || '').trim(); if (v) ACT.adm({ a: 'roster_add', arg: JSON.stringify({ prenom: v }) }); },
  admreset: () => { if (prompt('Remettre TOUS les scores à zéro et supprimer photos, défis et quiz ? C\'est irréversible. Tape RESET pour confirmer :') === 'RESET') ACT.adm({ a: 'reset_scores' }); },
  admpin: d => { const pin = prompt('Nouveau code à 4 chiffres pour ce joueur :'); if (pin) ACT.adm({ a: 'reset_pin', arg: JSON.stringify({ player: d.id, pin }) }); },
  admdel: d => { if (confirm(`Supprimer ${d.p} et tous ses points ?`)) ACT.adm({ a: 'delete_player', arg: JSON.stringify({ player: d.id }) }); },
  admphotos: async () => {
    let off = 0, n = 0;
    try {
      for (;;) {
        const page = await call('gallery', { p_offset: off }, 30000); if (!page.length) break;
        for (const p of page) { const r = await call('photo_full', { p_photo: p.id }, 45000); const s = okImg(r && r.img); if (!s) continue; const a = document.createElement('a'); a.href = s; a.download = `evp-${String(++n).padStart(3, '0')}.jpg`; a.click(); await new Promise(z => setTimeout(z, 350)); }
        off += page.length; if (page.length < 12) break;
      }
      toast(n + ' photos téléchargées');
    } catch (e) { toast(e.message); }
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (f) f(el.dataset, el);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'pin') { const b = app.querySelector('[data-act="login"],[data-act="pinok"]'); if (b) b.click(); } });

// ----------------------------------------------------------------- cycle
let seq = 0, applied = 0;
async function refresh(force) {
  if (!S.token) return;
  const my = ++seq, st = await call('state');
  if (my < applied || !S.token) return;   // une réponse plus récente est déjà affichée
  applied = my;
  const sig = JSON.stringify(st), same = sig === S.sig && !S.offline;
  S.st = st; S.sig = sig; S.offline = false;
  let fresh = false;
  if (st.players.some(p => S.known[p.id] !== p.v)) {
    try {
      const l = await call('selfies', { p_known: S.known }, 45000);
      for (const x of l) { S.known[x.id] = x.v; if (okImg(x.img)) { S.selfies[x.id] = x.img; fresh = true; } }
      if (fresh) saveCache();
    } catch (e) {}
  }
  if (st.me.need_s && !S.smallSent && S.selfies[st.me.id]) {   // comptes créés avant l'ajout de la petite version du selfie
    S.smallSent = true;
    loadImg(S.selfies[st.me.id]).then(i => call('set_selfie', { p_selfie: null, p_selfie_s: shrink(i, 112, 0.7) })).catch(() => {});
  }
  if (!$('#top') || (same && !fresh && !force)) return;
  paintChrome();
  if (cour) cour.update(st.players, S.selfies, st.me.id);
  if (S.tab === 'cour') paintCourList(); else if (S.tab === 'defi') viewDefi(); else if (S.tab === 'photo' && !PH.busy) viewPhoto();
}
async function enter(token) {
  S.token = token; store.set('evp_token', token); stopHall();
  S.st = await call('state'); S.sig = '';
  shell(); await refresh(true); render(); debugPanel();
}
function poll() {
  if (!S.token || !S.st || document.hidden) return;
  refresh().catch(() => { if (!S.offline) { S.offline = true; if ($('#top') && S.st) paintChrome(); } });
}
setInterval(poll, 12000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (cour) cour.setActive(false); return; }
  if (S.token && S.st) { poll(); if (S.tab === 'cour' && $('#courSlot')) mountCour(); }
});

// Console de debug (voir en-tête du fichier)
function debugPanel() {
  if (!new URLSearchParams(location.search).has('debug') || $('#dbg')) return;
  rpc('debug_ping', { p_token: S.token }).catch(() => {});
  const d = document.createElement('div'); d.id = 'dbg'; d.className = 'card'; d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:84px;z-index:15;border-color:#ef6b6b';
  d.innerHTML = `<b>Console admin (dev)</b><div class="row" style="margin-top:8px"><input type="tel" id="dbgpin" placeholder="PIN admin" maxlength="4"><button class="btn sm" id="dbgok">Ouvrir</button></div><div id="dbgin"></div>`;
  document.body.appendChild(d);
  $('#dbgok').addEventListener('click', async () => {
    const r = await rpc('admin_login', { p_pin: $('#dbgpin').value, p_token: S.token }).catch(() => ({}));
    if (!r.ok) return toast(r.err || 'Refusé');
    $('#dbgin').innerHTML = `<div class="row" style="margin-top:8px"><input type="text" id="dbgwho" placeholder="Prénom"><input type="tel" id="dbgpts" placeholder="Points"><button class="btn sm" id="dbgadd">Ajouter</button></div>`;
    $('#dbgadd').addEventListener('click', async () => {
      const x = await rpc('admin_add_points', { p_prenom: $('#dbgwho').value, p_points: parseInt($('#dbgpts').value, 10) || 0, p_token: S.token }).catch(() => ({}));
      toast(x.ok ? `Score de ${x.prenom} : ${x.score} (visible dans une minute)` : 'Erreur');
    });
  });
}

loadCache();
if (S.token) enter(S.token).catch(e => { if (S.token) app.innerHTML = `<div class="pad"><h1>EVP</h1><div class="card">${esc(e.message)}<br><br><button class="btn" data-act="reload">Réessayer</button></div></div>`; });
else welcome();
