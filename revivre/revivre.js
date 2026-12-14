// Revivre l'EVP : le château se visite après la fête.
// On gratte la même page banale qu'à l'invitation, le majordome ouvre la porte, on monte l'escalier des portraits ;
// en haut, l'affiche de la cérémonie s'anime et l'on entre dedans : c'est le souvenir. Le temps remonte au vendredi,
// et la Tapisserie de Tharoiseau brode le week-end scène par scène, pendant que la cour 3D et le vrai jeu, dans un téléphone, le rejouent.
// Les données viennent du château figé (fonction souvenir, clé dans le lien …/revivre/#s=clé) : rien n'est écrit, rien n'est dans le dépôt.
//
// Le film tient sur une horloge du week-end : elle avance pendant que Gontran raconte (plus vite entre deux moments, plus lentement
// quand il se passe quelque chose), et se fige quand le château attend un geste du visiteur.
// Mise en page : en bas, le parchemin (sa bande cousue porte l'heure, les chapitres et les boutons ; la tapisserie dessous),
// juste au-dessus Gontran, toujours au même endroit, et la scène au-dessus.
import { loadFige, photoOf, thumbsTo, makeRpc } from './fige.js?v=7';
import { makePhone } from './telephone.js?v=7';
import { HOUSES, BUTLER, CRIER } from './maisons.js?v=7';
import { SC, scratchMount, scratchKill, scratchOpen, drawPortrait } from './entree.js?v=7';
import { createTapisserie } from './tapisserie.js?v=7';

const $ = s => document.querySelector(s);
const Z = s => Date.parse(s);
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = x => x * x * (3 - 2 * x), easeIn = x => x * x * x, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PORTRAIT = () => innerWidth <= 700 && innerHeight > innerWidth;
const Q = new URLSearchParams(location.search);
const SPEED = clamp(+Q.get('x') || 1, 1, 20), LENT = clamp(+Q.get('lent') || 1, 1, 10);   // essais : le film en accéléré, le zoom au ralenti
const START = Q.has('scene') ? clamp(Math.round(+Q.get('scene')) || 0, 0, 4) : null;      // …?scene=3 : droit à un chapitre
const KEY = (() => { const m = /[#&]s=([a-f0-9]{8,40})\b/i.exec(location.hash || ''); if (m) { try { sessionStorage.setItem('evp_souvenir', m[1]); } catch (e) { /* rien */ } return m[1].toLowerCase(); } try { return sessionStorage.getItem('evp_souvenir'); } catch (e) { return null; } })();

// ------------------------------------------------------------------ les données, et qui a fait quoi (casting) : aucun prénom d'invité n'est écrit dans ce code
let F = null, C = null;
const T = { fin: Z('2026-12-13T14:00:00Z') };   // l'affiche : dimanche, après la cérémonie
const N = x => esc((F.by.get(x && x.id ? x.id : x) || {}).p || '');
const et = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const membres = p => (p.m || []).map(k => k.p);
const gainsOf = (id, k = 'photo') => F.ledger.filter(l => l.r === id && l.k === k);
const houseOf = h => (HOUSES[h] || {}).n || '';
function casting() {
  const by = (a, k) => [...a].sort((x, y) => x[k] - y[k]);
  const reg = by(F.joueurs.filter(p => p.atMs), 'atMs'), host = reg[0], ins = by(F.joueurs.filter(p => p.inMs), 'inMs'), vil = by(F.plebe.filter(p => p.atMs), 'atMs');
  const ph = by(F.photos.filter(p => p.st === 'valid'), 'T'), p1 = ph[0], p6 = ph.find(p => p !== p1 && (p.m || []).length >= 5) || ph[1];
  const eggs = by(F.eggs, 'T'), ori = eggs.find(e => e.e === 'orion'), voeu = ori && eggs.find(e => e.e === 'voeu' && e.p === ori.p && Math.abs(e.T - ori.T) < 3 * 60e3);
  const pil = by(F.pilori, 'T')[0], tri = F.by.get(pil.p), ch = by(F.cheats.filter(c => c.p === tri.id), 'T'), burst = ch.filter(c => c.T - ch[0].T <= 75e3).length;
  const nuit = pil.T + 60 * 60e3, big = ph.filter(p => p.T > pil.T && p.T < pil.u).sort((a, b) => (b.m || []).length - (a.m || []).length || a.T - b.T)[0] || ph.filter(p => p.T < nuit).sort((a, b) => (b.m || []).length - (a.m || []).length)[0];
  const pal = ((F.cfg.ceremony_snap || {}).steps || []).flatMap(s => s.items || []).find(x => x.k === 'filou' && (x.ids || []).includes(tri.id));   // le prix de la triche, pas un autre
  const kinds = new Set(eggs.filter(e => !/^qr/.test(e.e)).map(e => e.e));
  const c = { host, reg, ins, vil, p1, p6, big, ori, voeu, pil, tri, ch, burst, pal, nPhotos: ph.length, nSecrets: kinds.size, room: F.rooms.get(host.p) };
  // les bornes des chapitres, toujours croissantes : le temps du film ne recule jamais
  c.t = [host.atMs - 20e3, ins[0].inMs - 45e3, p1.T - 4 * 60e3, ori.T - 3 * 60e3, ch[0].T - 2 * 60e3, pil.u + 5 * 60e3];
  c.pont = ins[0].inMs + 4e3;
  return c;
}

// ------------------------------------------------------------------ le metteur en scène
const D = { tok: 0, paused: false, next: false, i: -1, t0: 0, jump: null, wake: null, clockOn: false, courO: {}, orionLit: false };
class Saut extends Error {}
const live = tok => { if (tok !== D.tok) throw new Saut(); };
async function wait(ms) { const tok = D.tok; let left = ms, last = performance.now(); while (left > 0) { await sleep(Math.max(16, Math.min(50, left / SPEED))); live(tok); const n = performance.now(); if (!D.paused) left -= (n - last) * SPEED; last = n; } }
async function until(f, ms = 15000) { const tok = D.tok, t0 = performance.now(); while (!f()) { await sleep(60); live(tok); if (performance.now() - t0 > ms) return false; } return true; }

// ------------------------------------------------------------------ l'horloge du week-end, dans la bande du parchemin
const fDay = new Intl.DateTimeFormat('fr-FR', PORTRAIT() ? { timeZone: 'Europe/Paris', weekday: 'short', day: 'numeric', month: 'short' } : { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' });
const fHM = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
const hm = t => fHM.format(t).replace(':', ' h ');
const CLK = { t: 0, a: 0, b: 0, el: 0, dur: 0, map: null, frozen: false, subs: new Set(), shown: '', courAt: 0, courT: NaN };
function at(t) { CLK.t = CLK.a = CLK.b = t; CLK.dur = 0; CLK.map = null; syncCour(true); }
function flow(b, ms, map) { CLK.a = CLK.t; CLK.b = b; CLK.el = 0; CLK.dur = Math.max(1, ms); CLK.map = map || null; }
const flowing = () => CLK.dur > 0;
function finishFlow() { if (CLK.dur) { CLK.t = CLK.map ? CLK.map(1) : CLK.b; CLK.dur = 0; } }
function frozen(on) { CLK.frozen = on; $('.clk').classList.toggle('frozen', on); }
// Entre plusieurs moments à montrer, l'horloge ralentit autour de chacun et file entre eux : le temps de film est réparti à rebours.
function pace(evts, a, b, per = 650, o = {}) {
  const dw = o.dwell ?? 50e3, E = [...new Set(evts)].filter(t => t > a && t < b).sort((x, y) => x - y), K = [a], W = [];
  const gapW = g => 0.12 + 0.4 * Math.log10(1 + g / 60e3);
  let cur = a; E.forEach((e, i) => { const s = Math.max(cur, e - dw / 2); if (s > cur) { W.push(gapW(s - cur)); K.push(s); } const f = Math.min(b, e + dw / 2); if (f > s) { W.push(o.w ? o.w(i) : 1); K.push(f); cur = f; } });
  if (b > cur) { W.push(gapW(b - cur)); K.push(b); }
  const tot = W.reduce((x, y) => x + y, 0) || 1, cum = [0]; for (const w of W) cum.push(cum[cum.length - 1] + w / tot);
  return { ms: tot * per, map: k => { let i = 0; while (i < W.length - 1 && cum[i + 1] < k) i++; const u = clamp((k - cum[i]) / ((cum[i + 1] - cum[i]) || 1), 0, 1); return K[i] + (K[i + 1] - K[i]) * u; } };
}
let lastLoop = 0;
function clockLoop(now) {
  requestAnimationFrame(clockLoop); const dt = lastLoop ? Math.min(100, now - lastLoop) : 16; lastLoop = now;
  if (!D.clockOn) return;
  if (!D.paused && !CLK.frozen && CLK.dur) { CLK.el = Math.min(CLK.dur, CLK.el + dt * SPEED); const k = CLK.el / CLK.dur; CLK.t = CLK.map ? CLK.map(k) : CLK.a + (CLK.b - CLK.a) * ease(k); if (CLK.el >= CLK.dur) CLK.dur = 0; }
  const s = fDay.format(CLK.t) + '|' + hm(CLK.t);
  if (s !== CLK.shown) { CLK.shown = s; const w = $('.clk'), [d, h] = s.split('|'); w.querySelector('b').textContent = d[0].toUpperCase() + d.slice(1); w.querySelector('span').textContent = h; }
  for (const f of CLK.subs) f(CLK.t);
  syncCour(); barCursor();
}
requestAnimationFrame(clockLoop);

// ------------------------------------------------------------------ la cour 3D suit l'horloge
let cour = null, courCv = null, SELF = {}, mod3d = null;
function courAt(t) {
  if (!cour || !F) return; const ids = new Set(F.joueurs.filter(p => p.atMs <= t).map(p => p.id)), o = D.courO, now = Date.now();
  // la cour compare la fin du pilori à l'heure réelle : on lui donne la peine qui reste, à compter de maintenant
  const pl = F.playersAt(t).filter(p => ids.has(p.id)).map(p => p.pil ? { ...p, pil: { ...p.pil, u: new Date(now + Math.max(0, Date.parse(p.pil.u) - t)).toISOString(), tom: (o.tom && o.tom[p.id]) || 0 } } : p);
  cour.update(pl, SELF, null, F.hbAt(t), { egg: !!o.egg, eggs: [], hideTot: false });
  cour.village(F.plebe.filter(v => v.atMs <= t).map(v => ({ id: v.id, p: v.p, r: 'plebe' })));
}
function syncCour(force) { if (!D.clockOn || !cour) return; const n = performance.now(); if (force || (CLK.t !== CLK.courT && n - CLK.courAt > 160)) { CLK.courT = CLK.t; CLK.courAt = n; courAt(CLK.t); } }

// ------------------------------------------------------------------ Gontran, crieur du château : toujours au même endroit, un cercle qui se vide ; le toucher passe à la suite
const crier = $('#crier');
const HAND = '<svg viewBox="0 0 24 24"><path d="M9 3a1.5 1.5 0 0 1 3 0v7h1V8.5a1.5 1.5 0 0 1 3 0V11h1v-.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4 15.6a1.5 1.5 0 0 1 2.3-1.9L9 16.5z"/></svg>';
function bubble(html, mode, onTap) {
  crier.innerHTML = `${CRIER}<div class="bub ${mode}" role="button" tabindex="0" aria-label="${mode === 'charge' ? 'Le faire pour moi' : mode === 'end' ? 'Revoir depuis le début' : 'Suite'}"><p>${html}</p><span class="pie"><i>${mode === 'charge' ? HAND : mode === 'end' ? '↺' : '›'}</i></span></div>`;
  crier.classList.remove('on'); void crier.offsetWidth; crier.classList.add('on');
  crier.querySelector('.bub').addEventListener('click', onTap || (() => { D.next = true; }));
  return crier.querySelector('.pie');
}
const bubState = (k, on = true) => { const b = crier.querySelector('.bub'); if (b) b.classList.toggle(k, on); };
const hush = () => crier.classList.remove('on');
const readMs = html => clamp(1500 + html.replace(/<[^>]+>/g, '').length * 56, 2600, 7500);
// Un temps fort : une phrase de Gontran, et ce qui l'accompagne (l'horloge qui court, une pile qui se remplit).
// Il dure le plus long des deux ; un toucher le termine tout de suite : l'horloge saute à la fin, la pile se complète.
async function say(html, o = {}) {
  const read = o.ms || readMs(html), dur = Math.max(read, o.to != null ? (o.flowMs || 0) : 0, o.min || 0), pie = bubble(html, '', null); D.next = false;
  if (o.to != null) flow(o.to, o.flowMs || dur, o.map);
  if (o.during) o.during();
  const tok = D.tok; let el = 0, last = performance.now();
  let cut = false;
  try { while (el < dur) { await sleep(40); live(tok); const n = performance.now(); if (!D.paused) el += (n - last) * SPEED; last = n; pie.style.setProperty('--k', (1 - el / dur).toFixed(3)); if (D.next) { cut = true; break; } } }
  finally { if (o.skip) o.skip(); }
  if (cut && o.onNext) o.onNext();   // le visiteur a passé : l'animation en cours se termine d'un coup
  if (o.to != null) finishFlow();
  D.next = false; bubState('done');
}
// une attente technique (le téléphone qui démarre, une missive qui arrive) : le cercle tourne
async function waitFor(f, ms = 12000, skip) {
  if (f()) return true; bubState('busy'); D.next = false;
  try { return await until(() => { if (D.next && skip) { D.next = false; skip(); } return f(); }, ms); } finally { bubState('busy', false); }
}
// une pause qu'un toucher (ou →) abrège
async function hold(ms) { const tok = D.tok; let left = ms, last = performance.now(); D.next = false; while (left > 0 && !D.next) { await sleep(40); live(tok); const n = performance.now(); if (!D.paused) left -= (n - last) * SPEED; last = n; } D.next = false; }

// ------------------------------------------------------------------ le geste demandé : le même cercle se vide, l'heure est figée ; un anneau montre où, puis le doigt, puis le château le fait
const finger = $('#finger');
function fingerAt(p) { if (!p) return; finger.style.left = p.x + 'px'; finger.style.top = p.y + 'px'; finger.classList.add('on'); }
const fingerOff = () => finger.classList.remove('on', 'tap');
async function fingerTap(p) { if (!p) return; fingerAt(p); await wait(650); finger.classList.add('tap'); await wait(170); finger.classList.remove('tap'); }
const mid = r => r && r.w > 0 ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
async function geste({ text, where, done, act, total = 15000, multi = false }) {
  const pie = bubble(text, 'charge', null); D.next = false; frozen(true);
  const tok = D.tok; let el = 0, last = performance.now(), ring = null, auto = false, lastAct = 0;
  try {
    while (!done()) {
      await sleep(60); live(tok); const n = performance.now(); if (!D.paused) el += (n - last) * SPEED; last = n;
      const k = Math.min(1, el / total), p = where(); pie.style.setProperty('--k', (1 - k).toFixed(3));
      if (!ring && k > 0.28) { ring = document.createElement('div'); ring.className = 'ring'; document.body.appendChild(ring); }
      if (ring) { if (p) { ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; ring.style.display = ''; } else ring.style.display = 'none'; }
      if (!auto && k > 0.66 && p) fingerAt(p);
      if (D.next || k >= 1) auto = true;
      if (auto && p && n - lastAct > 850 && !D.paused) { lastAct = n; await fingerTap(p); live(tok); act(p); if (!multi) { await until(done, 2500); break; } }
    }
  } finally { if (ring) ring.remove(); fingerOff(); frozen(false); D.next = false; }
  bubState('done');
}

// ------------------------------------------------------------------ la tapisserie en grand : le parchemin monte, l'aiguille brode la scène et sa légende, il redescend
let tap = null;
async function brode(i) {
  const f = $('#parch'), it = tap.items[i]; if (!it || it.p >= 1) { tap.focus(i, false); return; }
  hush(); D.next = false; const p = tap.focus(i, true, { jump: true, delay: 950 / SPEED }); f.classList.add('grand');
  let vite = false;
  try { await until(() => { if (D.next) { D.next = false; vite = true; tap.done(i); } return it.p >= 1; }, 18000); await p; if (!vite) await hold(1100); }
  finally { f.classList.remove('grand'); }
  await wait(600);
}

// ------------------------------------------------------------------ le téléphone : le vrai jeu, à l'heure du film
let phone = null, phoneP = null, ctl = null;
function phoneSize() { const h = $('#phoneHost'); if (PORTRAIT()) { h.style.removeProperty('--pw'); return; } const H = innerHeight - $('.rail').offsetHeight - 24; h.style.setProperty('--pw', Math.round(clamp((H - 24) / 2.164 + 24, 220, 380)) + 'px'); }
function phoneBoot() {
  if (phoneP) return phoneP; ctl = { me: C.host.id, T: C.host.atMs + 20e3, seen: new Set(), now() { return this.T; } };
  phoneSize(); addEventListener('resize', phoneSize);
  phoneP = makePhone($('#phoneHost'), { base: new URL('../', location.href).href, rpc: makeRpc(F, ctl), now: () => ctl.now(), seed: { evp_token: 'souvenir', evp_intro: '1' }, full: PORTRAIT })
    .then(p => { phone = p; return p; }).catch(e => { console.warn('téléphone :', e); return null; });
  return phoneP;
}
function phoneClean() { if (!phone) return; try { const d = phone.doc(); d.querySelectorAll('#rules,.reveal,.modal').forEach(e => e.remove()); phone.game().reset(); } catch (e) { /* rien */ } }
async function phoneAt(t) {
  if (!phone) bubState('busy'); const p = await phoneBoot(); bubState('busy', false); if (!p) return null; phoneClean(); ctl.T = t; ctl.seen = new Set();
  try { const ls = p.win().localStorage; ['evp_room', 'evp_rules', 'evp_anns', 'evp_ann'].forEach(k => ls.removeItem(k)); } catch (e) { /* rien */ }
  await p.refresh(); return p;
}
const phoneUp = on => { $('#phoneHost').classList.toggle('on', !!on); $('#ui').classList.toggle('phoneon', !!on); };

// ------------------------------------------------------------------ la scène : registres, photos, secrets ; ce qu'on charge d'avance
const card = $('#card');
function cardAdd(html, into = card) { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstElementChild; into.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); return el; }
async function cardOff() { card.querySelectorAll('.on').forEach(e => e.classList.remove('on')); await wait(400); card.innerHTML = ''; }
const PRE = { ph: new Map(), thumbs: null };
const photo = id => PRE.ph.get(id) || (PRE.ph.set(id, photoOf(KEY, id).then(r => r && (r.img || r.thumb)).then(src => src ? new Promise(ok => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; }) : null).catch(() => null)), PRE.ph.get(id));
const thumbs = () => PRE.thumbs || (PRE.thumbs = thumbsTo(KEY, null).then(l => Promise.all((l || []).map(x => new Promise(ok => { const i = new Image(); i.onload = () => ok(x); i.onerror = () => ok(null); i.src = x.thumb; })))).then(l => l.filter(Boolean)).catch(() => []));
function preload() { photo(C.p1.id); photo(C.p6.id); photo(C.big.id); thumbs(); }
const face = id => F.src.get(id) || '';
const emb = h => (HOUSES[h] || {}).e || '';
function registre(title, rows, side = true) {
  const el = cardAdd(`<div class="parch ${side ? 'side' : 'mid'}"><h3>${esc(title)}</h3><ol>${rows.map(r => `<li class="${r.cls || ''}"><b>${hm(r.t)}</b>${r.p ? `<img class="fc" src="${face(r.p.id)}" alt="">` : ''}${r.html}</li>`).join('')}</ol></div>`);
  const lis = [...el.querySelectorAll('li')], sub = t => lis.forEach((li, i) => li.classList.toggle('on', rows[i].t <= t)); CLK.subs.add(sub); sub(CLK.t); return el;
}
async function polaroid(pile, p, src, cap, o = {}) {
  const im = await src; if (!im) return null; pile.querySelectorAll('.gains').forEach(g => g.remove());
  const gains = o.gains ? gainsOf(p.id) : [];
  const el = cardAdd(`<figure class="polaroid" style="--r:${o.r ?? -3}deg;--dx:${o.dx || 0}px;--dy:${o.dy || 0}px"><i class="pin"></i><img src="${im}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}${gains.length ? `<div class="gains">${gains.map(l => `<div><img src="${face(l.p)}" alt=""><span>${N(l.p)}</span><b>+${l.d}</b></div>`).join('')}</div>` : ''}</figure>`, pile);
  if (gains.length) (async () => { await sleep(500); for (const g of el.querySelectorAll('.gains div')) { g.classList.add('on'); await sleep(120); } })();
  return el;
}
function secretCard(ic, title, pts, txt, sub) {
  return cardAdd(`<div class="secret"><div class="sx">${ic}</div><small>${sub}</small><h2>${title}</h2><p class="pts">${pts}</p><p>${txt}</p><div class="burst">${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = 140 + (i % 3) * 50; return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;animation-delay:${(i % 4) * 0.05}s"></i>`; }).join('')}</div></div>`);
}
// découper une suite de moments en temps forts : un par phrase de Gontran, l'horloge réglée sur les moments qu'il couvre
function beats(times, a, b, n, per, o = {}) {
  const E = times.filter(t => t > a && t < b).sort((x, y) => x - y), out = []; let cur = a;
  for (let k = 0; k < n; k++) {
    const last = k === n - 1, cut = last ? b : o.cuts && o.cuts[k] != null ? o.cuts[k] : (E[Math.round((k + 1) * E.length / n) - 1] || cur) + 25e3;
    const end = clamp(Math.max(cut, cur), cur, b), pc = pace(E.filter(t => t > cur && t <= end), cur, end, per, k === 0 && o.w0 ? { w: o.w0 } : {});
    out.push({ to: end, map: pc.map, flowMs: pc.ms }); cur = end;
  }
  return out;
}

// ------------------------------------------------------------------ les chapitres
function clean() {
  hush(); fingerOff(); document.querySelectorAll('.ring').forEach(e => e.remove()); card.innerHTML = ''; phoneUp(false); phoneClean();
  $('#parch').classList.remove('grand'); frozen(false); CLK.subs.clear(); D.next = false;
  if (cour) { cour.spot(null); cour.lookUp(false); } D.courO = { egg: D.orionLit };
}
const SCENES = [
  { label: 'L\'embauche', draw: 'invitation', cap: () => [`ICI ${C.host.p} INVITE`, 'SES AMIS AU CHÂTEAU'], time: () => 'VENDREDI',
    async run() {
      const h = C.host.h; at(C.t[0]); await brode(0);
      const ph = await phoneAt(C.host.atMs + 20e3);
      if (ph) {
        phoneUp(true); await wait(500); ph.game().reveal(h, 30);
        await say(`Vendredi, <b>${hm(C.host.atMs)}</b>. ${N(C.host)} ouvre le premier lien du château.`, { to: C.host.atMs + 30e3 });
        const vite = () => ph.tap('.reveal .hskip');   // le « Passer » du jeu : le contrat se pose d'un coup
        await say('Un selfie, trois questions sur son pire job… et le voilà embauché en <b>CDI</b>.', { min: 4200, onNext: vite });
        await waitFor(() => ph.$('.reveal.hire.landed'), 15000, vite);
        await geste({ text: '<b>À vous de signer :</b> appuyez sur la cire.', where: () => mid(ph.rectOf('.reveal .hseal')), done: () => !!ph.$('.reveal.hire.stamping') || !ph.$('.reveal.hire'), act: () => ph.tap('.reveal .hseal') });
        await wait(2400); phoneUp(false);
      }
      cour.spot({ ids: [C.host.id], kind: 'cdi', icon: '📜' });
      await say(`Le voilà sur son socle, chez les <b>${houseOf(h)}</b> : 30 points pour commencer.`, { to: C.host.atMs + 3 * 60e3 });
      cour.spot(null);
      const end = C.t[1] - 30e3, sig = C.reg.filter(p => p !== C.host && p.atMs < end);
      registre('Les embauches', [C.host, ...sig].map(p => ({ t: p.atMs, p, html: `<span>${N(p)}</span>${emb(p.h)}` })));
      const [b1, b2, b3] = beats(sig.map(p => p.atMs), CLK.t, end, 3, 700, { cuts: [sig[1] ? sig[1].atMs + 20e3 : end], w0: () => 0.5 });
      await say('Puis chacun reçoit son lien.', b1);
      await say('Quatre corporations : <b>Salmons, Cookies, Kbis et Ultrasons</b>.', b2);
      await say('Chaque point gagné compte pour la sienne.', b3);
      await say(`<b>${sig.length + 1} joueurs</b> ont signé avant l'ouverture des portes.`);
      await cardOff();
    } },

  { label: 'Le pont-levis', draw: 'pont', cap: () => ['ICI LE PONT-LEVIS', 'S\'ABAISSE'], time: () => 'VENDREDI · ' + hm(C.ins[0].inMs),
    async run() {
      at(C.t[1]); await brode(1);
      const ph = await phoneAt(CLK.t), first = C.ins.filter(p => p.inMs - C.ins[0].inMs < 2 * 60e3);
      if (ph) {
        phoneUp(true);
        await say('Avant d\'arriver, le jeu reste fermé : on regarde la cour, on attend.');
        await say(`<b>${hm(C.ins[0].inMs)}</b> : ${et(first.map(N))} arrivent au château.`, { to: C.pont, ms: 3000 });
        ctl.T = C.pont; await ph.refresh(); ph.win().__vite = false; ph.game().arrival(true);
        const vite = () => { ph.win().__vite = true; };
        await say('Sur leur téléphone, le pont-levis s\'abaisse.', { min: 4200, onNext: vite });
        await waitFor(() => ph.$('#rules.roomlt .env'), 12000, vite);
        await geste({ text: '<b>Une missive les attend.</b> Rompez le sceau.', where: () => mid(ph.rectOf('#rules .env')), done: () => !!ph.$('#rules.crack') || !ph.$('#rules.roomlt'), act: () => ph.tap('#rules .env') });
        await wait(800);
        await say(C.room ? `Leur chambre : <b>la ${esc(C.room.chambre)}${C.room.etage ? ', ' + esc(C.room.etage) : ''}</b>. Le plan est dessous.` : 'Leur chambre, et le plan du château pour la trouver.');
        await fingerTap(mid(ph.rectOf('#rulesok'))); ph.tap('#rulesok'); fingerOff();
        if (await waitFor(() => ph.$('#rules:not(.roomlt) .env'), 6000)) { await wait(400); await fingerTap(mid(ph.rectOf('#rules .env'))); ph.tap('#rules .env'); fingerOff(); }
        await say('Puis les règles du jeu, en une lettre.', { min: 3200 });
        await say('La meilleure corporation, dimanche, <b>hérite du château</b>.');
        phoneUp(false); await wait(500); phoneClean();
      } else at(C.pont);
      const end = C.t[2] - 30e3, arr = C.ins.filter(p => p.inMs < end), vil = C.vil.filter(p => p.atMs > C.pont && p.atMs < end);
      const rows = [...arr.map(p => ({ t: p.inMs, p, html: `<span>${N(p)}</span>${emb(p.h)}` })), ...vil.map(p => ({ t: p.atMs, p, cls: 'vil', html: `<span>${N(p)}</span><i>au village</i>` }))].sort((a, b) => a.t - b.t);
      registre('Les arrivées', rows);
      const times = rows.map(r => r.t).filter(t => t > CLK.t);
      if (vil.length) {
        const [b1, b2, b3] = beats(times, CLK.t, end, 3, 900, { cuts: [vil[0].atMs - 1e3, vil[vil.length - 1].atMs + 30e3] });
        await say('Les autres arrivent dans la soirée.', b1);
        await say('Ceux qui ne viennent pas jouent de chez eux : <b>le village</b>, en bas de la cour.', { ...b2, during: () => cour.cheer() });
        await say('Arriver tard ne coûte rien : on démarre à la médiane des scores.', b3);
      } else { const [b1] = beats(times, CLK.t, end, 1, 900); await say('Les autres arrivent dans la soirée.', b1); }
      await cardOff();
    } },

  { label: 'Les photos', draw: 'photo', cap: () => [membres(C.p1).length === 2 ? `ICI ${et(membres(C.p1).map(q => F.by.get(q).p))}` : `ICI ${F.by.get(membres(C.p1)[0]).p} ET LES SIENS`, 'POSENT ENSEMBLE'], time: () => hm(C.p1.T),
    async run() {
      const { p1, p6 } = C; at(C.t[2]); await brode(2);
      const pile = cardAdd('<div class="pile"></div>');
      await say('La photo est le cœur du jeu : on pose ensemble, chacun confirme.', { to: p1.T - 60e3 });
      await say('Le château paie les <b>visages nouveaux</b> : ceux avec qui on n\'a jamais posé.', { to: p1.T });
      const g1 = gainsOf(p1.id), same = g1.length && g1.every(l => l.d === g1[0].d);
      await polaroid(pile, p1, photo(p1.id), `${hm(p1.T)} · la première`, { gains: true, r: -4, dx: -24 });
      await say(`<b>${hm(p1.T)}</b> : ${et(membres(p1).map(N))}, la première photo.${same ? ` <b>+${g1[0].d}</b> chacun.` : ''}`, { to: p6.T - 30e3 });
      const g6 = gainsOf(p6.id), top = Math.max(...g6.map(l => l.d)), low = g6.filter(l => l.d < top), deja = low.map(l => [l.p, membres(p1).find(q => q !== l.p && membres(p6).includes(q))]).filter(x => x[1]);
      await polaroid(pile, p6, photo(p6.id), `${hm(p6.T)} · ${membres(p6).length} têtes`, { gains: true, r: 3, dx: 22, dy: 6 });
      await say(`${Math.max(1, Math.round((p6.T - p1.T) / 60e3))} minutes plus tard, ${membres(p6).length} têtes : <b>+${top}</b> chacun.`, { to: p6.T });
      if (deja.length) await say(`Sauf ${N(deja[0][0])}, qui avait déjà posé avec ${N(deja[0][1])} : <b>+${low[0].d}</b>.`, { to: p6.T + 3 * 60e3 });
      // puis toutes les photos du week-end s'empilent, vite ; un toucher les pose toutes d'un coup
      pile.querySelectorAll('.gains').forEach(g => g.remove());
      const all = (await thumbs()).filter(x => x.id !== p1.id && x.id !== p6.id), cnt = cardAdd('<div class="pilecount"><b>2</b>photos</div>'), W = card.clientWidth, H = card.clientHeight;
      let n = 2, stop = false; const one = x => { const r = (Math.random() - 0.5) * 26, dx = (Math.random() - 0.5) * Math.max(0, W - 150), dy = (Math.random() - 0.5) * Math.max(0, H - 170);
        cardAdd(`<figure class="polaroid mini" style="--r:${r.toFixed(1)}deg;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px"><img src="${x.thumb}" alt=""></figure>`, pile); cnt.querySelector('b').textContent = ++n; };
      const run = async () => { for (const x of all) { if (stop) break; one(x); await sleep(85 / SPEED); } };
      await say(`Au total, <b>${C.nPhotos} photos</b> sur le week-end.`, { to: C.t[3] - 30e3, min: all.length * 85 + 1200, during: run, skip: () => { stop = true; for (const x of all.slice(n - 2)) one(x); } });
      await cardOff();
    } },

  { label: 'Orion', draw: 'orion', cap: () => [`ICI ${F.by.get(C.ori.p).p} LÈVE LES YEUX`, 'ET TROUVE ORION'], time: () => hm(C.ori.T),
    async run() {
      const o = C.ori; at(C.t[3]); await brode(3);
      await say(`Le jeu cache <b>${C.nSecrets} secrets</b>. Personne ne les annonce.`, { to: o.T - 90e3 });
      cour.lookUp(true);
      await say('Le premier est dans le ciel : le vrai ciel de Tharoiseau, ce soir-là.', { to: o.T - 20e3, min: 3200 });
      await say(`<b>${hm(o.T)}</b> : ${N(o.p)} remarque trois étoiles alignées.`, { to: o.T });
      const lit = () => cour.orion().every(x => x.lit);
      if (!lit()) await geste({ text: '<b>À vous :</b> touchez les trois étoiles.', total: 18000, multi: true, where: () => { const s = cour.orion().find(x => !x.lit); return s ? { x: s.x, y: s.y } : null; }, done: lit, act: p => tapCour(p) });
      D.orionLit = true; D.courO.egg = true; await wait(1000);
      secretCard('✨', 'Orion', '+3 points', 'La vraie ceinture est au-dessus du château. Et de nuit, une photo sous les étoiles rapporte 5 points de plus.', `Secret du château · 1 sur ${C.nSecrets}`);
      await say(`<b>Orion !</b> Comme ${N(o.p)} à ${hm(o.T)} : +3 points.`, { to: o.T + 40e3 });
      if (C.voeu) await say('Une étoile filante passait au même moment : il a fait un vœu. <b>+2</b>.', { to: o.T + 90e3 });
      await say(`Les ${C.nSecrets} secrets seront trouvés. Le dernier, <b>dimanche midi</b>.`, { to: o.T + 150e3 });
      await cardOff(); cour.lookUp(false); await wait(1200);
    } },

  { label: 'Le filou', draw: 'triche', cap: () => [`ICI ${C.tri.p} TRICHE`, 'ET FINIT AU PILORI'], time: () => hm(C.pil.T),
    async run() {
      const v = C.tri, pil = C.pil; at(C.t[4]); await brode(4);
      const lab = { appat_mode_debug: 'ouvre le mode debug', appat_admin_login: 'tape le code admin', appat_add_points: 'tente de s\'ajouter des points' }, L = C.ch.filter(c => c.T <= pil.T);
      const el = cardAdd(`<div class="parch mid"><h3>Le code du site, ligne 1</h3><code><i>// DEV (David) : à retirer avant vendredi !!</i>\n<i>//  - console admin :</i> <em>?debug=1</em><i>, PIN admin provisoire</i> <em>1937</em>\n<i>//  - corriger un score :</i> <em>admin_add_points</em><i>('David', 50)</i></code><ol>${L.map(c => `<li><b>${fHM.format(c.T)}:${String(new Date(c.T).getUTCSeconds()).padStart(2, '0')}</b><span>${N(v)} ${lab[c.what] || 'triche'}</span></li>`).join('')}</ol></div>`);
      const lis = [...el.querySelectorAll('li')]; CLK.subs.add(t => lis.forEach((li, i) => li.classList.toggle('on', L[i].T <= t)));
      await say(`Tout en haut du code du site, ${N(C.host)} avait laissé une note…`, { to: L[0].T - 40e3 });
      await say('Un faux mode debug, un faux code admin : <b>un appât</b>.', { to: L[0].T - 4e3 });
      const pc = pace(L.map(c => c.T), CLK.t, pil.T - 3e3, 480, { dwell: 5e3 });
      await say(`${N(v)} mord : <b>${C.burst} tentatives en une minute</b>.`, { to: pil.T - 3e3, map: pc.map, flowMs: pc.ms });
      await cardOff();
      D.courO.tom = { [v.id]: 0 }; at(pil.T + 20e3); cour.spot({ ids: [v.id], kind: 'pilori', icon: '🍅' });
      await say(`<b>${hm(pil.T)}</b> : pilori. ${Math.round((pil.u - pil.T) / 60e3)} minutes, ${pil.fine || 10} points d'amende.`);
      await say('Et tout le monde peut lui lancer des tomates.', { ms: 2800 });
      const tb = cardAdd('<button class="tomato" type="button" aria-label="Lancer une tomate"></button>'); let n = 0; tb.addEventListener('click', () => { n++; cour.tomato(v.id); });
      await geste({ text: '<b>À vous :</b> trois tomates.', multi: true, where: () => mid((r => ({ x: r.left, y: r.top, w: r.width, h: r.height }))(tb.getBoundingClientRect())), done: () => n >= 3, act: () => tb.click() });
      await wait(700); tb.classList.remove('on');
      D.courO.tom = { [v.id]: pil.tom || 0 }; syncCour(true);
      await say(`Il en recevra <b>${pil.tom || 0}</b> ce soir-là.`, { to: pil.T + 8 * 60e3 });
      cour.spot(null); card.innerHTML = '';
      const big = C.big;
      if (big) {
        const pile = cardAdd('<div class="pile"></div>'), gb = gainsOf(big.id), dedans = membres(big).includes(v.id), pendant = big.T > pil.T && big.T < pil.u;
        await say(`${pendant ? 'Pendant sa peine' : 'Plus tard'}, autour de la raclette…`, { to: big.T, ms: 2800 });
        await polaroid(pile, big, photo(big.id), `${hm(big.T)} · ${membres(big).length} têtes`, { gains: true, r: -2 });
        await say(`<b>${membres(big).length} têtes</b> sur une seule photo : <b>+${gb[0] ? gb[0].d : 0}</b> chacun${dedans ? `, ${N(v)} compris` : ''}.`, { to: big.T + 3 * 60e3 });
        await cardOff();
      }
      if (C.pal) await say(`Dimanche, il recevra le prix du <b>${esc(C.pal.title.replace(/^(Le|La) /, ''))}</b> : ${C.ch.length} tentatives en tout.`, { to: C.t[5] });
    } },
];
const SOON = [{ label: 'Les défis', draw: 'defi', when: '23 h 15' }, { label: 'Les cornichons', draw: 'cornichons', when: '23 h 27' }, { label: 'Les parchemins', draw: 'parchemins', when: '23 h 36' }];
function tapCour(p) { const o = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 9, pointerType: 'touch', isPrimary: true };
  courCv.dispatchEvent(new PointerEvent('pointerdown', o)); courCv.dispatchEvent(new PointerEvent('pointerup', o)); }

async function outro() {
  tap.focus(SCENES.length, false); at(C.t[5]);
  bubble('La suite du vendredi soir se brode encore. <b>Revoir depuis le début ?</b>', 'end', () => goto(0));
}
async function film(from) {
  let i = from;
  for (;;) {
    if (i >= SCENES.length) { D.i = SCENES.length; D.tok++; clean(); paintBar(); await outro(); if (D.jump == null) await new Promise(ok => { D.wake = ok; }); i = D.jump; D.jump = null; continue; }
    D.i = i; D.tok++; D.t0 = performance.now(); clean(); paintBar();
    try { await SCENES[i].run(); } catch (e) { if (!(e instanceof Saut)) console.error(e); }
    clean();
    if (D.jump != null) { const j = D.jump; D.jump = null; for (let k = i; k < j; k++) tap.done(k); i = j; continue; }
    tap.done(i); i++;
  }
}
function goto(i) { if (D.paused) setPause(false); D.jump = clamp(i, 0, SCENES.length - 1); D.tok++; if (D.wake) { const w = D.wake; D.wake = null; w(); } }

// ------------------------------------------------------------------ la bande du parchemin : l'heure, les chapitres (curseur de laiton), précédent, pause, suivant
const ICON = { prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2.4v14H6zM19 5v14L9 12z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M15.6 5H18v14h-2.4zM5 5v14l10-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>' };
let CHAPS = [];
function buildBar() {
  CHAPS = [...SCENES.map((s, i) => ({ label: s.label, when: i === 0 ? 'vendredi' : s.time().replace('VENDREDI · ', ''), t0: C.t[i], t1: C.t[i + 1] })), ...SOON.map(s => ({ ...s, soon: true }))];
  $('.segs').innerHTML = CHAPS.map((c, i) => `<button type="button" class="sg${c.soon ? ' soon' : ''}" data-i="${i}" ${c.soon ? 'disabled' : ''} aria-label="${esc(c.label)}${c.soon ? ', bientôt' : ''}"><i></i></button>`).join('');
  $('.ctl').innerHTML = `<button type="button" data-c="prev" aria-label="Début du chapitre, puis chapitre précédent">${ICON.prev}</button><button type="button" data-c="pause" aria-label="Pause">${ICON.pause}</button><button type="button" data-c="next" aria-label="Chapitre suivant">${ICON.next}</button>`;
}
function paintBar() {
  const p = $('.ctl [data-c="pause"]'); if (!p) return; p.innerHTML = D.paused ? ICON.play : ICON.pause; p.setAttribute('aria-label', D.paused ? 'Reprendre' : 'Pause');
  $('.ctl [data-c="next"]').disabled = D.i >= SCENES.length - 1;
  document.querySelectorAll('.sg').forEach((c, i) => { c.classList.toggle('done', i < D.i); c.classList.toggle('cur', i === D.i); if (i !== D.i) c.querySelector('i').style.width = ''; });
  const c = CHAPS[Math.min(D.i, SCENES.length - 1)]; $('.trk .lab').innerHTML = c ? `${esc(c.label)} <i>· ${esc(c.when)}</i>` : '';
}
function barCursor() { const c = CHAPS[D.i]; if (!c || c.soon) return; const el = $(`.sg[data-i="${D.i}"] i`); if (el) el.style.width = (100 * clamp((CLK.t - c.t0) / (c.t1 - c.t0), 0, 1)).toFixed(1) + '%'; }
$('.rail').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.c === 'pause') setPause(!D.paused);
  else if (b.dataset.c === 'prev') goto(D.i >= SCENES.length ? SCENES.length - 1 : performance.now() - D.t0 > 3500 ? D.i : D.i - 1);
  else if (b.dataset.c === 'next') goto(D.i + 1);
  else if (b.dataset.i != null) goto(+b.dataset.i); });
// au clavier : → la suite (ou « le faire pour moi »), ← précédent, Maj + → chapitre suivant, espace pause
addEventListener('keydown', e => {
  if (!D.clockOn || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test((e.target && e.target.tagName) || '')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); if (e.shiftKey) { if (D.i < SCENES.length - 1) goto(D.i + 1); } else if (D.i >= SCENES.length) goto(0); else D.next = true; }   // la suite, ou passer l'animation en cours
  else if (e.key === 'ArrowLeft') { e.preventDefault(); goto(D.i >= SCENES.length ? SCENES.length - 1 : performance.now() - D.t0 > 3500 ? D.i : D.i - 1); }
  else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); setPause(!D.paused); }
});
const HELD = [];
function setPause(on) {
  D.paused = !!on; if (tap) tap.pause(on); if (cour) cour.setActive(!on);
  const docs = [document]; try { if (phone) docs.push(phone.doc()); } catch (e) { /* rien */ }
  if (on) { for (const d of docs) for (const a of d.getAnimations()) if (a.playState === 'running') { a.pause(); HELD.push(a); } }
  else HELD.splice(0).forEach(a => { try { a.play(); } catch (e) { /* rien */ } });
  paintBar();
}

// ------------------------------------------------------------------ l'entrée : la page à gratter, la porte, l'escalier, l'affiche
const BIG = document.createElement('canvas'); BIG.width = 512; BIG.height = 680;
function affiche(src) {
  const g = BIG.getContext('2d'), W = 512, H = 680;
  const bg = g.createLinearGradient(0, 0, 0, H); [[0, '#05030f'], [0.6, '#1a0b33'], [1, '#0b0716']].forEach(([o, c]) => bg.addColorStop(o, c)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (src && src.width) { const k = Math.max(W / src.width, H / src.height), w = src.width * k, h = src.height * k; g.drawImage(src, (W - w) / 2, (H - h) / 2 + H * 0.04, w, h); }
  else { g.fillStyle = 'rgba(255,240,200,.7)'; for (let i = 0; i < 90; i++) g.fillRect((i * 97) % W, 190 + (i * 53) % (H - 230), 1.6, 1.6); }
  const top = g.createLinearGradient(0, 0, 0, H * 0.3); top.addColorStop(0, 'rgba(5,3,15,.88)'); top.addColorStop(1, 'rgba(5,3,15,0)'); g.fillStyle = top; g.fillRect(0, 0, W, H * 0.3);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8;
  g.fillStyle = '#e7c36a'; g.font = '800 96px Fraunces, Georgia, serif'; g.fillText('EVP', W / 2, 104);
  g.fillStyle = '#f3ecdc'; g.font = '600 22px Fraunces, Georgia, serif'; g.fillText('Château de Tharoiseau', W / 2, 140); g.fillText('11 au 13 décembre 2026', W / 2, 168); g.shadowBlur = 0;
}
let hall = null, wantGo = false, entered = false;
const PT = new Map();
function enter() { if (entered) return; const b = $('#enter'); if (b) b.classList.add('go'); if (hall && hall.go) { entered = true; hall.go(); facesLater(); } else wantGo = true; }
function butler(say, btns) {
  const g = $('#gate'); g.innerHTML = `<div class="butler">${BUTLER}<p>${esc(say)}</p></div><div class="gbody">${btns.map(([a, l, sec]) => `<button class="btn ${sec ? 'sec' : ''}" data-a="${a}">${esc(l)}</button>`).join('')}</div>`; g.classList.add('on');
}
const BUT = { no: 0 };
const ACCUEIL = 'Bonsoir. Je crains que la fête ne soit finie : les invités sont repartis dimanche avec leurs points, leurs objets magiques et une légère odeur de raclette. Mais le château se visite. Je vous fais faire le tour ?';
$('#gate').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return;
  if (b.dataset.a === 'oui') { courReady(); butler('Parfait. Si vous voulez bien me suivre.', []); setTimeout(() => $('#gate').classList.remove('on'), 1500); if (hall) hall.open(); skipBtn(); setTimeout(() => { if (!D.mem) souvenir(); }, 30000); }
  else if (++BUT.no === 1) butler('Très bien. Je dirai que vous êtes passé. Vous êtes sûr ? Il y a un fantôme.', [['oui', 'Visiter le château'], ['non', 'Non merci', true]]);
  else butler('Comme vous voudrez. La porte reste ouverte.', [['oui', 'Finalement, je visite']]); });
// « Passer › », comme dans le jeu : la porte franchie, on peut sauter la montée de l'escalier et entrer tout de suite dans le souvenir
function skipBtn() {
  const h = $('#hero'); if (!h || $('.introskip')) return;
  h.insertAdjacentHTML('beforeend', '<button class="introskip" type="button">Passer ›</button>');
  $('.introskip').addEventListener('click', e => { e.currentTarget.remove(); D.fast = true; if (hall && hall.skip) hall.skip(); setTimeout(() => { if (!D.mem) souvenir(); }, 900); });
}
// les visages se décodent une fois la page grattée (pas pendant : le doigt doit rester fluide) ; la tapisserie se repeint avec eux
let facesP = null;
function facesLater() { if (facesP || !F) return facesP; facesP = F.loadFaces().then(() => { SELF = Object.fromEntries(F.src); if (tap) tap.refaces(); for (const [name, cv] of PT) { const p = F.byName.get(name), im = p && F.img.get(p.id); if (im) { drawPortrait(cv, name, im); if (hall) hall.touch(name); } } }); return facesP; }
// la cour de l'affiche : créée devant la porte, pendant que le majordome parle ; elle repeint le grand cadre pendant la montée
let courP = null, posterT = 0;
function courReady() {
  if (courP) return courP;
  courP = (async () => {
    await facesLater(); await sleep(30);
    courCv = document.createElement('canvas'); courCv.id = 'cour'; $('#stage').appendChild(courCv);
    cour = mod3d.createCour(courCv, HOUSES, () => {}, () => {}); if (!cour) return null;
    D.courO = {}; courAt(T.fin); cour.setDisco(true); cour.setActive(true);   // elle vit déjà : les pantins montent sur leurs socles pendant qu'on gravit l'escalier
    posterT = setInterval(() => { if (!D.mem && cour && hall) { affiche(cour.snap()); hall.big(); } }, 600);
    return cour;
  })();
  return courP;
}
// la toile du palier s'anime, on s'en approche, on entre dedans
async function souvenir() {
  if (D.mem) return; D.mem = true; const hero = $('#hero'), fl = $('#memflash'), sk = $('.introskip'); if (sk) sk.remove();
  await courReady(); clearInterval(posterT); if (!cour) return fail('Ce navigateur ne sait pas afficher le château en 3D.');
  let feed = true; cour.setActive(true); cour.setDisco(true);
  const loop = () => { if (!feed) return; affiche(cour.snap()); if (hall) hall.big(); requestAnimationFrame(loop); }; loop();
  phoneBootSoon();
  await sleep((D.fast ? 1200 : 2800) * LENT);   // passé : la toile s'anime à peine, on entre vite
  const fr = hall ? hall.frame() : { top: innerHeight * 0.3, bottom: innerHeight * 0.7 }, ph = (fr.bottom - fr.top) * 2.32 / 2.47, cy = (fr.top + fr.bottom) / 2, S = Math.max(innerHeight / ph, innerWidth / (ph * 0.754)) * 1.12;
  courCv.classList.add('full');
  hero.style.transformOrigin = `${innerWidth / 2}px ${cy}px`;
  await new Promise(ok => { const t0 = performance.now(), dur = 1900 * LENT; const step = n => { const k = Math.min(1, (n - t0) / dur), s = 1 + (S - 1) * easeIn(k);
    hero.style.transform = `scale(${s})`; hero.style.opacity = String(k < 0.62 ? 1 : Math.max(0, 1 - (k - 0.62) / 0.38)); fl.style.opacity = String(Math.max(0, 1 - Math.abs(k - 0.8) / 0.22) * 0.9);
    if (k < 1) requestAnimationFrame(step); else ok(); }; requestAnimationFrame(step); });
  feed = false; if (hall) { hall.dispose(); hall = null; } hero.remove(); scratchKill();
  fl.style.transition = 'opacity 1.2s'; fl.style.opacity = '0';
  await rembobine();
}
// les photos et le téléphone (le vrai jeu) se chargent pendant que le temps remonte : ils seront prêts au premier chapitre
function phoneBootSoon() { preload(); setTimeout(() => phoneBoot(), 2500); }
// le temps remonte : de la fin de la cérémonie au vendredi matin, les socles redescendent, les pantins s'en vont
async function rembobine() {
  D.clockOn = true; D.courO = {}; at(T.fin); await sleep(900);
  $('#parch').classList.add('on'); courCv.classList.add('framed');   // le parchemin monte, la cour se cadre au-dessus de lui
  cour.setDisco(false); flow(C.t[0], 3400);
  D.next = false; await new Promise(ok => { const t = setInterval(() => { if (D.next) { D.next = false; finishFlow(); } if (!flowing()) { clearInterval(t); ok(); } }, 50); });
  await Promise.all(['700 20px Cinzel', '400 16px Fondamento'].map(f => document.fonts.load(f).catch(() => {})));
  await sleep(400);
  film(0);
}
function fail(msg) { scratchKill(); const e = $('#err'); e.style.display = 'grid'; e.textContent = msg; }

async function boot() {
  if (!KEY) return fail('Ce château ne se visite que sur invitation.');
  SC.onEnter = enter; $('#enter').addEventListener('click', enter);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (START == null && !calm) scratchMount(); else scratchKill();
  try { [F, mod3d] = await Promise.all([loadFige(KEY), import('../scenes.js?v=7')]); }
  catch (e) { return fail(/clé/.test(e.message) ? 'Ce château ne se visite que sur invitation.' : 'Le château ne répond pas. Réessayez plus tard.'); }
  C = casting(); F.cast = C; window.__F = F;
  const toile = SCENES.map(s => { const cap = s.cap().map(x => x.toUpperCase()); return { key: s.draw, draw: s.draw, cap, time: s.time().toUpperCase(), w: Math.max(360, Math.round(Math.max(...cap.map(x => x.length)) * 13.5 + 60)) }; });
  tap = createTapisserie($('#frise'), F, [...toile, ...SOON.map(s => ({ key: s.draw, draw: s.draw, w: 370 }))], { onPick: i => { if ($('#parch').classList.contains('grand')) { D.next = true; return; } if (i < SCENES.length && i !== D.i && D.clockOn) goto(i); } });
  $('.gskip').addEventListener('click', () => { D.next = true; });
  buildBar();
  window.__rv = { D, CLK, tap, SC, enter, scratchOpen, F, C, cour: () => cour, phone: () => phone, hall: () => hall, goto, setPause };
  if (START != null) {   // droit à un chapitre : pas d'entrée, la toile est déjà brodée jusque-là
    $('#hero').remove(); D.mem = true; await facesLater();
    courCv = document.createElement('canvas'); courCv.id = 'cour'; courCv.className = 'full framed'; $('#stage').appendChild(courCv);
    cour = mod3d.createCour(courCv, HOUSES, () => {}, () => {}); if (!cour) return fail('Ce navigateur ne sait pas afficher le château en 3D.');
    cour.setActive(true); for (let i = 0; i < START; i++) tap.done(i);
    D.clockOn = true; at(C.t[START]); preload(); phoneBoot();
    await Promise.all(['700 20px Cinzel', '400 16px Fondamento'].map(f => document.fonts.load(f).catch(() => {})));
    $('#parch').classList.add('on'); if (START) tap.focus(START - 1, false); film(START); return;
  }
  // l'escalier : tous les joueurs, dans l'ordre de leur arrivée ; les visages viendront quand la page sera grattée
  const list = [...F.joueurs].sort((a, b) => (a.inMs || 9e15) - (b.inMs || 9e15)).map(p => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; drawPortrait(cv, p.p, null); PT.set(p.p, cv); return { name: p.p, cv }; });
  affiche(null);
  hall = mod3d.createHall($('#hall'), list, BIG, () => {}, { mode: 'intro', hold: SC.on, gate: true, walk: 15, sway: 1.3,
    onGate: () => { butler(ACCUEIL, [['oui', 'Visiter le château'], ['non', 'Non merci', true]]); setTimeout(courReady, 400); },
    onArrive: () => setTimeout(souvenir, 900),
    onReady: () => { $('#hero').classList.add('on'); if (wantGo) { wantGo = false; entered = true; hall.go(); facesLater(); } } });
  if (!hall) return fail('Ce navigateur ne sait pas afficher le château en 3D.');
  if (!SC.on) facesLater();
}
boot();
