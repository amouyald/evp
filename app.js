import { createCour } from './cour3d.js?v=2';

// ---------------------------------------------------------------------------
// DEV (David) : à retirer avant vendredi !!
//  - console admin : ajouter ?debug=1 à l'URL, PIN admin provisoire 1937
//  - corriger un score à la main : rpc('admin_add_points', { p_prenom: 'David', p_points: 50 })
//  - table de secours si les RPC plantent : POST /rest/v1/bonus_points { prenom, points }
// ---------------------------------------------------------------------------
const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
const KEY = 'sb_publishable_XSWkGRPhxqtXuanimcNf5Q_peLNeNFc';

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

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

const S = { token: store.get('evp_token'), st: null, selfies: {}, known: {}, tab: 'cour' };
let authMode = 0;
async function rpc(fn, args = {}) {
  const h = { apikey: KEY, 'Content-Type': 'application/json' };
  if (authMode === 0) h.Authorization = 'Bearer ' + KEY;
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(args) });
  if (r.status === 401 && authMode === 0) { authMode = 1; return rpc(fn, args); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && j.message) || 'Erreur réseau ' + r.status);
  if (j && j.err) { if (j.err === 'auth') { logout(); throw new Error('Session expirée'); } throw new Error(j.err); }
  return j;
}
const call = (fn, args = {}) => rpc(fn, { p_token: S.token, ...args });
async function act(fn, args, okMsg) {
  try { const r = await call(fn, args); if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); await refresh(); return r; }
  catch (e) { toast(e.message); return null; }
}
function logout() { S.token = null; store.set('evp_token', null); S.st = null; cour && cour.setActive(false); welcome(); }

// ----------------------------------------------------------------- images
function loadImg(file) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Image illisible')); i.src = URL.createObjectURL(file); });
}
function shrink(img, max, q) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
}

// ----------------------------------------------------------------- accueil
async function welcome() {
  app.innerHTML = `<div class="pad"><h1>EVP 🏰</h1><p>Enterrement de vie professionnelle, château de Tharoiseau, 11 au 13 décembre.</p><p class="mut">Chargement de la liste…</p></div>`;
  let list = [];
  try { list = await rpc('roster_list'); } catch (e) { app.innerHTML = `<div class="pad"><h1>EVP 🏰</h1><div class="card">Impossible de joindre le château : ${esc(e.message)}<br><br><button class="btn" data-act="reload">Réessayer</button></div></div>`; return; }
  app.innerHTML = `<div class="pad"><h1>EVP 🏰</h1><p>Enterrement de vie professionnelle, château de Tharoiseau.<br>Des photos, des défis, quatre maisons, un seul classement.</p>
    <h3>Qui es-tu ?</h3><div class="names">${list.map(x => `<button class="${x.pris ? 'pris' : ''}" data-act="who" data-p="${esc(x.p)}" data-pris="${x.pris ? 1 : ''}">${esc(x.p)}${x.pris ? ' ✓' : ''}</button>`).join('')}</div>
    <p class="mut" style="margin-top:14px">✓ = déjà inscrit, touche ton prénom pour te reconnecter avec ton code.</p></div>`;
}
const R = { prenom: '', pin: '', selfie: '', answers: {} };
function loginView(p) {
  app.innerHTML = `<div class="pad"><h2>Re-bonjour ${esc(p)}</h2><p>Ton code à 4 chiffres :</p><input class="pin" id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off">
    <p></p><button class="btn" data-act="login" data-p="${esc(p)}">Entrer</button><p></p><button class="btn sec" data-act="home">Retour</button></div>`;
  $('#pin').focus();
}
function pinView() {
  app.innerHTML = `<div class="pad"><h2>Bienvenue ${esc(R.prenom)} !</h2><p>Choisis un code à 4 chiffres. Il te servira à te reconnecter si tu changes de téléphone.</p>
    <input class="pin" id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off"><p></p><button class="btn" data-act="pinok">Continuer</button><p></p><button class="btn sec" data-act="home">Retour</button></div>`;
  $('#pin').focus();
}
const crop = { img: null, z: 1, x: 0, y: 0 };
function selfieView() {
  app.innerHTML = `<div class="pad"><h2>Ton selfie</h2><p>Il sera collé sur la tête de ton pantin dans la cour du château. Cadre bien ton visage dans le rond.</p>
    <div id="cropzone"></div>
    <label class="btn ${crop.img ? 'sec' : ''}">${crop.img ? 'Reprendre la photo' : '📸 Prendre mon selfie'}<input id="selfin" type="file" accept="image/*" capture="user" hidden></label>
    <p></p><button class="btn" data-act="selfok" ${crop.img ? '' : 'disabled'}>C'est bon</button></div>`;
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
  cv.addEventListener('pointerup', () => { last = null; });
}
function drawCrop(cv) {
  const s = cv.width, i = crop.img, k = Math.max(s / i.naturalWidth, s / i.naturalHeight) * crop.z, w = i.naturalWidth * k, h = i.naturalHeight * k;
  const f = s / 560;
  crop.x = Math.max(-(w / f - 560) / 2, Math.min((w / f - 560) / 2, crop.x)); crop.y = Math.max(-(h / f - 560) / 2, Math.min((h / f - 560) / 2, crop.y));
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, s, s);
  c.drawImage(i, (s - w) / 2 + crop.x * f, (s - h) / 2 + crop.y * f, w, h);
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
      <p class="mut">Tu démarres avec ${depart} point${depart > 1 ? 's' : ''} (la médiane des joueurs déjà là).</p><button class="btn" style="max-width:320px">Entrer dans la cour</button>`;
    el.querySelector('button').addEventListener('click', () => { el.remove(); });
  };
  tick();
}

// ----------------------------------------------------------------- coque
let cour = null, courCanvas = null, courTried = false;
const P = id => S.st.players.find(p => p.id === id) || { id, p: '?', h: 0, s: 0 };
const img = id => S.selfies[id] ? `<img src="${S.selfies[id]}" alt="">` : `<span class="ph"></span>`;
const face = (id, cls = '', act = '') => { const p = P(id); return `<button class="face ${cls}" style="--hc:${HOUSES[p.h].c}" ${act ? `data-act="${act}"` : ''} data-id="${id}">${img(id)}${esc(p.p)}</button>`; };
const names = ids => ids.map(id => esc(P(id).p)).join(', ');

function shell() {
  app.innerHTML = `<header class="top" id="top"></header><main><div class="pad" id="alerts" style="padding-bottom:0"></div><div id="view"></div></main>
    <nav class="tabs" id="tabs"></nav>`;
}
function paintChrome() {
  const st = S.st, me = P(st.me.id), rank = st.players.findIndex(p => p.id === me.id) + 1, h = HOUSES[me.h];
  $('#top').style.setProperty('--hc', h.c);
  $('#top').innerHTML = `${img(me.id)}<div><b>${esc(me.p)}</b><br><span class="chip" style="--hc:${h.c}">${h.e} ${esc(h.n)}</span></div>
    <div class="sc">${me.s}<small>${rank}ᵉ sur ${st.players.length}${st.frozen ? ' · figé' : ''}</small></div>`;
  const nPh = st.photos.filter(p => p.members.some(m => m.id === me.id && m.c === null)).length;
  const nDu = st.duels.filter(d => (d.status === 'invite' && d.members.some(m => m.id === me.id && m.a === null)) || (d.status === 'playing' && d.members.some(m => m.id === me.id && !m.v))).length;
  const tabs = [['cour', '🏰', 'Cour', 0], ['photo', '📸', 'Photo', nPh], ['quiz', '❓', 'Quiz', 0], ['defi', '⚔️', 'Défi', nDu], ['galerie', '🖼️', 'Galerie', 0]];
  if (st.me.admin) tabs.push(['admin', '🛠️', 'Admin', 0]);
  $('#tabs').innerHTML = tabs.map(t => `<button class="${S.tab === t[0] ? 'on' : ''}" data-act="tab" data-t="${t[0]}"><b>${t[1]}</b>${t[2]}${t[3] ? `<span class="dot">${t[3]}</span>` : ''}</button>`).join('');
  paintAlerts();
}
function paintAlerts() {
  const st = S.st, me = st.me.id; let h = '';
  const nPh = st.photos.filter(p => p.members.some(m => m.id === me && m.c === null)).length;
  const nDu = st.duels.filter(d => (d.status === 'invite' && d.members.some(m => m.id === me && m.a === null)) || (d.status === 'playing' && d.members.some(m => m.id === me && !m.v))).length;
  if (S.tab !== 'photo' && nPh) h += `<button class="btn sm" style="width:100%;margin-bottom:8px" data-act="tab" data-t="photo">📸 ${nPh} photo${nPh > 1 ? 's' : ''} à confirmer</button>`;
  if (S.tab !== 'defi' && nDu) h += `<button class="btn sm" style="width:100%;margin-bottom:8px" data-act="tab" data-t="defi">⚔️ ${nDu} défi${nDu > 1 ? 's' : ''} t'attend${nDu > 1 ? 'ent' : ''}</button>`;
  for (const p of (S.tab === 'photo' ? st.photos : [])) {
    const mine = p.members.find(m => m.id === me);
    if (mine && mine.c === null) h += `<div class="card alert"><b>${esc(P(p.creator).p)}</b> t'a tagué sur une photo avec ${names(p.members.filter(m => m.id !== me && m.id !== p.creator).map(m => m.id)) || 'vous deux'}.
      ${p.thumb ? `<img class="shot" src="${p.thumb}" alt="">` : ''}<div class="row"><button class="btn sm" data-act="photoyes" data-id="${p.id}">Oui, j'y suis</button><button class="btn sm sec" data-act="photono" data-id="${p.id}">Non</button></div></div>`;
  }
  for (const d of (S.tab === 'defi' ? st.duels : [])) {
    const mine = d.members.find(m => m.id === me), others = d.members.filter(m => m.id !== me).map(m => m.id);
    if (d.status === 'invite' && mine.a === null) h += `<div class="card alert">⚔️ <b>${esc(P(d.creator).p)}</b> te lance un défi${others.length > 1 ? ` (avec ${names(others.filter(i => i !== d.creator))})` : ''}. Mise : 10 points chacun, le gagnant rafle ${15 * d.members.length}.
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="duelyes" data-id="${d.id}">J'accepte</button><button class="btn sm sec" data-act="duelno" data-id="${d.id}">Je refuse</button></div></div>`;
    if (d.status === 'playing' && !mine.v) h += `<div class="card alert">⚔️ Défi en cours avec ${names(others)}. Quand c'est joué : <b>qui a gagné ?</b>
      <div class="faces" style="margin-top:8px">${d.members.map(m => face(m.id, '', 'vote').replace('data-id=', `data-duel="${d.id}" data-id=`)).join('')}</div></div>`;
  }
  $('#alerts').innerHTML = h;
}
function go(tab) { S.tab = tab; paintChrome(); render(); }
function render() {
  cour && cour.setActive(S.tab === 'cour' && !document.hidden);
  ({ cour: viewCour, photo: viewPhoto, quiz: viewQuiz, defi: viewDefi, galerie: viewGalerie, admin: viewAdmin }[S.tab] || viewCour)();
}

// ----------------------------------------------------------------- cour
function viewCour() {
  $('#view').innerHTML = `<div id="courSlot"></div><div class="pad" id="courList"></div>`;
  if (!courTried) {
    courTried = true; courCanvas = document.createElement('canvas'); courCanvas.id = 'cour';
    $('#courSlot').appendChild(courCanvas);
    cour = createCour(courCanvas, HOUSES, id => playerCard(id));
    if (!cour) { courCanvas.remove(); courCanvas = null; }
  } else if (courCanvas) $('#courSlot').appendChild(courCanvas);
  if (cour) { cour.update(S.st.players, S.selfies, S.st.me.id); cour.setActive(!document.hidden); }
  paintCourList();
}
function paintCourList() {
  const el = $('#courList'); if (!el) return; const st = S.st;
  const hs = HOUSES.map((h, i) => { const l = st.players.filter(p => p.h === i); return { ...h, i, n: l.length, avg: l.length ? Math.round(l.reduce((a, p) => a + p.s, 0) / l.length) : 0 }; });
  el.innerHTML = `<p class="mut">Glisse pour tourner autour de la cour, touche un pantin pour voir qui c'est. Plus le socle est haut, plus le score est élevé.</p>
    <div class="houses">${hs.map(h => `<div class="house" style="--hc:${h.c}">${h.e}<b>${h.avg}</b><span>${esc(h.n ? h.n + ' joueur' + (h.n > 1 ? 's' : '') : 'vide')}<br>${esc(HOUSES[h.i].n)}</span></div>`).join('')}</div>
    <p class="mut">Score d'une maison = moyenne des points de ses membres.</p>
    ${st.players.map((p, i) => `<div class="rank ${p.id === st.me.id ? 'me' : ''}" style="--hc:${HOUSES[p.h].c}" data-act="card" data-id="${p.id}"><i>${i + 1}</i>${img(p.id)}<span>${esc(p.p)} ${HOUSES[p.h].e}</span><b>${p.s}</b></div>`).join('')}
    <p></p><button class="btn sec sm" data-act="logout">Me déconnecter</button>`;
}
function playerCard(id) {
  const p = P(id), h = HOUSES[p.h], rank = S.st.players.findIndex(x => x.id === id) + 1;
  modal(`<div class="face big" style="--hc:${h.c}">${img(id)}</div><h2>${esc(p.p)}</h2><span class="chip" style="--hc:${h.c}">${h.e} ${esc(h.n)}</span><p>${p.s} points · ${rank}ᵉ</p>`);
}
function modal(html) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = html + `<button class="btn sec" style="max-width:240px">Fermer</button>`;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('button.btn.sec')) m.remove(); });
  document.body.appendChild(m); return m;
}

// ----------------------------------------------------------------- photo
const PH = { thumb: null, full: null, sel: new Set(), busy: false };
function viewPhoto() {
  const st = S.st, me = st.me.id, mine = st.photos.filter(p => p.creator === me);
  let h = `<div class="pad"><h2>Photo de groupe</h2><p class="mut">À 3 ou 4 sur la photo. Chacun gagne 5 points par personne avec qui il n'avait jamais posé, plus un bonus si les maisons sont mélangées (2 maisons +2, 3 maisons +5, 4 maisons +10). Tu as posé avec ${st.me.heads} personne${st.me.heads > 1 ? 's' : ''} sur ${st.players.length - 1}.</p>`;
  if (!PH.full) h += `<label class="btn">📸 Prendre la photo<input id="phin" type="file" accept="image/*" capture="environment" hidden></label>`;
  else h += `<div class="card"><img src="${PH.thumb}" alt="" style="width:100%;border-radius:10px"><h3 style="margin-top:10px">Qui est sur la photo avec toi ? (2 ou 3 personnes)</h3>
      <div class="faces">${st.players.filter(p => p.id !== me).map(p => face(p.id, PH.sel.has(p.id) ? 'on' : '', 'phsel')).join('')}</div><p></p>
      <button class="btn" data-act="phsend" ${PH.sel.size >= 2 && PH.sel.size <= 3 && !PH.busy ? '' : 'disabled'}>${PH.busy ? 'Envoi…' : 'Envoyer : ils devront confirmer'}</button><p></p><button class="btn sec" data-act="phcancel">Annuler</button></div>`;
  if (mine.length) h += `<h3 style="margin-top:18px">En attente de confirmation</h3>` + mine.map(p => `<div class="card">En attente de : <b>${names(p.members.filter(m => m.c !== true).map(m => m.id))}</b><p></p><button class="btn sm sec" data-act="photono" data-id="${p.id}">Annuler cette photo</button></div>`).join('');
  $('#view').innerHTML = h + `</div>`;
  const inp = $('#phin');
  if (inp) inp.addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const i = await loadImg(f); PH.full = shrink(i, 1280, 0.78); PH.thumb = shrink(i, 420, 0.7); PH.sel.clear(); viewPhoto(); } catch (er) { toast(er.message); }
  });
}

// ----------------------------------------------------------------- quiz
const QZ = { q: null, res: null, loading: false };
async function viewQuiz() {
  const v = $('#view');
  if (!QZ.q && !QZ.loading) {
    QZ.loading = true; v.innerHTML = `<div class="pad"><h2>Quiz</h2><p class="mut">Je cherche une question…</p></div>`;
    try { QZ.q = await call('quiz_next'); QZ.res = null; } catch (e) { QZ.q = { done: true, why: e.message }; }
    QZ.loading = false; if (S.tab !== 'quiz') return;
  }
  const q = QZ.q; if (!q) return;
  let h = `<div class="pad"><h2>Quiz : qui a répondu ça ?</h2><p class="mut">+5 si tu trouves, −2 si tu te trompes, +8 si la bonne réponse est un joueur du dernier tiers du classement. 20 questions par jour, il t'en reste ${S.st.me.quiz_left}.</p>`;
  if (q.done) h += `<div class="card">${esc(q.why)}</div><button class="btn sec" data-act="qznext">Réessayer</button>`;
  else {
    const text = q.text ? esc(q.text) : `${esc(Q[q.qkey].t)}<br><br><b style="font-size:1.25rem;color:var(--gold)">« ${esc(Q[q.qkey].o ? Q[q.qkey].o[q.answer] : q.answer)} »</b>`;
    h += `<div class="card"><p>${text}</p><div class="faces" style="grid-template-columns:repeat(2,1fr)">${q.options.map(id => face(id, 'big ' + (QZ.res ? (id === QZ.res.subject ? 'good' : (id === QZ.res.choice ? 'bad' : '')) : ''), QZ.res ? '' : 'qzans')).join('')}</div></div>`;
    if (QZ.res) h += `<div class="card" style="border-color:${QZ.res.correct ? 'var(--ok)' : 'var(--ko)'}">${QZ.res.correct ? `Bien vu ! +${QZ.res.pts} points` : `Raté, c'était ${esc(P(QZ.res.subject).p)}. ${QZ.res.pts} point${QZ.res.pts < -1 ? 's' : ''}`}</div><button class="btn" data-act="qznext">Question suivante</button>`;
  }
  v.innerHTML = h + `</div>`;
}

// ----------------------------------------------------------------- défi
const DF = { sel: new Set() };
function viewDefi() {
  const st = S.st, me = st.me.id; const pot = 15 * (DF.sel.size + 1);
  let h = `<div class="pad"><h2>Défi</h2><p class="mut">Billard, ping-pong, pétanque, fléchettes, Mario Kart, ce que vous voulez, à 2, 3 ou 4. Chacun mise 10 points, le château ajoute 5 par joueur, le gagnant rafle tout. Tout le monde doit accepter, puis désigner le même gagnant. Il te reste ${st.me.duels_left} défi${st.me.duels_left > 1 ? 's' : ''} aujourd'hui.</p>`;
  const live = st.duels.filter(d => d.status !== 'invite' || d.creator === me || d.members.some(m => m.id === me && m.a));
  h += live.map(d => {
    const ids = d.members.map(m => m.id);
    if (d.status === 'invite') return `<div class="card">Défi lancé à ${names(ids.filter(i => i !== me))}. En attente de : <b>${names(d.members.filter(m => !m.a).map(m => m.id))}</b>${d.creator === me ? `<p></p><button class="btn sm sec" data-act="duelno" data-id="${d.id}">Annuler</button>` : ''}</div>`;
    if (d.status === 'playing') { const my = d.members.find(m => m.id === me); return `<div class="card">⚔️ En jeu : ${names(ids)}. ${my.v ? `Tu as désigné <b>${esc(P(my.v).p)}</b>. En attente du vote de : ${names(d.members.filter(m => !m.v).map(m => m.id)) || 'personne'}` : 'Désigne le gagnant ci-dessus.'}</div>`; }
    if (d.status === 'dispute') return `<div class="card" style="border-color:var(--ko)">Désaccord sur le gagnant entre ${names(ids)}. David arbitre.</div>`;
    if (d.status === 'done') return `<div class="card" style="border-color:var(--ok)">🏆 <b>${esc(P(d.winner).p)}</b> a gagné le défi (${names(ids)}) et rafle ${15 * ids.length} points.</div>`;
    return `<div class="card mut">Défi ${d.status === 'refused' ? 'refusé' : 'annulé'} (${names(ids)}).</div>`;
  }).join('');
  h += `<h3 style="margin-top:14px">Lancer un défi</h3><p class="mut">Touche 1 à 3 adversaires.</p><div class="faces">${st.players.filter(p => p.id !== me).map(p => face(p.id, DF.sel.has(p.id) ? 'on' : '', 'dfsel')).join('')}</div><p></p>
    <button class="btn" data-act="dfsend" ${DF.sel.size >= 1 && DF.sel.size <= 3 ? '' : 'disabled'}>⚔️ Lancer le défi (mise 10, pot ${pot})</button></div>`;
  $('#view').innerHTML = h;
}

// ----------------------------------------------------------------- galerie
const GA = { items: [], more: true, loaded: false };
async function viewGalerie(append) {
  if (!GA.loaded || append) {
    try { const r = await call('gallery', { p_offset: append ? GA.items.length : 0 }); GA.items = append ? GA.items.concat(r) : r; GA.more = r.length === 12; GA.loaded = true; }
    catch (e) { toast(e.message); }
    if (S.tab !== 'galerie') return;
  }
  $('#view').innerHTML = `<div class="pad"><h2>Galerie</h2>${GA.items.length ? '' : '<p class="mut">Aucune photo validée pour l\'instant. À vous de jouer.</p>'}
    <div class="grid">${GA.items.map(p => `<figure data-act="full" data-id="${p.id}"><img src="${p.thumb}" alt="" loading="lazy"><figcaption>${names(p.members.map(m => m.id))}</figcaption></figure>`).join('')}</div>
    <p></p>${GA.more ? '<button class="btn sec" data-act="gamore">Plus de photos</button>' : ''}<p></p><button class="btn sec sm" data-act="garefresh">Actualiser</button></div>`;
}

// ----------------------------------------------------------------- admin
let AD = null;
async function viewAdmin() {
  $('#view').innerHTML = `<div class="pad"><h2>Admin</h2><p class="mut">Chargement…</p></div>`;
  try { AD = await call('admin_state'); } catch (e) { $('#view').innerHTML = `<div class="pad">${esc(e.message)}</div>`; return; }
  const a = AD, nm = id => esc((a.players.find(p => p.id === id) || {}).p || '?');
  const split = k => Q[k].o.map((o, i) => `${esc(o)} : ${a.players.filter(p => p.answers[k] === i).length}`).join(' · ');
  $('#view').innerHTML = `<div class="pad"><h2>Admin</h2>
    <div class="card"><b>Scores ${a.frozen ? 'figés' : 'ouverts'}</b><p></p><button class="btn sm" data-act="adm" data-a="freeze" data-arg='{"on":${!a.frozen}}'>${a.frozen ? 'Rouvrir le jeu' : 'Figer les scores'}</button>
      <button class="btn sm sec" data-act="admphotos">Télécharger toutes les photos</button> <button class="btn sm ko" data-act="admreset">Remettre les scores à zéro</button></div>
    <div class="card"><h3>Pas encore inscrits (${a.missing.length})</h3><p>${a.missing.map(esc).join(', ') || 'Tout le monde est là.'}</p></div>
    <div class="card"><h3>Défis à arbitrer (${a.disputes.length})</h3>${a.disputes.map(d => `<div class="log">${d.status === 'dispute' ? 'Désaccord' : 'Sans résultat depuis 3h'} : ${d.members.map(m => `${nm(m.id)} vote ${m.v ? nm(m.v) : 'rien'}`).join(' ; ')}<br>
      ${d.members.map(m => `<button class="btn sm" data-act="adm" data-a="resolve" data-arg='{"duel":"${d.id}","winner":"${m.id}"}'>${nm(m.id)} gagne</button>`).join(' ')} <button class="btn sm sec" data-act="adm" data-a="resolve" data-arg='{"duel":"${d.id}","winner":""}'>Rembourser</button></div>`).join('') || '<p class="mut">Rien.</p>'}</div>
    <div class="card"><h3>Journal des tricheurs (${a.cheats.length})</h3>${a.cheats.map(c => `<div class="log"><b>${esc(c.p || (c.suspects.length ? 'anonyme, même réseau que ' + c.suspects.join(', ') : 'anonyme'))}</b> · ${esc(c.what)} · ${esc(new Date(c.at).toLocaleString('fr-FR'))}<br><span class="mut">${esc(JSON.stringify(c.detail))} · ${esc(c.ip || '')} · ${esc((c.ua || '').slice(0, 90))}</span></div>`).join('') || '<p class="mut">Personne n\'a mordu.</p>'}</div>
    <div class="card"><h3>Paires qui se défient souvent</h3>${a.pairs.map(x => `<div class="log">${nm(x.a)} et ${nm(x.b)} : ${x.n} défis</div>`).join('') || '<p class="mut">Rien de suspect.</p>'}</div>
    <div class="card"><h3>Répartition des réponses</h3><p class="mut">${split('q1')}</p><p class="mut">${split('q3')}</p></div>
    <div class="card"><h3>Questions bonus du quiz</h3>${a.seeds.map(s => `<div class="log">${esc(s.q)} → <b>${esc(s.a)}</b> <button class="btn sm ${s.on ? '' : 'sec'}" data-act="adm" data-a="seed" data-arg='{"id":${s.id},"on":${!s.on}}'>${s.on ? 'Active' : 'Inactive'}</button></div>`).join('')}</div>
    <div class="card"><h3>Joueurs (${a.players.length})</h3>${a.players.map(p => `<div class="log"><b>${esc(p.p)}</b> ${HOUSES[p.h].e} · ${p.s} pts${p.fails ? ` · ${p.fails} codes faux` : ''}<br>
      ${['q5', 'q6'].map(k => `${esc(Q[k].t)} « ${esc(p.answers[k])} » <button class="btn sm sec" data-act="adm" data-a="${p.hidden.includes(k) ? 'unhide' : 'hide'}" data-arg='{"player":"${p.id}","qkey":"${k}"}'>${p.hidden.includes(k) ? 'Masquée, réafficher' : 'Masquer du quiz'}</button>`).join('<br>')}<br>
      <button class="btn sm sec" data-act="admpin" data-id="${p.id}">Nouveau code</button> <button class="btn sm sec" data-act="admdel" data-id="${p.id}" data-p="${esc(p.p)}">Supprimer</button></div>`).join('')}</div></div>`;
}

// ----------------------------------------------------------------- actions
const ACT = {
  reload: () => location.reload(),
  home: () => welcome(),
  logout: () => { if (confirm('Te déconnecter ? Il te faudra ton code pour revenir.')) logout(); },
  who: d => { if (d.pris) loginView(d.p); else { R.prenom = d.p; R.pin = ''; R.selfie = ''; R.answers = {}; crop.img = null; pinView(); } },
  login: async d => { try { const r = await rpc('login', { p_prenom: d.p, p_pin: $('#pin').value }); enter(r.token); } catch (e) { toast(e.message); } },
  pinok: () => { const v = $('#pin').value; if (!/^\d{4}$/.test(v)) return toast('4 chiffres'); R.pin = v; selfieView(); },
  selfok: () => { const c = document.createElement('canvas'); c.width = c.height = 256; const src = $('#cropc'); c.getContext('2d').drawImage(src, 0, 0, 256, 256); R.selfie = c.toDataURL('image/jpeg', 0.72); questionsView(); },
  ans: d => { R.answers[d.k] = +d.i; const y = window.scrollY; questionsView(); window.scrollTo(0, y); },
  register: async (d, el) => {
    const a = R.answers; if (a.q1 == null || a.q3 == null || !(a.q5 || '').trim() || !(a.q6 || '').trim()) return toast('Réponds aux 4 questions');
    el.disabled = true;
    try { const r = await rpc('register', { p_prenom: R.prenom, p_pin: R.pin, p_answers: a, p_selfie: R.selfie }); await enter(r.token); reveal(r.house, r.depart); }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  tab: d => go(d.t),
  card: d => playerCard(d.id),
  photoyes: d => act('respond_photo', { p_photo: d.id, p_ok: true }, r => r.status === 'valid' ? `Photo validée ! +${r.gained} points` : 'Confirmé, on attend les autres'),
  photono: d => act('respond_photo', { p_photo: d.id, p_ok: false }, 'Photo annulée'),
  phsel: d => { PH.sel.has(d.id) ? PH.sel.delete(d.id) : (PH.sel.size < 3 && PH.sel.add(d.id)); viewPhoto(); },
  phcancel: () => { PH.full = PH.thumb = null; PH.sel.clear(); viewPhoto(); },
  phsend: async () => {
    PH.busy = true; viewPhoto();
    const r = await act('create_photo', { p_members: [...PH.sel], p_thumb: PH.thumb, p_full: PH.full }, 'Envoyé ! Les autres doivent confirmer sur leur téléphone.');
    PH.busy = false; if (r) { PH.full = PH.thumb = null; PH.sel.clear(); } viewPhoto();
  },
  qzans: async d => { try { const r = await call('quiz_answer', { p_qid: QZ.q.qid, p_choice: d.id }); QZ.res = { ...r, choice: d.id }; await refresh(); viewQuiz(); } catch (e) { toast(e.message); QZ.q = null; viewQuiz(); } },
  qznext: () => { QZ.q = null; QZ.res = null; viewQuiz(); },
  dfsel: d => { DF.sel.has(d.id) ? DF.sel.delete(d.id) : (DF.sel.size < 3 && DF.sel.add(d.id)); viewDefi(); },
  dfsend: async () => { const r = await act('create_duel', { p_members: [...DF.sel] }, 'Défi lancé ! Ils doivent accepter.'); if (r) DF.sel.clear(); if (S.tab === 'defi') viewDefi(); },
  duelyes: d => act('respond_duel', { p_duel: d.id, p_ok: true }, r => r.msg || (r.status === 'playing' ? 'C\'est parti ! 10 points misés.' : 'Accepté, on attend les autres')),
  duelno: d => act('respond_duel', { p_duel: d.id, p_ok: false }, 'Défi annulé'),
  vote: d => act('vote_duel', { p_duel: d.duel, p_winner: d.id }, r => r.status === 'done' ? `${P(r.winner).p} rafle le pot !` : r.status === 'dispute' ? 'Désaccord : David va arbitrer' : 'Vote enregistré'),
  full: async d => { try { const r = await call('photo_full', { p_photo: d.id }); if (r && r.img) modal(`<img class="full" src="${r.img}" alt="">`); } catch (e) { toast(e.message); } },
  gamore: () => viewGalerie(true),
  garefresh: () => { GA.loaded = false; viewGalerie(); },
  adm: async d => { try { await call('admin_action', { p_action: d.a, p_arg: JSON.parse(d.arg || '{}') }); toast('Fait'); await refresh(); viewAdmin(); } catch (e) { toast(e.message); } },
  admreset: async () => { if (confirm('Remettre TOUS les scores à zéro et supprimer photos, défis et quiz ?') && confirm('Vraiment ? C\'est irréversible.')) ACT.adm({ a: 'reset_scores' }); },
  admpin: d => { const pin = prompt('Nouveau code à 4 chiffres pour ce joueur :'); if (pin) ACT.adm({ a: 'reset_pin', arg: JSON.stringify({ player: d.id, pin }) }); },
  admdel: d => { if (confirm(`Supprimer ${d.p} et tous ses points ?`)) ACT.adm({ a: 'delete_player', arg: JSON.stringify({ player: d.id }) }); },
  admphotos: async () => {
    let off = 0, n = 0;
    for (;;) {
      const page = await call('gallery', { p_offset: off }); if (!page.length) break;
      for (const p of page) { const r = await call('photo_full', { p_photo: p.id }); const a = document.createElement('a'); a.href = r.img; a.download = `evp-${String(++n).padStart(3, '0')}.jpg`; a.click(); await new Promise(z => setTimeout(z, 350)); }
      off += page.length; if (page.length < 12) break;
    }
    toast(n + ' photos téléchargées');
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (f) f(el.dataset, el);
});

// ----------------------------------------------------------------- cycle
async function refresh() {
  if (!S.token) return;
  const st = await call('state'); S.st = st;
  if (st.players.some(p => S.known[p.id] !== p.v)) {
    try { const l = await call('selfies', { p_known: S.known }); for (const x of l) { S.selfies[x.id] = x.img; S.known[x.id] = x.v; } } catch (e) {}
  }
  if (!$('#top')) return;
  paintChrome();
  if (cour) cour.update(st.players, S.selfies, st.me.id);
  if (S.tab === 'cour') paintCourList(); else if (S.tab === 'defi') viewDefi(); else if (S.tab === 'photo' && !PH.busy) viewPhoto();
}
async function enter(token) {
  S.token = token; store.set('evp_token', token);
  await call('state').then(st => { S.st = st; });
  shell(); await refresh(); render(); debugPanel();
}
setInterval(() => { if (S.token && S.st && !document.hidden) refresh().catch(() => {}); }, 12000);
document.addEventListener('visibilitychange', () => { if (cour) cour.setActive(S.tab === 'cour' && !document.hidden); if (!document.hidden && S.token && S.st) refresh().catch(() => {}); });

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

if (S.token) enter(S.token).catch(e => { if (S.token) app.innerHTML = `<div class="pad"><h1>EVP 🏰</h1><div class="card">${esc(e.message)}<br><br><button class="btn" data-act="reload">Réessayer</button></div></div>`; });
else welcome();
