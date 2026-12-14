// Revivre l'EVP : le château se visite après la fête.
// On gratte la même page banale qu'à l'invitation, le majordome ouvre la porte, on monte l'escalier des portraits ;
// en haut, l'affiche de la cérémonie s'anime et l'on entre dedans : c'est le souvenir. Le temps remonte au vendredi,
// et la Tapisserie de Tharoiseau brode le week-end scène par scène, pendant que la cour 3D et le vrai jeu, dans un téléphone, le rejouent.
// Les données viennent du château figé (fonction souvenir, clé dans le lien …/revivre/#s=clé) : rien n'est écrit, rien n'est dans le dépôt.
import { loadFige, photoOf, makeRpc } from './fige.js';
import { makePhone } from './telephone.js';
import { HOUSES, BUTLER, CRIER } from './maisons.js';
import { SC, scratchMount, scratchKill, scratchOpen, drawPortrait } from './entree.js';
import { createTapisserie } from './tapisserie.js';

const $ = s => document.querySelector(s);
const Z = s => Date.parse(s);
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = x => x * x * (3 - 2 * x), easeIn = x => x * x * x;
const PORTRAIT = () => innerWidth <= 700 && innerHeight > innerWidth;
const KEY = (() => { const m = /[#&]s=([a-f0-9]{8,40})\b/i.exec(location.hash || ''); if (m) { try { sessionStorage.setItem('evp_souvenir', m[1]); } catch (e) { /* rien */ } return m[1].toLowerCase(); } try { return sessionStorage.getItem('evp_souvenir'); } catch (e) { return null; } })();

// Les heures du week-end (UTC, comme le château les a notées)
// Les heures du week-end (UTC). Les bornes sont fixes ; les moments, et qui les a vécus, sont lus dans les données du château par casting() :
// aucun prénom d'invité, aucune photo n'est écrit dans ce code.
const T = { ferme: Z('2026-12-11T18:35:00Z'), soir: Z('2026-12-11T22:30:00Z'), fin: Z('2026-12-13T14:00:00Z') };
let C = null;
const N = x => esc((F.by.get(x && x.id ? x.id : x) || {}).p || '');
const et = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
function casting() {
  const by = (a, k) => [...a].sort((x, y) => x[k] - y[k]);
  const reg = by(F.joueurs.filter(p => p.atMs), 'atMs'), host = reg[0], ins = by(F.joueurs.filter(p => p.inMs), 'inMs');
  const ph = by(F.photos.filter(p => p.st === 'valid'), 'T'), p1 = ph[0], p6 = ph.find(p => p !== p1 && (p.m || []).length >= 5) || ph[1];
  const big = ph.filter(p => p.T < T.soir).sort((a, b) => (b.m || []).length - (a.m || []).length || a.T - b.T)[0];
  const eggs = by(F.eggs, 'T'), ori = eggs.find(e => e.e === 'orion'), voeu = ori && eggs.find(e => e.e === 'voeu' && e.p === ori.p && Math.abs(e.T - ori.T) < 3 * 60e3);
  const pil = by(F.pilori, 'T')[0], tri = F.by.get(pil.p), ch = by(F.cheats.filter(c => c.p === tri.id), 'T'), burst = ch.filter(c => c.T - ch[0].T <= 75e3).length;
  const pal = ((F.cfg.ceremony_snap || {}).steps || []).flatMap(s => s.items || []).find(x => (x.ids || []).includes(tri.id));
  Object.assign(T, { david: host.atMs, avantPont: ins[0].inMs - 35e3, pont: ins[0].inMs + 4e3, photo1: p1.T, photo13: big.T, orion: ori.T, appat: ch[0].T, pilori: pil.T + 1e3 });
  return { host, reg, ins, p1, p6, big, ori, voeu, pil, tri, ch, burst, pal, room: F.rooms.get(host.p) };
}
const gainsOf = (id, k = 'photo') => F.ledger.filter(l => l.r === id && l.k === k);
const membres = p => (p.m || []).map(k => k.p);

// ------------------------------------------------------------------ l'horloge du souvenir
const fDay = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' });
const fHM = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
const hm = t => fHM.format(t).replace(':', ' h ');
function clock(t) { D.T = t; const w = $('#when'); w.querySelector('b').textContent = (s => s[0].toUpperCase() + s.slice(1))(fDay.format(t)); w.querySelector('span').textContent = hm(t); w.classList.add('on'); }

// ------------------------------------------------------------------ le metteur en scène : attendre, animer, se mettre en pause, passer
const SPEED = Math.max(1, Math.min(20, +new URLSearchParams(location.search).get('x') || 1));   // essais : le film en accéléré
const Q = new URLSearchParams(location.search), START = Q.has('scene') ? Math.max(0, Math.min(4, Math.round(+Q.get('scene')) || 0)) : null, LENT = Math.max(1, Math.min(10, +Q.get('lent') || 1));   // …?scene=3 : droit à une scène ; lent : la toile et le zoom au ralenti (essais)
const D = { tok: 0, paused: false, hurry: false, T: 0, i: -1, jump: null, running: false };
class Saut extends Error {}
const live = tok => { if (tok !== D.tok) throw new Saut(); };
async function wait(ms) { const tok = D.tok; let left = ms, last = performance.now(); D.hurry = false;
  while (left > 0) { await sleep(Math.min(60, left)); live(tok); const n = performance.now(); if (!D.paused) left -= (n - last) * SPEED; last = n; if (D.hurry) { D.hurry = false; break; } } }
async function anim(ms, f) { const tok = D.tok; let t = 0, last = performance.now(); f(0);
  while (t < ms) { await new Promise(r => requestAnimationFrame(() => r())); live(tok); const n = performance.now(); if (!D.paused) t += Math.min(100, n - last) * SPEED; last = n; f(Math.min(1, t / ms)); } }

// Gontran, crieur du château, raconte. Le temps de lecture suit la longueur ; toucher la bulle passe à la suite.
async function say(html, ms) {
  const c = $('#crier'); c.innerHTML = `${CRIER}<p>${html}</p>`; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  await wait(ms || 1500 + html.replace(/<[^>]+>/g, '').length * 55);
}
const hush = () => $('#crier').classList.remove('on');

// ------------------------------------------------------------------ le geste demandé au visiteur, avec son échelle d'aide :
// seul pendant 6 s, puis un anneau montre où, puis le doigt fantôme s'approche, puis il le fait à sa place.
const finger = $('#finger');
function fingerAt(p) { if (!p) return; finger.style.left = p.x + 'px'; finger.style.top = p.y + 'px'; finger.classList.add('on'); }
const fingerOff = () => finger.classList.remove('on', 'tap');
async function fingerTap(p) { fingerAt(p); await sleep(650); finger.classList.add('tap'); await sleep(170); finger.classList.remove('tap'); }
async function geste({ where, done, act, delay = [6000, 11000, 15000] }) {
  const tok = D.tok; let t = 0, step = 0, ring = null, last = performance.now(), auto = 0;
  try {
    while (!done()) {
      await sleep(80); live(tok); const n = performance.now(); if (!D.paused) t += (n - last) * SPEED; last = n;
      const p = where();
      if (ring) { if (p) { ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; ring.style.display = ''; } else ring.style.display = 'none'; }
      if (step === 0 && t > delay[0]) { step = 1; ring = document.createElement('div'); ring.className = 'ring'; document.body.appendChild(ring); }
      else if (step === 1 && t > delay[1]) { step = 2; fingerAt(p); }
      else if (step >= 2) { if (p && step === 2) fingerAt(p); if (t > delay[2] && t - auto > 900 && p) { step = 3; auto = t; await fingerTap(p); live(tok); act(p); } }
      if (t > 40000) break;
    }
  } finally { if (ring) ring.remove(); fingerOff(); }
}

// ------------------------------------------------------------------ la tapisserie en grand : elle monte, l'aiguille brode la scène et sa légende, elle redescend en bandeau
async function brode(i) {
  const f = $('#frise'), it = tap.items[i]; if (it && it.p >= 1) { tap.focus(i, false); return; }
  hush(); f.classList.add('grand'); await wait(1100); await tap.focus(i); await wait(1400); f.classList.remove('grand'); await wait(900);
}

// ------------------------------------------------------------------ la cour 3D à l'heure t
let F, cour, courCv, SELF = {}, tap, phone = null, phoneP = null, ctl = null;
const regAt = t => F.joueurs.filter(p => p.atMs <= t);
function courAt(t, o = {}) {
  if (!cour) return; const ids = new Set(regAt(t).map(p => p.id));
  cour.update(F.playersAt(t).filter(p => ids.has(p.id)), SELF, null, F.hbAt(t), { egg: !!o.egg, eggs: o.eggs || [], hideTot: false });
  cour.village(F.plebe.filter(v => v.atMs <= t).map(v => ({ id: v.id, p: v.p, r: 'plebe' })));
}
// l'horloge court de t0 à t1, la cour suit
async function run(t0, t1, ms, o = {}) {
  let lastC = 0; await anim(ms, k => { const t = t0 + (t1 - t0) * (o.lin ? k : ease(k)); clock(t); const n = performance.now(); if (n - lastC > 140 || k === 1) { lastC = n; courAt(t, o); } if (o.tick) o.tick(t); });
}

// ------------------------------------------------------------------ le téléphone : le vrai jeu, à l'heure du film
function phoneSize() { const h = $('#phoneHost'); if (PORTRAIT()) { h.style.removeProperty('--pw'); return; } const pw = Math.round(Math.min(360, Math.max(220, (innerHeight * 0.9 - 24) / 2.164 + 24))); h.style.setProperty('--pw', pw + 'px'); }
function phoneBoot() {
  if (phoneP) return phoneP; ctl = { me: C.host.id, T: T.david + 30e3, now() { return this.T; } };
  phoneSize(); addEventListener('resize', phoneSize);
  phoneP = makePhone($('#phoneHost'), { base: new URL('../', location.href).href, rpc: makeRpc(F, ctl), now: () => ctl.now(), seed: { evp_token: 'souvenir', evp_intro: '1' }, full: PORTRAIT })
    .then(p => { phone = p; return p; }).catch(e => { console.warn('téléphone :', e); return null; });
  return phoneP;
}
async function phoneAt(t) { const p = await phoneBoot(); if (!p) return null; ctl.T = t; await p.refresh(); return p; }
const phoneUp = on => { $('#phoneHost').classList.toggle('on', !!on); $('#ui').classList.toggle('phoneon', !!on); };
function phoneClean() { if (!phone) return; try { const d = phone.doc(); d.querySelectorAll('#rules,.reveal,.modal,.pontfx').forEach(e => e.remove()); } catch (e) { /* rien */ } }

// ------------------------------------------------------------------ la carte du milieu : polaroïds, parchemins, chiffres
const card = $('#card');
const cardSet = html => { card.innerHTML = html; requestAnimationFrame(() => requestAnimationFrame(() => card.querySelectorAll('.polaroid,.parch,.stat,.title,.tomato').forEach(e => e.classList.add('on')))); };
const cardOff = async () => { card.querySelectorAll('.on').forEach(e => e.classList.remove('on')); await sleep(450); card.innerHTML = ''; };
const PHOTO = new Map();
const photo = id => PHOTO.get(id) || (PHOTO.set(id, photoOf(KEY, id).then(r => r && (r.img || r.thumb)).catch(() => null)), PHOTO.get(id));
const face = id => F.src.get(id) || '';

// ------------------------------------------------------------------ les scènes
function clean() { hush(); fingerOff(); document.querySelectorAll('.ring').forEach(e => e.remove()); card.innerHTML = ''; phoneUp(false); phoneClean(); }

const SCENES = [
  { key: 'invitation', draw: 'invitation', cap: () => [`ICI ${C.host.p} INVITE`, 'SES AMIS AU CHÂTEAU'], time: () => 'VENDREDI',
    async run() {
      courAt(T.david - 60e3); clock(T.david); await brode(0);
      await say(`Tout commence <b>vendredi, à ${hm(T.david)}</b>. ${N(C.host)} signe le premier contrat du château. Puis chaque invité reçoit son lien personnel.`);
      const ph = await phoneAt(T.david + 30e3);
      if (ph) {
        phoneUp(true); await wait(700); ph.game().reveal(C.host.h, 30);
        await say('Un selfie, trois questions sur son pire job, et l\'on est embauché : un <b>CDI</b> au château, avec un poste sur mesure et une corporation tirée au sort.', 9000);
        await say('À vous de signer : <b>appuyez sur la cire</b>.', 1200);
        await geste({ where: () => { const r = ph.rectOf('.reveal .hseal'); return r && { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }, done: () => !!ph.$('.reveal.hire.stamping') || !ph.$('.reveal.hire'), act: () => ph.tap('.reveal .hseal') });
        await wait(2600); phoneUp(false); courAt(T.david + 60e3); cour.spot({ ids: [C.host.id], kind: 'cdi', icon: '📜' }); await wait(2600); cour.spot(null); await wait(800);
      }
      await say('Toute la journée, les contrats tombent. Quatre corporations se forment : <b>Salmons, Cookies, Kbis et Ultrasons</b>. Chaque point gagné compte pour la sienne.', 4000);
      let n = 0; const cnt = () => { const k = regAt(D.T).length; if (k !== n) { n = k; } };
      await run(T.david, T.ferme, 9000, { lin: true, tick: cnt });
      await say(`À l'heure du départ, <b>${regAt(T.ferme).length} joueurs</b> ont signé. Et ceux qui ne pouvaient pas venir ont signé une convention de stage : <b>le village</b>, qui joue à distance et lance des tomates.`);
    },
    fin() { cour.spot(null); courAt(T.ferme); clock(T.ferme); } },

  { key: 'pont', draw: 'pont', cap: () => ['ICI LE PONT-LEVIS', 'S\'ABAISSE'], time: () => 'VENDREDI · ' + hm(C.ins[0].inMs),
    async run() {
      courAt(T.avantPont); clock(T.avantPont); await brode(1);
      const ph = await phoneAt(T.avantPont);
      await say('Le jeu est verrouillé jusqu\'à l\'arrivée au château. Sur place, une affiche à l\'entrée : on la scanne, <b>et le pont-levis s\'abaisse</b>.');
      if (ph) {
        phoneUp(true); await wait(2200); ctl.T = T.pont; clock(T.pont); await ph.refresh(); ph.game().arrival(true);
        await ph.waitFor('#rules.roomlt .env', 12000); await wait(600);
        await say('Une missive attend chaque arrivant. <b>Rompez le sceau</b>.', 1200);
        await geste({ where: () => { const r = ph.rectOf('#rules .env'); return r && { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }, done: () => !!ph.$('#rules.crack') || !ph.$('#rules'), act: () => ph.tap('#rules .env') });
        await say(C.room ? `Sa chambre, et avec qui il la partage. <b>Chambre ${esc(C.room.chambre)}${C.room.etage ? ', ' + esc(C.room.etage) : ''}${C.room.avec ? ', avec ' + esc(C.room.avec) : ''}.</b> Le plan du château est dessiné dessous.` : 'Sa chambre, et le plan du château pour la trouver.', 6500);
        await fingerTap((r => r && { x: r.x + r.w / 2, y: r.y + r.h / 2 })(ph.rectOf('#rulesok'))); ph.tap('#rulesok'); fingerOff();
        await ph.waitFor('#rules:not(.roomlt) .env', 5000); await wait(500);
        if (ph.$('#rules .env')) { await fingerTap((r => r && { x: r.x + r.w / 2, y: r.y + r.h / 2 })(ph.rectOf('#rules .env'))); ph.tap('#rules .env'); fingerOff(); }
        await say('Puis les règles, en une lettre : chacun dans une corporation, et la meilleure, dimanche, <b>hérite du château</b>. Les calculs sont au dos, en grimoire de taupin.', 9000);
        phoneUp(false); await wait(400); phoneClean();
      }
      const arr = F.joueurs.filter(p => p.inMs && p.inMs <= T.soir).sort((a, b) => a.inMs - b.inMs), groups = [];
      for (const p of arr) { const g = groups[groups.length - 1]; if (g && Math.abs(g.t - p.inMs) < 5 * 60e3) g.n.push(p.p); else groups.push({ t: p.inMs, n: [p.p] }); }
      cardSet(`<div class="parch"><h3>Le registre du pont-levis</h3><ol>${groups.map(g => `<li><b>${hm(g.t)}</b><span>${g.n.map(esc).join(', ')}</span></li>`).join('')}</ol></div>`);
      say(`Ce soir-là, <b>${arr.length} invités</b> franchissent le pont-levis. Les autres arriveront samedi.`, 1);
      await run(T.pont, T.soir, 8000, { lin: true, tick: t => card.querySelectorAll('.parch li').forEach((li, i) => li.classList.toggle('on', groups[i].t <= t)) });
      await wait(3200); await cardOff();
    },
    fin() { courAt(T.soir); clock(T.soir); } },

  { key: 'photo', draw: 'photo', cap: () => [`ICI ${membres(C.p1).length === 2 ? et(membres(C.p1).map(q => F.by.get(q).p)) : F.by.get(membres(C.p1)[0]).p + ' ET LES SIENS'}`, 'POSENT ENSEMBLE'], time: () => hm(C.p1.T),
    async run() {
      const { p1, p6, big } = C, [a, b, c] = [photo(p1.id), photo(p6.id), photo(big.id)]; courAt(T.photo1 - 60e3); clock(T.photo1); await brode(2);
      await say('La photo est le cœur du jeu. On pose avec d\'autres invités, chacun confirme sur son téléphone, et <b>le château paie les têtes nouvelles</b> : celles avec qui on n\'avait jamais posé.');
      const pol = async (p, src, cap) => { const im = await src; if (!im) return false; const gains = gainsOf(p.id);
        cardSet(`<figure class="polaroid"><i class="pin"></i><img src="${im}" alt=""><figcaption>${cap}</figcaption><div class="gains">${gains.map(l => `<div><img src="${face(l.p)}" alt=""><span>${N(l.p)}</span><b>+${l.d}</b></div>`).join('')}</div></figure>`);
        await wait(900); const els = card.querySelectorAll('.gains div'); for (const e of els) { e.classList.add('on'); await wait(260); } return true; };
      const g1 = gainsOf(p1.id), same = g1.length && g1.every(l => l.d === g1[0].d);
      if (await pol(p1, a, `${hm(p1.T)} · la première`)) { courAt(T.photo1 + 30 * 60e3); await say(`<b>${hm(p1.T)}</b> : ${et(membres(p1).map(N))}, la première photo du week-end.${same ? ` <b>${g1[0].d} points</b> chacun.` : ''}`, 5200); }
      const g6 = gainsOf(p6.id), top = Math.max(...g6.map(l => l.d)), low = g6.filter(l => l.d < top), deja = low.map(l => [l.p, membres(p1).find(q => q !== l.p && membres(p6).includes(q))]).filter(x => x[1]);
      if (await pol(p6, b, `${hm(p6.T)} · ${membres(p6).length} têtes`)) { await say(`${Math.max(1, Math.round((p6.T - p1.T) / 60e3))} minutes plus tard, ${membres(p6).length} têtes. <b>${top} points</b> pour ceux qui découvrent ${membres(p6).length - 1} nouveaux visages${deja.length ? ` ; <b>${low[0].d}</b> pour ${N(deja[0][0])}, qui avait déjà posé avec ${N(deja[0][1])}` : ''}.`, 8500); }
      const gb = gainsOf(big.id), hs = new Set(membres(big).map(q => F.by.get(q).h)).size, bonus = gainsOf(big.id, 'photo_corpo').length;
      if (await pol(big, c, `${hm(big.T)} · ${membres(big).length} têtes`)) { courAt(T.photo13 + 60e3); clock(T.photo13); await say(`<b>${hm(big.T)}</b>, autour de la raclette : ${membres(big).length} têtes, ${hs} corporations réunies. <b>${gb[0].d} points</b> chacun${bonus ? ', et un bonus pour les corporations mêlées' : ''}.`, 8500); }
      await cardOff();
    },
    fin() { courAt(T.photo13 + 60e3); } },

  { key: 'orion', draw: 'orion', cap: () => [`ICI ${F.by.get(C.ori.p).p} LÈVE LES YEUX`, 'ET TROUVE ORION'], time: () => hm(C.ori.T),
    async run() {
      courAt(T.orion - 60e3); clock(T.orion); await brode(3);
      await say('Le jeu cache <b>six secrets</b>, et personne ne les annonce. Le premier est dans le ciel de la cour : c\'est le vrai ciel au-dessus de Tharoiseau, ce soir-là.');
      cour.lookUp(true); await wait(2400);
      await say(`À <b>${hm(C.ori.T)}</b>, ${N(C.ori.p)} lève les yeux. Trois étoiles alignées, la ceinture d'Orion. <b>Touchez-les, une par une.</b>`, 1500);
      const next = () => { const o = cour.orion(); const s = o.find(x => !x.lit); return s ? { x: s.x, y: s.y } : null; };
      await geste({ where: next, done: () => cour.orion().every(x => x.lit), act: p => tapCour(p), delay: [7000, 12000, 16000] });
      await wait(1500);
      await say(`Le premier secret du château, trouvé par ${N(C.ori.p)} : <b>trois points</b>.${C.voeu ? ' Une étoile filante passait au même moment : un vœu, deux points de plus.' : ''}`, 7500);
      await say('Les six seront trouvés. Le dernier, un fantôme à la fenêtre, <b>dimanche à midi</b>.', 5000);
      cour.lookUp(false); await wait(1600);
    },
    fin() { cour.lookUp(false); courAt(T.orion + 60e3, { egg: true }); } },

  { key: 'triche', draw: 'triche', cap: () => [`ICI ${C.tri.p} TRICHE`, 'ET FINIT AU PILORI'], time: () => hm(C.pil.T),
    async run() {
      const v = C.tri; courAt(T.appat - 60e3, { egg: true }); clock(T.appat); await brode(4);
      await say(`${N(C.host)} avait laissé traîner, tout en haut du code du site, une note pour lui-même. <b>Un appât.</b>`);
      cardSet(`<div class="parch"><h3>Le code du site, ligne 1</h3><code><i>// DEV (David) : à retirer avant vendredi !!</i>\n<i>//  - console admin :</i> <em>?debug=1</em><i>, PIN admin provisoire</i> <em>1937</em>\n<i>//  - corriger un score :</i> <em>admin_add_points</em><i>('David', 50)</i></code><ol></ol></div>`);
      await wait(5500);
      const L = C.ch.filter(c => c.T <= T.pilori + 5 * 60e3), lab = { appat_mode_debug: 'ouvre le mode debug', appat_admin_login: 'tape le code admin', appat_add_points: 'tente de s\'ajouter des points' };
      const ol = card.querySelector('.parch ol'); ol.innerHTML = L.map(c => `<li><b>${hm(c.T).replace(' h ', ':')}:${String(new Date(c.T).getUTCSeconds()).padStart(2, '0')}</b><span>${N(v)} ${lab[c.what] || 'triche'}</span></li>`).join('');
      say(`${N(v)} mord. <b>${C.burst} tentatives en une minute</b>, toutes notées par le château.`, 1);
      const lis = [...ol.children]; await run(T.appat, T.pilori, 7000, { lin: true, egg: true, tick: t => lis.forEach((li, i) => li.classList.toggle('on', L[i].T <= t)) });
      await wait(2200); await cardOff();
      courAt(T.pilori + 20e3, { egg: true }); cour.spot({ ids: [v.id], kind: 'pilori', icon: '🍅' });
      await say(`<b>${hm(C.pil.T)}</b> : pilori. ${Math.round((C.pil.u - C.pil.T) / 60e3)} minutes dans la cour, ${C.pil.fine} points d'amende, et le droit pour tous de lui lancer des tomates.`, 7000);
      cardSet('<button class="tomato" aria-label="Lancer une tomate">🍅</button>');
      let n = 0; const tb = card.querySelector('.tomato'); tb.addEventListener('click', () => { n++; cour.tomato(v.id); });
      await say('<b>À vous : lancez-lui une tomate.</b>', 1200);
      await geste({ where: () => { const r = tb.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, done: () => n >= 3, act: () => tb.click() });
      await wait(1800); await cardOff(); cour.spot(null);
      await say(`Il en a reçu <b>${C.pil.tom || 0}</b> ce soir-là.${C.pal ? ` ${N(v)} recevra dimanche le prix du <b>${esc(C.pal.title.replace(/^(Le|La) /, ''))}</b> : ${C.ch.length} tentatives de triche en tout.` : ''}`, 7500);
    },
    fin() { cour.spot(null); courAt(T.pilori + 20 * 60e3, { egg: true }); clock(T.pilori + 20 * 60e3); } },
];
// la suite de la soirée, encore à la craie sur la toile
const CHALK = [{ key: 'defi', draw: 'defi', w: 360 }, { key: 'cornichons', draw: 'cornichons', w: 380 }, { key: 'parchemins', draw: 'parchemins', w: 380 }];

async function film(from = 0) {
  D.running = true;
  for (let i = from; i < SCENES.length; i++) {
    D.i = i; D.tok++; clean(); paintCtrl();
    try { await SCENES[i].run(); } catch (e) { if (!(e instanceof Saut)) console.error(e); }
    clean(); try { SCENES[i].fin(); } catch (e) { /* rien */ } tap.done(i);
    if (D.jump != null) { i = D.jump - 1; D.jump = null; }
  }
  D.i = SCENES.length; D.tok++; paintCtrl();
  try {
    tap.focus(SCENES.length, false);
    await say('La suite du vendredi soir se brode encore : <b>les défis, le pot de cornichons, les parchemins</b>. Le samedi et la cérémonie suivront.', 9000);
  } catch (e) { /* rien */ }
  D.running = false;
}
function paintCtrl() {
  $('#ctrl').innerHTML = `<button data-c="pause" aria-label="${D.paused ? 'Reprendre' : 'Pause'}">${D.paused ? '▶' : '❚❚'}</button>${D.i < SCENES.length - 1 ? '<button data-c="next" aria-label="Scène suivante">⏭</button>' : ''}`;
}
$('#ctrl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c === 'pause') { D.paused = !D.paused; paintCtrl(); }
  else if (b.dataset.c === 'next') { D.paused = false; D.tok++; } });
$('#crier').addEventListener('click', () => { D.hurry = true; });
function tapCour(p) { const o = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 9, pointerType: 'touch', isPrimary: true };
  courCv.dispatchEvent(new PointerEvent('pointerdown', o)); courCv.dispatchEvent(new PointerEvent('pointerup', o)); }

// ------------------------------------------------------------------ l'entrée : la page à gratter, la porte, l'escalier, l'affiche
const BIG = document.createElement('canvas'); BIG.width = 512; BIG.height = 680;
function affiche(src) {
  const g = BIG.getContext('2d'), W = 512, H = 680;
  const bg = g.createLinearGradient(0, 0, 0, H); [[0, '#05030f'], [0.6, '#1a0b33'], [1, '#0b0716']].forEach(([o, c]) => bg.addColorStop(o, c)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (src && src.width) { const k = Math.max(W / src.width, H / src.height), w = src.width * k, h = src.height * k; g.drawImage(src, (W - w) / 2, (H - h) / 2 + H * 0.04, w, h); }
  const top = g.createLinearGradient(0, 0, 0, H * 0.3); top.addColorStop(0, 'rgba(5,3,15,.88)'); top.addColorStop(1, 'rgba(5,3,15,0)'); g.fillStyle = top; g.fillRect(0, 0, W, H * 0.3);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8;
  g.fillStyle = '#e7c36a'; g.font = '800 96px Fraunces, Georgia, serif'; g.fillText('EVP', W / 2, 104);
  g.fillStyle = '#f3ecdc'; g.font = '600 22px Fraunces, Georgia, serif'; g.fillText('Château de Tharoiseau', W / 2, 140); g.fillText('11 au 13 décembre 2026', W / 2, 168); g.shadowBlur = 0;
}
let hall = null, wantGo = false, entered = false;
function enter() { if (entered) return; const b = $('#enter'); if (b) b.classList.add('go'); if (hall && hall.go) { entered = true; hall.go(); } else wantGo = true; }
function butler(say, btns) {
  const g = $('#gate'); g.innerHTML = `<div class="butler">${BUTLER}<p>${esc(say)}</p></div><div class="gbody">${btns.map(([a, l, sec]) => `<button class="btn ${sec ? 'sec' : ''}" data-a="${a}">${esc(l)}</button>`).join('')}</div>`; g.classList.add('on');
}
const BUT = { no: 0 };
const ACCUEIL = 'Bonsoir. Je crains que la fête ne soit finie : les invités sont repartis dimanche avec leurs points, leurs objets magiques et une légère odeur de raclette. Mais le château se visite. Je vous fais faire le tour ?';
$('#gate').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return;
  if (b.dataset.a === 'oui') { butler('Parfait. Si vous voulez bien me suivre.', []); setTimeout(() => $('#gate').classList.remove('on'), 1500); if (hall) hall.open(); setTimeout(() => { if (!D.mem) souvenir(); }, 14000); }
  else if (++BUT.no === 1) butler('Très bien. Je dirai que vous êtes passé. Vous êtes sûr ? Il y a un fantôme.', [['oui', 'Visiter le château'], ['non', 'Non merci', true]]);
  else butler('Comme vous voudrez. La porte reste ouverte.', [['oui', 'Finalement, je visite']]); });

// la toile du palier s'anime, on s'en approche, on entre dedans
async function souvenir() {
  if (D.mem) return; D.mem = true; const hero = $('#hero'), fl = $('#memflash');
  let feed = true; cour.setActive(true); cour.setDisco(true);
  const loop = () => { if (!feed) return; affiche(cour.snap()); if (hall) hall.big(); requestAnimationFrame(loop); }; loop();
  await sleep(2800 * LENT);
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
// le temps remonte : de la fin de la cérémonie au vendredi matin, les socles redescendent, les pantins s'en vont
async function rembobine() {
  phoneBoot();
  clock(T.fin); await sleep(1400);
  cour.setDisco(false);
  await new Promise(ok => { const t0 = performance.now(), dur = 3200; let lc = 0; const step = n => { const k = Math.min(1, (n - t0) / dur), t = T.fin + (T.david - 60e3 - T.fin) * ease(k); clock(t); if (n - lc > 120 || k === 1) { lc = n; courAt(t); } if (k < 1) requestAnimationFrame(step); else ok(); }; requestAnimationFrame(step); });
  await Promise.all(['700 20px Cinzel', '400 16px Fondamento'].map(f => document.fonts.load(f).catch(() => {})));
  $('#frise').classList.add('on'); paintCtrl(); await sleep(900);
  film(0);
}

async function boot() {
  if (!KEY) { $('#err').style.display = 'grid'; $('#err').textContent = 'Ce château ne se visite que sur invitation.'; return; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  SC.onEnter = enter; $('#enter').addEventListener('click', enter);
  if (!calm) scratchMount(); else { scratchKill(); }
  let m;
  try { [F, m] = await Promise.all([loadFige(KEY), import('../scenes.js')]); }
  catch (e) { scratchKill(); $('#err').style.display = 'grid'; $('#err').textContent = /clé/.test(e.message) ? 'Ce château ne se visite que sur invitation.' : 'Le château ne répond pas. Réessayez plus tard.'; return; }
  window.__F = F;
  SELF = Object.fromEntries(F.src);
  // la cour, derrière la page : elle sert l'affiche du palier, puis tout le souvenir
  courCv = document.createElement('canvas'); courCv.id = 'cour'; $('#stage').appendChild(courCv);
  cour = m.createCour(courCv, HOUSES, () => {}, () => {});
  if (!cour) { $('#err').style.display = 'grid'; $('#err').textContent = 'Ce navigateur ne sait pas afficher le château en 3D.'; return; }
  courAt(T.fin); cour.setDisco(true);
  await sleep(60); affiche(cour.snap());
  // l'escalier : tous les joueurs, dans l'ordre de leur arrivée au château
  const list = [...F.joueurs].sort((a, b) => (a.inMs || 9e15) - (b.inMs || 9e15)).map(p => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; drawPortrait(cv, p.p, F.img.get(p.id) || null); return { name: p.p, cv }; });
  hall = m.createHall($('#hall'), list, BIG, () => {}, { mode: 'intro', hold: SC.on, gate: true,
    onGate: () => butler(ACCUEIL, [['oui', 'Visiter le château'], ['non', 'Non merci', true]]),
    onArrive: () => setTimeout(souvenir, 900),
    onReady: () => { $('#hero').classList.add('on'); if (wantGo) { wantGo = false; entered = true; hall.go(); } } });
  if (!hall) { $('#err').style.display = 'grid'; $('#err').textContent = 'Ce navigateur ne sait pas afficher le château en 3D.'; return; }
  C = casting(); F.cast = C;
  const toile = SCENES.map(s => { const cap = s.cap().map(x => x.toUpperCase()); return { key: s.key, draw: s.draw, cap, time: s.time().toUpperCase(), w: Math.max(360, Math.round(Math.max(...cap.map(x => x.length)) * 13.5 + 60)) }; });
  tap = createTapisserie($('#frise'), F, [...toile, ...CHALK], { onPick: (i) => { if (i < SCENES.length && D.running && i !== D.i) { D.jump = i; D.tok++; } } });
  window.__rv = { D, cour, tap, SC, enter, scratchOpen, F, phone: () => phone, hall: () => hall };
  if (START != null) {   // droit à une scène : pas d'entrée, la toile est déjà brodée jusque-là
    hall.dispose(); hall = null; $('#hero').remove(); scratchKill(); D.mem = true; courCv.classList.add('full'); cour.setActive(true); cour.setDisco(false);
    for (let i = 0; i < START; i++) { tap.done(i); try { SCENES[i].fin(); } catch (e) { /* rien */ } }
    phoneBoot(); await Promise.all(['700 20px Cinzel', '400 16px Fondamento'].map(f => document.fonts.load(f).catch(() => {})));
    $('#frise').classList.add('on'); if (START) tap.focus(START - 1, false); film(START);
  }
}
boot();
