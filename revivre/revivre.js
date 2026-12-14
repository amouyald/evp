// Revivre l'EVP : le château se visite après la fête.
// On gratte la même page banale qu'à l'invitation, le majordome ouvre la porte, on monte l'escalier des portraits ;
// en haut, l'affiche de la cérémonie s'anime et l'on entre dedans : c'est le souvenir. Le temps remonte au vendredi,
// et la Tapisserie de Tharoiseau brode le week-end scène par scène, pendant que la cour 3D et le vrai jeu, dans un téléphone, le rejouent.
// Les données viennent du château figé (fonction souvenir, clé dans le lien …/revivre/#s=clé) : rien n'est écrit, rien n'est dans le dépôt.
//
// Le film tient sur une horloge du week-end : elle avance pendant que Gontran raconte (plus vite entre deux moments, plus lentement
// quand il se passe quelque chose), et se fige quand le château attend un geste du visiteur.
// Mise en page : en haut Gontran, toujours au même endroit, avec le numéro de l'étape ; en bas le parchemin (sa bande cousue porte
// l'heure, le fil des chapitres et les boutons ; la tapisserie dessous) ; la scène entre les deux.
import { loadFige, photoOf, thumbsTo, prixImgOf, souvImgOf, makeRpc } from './fige.js?v=15';
import { castSuite, chapitres } from './suite.js?v=15';
import { makePhone } from './telephone.js?v=15';
import { HOUSES, BUTLER, CRIER } from './maisons.js?v=15';
import { SC, scratchMount, scratchKill, scratchOpen, drawPortrait } from './entree.js?v=15';
import { createTapisserie } from './tapisserie.js?v=15';
import { createSon } from './son.js?v=15';

const $ = s => document.querySelector(s);
const Z = s => Date.parse(s);
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = x => x * x * (3 - 2 * x), easeIn = x => x * x * x, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PORTRAIT = () => innerWidth <= 700 && innerHeight > innerWidth;
const Q = new URLSearchParams(location.search);
const SPEED = clamp(+Q.get('x') || 1, 1, 20), LENT = clamp(+Q.get('lent') || 1, 1, 10);   // essais : le film en accéléré, le zoom au ralenti
const FILM = Q.has('film');   // …?film=1 : le tournage de la vidéo (gestes faits d'eux-mêmes, vite ; le son est noté, rendu à part)
if (FILM) document.documentElement.classList.add('film');
const START = Q.has('scene') ? Math.max(0, Math.round(+Q.get('scene')) || 0) : null;      // …?scene=3 : droit à un chapitre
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

// ------------------------------------------------------------------ le son : musique de ménestrel et bruits du château, tout synthétisé
let MUTE = false; try { MUTE = localStorage.getItem('evp_rv_mute') === '1'; } catch (e) { /* rien */ }
const SON = createSon({ muted: MUTE });
const sfx = (n, v) => { if (window.__sonLog) window.__sonLog.push([performance.now(), n, v || 1]); if (!FILM) SON.play(n, null, v); };
const sonOn = () => { if (window.__sonLog) window.__sonLog.push([performance.now(), '♪', 1]); if (!FILM) { SON.unlock(); SON.music(true); } };
addEventListener('pointerdown', () => SON.unlock(), { once: true });

// ------------------------------------------------------------------ le metteur en scène
const D = { tok: 0, paused: false, next: false, i: -1, t0: 0, jump: null, wake: null, clockOn: false, courO: {}, orionLit: false };
class Saut extends Error {}
const live = tok => { if (tok !== D.tok) throw new Saut(); };
async function wait(ms) { const tok = D.tok; let left = ms, last = performance.now(); while (left > 0) { await sleep(Math.max(16, Math.min(50, left / SPEED))); live(tok); const n = performance.now(); if (!D.paused) left -= (n - last) * SPEED; last = n; } }
async function until(f, ms = 15000) { const tok = D.tok, t0 = performance.now(); while (!f()) { await sleep(60); live(tok); if (performance.now() - t0 > ms) return false; } return true; }

// ------------------------------------------------------------------ l'horloge du week-end, dans la bande du parchemin
const fDay = new Intl.DateTimeFormat('fr-FR', PORTRAIT() ? { timeZone: 'Europe/Paris', weekday: 'short', day: 'numeric', month: 'short' } : { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' });
const fHM = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
const hm = t => fHM.format(t).replace(':', ' h ').replace(/^0(\d)/, '$1');   // 7 h 48, pas 07 h 48
const CLK = { t: 0, a: 0, b: 0, el: 0, dur: 0, map: null, frozen: false, subs: new Set(), shown: '', courAt: 0, courT: NaN };
function at(t) { CLK.t = CLK.a = CLK.b = t; CLK.dur = 0; CLK.map = null; syncCour(true); }
function flow(b, ms, map) { if (!map && b < CLK.t) b = CLK.t;   // le temps du film ne recule jamais pendant un chapitre
  CLK.a = CLK.t; CLK.b = b; CLK.el = 0; CLK.dur = Math.max(1, ms); CLK.map = map || null; }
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
  const pl = F.playersAt(t).filter(p => ids.has(p.id)).map(p => o.gone === p.id ? { ...p, gone: true, pil: null } : p).map(p => p.pil ? { ...p, pil: { ...p.pil, u: new Date(now + Math.max(0, Date.parse(p.pil.u) - t)).toISOString(), tom: (o.tom && o.tom[p.id]) || 0 } } : p);
  cour.update(pl, SELF, null, F.hbAt(t), { egg: !!o.egg, eggs: [], hideTot: false });
  cour.village(F.plebe.filter(v => v.atMs <= t).map(v => ({ id: v.id, p: v.p, r: 'plebe' })));
}
function syncCour(force) { if (!D.clockOn || !cour) return; const n = performance.now(); if (force || (CLK.t !== CLK.courT && n - CLK.courAt > 160)) { CLK.courT = CLK.t; CLK.courAt = n; courAt(CLK.t); } }

// ------------------------------------------------------------------ Gontran, crieur du château : toujours au même endroit, un cercle qui se vide ; le toucher passe à la suite
const crier = $('#crier');
const HAND = '<svg viewBox="0 0 24 24"><path d="M9 3a1.5 1.5 0 0 1 3 0v7h1V8.5a1.5 1.5 0 0 1 3 0V11h1v-.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4 15.6a1.5 1.5 0 0 1 2.3-1.9L9 16.5z"/></svg>';
// le numéro de l'étape : chaque bulle de Gontran est une étape ; chaque chapitre en annonce le nombre (n)
const stepNo = () => { if (D.i < 0 || D.i >= SCENES.length) return ''; D.k++; return `${BASE[D.i] + Math.min(D.k, SCENES[D.i].n)}/${TOTAL}`; };
function bubble(html, mode, onTap) {
  const no = mode === 'end' ? '' : stepNo();
  crier.innerHTML = `${CRIER}<div class="bub ${mode}" role="button" tabindex="0" aria-label="${mode === 'charge' ? 'Le faire pour moi' : mode === 'end' ? 'Revoir depuis le début' : 'Suite'}"><p>${html}</p><span class="pc"><span class="pie"><i>${mode === 'charge' ? HAND : mode === 'end' ? '↺' : '›'}</i></span>${no ? `<small class="nx" aria-label="Étape ${no.replace('/', ' sur ')}">${no}</small>` : ''}</span></div>`;
  crier.classList.remove('on'); void crier.offsetWidth; crier.classList.add('on');
  crier.querySelector('.bub').addEventListener('click', onTap || (() => { D.next = true; }));
  return crier.querySelector('.pie');
}
const bubState = (k, on = true) => { const b = crier.querySelector('.bub'); if (b) b.classList.toggle(k, on); };
const hush = () => crier.classList.remove('on');
const readMs = html => clamp(1500 + html.replace(/<[^>]+>/g, '').length * 56, 2600, 7500);
// Un temps fort : une phrase de Gontran, et ce qui l'accompagne (l'horloge qui court, une pile qui se remplit).
// Il dure le plus long des deux ; un toucher le termine tout de suite : l'horloge saute à la fin, la pile se complète.
// o.hold() : tant qu'il répond vrai (le visiteur a pris la main sur le téléphone), le cercle reste plein : on l'attend, un toucher sur Gontran passe.
async function say(html, o = {}) {
  const read = o.ms || readMs(html), dur = Math.max(read, o.to != null ? (o.flowMs || 0) : 0, o.min || 0), pie = bubble(html, '', null); D.next = false;
  if (o.to != null) flow(o.to, o.flowMs || dur, o.map);
  if (o.during) o.during();
  const tok = D.tok; let el = 0, last = performance.now();
  let cut = false;
  try { while (el < dur) { await sleep(40); live(tok); const n = performance.now(); if (o.hold && o.hold()) el = 0; else if (!D.paused) el += (n - last) * SPEED; last = n; pie.style.setProperty('--k', (1 - el / dur).toFixed(3)); if (D.next) { cut = true; break; } } }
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
async function geste({ text, where, done, act, total = 12000, multi = false }) {
  if (FILM) total = Math.min(total, 3800);   // au tournage, le doigt fantôme le fait vite
  const pie = bubble(text, 'charge', null); D.next = false; frozen(true); sfx('anneau');
  const tok = D.tok; let el = 0, last = performance.now(), ring = null, auto = false, lastAct = 0;
  try {
    while (!done()) {
      await sleep(60); live(tok); const n = performance.now(); if (!D.paused) el += (n - last) * SPEED; last = n;
      const k = Math.min(1, el / total), p = where(); pie.style.setProperty('--k', (1 - k).toFixed(3));
      if (!ring && k > 0.28) { ring = document.createElement('div'); ring.className = 'ring'; document.body.appendChild(ring); }
      if (ring) { if (p) { ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; ring.style.display = ''; } else ring.style.display = 'none'; }
      if (!auto && k > 0.66 && p) fingerAt(p);
      if (D.next || k >= 1) auto = true;
      if (el > total * 1.6 && !p) break;   // la cible a disparu (fenêtre redimensionnée, élément retiré) : on passe
      if (auto && p && n - lastAct > 850 && !D.paused) { lastAct = n; await fingerTap(p); live(tok); act(p); if (!multi) { await until(done, 2500); break; } }
    }
  } finally { if (ring) ring.remove(); fingerOff(); frozen(false); D.next = false; }
  if (done()) sfx('ok'); bubState('done');
}

// ------------------------------------------------------------------ la tapisserie en grand : le parchemin monte, l'aiguille brode la scène et sa légende, il redescend
let tap = null;
async function brode(i, onDown) {
  const f = $('#parch'), it = tap.items[i]; if (!it || it.p >= 1) { tap.focus(i, false); if (onDown) onDown(); return; }
  hush(); D.next = false; const p = tap.focus(i, true, { jump: true, delay: 950 / SPEED }); f.classList.add('grand');
  const ai = setInterval(() => { if (!D.paused && it.p > 0 && it.p < 1) sfx('aiguille'); }, 1150);
  let vite = false;
  try { await until(() => { if (D.next) { D.next = false; vite = true; tap.done(i); } return it.p >= 1; }, 18000); await p; if (!vite) await hold(800); }
  finally { f.classList.remove('grand'); clearInterval(ai); }
  if (onDown) onDown();   // la scène paraît pendant que la toile redescend : ce que la légende brodée annonce est déjà là
  await wait(650);   // Gontran parle quand la toile est redescendue
}

// ------------------------------------------------------------------ le téléphone : le vrai jeu, à l'heure du film
let phone = null, phoneP = null, ctl = null;
function phoneSize() { const h = $('#phoneHost'); if (PORTRAIT()) { h.style.removeProperty('--pw'); return; } const H = innerHeight - $('.rail').offsetHeight - 24, pw = Math.round(clamp((H - 24) / 2.164 + 24, 220, 380)); h.style.setProperty('--pw', pw + 'px'); document.documentElement.style.setProperty('--pwide', pw + 'px'); }
function phoneBoot() {
  if (phoneP) return phoneP; ctl = { me: C.host.id, T: C.host.atMs + 20e3, seen: new Set(), now() { return this.T; } };
  phoneSize(); addEventListener('resize', phoneSize);
  phoneP = makePhone($('#phoneHost'), { base: new URL('../', location.href).href, rpc: makeRpc(F, ctl), now: () => ctl.now(), seed: { evp_token: 'souvenir', evp_intro: '1' }, full: PORTRAIT })
    .then(p => { phone = p; return p; }).catch(e => { console.warn('téléphone :', e); return null; });
  return phoneP;
}
function phoneClean() { if (!phone) return; try { const d = phone.doc(); d.querySelectorAll('#rules,.reveal,.modal,#coq').forEach(e => e.remove()); phone.game().reset(); } catch (e) { /* rien */ } }
async function phoneAt(t, o = {}) {   // o.vu : la chambre et les règles sont déjà lues (le joueur est au château depuis longtemps)
  if (!phone) bubState('busy'); const p = await phoneBoot(); bubState('busy', false); if (!p) return null; phoneClean(); ctl.T = t; ctl.seen = new Set(o.vu ? ['room', 'rules'] : []);
  try { const ls = p.win().localStorage; ['evp_room', 'evp_rules', 'evp_anns', 'evp_ann'].forEach(k => ls.removeItem(k)); if (o.vu) { ls.setItem('evp_room', '1'); ls.setItem('evp_rules', '1'); } } catch (e) { /* rien */ }
  await p.refresh(); return p;
}
const phoneUp = on => { $('#phoneHost').classList.toggle('on', !!on); $('#ui').classList.toggle('phoneon', !!on); };

// ------------------------------------------------------------------ la scène : registres, photos, secrets ; ce qu'on charge d'avance
const card = $('#card');
let pageAt = 0;
function cardAdd(html, into = card) { if (performance.now() - pageAt > 500) { pageAt = performance.now(); sfx('page'); } const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstElementChild; into.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); return el; }
async function cardOff() { card.querySelectorAll('.on').forEach(e => e.classList.remove('on')); await wait(400); card.innerHTML = ''; }
const PRE = { ph: new Map(), thumbs: null };
const photo = id => PRE.ph.get(id) || (PRE.ph.set(id, photoOf(KEY, id).then(r => r && (r.img || r.thumb)).then(src => src ? new Promise(ok => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; }) : null).catch(() => null)), PRE.ph.get(id));
const thumbs = () => PRE.thumbs || (PRE.thumbs = thumbsTo(KEY, null).then(l => Promise.all((l || []).map(x => new Promise(ok => { const i = new Image(); i.onload = () => ok(x); i.onerror = () => ok(null); i.src = x.thumb; })))).then(l => l.filter(Boolean)).catch(() => []));
function preload() { photo(C.p1.id); photo(C.p6.id); photo(C.big.id); thumbs(); }
const face = id => F.src.get(id) || '';
const emb = h => (HOUSES[h] || {}).e || '';
function registre(title, rows, side = true) {
  const el = cardAdd(`<div class="parch ${side ? 'side' : 'mid'}"><h3>${esc(title)} <small></small></h3><ol>${rows.map(r => `<li class="${r.cls || ''}"><b>${hm(r.t)}</b>${r.p ? `<img class="fc" src="${face(r.p.id)}" alt="">` : ''}${r.html}</li>`).join('')}</ol></div>`);
  const lis = [...el.querySelectorAll('li')], n = el.querySelector('h3 small'); let last = -1;
  const sub = t => { let k = 0; lis.forEach((li, i) => { const on = rows[i].t <= t; li.classList.toggle('on', on); if (on) k++; }); if (k !== last) { last = k; n.textContent = '· ' + k; } };
  CLK.subs.add(sub); sub(CLK.t); return el;
}
async function polaroid(pile, p, src, cap, o = {}) {
  const im = await src; if (!im) return null; pile.querySelectorAll('.gains').forEach(g => g.remove());
  const gains = o.gains && p ? gainsOf(p.id) : [];
  const el = cardAdd(`<figure class="polaroid" style="--r:${o.r ?? -3}deg;--dx:${o.dx || 0}px;--dy:${o.dy || 0}px"><i class="pin"></i><img src="${im}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}${gains.length ? `<div class="gains">${gains.map(l => `<div><img src="${face(l.p)}" alt=""><span>${N(l.p)}</span><b>+${l.d}</b></div>`).join('')}</div>` : ''}</figure>`, pile);
  if (gains.length) (async () => { await sleep(500); for (const g of el.querySelectorAll('.gains div')) { g.classList.add('on'); await sleep(120); } })();
  return el;
}
function secretCard(ic, title, pts, txt, sub) {
  return cardAdd(`<div class="secret"><div class="sx">${ic}</div><small>${sub}</small><h2>${title}</h2><p class="pts">${pts}</p><p>${txt}</p><div class="burst">${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = 140 + (i % 3) * 50; return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;animation-delay:${(i % 4) * 0.05}s"></i>`; }).join('')}</div></div>`);
}
// ------------------------------------------------------------------ les chapitres
function clean() {
  hush(); fingerOff(); document.querySelectorAll('.ring').forEach(e => e.remove()); card.innerHTML = ''; phoneUp(false); phoneClean();
  $('#parch').classList.remove('grand'); frozen(false); CLK.subs.clear(); D.next = false;
  if (cour) { cour.spot(null); cour.lookUp(false); cour.rapt({ on: false }); cour.miracle({ on: false }); cour.race({ on: false }); cour.setDisco(false); } D.courO = { egg: D.orionLit };
  document.querySelectorAll('.falchost').forEach(e => e.remove());
}
const SCENES = [
  { label: 'L\'embauche', n: 3, draw: 'invitation', cap: () => [`ICI ${C.host.p} INVITE`, 'SES AMIS AU CHÂTEAU'],
    async run() {
      const h = C.host.h, tok = D.tok; at(C.t[0]); const phP = phoneAt(C.host.atMs + 20e3);   // le téléphone s'allume pendant que l'aiguille brode
      await brode(0); const ph = await phP; live(tok);
      if (ph) {
        phoneUp(true); ph.game().reveal(h, 30); const vite = () => ph.tap('.reveal .hskip');   // le « Passer » du jeu : le contrat se pose d'un coup
        await say(`Vendredi, <b>${hm(C.host.atMs)}</b> : comme tous les nouveaux arrivants au château, ${N(C.host)} passe l'entretien. Un selfie, trois questions, et le voilà en <b>CDI</b>.`, { to: C.host.atMs + 40e3, min: 6500, onNext: vite });
        await waitFor(() => ph.$('.reveal.hire.landed'), 15000, vite);
        await geste({ text: `Chez les <b>${houseOf(h)}</b> ! À vous de signer : <b>appuyez sur la cire</b>.`, where: () => mid(ph.rectOf('.reveal .hseal')), done: () => !!ph.$('.reveal.hire.stamping') || !ph.$('.reveal.hire'), act: () => ph.tap('.reveal .hseal') }); sfx('tampon');
        await wait(2200); phoneUp(false);
      } else D.k += 2;
      // un seul temps fort : le voilà sur son socle, puis toutes les embauches de la journée défilent
      const end = C.t[1] - 30e3, sig = C.reg.filter(p => p !== C.host && p.atMs < end);
      registre('Les embauches', [C.host, ...sig].map(p => ({ t: p.atMs, p, html: `<span>${N(p)}</span>${emb(p.h)}` })));
      cour.spot({ ids: [C.host.id], kind: 'cdi', icon: '📜' }); setTimeout(() => { if (tok === D.tok && cour) cour.spot(null); }, 2600 / SPEED);
      const pc = pace(sig.map(p => p.atMs), CLK.t, end, 620, { w: i => i < 2 ? 0.4 : 1 });   // la forme du défilé ; sa durée est fixée : 8 s, le temps de lire
      await say('Puis chacun reçoit son lien. Quatre corporations : <b>Salmons, Cookies, Kbis, Ultrasons</b>. Chaque point compte pour la sienne.', { to: end, map: pc.map, flowMs: 8000 });
      await cardOff();
    } },

  { label: 'Le pont-levis', n: 4, draw: 'pont', cap: () => ['ICI LE PONT-LEVIS', 'S\'ABAISSE'],
    async run() {
      const tok = D.tok; at(C.t[1]); const phP = phoneAt(C.t[1]);
      await brode(1); const ph = await phP; live(tok);
      const first = C.ins.filter(p => p.inMs - C.ins[0].inMs < 2 * 60e3);
      if (ph) {
        phoneUp(true); ph.win().__vite = false;
        // un temps fort : le compte à rebours, l'arrivée, le pont-levis qui s'abaisse au milieu de la phrase
        let started = false; const go = async () => { if (started || tok !== D.tok) return; started = true; ctl.T = C.pont; await ph.refresh(); if (tok === D.tok) { ph.game().arrival(true); setTimeout(() => sfx('pont'), 900); } };
        const tm = setTimeout(go, 2600 / SPEED);
        await say(`Jusqu'à l'arrivée, le jeu reste fermé. <b>${hm(C.ins[0].inMs)}</b> : ${et(first.map(N))} arrivent, et le pont-levis s'abaisse.`, { to: C.pont, flowMs: 2600, min: 6500, onNext: () => { clearTimeout(tm); ph.win().__vite = true; } });
        clearTimeout(tm); await go();
        await waitFor(() => ph.$('#rules.roomlt .env'), 12000, () => { ph.win().__vite = true; });
        await geste({ text: '<b>Une missive les attend :</b> rompez le sceau.', where: () => mid(ph.rectOf('#rules .env')), done: () => !!ph.$('#rules.crack') || !ph.$('#rules.roomlt'), act: () => ph.tap('#rules .env') }); sfx('sceau');
        // un temps fort : la chambre, puis les règles. Le doigt fantôme tourne les pages tant que le visiteur ne touche pas le téléphone ;
        // il ne referme jamais les règles. Dès que le visiteur prend la main, le doigt s'efface et Gontran l'attend (cercle plein) :
        // les règles refermées par le visiteur, ou un toucher sur Gontran, et c'est la suite.
        let on = true, pris = false, vues = false; const dc = ph.doc(), mark = e => { if (e.isTrusted) { pris = true; fingerOff(); } };
        dc.addEventListener('pointerdown', mark, true); dc.addEventListener('wheel', mark, true); dc.addEventListener('touchmove', mark, true);
        const room = () => !!ph.$('#rules.roomlt.open'), sealed = () => !!ph.$('#rules:not(.roomlt):not(.crack) .env'), open = () => !!ph.$('#rules:not(.roomlt).open');
        const calme = async (ms, ok) => { let q = 0, last = performance.now(); while (on && ok() && !pris) { await sleep(100); const n = performance.now(); if (!D.paused) q += (n - last) * SPEED; last = n; if (q >= ms) return true; } return false; };
        const ghost = async (sel, ok) => { fingerAt(mid(ph.rectOf(sel))); await sleep(700); if (on && ok() && !pris) ph.tap(sel); fingerOff(); };
        const pages = async () => {
          for (let k = 0; k < 40 && on && !room(); k++) await sleep(100);   // la lettre de la chambre finit de s'ouvrir
          if (await calme(3400, room)) await ghost('#rulesok', room);
          for (let k = 0; k < 60 && on && !sealed() && !open(); k++) await sleep(100);
          if (await calme(700, sealed)) await ghost('#rules .env', sealed);
        };
        const fini = () => { if (open()) vues = true; else if (vues && !ph.$('#rules')) D.next = true; };   // « Entrer dans la cour » touché par le visiteur
        CLK.subs.add(fini);
        await say(`${C.room ? `Leur chambre, la ${esc(C.room.chambre)}${C.room.etage ? ` (${esc(C.room.etage)})` : ''}, et le plan.` : 'Leur chambre, et le plan.'} Puis les règles : la meilleure corporation, dimanche, <b>hérite du château</b>.`, { min: 10500, hold: () => pris, during: () => { pages().catch(() => {}); } });
        CLK.subs.delete(fini); ['pointerdown', 'wheel', 'touchmove'].forEach(k => dc.removeEventListener(k, mark, true));
        on = false; fingerOff(); phoneUp(false); await wait(500); phoneClean();
      } else { at(C.pont); D.k += 3; }
      // un temps fort : les arrivées de la soirée, le village compris
      const end = C.t[2] - 30e3, arr = C.ins.filter(p => p.inMs < end), vil = C.vil.filter(p => p.atMs > C.pont && p.atMs < end);
      const rows = [...arr.map(p => ({ t: p.inMs, p, html: `<span>${N(p)}</span>${emb(p.h)}` })), ...vil.map(p => ({ t: p.atMs, p, cls: 'vil', html: `<span>${N(p)}</span><i>au village</i>` }))].sort((a, b) => a.t - b.t);
      registre('Les arrivées', rows);
      if (vil.length) { let cheered = false; CLK.subs.add(t => { if (!cheered && t >= vil[0].atMs) { cheered = true; cour.cheer(); } }); }
      const pc = pace(rows.map(r => r.t).filter(t => t > CLK.t), CLK.t, end, 800);
      await say(`Les autres arrivent dans la soirée.${vil.length ? ' Ceux qui ne viennent pas jouent de chez eux : <b>le village</b>, en bas de la cour.' : ''}`, { to: end, map: pc.map, flowMs: pc.ms + 1200 });
      await cardOff();
    } },

  { label: 'Les photos', n: 2, draw: 'photo', cap: () => [membres(C.p1).length === 2 ? `ICI ${et(membres(C.p1).map(q => F.by.get(q).p))}` : `ICI ${F.by.get(membres(C.p1)[0]).p} ET LES SIENS`, 'POSENT ENSEMBLE'],
    async run() {
      const { p1, p6 } = C; at(p1.T - 20e3); let pile = null, six = false;
      // la photo tombe pendant que la toile redescend : la légende « ICI … POSENT ENSEMBLE » et la photo arrivent ensemble ;
      // celle à six têtes la rejoint quand l'horloge passe son heure, dans le même temps fort
      await brode(2, () => { pile = cardAdd('<div class="pile"></div>'); polaroid(pile, p1, photo(p1.id), `${hm(p1.T)} · la première`, { gains: true, r: -4, dx: -24 }); });
      const dropSix = () => { if (six || !pile) return; six = true; polaroid(pile, p6, photo(p6.id), `${hm(p6.T)} · ${membres(p6).length} têtes`, { gains: true, r: 3, dx: 22, dy: 6 }); };
      CLK.subs.add(t => { if (t >= p6.T) dropSix(); });
      const g1 = gainsOf(p1.id), same = g1.length && g1.every(l => l.d === g1[0].d), pc = pace([p1.T, p6.T], CLK.t, p6.T + 90e3, 2600, { dwell: 30e3 });
      await say(`La photo, cœur du jeu : à <b>${hm(p1.T)}</b>, ${et(membres(p1).map(N))}${same ? `, +${g1[0].d} chacun` : ''}. Puis <b>${membres(p6).length} têtes</b> : chaque visage nouveau rapporte.`, { to: p6.T + 90e3, map: pc.map, flowMs: Math.max(pc.ms, 6500), min: 7500, skip: dropSix });
      dropSix();
      // puis toutes les photos du week-end s'empilent, vite ; un toucher les pose toutes d'un coup
      await sleep(300); pile.querySelectorAll('.gains').forEach(g => g.remove());
      const all = (await thumbs()).filter(x => x.id !== p1.id && x.id !== p6.id), cnt = cardAdd('<div class="pilecount"><b>2</b>photos</div>'), W = card.clientWidth, H = card.clientHeight;
      let n = 2, stop = false; const one = x => { const r = (Math.random() - 0.5) * 26, dx = (Math.random() - 0.5) * Math.max(0, W - 150), dy = (Math.random() - 0.5) * Math.max(0, H - 170);
        cardAdd(`<figure class="polaroid mini" style="--r:${r.toFixed(1)}deg;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px"><img src="${x.thumb}" alt=""></figure>`, pile); cnt.querySelector('b').textContent = ++n; };
      const run = async () => { for (const x of all) { if (stop) break; one(x); await sleep(85 / SPEED); } };
      await say(`Au total, <b>${C.nPhotos} photos</b> sur le week-end.`, { to: C.t[3] - 30e3, min: all.length * 85 + 1200, during: run, skip: () => { stop = true; for (const x of all.slice(n - 2)) one(x); } });
      await cardOff();
    } },

  { label: 'Orion', n: 3, draw: 'orion', cap: () => [`ICI ${F.by.get(C.ori.p).p} LÈVE LES YEUX`, 'ET TROUVE ORION'],
    async run() {
      const o = C.ori; at(C.t[3]);
      await brode(3, () => cour.lookUp(true));   // le regard monte vers le ciel pendant que la toile redescend
      await say(`Le jeu cache <b>${C.nSecrets} secrets</b>, que personne n'annonce. <b>${hm(o.T)}</b> : ${N(o.p)} lève les yeux et voit trois étoiles alignées.`, { to: o.T, min: 5500 });
      const lit = () => cour.orion().every(x => x.lit);
      if (lit()) D.k++; else await geste({ text: '<b>À vous :</b> touchez les trois étoiles.', total: 18000, multi: true, where: () => { const s = cour.orion().find(x => !x.lit); return s ? { x: s.x, y: s.y } : null; }, done: lit, act: p => tapCour(p) });
      D.orionLit = true; D.courO.egg = true; await wait(900);
      sfx('etoiles'); secretCard('✨', 'Orion', '+3 points', 'La vraie ceinture est au-dessus du château. Et de nuit, une photo sous les étoiles rapporte 5 points de plus.', `Secret du château · 1 sur ${C.nSecrets}`);
      await say(`<b>Orion !</b> +3 points pour ${N(o.p)}${C.voeu ? ', +2 pour son vœu sur une étoile filante' : ''}. Les ${C.nSecrets} secrets seront tous trouvés.`, { to: o.T + 150e3 });
      await cardOff(); cour.lookUp(false); await wait(1000);
    } },

  { label: 'Le filou', n: 3, draw: 'triche', cap: () => [`ICI ${C.tri.p} TRICHE`, 'ET FINIT AU PILORI'],
    async run() {
      const v = C.tri, pil = C.pil; at(C.t[4]);
      const lab = { appat_mode_debug: 'ouvre le mode debug', appat_admin_login: 'tape le code admin', appat_add_points: 'tente de s\'ajouter des points' }, L = C.ch.filter(c => c.T <= pil.T);
      await brode(4, () => {
        const el = cardAdd(`<div class="parch mid"><h3>Le code du site, ligne 1</h3><code><i>// DEV (David) : à retirer avant vendredi !!</i>\n<i>//  - console admin :</i> <em>?debug=1</em><i>, PIN admin provisoire</i> <em>1937</em>\n<i>//  - corriger un score :</i> <em>admin_add_points</em><i>('David', 50)</i></code><ol>${L.map(c => `<li><b>${fHM.format(c.T)}:${String(new Date(c.T).getUTCSeconds()).padStart(2, '0')}</b><span>${N(v)} ${lab[c.what] || 'triche'}</span></li>`).join('')}</ol></div>`);
        const lis = [...el.querySelectorAll('li')]; CLK.subs.add(t => lis.forEach((li, i) => li.classList.toggle('on', L[i].T <= t))); });
      const pc = pace(L.map(c => c.T), CLK.t, pil.T - 3e3, 430, { dwell: 5e3 });
      await say(`Tout en haut du code du site, un faux code admin : <b>un appât</b>. ${N(v)} mord : <b>${C.burst} tentatives en une minute</b>${C.pal ? `, ${C.ch.length} en tout (prix du ${esc(C.pal.title.replace(/^(Le|La) /, ''))})` : ''}.`, { to: pil.T - 3e3, map: pc.map, flowMs: Math.max(pc.ms + 1500, 6500) });
      await cardOff();
      D.courO.tom = { [v.id]: 0 }; at(pil.T + 20e3); cour.spot({ ids: [v.id], kind: 'pilori', icon: '🍅' });
      const tb = cardAdd('<button class="tomato" type="button" aria-label="Lancer une tomate"></button>'); let n = 0; tb.addEventListener('click', () => { n++; cour.tomato(v.id); sfx('tomate'); }); sfx('huee');
      await geste({ text: `<b>${hm(pil.T)} : pilori</b>, ${Math.round((pil.u - pil.T) / 60e3)} minutes et ${pil.fine || 10} points d'amende. À vous : lancez-lui trois tomates !`, multi: true, total: 17000, where: () => mid((r => ({ x: r.left, y: r.top, w: r.width, h: r.height }))(tb.getBoundingClientRect())), done: () => n >= 3, act: () => tb.click() });
      await wait(600); tb.classList.remove('on');
      // un temps fort : la pluie de tomates, et la photo de la raclette prise pendant sa peine
      D.courO.tom = { [v.id]: pil.tom || 0 }; syncCour(true); cour.spot(null);
      const big = C.big;
      if (big) {
        const pile = cardAdd('<div class="pile"></div>'), gb = gainsOf(big.id), dedans = membres(big).includes(v.id), pendant = big.T > pil.T && big.T < pil.u;
        polaroid(pile, big, photo(big.id), `${hm(big.T)} · ${membres(big).length} têtes`, { gains: true, r: -2 });
        await say(`Il en reçoit <b>${pil.tom || 0}</b>. ${pendant ? 'Pendant sa peine' : 'Plus tard'}, la raclette réunit <b>${membres(big).length} têtes</b> sur une photo : +${gb[0] ? gb[0].d : 0} chacun${dedans ? `, ${N(v)} compris` : ''}.`, { to: C.t[5] });
        await cardOff();
      } else await say(`Il en reçoit <b>${pil.tom || 0}</b> ce soir-là.`, { to: C.t[5] });
    } },
];
// la suite du week-end (vendredi 23 h → dimanche) : suite.js, avec la boîte à outils du metteur en scène
// les souvenirs ajoutés après le week-end (photos, la vidéo de l'alerte, leurs légendes) : servis par le château, jamais dans le dépôt
const souvs = {}; const souv = k => souvs[k] || (souvs[k] = souvImgOf(KEY, k).then(r => (r && r.img) || null).catch(() => null));
const souvImg = k => souv(k).then(d => d && d.startsWith('data:image') ? new Promise(ok => { const i = new Image(); i.onload = () => ok(d); i.onerror = () => ok(null); i.src = d; }) : null);
// une petite vidéo épinglée comme un polaroïd : le son suit le bouton du souvenir ; au tournage, l'image suit l'horloge virtuelle et le son est noté pour le montage
function clip(pile, src, cap, o = {}) {
  const el = cardAdd(`<figure class="polaroid vid" style="--r:${o.r ?? -2}deg;--dx:${o.dx || 0}px;--dy:${o.dy || 0}px"><i class="pin"></i><video playsinline preload="auto" src="${src}"></video>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}<button type="button" class="vson" hidden>🔊</button></figure>`, pile);
  const v = el.querySelector('video'), b = el.querySelector('.vson');
  if (FILM) { v.muted = true; sfx('clip:' + (o.name || 'clip')); const t0 = performance.now(); const go = () => { if (!v.isConnected) return; const t = (performance.now() - t0) / 1000; if (v.readyState >= 1 && t <= v.duration + 0.05 && Math.abs(v.currentTime - t) > 0.01) v.currentTime = Math.min(t, v.duration - 0.03); requestAnimationFrame(go); }; requestAnimationFrame(go); return el; }
  v.muted = MUTE; const p = v.play(); if (p) p.catch(() => { v.muted = true; b.hidden = false; v.play().catch(() => {}); });
  b.addEventListener('click', () => { v.muted = false; b.hidden = true; v.currentTime = 0; v.play().catch(() => {}); });
  return el;
}

const prixImgs = {}; const prixImg = k => prixImgs[k] || (prixImgs[k] = prixImgOf(KEY, k).then(r => r && r.img ? new Promise(ok => { const i = new Image(); i.onload = () => ok(r.img); i.onerror = () => ok(null); i.src = r.img; }) : null).catch(() => null));
const rectEl = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const K = { get F() { return F; }, get C() { return C; }, get cour() { return cour; }, get mod3d() { return mod3d; }, D, CLK, SPEED, HOUSES, KEY, $, esc, N, et, hm, membres, gainsOf, houseOf,
  sfx, sleep, wait, until, live, at, flow, pace, say, geste, brode, hold, waitFor, cardAdd, cardOff, polaroid, photo, thumbs, secretCard, face, emb, mid, rectEl, tapCour, fingerAt, fingerOff, phoneAt, phoneUp, phoneClean, syncCour, prixImg, souvImg, souv, clip };
SCENES.push(...chapitres(K));
const BASE = SCENES.map((s, i) => SCENES.slice(0, i).reduce((a, x) => a + x.n, 0)), TOTAL = SCENES.reduce((a, x) => a + x.n, 0);
const SOON = [];   // chapitres annoncés mais pas encore brodés (aucun : le week-end est entier)
function tapCour(p) { const o = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 9, pointerType: 'touch', isPrimary: true };
  courCv.dispatchEvent(new PointerEvent('pointerdown', o)); courCv.dispatchEvent(new PointerEvent('pointerup', o)); }

async function outro() {
  tap.focus(SCENES.length, false); at(C.t[5]);
  bubble('Fin de la tapisserie. <b>Revoir depuis le début ?</b>', 'end', () => goto(0));
}
async function film(from) {
  let i = from;
  for (;;) {
    if (i >= SCENES.length) { D.i = SCENES.length; D.tok++; clean(); paintBar(); await outro(); if (D.jump == null) await new Promise(ok => { D.wake = ok; }); i = D.jump; D.jump = null; continue; }
    D.i = i; D.k = 0; D.tok++; D.t0 = performance.now(); clean(); paintBar(); if (i) sfx('cloche');
    try { await SCENES[i].run(i); } catch (e) { if (!(e instanceof Saut)) console.error(e); }
    clean();
    if (D.jump != null) { const j = D.jump; D.jump = null; for (let k = i; k < j; k++) tap.done(k); i = j; continue; }
    tap.done(i); i++;
  }
}
function goto(i) { if (D.paused) setPause(false); D.jump = clamp(i, 0, SCENES.length - 1); D.tok++; if (D.wake) { const w = D.wake; D.wake = null; w(); } }

// ------------------------------------------------------------------ la bande du parchemin : l'heure, les chapitres (curseur de laiton), précédent, pause, suivant
const ICON = { son: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity=".001"/><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>', mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8"/></svg>', prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2.4v14H6zM19 5v14L9 12z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M15.6 5H18v14h-2.4zM5 5v14l10-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>' };
let CHAPS = [];
function buildBar() {
  CHAPS = [...SCENES.map((s, i) => ({ label: s.label, t0: C.t[i], t1: C.t[i + 1] })), ...SOON.map(s => ({ ...s, soon: true }))];
  $('.segs').innerHTML = CHAPS.map((c, i) => `<button type="button" class="sg${c.soon ? ' soon' : ''}" data-i="${i}" ${c.soon ? 'disabled' : ''} title="${esc(c.label)}${c.soon ? ' (bientôt)' : ''}" aria-label="${esc(c.label)}${c.soon ? ', bientôt' : ''}"><i></i></button>`).join('');
  $('.ctl').innerHTML = `<button type="button" data-c="prev" aria-label="Début du chapitre, puis chapitre précédent">${ICON.prev}</button><button type="button" data-c="pause" aria-label="Pause">${ICON.pause}</button><button type="button" data-c="next" aria-label="Chapitre suivant">${ICON.next}</button><button type="button" data-c="son" aria-label="Couper le son">${ICON.son}</button>`;
}
function paintSon() { const b = $('.ctl [data-c="son"]'); if (!b) return; b.innerHTML = MUTE ? ICON.mute : ICON.son; b.setAttribute('aria-label', MUTE ? 'Remettre le son' : 'Couper le son'); b.classList.toggle('off', MUTE); }
function setMute(on) { MUTE = !!on; SON.unlock(); SON.mute(MUTE); card.querySelectorAll('video').forEach(v => { if (!FILM) v.muted = MUTE; }); try { localStorage.setItem('evp_rv_mute', MUTE ? '1' : '0'); } catch (e) { /* rien */ } paintSon(); }
function paintBar() {
  paintSon();
  const p = $('.ctl [data-c="pause"]'); if (!p) return; p.innerHTML = D.paused ? ICON.play : ICON.pause; p.setAttribute('aria-label', D.paused ? 'Reprendre' : 'Pause');
  $('.ctl [data-c="next"]').disabled = D.i >= SCENES.length - 1;
  document.querySelectorAll('.sg').forEach((c, i) => { c.classList.toggle('done', i < D.i); c.classList.toggle('cur', i === D.i); if (i !== D.i) c.querySelector('i').style.width = ''; });
}
function barCursor() { const c = CHAPS[D.i]; if (!c || c.soon) return; const el = $(`.sg[data-i="${D.i}"] i`); if (el) el.style.width = (100 * clamp((CLK.t - c.t0) / (c.t1 - c.t0), 0, 1)).toFixed(1) + '%'; }
$('.rail').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.c === 'pause') setPause(!D.paused);
  else if (b.dataset.c === 'son') setMute(!MUTE);
  else if (b.dataset.c === 'prev') goto(D.i >= SCENES.length ? SCENES.length - 1 : performance.now() - D.t0 > 3500 ? D.i : D.i - 1);
  else if (b.dataset.c === 'next') goto(D.i + 1);
  else if (b.dataset.i != null) goto(+b.dataset.i); });
// au clavier : → la suite (ou « le faire pour moi »), ← précédent, Maj + → chapitre suivant, espace pause
addEventListener('keydown', e => {
  if (!D.clockOn || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test((e.target && e.target.tagName) || '')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); if (e.shiftKey) { if (D.i < SCENES.length - 1) goto(D.i + 1); } else if (D.i >= SCENES.length) goto(0); else D.next = true; }   // la suite, ou passer l'animation en cours
  else if (e.key === 'ArrowLeft') { e.preventDefault(); goto(D.i >= SCENES.length ? SCENES.length - 1 : performance.now() - D.t0 > 3500 ? D.i : D.i - 1); }
  else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); setPause(!D.paused); }
  else if (e.key === 'm' || e.key === 'M') setMute(!MUTE);
});
const HELD = [];
function setPause(on) {
  D.paused = !!on; if (tap) tap.pause(on); if (cour) cour.setActive(!on); SON.pause(D.paused);
  const docs = [document]; try { if (phone) docs.push(phone.doc()); } catch (e) { /* rien */ }
  card.querySelectorAll('video').forEach(v => { if (on) { if (!v.paused) { v.pause(); v.dataset.held = 1; } } else if (v.dataset.held) { delete v.dataset.held; v.play().catch(() => {}); } });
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
function enter() { SON.unlock(); if (entered) return; const b = $('#enter'); if (b) b.classList.add('go'); if (hall && hall.go) { entered = true; hall.go(); facesLater(); } else wantGo = true; }
function butler(say, btns) {
  const g = $('#gate'); g.innerHTML = `<div class="butler">${BUTLER}<p>${esc(say)}</p></div><div class="gbody">${btns.map(([a, l, sec]) => `<button class="btn ${sec ? 'sec' : ''}" data-a="${a}">${esc(l)}</button>`).join('')}</div>`; g.classList.add('on');
}
const BUT = { no: 0 };
const ACCUEIL = 'Bonsoir. Je crains que la fête ne soit finie : les invités sont repartis dimanche avec leurs points, leurs objets magiques et une légère odeur de raclette. Mais le château se visite. Je vous fais faire le tour ?';
$('#gate').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return;
  if (b.dataset.a === 'oui') { sonOn(); courReady(); butler('Parfait. Si vous voulez bien me suivre.', []); setTimeout(() => $('#gate').classList.remove('on'), 1500); if (hall) hall.open(); skipBtn(); setTimeout(() => { if (!D.mem) souvenir(); }, 30000); }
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
  try { [F, mod3d] = await Promise.all([loadFige(KEY), import('../scenes.js?v=15')]); }
  catch (e) { return fail(/clé/.test(e.message) ? 'Ce château ne se visite que sur invitation.' : 'Le château ne répond pas. Réessayez plus tard.'); }
  C = casting(); F.cast = C; C.S = castSuite(F, C); window.__F = F;
  const toile = SCENES.map(s => { const cap = s.cap().map(x => x.toUpperCase()); return { key: s.draw, draw: s.draw, cap, w: s.w || Math.max(360, Math.round(Math.max(...cap.map(x => x.length)) * 13.5 + 60)) }; });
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
    $('#parch').classList.add('on'); if (START) tap.focus(START - 1, false); sonOn(); film(START); return;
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
