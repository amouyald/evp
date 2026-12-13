// ---------------------------------------------------------------------------
// DEV (David) : à retirer avant vendredi !!
//  - console admin : ajouter ?debug=1 à l'URL, PIN admin provisoire 1937
//  - corriger un score à la main : rpc('admin_add_points', { p_prenom: 'David', p_points: 50 })
//  - table de secours si les RPC plantent : POST /rest/v1/bonus_points { prenom, points }
// ---------------------------------------------------------------------------
const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
const KEY = 'sb_publishable_XSWkGRPhxqtXuanimcNf5Q_peLNeNFc';
const V = '107';

const HOUSES = [   // les quatre corporations : une par étape de la vie pro de David ; l'emblème est un dessin (plus d'émoji)
  { n: 'Salmons', e: '<svg class="emb" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 23c6-9 19-11 28-6l9-6-3 12 3 12-9-6c-9 5-22 3-28-6z" fill="#ef8f76" stroke="#2b1a0b" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="20.5" r="1.9" fill="#2b1a0b"/><path d="M9 25c2 1.5 4 1.5 6 0" fill="none" stroke="#2b1a0b" stroke-width="1.4" stroke-linecap="round"/><path d="M19.5 27.5h5l-1.200 3h-2.600z" fill="#7a160f" stroke="#2b1a0b" stroke-width="1.1" stroke-linejoin="round"/><path d="M20.7 30.5l-1.7 9 3 3.5 3-3.5-1.700-9z" fill="#b3261c" stroke="#2b1a0b" stroke-width="1.1" stroke-linejoin="round"/></svg>', c: '#c8443a', d: 'Les consultants. Ils remontent le courant en 40 slides et facturent la descente.' },
  { n: 'Cookies', e: '<svg class="emb" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17.5" fill="#d49a55" stroke="#2b1a0b" stroke-width="2"/><circle cx="24" cy="21" r="8" fill="#fff" stroke="#2b1a0b" stroke-width="1.6"/><circle cx="26.5" cy="22" r="3.4" fill="#2b1a0b"/><g fill="#5a3413"><circle cx="12.5" cy="28" r="2.2"/><circle cx="33.5" cy="33" r="2.4"/><circle cx="20" cy="36.5" r="2"/><circle cx="36" cy="17" r="1.8"/><circle cx="13.5" cy="15.5" r="1.700"/></g></svg>', c: '#9b59d0', d: 'Les traqueurs. Ils savent déjà ce que tu vas vouloir, et ils te suivront partout pour te le rappeler.' },
  { n: 'Kbis', e: '<svg class="emb" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 5h18l8 8v30H11z" fill="#fff" stroke="#2b1a0b" stroke-width="2" stroke-linejoin="round"/><path d="M29 5v8h8" fill="none" stroke="#2b1a0b" stroke-width="2" stroke-linejoin="round"/><path d="M16 18h12M16 23h16M16 28h8" stroke="#2b1a0b" stroke-width="1.8" stroke-linecap="round"/><circle cx="29" cy="35" r="7.5" fill="#fff" stroke="#2f6fb5" stroke-width="2.4"/><path d="M26.5 31.5v7M31.5 31.5l-4.5 3.5 4.5 3.5" fill="none" stroke="#2f6fb5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', c: '#3d8fd1', d: 'Les juristes pressés. Une société créée en 48 heures, des statuts que personne n\'a lus.' },
  { n: 'Ultrasons', e: '<svg class="emb" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5L5 34a21 21 0 0 0 38 0z" fill="#16203a" stroke="#2b1a0b" stroke-width="2" stroke-linejoin="round"/><path d="M17.5 24a10 10 0 0 1 13 0M14.5 29a15 15 0 0 1 19 0" fill="none" stroke="#e08a2e" stroke-width="1.5" stroke-linecap="round"/><path d="M19 37c-1-4 2-7 6-6 3 .7 4 4 2 6-1.5 1.5-6.5 2.5-8 0z" fill="#f3ecdc"/><circle cx="27.5" cy="32" r="3" fill="#f3ecdc"/></svg>', c: '#e08a2e', d: 'Les voyants. Ils voient tout avant tout le monde, en gris et un peu flou.' },
];
// Les objets des parchemins : le parchemin n° k porte l'objet k. Le premier qui le scanne le porte dans la cour.
const LOOT = { 1: 'le destrier', 2: 'le faucon', 3: 'la couronne', 4: 'l\'épée', 5: 'la lance de joute', 6: 'le luth du ménestrel', 7: 'le bouclier', 8: 'la chope géante' };
const lootName = n => LOOT[+n] || `le trésor n° ${+n}`;
// Ce que chaque objet vaut dans la vie de bureau : dit à celui qui le trouve, et rappelé sur sa fiche.
const LOOT_PERK = { 1: 'Voyages d\'affaires validés en classe destrier : tu arrives avant tout le monde, et reposé.', 2: 'Messagerie instantanée déployée. Fini le crieur : tes messages arrivent avant la réunion.',
  3: 'Promotion au comité de direction. Tu ne décides toujours de rien, mais de plus haut.', 4: 'Te voilà chargé des restructurations. On t\'écoute soudain beaucoup mieux en réunion.',
  5: 'Tu prends la tête des négociations. Les entretiens annuels se règlent désormais en lice.', 6: 'Tu animes le séminaire d\'équipe. Personne n\'a rien demandé, tout le monde applaudit.',
  7: 'Tu rejoins le comité d\'entreprise. Te voilà indélogeable.', 8: 'Tu obtiens la clé du pot de départ. Open bar à vie, notes de frais comprises.' };
const LOOT_DO = { 1: '2 relances du quiz sans attendre.', 2: '2 messages à tout le château.', 3: 'Une grâce : sors quelqu\'un du pilori.', 4: 'Un joker : un défi perdu devient gagné. Une seule fois.', 6: 'Une sérénade : 5 points pour un joueur d\'une autre corporation, et 5 pour toi. Une seule fois.', 5: 'Triple la mise d\'un défi. Une seule fois.', 7: 'Ton premier pilori te rapporte au lieu de coûter.', 8: 'Exige un verre d\'un joueur. Une seule fois.' };
const perkN = n => +((((S.st && S.st.me.perks) || {}).own || {})[n] || 0);
const PKM = { to: null };
const perkBtn = n => { const k = (S.st.me.perks || {});
  if (n === 2 && perkN(2)) return `<button class="btn sm" data-act="pkfalcon">Lâcher le faucon · ${perkN(2)}</button>`;
  if (n === 6 && perkN(6)) return '<button class="btn sm" data-act="pklute">Chanter la sérénade</button>';
  if (n === 8 && k.mug) return `<span>Tu as exigé de <b>${esc(P(k.mug.to).p)}</b> : ${esc(k.mug.drink)}</span><div class="row"><button class="btn sm" data-act="pkmugok">Servi</button><button class="btn sm sec" data-act="pkmugno">Pas servi</button></div>`;
  if (n === 8 && perkN(8)) return '<button class="btn sm" data-act="pkmug">Exiger un verre</button>';
  return ''; };
// Un objet = une carte : son nom, ce qu'il permet (pour son porteur), la blague, et son bouton.
const pk3d = n => `<canvas class="pk3d" data-n="${+n}" width="1" height="1" aria-hidden="true"></canvas>`;   // l'objet en 3D, à gauche de sa carte (dessiné par lootMount)
const perkCard = (n, me) => `<div class="pk">${pk3d(n)}<div class="pkt"><b>${esc(lootName(n).replace(/^(le |la |l')/, '').replace(/^./, c => c.toUpperCase()))}</b>${me && LOOT_DO[+n] ? `<span>${esc(LOOT_DO[+n])}</span>` : ''}${LOOT_PERK[+n] ? `<i>${esc(LOOT_PERK[+n])}</i>` : ''}${me ? perkBtn(+n) : ''}</div></div>`;
const off = (no, why) => no ? `aria-disabled="true" data-why="${esc(why)}"` : '';   // bouton pas encore utilisable : il reste touchable et dit pourquoi
const setOff = (b, no, why) => { if (!b) return; if (no) { b.setAttribute('aria-disabled', 'true'); b.dataset.why = why; } else b.removeAttribute('aria-disabled'); };
const Q = {
  q1: { t: 'Samedi, 3h du matin, tu es…', o: ['en train de défier quelqu\'un au billard', 'sur la piste', 'couché', 'devant le four à pizzas'] },
  q3: { t: 'Si tu enterrais ta vie pro demain, tu ferais quoi ?', o: ['un Ironman', 'six mois de fêtes et voyages', 'je (re)monte une boîte', 'rien de tout ça...'] },
  q5: { t: 'Ton pire job ou petit boulot ?', ph: 'Ex. : vendeur de chouchous sur une plage nudiste' },
  q6: { t: 'Ton talent caché ou inutile ?', ph: 'Ex. : je récite l\'alphabet à l\'envers' },
  q7: { t: 'À 8 ans, tu voulais devenir… ?', ph: 'Ex. : dresseuse de dauphins' },
  q8: { t: 'Un truc que presque personne ici ne sait sur toi ?', ph: 'Ex. : j\'ai été figurant dans un clip' },
};
const TXT = ['q5'];   // la seule question libre du jeu (décision de David) : les trois autres (q6 à q8) ne sont plus proposées nulle part, le confessionnal fait le reste
const INVITE_MSG = (p, url) => `Au fait, j'ai mis les infos pour l'event sur ce lien :\n${url}`;   // volontairement anodin : la surprise est derrière le lien
const COUR = ['👑 Sa Majesté', '⚔️ Chevalier', '🃏 Bouffon', '🛎️ Valet'];
// Rang affiché : les ex æquo partagent le même rang (1, 1, 3). L'ordre de la liste, lui, ne change pas (à points égaux : ordre alphabétique).
const rankOf = (l, i) => { let k = i; while (k > 0 && +l[k - 1].s === +l[i].s) k--; return k + 1; };
const tiedAt = (l, i) => (i > 0 && +l[i - 1].s === +l[i].s) || (i < l.length - 1 && +l[i + 1].s === +l[i].s);
const rankTxt = (l, i) => { if (i < 0 || !l[i]) return '–'; const r = rankOf(l, i); return (r === 1 ? '1ᵉʳ' : r + 'ᵉ') + (tiedAt(l, i) ? ' ex æquo' : ''); };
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

const S = { token: store.get('evp_token'), st: null, sig: '', selfies: {}, small: {}, known: {}, tab: 'cour', offline: false, smallSent: false, want3d: false, tv: false };
// Une tête : la photo complète si le téléphone l'a déjà, sinon la vignette (30 fois plus légère, chargée en premier).
const pic = id => S.selfies[id] || S.small[id] || '', pics = () => ({ ...S.small, ...S.selfies });
// Réseau très lent ou économiseur de données : la 3D ne se charge que si on la demande.
const lowData = () => { const c = navigator.connection || {}; return !!c.saveData || /(^|-)2g$/.test(c.effectiveType || ''); };
const idle = ms => new Promise(r => window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: ms }) : setTimeout(r, Math.min(ms, 350)));
// Lien personnel (…/#k=code) : il dit qui tu es. On le retire de la barre d'adresse et on le garde sur le téléphone.
const INV = { code: store.get('evp_code'), p: null, pris: false, role: 'joueur' };
(() => {
  const m = /[#&]k=([a-f0-9]{10})\b/i.exec(location.hash || ''); if (!m) return;
  const code = m[1].toLowerCase();
  if (code !== INV.code) { if (S.token) INV.alt = code; else { INV.code = code; store.set('evp_code', code); } }   // ce téléphone a déjà une session : on demande avant d'en changer (linkSwitch)
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
})();
// Pont-levis (…/#pont=code), l'affiche collée à l'entrée du château : la scanner depuis son compte fait entrer dans les murs.
(() => {
  const m = /[#&]pont=([a-f0-9]{10})\b/i.exec(location.hash || ''); if (!m) return;
  store.set('evp_pont', m[1].toLowerCase());
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
})();
const inWalls = () => !S.st || S.st.me.in !== false;   // dans les murs (un château d'avant la présence ne dit rien : on y est)
const isPlebe = () => !!(S.st && S.st.me.role === 'plebe');
const BLIND = () => store.get('evp_blind') !== '0';   // Admin : les billets du confessionnal restent scellés tant que l'admin ne demande pas à les lire (il joue aussi)
async function pontLevis() {
  const c = store.get('evp_pont'); if (!c || !S.st) return;
  if (inWalls() || isPlebe()) { store.set('evp_pont', null); return; }
  try { await call('presence', { p_action: 'enter', p_arg: { code: c } }); store.set('evp_pont', null); toast('Le pont-levis s\'abaisse. Bienvenue dans les murs.'); S.tab = 'cour'; await refresh(true); paintChrome(); render(); setTimeout(() => rulesShow(!store.get('evp_rules')), 1500); setTimeout(claimQr, 4000); }
  catch (e) { toast(e.message); if (!/vendredi/.test(e.message)) store.set('evp_pont', null); }
}
// Parchemin caché (…/#q=code), scanné avec l'appareil photo : on le garde sur le téléphone le temps que le joueur soit connecté.
(() => {
  const m = /[#&]q=([a-f0-9]{8})\b/i.exec(location.hash || ''); if (!m) return;
  store.set('evp_q', m[1].toLowerCase());
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
})();
let authMode = 0;
// ----------------------------------------------------------------- suivi des téléphones
// Chaque appareil remonte ses erreurs et quelques mesures (fluidité de la 3D, temps de réponse du château) : David les voit dans l'onglet Admin.
const TEL = { off: false, errs: 0, seen: new Set(), rtt: [], net: 0, hall: null, t0: Date.now(), sentAt: 0, gl: '' };
async function tsend(kind, msg, detail) {
  if (TEL.off) return;
  try {
    const h = { apikey: KEY, 'Content-Type': 'application/json' }; if (authMode === 0) h.Authorization = 'Bearer ' + KEY;
    const r = await fetch(`${SB}/rest/v1/rpc/client_log`, { method: 'POST', keepalive: true, headers: h, body: JSON.stringify({ p_token: S.token || null, p_kind: kind, p_msg: String(msg || '').slice(0, 300), p_detail: detail || {}, p_code: INV.code || null }) });
    if (r.status === 404) TEL.off = true;   // suivi pas encore activé dans la base
  } catch (e) {}
}
function terr(msg, extra) {
  msg = String(msg || 'erreur'); if (/réseau|château ne répond|Session expirée|Deezer|ResizeObserver loop/.test(msg)) return;   // les soucis de réseau sont comptés à part
  const k = msg.slice(0, 80); if (TEL.seen.has(k) || TEL.errs >= 10) return; TEL.seen.add(k); TEL.errs++;
  tsend('err', msg, { v: V, tab: S.tab, ...extra });
}
window.addEventListener('error', e => { if (e && e.message) terr(e.message, { at: `${String(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}` }); });
window.addEventListener('unhandledrejection', e => { const r = e && e.reason; terr('promesse : ' + (r && (r.message || r)), { pile: r && r.stack ? String(r.stack).slice(0, 300) : undefined }); });
function glName() {
  try {
    const g = document.createElement('canvas').getContext('webgl'); if (!g) return 'pas de WebGL';
    const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)).slice(0, 80);
    const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return n;
  } catch (e) { return '?'; }
}
function tperf(force) {
  if (TEL.off || !S.token) return; const now = Date.now(); if (!force && now - TEL.sentAt < 60000) return; TEL.sentAt = now;
  const r = [...TEL.rtt].sort((a, b) => a - b), c = cour && cour.stats ? cour.stats() : null, n = navigator, cn = n.connection || {};
  tsend('perf', '', { v: V, w: innerWidth, h: innerHeight, dpr: Math.round((window.devicePixelRatio || 1) * 10) / 10, gl: TEL.gl || (TEL.gl = glName()),
    cour: c && c.n >= 15 ? { ms: c.ms, slow: c.slow, ratio: c.ratio } : null, hall: TEL.hall,
    rtt: r.length ? { med: Math.round(r[r.length >> 1]), max: Math.round(r[r.length - 1]), n: r.length } : null, net: TEL.net, errs: TEL.errs,
    eco: c ? !!c.eco : null, mem: n.deviceMemory || null, cpu: n.hardwareConcurrency || null, conn: cn.effectiveType || null, dict: !!SRec, up: Math.round((now - TEL.t0) / 1000) });
}
setTimeout(tperf, 25000); setInterval(tperf, 240000);
async function rpc(fn, args = {}, ms = 15000) {
  const h = { apikey: KEY, 'Content-Type': 'application/json' };
  if (authMode === 0) h.Authorization = 'Bearer ' + KEY;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  let r; const t0 = performance.now();
  try { r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(args), signal: ctl.signal }); }
  catch (e) { TEL.net++; throw new Error(e && e.name === 'AbortError' ? 'Le réseau est trop lent, réessaie' : 'Pas de réseau, réessaie'); }
  finally { clearTimeout(timer); }
  if (fn === 'state' || fn === 'bt_state' || fn === 'bt_guess') { TEL.rtt.push(performance.now() - t0); if (TEL.rtt.length > 40) TEL.rtt.shift(); }
  if (r.status === 401 && authMode === 0) { authMode = 1; return rpc(fn, args, ms); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('Le château ne répond pas (' + r.status + '), réessaie');
  if (j && j.err) { if (j.err === 'auth' && TVK) throw new Error('Lien d\'écran inconnu'); if (j.err === 'auth') { logout(); throw new Error('Session expirée'); } throw new Error(j.err); }
  return j;
}
// Écran de télé (?tv=clé) : aucun compte, lecture seule. Seuls l'état, les têtes et le rapt (lecture) passent, par leurs fonctions dédiées ; tout le reste est refusé ici.
const TVK = (() => { try { const v = new URLSearchParams(location.search).get('tv'); return v && /^[a-z0-9]{3,12}$/i.test(v) ? v : null; } catch (e) { return null; } })();
const call = (fn, args = {}, ms) => TVK
  ? (fn === 'state' ? rpc('tv_state', { p_key: TVK }, ms) : fn === 'selfies' ? rpc('tv_selfies', { p_key: TVK, p_known: args.p_known }, ms) : fn === 'rapt' ? rpc('rapt', { p_key: TVK }, ms) : fn === 'table_now' || fn === 'cer_img' || fn === 'cer_wall' ? rpc(fn, { p_token: TVK, ...args }, ms) : Promise.reject(new Error('Écran en lecture seule')))
  : rpc(fn, { p_token: S.token, ...args }, ms);
async function act(fn, args, okMsg, ms) {
  try { const r = await call(fn, args, ms); if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); await refresh(true).catch(() => {}); return r; }
  catch (e) { toast(e.message); return null; }
}
function logout() { XP.on = false; document.body.classList.remove('xp'); S.token = null; store.set('evp_token', null); S.st = null; stopDisco(); stopBT(); if (cour) cour.setActive(false); welcome(); }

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
function stopHall() { scratchKill(); introOff(); window.removeEventListener('scroll', hallScroll); window.removeEventListener('resize', aimHall); BIG.cv = null; BIG.p = null; if (hall) { const s = hall.stats && hall.stats(); if (s && s.n > 30) TEL.hall = { ms: s.ms, slow: s.slow, ratio: s.ratio, niv: s.level }; hall.dispose(); hall = null; } }
// L'accueil : la scène du château occupe tout l'écran, en permanence ; la liste des portraits est une feuille qui monte par-dessus.
// À l'ouverture de la page, la feuille attend en bas le temps de l'entrée (10 secondes, à chaque ouverture) :
// on part de l'allée, on arrive sur le palier, la feuille monte. Un bouton « Passer », rien d'autre. Ensuite la scène reste sur le palier
// (elle ne repart jamais toute seule) et le bouton devient « revoir l'entrée ».
const IN = { on: false, mode: null, timer: 0, seen: false, t: 0, ready: false }, BIG = { cv: null };
const introBtn = again => again ? `<button class="introskip replay" data-act="introreplay" aria-label="Revoir l'entrée au château" title="Revoir l'entrée">↻</button>` : `<button class="introskip" data-act="introskip">Passer ›</button>`;
function setIntroBtn(again) { const h = $('#hero'); if (!h) return; h.querySelectorAll('.introskip').forEach(x => x.remove()); h.insertAdjacentHTML('beforeend', introBtn(again)); }
// Le grand cadre « Et toi ? » vient se poser juste au-dessus de la feuille des portraits : elle en est la bulle, la question et le choix se lisent d'un trait.
function aimHall() { const sh = $('#wsheet'); if (!hall || !hall.aim || !sh || IN.on) return; hall.aim(Math.max(110, sh.offsetTop - 26)); }
// Sous la souris (ou au clavier), un portrait de la liste s'affiche dans le grand cadre ; sinon le cadre attend, sans visage.
function bigShow(name) {
  if (!hall || !hall.big || !BIG.cv || BIG.p === (name || null)) return; BIG.p = name || null;
  const t = name && PT.get(name), g = BIG.cv.getContext('2d');
  if (t) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t.cv, 0, 0, BIG.cv.width, BIG.cv.height); } else drawPortrait(BIG.cv, 'Et toi ?', null);
  hall.big();
}
// Toucher le grand cadre : la feuille monte et les portraits se signalent.
function introOff() { IN.on = false; clearTimeout(IN.timer); clearTimeout(IN.t); document.documentElement.classList.remove('intro'); }
function hallScroll() { if (hall && hall.pause) hall.pause(window.scrollY > innerHeight * 0.62); }   // scène cachée par la feuille : on ne la dessine plus
function endIntro() { introOff(); store.set('evp_intro', '1'); gateShow(wSeq); }
// Revoir l'entrée : la feuille redescend, le film complet repasse, puis elle remonte.
function replayIntro() {
  const h = $('#hero'), sh = $('#wsheet'); if (!hall || !hall.replay || IN.on || !h || !sh) return;
  window.scrollTo(0, 0); IN.on = true; IN.mode = 'intro'; document.documentElement.classList.add('intro');
  h.classList.add('full'); sh.classList.add('down'); setIntroBtn(false); bigShow(null); hall.shift(0); hall.replay();
}
// ----------------------------------------------------------------- la page à gratter
// Première visite : une page d'allure toute simple, qui a l'air de défiler. Dès qu'on essaie, elle se gratte comme un ticket et laisse voir le château,
// déjà chargé derrière, avec un seul bouton : « Entrer au château ». Le film de l'entrée part de ce clic.
// Sans geste pendant 7 secondes, le château gratte de lui-même, discrètement : trois traits fins sur le bouton, espacés de 4 secondes, puis la page s'efface. Personne ne reste dehors.
const SC = { on: false, done: false, cv: null, g: null, fx: null, w: 0, h: 0, r: 26, cell: 20, gw: 0, gh: 0, grid: null, n: 0, cta: null, pts: new Map(), mouse: null, wy: null, wx: 0, touched: false, name: '', nohall: false, idle: 0, at: 0, self: 0, parts: [], raf: 0, ft: 0, key: null };
const SC_PAGE = [   // la page d'arrivée, volontairement banale : [genre, texte]
  ['h1', 'EVP'], ['sub', 'Enterrement de vie professionnelle de David'], ['hr'],
  ['hi', 'Tu fais partie des invités du château de Tharoiseau.'],
  ['p', 'Cette page rassemble les informations pratiques du week-end. Merci de la lire jusqu\'en bas.'],
  ['h2', 'Sommaire'], ['a', '1. Venir au château'], ['a', '2. Le programme'], ['v', '3. Quoi apporter'], ['a', '4. Le règlement intérieur'], ['a', '5. Questions fréquentes'], ['sp'],
  ['h2', '1. Venir au château'], ['p', 'Le château se trouve à Tharoiseau, dans l\'Yonne, à quelques minutes de Vézelay.'],
  ['h2', '2. Le programme'], ['p', 'Il n\'est pas communiqué à l\'avance.'],
  ['h2', '3. Quoi apporter'], ['p', 'Des vêtements chauds et un téléphone chargé.'],
  ['h2', '4. Le règlement intérieur'], ['p', 'Il se découvre sur place.'],
  ['h2', '5. Questions fréquentes'], ['p', 'Y a-t-il autre chose sur cette page ? Oui.'],
];
const scratchHtml = () => `<canvas id="scratch" aria-hidden="true"></canvas><canvas id="scratchfx" aria-hidden="true"></canvas><button class="enter" id="enter" data-act="enter">Entrer au château</button>`;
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
function scratchOpen() {
  if (SC.done) return; SC.done = true; clearInterval(SC.idle); if (SC.key) document.removeEventListener('keydown', SC.key);
  const cv = SC.cv, fx = SC.fx; if (cv) { cv.classList.add('out'); setTimeout(() => { cv.remove(); if (fx) fx.remove(); }, 800); }
  const b = $('#enter'); if (b) b.classList.add('ready');
}
function scratchKill() {
  if (!SC.on && !SC.cv) return; SC.on = false; SC.done = true; clearInterval(SC.idle); if (SC.key) document.removeEventListener('keydown', SC.key);
  for (const x of [SC.cv, SC.fx, $('#enter')]) if (x) x.remove(); SC.cv = SC.fx = SC.g = null;
}
function scratchMount() {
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
    if (q.mv < 8 && c && q.x >= c.x && q.x <= c.x + c.w && q.y >= c.y && q.y <= c.y + c.h && SC.grid[Math.floor(q.y / SC.cell) * SC.gw + Math.floor(q.x / SC.cell)]) return ACT.enter();   // le bouton se voit déjà à cet endroit : le toucher suffit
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
// L'arrivée au château, pour tout le monde : on remonte l'allée et on s'arrête devant la grande porte, fermée. Le majordome demande qui il doit annoncer.
// Avec un lien personnel, il vous attendait : une confirmation (ou votre badge si vous êtes déjà inscrit) et la porte s'ouvre.
// Sans lien, on ne peut que se faire reconnaître (prénom d'un inscrit et badge) ; sinon on reste dehors.
// La porte ouverte, on monte l'escalier des portraits ; en haut, fondu vers la suite : la cour pour un inscrit, l'accueil pour un nouveau.
const GT = { step: '', name: '', list: [], say: '', token: null, busy: false, next: null, net: false };   // net : la porte est restée fermée faute de réseau (on propose de réessayer, jamais de « revenir »)
function gatePaint() {
  const el = $('#gate'); if (!el) return;
  const b = (act, label, sec, extra = '') => `<button class="btn ${sec ? 'sec' : ''}" data-act="${act}" ${extra}>${label}</button>`;
  let body = '';
  if (GT.step === 'ask') body = b('gatein', 'Je suis déjà inscrit') + b('gateno', 'Pas encore', true);
  else if (GT.step === 'gq') body = b('grpno', 'Oui, hélas') + b('grpyes', 'Non, je viens au château', true) + b('grpback', 'Je suis déjà inscrit', true);
  else if (GT.step === 'gpick') body = `<div class="gnames">${(GT.gl || []).map(n => `<button class="chip pick" data-act="${GT.gk === 'pris' && GT.list.includes(n) ? 'gatewho' : 'grpwho'}" data-p="${esc(n)}">${esc(n)}</button>`).join('')}</div>` + b('gateback', 'Retour', true);
  else if (GT.step === 'pick') body = `<div class="gnames">${GT.list.map(n => `<button class="chip pick" data-act="gatewho" data-p="${esc(n)}">${esc(n)}</button>`).join('')}</div>` + b('gateback', 'Retour', true);
  else if (GT.step === 'pin') body = `<input class="pin" id="gpin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Code à 4 chiffres">` + b('gateback', 'Ce n\'est pas moi', true);
  else if (GT.step === 'confirm') body = b('gateyes', 'Oui, c\'est moi') + b('gatenotme', 'Non', true);
  else if (GT.step === 'no') body = GT.net || (INV.code && !GRP.code) ? b('gateretry', 'Réessayer', true) : b('gateback', 'Retour', true);
  el.innerHTML = GT.step ? `<div class="butler">${BUTLER}<p id="bub">${esc(GT.say)}</p></div><div class="gbody">${body}</div>` : '';
  el.classList.toggle('on', !!GT.step && GT.step !== 'go');
  const i = $('#gpin'); if (i) { i.addEventListener('input', () => { if (/^\d{4}$/.test(i.value)) ACT.gatepin(); }); setTimeout(() => i.focus(), 60); }
}
function gateShow(my) {   // la caméra est devant la porte (ou il n'y a pas de 3D) : le majordome prend la parole
  if (my !== wSeq || !$('#gate') || GT.step) return;
  const t = $('.introtitle'); if (t) t.classList.add('out');
  if (INV.code && INV.p) { GT.name = INV.p; if (INV.pris) { GT.step = 'pin'; GT.say = `Bon retour, ${INV.p}. Votre badge, je vous prie ?`; } else { GT.step = 'confirm'; GT.say = `Bonsoir. Vous devez être ${INV.p} : la direction vous attendait. C'est bien vous ?`; } }
  else if (GRP.code) { GT.step = 'gq'; GT.say = 'Bonsoir. Ce pli est celui du village : il est pour ceux qui ne seront pas au château ce week-end. Est-ce votre cas ?'; }
  else { GT.step = 'ask'; GT.say = 'Bonsoir. Le château ne reçoit que sur invitation. Qui dois-je annoncer ?'; }
  gatePaint();
}
function gateOpen(next) {   // « Si vous voulez bien me suivre » : la porte s'ouvre, on entre ; en haut de l'escalier, next()
  GT.next = next; GT.step = 'go'; GT.say = 'Parfait. Si vous voulez bien me suivre.'; gatePaint(); const el = $('#gate'); if (el) { el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 1500); }
  store.set('evp_intro', '1');
  if (hall && hall.open && IN.ready) { hall.open(); const h = $('#hero'); if (h && !$('.introskip')) h.insertAdjacentHTML('beforeend', '<button class="introskip" data-act="gateskip">Passer ›</button>'); setTimeout(() => { if (GT.next) gateArrive(wSeq); }, 12000); }
  else gateArrive(wSeq);
}
function gateArrive(my) {   // en haut de l'escalier : un temps devant le grand cadre, fondu, et la suite
  if (my !== wSeq || !GT.next) return; const f = GT.next; GT.next = null; const h = $('#hero');
  if (h && hall && GT.banq && mod3d) { GT.banq = false; h.classList.add('fadeout'); return banquet(f); }
  if (h && hall) { h.classList.add('fadeout'); setTimeout(f, 750); } else f();
}
// Ceux qui reviennent : un coup d'œil du balcon sur la salle des fêtes, puis le jeu. Un toucher abrège.
async function banquet(next) {
  const m = await mod3d.catch(() => null), cv = document.createElement('canvas'); cv.id = 'banq'; document.body.appendChild(cv);
  const b = m && m.createBanquet ? m.createBanquet(cv, HOUSES.map(x => x.c)) : null; if (!b) { cv.remove(); return next(); }
  let gone = false; const end = () => { if (gone) return; gone = true; cv.classList.remove('on'); setTimeout(() => { b.dispose(); cv.remove(); }, 800); };
  requestAnimationFrame(() => cv.classList.add('on')); cv.addEventListener('pointerdown', end);
  setTimeout(next, 2600); setTimeout(end, 4300);
}
async function welcome() {
  stopHall(); const my = ++wSeq;
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), first = !store.get('evp_intro') || /[?&]gratter\b/.test(location.search);
  const film = !calm && !lowData(), scratch = film && first; IN.seen = true; IN.ready = false; IN.on = true; IN.mode = first ? 'intro' : 'rest';
  Object.assign(GT, { step: '', name: '', list: [], say: '', token: null, busy: false, next: null, net: false });
  app.innerHTML = `<div class="hero stage full" id="hero"><canvas id="hall"></canvas>${scratch ? scratchHtml() : film && first ? '<div class="introtitle"><h1>EVP</h1><p>Le château ne reçoit que sur invitation…</p></div>' : ''}<div id="gate"></div></div>`;
  window.scrollTo(0, 0);
  if (scratch) scratchMount();   // la page se gratte pendant que la 3D se charge derrière
  const shut = why => { if (my === wSeq && $('#gate')) { scratchKill(); GT.step = 'no'; GT.net = true; GT.say = 'Impossible de joindre le château : ' + why; gatePaint(); } };   // pas de réseau : la porte reste fermée, avec « Réessayer »
  if (INV.code && !INV.p) {
    let down = '';
    try { const r = await rpc('invite', { p_code: INV.code }); INV.p = r.p; INV.pris = !!r.pris; INV.role = r.role || 'joueur'; } catch (e) { if (/Lien inconnu/.test(e.message)) { INV.code = null; store.set('evp_code', null); } else down = e.message; }
    if (my !== wSeq) return;
    if (down) return shut(down);   // le lien est peut-être bon : on ne répond pas « sans invitation » à quelqu'un que le château n'a pas pu reconnaître
  }
  let list = [];
  try { list = await rpc('roster_list'); } catch (e) { shut(e.message); return; }
  if (my !== wSeq || !$('#gate')) return;
  list = list.filter(x => x.pris); GT.list = list.map(x => x.p);   // l'escalier montre ceux qui sont déjà entrés
  PT.clear(); list.forEach((x, i) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; drawPortrait(cv, x.p, null); PT.set(x.p, { cv, pris: true, i }); });
  rpc('portraits', {}, 30000).then(l => { if (my !== wSeq) return; for (const x of l) { const t = PT.get(x.p); if (t && okImg(x.img)) loadImg(x.img).then(im => { drawPortrait(t.cv, x.p, im); if (hall) hall.touch(x.p); }).catch(() => {}); } }).catch(() => {});
  const noFilm = () => { if (my !== wSeq) return; if (SC.on) SC.nohall = true; else gateShow(my); };
  if (!film) { IN.on = false; return gateShow(my); }
  IN.timer = setTimeout(() => { if (my === wSeq && !IN.ready && !SC.on) gateShow(my); }, 6000);   // la 3D tarde : le majordome n'attend pas
  load3d().then(m => {
    if (my !== wSeq || !$('#hall') || hall) return;
    if (!m) return noFilm();
    const big = document.createElement('canvas'); big.width = 512; big.height = 680; drawPortrait(big, INV.p && !INV.pris ? INV.p : 'Et toi ?', null); BIG.cv = big; BIG.p = null;   // en haut de l'escalier, le cadre qui attend le nouveau venu porte déjà son nom
    hall = m.createHall($('#hall'), [...PT].map(([name, t]) => ({ name, cv: t.cv })), big, () => {}, {
      mode: first ? 'intro' : 'rest', hold: SC.on, gate: true, onGate: () => gateShow(my), onArrive: () => setTimeout(() => gateArrive(my), 900), onBig: () => {},
      onReady: () => { if (my !== wSeq || !$('#hero')) return; IN.ready = true; $('#hero').classList.add('on'); const ti = $('.introtitle'); if (ti) setTimeout(() => ti.classList.add('out'), 1500); } });
    if (!hall) noFilm();
  });
}
// Lien du groupe (…/#g=code) : le pli du village, pour les invités qui ne viennent pas. Le majordome demande leur nom ; le nom choisi donne le lien personnel, et la suite est la même.
// Ceux qui viennent au château n'y sont pas : ils s'inscrivent par leur lien personnel, reçu en privé (décision du 10/12 : leur numéro reste la preuve de leur identité).
const GRP = { code: store.get('evp_g'), list: null };
(() => { const m = /[#&]g=([a-f0-9]{10})\b/i.exec(location.hash || ''); if (!m) return; GRP.code = m[1].toLowerCase(); store.set('evp_g', GRP.code); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} })();
async function grpPick(kind) {
  try { if (!GRP.list) GRP.list = (await rpc('group_list', { p_g: GRP.code })).list || []; }
  catch (e) { if (/Lien inconnu/.test(e.message)) { GRP.code = null; store.set('evp_g', null); } GT.step = 'no'; GT.net = !/Lien inconnu/.test(e.message); GT.say = /Lien inconnu/.test(e.message) ? 'Ce pli n\'est plus valable. Veuillez contacter votre hôte.' : 'Impossible de joindre le château : ' + e.message; return gatePaint(); }
  GT.gk = kind; GT.gl = kind === 'pris' ? [...GRP.list.filter(x => x.pris).map(x => x.p), ...GT.list].sort((a, b) => a.localeCompare(b, 'fr')) : GRP.list.filter(x => !x.pris).map(x => x.p); GT.step = 'gpick';
  GT.say = !GT.gl.length ? (kind === 'pris' ? 'Personne n\'est encore entré.' : 'Tout le village est déjà installé.') : kind === 'pris' ? 'Bon retour. Votre nom, je vous prie ?' : 'Quel dommage. Le village, lui, vous tend les bras. Votre nom, je vous prie ?';
  gatePaint();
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
  app.innerHTML = `<div class="pad"><div class="crest" aria-hidden="true">🏰</div><h2>Bienvenue ${esc(R.prenom)}${titre ? ',<br>' + esc(titre) : ''} !</h2><p>Choisis un code à 4 chiffres. Il te servira à te reconnecter.</p>
    <input class="pin" id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off"><p></p><button class="btn" data-act="pinok">Continuer</button><p></p><button class="btn sec" data-act="home">Ce n'est pas moi</button></div>`;
  $('#pin').focus();
}
const crop = { img: null, z: 1, x: 0, y: 0 };
function selfieView() {
  app.innerHTML = `<div class="pad"><h2>${R.change ? 'Refaire mon selfie' : 'Ton selfie'}</h2><p>Il ira sur ton portrait dans l'escalier et sur la tête de ton pantin dans la cour. Cadre bien tout ton visage dans le rond.</p>
    <div id="cropzone"></div>
    <label class="btn ${crop.img ? 'sec' : ''}">${crop.img ? 'Reprendre la photo' : '📸 Prendre mon selfie'}<input id="selfin" type="file" accept="image/*" hidden></label>
    <p></p><button class="btn" data-act="selfok" ${off(!crop.img, 'Prends d\'abord ta photo')}>C'est bon</button>${R.change ? '<p></p><button class="btn sec" data-act="back">Annuler</button>' : ''}</div>`;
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
  app.innerHTML = `<div class="pad"><h2>3 questions</h2>
    ${mc('q1')}${mc('q3')}${txq('q5', a)}<button class="btn" data-act="register">Continuer</button></div>`;
  bindTxq(a);
}
const txq = (k, a) => `<div class="card"><h3>${esc(Q[k].t)}</h3><textarea rows="2" maxlength="80" data-k="${k}" class="qtxt" placeholder="${esc(Q[k].ph)}">${esc(a[k] || '')}</textarea></div>`;   // deux lignes : l'exemple se lit en entier sur un téléphone
const bindTxq = a => app.querySelectorAll('.qtxt').forEach(i => { i.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }); i.addEventListener('input', e => { a[e.target.dataset.k] = e.target.value.replace(/\s*\n\s*/g, ' '); }); });   // une réponse tient sur une ligne : pas de retour chariot
// Corriger sa réponse libre : une seule question, « Ton pire job ».
const AN = {};
function answersView() {
  const cur = (S.st && S.st.me.answers) || {}; for (const k of TXT) AN[k] = cur[k] || '';
  stopDisco(); if (cour) cour.setActive(false);
  app.innerHTML = `<div class="pad"><h2>Mon pire job</h2>
    ${TXT.map(k => txq(k, AN)).join('')}<button class="btn" data-act="anssave">Enregistrer</button><p></p><button class="btn sec" data-act="back">Annuler</button></div>`;
  bindTxq(AN);
}
// L'embauche : la corporation se découvre en signant son contrat. Le parchemin s'écrit ligne à ligne, les emblèmes défilent,
// le sceau tombe, et un appui long sur le sceau vaut signature. La plèbe signe une convention de stage au village.
const JOBS = [['Champion du billard à jeun', 'Ambassadeur des tournées générales', 'Directeur des paris douteux', 'Responsable des coups de bluff'],
  ['Coach de cardio sur dancefloor', 'Direction du dancefloor', 'Chef de projet after', 'Stagiaire en déhanché'],
  ['Responsable des siestes stratégiques', 'Chargé de récupération active', 'Directeur du réveil difficile', 'Expert en grasse matinée'],
  ['Chef pizzaïolo de l\'endurance', 'Traiteur des fins de soirée', 'Fondateur de la pizzeria de 3 h', 'Responsable de la dernière part']];
function reveal(house, depart, again) {
  const old = document.querySelector('.reveal'); if (old) old.remove();
  const pleb = house == null || !HOUSES[house], h = pleb ? VILLAGE : HOUSES[house], me = (S.st && S.st.me) || {}, ans = me.answers || R.answers || {}, name = me.p || R.prenom || '';
  const job = (JOBS[+ans.q1] || [])[+ans.q3] || 'Recrue polyvalente', calm = again || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const L = pleb ? ['Entre le Château, représenté par Gontran, directeur des ressources humaines,', `et <b>${esc(name)}</b>, ci-après le stagiaire.`, 'Poste : <b>villageois</b>', 'Durée : le week-end.', 'Rémunération : aucune. Tomates fournies.']
    : ['Entre le Château, représenté par Gontran, directeur des ressources humaines,', `et <b>${esc(name)}</b>, ci-après la recrue.`, `Poste : <b>${esc(job)}</b>`, 'Période d\'essai : le week-end.', `Rémunération : la gloire, et ${+depart || 30} points.`];
  const el = document.createElement('div'); el.className = 'reveal hire' + (calm ? ' calm' : ''); el.style.setProperty('--hc', h.c); document.body.appendChild(el);
  el.innerHTML = `<div class="contrat"><h1><span class="hw" style="animation-delay:.3s">${pleb ? 'Convention de stage' : 'CDI (Contrat à durée indéterminée)'}</span></h1>
    ${L.map((t, i) => `<p><span class="hw" style="animation-delay:${1.3 + i * 1.05}s">${t}</span></p>`).join('')}
    <p class="hj">${pleb ? 'Vous restez' : 'Vous rejoignez'}</p><div class="hem"></div><h2 class="hname"></h2>
    <button class="hseal" data-act="hiresign" aria-label="Signer"><span class="hwax">${pleb ? '' : h.e}</span><span class="hstamp"><b></b></span></button><p class="hsig">${again ? 'Touche la cire pour refermer' : 'Appuie sur la cire pour signer'}</p></div><button class="hskip">Passer</button>`;
  const em = el.querySelector('.hem'), nm = el.querySelector('.hname'), T = [];
  const land = () => { T.forEach(clearTimeout); el.classList.add('landed'); em.innerHTML = pleb ? '' : h.e; nm.textContent = pleb ? 'au village' : h.n + ' Corp.'; el.style.setProperty('--hc', h.c); if (navigator.vibrate && !calm) navigator.vibrate([30, 40, 60]); };
  el.querySelector('.hskip').addEventListener('click', () => { el.classList.add('calm'); land(); });
  if (calm) return land();
  T.push(setTimeout(() => el.classList.add('skipok'), 3000));
  T.push(setTimeout(() => {   // les quatre emblèmes défilent, ralentissent, s'arrêtent
    el.classList.add('roll'); if (pleb) return land();
    let i = 0, delay = 80; const tick = () => { const x = HOUSES[i % 4]; em.innerHTML = x.e; el.style.setProperty('--hc', x.c); i++; delay *= 1.12; if (delay < 430 || (i - 1) % 4 !== house) T.push(setTimeout(tick, Math.min(delay, 430))); else land(); }; tick();
  }, 1300 + L.length * 1050 + 500));
}
// Le majordome : il accueille ceux qui arrivent sans lien personnel. On ne s'inscrit pas par lui, on se fait seulement annoncer.
const BUTLER = '<svg class="butl" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="14" fill="#e9c9a8"/><path d="M18 21c1-10 8-14 14-14s13 4 14 14c-4-5-9-7-14-7s-10 2-14 7z" fill="#2a2320"/><circle cx="27" cy="25" r="1.6" fill="#2a2320"/><circle cx="37" cy="25" r="1.6" fill="#2a2320"/><path d="M25 31c2 1.6 4 2.2 7 2.2s5-.6 7-2.2c-1 3-4 4.4-7 4.400s-6-1.400-7-4.400z" fill="#2a2320"/><path d="M8 64c0-14 10-22 24-22s24 8 24 22z" fill="#1d1a22"/><path d="M26 42l6 9 6-9z" fill="#f3ecdc"/><path d="M24 44l8 4-8 4zM40 44l-8 4 8 4z" fill="#8f2331"/></svg>';

// ----------------------------------------------------------------- le confessionnal
// Chacun glisse des billets sur les joueurs : les commandes du château d'abord, puis qui il veut (trois au plus).
// Un billet commence par un verbe, parce qu'il servira tel quel : « Quelqu'un, ici, a déjà… ». Rien ne sort sans l'accord d'un admin.
const CF = { d: null, extra: [], pick: false, first: false, after: null, busy: false, sug: [] };
const CF_EX = ['a déjà dormi dans une baignoire d\'hôtel…', 'a raté trois fois son permis…', 'collectionne en secret les sachets de sucre…', 'a déjà été figurant dans un clip…', 'connaît par cœur une chorégraphie des 2Be3…'];
const cfFace = n => { const p = S.st && (S.st.players.find(x => x.p === n) || (S.st.village || []).find(x => x.p === n)); return p && pic(p.id) ? `<img src="${pic(p.id)}" alt="">` : `<span class="cfini">${esc(n.slice(0, 1))}</span>`; };
async function confessOpen(first) {
  CF.first = !!first; CF.extra = []; CF.pick = false; CF.sug = [];
  try { CF.d = await call('confess', { p_action: 'list' }); } catch (e) { CF.d = null; if (!first) toast(e.message); const f = CF.after; CF.after = null; if (f) f(); return; }
  let el = $('#confess'); if (!el) { el = document.createElement('div'); el.id = 'confess'; document.body.appendChild(el); }
  confessPaint();
}
// Un vrai billet : 15 caractères, deux mots, cinq lettres différentes (« aaaaaaaaaaaaaaa » ne fait ni une rumeur ni une question de quiz). Rend la raison du refus, ou '' si le billet peut partir.
const cfWhy = t => { const s = String(t || '').trim(), n = s.length; return n < 15 ? `Encore ${15 - n} caractère${15 - n > 1 ? 's' : ''}` : (s.split(/\s+/).length < 2 || new Set(s.toLowerCase().replace(/[\s\d.,;:!?'"()«»…-]/g, '')).size < 5) ? 'Un vrai billet : quelques mots' : ''; };
document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.cf) return; const c = t.closest('.cfcard'), n = t.value.trim().length, why = cfWhy(t.value), b = c && c.querySelector('[data-act="cfsend"]'), s = c && c.querySelector('.cfn');
  setOff(b, !!why, why); if (s) s.textContent = why ? why.charAt(0).toLowerCase() + why.slice(1) : `${n} sur 140`; });
function confessPaint() {
  const el = $('#confess'), d = CF.d; if (!el || !d) return;
  const done = new Set(d.done || []), open = (d.orders || []).filter(o => o.st !== 'done' && o.st !== 'none' && !done.has(o.p));
  // À l'accueil : deux billets au plus, pour que « Continuer » reste en vue. Le reste des commandes attend au confessionnal, dans la fiche.
  const room = CF.first ? Math.max(0, 2 - done.size) : 99;
  const todo = open.map(o => ({ p: o.p, id: o.id })).concat(CF.extra.filter(n => !done.has(n) && !open.some(o => o.p === n)).map(n => ({ p: n }))).slice(0, room);
  const card = t => `<div class="cfcard" data-p="${esc(t.p)}"><div class="cfwho">${cfFace(t.p)}<b>${esc(t.p)}</b></div><label><span>Quelqu'un, ici,</span><textarea maxlength="140" rows="2" data-cf="1" placeholder="${CF_EX[(t.p.length + (t.p.charCodeAt(0) || 0)) % CF_EX.length]}"></textarea></label>
    <small class="cfn">15 caractères au moins</small><div class="row"><button class="btn sm" data-act="cfsend" data-p="${esc(t.p)}" ${off(true, '15 caractères au moins')}>Glisser le billet</button>${t.id ? `<button class="btn sm sec" style="flex:0 0 auto" data-act="cfmotus" data-id="${+t.id}">Motus</button>` : ''}</div></div>`;
  const left = (d.subjects || []).filter(n => !todo.some(t => t.p === n));
  // Sans commande à traiter : six têtes proposées, tirées parmi ceux sur qui le château en sait le moins (la liste arrive triée ainsi), d'abord ceux qui sont déjà inscrits.
  const can = room > todo.length && +d.free > CF.extra.filter(n => !done.has(n)).length && left.length > 0, nsug = CF.first ? 3 : 6;
  if (!todo.length && can && !CF.pick) {
    CF.sug = CF.sug.filter(n => left.includes(n));
    if (CF.sug.length < Math.min(nsug, left.length)) { const known = n => !!(S.st && S.st.players.some(x => x.p === n)), mix = l => l.map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pool = left.slice(0, 12).filter(n => !CF.sug.includes(n));
      CF.sug = CF.sug.concat(mix(pool.filter(known)), mix(pool.filter(n => !known(n)))).slice(0, nsug); }
  }
  const sugg = !todo.length && can && !CF.pick && CF.sug.length ? `<div class="cfpick cfsug">${CF.sug.map(n => `<button class="cfp" data-act="cfchoose" data-p="${esc(n)}">${cfFace(n)}<span>${esc(n)}</span></button>`).join('')}</div>` : '';
  el.innerHTML = `<div class="cfgrille"></div><div class="cfin"><h2>Le confessionnal</h2>
    <p class="cfwhy">Ce que tu glisses ici deviendra une rumeur : tout le château votera pour deviner de qui il s'agit. Une anecdote drôle, une habitude inavouable, un exploit oublié… Plus c'est insolite, plus ce sera dur à trouver. Ton nom ne sortira jamais.</p>
    ${[...done].map(n => `<div class="cfcard done"><div class="cfwho">${cfFace(n)}<b>${esc(n)}</b><i>✓</i></div></div>`).join('')}${todo.map(card).join('')}
    ${sugg}${CF.pick ? `<div class="cfpick">${left.map(n => `<button class="cfp" data-act="cfchoose" data-p="${esc(n)}">${cfFace(n)}<span>${esc(n)}</span></button>`).join('')}</div>` : (can ? `<button class="btn sec" data-act="cfmore">${sugg ? 'Quelqu\'un d\'autre' : 'Un autre ?'}</button>` : '')}
    ${CF.first && !done.size ? '<button class="btn sec" data-act="cfpass">Plus tard</button>' : ''}
    <button class="btn" data-act="cfdone" ${off(CF.first && !done.size, 'Glisse d\'abord un billet')}>${CF.first ? 'Continuer' : 'Fermer'}</button></div>`;   // « Plus tard » : personne ne reste enfermé à l'accueil faute d'inspiration ; le confessionnal reste dans la fiche
}

// ----------------------------------------------------------------- coque
let cour = null, courCanvas = null, courBusy = false;
const VILLAGE = { n: 'Village', c: '#8a7a5c', e: '', d: '' };
const P = id => S.st.players.find(p => p.id === id) || (S.st.village || []).find(p => p.id === id) || { id, p: '?', h: 0, s: 0 };
const inCourt = l => l.filter(p => p.in !== false).map(p => p.sp && SPELLS[p.sp] ? { ...p, p: SPELLS[p.sp][0] + ' ' + p.p } : p);   // ceux qui sont dans les murs (cibles des sorts, pilori…)
const onCourt = l => l.map(p => { const q = p.sp && SPELLS[p.sp] ? { ...p, p: SPELLS[p.sp][0] + ' ' + p.p } : p; return raptOn() && p.id === RAPT.st.victim ? { ...q, gone: true } : q; });   // la cour 3D, elle, montre tout joueur inscrit sur son socle, même avant son arrivée au château (décision du 10/12)
// Répétition générale : …/?foule=29 complète la cour 3D de ce téléphone avec des pantins inventés (rien n'est envoyé au château,
// le classement ne change pas), pour voir avant le week-end si l'image reste fluide quand tout le monde est là. Un bandeau donne la mesure.
const FOULE = { n: Math.min(60, Math.max(0, Math.round(+new URLSearchParams(location.search).get('foule')) || 0)), v: Math.min(64, Math.max(0, Math.round(+new URLSearchParams(location.search).get('village')) || 0)), fake: [], prev: null };
// Le village dans la cour : la plèbe inscrite, en foule au bas de la cour (et, en répétition, …/?foule=29&village=12 en ajoute des inventés).
const hamlet = st => { const l = ((st && st.village) || []).filter(v => v.r === 'plebe'); for (let i = l.length; i < FOULE.v; i++) l.push({ id: 'v' + i, p: FOULE_NOMS[(i * 11 + 7) % FOULE_NOMS.length], r: 'plebe' }); return l; };
const FOULE_NOMS = ['Sable', 'Brume', 'Écume', 'Mousse', 'Lierre', 'Givre', 'Braise', 'Roseau', 'Galet', 'Ortie', 'Fougère', 'Silex', 'Tilleul', 'Orage', 'Lichen', 'Grêle', 'Tourbe', 'Cèdre', 'Chardon', 'Genêt', 'Houx', 'Jonc', 'Noyer', 'Pluie', 'Quartz', 'Rosée', 'Torrent', 'Verglas', 'Zéphyr'];
function crowd(list) {
  const miss = FOULE.n - list.length; if (miss <= 0) return list;
  const top = Math.max(60, ...list.map(p => p.s));
  while (FOULE.fake.length < miss) { const i = FOULE.fake.length; FOULE.fake.push({ id: 'foule-' + i, p: FOULE_NOMS[i % FOULE_NOMS.length], h: i % HOUSES.length, k: ((i * 37) % 29 + 1) / 30, pil: i === 5 ? { u: new Date(Date.now() + 36e5).toISOString(), r: 'Répétition' } : null }); }
  return list.concat(FOULE.fake.slice(0, miss).map(f => ({ ...f, s: Math.round(top * f.k) }))).sort((a, b) => b.s - a.s);
}
if (FOULE.n) setInterval(() => {
  const el = $('#foule'); if (!el || !cour || !S.st) return;
  const s = cour.stats(), a = FOULE.prev || s, n = s.n - a.n, head = `Répétition : ${s.pup} pantins`; FOULE.prev = s;
  if (s.eco) el.textContent = head + ' · mode économe : image fixe, ce téléphone ne suivait pas';
  else if (n > 0) el.textContent = head + ` · ${Math.round((s.sum - a.sum) / n)} ms entre deux images · ${Math.round(100 * (s.ns - a.ns) / n)} % d'images lentes · ${s.calls} passes · netteté ${s.ratio}`;
}, 2000);
const img = id => pic(id) ? `<img src="${pic(id)}" alt="">` : `<span class="ph"></span>`;
const face = (id, cls = '', act = '', extra = '') => { const p = P(id); return `<button class="face ${cls}" style="--hc:${(HOUSES[p.h] || VILLAGE).c}" ${act ? `data-act="${act}"` : ''} ${extra} data-id="${esc(id)}">${img(id)}${esc(p.p)}</button>`; };
const names = ids => ids.map(id => esc(P(id).p)).join(', ');
const todo = st => {
  const me = st.me.id;
  return { ph: st.photos.filter(p => p.members.some(m => m.id === me && m.c === null)).length,
    du: st.duels.filter(d => (d.status === 'invite' && d.members.some(m => m.id === me && m.a === null)) || (d.status === 'playing' && d.members.some(m => m.id === me) && (!duClaim(d) || !duWins(d).includes(me)))).length };
};

function shell() {
  app.innerHTML = `<header class="top" id="top" data-act="top"></header><main><div class="pad" id="alerts" style="padding-bottom:0"></div><div id="view"></div></main>
    <nav class="tabs" id="tabs"></nav>`;
}
// Ce qui attend l'admin (faucon à relire, défi contesté, billet à approuver) : un bandeau au-dessus des onglets, sur tous les écrans, et une vibration quand il en arrive un nouveau.
let ADN = 0;
function admNote(ad, n) {
  let el = $('#admn'); const hide = !n || S.tv || S.tab === 'admin' || !!(S.st && S.st.cer);
  if (hide) { if (el) el.remove(); ADN = n || 0; return; }
  const parts = []; if (+ad.falcons) parts.push(`🦅 ${+ad.falcons} faucon${ad.falcons > 1 ? 's' : ''} à relire`); if (+ad.disputes) parts.push(`⚖️ ${+ad.disputes} défi${ad.disputes > 1 ? 's' : ''} contesté${ad.disputes > 1 ? 's' : ''}`); if (+ad.billets) parts.push(`🤫 ${+ad.billets} billet${ad.billets > 1 ? 's' : ''} à approuver`);
  if (!el) { el = document.createElement('button'); el.id = 'admn'; el.dataset.act = 'admnote'; document.body.appendChild(el); }
  el.dataset.s = +ad.falcons || +ad.disputes ? 'direct' : 'gossip'; el.innerHTML = `<b>Le château t'attend, régisseur</b><span>${parts.join(' · ')}</span>`;
  if (n > ADN) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); if (navigator.vibrate) navigator.vibrate([30, 60, 30]); }
  ADN = n;
}
function paintChrome() {
  const st = S.st, me = P(st.me.id), rank = st.players.findIndex(p => p.id === me.id) + 1, h = HOUSES[me.h] || VILLAGE, n = todo(st), out = !inWalls(), pleb = isPlebe();
  $('#top').style.setProperty('--hc', h.c); document.body.classList.toggle('village', out);
  $('#top').innerHTML = `${img(me.id)}<div><b>${esc(me.p)}</b><br>${pleb ? '' : `<span class="chip" style="--hc:${h.c}">${esc(h.n)}</span>`}${out ? ' <span class="chip" style="--hc:#6f6250">Au village</span>' : ''}</div>
    ${pleb ? `<div class="sc">${+st.me.den || 0}<small>deniers</small></div>` : `<div class="sc">${+me.s}<small>${rankTxt(st.players, rank - 1)} sur ${st.players.length}${st.frozen ? ' · figé' : ''}${S.offline ? ' · hors ligne' : ''}</small></div>`}`;
  const tabs = out ? [['cour', '🏰', 'Cour', 0], ['galerie', '🖼️', 'Galerie', 0]] : [['cour', '🏰', 'Cour', 0], ['photo', '📸', 'Photo', n.ph], ['quiz', '❓', 'Quiz', 0], ['defi', '⚔️', 'Défi', n.du], ['galerie', '🖼️', 'Galerie', 0]];
  if (!out && (st.bt || S.tab === 'bt')) tabs.push(['bt', '🎵', 'Blind', 0]);
  const ad = st.me.admin && st.me.adm ? st.me.adm : null, adN = ad ? (+ad.falcons || 0) + (+ad.disputes || 0) + (+ad.billets || 0) : 0;
  if (st.me.admin) tabs.push(['admin', '🛠️', 'Admin', (CRIER_ON ? +st.me.crier || 0 : 0) + adN]);
  admNote(ad, adN);
  if (!tabs.some(t => t[0] === S.tab)) { S.tab = 'cour'; setTimeout(render, 0); }   // hors les murs : pas de photo, de quiz ni de défi
  $('#tabs').innerHTML = tabs.map(t => `<button class="${S.tab === t[0] ? 'on' : ''}" data-act="tab" data-t="${t[0]}"><b>${t[1]}</b>${t[2]}${t[3] ? `<span class="dot">${t[3]}</span>` : ''}</button>`).join('');
  paintAlerts();
}
// Pilori en cours d'un joueur (ou rien), heure lisible.
const pilOf = p => (p && p.pil && p.pil.u && ts(p.pil.u) > Date.now()) ? p.pil : null;
const hm = x => { const d = ts(x); return isNaN(d) ? '' : d.getHours() + 'h' + String(d.getMinutes()).padStart(2, '0'); };
const ord = n => n === 1 ? '1re' : (+n) + 'e';
const gameLink = () => location.origin + location.pathname.replace(/index\.html$/, '');
// Désigner le gagnant d'un défi se fait en deux temps (toucher, puis valider) : un doigt qui glisse ne règle plus un défi.
// Les vainqueurs d'un défi (un seul, ou une équipe) ; duClaim : quelqu'un s'est déclaré vainqueur, un perdant doit confirmer.
const duWins = d => (d.winners && d.winners.length ? d.winners : d.winner ? [d.winner] : []);
const duClaim = d => d.status === 'playing' && !!d.by && !!(d.winners && d.winners.length);
const DR = { duel: null, sel: new Set() };   // le résultat que je suis en train de désigner
const DU_NEW = Date.parse('2026-12-12T09:30:00+01:00');   // les défaites d'avant ne partent pas en missive
function resBox(d, me) {
  const sel = DR.duel === d.id ? DR.sel : new Set();
  return `<div class="faces" style="margin-top:8px">${d.members.map(m => face(m.id, sel.has(m.id) ? 'on' : '', 'ressel', `data-duel="${esc(d.id)}"`)).join('')}</div>
    ${sel.size ? `<p class="mut" style="margin:8px 0 0">${sel.has(me) ? 'Tu te déclares vainqueur : un perdant devra confirmer.' : 'Tu t\'inclines : le résultat est enregistré tout de suite.'}</p><div class="row" style="margin-top:8px"><button class="btn sm" data-act="resgo">Valider : ${names([...sel])} ${sel.size > 1 ? 'ont' : 'a'} gagné</button><button class="btn sm sec" style="flex:0 0 auto" data-act="rescancel">Annuler</button></div>`
      : '<p class="mut" style="margin:8px 0 0">Touche le ou les vainqueurs, puis valide.</p>'}`;
}
const DV = { duel: null, sel: null };
function voteBox(d) {
  const sel = DV.duel === d.id ? DV.sel : null;
  return `<div class="faces" style="margin-top:8px">${d.members.map(m => face(m.id, sel === m.id ? 'on' : '', 'votesel', `data-duel="${esc(d.id)}"`)).join('')}</div>
    ${sel ? `<div class="row" style="margin-top:10px"><button class="btn sm" data-act="votego">Valider : ${esc(P(sel).p)} a gagné</button><button class="btn sm sec" style="flex:0 0 auto" data-act="votecancel">Annuler</button></div>` : '<p class="mut" style="margin:8px 0 0">Touche le gagnant, puis valide.</p>'}`;
}
const topicOf = d => d.topic ? `<b style="color:var(--gold)">${esc(d.topic)}</b>` : '';
// Les vignettes des photos à confirmer : demandées une seule fois chacune, puis gardées en mémoire. Avant, elles voyageaient dans
// chaque rafraîchissement : 20 à 40 ko toutes les 12 secondes, par photo en attente, pour chaque joueur tagué.
const THUMB = { got: {}, asked: new Set() };   // got[id] : l'image, ou '' si le château n'en a pas
async function thumbGet(id) {
  if (THUMB.asked.has(id)) return; THUMB.asked.add(id);
  try { const r = await call('photo_thumb', { p_photo: id }); THUMB.got[id] = okImg(r && r.thumb); if (S.tab === 'photo' && S.st && $('#alerts')) paintAlerts(); }
  catch (e) { THUMB.asked.delete(id); }   // réseau en panne : on redemandera au prochain rafraîchissement
}
function paintAlerts() {
  const st = S.st, me = st.me.id, n = todo(st), bt = S.tab === 'bt', el = $('#alerts'); let h = '';
  if (!el) return;
  if (S.tab === 'cour') { el.innerHTML = ''; return; }   // dans la cour, tout ce qui attend le joueur est dans la gazette (« À ton nom », « Avis »)
  const wide = (attrs, label) => `<button class="btn sm" style="width:100%;margin-bottom:8px" ${attrs}>${label}</button>`;
  if (st.cer && CER.hidden) h += wide('data-act="cershow"', '🏆 La cérémonie est en cours : y retourner');
  if (st.ann && !bt && String(store.get('evp_ann')) !== String(st.ann.id)) h += `<div class="card alert">📣 <b>${esc(st.ann.t)}</b> <span class="mut">· ${ago(st.ann.at)}</span><p></p><button class="btn sm sec" data-act="annok" data-id="${esc(st.ann.id)}">Vu</button></div>`;
  const jail = pilOf(P(me));
  if (jail && !bt) h += `<div class="card" style="border-color:var(--ko)">⛓️ <b>Tu es au pilori</b> jusqu'à ${hm(jail.u)} : « ${esc(jail.r)} »${jail.f ? `. Amende : ${+jail.f} points` : ''}. Tout le château te voit dans la cour.</div>`;
  if (st.bt && !bt && inWalls()) h += wide('data-act="tab" data-t="bt"', `🎵 Blind test en cours (${esc(st.bt.name)}) : viens jouer`);
  if (S.tab !== 'photo' && !bt && n.ph) h += wide('data-act="tab" data-t="photo"', `📸 ${n.ph} photo${n.ph > 1 ? 's' : ''} à confirmer`);
  if (S.tab !== 'defi' && !bt && n.du) h += wide('data-act="tab" data-t="defi"', `⚔️ ${n.du} défi${n.du > 1 ? 's' : ''} t'attend${n.du > 1 ? 'ent' : ''}`);
  for (const id in THUMB.got) if (!st.photos.some(p => p.id === id)) { delete THUMB.got[id]; THUMB.asked.delete(id); }   // photo validée ou annulée : on oublie sa vignette
  for (const p of (S.tab === 'photo' ? st.photos : [])) {
    const mine = p.members.find(m => m.id === me), th = okImg(p.thumb) || THUMB.got[p.id];   // undefined : pas encore reçue
    if (mine && mine.c === null && th === undefined) thumbGet(p.id);
    if (mine && mine.c === null) h += `<div class="card alert"><b>${esc(P(p.creator).p)}</b> t'a tagué sur une photo${p.orion ? ' prise sous Orion ✨' : ''} avec ${names(p.members.filter(m => m.id !== me && m.id !== p.creator).map(m => m.id)) || 'vous deux'}.
      ${th ? `<img class="shot" src="${th}" alt="">` : th === undefined ? '<div class="shot" style="aspect-ratio:4/3;background:rgba(255,255,255,.06)"></div>' : ''}<div class="row"><button class="btn sm" data-act="photoyes" data-id="${esc(p.id)}">Oui, j'y suis</button><button class="btn sm sec" data-act="photono" data-id="${esc(p.id)}">Non</button></div></div>`;
  }
  for (const d of (S.tab === 'defi' ? st.duels : [])) {
    const mine = d.members.find(m => m.id === me), others = d.members.filter(m => m.id !== me).map(m => m.id), stake = +d.stake || 10;
    if (!mine) continue;
    if (d.status === 'invite' && mine.a === null) h += `<div class="card alert">⚔️ <b>${esc(P(d.creator).p)}</b> te lance un défi${d.topic ? ' : ' + topicOf(d) : ''}${others.length > 1 ? ` (avec ${names(others.filter(i => i !== d.creator))})` : ''}. Mise : ${stake} points chacun, le gagnant rafle ${+d.pot}, les perdants récupèrent 3 points.
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="duelyes" data-id="${esc(d.id)}">J'accepte</button><button class="btn sm sec" data-act="duelno" data-id="${esc(d.id)}">Je refuse</button></div></div>`;
  }
  el.innerHTML = h;
}
function go(tab) { if (S.tv) return; S.tab = tab; paintChrome(); render(); poll(); tryUpdate(); }
function render() {
  if (S.tab !== 'cour') { stopDisco(); if (XP.on) setXp(false); }
  if (S.tab !== 'bt') stopBT();
  if (cour) cour.setActive(S.tab === 'cour' && !document.hidden);
  ({ cour: viewCour, photo: viewPhoto, quiz: viewQuiz, defi: viewDefi, galerie: viewGalerie, admin: viewAdmin, bt: viewBT }[S.tab] || viewCour)();
}
async function backToGame() { shell(); await refresh(true).catch(() => {}); if ($('#top') && S.st) { paintChrome(); render(); } }

// ----------------------------------------------------------------- cour
const MS = { open: false, busy: false, arm: null, armT: 0 }, GF = { open: false, sel: null, reason: '', busy: false }, DISCO = { on: false }, SKY = { on: false };
function viewCour() {
  if (S.tv) {   // grand écran : la cour en plein cadre, le classement et la gazette sur les côtés
    $('#view').innerHTML = `<div id="courSlot"></div><div id="tvl"></div><div id="tvr"></div>${TVK ? '<button id="tvk" data-act="tvfull" aria-label="Plein écran"></button>' : '<div class="tvx"><button data-act="tvfull" aria-label="Plein écran">⛶</button><button data-act="disco" id="discob" aria-label="Musique">🪩</button><button data-act="tvoff" aria-label="Quitter le grand écran">✕</button></div>'}`;
    paintTv(); mountCour(); paintCourBtns(); return;
  }
  $('#view').innerHTML = `<div id="courSlot"><div class="courtop"><button data-act="tvon" class="tvb" aria-label="Affichage pour une télé ou un ordinateur" title="Affichage télé"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v12H3zM8 21h8M12 17v4"/></svg></button><button data-act="xp" id="xpb" aria-label="Explorer la cour en grand" title="Explorer en grand"><svg class="e" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="courbtn"><button data-act="skyin" class="skyz" aria-label="Zoomer dans le ciel">+</button><button data-act="skyout" class="skyz" aria-label="Dézoomer">−</button><button data-act="cheer" id="cheerb" hidden aria-label="Faire acclamer le village"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c2.6 3 4.2 4.8 4.2 7.3a4.2 4.2 0 0 1-8.4 0c0-1.7.9-2.8 1.9-3.8.2 1.3.8 1.9 1.5 2.1-.2-2 .2-3.8.8-5.6z"/><path d="M9.8 15h4.4l-1 6.5h-2.4z"/></svg></button><button data-act="sky" id="skyb" aria-label="Lever les yeux vers le ciel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg></button><button data-act="disco" id="discob" aria-label="Musique"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1.5v3.7"/><circle cx="12" cy="13.4" r="8.2"/><g transform="rotate(-18 12 13.4)"><path d="M4.3 10.6h15.4M4.3 16.2h15.4M8.6 6v14.8M15.4 6v14.8"/><path d="M8.6 10.6h6.8v5.6H8.6z" fill="currentColor" fill-opacity=".55" stroke="none"/><path d="M15.4 6.6l3.6 4h-3.6zM5 16.2h3.6v4z" fill="currentColor" fill-opacity=".3" stroke="none"/></g><path d="M21 2v3.2M19.4 3.6h3.2M2.8 4.8v2.4M1.6 6h2.4" stroke-width="1.2"/></svg></button></div></div><div class="pad" id="courList"></div>`;
  paintCourList(); mountCour(); paintCourBtns();
}
function paintTv() {
  const st = S.st, L = $('#tvl'), R2 = $('#tvr'); if (!L || !R2 || !st) return;
  const hs = houseTotals(st).filter(h => h.cnt).sort((a, b) => b.tot - a.tot);
  let fz = st.frozen ? 'Les scores sont figés.' : '';
  L.innerHTML = `<h1>EVP</h1><p class="hook">${esc(HOOK)}</p>${(hideTot() ? houseTotals(st).filter(h => h.cnt) : hs).map((h, k) => `<div class="tvh" style="--hc:${h.c}"><i>${hideTot() ? h.e : k + 1}</i><span>${hideTot() ? '' : h.e + ' '}${esc(h.n)}</span><b>${hideTot() ? '?' : h.tot}</b></div>`).join('')}
    <p class="mut">${esc(fz)}</p><div class="tvqr"><img src="qr-accueil.svg" alt=""><span class="tvs">${esc(gameLink().replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span></div>`;
  R2.innerHTML = `<h3>👑 La cour</h3>${st.players.slice(0, 8).map((p, i) => `<div class="rank" style="--hc:${HOUSES[p.h].c}"><i>${rankOf(st.players, i)}</i>${img(p.id)}<span>${esc(p.p)} ${HOUSES[p.h].e}${pilOf(p) ? ' ⛓️' : ''}</span><b>${+p.s}</b></div>`).join('')}
    ${gazette(st, { tv: true })}`;
}
let tvWake = null;
function setTv(on) {
  if (on && XP.on) setXp(false);
  S.tv = !!on; document.body.classList.toggle('tv', S.tv);
  if (S.tv) { S.tab = 'cour'; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { tvWake = w; }).catch(() => {}); } catch (e) {} }
  else { stopDisco(); try { if (tvWake) tvWake.release(); } catch (e) {} tvWake = null; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} }
  if ($('#top') && S.st) { paintChrome(); render(); }
}
// La 3D dans la page et le défilement. Dans la page, le cadre garde une hauteur fixe en pixels : sur téléphone, la barre du navigateur se replie quand on fait défiler
// et changeait la hauteur du cadre, donc le cadrage (un saut de zoom). Elle n'est recalculée que si la largeur change (téléphone tourné), ou à la souris.
const coarse = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
const CH = { w: 0, h: 0 };
function fitCour() {
  if (CH.w === innerWidth && (coarse() || CH.h === innerHeight)) return; CH.w = innerWidth; CH.h = innerHeight;
  document.documentElement.style.setProperty('--courh', Math.round(Math.max(320, innerHeight * 0.56)) + 'px');
}
fitCour(); window.addEventListener('resize', fitCour);
// Explorer en grand : la cour prend tout l'écran, la page ne défile plus dessous, un doigt tourne et incline, deux doigts zooment. C'est la règle des cartes intégrées :
// dans la page le défilement passe d'abord, en plein écran tous les gestes vont à la scène. Sur téléphone, le ciel s'ouvre dans ce mode.
const XP = { on: false };
function setXp(on) {
  on = !!on && S.tab === 'cour' && !S.tv; XP.on = on; document.body.classList.toggle('xp', on); if (cour && cour.setFree) cour.setFree(on);
  if (!on && SKY.on && coarse()) { SKY.on = false; if (cour) cour.lookUp(false); }
  const b = $('#xpb'); if (b) b.setAttribute('aria-label', on ? 'Revenir à la page' : 'Explorer la cour en grand');
  paintCourBtns();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && XP.on) setXp(false); });
function paintCourBtns() { const a = $('#skyb'), b = $('#discob'), cb = $('.courbtn'), ch = $('#cheerb'); if (ch) ch.hidden = SKY.on || !hamlet(S.st).length;   // le bouton d'acclamation n'existe que s'il y a une foule
  if (cb) cb.classList.toggle('sky', SKY.on); if (a) a.classList.toggle('on', SKY.on); if (b) b.classList.toggle('on', DISCO.on); }
function stopDisco() { if (!DISCO.on) return; DISCO.on = false; clearTimeout(DISCO.egg); musicStop(); if (cour) cour.setDisco(false); paintCourBtns(); }
async function mountCour() {
  if (cour && cour.isLost()) { cour.dispose(); if (courCanvas) courCanvas.remove(); cour = null; courCanvas = null; }
  if (!cour && !courBusy) {
    const slot0 = $('#cerCour') || $('#courSlot');
    if (lowData() && !S.want3d) { if (slot0 && !$('#want3d')) slot0.insertAdjacentHTML('beforeend', `<div class="pad" id="want3d"><button class="btn sec" data-act="want3d">🏰 Afficher la cour en 3D (réseau lent détecté)</button></div>`); return; }
    courBusy = true;
    await idle(1500);   // d'abord le classement et les cartes, ensuite la 3D
    const m = await load3d();
    if (m) { const cv = document.createElement('canvas'); cv.id = 'cour'; const c = m.createCour(cv, HOUSES, id => String(id).startsWith('foule-') ? toast('Pantin de répétition : il n\'existe que sur ce téléphone') : playerCard(id), k => ACT.egg({ e: k || 'orion' })); if (c) { cour = c; courCanvas = cv; } }
    courBusy = false;
  }
  const slot = $('#cerCour') || $('#courSlot');   // la dernière carte de la cérémonie emprunte la cour
  if (!cour || !S.st) return;
  if (slot && courCanvas.parentNode !== slot) slot.appendChild(courCanvas);
  if (FOULE.n && slot && !$('#foule')) slot.insertAdjacentHTML('beforeend', '<div id="foule" style="position:absolute;left:8px;top:8px;z-index:2;max-width:64%;font:12px/1.35 system-ui,sans-serif;background:rgba(8,12,24,.8);color:#fff;padding:5px 9px;border-radius:9px;pointer-events:none">Répétition : mesure en cours…</div>');
  cour.update(crowd(onCourt(S.st.players)), pics(), S.st.me.id, S.st.hb, { egg: !!S.st.me.egg, eggs: S.st.me.eggs || [], hideTot: hideTot() }); if (cour.village) cour.village(hamlet(S.st)); mirPaint(); raptPaint(); cour.setActive(!!slot && (S.tab === 'cour' || slot.id === 'cerCour') && !document.hidden);
}
// 13/12 3h11, demande de David : les scores des corporations sont cachés à tous jusqu'à la cérémonie (l'Admin les voit toujours).
const hideTot = () => TBL.ht !== false && !(S.st && S.st.cer && S.st.cer.rs && S.st.cer.step >= S.st.cer.rs);
const houseTotals = st => HOUSES.map((h, i) => { const l = st.players.filter(p => p.h === i), avg = l.length ? Math.round(l.reduce((a, p) => a + p.s, 0) / l.length) : 0, b = (st.hb && +st.hb[i]) || 0; return { ...h, cnt: l.length, avg, b, tot: avg + b }; });
const ts = x => new Date(typeof x === 'string' ? x.replace(/(\.\d{3})\d+/, '$1') : x);   // le château envoie 6 décimales de secondes, certains navigateurs n'en lisent que 3
function ago(at) { const m = Math.max(0, Math.round((Date.now() - ts(at)) / 60000)); return m < 1 ? 'à l\'instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; }
// Un fichier zip sans compression (les photos sont déjà des JPEG) : un en-tête par fichier, le répertoire central, la fin.
function zipStore(files) {
  const T = zipStore.t || (zipStore.t = Uint32Array.from({ length: 256 }, (_, k) => { let c = k; for (let b = 0; b < 8; b++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  const crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0, cs = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), c = crc(f.data), L = new DataView(new ArrayBuffer(30)), C = new DataView(new ArrayBuffer(46));
    L.setUint32(0, 0x04034b50, true); L.setUint16(4, 20, true); L.setUint16(6, 0x0800, true); L.setUint16(12, 0x21, true); L.setUint32(14, c, true); L.setUint32(18, f.data.length, true); L.setUint32(22, f.data.length, true); L.setUint16(26, nm.length, true);
    C.setUint32(0, 0x02014b50, true); C.setUint16(4, 20, true); C.setUint16(6, 20, true); C.setUint16(8, 0x0800, true); C.setUint16(14, 0x21, true); C.setUint32(16, c, true); C.setUint32(20, f.data.length, true); C.setUint32(24, f.data.length, true); C.setUint16(28, nm.length, true); C.setUint32(42, off, true);
    parts.push(L.buffer, nm, f.data); cen.push(C.buffer, nm); off += 30 + nm.length + f.data.length; cs += 46 + nm.length;
  }
  const E = new DataView(new ArrayBuffer(22)); E.setUint32(0, 0x06054b50, true); E.setUint16(8, files.length, true); E.setUint16(10, files.length, true); E.setUint32(12, cs, true); E.setUint32(16, off, true);
  return new Blob([...parts, ...cen, E.buffer], { type: 'application/zip' });
}
// Les secrets du château. Orion était le premier ; les autres récompensent ceux qui explorent : parcourir le ciel, zoomer, guetter, frapper aux fenêtres, danser.
const EGG = { busy: {} }, EGGS = {
  orion: { ic: '✨', t: 'Tu as trouvé Orion', again: '✨ Orion veille sur le château', out: 'Trois étoiles alignées : sa ceinture. La vraie est dehors, au-dessus du château, et elle se voit de chez toi aussi par nuit claire.', d: 'La vraie est dehors, au-dessus du château. De nuit (20h à 4h), une photo de groupe prise sous les étoiles rapporte 5 points de plus à chacun : coche « sous Orion » en l\'envoyant.' },
  polaire: { ic: '🧭', t: 'Tu as trouvé l\'étoile Polaire', again: '🧭 La Polaire indique toujours le nord', d: 'Elle ne bouge pas : tout le ciel tourne autour d\'elle. Dehors, prolonge cinq fois le bord de la casserole de la Grande Ourse et tu tombes dessus.' },
  nebuleuse: { ic: '🌌', t: 'La grande nébuleuse d\'Orion', again: '🌌 La nébuleuse fabrique toujours ses étoiles', d: 'Une pouponnière d\'étoiles à environ 1 300 années-lumière, sous la ceinture. Elle se voit à l\'œil nu par nuit noire : une petite tache floue dans l\'épée d\'Orion.' },
  voeu: { ic: '🌠', t: 'Vœu enregistré', again: '🌠 Un seul vœu par personne, le château est strict', d: 'C\'était une Géminide : elles semblent partir des Gémeaux et leur maximum tombe autour du 13 décembre. Le château garde ton vœu pour lui.' },
  fantome: { ic: '👻', t: 'Le fantôme du château', again: '👻 Il est reparti hanter les couloirs', wait: 2600, d: 'C\'est la vie pro de David. Elle est enterrée, mais elle a gardé sa cravate et elle répond encore quand on frappe trois fois.' },
  piste: { ic: '🕺', t: 'Pilier de la piste', again: '🕺 La piste te connaît déjà', d: 'Une minute entière de musique sans faiblir. Le château apprécie l\'endurance.' },
};
const myEggs = st => (st.me.eggs && st.me.eggs.length ? st.me.eggs : st.me.egg ? ['orion'] : []);
// Les paris sur les vrais jeux. L'admin ouvre un pari avant une partie ; chacun mise une fois sur un choix ; la cagnotte et la prime du château vont à ceux qui ont vu juste.
function betAdminCard(st) {
  const live = ((st && st.bets) || []).filter(b => b.st === 'open' || b.st === 'closed');
  return `<div class="card" id="betadm"><h3>🎲 Paris sur les vrais jeux</h3><p class="mut">Avant une partie (fléchettes, jeu de société, pétanque…), ouvre un pari : il apparaît en tête de la cour de chacun, qui mise une fois sur un choix. Ferme les mises quand la partie commence, puis désigne le gagnant : la cagnotte, plus deux mises offertes par le château, est partagée entre ceux qui ont vu juste, au plus 8 fois la mise chacun. Si personne n'a vu juste, tout le monde est remboursé. Trois paris en cours au plus.</p>
    ${live.map(b => `<div class="log"><b>${esc(b.t)}</b> · ${b.st === 'open' ? 'mises ouvertes' : 'mises fermées'} · ${+b.n} mise${b.n > 1 ? 's' : ''} de ${+b.s} points<p></p>
      ${b.st === 'open' ? `<button class="btn sm" data-act="betclose" data-b="${+b.id}">Fermer les mises</button>` : `Gagnant : ${(b.o || []).map((x, i) => `<button class="btn sm" data-act="betwin" data-b="${+b.id}" data-o="${i}" data-n="${esc(x)}">${esc(x)}${b.by ? ` (${+b.by[i]})` : ''}</button>`).join(' ')}`}
      <button class="btn sm sec" data-act="betvoid" data-b="${+b.id}">Annuler et rembourser</button></div>`).join('')}
    <p></p><label class="mut">Question du pari</label><input type="text" id="bett" maxlength="80" placeholder="ex. : Qui gagne la partie de fléchettes ?">
    <label class="mut">Choix, un par ligne (de 2 à 8)</label><textarea id="beto" rows="4" placeholder="Les Rouges&#10;Les Bleus"></textarea>
    <label class="mut">Mise de chaque joueur</label><select id="bets"><option value="2">2 points</option><option value="3" selected>3 points</option><option value="5">5 points</option></select>
    <p></p><button class="btn sm" data-act="betnew">Ouvrir le pari</button></div>`;
}
// Le Crieur : Gontran, crieur du château. Tricorne, cloche, joues rouges, et un avis sur tout. Il signe les annonces dans la gazette et prête sa voix aux messages pour WhatsApp.
const CRIER = '<svg class="crier" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="37" r="15" fill="#f1c9a5" stroke="#2b1a0b" stroke-width="2"/><circle cx="22" cy="40" r="4" fill="#e2574b" opacity=".7"/><circle cx="42" cy="40" r="4" fill="#e2574b" opacity=".7"/><circle cx="26" cy="33" r="1.8" fill="#2b1a0b"/><circle cx="38" cy="33" r="1.8" fill="#2b1a0b"/><path d="M21 28.5l6 2M43 28.5l-6 2" stroke="#2b1a0b" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="44" rx="5.5" ry="6" fill="#7a160f" stroke="#2b1a0b" stroke-width="1.6"/><path d="M6 25c7-15 45-15 52 0l-7 2c-10-5-28-5-38 0z" fill="#1f2c4d" stroke="#2b1a0b" stroke-width="2" stroke-linejoin="round"/><path d="M12 25c10-5.5 30-5.5 40 0" fill="none" stroke="#e7c36a" stroke-width="2.5"/><path d="M50 47c0-5.5 9-5.5 9 0v6h-9z" fill="#e7c36a" stroke="#2b1a0b" stroke-width="1.6" stroke-linejoin="round"/><circle cx="54.5" cy="55" r="1.8" fill="#2b1a0b"/><path d="M54.5 43v-3" stroke="#2b1a0b" stroke-width="2" stroke-linecap="round"/></svg>';
const CRIER_END = ['Qu\'on se le dise.', 'Et que nul ne prétende ne pas avoir entendu.', 'J\'ai dit.', 'Le château a parlé.', 'Faites passer.', 'Les absents auront tort, comme d\'habitude.'];
const CRIER_ON = false;   // 12/12 15h30, demande de David : plus de messages à crier dans WhatsApp ; l'annonce reste
// Une annonce qui finit par le séparateur invisible U+2063 porte le bouton « Voir les menus » (invisible sur les anciennes versions).
const ANN_MENU = '\u2063', annTxt = t => String(t || '').split(ANN_MENU).join('').split(ANN_CHEST).join('').split(ANN_RAPT).join('').split(ANN_RSVP).join('').trim(), annMenu = t => String(t || '').includes(ANN_MENU);
// Une annonce qui contient U+2064 s'ouvre sur un coffre au trésor dessiné, et sa première ligne devient le titre de la missive.
const ANN_CHEST = '\u2064', annChest = t => String(t || '').includes(ANN_CHEST);
// Une annonce qui contient le séparateur invisible U+2062 s'ouvre sur l'avis de disparition dessiné (le rapt), sa première ligne en titre.
const ANN_RAPT = '\u2062', annRapt = t => String(t || '').includes(ANN_RAPT);
// Une annonce qui contient U+2061 est une invitation : elle s'ouvre sur une coupe dessinée, sa première ligne en titre, et porte trois réponses (RSVP), gardées par le château (public.rsvp).
const ANN_RSVP = '\u2061', annRsvp = t => String(t || '').includes(ANN_RSVP);
const RSVP_A = [['oui', 'J\'y serai, en grande tenue'], ['retard', 'J\'arrive, mais en retard'], ['non', 'Je serai déjà sur la route']];
const RSVP_OK = { oui: 'Ta place est gardée au premier rang. Le château a noté ta parole.', retard: 'Noté. On t\'attendra, mais pas pour le dessert.', non: 'Noté. Le château te remettra tes lauriers par pigeon voyageur.' };
const RSVP = {};   // réponses connues, par annonce
const CUP = `<svg class="chest" viewBox="0 0 160 112" aria-hidden="true"><defs><radialGradient id="cug" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
  <ellipse class="chglow" cx="80" cy="46" rx="60" ry="42" fill="url(#cug)"/>
  <path d="M54 18h52c0 30-8 44-26 48c-18-4-26-18-26-48z" fill="#e8b530" stroke="#2b1a0b" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M54 24c-16 0-18 22 2 24M106 24c16 0 18 22-2 24" fill="none" stroke="#2b1a0b" stroke-width="5"/><path d="M54 24c-16 0-18 22 2 24M106 24c16 0 18 22-2 24" fill="none" stroke="#e8b530" stroke-width="2.6"/>
  <path d="M64 24c0 18 4 30 12 36" fill="none" stroke="#fff2b3" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path d="M74 66h12v14h-12z" fill="#d9a63a" stroke="#2b1a0b" stroke-width="2"/><path d="M60 80h40l4 12h-48z" fill="#7a4a22" stroke="#2b1a0b" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M66 86h28" stroke="#e7c36a" stroke-width="2"/><text x="80" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#7a4a10">EVP</text>
  ${[[24, 30, 0], [136, 24, 0.7], [122, 6, 1.3], [38, 8, 1.9], [80, 2, 2.4]].map(([x, y, d]) => `<path class="chsp" style="animation-delay:${d}s" d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff2b3"/>`).join('')}</svg>`;
const rsvpBtns = id => `<div class="rsvpb" data-ann="${esc(id)}">${RSVP_A.map(([k, l]) => `<button class="gzb${RSVP[id] === k ? ' on' : ''}" data-act="rsvp" data-id="${esc(id)}" data-a="${k}">${nb(l)}</button>`).join('')}</div>`;
const CHEST = `<svg class="chest" viewBox="0 0 160 112" aria-hidden="true"><defs><radialGradient id="chg" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
  <ellipse class="chglow" cx="80" cy="52" rx="64" ry="40" fill="url(#chg)"/>
  <path d="M34 52h92l-6 48H40z" fill="#7a4a22" stroke="#2b1a0b" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 70h80M41 86h78" stroke="#5a3415" stroke-width="2"/>
  <path d="M30 52c2-26 22-36 50-36s48 10 50 36z" fill="#8f5a2a" stroke="#2b1a0b" stroke-width="2.4" stroke-linejoin="round" class="chlid"/>
  <path d="M58 18c-4 10-4 22-2 34M102 18c4 10 4 22 2 34" fill="none" stroke="#d9a63a" stroke-width="5"/><path d="M50 52l2 48M110 52l-2 48" stroke="#d9a63a" stroke-width="5"/>
  <circle cx="64" cy="49" r="6" fill="#f4c64a" stroke="#8a5a12" stroke-width="1.4"/><circle cx="77" cy="46" r="6" fill="#ffd866" stroke="#8a5a12" stroke-width="1.4"/><circle cx="92" cy="48" r="6" fill="#f4c64a" stroke="#8a5a12" stroke-width="1.4"/><path d="M98 40l6 9h-12z" fill="#e0405a" stroke="#6e1020" stroke-width="1.2"/>
  <rect x="72" y="54" width="16" height="18" rx="3" fill="#e8b530" stroke="#2b1a0b" stroke-width="2"/><circle cx="80" cy="61" r="2.6" fill="#2b1a0b"/><path d="M80 62v6" stroke="#2b1a0b" stroke-width="2.4"/>
  ${[[22, 30, 0], [138, 26, 0.7], [124, 6, 1.3], [40, 10, 1.9], [80, 2, 2.4]].map(([x, y, d]) => `<path class="chsp" style="animation-delay:${d}s" d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff2b3"/>`).join('')}</svg>`;
const crierVoice = (t, id) => `🔔 Oyez, oyez ! ${String(t).trim()}\n${CRIER_END[Math.abs(+id || 0) % CRIER_END.length]}\nGontran, crieur du château`;
// La gazette : un parchemin qui se déroule sous les corporations, écrit à la plume. Tout ce qui se lit dans la cour y tient, en sections titrées :
// « À ton nom » (ce qui t'attend, toi), « Avis » (annonces, paris ouverts), « Nouvelles » (les brèves : l'heure en marge, un filet entre deux) et « La cour » (les quatre premiers).
// Pas d'icône, pas de mode d'emploi : une rubrique à l'encre rouge, une heure, une phrase.
const NEWS = { house: 'Corporations', gift: 'Largesses', mission: 'Mission', egg: 'Secret', ann: 'Le Crieur', gos: 'Indiscrétion', badge: 'Corporations', pil: 'Pilori', qr: 'Parchemin', bet: 'Paris', betwin: 'Paris' };
const GZ = { open: false, user: false, all: false, head: false, last: +store.get('evp_gz') || 0, io: null };
const h2m = x => { const d = ts(x); return isNaN(d) ? '' : d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); };
const nb = s => String(s).replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');   // espaces insécables : jamais de « : » ni de « ? » seul en début de ligne
const un = (n, f) => (+n === 1 ? (f ? 'Une' : 'Un') : String(+n));   // « Une photo », « 3 photos »
const ROM = ['I', 'II', 'III', 'IV'];
const pts = n => `${+n} point${Math.abs(+n) > 1 ? 's' : ''}`;
const dayName = x => {   // rien pour aujourd'hui, « Hier », sinon le jour de la semaine
  const d = ts(x); if (isNaN(d)) return ''; const n = new Date(), k = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  if (k <= 0) return ''; const w = d.toLocaleDateString('fr-FR', { weekday: 'long' }); return k === 1 ? 'Hier' : w.charAt(0).toUpperCase() + w.slice(1);
};
// Une seule suggestion à la fois : ce qui rapporte le plus, là, tout de suite.
function nextMove(st) {
  const me = st.me; if (!me || me.role !== 'joueur' || me.in === false || st.frozen || st.cer) return null;
  const left = st.players.filter(p => p.in !== false).length - 1 - (+me.heads || 0);
  if (+me.quiz_left > 0) return [`${+me.quiz_left} écu${me.quiz_left > 1 ? 's' : ''} à jouer au quiz.`, 'quiz', 'Tirer une boule'];
  if (left > 0) return [`${left} visage${left > 1 ? 's' : ''} avec qui tu n'as pas encore posé.`, 'photo', 'Prendre une photo'];
  if (+me.duels_left > 0 && P(me.id).s >= 10) return ['Personne ne t\'a encore défié ? Lance-toi.', 'defi', 'Lancer un défi'];
  return null;
}
function feedLine(f) {
  const A = f.a ? esc(P(f.a).p) : 'Quelqu\'un';
  if (f.k === 'house') { const hh = HOUSES[f.h] || HOUSES[0]; return `Les <b>${esc(hh.n)}</b> ${f.d < 0 ? 'perdent' : 'reçoivent'} ${pts(Math.abs(f.d))} : « ${esc(f.t)} »`; }
  if (f.k === 'gift') return `<b>${A}</b> offre ${pts(f.d)} à <b>${esc(P(f.b).p)}</b> : « ${esc(f.t)} »`;
  if (f.k === 'mission') return `<b>${A}</b> a réussi une mission secrète : ${pts(f.d)}`;
  if (f.k === 'egg') return `<b>${A}</b> a percé un secret du château : ${pts(f.d)}`;
  if (f.k === 'ann') return `Oyez, oyez ! ${esc(annTxt(f.t))}`;
  if (f.k === 'badge') { const hh = HOUSES[f.h] || HOUSES[0]; return `Les <b>${esc(hh.n)}</b> ont posé au complet : ${pts(f.d || 10)} chacun, et l'insigne de la corporation pour tous ses membres`; }
  if (f.k === 'gos') return f.a ? `C'était <b>${A}</b> : ${esc(f.t)}` : `On murmure que quelqu'un, ici, ${esc(f.t)} Qui ?`;
  if (f.k === 'spell') return `Un sort s'abat sur <b>${A}</b> : le voilà ${(SPELLS[f.t] || ['', '', 'ensorcelé'])[2]}`;
  if (f.k === 'unspell') return `Le sort de <b>${A}</b> est rompu. C'était <b>${esc(P(f.b).p)}</b>`;
  if (f.k === 'champ') return `<b>${A}</b>, au village, mise sur <b>${esc(P(f.b).p)}</b>`;
  if (f.k === 'hire') return `<b>${A}</b> signe${f.a && HOUSES[P(f.a).h] ? ` chez <b>${esc(HOUSES[P(f.a).h].n)}</b> Corp.` : ' son contrat'}`;
  if (f.k === 'vil') return `<b>${A}</b> s'installe au village`;
  if (f.k === 'in') return `<b>${A}</b>${f.a && HOUSES[P(f.a).h] ? `, des ${esc(HOUSES[P(f.a).h].n)},` : ''} franchit le pont-levis`;
  if (f.k === 'out') return `<b>${A}</b> quitte le château`;
  if (f.k === 'rum0') return `Une rumeur court : quelqu'un, ici, ${esc(f.t)} Qui ?`;
  if (f.k === 'rum') return f.a ? `Rumeur percée. C'était <b>${A}</b> : ${esc(f.t)}` : `La rumeur reste un mystère : ${(+f.d || 0) > 1 ? (+f.d) + ' l\'avaient percée' : (+f.d || 0) === 1 ? 'un seul l\'avait percée' : 'personne ne l\'avait percée'}, pas assez pour démasquer qui que ce soit`;
  if (f.k === 'pil') return `<b>${A}</b> est mis au pilori : « ${esc(f.t)} »${f.d < 0 ? `, amende de ${pts(Math.abs(f.d))}` : ''}`;
  if (f.k === 'bet') return `Les paris sont ouverts : « ${esc(f.t)} »`;
  if (f.k === 'betwin') return `Pari réglé. ${esc(f.t)}${f.d > 0 ? ` : ${pts(f.d)} pour chacun de ceux qui avaient vu juste` : ' : personne n\'avait vu juste, les mises sont rendues'}`;
  if (f.k === 'gold') return `Heure dorée jusqu'à ${h2m(f.t)} : photos, quiz, missions et secrets comptent double`;
  if (f.k === 'trib') return `<b>${A}</b> accuse <b>${esc(P(f.b).p)}</b> devant le tribunal : « ${esc(f.t)} »`;
  if (f.k === 'pk_gift') return `<b>${A}</b> offre ${esc(lootName(f.t))} à <b>${esc(P(f.b).p)}</b>`;
  if (f.k === 'pk_lute') return `<b>${A}</b> chante la sérénade à <b>${esc(P(f.b).p)}</b> : ${pts(f.d)} chacun`;
  if (f.k === 'pk_crown') return `<b>${A}</b> porte la couronne et gracie <b>${esc(P(f.b).p)}</b>`;
  if (f.k === 'pk_sword') return `<b>${A}</b> dégaine l'épée : son défi perdu contre <b>${esc(P(f.b).p)}</b> devient une victoire`;
  if (f.k === 'pk_shield') return `<b>${A}</b> lève son bouclier : le pilori lui rapporte ${pts(f.d)}`;
  if (f.k === 'qr') return `<b>${A}</b> a mis la main sur ${esc(lootName(f.t))}`;
  return esc(f.k);
}
const gzRow = (rub, meta) => `<div class="gzr"><span class="rub">${rub}</span>${meta ? `<i>${meta}</i>` : ''}</div>`;
const gzBtn = (attrs, label) => `<button class="gzb" ${attrs}>${label}</button>`;
const FROZEN = what => `<div class="card"><b>Les scores sont figés.</b> ${what}</div>`;
// Le dénouement d'une photo, pendant 20 minutes : validée (avec ses points) ou annulée (et par qui). Sans cela le créateur ne voyait rien.
const phresTxt = (r, me) => { const o = (r.ids || []).filter(i => i !== me), who = o.length ? ` avec ${names(o)}` : '';
  return r.st === 'valid' ? `Photo${who} validée : ${+r.g > 0 ? `${pts(r.g)} pour toi` : 'pas de point cette fois, vous aviez déjà posé ensemble'}.` : `Photo${who} annulée : ${r.no ? esc(P(r.no).p) : 'quelqu\'un'} a dit ne pas y être.`; };
const gzPli = (txt, btn = '') => `<div class="pli"><p>${nb(txt)}</p>${btn}</div>`;
// Un pari ouvert (ou fermé, en attente du résultat) : un avis encadré. Une fois réglé, il devient une brève parmi les nouvelles.
function betBox(b) {
  const o = b.o || [], open = b.st === 'open', mises = `${+b.n} mise${b.n > 1 ? 's' : ''}`;
  if (!inWalls()) { const mine = ((S.st.me.vbets || {})[b.id]) || null, can = open && isPlebe() && !mine;   // hors les murs : la plèbe parie ses deniers, à part
    return `<div class="avis" data-bet="${+b.id}">${gzRow(open ? 'Avis de pari' : 'Les jeux sont faits', mine ? `ta mise : ${+mine.s} deniers` : '')}<p class="big">${nb(esc(b.t))}</p>
      ${can ? `<div class="chips">${[2, 3, 5].map(n => `<button class="chip pick ${VG.stake === n ? 'on' : ''}" data-act="vstake" data-n="${n}">${n} deniers</button>`).join('')}</div>` : ''}
      <div class="bopts">${o.map((x, i) => can ? `<button class="bopt" data-act="vbet" data-b="${+b.id}" data-o="${i}">${esc(x)}</button>` : `<div class="bopt ro ${mine && mine.o === i ? 'on' : ''}">${esc(x)}</div>`).join('')}</div></div>`; }
  return `<div class="avis" data-bet="${+b.id}">${gzRow(open ? 'Avis de pari' : 'Les jeux sont faits', open ? `mise de ${pts(b.s)}` : mises)}<p class="big">${nb(esc(b.t))}</p>
    <div class="bopts">${o.map((x, i) => open ? `<button class="bopt ${b.mine === i ? 'on' : ''}" data-act="betpick" data-b="${+b.id}" data-o="${i}" aria-pressed="${b.mine === i}">${esc(x)}</button>` : `<div class="bopt ro ${b.mine === i ? 'on' : ''}">${esc(x)}${b.by ? `<small>${+b.by[i]}</small>` : ''}</div>`).join('')}</div></div>`;
}
// La rumeur : un secret sans nom, quatre suspects et « quelqu'un d'autre ». Un vote par personne, les voix se voient.
// Si plus de la moitié trouve, l'intéressé est démasqué et finit au pilori ; sinon le mystère reste, et seuls ceux qui avaient vu juste le savent.
function rumorBox(r) {
  if (!r) return '';
  const open = r.st === 'open', c = r.counts || {}, who = r.who ? P(r.who) : null, can = open && !r.mine && r.role !== 'source';
  const opt = (k, label) => can ? `<button class="bopt" data-act="rumvote" data-c="${esc(k)}">${label}<small>${+c[k] || 0}</small></button>` : `<div class="bopt ro ${r.mine === k ? 'on' : ''} ${who && who.id === k ? 'hit' : ''}">${label}<small>${+c[k] || 0}</small></div>`;
  const note = open ? (r.role === 'subject' ? 'C\'est toi. Brouille les pistes.' : r.role === 'source' ? 'Tu en sais trop pour voter.' : '')
    : r.st === 'found' ? `Démasqué : ${esc(who ? who.p : '')}. Au pilori !` : `Le mystère reste entier.${r.right === true ? ' Toi, tu avais vu juste.' : r.right === false ? ' Tu t\'es trompé.' : ''}`;
  return `<div class="avis rum" data-rum="${+r.id}">${gzRow(open ? 'Rumeur' : 'La rumeur s\'est tue', open ? `jusqu'à ${h2m(r.ends)}` : `${+r.ok || 0} sur ${+r.tot || 0} avaient vu juste`)}<p class="big">${nb(`On murmure que quelqu'un, ici, ${esc(r.t)}`)}</p>
    <div class="bopts">${(r.opts || []).map(id => opt(id, `${img(id)}<span>${esc(P(id).p)}</span>`)).join('')}${opt('other', '<span>Quelqu\'un d\'autre</span>')}</div>${note ? `<p class="gznote">${nb(note)}</p>` : ''}</div>`;
}
// « À ton nom » : ce qui attend ce joueur-là, un pli par sujet.
function gzMine(st) {
  const me = st.me, n = todo(st), L = [], jail = pilOf(P(me.id));
  if (jail) L.push(gzPli(`Tu es au pilori jusqu'à ${h2m(jail.u)} : « ${esc(jail.r)} »${jail.f ? `. Amende : ${pts(jail.f)}` : ''}.`));
  if (CRIER_ON && me.admin && me.crier) L.push(gzPli(`${un(me.crier)} message${me.crier > 1 ? 's' : ''} à crier dans WhatsApp.`, gzBtn('data-act="tab" data-t="admin"', 'Ouvrir')));
  // Les trois questions libres en plus (talent caché, à 8 ans, ce que personne ne sait) ne sont plus posées nulle part : une seule à l'accueil, le confessionnal fait le reste.
  if (n.ph) L.push(gzPli(`${un(n.ph, 1)} photo${n.ph > 1 ? 's' : ''} à confirmer.`, gzBtn('data-act="tab" data-t="photo"', 'Voir')));
  if (n.du) L.push(gzPli(`${un(n.du)} défi${n.du > 1 ? 's t\'attendent' : ' t\'attend'}.`, gzBtn('data-act="tab" data-t="defi"', 'Voir')));
  const m = me.mission;
  if (m && m.id && !st.frozen) {
    if (store.get('evp_ms') !== String(m.id)) L.push(`<div class="pli seal"><p><em>Une mission secrète t'attend.</em></p><button class="wax" data-act="msseal" aria-label="Rompre le sceau">EVP</button></div>`);
    else L.push(`<div class="pli" id="mission">${gzRow('Mission', (gk => (m.left >= 2 ? `${10 * gk} points, ${5 * gk} au second essai` : `dernier essai, ${5 * gk} points`) + (gk > 1 ? ' · heure dorée' : ''))(st.golden && ts(st.golden) > Date.now() ? 2 : 1))}<p>${nb(`Trouve qui a répondu « ${esc(m.a)} » à la question « ${esc((Q[m.q] || {}).t || '')} »`)}</p>
      ${MS.open ? `<div class="faces">${st.players.filter(p => p.id !== me.id).map(p => face(p.id, MS.arm === p.id ? 'on' : '', 'msguess')).join('')}</div>${gzBtn('data-act="msclose"', 'Pas encore trouvé')}` : gzBtn('data-act="msopen"', 'J\'ai trouvé')}</div>`);
  }
  const g = me.gift;
  if (g && g.open && !g.done && !st.frozen && inWalls()) {   // hors les murs, pas de cadeau du tout : ni le pli, ni le formulaire (en version 76 le formulaire s'affichait en permanence au village)
    if (!GF.open) L.push(gzPli('Tu as 3 points à offrir à quelqu\'un d\'une autre corporation.', gzBtn('data-act="gfopen"', 'Offrir')));
    else {
      const mine = P(me.id), cand = st.players.filter(p => p.id !== mine.id && p.h !== mine.h && (p.g || 0) < 3);
      L.push(`<div class="pli" id="gift">${gzRow('Largesse', '3 points')}<div class="faces">${cand.map(p => face(p.id, GF.sel === p.id ? 'on' : '', 'gfsel')).join('')}</div>
        <input type="text" id="gfreason" maxlength="80" placeholder="Pourquoi ? Tout le monde le lira" value="${esc(GF.reason)}"><div class="gzbs">${gzBtn(`data-act="gfsend" ${GF.busy ? 'disabled' : off(!GF.sel, 'Choisis d\'abord quelqu\'un')}`, 'Offrir')}${gzBtn('data-act="gfclose"', 'Plus tard')}</div></div>`);
    }
  }
  for (const r of (st.phres || [])) if (r.no !== me.id) L.push(gzPli(phresTxt(r, me.id)));
  for (const b of (st.bets || [])) if (b.mine != null && (b.st === 'done' || b.st === 'void'))
    L.push(gzPli(b.st === 'void' ? `Pari « ${esc(b.t)} » annulé : ta mise est rendue.` : !b.share ? `Pari « ${esc(b.t)} » : personne n'avait vu juste, ta mise est rendue.` : b.mine === b.w ? `Pari « ${esc(b.t)} » : bien vu, ${pts(b.share)} pour toi.` : `Pari « ${esc(b.t)} » : raté, ta mise de ${pts(b.s)} part dans la cagnotte.`));
  return L;
}
// Le Miracle de Tharoiseau (événement temporaire, réglé dans la base) : une image géante se lève derrière le château, le village se met à genoux,
// la gazette placarde un avis de recherche qui s'appuie sur le tribunal. Le château dit s'il est allumé ; l'image n'est chargée qu'une fois.
const MIR = { st: null, img: '', at: 0, busy: false };
const WANTED = '<svg class="wsvg" viewBox="62 98 176 196" aria-hidden="true"><rect x="63" y="99" width="174" height="194" fill="#f4ead0" stroke="#3b2710" stroke-width="2.5"/><g fill="none" stroke="#2a1a08" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M100 292 C102 250 118 236 150 235 C183 236 198 250 201 292" fill="#fbf6e6"/><path d="M106 262 L195 262 M103 277 L198 277 M112 248 L189 248" stroke="#27407a" stroke-width="4"/><path d="M141 222 L140 238 M160 222 L161 238"/><path d="M118 182 C116 150 134 136 152 137 C172 138 187 152 184 184 C182 210 168 224 150 224 C132 224 120 208 118 182 Z" fill="#f6d9b8"/><path d="M119 176 C108 196 110 216 118 226 M183 176 C194 196 192 216 185 226" stroke-width="4"/><path d="M106 150 C104 126 134 116 158 119 C184 122 200 136 190 150 C168 158 130 158 106 150 Z" fill="#1c1c22"/><path d="M152 118 L156 108"/><circle cx="138" cy="178" r="2.6" fill="#2a1a08"/><circle cx="165" cy="178" r="2.6" fill="#2a1a08"/><path d="M131 168 L143 165 M160 165 L172 169" stroke-width="2.4"/><path d="M150 182 L147 193 L153 193" stroke-width="2.2"/><path d="M136 203 C146 213 160 212 168 201"/><path d="M130 196 C126 199 128 204 133 203" stroke="#c2553d" stroke-width="2"/><path d="M196 262 C214 250 220 232 222 214"/><path d="M222 216 L228 150" stroke="#7a4a1e" stroke-width="4.5"/><path d="M226 150 L231 150 L230 132 C229 126 226 128 226 133 Z" fill="#c8362b" stroke="#2a1a08" stroke-width="2"/><path d="M229 124 C232 118 226 114 229 108" stroke="#c8362b" stroke-width="2.5"/><path d="M104 262 C86 258 70 266 72 280 C74 292 96 294 110 286 C118 281 116 266 104 262 Z" fill="#b98a4e"/><circle cx="84" cy="274" r="4" fill="#c8362b" stroke="none"/><circle cx="96" cy="270" r="4" fill="#e3b021" stroke="none"/><circle cx="100" cy="282" r="4" fill="#2f7d5b" stroke="none"/><circle cx="86" cy="285" r="3.5" fill="#27407a" stroke="none"/></g></svg>';
const mirOn = () => !!(MIR.st && ts(MIR.st.until) > Date.now());
function mirPaint() { if (CER.mir) return; try { if (cour && cour.miracle) cour.miracle(mirOn() ? { on: true, img: MIR.img, culprit: MIR.st.culprit, onTap: mirShow } : { on: false }); } catch (e) { /* la cour continue sans le miracle */ } }
function mirShow() { if (MIR.img && !document.querySelector('.modal')) modal(`<img class="full" src="${MIR.img}" alt="">`); }
async function mirSync(force) {
  if (!S.token || !S.st || MIR.busy || (!force && (document.hidden || Date.now() - MIR.at < 150000))) return;
  MIR.busy = true;
  try {
    const was = mirOn() ? MIR.st.culprit + MIR.st.until : '', r = await call('miracle'); MIR.at = Date.now(); MIR.st = r && r.on && r.culprit ? r : null;
    if (mirOn() && !MIR.img) { const f = await call('miracle', { p_img: 'full' }, 45000); MIR.img = okImg(f && f.img); }
    mirPaint(); if ((mirOn() ? MIR.st.culprit + MIR.st.until : '') !== was && $('#top') && !document.querySelector('.modal,.reveal,#cer,#confess')) repaint();
  } catch (e) { /* un château d'avant le miracle, ou pas de réseau : rien à montrer */ }
  MIR.busy = false;
}
function mirAvis(st) {
  const m = MIR.st, c = st.players.find(p => p.id === m.culprit), who = esc(m.prenom || (c && c.p) || 'Quelqu\'un'), t = (Array.isArray(st.trib) ? st.trib : []).find(x => x.t === m.culprit), mine = st.me.id === m.culprit, can = inWalls() && st.me.role !== 'plebe' && !st.frozen && !mine;
  let foot = '';
  if (pilOf(c)) foot = `<p class="wnote">${who} est au pilori. Les tomates sont ouvertes.</p>`;
  else if (t) foot = can && !t.me ? `<p class="wnote">${esc(P(t.by).p)} accuse ${who} de faux en peinture.</p>` + gzBtn(`data-act="mirsign" data-id="${esc(t.id)}"`, `Signer contre ${who} (${+t.n} sur ${+t.need})`)
    : `<p class="wnote">${t.me ? `Tu as signé contre ${who}` : `${who} est sous le coup d'une accusation`} : ${+t.n} signatures sur ${+t.need}. À ${+t.need}, c'est le pilori.</p>`;
  else if (can && c && c.in !== false) foot = gzBtn('data-act="mirgo"', 'Dénoncer ' + who);
  else if (mine) foot = '<p class="wnote">On te regarde.</p>';
  return `<div class="avis wanted">${gzRow('Avis de recherche', `jusqu'à ${h2m(m.until)}`)}<div class="wpost">${WANTED}<div><p class="wt">Wanted</p><p class="big">Qui a peint ça ?</p><p class="wd">Faux en peinture : soleil imaginaire, maillots hors saison. Le village y croit, il est à genoux.</p><p class="wr">Récompense : 15 minutes de pilori, sans amende.</p></div></div>${MIR.img ? gzBtn('data-act="mirshow"', 'Voir la pièce à conviction') : ''}${foot}</div>`;
}
// Le rapt (événement temporaire, réglé dans la base) : un joueur est introuvable. Son pantin quitte son socle, la cour s'affole, le village crie son nom,
// la gazette placarde un avis de disparition. Le château dit s'il est allumé (clé `rapt` de sa configuration) ; sans elle, le jeu ne montre rien.
const RAPT = { st: null, at: 0, busy: false, ann: null, pli: null };
const GONE = '<svg class="wsvg" viewBox="62 98 176 196" aria-hidden="true"><rect x="63" y="99" width="174" height="194" fill="#f4ead0" stroke="#3b2710" stroke-width="2.5"/><g fill="none" stroke="#2a1a08" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M98 292 C100 250 118 236 150 235 C183 236 200 250 203 292" stroke-dasharray="7 8"/><path d="M118 182 C116 150 134 136 152 137 C172 138 187 152 184 184 C182 210 168 224 150 224 C132 224 120 208 118 182 Z" stroke-dasharray="7 8"/><path d="M135 170 C135 152 166 151 167 170 C167 183 151 184 151 197" stroke="#8a1c14" stroke-width="6"/><circle cx="151" cy="211" r="3.6" fill="#8a1c14" stroke="#8a1c14"/><path d="M78 128 L92 114 M78 114 L92 128 M208 128 L222 114 M208 114 L222 128" stroke-width="2.4"/><path d="M112 262 L140 262 M160 262 L190 262 M118 277 L182 277" stroke-width="2.2" stroke-dasharray="3 7"/></g></svg>';
const raptOn = () => !!(RAPT.st && ts(RAPT.st.until) > Date.now());
function raptPaint() { try { if (cour && cour.rapt) cour.rapt(raptOn() ? { on: true, nick: RAPT.st.nick } : { on: false }); } catch (e) { /* la cour continue sans le rapt */ } }
async function raptSync(force) {
  if (!S.token || !S.st || RAPT.busy || (!force && (document.hidden || Date.now() - RAPT.at < (S.tv ? 10000 : 20000)))) return;
  RAPT.busy = true;
  try {
    const key = () => raptOn() ? RAPT.st.victim + RAPT.st.nick + RAPT.st.until : '', was = key(), r = await call('rapt'); RAPT.at = Date.now(); RAPT.st = r && r.on && r.victim ? r : null;
    const pl = r && r.pli && r.pli.t ? r.pli : null, plWas = RAPT.pli ? RAPT.pli.id : null; RAPT.pli = pl; if ((pl ? pl.id : null) !== plWas && $('#top') && !document.querySelector('.modal,.reveal,#cer,#confess')) repaint();
    if (key() !== was) {   // le pantin quitte son socle (ou y revient), la cour change d'humeur, l'avis paraît ou disparaît
      if (cour) cour.update(crowd(onCourt(S.st.players)), pics(), S.st.me.id, S.st.hb, { egg: !!S.st.me.egg, eggs: S.st.me.eggs || [], hideTot: hideTot() });
      raptPaint(); if ($('#top') && !document.querySelector('.modal,.reveal,#cer,#confess')) repaint();
    }
  } catch (e) { /* un château d'avant le rapt, ou pas de réseau : rien à montrer */ }
  RAPT.busy = false; pliShow();
}
// Le pli privé : une missive que le château adresse à un seul joueur (clé `pli` de sa configuration), lâchée par le faucon. Elle reste dans sa gazette tant qu'elle court.
const pliTxt = () => { const [h, ...r] = String(RAPT.pli.t).split('\n'); return `<p class="annh">${esc(nb(h))}</p><p class="annt">${esc(nb(r.join('\n').trim()))}</p>`; };
function pliShow() {
  const a = RAPT.pli; if (!a || !S.token || S.tv || !S.st || ARRIVING) return;
  if (store.get('evp_pli') === String(a.id) || document.querySelector('.modal,.reveal,#cer,#confess,#rules,#coq,.pontfx')) return;
  const el = document.createElement('div'); el.id = 'rules'; el.className = 'annlt wait'; el.dataset.pli = String(a.id);
  el.innerHTML = `${FALC}<div class="rwel"><b>${nb('Un faucon du château vient de te lâcher un pli.')}</b><span>${nb('Il est pour toi seul. Romps le sceau.')}</span></div><p class="rhint">Touche le sceau pour le rompre</p>
    <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
    <div class="letter"><div class="lbody roomb"><h2>Pour toi seul</h2>${pliTxt()}</div><button class="gzb" data-act="plimis" id="rulesok">J'ai lu</button></div>`;
  document.body.appendChild(el); falconDeliver(el); try { if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]); } catch (e) { /* pas de vibreur */ }
  setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);
}
function raptAvis(st) {
  const m = RAPT.st, who = esc(m.nick || 'Quelqu\'un'), mine = st.me.id === m.victim;
  return `<div class="avis wanted">${gzRow('Avis de disparition', `depuis ${h2m(m.from)}`)}<div class="wpost">${GONE}<div><p class="wt">Rapt !</p><p class="big">Où est ${who} ?</p><p class="wd">Le village a sorti les fourches et fouille jusqu'aux douves. On soupçonne les Bourguignons.</p><p class="wr">Récompense : la gratitude éternelle de la plèbe.</p></div></div>${mine ? '<p class="wnote">Chut. Reste où tu es.</p>' : ''}</div>`;
}
// La table du château : les menus du week-end, dans le profil de chaque joueur (« Mon séjour »). Aucun prénom ici, le dépôt est public.
const MENUS = [
  ['2026-12-12T13:30', 'Samedi', 'Brunch', 'en libre-service, de 9 h 30 à 13 h 30', 'Pain et viennoiseries de la boulangerie de Saint-Père, avocats, fromage blanc, granola, fruits, jus et café. Saumon fumé sur un plat à part. Œufs brouillés à la demande, quiches chaudes à partir de 12 h 30.', 'Tout sauf le saumon. Les quiches aux légumes et au chèvre sont pour vous.'],
  ['2026-12-12T17:30', 'Samedi', 'Goûter au brasero', '16 h 15, dehors', 'Vin chaud aux oranges et aux épices, chocolat chaud maison, pain d\'épices et marshmallows à griller au feu.', ''],
  ['2026-12-12T20:00', 'Samedi', 'Apéro', '18 h 45, champagne à 19 h', 'Gougères de la boulangerie, fromages, crudités, houmous et chips.', ''],
  ['2026-12-12T22:30', 'Samedi', 'Dîner', '20 h 30, gâteau à 21 h 45', 'Bœuf bourguignon du chef, braisé quatre heures au bourgogne rouge : joue, paleron et queue de bœuf, avec champignons, oignons grelots et magret de canard fumé. Purée maison, salade d\'hiver, pain. Puis le gâteau d\'anniversaire.', 'Bourguignon de champignons au bouillon de légumes, dans une cocotte à part, avec la même purée.'],
  ['2026-12-13T05:00', 'Nuit de samedi', 'Pizzas', 'vers 3 h, pour ceux qui tiennent encore debout', 'Pizzas au four, à cuire soi-même, deux ou trois à la fois.', 'La moitié des pizzas est sans viande.'],
  ['2026-12-13T12:30', 'Dimanche', 'Brunch', 'de 10 h 30 à 12 h 30', 'Pain et viennoiseries du matin, fromages, fruits, jus et café, œufs brouillés. Bresaola et dinde sur un plat à part.', ''],
  ['2026-12-13T15:00', 'Dimanche', 'Déjeuner', '14 h 30, avant le rangement de 15 h', 'Pâtes à la sauce tomate, parmesan à part, taboulé, les pizzas qui restent et la fin du bourguignon.', 'Pâtes, taboulé et pizzas sans viande.'],
].map(m => ({ end: new Date(m[0] + ':00+01:00').getTime(), day: m[1], t: m[2], when: m[3], menu: m[4], veg: m[5] }));
// Quand le planning glisse, la régie dit quel service est en cours (clé « table » de la base, lue par table_now) : le jeu l'affiche à la place de l'heure prévue.
const TBL = { t: null, ht: true };
const tblOn = () => { const t = TBL.t; return t && MENUS[+t.i] && !(t.until && ts(t.until) <= Date.now()) ? t : null; };
const menuNext = () => { const t = tblOn(); return t ? MENUS[+t.i] : MENUS.find(m => m.end > Date.now()); };
// L'usage réel du jeu, pour les trophées : secondes de musique dans la cour, secondes le nez dans les étoiles, tomates lancées. Compté ici, envoyé par paquets.
const USE = { disco: 0, ciel: 0, tomate: 0 };
setInterval(() => { if (document.hidden || !S.st || S.tv || TVK || S.tab !== 'cour' || S.st.cer) return; if (DISCO.on) USE.disco += 5; if (SKY.on) USE.ciel += 5; }, 5000);
function usageFlush() { if (!S.token || TVK) return; for (const k of Object.keys(USE)) { const n = Math.min(600, USE[k]); if (n > 0) { USE[k] -= n; call('usage', { p_k: k, p_n: n }, 8000).catch(() => {}); } } }
setInterval(usageFlush, 60000);
async function tableSync() {
  if ((!S.token && !TVK) || document.hidden) return;
  try { const r = await call('table_now', {}, 8000), was = TBL.ht; if (!r || r.err) return; TBL.t = r.t || null; TBL.ht = r.ht !== false; if (was !== TBL.ht && S.st) { render(); mountCour().catch(() => {}); } } catch (e) {}
  usageFlush();
}
setTimeout(tableSync, 6000); setInterval(tableSync, 180000);
function menuSheet() {
  const n = menuNext(), t = tblOn(), ni = MENUS.indexOf(n); let day = '';
  const rows = MENUS.map((m, i) => { let h = ''; if (m.day !== day) { day = m.day; h = `<h3>${esc(m.day)}</h3>`; }
    return `${h}<div class="mnu${m === n ? ' now' : (t ? i < ni : m.end < Date.now()) ? ' past' : ''}"><p class="mt"><b>${esc(m.t)}</b><i>${esc(m === n && t && t.when ? t.when : m.when)}</i></p><p>${esc(m.menu)}</p>${m.veg ? `<p class="mv">Sans viande : ${esc(m.veg)}</p>` : ''}</div>`; }).join('');
  sheet(`<h2>La table du château</h2><div class="carte">${t && t.note ? `<p class="mf" style="margin:8px 0 0">${nb(esc(t.note))}</p>` : ''}${rows}<p class="mf">Aucun plat ne contient de porc. Un régime particulier ? Dis-le en cuisine avant le service.</p></div>`, 'tall');
}
function gazette(st, o = {}) {
  const tv = !!o.tv, date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const sec = (title, arr) => arr.length ? `<h3 class="gzs"><span>${title}</span></h3>${arr.join('')}` : '';
  const A = [], annNew = !tv && st.ann && String(store.get('evp_ann')) !== String(st.ann.id);
  if (!tv) {
    if (st.golden && ts(st.golden) > Date.now()) A.push(`<div class="avis gold">${gzRow('Heure dorée', `jusqu'à ${h2m(st.golden)}`)}<p class="big">Photos, quiz, missions et secrets comptent double.</p></div>`);
    if (st.fog) A.push(`<div class="avis">${gzRow('Brouillard', '')}<p class="big">Le classement est figé jusqu'à la cérémonie. Les points, eux, continuent de tomber.</p></div>`);
    const nx = nextMove(st); if (nx) A.push(`<div class="avis next">${gzRow('À toi de jouer', '')}<p class="big">${nx[0]}</p>${gzBtn(`data-act="tab" data-t="${nx[1]}"`, nx[2])}</div>`);
    if (st.cer && CER.hidden) A.push(`<div class="avis">${gzRow('Cérémonie', 'en cours')}${gzBtn('data-act="cershow"', 'Y retourner')}</div>`);
    if (annNew) A.push(`<div class="avis">${gzRow('Le Crieur', h2m(st.ann.at))}${CRIER}<p class="big">Oyez, oyez ! ${nb(esc(annTxt(st.ann.t)))}</p>${annMenu(st.ann.t) ? gzBtn('data-act="menus"', 'Voir les menus') : ''}${annRsvp(st.ann.t) ? rsvpBtns(st.ann.id) : gzBtn(`data-act="annok" data-id="${esc(st.ann.id)}"`, 'Vu')}</div>`);
    if (st.bt && inWalls()) A.push(`<div class="avis">${gzRow('Blind test', 'en cours')}<p class="big">${nb(esc(st.bt.name))}</p>${gzBtn('data-act="tab" data-t="bt"', 'Venir jouer')}</div>`);
    for (const k of ((st.me.perks || {}).asks || [])) A.push(`<div class="avis">${gzRow('La Chope', '')}<p class="big"><b>${esc(P(k.by).p)}</b> exige d'être servi : ${nb(esc(k.drink))}</p></div>`);
    for (const t of (Array.isArray(st.trib) ? st.trib : [])) if (!(mirOn() && t.t === MIR.st.culprit)) A.push(`<div class="avis">${gzRow('Tribunal', `${+t.n} sur ${+t.need}`)}<p class="big"><b>${esc(P(t.by).p)}</b> accuse <b>${esc(P(t.t).p)}</b> : « ${nb(esc(t.r))} »</p>${!t.me && t.t !== st.me.id && inWalls() ? gzBtn(`data-act="tribsign" data-id="${esc(t.id)}"`, 'Signer') : ''}</div>`);
    if (st.rumor && st.rumor.st === 'open') A.push(rumorBox(st.rumor));   // une rumeur finie quitte la gazette
    for (const b of (st.bets || [])) if ((b.st === 'open' && !st.frozen) || b.st === 'closed') A.push(betBox(b));
    if (mirOn()) A.unshift(mirAvis(st));   // l'avis de recherche du miracle, épinglé en tête
    if (raptOn()) A.unshift(raptAvis(st));   // l'avis de disparition du rapt, tout en haut
    if (RAPT.pli) A.unshift(`<div class="avis wanted">${gzRow('Pli du faucon', 'pour toi seul')}${pliTxt()}</div>`);
  }
  let news = (st.feed || []).filter(f => f.k !== 'rum0' || (st.rumor && st.rumor.st === 'open' && st.rumor.t === f.t));   // « Une rumeur court… » ne reste que le temps de la rumeur
  if (annNew) { const k = news.findIndex(f => f.k === 'ann' && f.t === st.ann.t); if (k >= 0) news = news.filter((_, i) => i !== k); }   // l'annonce du moment est déjà dans les avis
  const max = tv ? 4 : GZ.all ? news.length : 6; let day = '', newest = 0, nw = 0;
  const items = news.slice(0, max).map((f, i) => {
    const t = +ts(f.at) || 0, d = dayName(f.at), line = nb(feedLine(f)); let sep = ''; if (d !== day) { day = d; if (d) sep = `<li class="day">${d}</li>`; }
    const fresh = !tv && nw < 3 && (GZ.last ? t > GZ.last : i === 0); newest = Math.max(newest, t);   // les nouvelles pas encore lues s'écrivent à la plume, trois au plus
    const w = fresh ? ` class="w" style="animation-delay:${(GZ.head ? 0.3 : 1.5) + nw++ * 1.3}s;animation-duration:${Math.min(2.4, 0.5 + line.replace(/<[^>]+>/g, '').length / 45).toFixed(2)}s"` : '';
    return `${sep}<li${i ? '' : ' class="une"'}><time>${h2m(f.at)}</time><div><span class="rub">${NEWS[f.k] || 'Brève'}</span><p><span${w}>${line}</span></p></div></li>`;
  }).join('');
  const top = st.players.filter(p => p.s > 0).slice(0, 4); let fz = '';
  if (st.frozen) fz = 'Les scores sont figés. Le verdict tombe à la cérémonie.';
  const body = `<header class="gzh"><h2${GZ.head || tv ? '' : ' class="w"'}>La Gazette</h2><p>Tharoiseau · ${esc(date)}</p><svg viewBox="0 0 150 14" fill="none" stroke="#7a160f" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7c18-9 30 9 48 0s14-8 23 0 5 8 23 0 30-9 48 0"/></svg></header>
    ${tv ? '' : sec('À ton nom', gzMine(st))}${sec('Avis', A)}
    ${items ? `<h3 class="gzs"><span>Nouvelles</span></h3><ol class="gzn">${items}</ol>${!tv && news.length > max ? `<button class="gzmore" data-act="gzmore">Dérouler la suite</button>` : ''}` : ''}
    ${tv ? '' : `<h3 class="gzs"><span>La cour</span></h3><ol class="gzc">${top.map((p, i) => `<li><button data-act="card" data-id="${esc(p.id)}"><i>${ROM[i]}</i><span>${esc(p.p)}<small>${COUR[i].replace(/^\S+\s/, '')}</small></span><b>${+p.s}</b></button></li>`).join('')}</ol><button class="gzmore" data-act="ranks">Tout le classement</button>${fz ? `<p class="gznote">${esc(fz)}</p>` : ''}`}`;
  const knobs = '<i></i><i></i>';
  if (tv) return `<section class="gz open tv"><div class="gzroll" aria-hidden="true">${knobs}</div><div class="gzp"><div class="gzclip"><div class="gzin">${body}</div></div></div><div class="gzroll bot" aria-hidden="true">${knobs}</div></section>`;
  return `<section class="gz ${GZ.open ? 'open' : ''}" id="gz" data-new="${newest}"><button class="gzroll" data-act="gzroll" aria-expanded="${GZ.open}" aria-label="${GZ.open ? 'Rouler' : 'Dérouler'} la gazette">${knobs}<svg viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 2l7 6 7-6"/></svg></button>
    <div class="gzp"><div class="gzclip"><div class="gzin">${body}</div></div></div><div class="gzroll bot" aria-hidden="true">${knobs}<u></u><u></u><b>EVP</b></div></section>`;
}
// Ce qui vient d'être écrit est lu : la prochaine fois, seules les nouvelles suivantes s'écriront.
function gzSeen() { const g = $('#gz'); GZ.head = true; if (!g) return; const nw = +g.dataset.new || 0; if (nw > GZ.last) { GZ.last = nw; store.set('evp_gz', String(nw)); } }
function gzSet(open) {
  GZ.open = !!open; const g = $('#gz'); if (!g) return; g.classList.toggle('open', GZ.open);
  const b = g.querySelector('.gzroll'); if (b) { b.setAttribute('aria-expanded', String(GZ.open)); b.setAttribute('aria-label', (GZ.open ? 'Rouler' : 'Dérouler') + ' la gazette'); }
  if (GZ.open) setTimeout(gzSeen, 2500);
}
// Après chaque dessin de la page : le rouleau s'ouvre de lui-même la première fois qu'il arrive à l'écran (sauf si le joueur l'a roulé).
function gzAfter() {
  const g = $('#gz'); if (!g) return;
  g.addEventListener('animationend', e => { if (e.target.classList && e.target.classList.contains('w')) { e.target.classList.remove('w'); e.target.removeAttribute('style'); } });
  if (GZ.open) return gzSeen();
  if (GZ.io) { GZ.io.disconnect(); GZ.io = null; }
  if (GZ.user) return;
  if (!('IntersectionObserver' in window)) return gzSet(true);
  GZ.io = new IntersectionObserver(es => { if (!es.some(x => x.isIntersecting)) return; GZ.io.disconnect(); GZ.io = null; setTimeout(() => { if (!GZ.user) gzSet(true); }, 400); }, { threshold: 0.6 });
  GZ.io.observe(g.querySelector('.gzroll'));
}
// La page de la cour tient en trois parties : la scène, les quatre corporations, la gazette.
// Le village : ce que voit un compte hors les murs au-dessus de la gazette. La plèbe y choisit son champion.
const VG = { pick: false, stake: 2, spell: 'crapaud' };
const SPELLS = { crapaud: ['🐸', 'Crapaud', 'crapaud'], poule: ['🐔', 'Poule', 'poule'], ane: ['🫏', 'Âne', 'âne'] };
const spellOf = p => (p && p.sp && SPELLS[p.sp]) ? SPELLS[p.sp][0] + ' ' : '';
// Le pont-levis : un joueur hors les murs le franchit lui-même, une fois sur place. Avant vendredi 19 h le château refuse (pont_from dans la base, même heure ici pour le compte à rebours).
const PONT_AT = Date.parse('2026-12-11T19:00:00+01:00');
// Le pont-levis dessiné au trait, vu de côté : la porte du château à gauche, les douves, la berge à droite. « a » est l'angle du tablier (75° levé, 0° abaissé) ; les chaînes suivent.
const PONT_UP = 62;
function pontGeo(a) { const r = a * Math.PI / 180, x = 136 + 84 * Math.cos(r), y = 118 - 84 * Math.sin(r); return { x: +x.toFixed(1), y: +y.toFixed(1) }; }
function pontSvg(a = PONT_UP, night = false) {
  const t = pontGeo(a);
  const sky = night ? `<g stroke="none"><circle cx="254" cy="28" r="24" fill="#f6e7b0" opacity=".1"/><circle cx="254" cy="28" r="12" fill="#f6e7b0" opacity=".92"/><circle cx="249" cy="24" r="10.5" fill="#0d1535"/>
      ${[[20, 12, 0], [64, 6, 0.7], [150, 14, 1.3], [178, 34, 0.3], [204, 10, 1.9], [226, 46, 1.1], [286, 58, 0.5], [162, 62, 2.2], [282, 12, 1.6], [196, 70, 0.9], [8, 18, 2.4], [238, 84, 1.4]].map(([x, y, d]) => `<circle class="pstar" cx="${x}" cy="${y}" r="${(x + y) % 3 ? 1 : 1.5}" fill="#fff" style="animation-delay:-${d}s"/>`).join('')}
      <circle cx="30" cy="84" r="13" fill="#ffb347" opacity=".16"/><circle cx="86" cy="84" r="13" fill="#ffb347" opacity=".16"/>
      <path class="pflame" d="M30 90q5-8 0-15q-5 7 0 15z" fill="#ffc46a"/><path class="pflame" d="M86 90q5-8 0-15q-5 7 0 15z" fill="#ffc46a" style="animation-delay:-.27s"/></g>` : '';
  return `<svg class="pontsvg" viewBox="0 0 300 150" role="img" aria-label="Le pont-levis" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${sky}
    <path class="pwater" d="M138 136q7-6 14 0t14 0 14 0 14 0 14 0 14 0M146 145q7-6 14 0t14 0 14 0 14 0 14 0"/>
    <path d="M222 118h70M222 118v26M236 118q4-14 10-2M262 118q5-18 12-3"/>
    <path d="M6 144V34h10V24h10v10h10V24h10v10h10V24h10v10h30v110"/>
    <path d="M96 34V16h8v8h8v-8h8v8h8v-8h8v120"/>
    <path d="M40 144V96a18 18 0 0 1 36 0v48" fill="${night ? 'rgba(255,170,60,.2)' : 'rgba(0,0,0,.35)'}"/>${night ? '<path d="M30 90v10M86 90v10" stroke-width="2"/>' : ''}
    <path d="M22 60v12M58 60v12M118 44v12" stroke-width="3.2"/>
    <path class="pchain" d="M136 40L${t.x} ${t.y}" stroke-width="1.5" stroke-dasharray="1.5 4.2"/>
    <g class="pdeck" transform="rotate(${-a} 136 118)"><path d="M136 118h84M136 124h84M220 118v6M157 118v6M178 118v6M199 118v6" stroke-width="2.8"/></g>
  </svg>`;
}
// Le pont s'abaisse : 1,6 s, puis on laisse voir le résultat. Sans animation demandée par le téléphone : directement abaissé.
function pontLower() {
  return new Promise(done => {
    const el = document.createElement('div'); el.className = 'pontfx'; el.innerHTML = pontSvg(PONT_UP) + '<p>Le pont-levis s\'abaisse</p>'; document.body.appendChild(el);
    const end = () => { if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => { el.remove(); done(); }, 350); };
    const set = a => { const t = pontGeo(a), d = el.querySelector('.pdeck'), c = el.querySelector('.pchain'); if (d) d.setAttribute('transform', `rotate(${-a} 136 118)`); if (c) c.setAttribute('d', `M136 40L${t.x} ${t.y}`); };
    setTimeout(end, 4200);   // garde-fou : jamais plus de 4,2 s, même si le téléphone ne dessine plus
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { set(0); return setTimeout(end, 900); }
    const t0 = performance.now(), D = 1600;
    const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / D)), e = k < 0.86 ? Math.pow(k / 0.86, 2.2) : 1 - Math.sin((k - 0.86) / 0.14 * Math.PI) * 0.035;   // il tombe, puis rebondit à peine sur la berge
      set(PONT_UP * (1 - e)); if (k < 1) requestAnimationFrame(step); else { set(0); if (navigator.vibrate) navigator.vibrate(40); setTimeout(end, 750); } };
    requestAnimationFrame(step);
  });
}
const pcdParts = d => { const s = Math.max(0, Math.ceil(d / 1000)); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(n => String(n).padStart(2, '0')); };
const pcdHtml = d => pcdParts(d).map((v, i) => `${i ? '<span class="pcdc">:</span>' : ''}<span class="pcdb"><b>${v}</b><i>${['heures', 'minutes', 'secondes'][i]}</i></span>`).join('');
// Une fois par seconde, seuls les chiffres qui changent sont réécrits ; à zéro, la carte se redessine avec le bouton.
setInterval(() => { const d = PONT_AT - Date.now(), e = document.getElementById('pcd'), slot = document.getElementById('courSlot'); let o = document.getElementById('pcdTop');
  // le même décompte, en médaillon sur la cour 3D : c'est la première chose qu'on voit en ouvrant le jeu avant l'heure
  if (slot && S.st && S.st.me && d > 0 && !inWalls() && !isPlebe()) { if (!o) { o = document.createElement('button'); o.id = 'pcdTop'; o.type = 'button'; o.innerHTML = '<i>Le pont-levis s\'abaisse dans</i><b></b>'; o.addEventListener('click', () => { const c = document.querySelector('.pontcd'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); slot.appendChild(o); }
    const t = pcdParts(d).join(' : '); if (o.lastElementChild.textContent !== t) o.lastElementChild.textContent = t; o.classList.toggle('hot', d < 60000); }
  else if (o) o.remove();
  if (!e) return; if (d <= 0) { try { render(); } catch (x) { e.remove(); } return; }
  const v = pcdParts(d), b = e.querySelectorAll('.pcdb'); b.forEach((x, i) => { const t = x.firstElementChild; if (t && t.textContent !== v[i]) { t.textContent = v[i]; x.classList.remove('tick'); void x.offsetWidth; x.classList.add('tick'); } });
  const c = e.closest('.pontcd'); if (c) c.classList.toggle('hot', d < 60000); }, 1000);
function pontCard() {
  if (inWalls() || isPlebe()) return ''; const d = PONT_AT - Date.now();
  if (d > 0) return `<div class="card pontc pontcd${d < 60000 ? ' hot' : ''}">${pontSvg(PONT_UP, true)}<p class="pcdt">Le pont-levis s'abaisse dans</p><div class="pcd" id="pcd">${pcdHtml(d)}</div><p class="pcds">Vendredi, 19 h · pour ceux qui sont au château</p></div>`;
  return `<div class="card pontc pontcd">${pontSvg(0, true)}<p class="pcdt">Le pont-levis est abaissé</p><p class="pcds">David t'ouvre les portes à ton arrivée au château</p></div>`;
}
function villagePanel(st) {
  if (inWalls()) return '';
  const me = st.me, ch = me.champion ? P(me.champion) : null, pleb = isPlebe(), J = st.players;
  const pick = `<p class="vgwhy">Chaque point que ton champion marque au château te rapporte un denier. Tes deniers se misent sur les paris, et la plus grosse bourse remporte le Prix du village.${ch ? ' Un seul changement possible.' : ''}</p><div class="faces">${J.filter(p => p.id !== me.champion).map(p => face(p.id, '', 'champ')).join('')}</div>`;
  return pontCard() + `<div class="card vg">${pleb ? `<h3>Ton champion</h3>${ch ? `<div class="row vgch">${face(ch.id, 'on', 'card')}<div><b>${pts(ch.s)}</b>${me.champ_left && !VG.pick ? '<br><button class="btn sm sec" data-act="champmore">Changer</button>' : ''}</div></div>${VG.pick ? pick : ''}` : pick}` : ''}
    <button class="btn sm sec" data-act="vgsheet">Le village (${(st.village || []).length})</button>${me.spells !== 'off' && me.spell_ok ? ' <button class="btn sm" data-act="spellopen">Jeter un sort</button>' : ''}</div>`;
}
function spellSheet() {
  const J = inCourt(S.st.players).filter(p => !p.sp && !pilOf(p));
  if (!J.length) return toast('Personne à ensorceler pour l\'instant : les sorts visent ceux qui sont dans les murs.');   // avant les premières arrivées, la feuille s'ouvrait sans aucune cible et sans un mot
  sheet(`<h2>Jeter un sort</h2><div class="chips">${Object.keys(SPELLS).map(k => `<button class="chip pick ${VG.spell === k ? 'on' : ''}" data-act="spellkind" data-k="${k}">${SPELLS[k][0]} ${SPELLS[k][1]}</button>`).join('')}</div>
    <div class="faces">${J.map(p => face(p.id, '', 'spellgo')).join('')}</div>`, 'tall');
}
function villageSheet() {
  const V = (S.st.village || []).slice(), pl = V.filter(v => v.r === 'plebe').sort((a, b) => (b.d || 0) - (a.d || 0)), jo = V.filter(v => v.r !== 'plebe');
  sheet(`<h2>Le village</h2><div class="ranks">${pl.map((v, i) => `<div class="rank" style="--hc:${VILLAGE.c}"><i>${i + 1}</i>${img(v.id)}<span>${esc(v.p)}${v.ch ? ` · pour ${esc(P(v.ch).p)}` : ''}</span><b>${+v.d || 0}</b></div>`).join('')}
    ${jo.map(v => `<div class="rank" style="--hc:${(HOUSES[v.h] || VILLAGE).c}"><i></i>${img(v.id)}<span>${esc(v.p)} ${HOUSES[v.h] ? HOUSES[v.h].e : ''}</span></div>`).join('')}</div>`, 'tall');
}
const GRAAL = '<svg class="graal" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 2.500h13c0 5.500-2.300 9.300-5.300 10.300v5.200c1.900.3 3.300 1.300 3.300 2.500v1h-9v-1c0-1.200 1.400-2.200 3.300-2.500v-5.200c-3-1-5.300-4.800-5.300-10.300z"/></svg>'.replace(/(\.\d)00/g, '$1');
// Les mots de Gontran : une phrase en tête de la fiche d'une corporation ou d'un joueur, selon leur rang et ce qui leur arrive. Elle change toutes les dix minutes.
const QH = [
  { n: ['Les Salmons mènent. Ils l\'avaient prédit en slide 3.', 'En tête, et ils facturent déjà le suivi.', 'Remonter le courant, puis le classement : c\'était dans la proposition commerciale.'],
    d: ['Derniers, mais avec un plan d\'action en trois axes.', 'Les Salmons recommandent de changer le barème.', 'Ils appellent ça une phase de cadrage.'],
    m: ['Ni premiers ni derniers : le benchmark est formel.', 'Les Salmons nagent à contre-courant, par principe.', 'Un livrable est en cours. Depuis hier.'] },
  { n: ['Les Cookies mènent. Ils vous suivaient déjà partout.', 'En tête : vous avez accepté sans lire.', 'Taux de clic en hausse, modestie en baisse.'],
    d: ['Derniers. Quelqu\'un a encore tout refusé.', 'Les Cookies reciblent le podium, sans succès.', 'Une miette de retard, disent-ils.'],
    m: ['Les Cookies testent deux versions du week-end.', 'Ni chauds ni rassis.', 'Ils savent ce que vous avez regardé hier soir.'] },
  { n: ['Les Kbis mènent, extrait de moins de trois mois à l\'appui.', 'En tête. Les statuts le prévoyaient à l\'article 4.', 'Premiers, en trois exemplaires.'],
    d: ['Derniers : il manquait une pièce au dossier.', 'Les Kbis contestent le classement par lettre recommandée.', 'Le greffe traite leur demande.'],
    m: ['Les Kbis réservent leur réponse.', 'Dossier complet, résultat en attente.', 'Ils relisent les conditions générales du château.'] },
  { n: ['Les Ultrasons mènent. Ça se voyait à l\'écho.', 'En tête : tout est bien en place.', 'Premiers, et c\'est net sur l\'image.'],
    d: ['Derniers. On reverra ça à la prochaine écho.', 'Les Ultrasons cherchent encore le bon angle.', 'Du gel, de la patience, et ça remontera.'],
    m: ['Les Ultrasons font un bruit que personne n\'entend.', 'Ni devant ni derrière : question de sonde.', 'L\'image est floue, le moral est bon.'] }];
const qPick = (l, seed) => l[(Math.floor(Date.now() / 600000) + seed) % l.length];
function houseQuote(st, i) {
  const hs = houseTotals(st), h = hs[i], act = hs.filter(x => x.cnt); if (!h.cnt) return 'Poste à pourvoir. Débutants acceptés.';
  const best = Math.max(...act.map(x => x.tot)), worst = Math.min(...act.map(x => x.tot)), first = h.tot === best, solo = act.filter(x => x.tot === best).length === 1, L = st.players.filter(p => p.h === i), top = L[0], jail = L.find(p => pilOf(p)), out = [];
  if (hideTot()) return qPick([...QH[i].m, 'Le score ? Secret de corporation, scellé jusqu\'à la cérémonie.'], i * 7);
  if (act.length > 1 && best === worst) return 'Tout le monde à égalité. Gontran déteste les ex æquo.';
  if (jail) out.push(`${jail.p} représente la maison au pilori. Avec dignité, presque.`);
  if (first && !solo) out.push('Ex æquo en tête. Gontran déteste les ex æquo.');
  if (!first && best - h.tot <= 2) out.push(`À ${best - h.tot === 1 ? 'un point' : best - h.tot + ' points'} de la tête. Ça se joue à une photo.`);
  if (top && L.length > 1 && top.s - L[1].s >= 8) out.push(`${top.p} porte la maison. Les autres portent ${top.p} aux nues.`);
  out.push(...QH[i][first && solo ? 'n' : h.tot === worst && act.length > 1 ? 'd' : 'm']);
  return qPick(out, i * 7);
}
function playerQuote(p, rank, n) {
  if (pilOf(p)) return qPick(['Les tomates, c\'est plein de vitamines.', 'Au pilori. Gontran appelle ça un entretien annuel.', 'Un point d\'étape, en public.'], rank);
  if (p.in === false) return qPick(['Le château l\'attend. Le pont-levis s\'impatiente.', 'Hors les murs. Le buffet, lui, est dans les murs.'], rank);
  if (!(p.s > 0) || n < 2) return '';
  if (rank === 1) return qPick(['En tête. La couronne gratte un peu, paraît-il.', 'Tout le château regarde vers le haut.', 'Premier rang. Les tomates visent aussi par là.'], rank);
  if (rank <= 4) return qPick(['Sur le podium, un pied dans le vide.', 'La couronne n\'est pas loin. Le pilori non plus.', 'À portée de trône.'], rank);
  if (rank === n) return qPick(['Lanterne rouge. Ça éclaire toujours la cour.', 'Tout en bas, la vue sur le classement est imprenable.', 'Il faut bien que quelqu\'un ferme la marche.'], rank);
  if (rank > n * 0.66) return qPick(['La remontée commence toujours par le bas.', 'En embuscade, loin derrière.', 'Le classement se lit aussi à l\'envers.'], rank);
  return qPick(['Au milieu du classement, comme en réunion.', 'Ni gloire ni tomates : une carrière.', 'Le ventre mou du château. Confortable.'], rank);
}
const quote = q => q ? `<p class="quote">« ${esc(q)} »</p>` : '';
function paintCourList() {
  const el = $('#courList'); if (!el) return; const st = S.st;
  const hs = houseTotals(st), best = hideTot() ? 1e9 : Math.max(-1e9, ...hs.filter(h => h.cnt).map(h => h.tot)), solo = !hideTot() && hs.filter(h => h.cnt && h.tot === best).length === 1;
  el.innerHTML = `<div class="houses">${hs.map((h, i) => `<button class="house ${h.cnt && h.tot === best ? 'lead' : ''}" style="--hc:${h.c}" data-act="house" data-h="${i}" aria-label="${esc(h.n)}${hideTot() ? '' : ', ' + pts(h.tot)}${solo && h.cnt && h.tot === best ? ', en tête' : ''}">${solo && h.cnt && h.tot === best ? GRAAL : ''}${h.e}<b>${hideTot() ? '?' : h.tot}</b><span>${esc(h.n)}</span></button>`).join('')}</div>${villagePanel(st)}${gazette(st)}`;
  const gi = $('#gfreason'); if (gi) gi.addEventListener('input', e => { GF.reason = e.target.value; });
  gzAfter();
}
const rankRow = (p, i, me) => `<div class="rank ${p.id === me ? 'me' : ''}" style="--hc:${HOUSES[p.h].c}" data-act="card" data-id="${esc(p.id)}"><i>${S.st.players[i] === p ? rankOf(S.st.players, i) : i + 1}</i>${img(p.id)}<span>${spellOf(p)}${esc(p.p)}${p.bdg ? ' ' + HOUSES[p.h].e : ''}${p.in === false ? ' · hors les murs' : ''}${pilOf(p) ? ' · au pilori' : ''}${i < 4 && p.s > 0 ? `<small>${COUR[i].replace(/^\S+\s/, '')}</small>` : ''}</span><b>${+p.s}</b></div>`;
// Les objets de la fiche, en 3D : un cadre par carte. Sans 3D (réseau très lent, appareil qui la refuse), les cadres s'effacent et la carte reste telle quelle.
let lootV = null;
function lootMount() {
  if (lootV) { lootV.dispose(); lootV = null; }
  const cs = [...document.querySelectorAll('.modal .pk3d')]; if (!cs.length) return;
  if (lowData() && !S.want3d) return cs.forEach(c => c.remove());
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  load3d().then(m => {
    const live = cs.filter(c => c.isConnected); if (!live.length) return;
    const v = m && m.createLootViews ? m.createLootViews(live.map(c => ({ canvas: c, n: +c.dataset.n })), calm) : null;
    if (!v) return live.forEach(c => c.remove());
    if (lootV) lootV.dispose(); lootV = v;
  });
}
// Le journal des points : d'où vient le score d'un joueur, ligne à ligne, lu depuis sa fiche (le château le calcule, points_log).
const PLOG = { depart: 'Capital de départ', arrivee: 'Arrivée au château', photo: 'Photo', photo_corpo: 'Photo, corporation au complet', photo_orion: 'Photo, bonus caché', quiz: 'Quiz', defi_mise: 'Défi, mise', defi_gain: 'Défi gagné, le pot', defi_consolation: 'Défi perdu, consolation', defi_rembourse: 'Défi annulé, mise rendue', defi_conteste: 'Défi contesté',
  oeuf: 'Secret trouvé', secret: 'Secret trouvé', qr: 'Parchemin', cadeau: 'Largesse reçue', hibou: 'Oiseau de nuit', prix: 'Prix de la cérémonie', pilori: 'Pilori', admin: 'Le château', luth: 'Luth', soutien: 'Soutien du village', blindtest: 'Blind test', mission: 'Mission', rumeur: 'Rumeur', sort: 'Sort', chope: 'Chope', epee: 'Épée', bouclier: 'Bouclier', maison: 'Corporation',
  pari: 'Pari', pari_mise: 'Pari, mise', pari_gagne: 'Pari gagné', pari_rembourse: 'Pari remboursé', pari_rendu: 'Pari rendu' };
const plogCat = k => /^photo/.test(k) ? 'Photos' : /^defi/.test(k) ? 'Défis' : /^pari/.test(k) ? 'Paris' : k === 'quiz' ? 'Quiz' : k === 'depart' ? 'Départ' : k === 'arrivee' ? 'Arrivée' : /^(oeuf|secret|qr)$/.test(k) ? 'Secrets' : k === 'pilori' ? 'Pilori' : 'Divers';
const sgn = d => (d < 0 ? '−' : '+') + Math.abs(+d || 0);
function plogSheet(id, rows) {
  const p = P(id), cats = new Map(); let tot = 0;
  for (const r of rows) { const c = plogCat(r.k); cats.set(c, (cats.get(c) || 0) + (+r.d || 0)); tot += +r.d || 0; }
  const sum = [...cats].sort((a, b) => b[1] - a[1]).map(([c, v]) => `<li><span>${esc(c)}</span><b class="${v < 0 ? 'neg' : ''}">${sgn(v)}</b></li>`).join('');
  let day = null;
  const lines = rows.map(r => { const d = dayName(r.at) || 'Aujourd\'hui'; let h = ''; if (d !== day) { day = d; h = `<li class="day">${esc(d)}</li>`; }
    const lab = (PLOG[r.k] || 'Divers') + (r.k === 'photo' && r.n ? ` à ${+r.n}` : '') + (r.t ? ` : ${String(r.t).replace(/^\S+\s(Autre : )?/, '')}` : '');
    return `${h}<li><time>${h2m(r.at)}</time><span>${nb(esc(lab))}</span><b class="${r.d < 0 ? 'neg' : ''}">${sgn(r.d)}</b></li>`; }).join('');
  sheet(`<h2>Journal de ${esc(p.p)}</h2><p>${pts(tot)}${S.st.fog ? ' · arrêté au brouillard' : ''}</p><div class="plog">${rows.length ? `<ul class="plsum">${sum}</ul><ol class="pllines">${lines}</ol>` : '<p class="mut">Aucun point pour l\'instant.</p>'}</div><button class="btn sm" style="max-width:240px;flex:0 0 auto" data-act="card" data-id="${esc(id)}">Retour à la fiche</button>`, 'tall');
}
function playerCard(id) {
  const p = P(id), h = HOUSES[p.h] || VILLAGE, rank = S.st.players.findIndex(x => x.id === id) + 1, jail = pilOf(p), me = id === S.st.me.id, q = S.st.me.qr;
  sheet(`<div class="face big" style="--hc:${h.c}">${img(id)}</div><h2>${esc(p.p)}</h2><span class="chip" style="--hc:${h.c}">${esc(h.n)}</span><p>${rank <= 4 && p.s > 0 ? COUR[rank - 1].replace(/^\S+\s/, '') + ' · ' : ''}${pts(p.s)} · ${rankTxt(S.st.players, rank - 1)} sur ${S.st.players.length}</p>${HOUSES[p.h] && rank > 0 ? quote(playerQuote(p, rank, S.st.players.length)) : ''}${HOUSES[p.h] && rank > 0 ? `<button class="btn sm" style="width:auto;flex:0 0 auto" data-act="plog" data-id="${esc(id)}">Journal des points</button>` : ''}
    ${jail ? `<p style="color:var(--ko);max-width:420px;text-align:center">Au pilori jusqu'à ${h2m(jail.u)} : « ${esc(jail.r)} »${jail.f ? ` · amende de ${pts(jail.f)}` : ''}</p>${me ? '' : `<button class="btn" style="max-width:300px;flex:0 0 auto" data-act="tomato" data-id="${esc(id)}">Lancer une tomate</button><p class="mut" id="tomn">${jail.tom ? `${+jail.tom} tomate${jail.tom > 1 ? 's' : ''} reçue${jail.tom > 1 ? 's' : ''}` : ''}</p>`}${perkN(3) ? `<button class="btn sm" style="width:auto;flex:0 0 auto" data-act="pkcrown" data-id="${esc(id)}">Gracier</button>` : ''}${S.st.me.admin ? `<button class="btn sm" style="width:auto;flex:0 0 auto" data-act="pilfree" data-id="${esc(id)}">Libérer</button>` : ''}` : ''}
    ${!me && !jail && p.in !== false && HOUSES[p.h] && inWalls() && Array.isArray(S.st.trib) && !S.st.trib.some(t => t.t === id) ? `<button class="btn sm" style="width:auto;flex:0 0 auto" data-act="tribask" data-id="${esc(id)}">Dénoncer</button>` : ''}
    ${me && (S.st.me.fans || []).length ? `<p class="mut">${S.st.me.fans.length} soutien${S.st.me.fans.length > 1 ? 's' : ''} au village</p><div class="faces">${S.st.me.fans.map(f => face(f)).join('')}</div>` : ''}
    ${jail && jail.tomv ? `<p class="mut">${+jail.tomv} tomate${jail.tomv > 1 ? 's' : ''} venue${jail.tomv > 1 ? 's' : ''} du village</p>` : ''}
    ${(p.it || []).map(n => perkCard(n, me)).join('')}${me ? ((S.st.me.perks || {}).spare || []).map(n => `<div class="pk">${pk3d(n)}<div class="pkt"><b>${esc(lootName(n).replace(/^(le |la |l')/, '').replace(/^./, c => c.toUpperCase()))}</b><span>Trouvé en plus du tien : offre-le à qui tu veux.</span><button class="btn sm" data-act="pkgive" data-n="${+n}">L'offrir</button></div></div>`).join('') : ''}
    ${me ? `<p class="mut">Secrets : ${myEggs(S.st).length} sur 6${q ? ` · Parchemins : ${+q.n} sur ${+q.tot}` : ''}</p><div class="acct" id="account">${S.st.me.role === 'joueur' ? `<div class="acth">Mon séjour</div><div class="agrid two">${S.st.me.in === true ? '<button class="btn sm" data-act="sejour">Ma chambre et le plan</button>' : ''}<button class="btn sm" data-act="menus">Les menus</button></div>` : ''}<div class="acth">Le jeu</div><div class="agrid"><button class="btn sm" data-act="ranks">Le classement</button><button class="btn sec sm" data-act="rules">Les règles</button><button class="btn sec sm" data-act="cfopen">Confessionnal</button></div>
      <div class="acth">Mon dossier</div><div class="agrid"><button class="btn sec sm" data-act="contract">Mon contrat</button><button class="btn sec sm" data-act="answers">Mon pire job</button><button class="btn sec sm" data-act="chgselfie">Refaire mon selfie</button></div>
      <div class="acth">Partir</div><div class="agrid two"><button class="btn sec sm hold" data-hold="logout"><i></i>Me déconnecter</button></div></div>` : ''}`);
  lootMount();
}
// Les règles du château : six sceaux, une règle sous chacun. Montré une fois, après l'entrée dans le jeu ; on le retrouve dans sa fiche.
// Le plan du château, redessiné à la plume d'après les relevés des étages (ailes, tours, escaliers, chambres). m : murs pleins, t : tours, r : pièces [x, y, l, h, numéro], e : pièce ovale, s : escaliers.
const PLAN = {
  '1er étage': { titre: 'Premier étage', m: [[20, 41, 30, 77], [49, 69, 44, 36], [87, 33, 52, 72]], t: [[84, 26.5, 10.5], [139, 27, 9], [140.5, 108, 10.5], [71, 60, 9.5]],
    r: [[22, 43.5, 25, 17.5, '3'], [22, 97.5, 24, 17.5, '1'], [22, 77, 19, 18], [42, 62, 5, 38], [50, 71.5, 37.5, 7.5], [50, 84.5, 15.5, 18], [67, 81, 21, 21.5, '5'], [89.5, 34, 19, 24.5, '11'], [109.5, 33, 7, 27], [117.5, 34, 19, 25, '9'], [91.5, 62, 46, 7.5], [92, 70.5, 23, 11], [92.5, 82.5, 22.5, 20, '7'], [116, 73, 20.5, 29.5, '8']],
    s: [[22, 63, 19, 13], [64.5, 54.5, 13, 9]], lab: [['4', 57.7, 93.5]], terr: [96, 17, 42, 15] },
  '2e étage': { titre: 'Deuxième étage', m: [[19, 39, 29.5, 75], [47, 66, 43, 36], [85, 29, 50, 73]], t: [[81.5, 24, 10], [134.5, 24, 8.5], [138.5, 103.5, 9.5]], e: [73, 57.5, 13.5, 10.5, '17'],
    r: [[21.5, 42, 24.5, 17, '12'], [21, 74.5, 18, 5.5], [21, 81, 18, 11, '13'], [21, 94.5, 24, 17, '14'], [40, 60, 5, 35], [48, 69, 38, 7], [48, 78, 16.5, 21, '15'], [65, 78, 21, 21, '16'], [87, 31, 46, 61.5, 'Grenier'], [87, 93, 12, 6]],
    s: [[21, 61, 17.5, 12.5]], lab: [] }
};
function planSvg(m) {
  const F = PLAN[m.floor]; if (!F) return '';
  const hit = n => n != null && String(n) === String(m.n), ink = '#3b2614';
  const room = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${hit(n) ? 'pr hit' : 'pr'}"/>` + lab(n, x + w / 2, y + h / 2);
  const lab = (n, cx, cy) => n == null ? '' : n === 'Grenier' ? `<text x="${cx}" y="${cy}" class="pg">Grenier</text>` : hit(n) ? `<circle cx="${cx}" cy="${cy}" r="6.2" class="pw"/><text x="${cx}" y="${cy + 2.6}" class="pn hitn">${n}</text>` : `<text x="${cx}" y="${cy + 1.8}" class="pn">${n}</text>`;
  const stair = ([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pr"/>` + Array.from({ length: Math.floor(w / 1.7) }, (_, i) => `<path d="M${(x + 1.2 + i * 1.7).toFixed(1)} ${y + 1}v${h - 2}" class="ps"/>`).join('');
  // La chambre 4 se loge dans la pièce d'angle de l'aile centrale au premier : même dessin, étiquette posée à part.
  const extra = (F.lab || []).map(l => { const r4 = F.r.find(q => Math.abs(q[0] + q[2] / 2 - l[1]) < 1 && q[4] == null); return (hit(l[0]) && r4 ? `<rect x="${r4[0]}" y="${r4[1]}" width="${r4[2]}" height="${r4[3]}" class="pr hit"/>` : '') + lab(l[0], l[1], l[2]); }).join('');
  return `<svg class="plan" viewBox="8 8 150 118" role="img" aria-label="Plan du château, ${esc(F.titre)}">
    <defs><filter id="plw" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter>
      <pattern id="plh" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0v1.6" stroke="${ink}" stroke-width=".35" opacity=".55"/></pattern></defs>
    <g filter="url(#plw)">
      ${F.terr ? `<rect x="${F.terr[0]}" y="${F.terr[1]}" width="${F.terr[2]}" height="${F.terr[3]}" class="pt"/><text x="${F.terr[0] + F.terr[2] / 2}" y="${F.terr[1] + F.terr[3] / 2 + 1}" class="pg">Terrasse</text>` : ''}
      ${F.t.map(t => `<circle cx="${t[0]}" cy="${t[1]}" r="${t[2]}" class="pm"/>`).join('')}${F.m.map(q => `<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" class="pm"/>`).join('')}
      ${F.t.map(t => `<circle cx="${t[0]}" cy="${t[1]}" r="${t[2] - 2.6}" class="pr"/>`).join('')}
      ${F.e ? `<ellipse cx="${F.e[0]}" cy="${F.e[1]}" rx="${F.e[2]}" ry="${F.e[3]}" class="pm"/><ellipse cx="${F.e[0]}" cy="${F.e[1]}" rx="${F.e[2] - 2.4}" ry="${F.e[3] - 2.4}" class="${hit(F.e[4]) ? 'pr hit' : 'pr'}"/>${lab(F.e[4], F.e[0], F.e[1])}` : ''}
      ${F.r.map(q => room(...q)).join('')}${F.s.map(stair).join('')}${extra}
    </g>
    <g transform="translate(24 25) rotate(-63)" class="pc"><circle r="7.5"/><path d="M0 -10 2.2 0 0 10 -2.2 0Z"/><path d="M-10 0 0 -2.2 10 0 0 2.2Z" opacity=".55"/><text y="-11.5">N</text></g>
    <text x="118" y="121" class="pti">${esc(F.titre)}</text>
  </svg>`;
}
// La missive de chambre. Le château ne la donne qu'à un joueur que David a fait entrer (my_room répond « rien » sinon).
// Elle vient une fois, à l'arrivée, sur chaque appareil ; ensuite dans la fiche, « Ma chambre ». La promesse se tient quand la missive est refermée, ou tout de suite s'il n'y en a pas.
let ROOM_DONE = null;
function roomShow(force) {
  return new Promise(done => {
    if (!S.st || !S.token || isPlebe() || !inWalls() || (!force && store.get('evp_room')) || $('#rules')) return done(false);
    call('my_room', {}, 8000).then(r => {
      const m = r && r.room; if (!m || $('#rules')) return done(false);
      const el = document.createElement('div'); el.id = 'rules'; el.className = 'roomlt';
      const W = ['Tu as franchi le pont-levis sans finir dans les douves.', 'Les gardes t\'ont laissé passer. Une erreur, sans doute.', 'Te voilà dans les murs. Le château décline toute responsabilité.', 'Tu es entré au château. Personne n\'a encore porté plainte.'];
      el.innerHTML = `${force ? '' : `<div class="rwel"><b>${nb(W[Math.floor(Math.random() * W.length)])}</b><span>${nb('Une missive t\'attend : romps le sceau.')}</span></div>`}<p class="rhint">Touche le sceau pour le rompre</p>
        <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
        <div class="letter"><div class="lbody roomb"><h2>Tes appartements</h2><p class="lead">${nb('Le château a fait préparer pour toi')}</p>
          <p class="roomn"><small>Chambre</small><b>${esc(m.n)}</b></p><p class="rooms">${esc(m.floor || '')}${m.with ? ` · avec ${esc(m.with)}` : ''}</p>${planSvg(m)}${m.note ? `<p class="roomx">${esc(nb(m.note))}</p>` : ''}</div>
          <button class="gzb" data-act="roomok" id="rulesok">J'y vais</button></div>`;
      ROOM_DONE = done; document.body.appendChild(el);
      setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);
    }).catch(() => done(false));   // pas de réseau, château d'avant les chambres : on n'insiste pas, elle reviendra à la prochaine ouverture
  });
}
// La mémoire des missives lues (chambre, règles, annonces) : le téléphone la garde, le château aussi. Un autre appareil, une déconnexion ou une mise à jour ne les font plus revenir.
const SEEN = { ready: false, keys: new Set(), p: null, call: null, at: 0 };
function seenLoad() {
  if (SEEN.p) return SEEN.p;
  const loc = []; if (store.get('evp_room')) loc.push('room'); if (store.get('evp_rules')) loc.push('rules'); const a = store.get('evp_ann'); if (a && /^[0-9]+$/.test(a)) loc.push('ann' + a);
  SEEN.at = Date.now();
  SEEN.p = call('seen', { p_keys: loc.length ? loc : null }, 6000).then(r => { (r && r.keys || []).forEach(k => SEEN.keys.add(k)); SEEN.call = r && r.call ? r.call : null; if (SEEN.keys.has('room')) store.set('evp_room', '1'); if (SEEN.keys.has('rules')) store.set('evp_rules', '1'); })
    .catch(() => { SEEN.p = null; }).then(() => { SEEN.ready = true; });   // château injoignable : on se fie au téléphone, et on réessaiera
  return SEEN.p;
}
function seenSync() { if (!SEEN.ready || Date.now() - SEEN.at < 170000) return; SEEN.at = Date.now(); call('seen', { p_keys: null }, 6000).then(r => { (r && r.keys || []).forEach(k => SEEN.keys.add(k)); SEEN.call = r && r.call ? r.call : null; }).catch(() => {}); }
function seenMark(k) { SEEN.keys.add(k); call('seen', { p_keys: [k] }, 6000).catch(() => {}); }
// Le premier debout : entre 5 h 30 et 11 h, le premier joueur dans les murs qui ouvre le jeu est salué par le coq. Une seule demande par téléphone et par matin.
function coqCheck() {
  if (!S.st || !S.token || !inWalls() || isPlebe() || S.tv) return;
  const d = new Date(), hm = d.getHours() + d.getMinutes() / 60, day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  if (hm < 5.5 || hm >= 11 || store.get('evp_coq') === day) return; store.set('evp_coq', day);
  call('reveil', {}, 8000).then(r => { if (!r || !r.first) return; if (r.ann) store.set('evp_ann', String(r.ann)); coqShow(r.pts || 5); refresh(true); }).catch(() => store.set('evp_coq', null));
}
// L'oiseau de nuit (13/12, 3h05 à 5h30) : le château décide de la fenêtre (clé « hibou ») et donne 5 points une fois par joueur.
function hibouCheck() {
  if (!S.st || !S.token || !inWalls() || isPlebe() || S.tv) return;
  const d = new Date(), hm = d.getHours() + d.getMinutes() / 60, day = `${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}`;
  if (hm >= 5.5 || store.get('evp_hibou') === day) return;
  call('hibou', {}, 8000).then(r => { if (!r || r.err) return; if (!r.closed) store.set('evp_hibou', day); if (r.first) { hibouShow(r.pts || 5); refresh(true); } }).catch(() => {});
}
function hibouShow(pts) {
  if ($('#coq')) return; document.querySelectorAll('#rules.annlt').forEach(e => e.remove());
  const el = document.createElement('div'); el.id = 'coq'; el.className = 'hib';
  const stars = [[30, 40], [80, 90], [140, 30], [210, 70], [260, 24], [330, 60], [360, 120], [20, 150], [110, 170], [300, 170], [240, 140], [170, 110]].map(([x, y], i) => `<circle class="hbst" style="animation-delay:${(i * 0.37 % 2.6).toFixed(2)}s" cx="${x}" cy="${y}" r="${1.3 + (i % 3) * 0.6}" fill="#fff6d0"/>`).join('');
  el.innerHTML = `<svg class="coqs" viewBox="0 0 390 470" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="hbn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05071a"/><stop offset="1" stop-color="#1a1f45"/></linearGradient><radialGradient id="hbm"><stop offset="0" stop-color="#fffbe2"/><stop offset=".7" stop-color="#f6e7a8"/><stop offset="1" stop-color="#e7cf7a"/></radialGradient></defs>
    <rect width="390" height="470" fill="url(#hbn)"/>${stars}
    <g class="hbmoon" transform="translate(262 92)"><circle r="44" fill="url(#hbm)"/><circle cx="-14" cy="-12" r="6" fill="#e2cb78"/><circle cx="16" cy="14" r="8" fill="#e2cb78"/>
      <path d="M-20 2q6 5 12 0M6 2q6 5 12 0" stroke="#7a6326" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-6 18q6 4 12 0" stroke="#7a6326" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g class="hbz" fill="#cfd8ff" font-family="Georgia,serif" font-weight="700"><text x="40" y="-30" font-size="16">z</text><text x="54" y="-48" font-size="21">z</text><text x="72" y="-70" font-size="26">Z</text></g></g>
    <g class="hbbat" fill="#0b0d1c"><path d="M0 0c-6-6-14-6-18-2c4 0 6 3 6 6c-3-2-7-2-9 0c5 1 9 3 11 7c2-3 6-5 10-5c4 0 8 2 10 5c2-4 6-6 11-7c-2-2-6-2-9 0c0-3 2-6 6-6c-4-4-12-4-18 2z"/></g>
    <path d="M0 400C70 372 130 392 195 384C270 374 320 396 390 378V470H0Z" fill="#191832"/><path d="M0 430C90 410 150 426 230 418C300 412 350 424 390 416V470H0Z" fill="#100f22"/>
    <path d="M70 470V330h-8v-22h14v10h12v-10h14v10h12v-10h14v22h-8v140Z" fill="#0b0a18"/><rect class="hbwin" x="94" y="352" width="12" height="18" rx="6" fill="#ffcf6b"/>
    <path d="M150 300C210 290 300 296 390 286" stroke="#2a1c12" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M330 290l26-26M300 294l14 24" stroke="#2a1c12" stroke-width="6" stroke-linecap="round"/>
    <g class="hbowl" transform="translate(232 232)">
      <path d="M-34 10C-40 -40 40 -40 34 10C30 52 -30 52 -34 10Z" fill="#8a5a33"/><path d="M-20 18C-22 -2 22 -2 20 18C18 40 -18 40 -20 18Z" fill="#d9b48a"/>
      <path d="M-14 18l4 4l4-4l4 4l4-4l4 4l4-4M-14 28l4 4l4-4l4 4l4-4l4 4l4-4" stroke="#a9774c" stroke-width="2" fill="none"/>
      <path d="M-32 -24l-6-22l18 12ZM32 -24l6-22l-18 12Z" fill="#6e4424"/>
      <g class="hbeyes"><circle cx="-14" cy="-14" r="14" fill="#fff4c8" stroke="#3a2412" stroke-width="2.5"/><circle cx="14" cy="-14" r="14" fill="#fff4c8" stroke="#3a2412" stroke-width="2.5"/>
        <circle class="hbpup" cx="-11" cy="-12" r="6.5" fill="#120c08"/><circle class="hbpup" cx="17" cy="-12" r="6.5" fill="#120c08"/><circle cx="-9" cy="-15" r="2" fill="#fff"/><circle cx="19" cy="-15" r="2" fill="#fff"/>
        <path class="hblid" d="M-28 -28h56v14h-56z" fill="#8a5a33"/></g>
      <path d="M-5 -2l5 9l5-9z" fill="#f2b632" stroke="#8a5a12" stroke-width="1.2"/>
      <path class="hbwing" d="M-34 0C-50 14 -48 38 -30 44C-34 30 -34 16 -30 6Z" fill="#6e4424"/><path d="M34 0C50 14 48 38 30 44C34 30 34 16 30 6Z" fill="#6e4424"/>
      <path d="M-12 50l-4 8m8-8v8m12-8l4 8m-8-8v8" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/>
      <path d="M-26 -40c4-10 16-12 20-4c4-8 16-6 20 4c-8-4-12 0-20 0c-8 0-12-4-20 0z" fill="#c0392b"/><circle cx="22" cy="-44" r="4" fill="#fff"/></g></svg>
    <div class="cqtxt"><p class="cqbig hbbig">${'Hou hou'.split('').map((c, i) => `<i style="animation-delay:${(0.8 + i * 0.08).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</i>`).join('')}<i style="animation-delay:1.5s">&nbsp;!</i></p>
      <p class="cqsub">${nb('Coucou petit oiseau de nuit…')}</p><p class="cqpts">+${pts} points</p><p class="cqleg">${nb('Le château ronfle, toi tu veilles. La chouette t\'a vu traîner à cette heure-ci : elle ne dira rien à personne, sauf au classement.')}</p><button class="gzb" data-act="coqok">Hou hou !</button></div>`;
  document.body.appendChild(el); if (navigator.vibrate) navigator.vibrate([40, 120, 40]);
}
function coqShow(pts) {
  if ($('#coq')) return; document.querySelectorAll('#rules.annlt').forEach(e => e.remove());
  const el = document.createElement('div'); el.id = 'coq';
  const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 -58L7 -128L-7 -128Z" transform="rotate(${i * 30})"/>`).join('');
  el.innerHTML = `<svg class="coqs" viewBox="0 0 390 470" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="cqn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1c"/><stop offset="1" stop-color="#1b2140"/></linearGradient>
      <linearGradient id="cqd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4a86"/><stop offset=".45" stop-color="#e88a6a"/><stop offset=".75" stop-color="#ffc56e"/><stop offset="1" stop-color="#ffe9a8"/></linearGradient>
      <radialGradient id="cqs"><stop offset="0" stop-color="#fff6c8"/><stop offset=".6" stop-color="#ffd35e"/><stop offset="1" stop-color="#ff9d3c"/></radialGradient></defs>
    <rect width="390" height="470" fill="url(#cqn)"/><rect class="cqdawn" width="390" height="470" fill="url(#cqd)"/>
    <g class="cqsun"><g class="cqrays" fill="#ffe08a" opacity=".55">${rays}</g><circle r="54" fill="url(#cqs)"/></g>
    <path d="M0 400C70 372 130 392 195 384C270 374 320 396 390 378V470H0Z" fill="#2a2338"/><path d="M0 430C90 410 150 426 230 418C300 412 350 424 390 416V470H0Z" fill="#1a1626"/>
    <path d="M150 470V330h-8v-22h14v10h12v-10h14v10h12v-10h14v10h12v-10h14v22h-8v140Z" fill="#120f1c"/><path d="M186 470v-46a12 12 0 0124 0v46Z" fill="#ffcf6b" opacity=".85"/>
    <g class="cqbird" transform="translate(196 308)">
      <g class="cqtail"><path d="M-22 -34C-58 -78 -92 -70 -104 -40C-84 -56 -62 -52 -40 -22Z" fill="#12403a"/><path d="M-20 -30C-64 -60 -98 -40 -100 -8C-82 -30 -58 -32 -36 -16Z" fill="#1d6b5c"/><path d="M-18 -26C-56 -40 -86 -14 -82 14C-70 -8 -50 -14 -32 -10Z" fill="#0c2622"/><path d="M-24 -38C-50 -96 -84 -98 -100 -74C-78 -82 -58 -70 -40 -28Z" fill="#2a8a72"/></g>
      <path d="M-8 -2l-4 26m18-26l4 26" stroke="#e8a92a" stroke-width="5" stroke-linecap="round"/><path d="M-22 24h18m2 0h20" stroke="#e8a92a" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="0" cy="-26" rx="36" ry="28" fill="#b5451b"/><path d="M-30 -30C-20 -52 14 -52 26 -34C10 -24 -14 -22 -30 -30Z" fill="#d9692a"/><path d="M-22 -26C-6 -14 16 -16 28 -28C22 -6 -10 0 -22 -26Z" fill="#7d2c10"/>
      <g class="cqhead"><path d="M10 -40C14 -70 22 -84 34 -92C48 -86 50 -66 40 -40Z" fill="#e0a12c"/><path d="M14 -44C20 -60 26 -70 34 -76" stroke="#b5741a" stroke-width="3" fill="none"/>
        <circle cx="38" cy="-96" r="17" fill="#d9692a"/><path d="M24 -108c-2-12 6-18 10-8c2-12 12-14 13-2c6-8 14-2 9 8Z" fill="#d1281e"/><path d="M44 -84c8 2 8 16 0 20c-6-4-6-14 0-20Z" fill="#d1281e"/>
        <path d="M52 -100l22 5l-21 5Z" fill="#f2b632"/><path class="cqjaw" d="M52 -92l17 3l-17 6Z" fill="#d99a1e"/><circle cx="42" cy="-100" r="3.4" fill="#120c08"/><circle cx="43" cy="-101" r="1.1" fill="#fff"/></g>
      <g class="cqwaves" fill="none" stroke="#fff3c4" stroke-width="3.5" stroke-linecap="round"><path d="M92 -128a26 26 0 010 44"/><path d="M108 -140a44 44 0 010 68"/><path d="M124 -152a62 62 0 010 92"/></g>
    </g></svg>
    <div class="cqtxt"><p class="cqbig">${'COCORICO'.split('').map((c, i) => `<i style="animation-delay:${(1.5 + i * 0.07).toFixed(2)}s">${c}</i>`).join('')}<i style="animation-delay:2.1s">&nbsp;!</i></p>
      <p class="cqsub">${nb('Tu es le premier debout du château.')}</p><p class="cqpts">+${pts} points</p><p class="cqleg">${nb('L\'aurore t\'appartient. Les autres dorment encore.')}</p><button class="gzb" data-act="coqok">Fièrement</button></div>`;
  document.body.appendChild(el); if (navigator.vibrate) navigator.vibrate([60, 80, 60, 80, 220]);
}
// La missive de défaite : chaque perdant d'un défi réglé la reçoit, quand qu'il rouvre le jeu. Il s'incline ou il conteste (deux confirmations), sans limite de durée.
function lossLetter(d, direct) {
  if ($('#rules')) return; const me = S.st.me.id, w = duWins(d), stake = +d.stake || 10;
  const el = document.createElement('div'); el.id = 'rules'; el.className = 'losslt' + (direct ? ' crack open warn' : ''); el.dataset.duel = d.id;
  el.innerHTML = `<div class="rwel"><b>${nb('Un pli scellé de noir vient d\'arriver.')}</b><span>${nb('Mauvais présage. Romps le sceau.')}</span></div><p class="rhint">Touche le sceau pour le rompre</p>
    <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
    <div class="letter"><div class="lbody roomb lossa"><h2>Défaite</h2>${d.topic ? `<p class="lead">${esc(d.topic)}</p>` : ''}
        <p class="annt">${nb(`${names(w)} ${w.length > 1 ? 'ont gagné' : 'a gagné'} ce défi contre toi${d.by ? `, d'après ${d.by === me ? 'toi-même' : esc(P(d.by).p)}` : ''}.`)}</p>
        <p class="lossc">Il t'en coûte ${stake} points de mise. Le château t'en rend 3, par pitié.</p>
        <button class="glink" data-act="losswarn">Je conteste</button></div>
      <div class="lbody roomb lossb"><h2>Contester, vraiment ?</h2>
        <p class="annt">${nb('Le château prend les contestations très au sérieux : il les confie à David.')}</p>
        <p class="lossc">${nb('Si cette défaite est une invention, tes points reviennent et le menteur en répondra.')}</p>
        <p class="lossc">${nb('Si tu as vraiment perdu, tu perds une deuxième fois, en public, avec 5 points d\'amende. Les mauvais perdants finissent au pilori plus souvent qu\'à leur tour.')}</p>
        <input type="text" id="lossw" maxlength="120" placeholder="Ta version des faits (facultatif)">
        <button class="glink" data-act="lossgo">Je conteste, et je l'assume</button></div>
      <button class="gzb" data-act="lossok" id="rulesok">Je m'incline</button></div>`;
  document.body.appendChild(el);
  if (!direct) setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);
}
function lossShow() {
  if (!S.st || !S.token || !inWalls() || isPlebe() || S.tv || S.tab === 'bt' || ARRIVING || !SEEN.ready) return;
  if (document.querySelector('.modal,.reveal,#cer,#confess,#rules,#coq,.pontfx')) return; const me = S.st.me.id;
  const d = (S.st.duels || []).find(x => x.status === 'done' && Date.parse(x.at) > DU_NEW && x.members.some(m => m.id === me) && !duWins(x).includes(me) && x.by !== me && !SEEN.keys.has('duel' + x.id));
  if (d) lossLetter(d, false);
}
// L'annonce du château arrive en missive cachetée chez chaque joueur dans les murs, une fois par annonce et par appareil. Elle reste aussi en avis dans la gazette.
const FALC = `<div class="falc" aria-hidden="true"><svg viewBox="0 0 220 150"><g class="fwa"><path d="M112 70C92 30 62 8 22 10c26 12 44 32 62 66z" fill="#5a3d24"/></g>
    <path d="M52 74c24-14 62-16 96-8l16-9c8-3 17 1 20 8l14 4-14 5c-4 8-14 12-24 10-32 12-72 12-104 2l-34 16 12-20-20-4z" fill="#3b2614"/><path d="M150 67c8-6 20-6 28 0-6 8-20 9-28 0z" fill="#e9d9b8"/><circle cx="170" cy="66" r="2.6" fill="#1a0f06"/><path d="M184 65l14 4-13 4z" fill="#d9a441"/>
    <path d="M96 90l-4 16m18-15l2 16" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/><g class="fpl"><rect x="78" y="104" width="46" height="30" rx="2" fill="#efe3c2" stroke="#8a6f44"/><path d="M78 104l23 16 23-16" fill="none" stroke="#8a6f44"/><circle cx="101" cy="122" r="5" fill="#a3241b"/></g>
    <g class="fwb"><path d="M118 72C104 22 70-6 26-8c30 16 48 40 64 84z" fill="#3b2614"/><path d="M110 66C96 34 74 14 50 6" fill="none" stroke="#6b4a22" stroke-width="2"/></g></svg></div>`;
// Le faucon apporte le pli : en 3D ; s'il ne peut pas voler (pas de WebGL, module introuvable), le faucon dessiné prend le relais. La missive doit porter la classe « wait » avant d'être posée.
function falconDeliver(el) {
  const flat = () => { if (!el.isConnected) return; el.classList.remove('wait'); el.classList.add('fly'); setTimeout(() => el.classList.remove('fly'), 3400); };
  import('./faucon.js?v=' + V).then(m => { if (!el.isConnected) return; const f = m.flyFalcon(el); el.classList.remove('wait'); el.classList.add('fly3'); f.done.then(() => el.classList.remove('fly3')); }).catch(flat);
}
// La relance du confessionnal : l'admin la lance, chaque joueur dans les murs qui n'a glissé aucun billet la reçoit par faucon. Lue dès le sceau rompu.
function callShow() {
  if (!SEEN.call || !S.st || !S.token || !inWalls() || isPlebe() || S.tv || S.tab === 'bt' || ARRIVING || +S.st.me.billets > 0) return;
  if (SEEN.keys.has('call' + SEEN.call) || document.querySelector('.modal,.reveal,#cer,#confess,#rules,#coq,.pontfx')) return;
  const el = document.createElement('div'); el.id = 'rules'; el.className = 'annlt calllt wait'; el.dataset.call = String(SEEN.call);
  el.innerHTML = `${FALC}<div class="rwel"><b>${nb('Un pli qui sent l\'encens vient de tomber du ciel.')}</b><span>${nb('Le confessionnal s\'impatiente. Romps le sceau.')}</span></div><p class="rhint">Touche le sceau pour le rompre</p>
    <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
    <div class="letter"><div class="lbody roomb"><h2>Le confessionnal t'attend</h2><p class="lead">${nb('Le château a remarqué ton silence')}</p>
      <p class="annt">${nb('Tout le monde ici a son dossier. Sauf ceux que tu protèges.')}</p>
      <p class="lossc">${nb('Glisse un billet sur quelqu\'un : une vérité embarrassante, de préférence vérifiable. C\'est anonyme pour tous, sauf pour le château, qui n\'oublie rien.')}</p>
      <p class="lossc">${nb('Sans billets, pas de rumeurs. Sans rumeurs, pas de pilori. Et un château sans pilori, c\'est un séminaire.')}</p>
      <button class="glink" data-act="lossok">Je n'ai rien à dire (c'est faux)</button></div>
      <button class="gzb" data-act="callgo" id="rulesok">Passer à confesse</button></div>`;
  document.body.appendChild(el); falconDeliver(el);
  setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);
}
function annShow() {
  const a = S.st && S.st.ann; if (!a || !a.id || !a.t || !S.token || !inWalls() || isPlebe() || S.tv || S.tab === 'bt' || ARRIVING) return;
  if (!SEEN.ready) { seenLoad(); return; }   // on attend de savoir ce que le château a déjà vu partir
  if (store.get('evp_ann') === String(a.id) || store.get('evp_anns') === String(a.id) || SEEN.keys.has('ann' + a.id) || document.querySelector('.modal,.reveal,#cer,#confess,#rules,#coq,.pontfx')) return;
  const el = document.createElement('div'); el.id = 'rules'; el.className = 'annlt'; el.dataset.ann = String(a.id);
  el.classList.add('wait');   // le pli reste caché tant que le faucon ne l'a pas lâché
  el.innerHTML = `${FALC}<div class="rwel"><b>${nb('Un faucon du château vient de te lâcher un pli.')}</b><span>${nb('Romps le sceau pour le lire.')}</span></div><p class="rhint">Touche le sceau pour le rompre</p>
    <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
    <div class="letter"><div class="lbody roomb"><h2>Oyez, oyez !</h2>${annChest(a.t) || annRapt(a.t) || annRsvp(a.t) ? (([h, ...r]) => `${annRsvp(a.t) ? CUP : annRapt(a.t) ? GONE.replace('wsvg', 'chest') : CHEST}<p class="annh">${esc(nb(h))}</p><p class="annt">${esc(nb(r.join('\n').trim()))}</p>`)(annTxt(a.t).split('\n')) : `<p class="annt">${esc(nb(annTxt(a.t)))}</p>`}</div>${annMenu(a.t) ? '<button class="gzb" data-act="annmenus">Voir les menus</button>' : ''}${annRsvp(a.t) ? rsvpBtns(a.id) : '<button class="gzb" data-act="annmis" id="rulesok">J\'ai lu</button>'}</div>`;
  document.body.appendChild(el);
  falconDeliver(el);
  setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);
}
// L'arrivée dans les murs, déclarée par David : le pont s'abaisse (si on vient de le voir changer), la missive de chambre, puis la lettre des règles.
let ARRIVING = false;
async function arrival(live) {
  if (ARRIVING || !S.st || !inWalls() || isPlebe() || S.tv) return; ARRIVING = true; let seen = false;
  try { await seenLoad(); } catch (e) { /* on se fie au téléphone */ }
  // Un nouvel arrivant ne reçoit pas par faucon l'annonce d'avant son entrée : elle reste lisible dans la gazette.
  if ((live || !store.get('evp_room')) && S.st.ann && S.st.ann.id) store.set('evp_anns', String(S.st.ann.id));
  try {
    if (live) { try { await pontLower(); } catch (e) { /* le dessin ne retient jamais l'entrée */ } toast('Bienvenue dans les murs.'); }
    if (!document.querySelector('.modal,.reveal,#cer,#confess')) seen = await roomShow(false);
  } catch (e) { /* rien ne doit empêcher de jouer */ } finally { ARRIVING = false; }
  rulesShow(live || seen ? !store.get('evp_rules') : false);   // après la missive, les règles suivent toujours si elles n'ont jamais été lues ici ; sinon la règle d'avant (le téléphone de l'inscription seulement)
}
// Le grimoire des scores : la deuxième page de la lettre des règles, pour qui veut le détail des calculs. Les chiffres sont ceux du château (evp.essai_regles les vérifie).
function grimHtml() {
  const F = (t, f, q) => `<div class="gs"><h3>${t}</h3><p class="gfx">${f}</p><p>${nb(q)}</p></div>`;
  return `<h2>Grimoire des scores</h2><p class="lead">${nb('Traité de comptabilité castrale, à l\'usage des anciens taupins')}</p>
    ${F('Axiome du grand livre', '<i>S</i>(toi) = <span class="gsum">∑</span><sub><i>i</i></sub> <i>δ<sub>i</sub></i> &nbsp;et&nbsp; <i>S</i> ≥ 0', 'Ton score est la somme de tout ce que tu as gagné ou perdu. Il est minoré par 0. La suite est donc bornée inférieurement, contrairement à ta dignité.')}
    ${F('Théorème de l\'arrivant', '<i>S</i><sub>0</sub> = méd { <i>S</i>(<i>j</i>), <i>j</i> ∈ Murs }', 'À ta première entrée, le château te complète jusqu\'à la médiane des joueurs déjà présents. Arriver tard ne coûte donc rien. Médiane et non moyenne : c\'est un estimateur robuste aux valeurs aberrantes, et il y en a toujours une dans le groupe. Démonstration laissée au lecteur.')}
    ${F('Lemme de la corporation', '<i>C</i> = <span class="gfr"><b>1</b><b><i>n</i></b></span> <span class="gsum">∑</span><sub><i>j</i></sub> <i>S</i>(<i>j</i>) + <i>B</i>', 'Moyenne arrondie de ses n membres entrés au château, plus les points B que le château distribue selon son bon plaisir. Moyenne et non somme : être nombreux ne sert à rien, il faut être bons. Corollaire : chaque point que tu gagnes en rapporte 1/n à ta corporation. Tu es une dérivée partielle.')}
    ${F('Proposition du portraitiste', '<i>g</i>(<i>k</i>) = min ( <span class="gbin"><b><i>k</i>+2</b><b>2</b></span> , 15 ) + <i>β</i>', 'k compte les gens de la photo avec qui tu n\'avais jamais posé : 3, 6, 10 puis 15 points. Oui, ce sont des nombres triangulaires. β vaut 2, 5 ou 10 selon que la photo réunit 2, 3 ou 4 corporations. Reposer avec les mêmes donne k = 0 : la photo est idempotente.')}
    ${F('Espérance du quiz', '<b>E</b>[<i>G</i>] = 8<i>p</i> − 2(1 − <i>p</i>) &gt; 0 &nbsp;⟺&nbsp; <i>p</i> &gt; <span class="gfr"><b>1</b><b>5</b></span>', 'Juste : +8, et +12 si la personne traîne dans le dernier tiers du classement. Faux : −2. Répondre au hasard reste rentable en espérance. Nous n\'avons rien dit.')}
    ${enigHtml()}
    ${F('Défi, jeu à somme non nulle', '(+20) + (−7) = 13 ≠ 0', 'À deux, chacun mise 10. Le vainqueur finit à +20, le vaincu à −7, la revanche ne rapporte plus que +10. Le château paie la différence, il n\'a jamais su compter. À cinq, mise de 5 : +35 pour le vainqueur, −2 pour les autres.')}
    ${F('Suite des missions', '<i>u</i><sub>1</sub> = 10, &nbsp;<i>u</i><sub>2</sub> = 5, &nbsp;<i>u</i><sub>3</sub> = 0', 'Trouvée du premier coup : 10. Au second essai : 5. Ensuite : rien. Suite décroissante et minorée, donc convergente. Elle converge vite.')}
    ${F('Menus revenus', '<span class="gfr"><b>∂<i>S</i></b><b>∂ générosité</b></span> = 0', 'Ton cadeau donne 3 points à l\'autre et rien à toi. Les six secrets du château valent 13 points en tout. Les parchemins : 3, 2, puis 1. Blind test : 3 au premier, 1 au suivant, 3 pour l\'artiste. Le pilori : −10, sans appel.')}
    ${F('Heure dorée', '<i>h</i> : <i>x</i> ↦ 2<i>x</i>', 'Homothétie de rapport 2 sur les photos, le quiz, les missions et les secrets. Elle ne dure pas. Rien de ce qui est beau ne dure.')}
    <p class="gend">${nb('C.Q.F.D. ∎ Toute réclamation est à adresser au château, par écrit, en trois exemplaires, avec démonstration.')}</p>`;
}
// L'énigme du grimoire : un article comme les autres, mais son encadré se touche. Une seule copie par joueur, corrigée par le château (la réponse n'est jamais ici).
const ENIG = { open: false, busy: false, res: null };
function enigHtml() {
  let done = ENIG.res; if (!done) { try { done = JSON.parse(store.get('evp_enig') || 'null'); } catch (e) { done = null; } }
  const P = t => `<p class="genr">${nb(t)}</p>`;
  const verdict = !done ? '' : done.already && done.right == null ? P('Ta copie est déjà rendue. Gontran ne corrige pas deux fois.')
    : done.right && done.first ? P(`Exact, et tu es le premier à avoir trouvé cette page. Gontran recule bien plus loin que ne le croyait ta khôlleuse. +${done.pts} points, et le droit d'expliquer ça au dîner.`)
    : done.right ? P(`Exact. Mais ${done.by || 'quelqu\'un'} a trouvé cette page avant toi : +${done.pts} points, comme tout le monde. Le château récompense les premiers, pas les meilleurs.`)
    : done.first ? P(`Faux, mais tu es le premier à avoir trouvé cette page. Trouver une copie cachée dans un grimoire de comptabilité mérite salaire : +${done.pts} points.`)
    : P(`Faux. Et ${done.by || 'quelqu\'un'} était passé par là avant toi : +${done.pts} points pour la curiosité.`);
  const sol = done && done.sol ? `<p class="gsol"><b>${nb('Solution.')}</b> ${nb(done.sol)}</p>` : '';
  const form = ENIG.open && !done ? `<div class="genf"><input id="enigin" inputmode="decimal" maxlength="20" autocomplete="off" placeholder="en cm"><button class="btn" data-act="enigok">Rendre ma copie</button></div>` : '';
  return `<div class="gs genig"><h3>Problème de la guirlande</h3><button class="gfx genb" data-act="enig"><i>ℓ</i> = 2π<i>R</i> + 1 &nbsp;⟹&nbsp; <i>h</i> = ?</button>
    <p>${nb('La tour ronde du château a 5 m de rayon. Gontran l\'enlace d\'une guirlande, bien tendue au ras des pierres, puis lui ajoute 1 m. Il saisit la guirlande en un seul point et recule, tant qu\'elle reste tendue. À combien du mur se trouve sa main ? Réponse au centimètre près, ou presque. Problème ouvert : le château récompense toute copie, même fausse. Une seule par taupin.')}</p>${form}${verdict}${sol}</div>`;
}
function enigPaint() { const g = document.querySelector('#rules .genig'); if (!g) return; const t = document.createElement('div'); t.innerHTML = enigHtml(); g.replaceWith(t.firstElementChild); const i = $('#enigin'); if (i) i.focus(); }
function rulesShow(force) {
  if (!S.st || (!force && (store.get('evp_rules') || !store.get('evp_new')))) return; if ($('#rules')) return;   // d'elle-même, la lettre ne vient qu'une fois, sur le téléphone de l'inscription
  const R = [['🏰', 'Cour', 'Le classement, la gazette et les nouvelles du château.'], ['📸', 'Photo', 'Pose avec d\'autres invités. Plus vous êtes nombreux, et nouveaux les uns pour les autres, plus ça rapporte.'],
    ['❓', 'Quiz', 'Devine qui a répondu quoi. Juste, tu gagnes. Faux, tu perds un peu.'], ['⚔️', 'Défi', 'Défie qui tu veux, à ce que tu veux. Le gagnant rafle la mise.'], ['🖼️', 'Galerie', 'Toutes les photos du week-end. Vote pour ta préférée.']];
  const el = document.createElement('div'); el.id = 'rules';
  // Une seule lettre cachetée. Le sceau rompu, le rabat se lève et la lettre se déplie : la règle du jeu, puis une ligne par onglet, avec la barre du bas en légende.
  el.innerHTML = `<p class="rhint">Touche le sceau pour le rompre</p>
    <button class="env" data-act="rule" aria-label="Rompre le sceau"><span class="envf"></span><span class="seal2"><i class="h1"><b>EVP</b></i><i class="h2"><b>EVP</b></i></span></button>
    <div class="letter"><div class="lbody"><h2>Les règles du château</h2><p class="lead">${nb(`Tu fais partie d'une corporation. Chaque point que tu gagnes compte pour elle. La meilleure, à la fin du week-end, hérite du château.`)}</p>
      ${R.map(r => `<div class="rl"><span class="ric">${r[0]}</span><div><b>${r[1]}</b><p>${nb(r[2])}</p></div></div>`).join('')}
      <div class="rnav">${R.map(r => `<span><b>${r[0]}</b>${r[1]}</span>`).join('')}</div><p class="rleg">les onglets, en bas de ton écran</p><button class="glink" data-act="grim">Comment les scores sont calculés</button></div>
      <div class="lbody gbody">${grimHtml()}<button class="glink" data-act="grimback">Revenir aux règles</button></div>
      <button class="gzb" data-act="rulesok" id="rulesok">Entrer dans la cour</button></div>`;
  document.body.appendChild(el);
  setTimeout(() => { if (el.isConnected && !el.classList.contains('open')) el.classList.add('hint'); }, 4000);   // rien ne s'est passé : on dit quoi faire
}
function closeModal() { document.querySelectorAll('.modal').forEach(m => { const b = m.querySelector(':scope > button.btn.sec'); if (b) b.click(); else m.remove(); }); }
const MODAL_X = `<button class="btn sec" style="max-width:240px;flex:0 0 auto">Fermer</button>`;
// Une seule feuille à la fois : classement, corporation, fiche d'un joueur se remplacent l'une l'autre.
function sheet(html, cls = '') { const m = document.querySelector('.modal'); if (!m) { const n = modal(html); if (cls) n.classList.add(cls); return n; } m.className = 'modal ' + cls; m.innerHTML = html + MODAL_X; m.scrollTop = 0; return m; }
function modal(html) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = html + MODAL_X;
  const close = () => { if (!m.isConnected) return; m.remove(); try { if (history.state && history.state.evpModal) history.back(); } catch (e) {} };
  m.addEventListener('click', e => { if (e.target.closest('[data-hold]')) return; if (e.target === m || e.target.closest('button.btn.sec')) close(); });
  document.body.appendChild(m);
  try { history.pushState({ evpModal: 1 }, ''); } catch (e) {}
  return m;
}
window.addEventListener('popstate', () => { document.querySelectorAll('.modal').forEach(m => m.remove()); });

// ----------------------------------------------------------------- photo
const PH = { thumb: null, full: null, sel: new Set(), busy: false, orion: false };
function viewPhoto() {
  const st = S.st, me = st.me.id, mine = st.photos.filter(p => p.creator === me);
  let h = `<div class="pad"><h2>Photo</h2>`;
  h += (st.phres || []).filter(r => r.no !== me).map(r => `<div class="card" style="border-color:${r.st === 'valid' ? 'var(--ok)' : 'var(--ko)'}">${phresTxt(r, me)}</div>`).join('');
  if (st.frozen) h += FROZEN('Plus de nouvelle photo : la galerie reste ouverte.');
  else if (!PH.full) h += `<label class="btn">Prendre la photo<input class="phin" type="file" accept="image/*" capture="environment" hidden></label><p></p>
      <label class="btn sec">Choisir dans mes photos<input class="phin" type="file" accept="image/*" hidden></label>`;
  else h += `<div class="card"><img src="${PH.thumb}" alt="" style="width:100%;border-radius:10px"><h3 style="margin-top:10px">Qui est sur la photo avec toi ?</h3>
      ${HOUSES.map((H, k) => { const L = st.players.filter(p => p.id !== me && p.h === k); return L.length ? `<div class="phh" style="--hc:${H.c}"><button class="chip" data-act="phall" data-h="${k}">${H.e} ${esc(H.n)} : tous</button><div class="faces">${L.map(p => face(p.id, (PH.sel.has(p.id) ? 'on' : '') + (p.in === false ? ' away' : ''), 'phsel')).join('')}</div></div>` : ''; }).join('')}
      ${st.me.orion ? `<button class="opt ${PH.orion ? 'on' : ''}" data-act="phorion">${PH.orion ? '✅' : '⬜'} Photo prise dehors, sous Orion</button>` : ''}
      <button class="btn" data-act="phsend" ${!PH.busy ? '' : 'disabled'}>${PH.busy ? 'Envoi…' : PH.sel.size ? `Envoyer (${PH.sel.size + 1} sur la photo) : ils devront confirmer` : 'Envoyer mon selfie'}</button><p></p><button class="btn sec" data-act="phcancel">Annuler</button></div>`;
  if (mine.length) h += `<h3 style="margin-top:18px">En attente de confirmation</h3>` + mine.map(p => `<div class="card">En attente de : <b>${names(p.members.filter(m => m.c !== true).map(m => m.id))}</b>. Dis-leur d'ouvrir l'app.<p></p><button class="btn sm sec" data-act="photono" data-id="${esc(p.id)}">Annuler cette photo</button></div>`).join('');
  $('#view').innerHTML = h + `</div>`;
  document.querySelectorAll('.phin').forEach(inp => inp.addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const i = await loadImg(f); PH.full = fit(i, 1280, 0.76, 520000); PH.thumb = fit(i, 360, 0.62, 60000); PH.sel.clear(); if (S.tab === 'photo') viewPhoto(); } catch (er) { toast(er.message); }
  }));
}

// ----------------------------------------------------------------- quiz
const QZ = { q: null, res: null, loading: false, spin: false, why: '', shown: null, fresh: false };
// Trois écus au départ : chaque question en coûte un. Une fois la bourse vide, un écu revient une heure après la dernière question, un seul à la fois.
// La question se tire au boulier des rumeurs : un globe de verre en 3D (boulier.js, chargé à part). Sans 3D, il reste la roue.
let boul = null, boulP = null;
function loadBoulier() { return boulP || (boulP = import('./boulier.js?v=' + V).then(m => (boul = m.createBoulier() || false)).catch(() => (boul = false))); }
// Une question en attente : le billet ouvert reste à l'écran et on vote dessus. Sinon le globe revient au repos.
function mountBoulier() {
  const put = () => { const h = $('#boulier'); if (!h || S.tab !== 'quiz') return; if (boul === false) return viewQuiz(); if (!boul) return;
    h.classList.add('on'); boul.mount(h); const q = QZ.q;
    if (q && !q.done) { if (QZ.shown !== q.qid || boul.phase !== 'done') { boul.show(quizSlip(q)); QZ.shown = q.qid; } } else if (!QZ.spin) { QZ.shown = null; boul.rest(); } };
  if (boul) put(); else if (boul === null) loadBoulier().then(put);
}
// Le billet plié dans la boule : la question, et la réponse à attribuer quand il y en a une.
const quizSlip = q => { const def = Q[q.qkey]; return q.text ? { t: q.text } : def ? { t: def.t, a: String(def.o ? def.o[q.answer] : q.answer) } : { t: '' }; };
const quizHead = () => { const n = Math.max(0, +S.st.me.quiz_left || 0); return `<div class="pad qzidle"><div class="qzhd"><h2>Quiz</h2><div class="ecus">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div></div><p class="mut" style="align-self:flex-start;margin:-4px 0 0">Devine qui a répondu quoi. Une question par écu, un écu revient chaque heure.</p>`; };
const quizIdle = () => { const me = S.st.me, n = Math.max(0, +me.quiz_left || 0);
  return `${quizHead()}
    ${boul === false ? `<div class="wheelbox"><b></b><div class="wheel ${QZ.spin ? 'spin' : ''}"></div></div>` : `<div class="boulier" id="boulier"></div>`}
    ${S.st.frozen ? FROZEN('Le quiz est fermé.') : n > 0 ? `<button class="btn" data-act="qzdraw" ${QZ.spin ? 'disabled' : ''}>${boul === false ? 'Tourner la roue' : 'Tirer une boule'}</button>${QZ.why && !QZ.spin ? `<p class="mut">${esc(QZ.why)}</p>` : ''}` : `<p class="mut">${me.quiz_at ? `Prochain écu à ${esc(h2m(me.quiz_at))}` : (QZ.why ? esc(QZ.why) : '')}</p>${perkN(1) ? `<button class="btn sec" data-act="pkhorse">Enfourcher le destrier · ${perkN(1)}</button>` : ''}`}
    ${S.st.rumor && S.st.rumor.st === 'open' ? `<div class="gz open qzrum"><div class="gzin">${rumorBox(S.st.rumor)}</div></div>` : ''}</div>`; };
async function viewQuiz() {
  const v = $('#view');
  if (!QZ.q && !QZ.loading && S.st.me.quiz_open && !QZ.spin) {   // une question déjà tirée attend sa réponse
    QZ.loading = true;
    try { QZ.q = await call('quiz_next'); QZ.res = null; } catch (e) { QZ.q = null; }
    QZ.loading = false; if (S.tab !== 'quiz' || !$('#view')) return;
  }
  if (QZ.q && QZ.q.done) { QZ.why = QZ.q.wait ? '' : QZ.q.why; QZ.q = null; }
  if (!QZ.q) { v.innerHTML = quizIdle(); mountBoulier(); return; }
  const q = QZ.q;
  if (boul !== false) {   // le billet sorti de la boule reste à l'écran : les quatre visages sont posés dessus, on vote là
    const r = QZ.res, fresh = QZ.fresh; QZ.fresh = false;
    v.innerHTML = `${quizHead()}<div class="boulier" id="boulier"><div class="qzvote ${fresh ? 'in' : ''} ${r ? 'done' : ''}">${q.options.map(id => face(id, r ? (id === r.subject ? 'good' : (id === r.choice ? 'bad' : '')) : '', r ? '' : 'qzans')).join('')}</div></div>
      ${r ? `<p class="qzres" style="color:${r.correct ? 'var(--ok)' : 'var(--ko)'}"><b>${r.correct ? `Bien vu ! +${+r.pts} points` : `Raté, c'était ${esc(P(r.subject).p)}. ${+r.pts} point${r.pts < -1 ? 's' : ''}`}</b></p><button class="btn" data-act="qznext">${(+S.st.me.quiz_left || 0) > 0 && !S.st.frozen ? 'Question suivante' : 'Continuer'}</button>` : `<p class="mut qzres">Touche un visage sur le billet.</p>`}</div>`;
    mountBoulier(); return;
  }
  let h = `<div class="pad"><h2>Quiz</h2>`;
  {
    const def = Q[q.qkey];
    const text = q.text ? esc(q.text) : def ? `${esc(def.t)}<br><br><b style="font-size:1.25rem;color:var(--gold)">« ${esc(def.o ? def.o[q.answer] : q.answer)} »</b>` : '';
    h += `<div class="card"><p>${text}</p><div class="faces" style="grid-template-columns:repeat(2,1fr)">${q.options.map(id => face(id, 'big ' + (QZ.res ? (id === QZ.res.subject ? 'good' : (id === QZ.res.choice ? 'bad' : '')) : ''), QZ.res ? '' : 'qzans')).join('')}</div></div>`;
    if (QZ.res) h += `<div class="card" style="border-color:${QZ.res.correct ? 'var(--ok)' : 'var(--ko)'}">${QZ.res.correct ? `Bien vu ! +${+QZ.res.pts} points` : `Raté, c'était ${esc(P(QZ.res.subject).p)}. ${+QZ.res.pts} point${QZ.res.pts < -1 ? 's' : ''}`}</div><button class="btn" data-act="qznext">${(+S.st.me.quiz_left || 0) > 0 && !S.st.frozen ? 'Question suivante' : 'Continuer'}</button>`;
  }
  $('#view').innerHTML = h + `</div>`;
}

// ----------------------------------------------------------------- défi
const DF = { sel: new Set(), type: '', detail: '' };
const DTYPES = ['🎯 Fléchettes', '🎮 Switch', '🎲 Jeu de société', '🃏 Cartes', '✊ Pierre-feuille-ciseaux', '💪 Bras de fer', '🧠 Culture générale', '🏃 Épreuve sportive', '✨ Autre'];
const dfWhy = () => !DF.sel.size ? 'Touche d\'abord au moins un joueur' : 'Choisis un type de défi, ou précise-le';
const dfOk = () => DF.sel.size >= 1 && DF.sel.size <= 7 && (!!DF.type || DF.detail.trim().length >= 3);
const PKP = { act: '', n: 0, to: null };
function pickSheet(title, ok, label) { const me = S.st.me.id; PKP.to = null;
  sheet(`<h2>${esc(title)}</h2><div class="faces">${S.st.players.filter(p => p.id !== me && p.in !== false && ok(p)).map(p => face(p.id, '', 'pkpick')).join('')}</div><p></p><button class="btn" data-act="pkpickgo" ${off(true, 'Choisis d\'abord quelqu\'un')}>${esc(label)}</button>`); }
function mugSheet() { const me = S.st.me.id;
  sheet(`<h2>La chope</h2><div class="faces">${S.st.players.filter(p => p.id !== me && p.in !== false).map(p => face(p.id, PKM.to === p.id ? 'on' : '', 'pkmugto')).join('')}</div><input type="text" id="pkd" maxlength="40" placeholder="Ce que tu veux boire" value="${esc(PKM.drink || '')}"><p></p><button class="btn" data-act="pkmuggo" ${off(!PKM.to, 'Choisis d\'abord quelqu\'un')}>Exiger ce verre</button>`); }
function viewDefi() {
  const st = S.st, me = st.me.id, lance = DF.lance && perkN(5) > 0, stake = (DF.sel.size >= 4 ? 5 : 10) * (lance ? 3 : 1);
  let h = `<div class="pad"><h2>Défi</h2>`;
  const live = st.duels.filter(d => d.status !== 'invite' || d.creator === me || d.members.some(m => m.id === me && m.a));
  const isOld = d => d.status === 'done' && Date.now() - Date.parse(d.at) > 20 * 60000;   // les défaites anciennes restent contestables : elles descendent sous le formulaire
  const card = d => {
    const ids = d.members.map(m => m.id), my = d.members.find(m => m.id === me), tp = d.topic ? topicOf(d) + ' · ' : '';
    if (d.status === 'invite') return `<div class="card">${tp}Défi lancé à ${names(ids.filter(i => i !== me))} (${+d.pot} points en jeu). En attente de : <b>${names(d.members.filter(m => !m.a).map(m => m.id))}</b>${d.creator === me ? `<p></p><button class="btn sm sec" data-act="duelno" data-id="${esc(d.id)}">Annuler</button>` : ''}</div>`;
    if (d.status === 'playing') {
      const w = duWins(d), young = Date.now() - Date.parse(d.at) < 15 * 60000;
      if (duClaim(d) && DR.duel !== d.id) return w.includes(me)
        ? `<div class="card">⚔️ ${tp}${names(ids)}. ${d.by === me ? 'Tu as annoncé' : esc(P(d.by).p) + ' a annoncé'} la victoire de <b>${names(w)}</b>. En attente qu'un perdant confirme : ${names(ids.filter(i => !w.includes(i)))}.</div>`
        : `<div class="card alert">⚔️ ${tp}<b>${esc(P(d.by).p)}</b> annonce la victoire de <b>${names(w)}</b> (${+d.pot} points en jeu).<div class="row" style="margin-top:8px"><button class="btn sm" data-act="resok" data-id="${esc(d.id)}">Je confirme ma défaite</button><button class="btn sm sec" data-act="resno" data-id="${esc(d.id)}">Ce n'est pas ça</button></div></div>`;
      return `<div class="card alert">⚔️ ${tp}En jeu : ${names(ids)}, ${+d.pot} points en jeu. Quand c'est joué : <b>qui a gagné ?</b>${resBox(d, me)}${young && !DR.sel.size ? `<p></p><button class="btn sm sec" data-act="duelout" data-id="${esc(d.id)}">Je n'ai rien demandé : annuler ce défi</button>` : ''}</div>`;
    }
    if (d.status === 'dispute') return d.cby ? `<div class="card" style="border-color:var(--ko)">⚖️ ${tp}Défi contesté par <b>${esc(P(d.cby).p)}</b> (${names(ids)}). Les gains sont suspendus : le château tranche.</div>`
      : `<div class="card" style="border-color:var(--ko)">${tp}Désaccord sur le gagnant : ${d.members.map(m => `${esc(P(m.id).p)} désigne <b>${m.v ? esc(P(m.v).p) : 'personne'}</b>`).join(' ; ')}.
      <p class="mut">Mettez-vous d'accord : dès que tout le monde désigne le même gagnant, le défi se règle tout seul. Sinon un admin tranche.</p>${my ? voteBox(d) : ''}</div>`;
    if (d.status === 'done') { const w = duWins(d), lost = !w.includes(me);
      return `<div class="card" style="border-color:var(--ok)">🏆 ${tp}<b>${names(w)}</b> ${w.length > 1 ? `ont gagné le défi (${names(ids)}) et se partagent` : `a gagné le défi (${names(ids)}) et rafle`} ${+d.pot} points.${lost && w.length === 1 && perkN(4) ? `<p></p><button class="btn sm" data-act="pksword" data-id="${esc(d.id)}">Dégainer l'épée</button>` : ''}${lost && !d.cby ? `<p></p><button class="btn sm sec" data-act="contest" data-id="${esc(d.id)}">Contester</button>` : ''}</div>`; }
    return `<div class="card mut">Défi ${d.status === 'refused' ? 'refusé' : 'annulé'} (${names(ids)}).</div>`;
  };
  h += live.filter(d => !isOld(d)).map(card).join('');
  if (st.frozen) h += FROZEN('Plus de nouveau défi.') + `</div>`;
  else h += `<h3 style="margin-top:14px">Déclarer un défi</h3><p class="mut">1. Touche 1 à 7 joueurs, adversaires ou coéquipiers. Personne n'a rien à accepter : le défi part tout de suite.</p><div class="faces">${st.players.filter(p => p.id !== me).map(p => face(p.id, (DF.sel.has(p.id) ? 'on' : '') + (p.in === false ? ' away' : ''), 'dfsel')).join('')}</div>
    <p class="mut" style="margin-top:14px">2. Quel défi ? Une fois joué, tu désigneras le ou les vainqueurs.</p><div class="chips">${DTYPES.map((t, i) => `<button class="${DF.type === t ? 'on' : ''}" data-act="dftype" data-i="${i}">${esc(t)}</button>`).join('')}</div>
    ${perkN(5) ? `<div class="chips" style="margin-top:8px"><button class="${lance ? 'on' : ''}" data-act="dflance">Lance : mise ×3</button></div>` : ''}<input type="text" id="dfdetail" maxlength="40" placeholder="Précision, si tu veux (ex. : en 301, en 3 manches)" value="${esc(DF.detail)}"><p></p>
    <button class="btn" data-act="dfsend" ${off(!dfOk(), dfWhy())}>⚔️ Déclarer le défi (mise ${stake} points chacun)</button></div>`;
  const old = live.filter(isOld); if (old.length) h += `<div class="pad" style="padding-top:0"><h3>Tes défaites, toujours contestables</h3>${old.map(card).join('')}</div>`;
  $('#view').innerHTML = h;
  const di = $('#dfdetail'); if (di) di.addEventListener('input', e => { DF.detail = e.target.value; setOff($('[data-act="dfsend"]'), !dfOk(), dfWhy()); });
}

// ----------------------------------------------------------------- galerie
const GA = { items: [], more: true, loaded: false };
async function viewGalerie(append) {
  if (!GA.loaded || append) {
    try { const r = await call('gallery', { p_offset: append ? GA.items.length : 0 }, 30000); GA.items = append ? GA.items.concat(r) : r; GA.more = r.length === 12; GA.loaded = true; }
    catch (e) { toast(e.message); }
    if (S.tab !== 'galerie' || !$('#view')) return;
  }
  const st = S.st, me = st.me.id, pv = new Set(st.me.pv || []), out = !inWalls(), open = !st.frozen && !out;
  $('#view').innerHTML = `<div class="pad"><h2>Galerie</h2>${GA.items.length ? out ? '' : `<div class="card"><b>⭐ Photo du week-end</b><p class="mut" style="margin:4px 0 0">${open ? `Donne jusqu'à 3 voix à tes photos préférées (pas celles où tu apparais). Il t'en reste ${Math.max(0, 3 - pv.size)}. Résultat à la cérémonie.` : 'Les votes sont clos. Résultat à la cérémonie.'}</p></div>` : '<p class="mut">Aucune photo validée pour l\'instant. À vous de jouer.</p>'}
    <div class="grid">${GA.items.filter(p => okImg(p.thumb)).map(p => { const mine = p.members.some(m => m.id === me), on = pv.has(p.id);
      return `<figure><img data-act="full" data-id="${esc(p.id)}" src="${p.thumb}" alt="" loading="lazy"><figcaption>${p.orion ? '✨ ' : ''}${names(p.members.map(m => m.id))}</figcaption>${open && !mine ? `<button class="vote ${on ? 'on' : ''}" data-act="vph" data-id="${esc(p.id)}">${on ? '★ Ma voix' : '☆ Voter'}</button>` : ''}${out ? `<button class="vote ${p.sealed ? 'on' : ''}" data-act="vseal" data-id="${esc(p.id)}">${p.sealed ? '● ' : '○ '}${+p.seals || 0}</button>` : (+p.seals ? `<small class="seals">● ${+p.seals}</small>` : '')}</figure>`; }).join('')}</div>
    <p></p>${GA.more ? '<button class="btn sec" data-act="gamore">Plus de photos</button>' : ''}<p></p><button class="btn sec sm" data-act="garefresh">Actualiser</button></div>`;
}

// ----------------------------------------------------------------- admin
let AD = null, CR = null, QA = null, CE = null, ADH = null, ADS = store.get('evp_adm') || 'direct';
const ANN = ['Blind test dans 10 minutes au salon', 'À table !', 'Photo de groupe dans la cour dans 5 minutes', 'Le brunch est servi'];
// Indiscrétions : ce que des informateurs (présents ou non) ont confié à l'admin sur un joueur. La source n'est montrée qu'ici.
// Deux temps : en devinette dans la gazette (« On murmure que quelqu'un, ici, … Qui ? »), puis la révélation avec le prénom.
const GOSSIP_MSG = 'Hello {prenom} ! Mission top secrète 🤫 Je prépare une surprise pour le week-end du 11 décembre et j\'ai besoin de toi. Aurais-tu un secret ou une anecdote sur {cibles}, qu\'a priori personne d\'autre que toi ne connaît ? Une ou deux phrases suffisent. Et surtout, pas un mot à qui que ce soit !';
const waNum = t => { let d = String(t || '').replace(/\D/g, ''); if (/^0\d{9}$/.test(d)) d = '33' + d.slice(1); else if (d.startsWith('00')) d = d.slice(2); return d; };
const orList = L => L.length < 2 ? (L[0] || '') : L.slice(0, -1).join(', ') + ' ou ' + L[L.length - 1];
const askGroup = inf => ((AD && AD.asks) || []).filter(x => x.inf === inf);
function askMsg(inf) {   // un seul message par personne interrogée, pour tous les invités qu'on lui a attribués et qui attendent encore
  const L = askGroup(inf), todo = L.filter(x => x.st === 'todo'), subs = (todo.length ? todo : L.filter(x => x.st !== 'done')).map(x => x.p);
  return String((AD && AD.gmsg) || GOSSIP_MSG).replace(/\{prenom\}/g, inf.split(' ')[0]).replace(/\{cibles?\}/g, orList(subs.length ? subs : L.map(x => x.p)));
}
const askLink = inf => { const tel = waNum((askGroup(inf)[0] || {}).tel); return `https://wa.me/${tel}?text=${encodeURIComponent(askMsg(inf))}`; };
// La récolte : à qui je demande un secret sur qui, où en est chaque demande, et la réponse gardée.
// Une réponse gardée devient une indiscrétion ; si elle vient d'un invité, il ne recevra jamais la question correspondante au quiz.
function gossipTab(a) {
  const asks = a.asks || [], G = (a.gossip || []).filter(g => !g.st || g.st === 'ok'), guests = (a.invites || []).filter(v => v.role !== 'plebe').map(v => v.p), everyone = (a.invites || []).map(v => v.p), arg = o => esc(JSON.stringify(o));
  const name = id => { const p = a.players.find(x => x.id === id); return p ? p.p : '?'; };
  const by = new Map(); asks.forEach(x => { if (!by.has(x.inf)) by.set(x.inf, []); by.get(x.inf).push(x); });
  const cnt = k => asks.filter(x => x.st === k).length, ST = { todo: 'À envoyer', sent: 'En attente', done: 'Reçue', none: 'Rien' };
  const has = new Set(G.map(g => String(g.p || name(g.who)).toLowerCase())), bare = guests.filter(n => !has.has(n.toLowerCase()));
  const cell = x => x.st === 'done' ? `<span>${BLIND() ? 'billet scellé' : esc(((a.gossip || []).find(g => g.id === x.g) || {}).t || 'reçue')}</span>`
    : x.st === 'none' ? `<button class="btn sm sec" data-act="adm" data-a="ask_set" data-arg="${arg({ id: x.id, status: 'todo' })}">Rouvrir</button>`
    : `<input type="text" id="ans${+x.id}" maxlength="200" placeholder="a déjà…"><button class="btn sm" data-act="askkeep" data-id="${+x.id}">Garder</button> <button class="btn sm sec" data-act="adm" data-a="ask_set" data-arg="${arg({ id: x.id, status: 'none' })}">Rien</button> <button class="btn sm sec" data-act="adm" data-a="ask_del" data-arg="${arg({ id: x.id })}">×</button>`;
  const groups = [...by.entries()].map(([inf, L], i) => { const left = L.filter(x => x.st === 'todo').length;
    return `<div class="askg"><div class="askh"><b>${esc(inf)}</b>${L[0].guest ? ' <span class="mut">· invité</span>' : ''}
      <button class="btn sm ${left ? '' : 'sec'}" data-act="askwa" data-inf="${esc(inf)}">WhatsApp${left ? ` (${left})` : ''}</button> <button class="btn sm sec" data-act="askcopy" data-inf="${esc(inf)}">Copier</button></div>
      <div class="row"><input type="tel" id="tel${i}" value="${esc(L[0].tel || '')}" placeholder="Téléphone"><button class="btn sm sec" style="flex:0 0 auto" data-act="asktel" data-inf="${esc(inf)}" data-i="${i}">OK</button></div>
      <table class="askt">${L.map(x => `<tr class="st-${esc(x.st)}"><td>sur <b>${esc(x.p)}</b></td><td>${ST[x.st] || ''}</td><td>${cell(x)}</td></tr>`).join('')}</table></div>`; }).join('');
  const wait = (a.gossip || []).filter(g => g.st === 'pending');
  const queue = wait.length ? `<div class="card alert" id="gqueue"><h3>Billets à approuver (${wait.length})</h3>${wait.map(g => `<div class="log"><b>${esc(g.src || '?')}</b> sur <b>${esc(g.p || '')}</b>
      ${g.t == null ? '<p class="mut">Sous scellé : ce billet te concerne.</p>' : `${BLIND() ? `<p class="mut">Billet scellé.</p><input type="hidden" id="gq${+g.id}" value="${esc(g.t)}">` : `<input type="text" id="gq${+g.id}" maxlength="200" value="${esc(g.t)}" style="margin:6px 0">`}<button class="btn sm" data-act="gosok" data-id="${+g.id}">Approuver</button> <button class="btn sm sec" data-act="adm" data-a="gossip_no" data-arg="${arg({ id: g.id })}">Refuser</button>`}</div>`).join('')}</div>` : '';
  const ru = S.st.rumor && S.st.rumor.st === 'open' ? S.st.rumor : null;
  const rumCard = ru ? `<div class="card alert"><h3>Rumeur en cours</h3><p>« ${esc(ru.t)} » · ${+ru.n} votes · fin à ${esc(h2m(ru.ends))}</p><button class="btn sm" data-act="rumadm" data-a="stop">Clore maintenant</button> <button class="btn sm sec" data-act="rumadm" data-a="void">Annuler sans résultat</button></div>` : '';
  const launch = `<div class="card rumtop"><h3>🤫 Rumeurs</h3><p class="mut">Le château tire un billet neuf sur quelqu'un qui est dans les murs. Tout le monde vote, toi compris : tu ne sais pas lequel sort. ${G.length} billet${G.length > 1 ? 's' : ''} en réserve.</p>
    ${ru ? '' : '<button class="btn" data-act="rumrand">🤫 Lancer une rumeur (20 min)</button>'}
    <p class="mut" style="margin:12px 0 6px">Pas assez de billets ? Le faucon va secouer ceux qui sont dans les murs et n'ont encore rien confié.</p><button class="btn sm sec" data-act="billetcall">🦅 Relancer les silencieux par missive</button></div>`;
  return `${rumCard}${launch}${queue}<div class="card" id="asks"><h3>Récolte (${asks.length})</h3><p class="mut">À envoyer ${cnt('todo')} · En attente ${cnt('sent')} · Reçues ${cnt('done')} · Sans réponse ${cnt('none')}</p>${groups || '<p class="mut">Personne à interroger pour l\'instant.</p>'}</div>
    <div class="card"><h3>Demander à quelqu'un</h3>
      <select id="askwho"><option value="">Quelqu'un hors de la liste</option>${everyone.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>
      <input type="text" id="askname" maxlength="40" placeholder="Son prénom, si elle ne vient pas" style="margin:8px 0"><input type="tel" id="asktel" maxlength="20" placeholder="Téléphone (facultatif)">
      <p class="mut" style="margin:10px 0 6px">Sur qui ?</p><div class="chips">${guests.map(n => `<button class="chip pick" data-act="askpick" data-p="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <button class="btn sm" data-act="askadd">Ajouter</button></div>
    <div class="card" id="gossip"><h3>Billets gardés (${G.length})</h3>
      <div class="row"><button class="btn sm sec" data-act="blindtog">${BLIND() ? 'Lire les billets' : 'Sceller les billets'}</button></div>${bare.length ? `<p class="mut">Rien encore sur ${bare.length} invités : ${bare.map(esc).join(', ')}.</p>` : ''}
      <select id="goswho"><option value="">Qui est concerné ?</option>${guests.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>
      <input type="text" id="gostxt" maxlength="200" placeholder="a déjà…" style="margin:8px 0"><input type="text" id="gossrc" maxlength="60" placeholder="Source (pour toi seul)">
      <select id="gosguest" style="margin:8px 0"><option value="">La source ne joue pas</option>${everyone.map(n => `<option value="${esc(n)}">Source : ${esc(n)} (écarté de la question)</option>`).join('')}</select>
      <button class="btn sm" data-act="gosadd">Garder</button>
      ${G.map(g => `<div class="log"><b>${esc(g.p || name(g.who))}</b> ${BLIND() ? '<span class="mut">billet scellé</span>' : esc(g.t)}${g.src ? ` <span class="mut">· ${esc(g.src)}${g.sp ? ', écarté du quiz' : ''}</span>` : ''}<p></p>
      <button class="btn sm ${g.quiz === false ? 'sec' : ''}" data-act="adm" data-a="gossip_quiz" data-arg="${arg({ id: g.id, on: g.quiz === false })}">${g.quiz === false ? 'Hors quiz' : 'Au quiz ✓'}</button>
      ${g.out || ru ? '' : `<button class="btn sm" data-act="rumadm" data-a="start" data-arg="${arg({ id: g.id, minutes: 20 })}">Faire courir la rumeur (20 min)</button> `}
      ${g.out ? '<span class="mut">Révélée</span>' : `${g.riddle ? '<span class="mut">Devinette publiée</span> ' : `<button class="btn sm" data-act="adm" data-a="gossip_riddle" data-arg="${arg({ id: g.id })}">En devinette</button> `}<button class="btn sm sec" data-act="adm" data-a="gossip_out" data-arg="${arg({ id: g.id })}">Révéler qui c'est</button>`}
      <button class="btn sm sec" data-act="adm" data-a="gossip_del" data-arg="${arg({ id: g.id })}">Supprimer</button></div>`).join('')}</div>
    <div class="card"><h3>Message envoyé</h3><p class="mut">{prenom} : la personne interrogée. {cibles} : le ou les invités.</p><textarea id="gmsg" rows="7" maxlength="900">${esc(a.gmsg || GOSSIP_MSG)}</textarea><p></p><button class="btn sm" data-act="gmsgsave">Enregistrer</button></div>`;
}
function crierCard(C) {
  if (!C) return '';
  if (!CRIER_ON) return `<div class="card"><h3>${CRIER} Faire une annonce</h3><p class="mut">Elle arrive en pli cacheté, par le faucon, chez chaque joueur dans les murs, et dans la gazette.</p>
    <div class="chips">${ANN.map((t, i) => `<button data-act="annpre" data-i="${i}">${esc(t)}</button>`).join('')}</div>
    <div class="row"><input type="text" id="anntxt" maxlength="280" placeholder="Ton annonce"><button class="btn sm" style="flex:0 0 auto" data-act="anngo">Publier</button></div></div>`;
  return `<div class="card ${C.todo.length ? 'alert' : ''}"><h3>${CRIER} Gontran, le Crieur (${C.todo.length})</h3><p class="mut">Ses messages pour le groupe WhatsApp, déjà dans sa voix. Corrige si tu veux, puis « WhatsApp ».</p>${C.todo.length > 1 ? `<button class="btn sm sec" data-act="cri" data-a="skip_all" data-id="0" data-confirm="Ignorer les ${C.todo.length} messages en attente ?">Tout ignorer (${C.todo.length})</button>` : ''}
    ${C.todo.map(m => `<div class="log"><textarea rows="4" id="cri${+m.id}">${esc(crierVoice(m.t, m.id))}</textarea><div class="row" style="margin-top:6px"><button class="btn sm" data-act="criwa" data-id="${+m.id}">WhatsApp</button><button class="btn sm sec" data-act="cricopy" data-id="${+m.id}">Copier</button><button class="btn sm sec" data-act="cri" data-a="skip" data-id="${+m.id}">Ignorer</button></div><span class="mut">${ago(m.at)}</span></div>`).join('') || '<p class="mut">Rien à crier pour l\'instant.</p>'}
    <h3 style="margin-top:12px">Faire une annonce</h3><p class="mut">Elle s'affiche en bandeau dans le jeu de chacun et dans la gazette, puis arrive ici, prête pour WhatsApp.</p>
    <div class="chips">${ANN.map((t, i) => `<button data-act="annpre" data-i="${i}">${esc(t)}</button>`).join('')}</div>
    <div class="row"><input type="text" id="anntxt" maxlength="280" placeholder="Ton annonce"><button class="btn sm" style="flex:0 0 auto" data-act="anngo">Publier</button></div>
    ${C.done.length ? `<p class="mut" style="margin-top:10px">Déjà traités :</p>${C.done.map(m => `<div class="log mut">${m.skip ? 'Ignoré' : 'Crié'} · ${esc(m.t.slice(0, 60))}${m.t.length > 60 ? '…' : ''} <button class="btn sm sec" data-act="cri" data-a="undo" data-id="${+m.id}">Remettre</button></div>`).join('')}` : ''}</div>`;
}
// Le dessin d'un QR code à partir de ses cases (une ligne par rangée, en hexadécimal), comme la base les garde.
function qrSvg(bits) {
  const m = /^(\d{2}):([0-9a-f.]+)$/.exec(bits || ''); if (!m) return '';
  const n = +m[1], rows = m[2].split('.'); let d = '';
  for (let r = 0; r < n && r < rows.length; r++) for (let c = 0; c < n; c++) if ((parseInt(rows[r][c >> 2] || '0', 16) >> (3 - (c & 3))) & 1) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 4}v${n + 4}H0z"/><path fill="#0d1424" d="${d}"/></svg>`;
}
function qrCard(A) {
  if (!A) return '';
  return `<div class="card"><h3>🗝️ Parchemins cachés (${A.items.length})</h3><p class="mut">Des QR codes à imprimer, découper et cacher dans le château. Qui en vise un avec son téléphone gagne 3 points s'il est le premier, 2 s'il est le deuxième, 1 ensuite. La chasse est ${A.on ? '<b style="color:var(--ok)">ouverte</b>.' : '<b>fermée</b> : ouvre-la une fois les parchemins cachés.'}</p>
    <button class="btn sm" data-act="qrprint">Voir et imprimer la planche</button> <button class="btn sm sec" data-act="qron" data-on="${A.on ? 0 : 1}">${A.on ? 'Fermer la chasse' : 'Ouvrir la chasse'}</button>
    ${A.items.map(x => `<div class="log">n° ${+x.n} · ${x.by.length ? x.by.map(esc).join(', ') : '<span class="mut">pas encore trouvé</span>'}</div>`).join('')}</div>`;
}
function cerAdminCard(C) {
  if (!C) return '';
  const nm = ids => (ids || []).map(id => esc(P(id).p)).join(', ');
  const line = (c, i) => {
    let t = 'Mot de la fin';
    if (c.t === 'intro') t = 'Ouverture';
    else if (c.t === 'trophy') t = `${esc(c.icon)} ${esc(c.title)} : <b>${nm(c.ids)}</b>${c.more ? ` et ${+c.more} autres` : ''} (${esc(c.val)})`;
    else if (c.t === 'photo') t = `⭐ Photo du week-end : <b>${nm(c.ids)}</b> (${esc(c.val)})`;
    else if (c.t === 'house') t = `${ord(c.rank)} corporation : ${(HOUSES[c.h] || HOUSES[0]).e} <b>${esc((HOUSES[c.h] || HOUSES[0]).n)}</b> (${+c.tot})${c.second && c.second.length ? `, devant ${c.second.map(x => esc((HOUSES[x.h] || HOUSES[0]).n) + ' (' + (+x.tot) + ')').join(' et ')}` : ''}`;
    else if (c.t === 'prix' || c.t === 'cache' || c.t === 'twist') t = `${c.t === 'twist' ? '🌀 One last thing : ' : ''}${esc(c.icon)} ${esc(c.title)} : <b>${nm(c.ids)}</b> (+${+c.pts}${(c.ids || []).length > 1 ? ' chacun' : ''})`;
    else if (c.t === 'palmares') t = `📜 Palmarès express : ${(c.items || []).map(x => `${esc(x.icon)} <b>${nm(x.ids)}</b>${+x.pts ? ' +' + (+x.pts) : ''}`).join(' · ')}`;
    else if (c.t === 'race') t = `🏁 Course des corporations : ${(c.houses || []).slice().sort((a, b) => a.rank - b.rank).map(x => `${ord(x.rank)} <b>${esc(HOUSES[x.h].n)}</b> (${+x.tot})`).join(', ')}`;
    else if (c.t === 'podium3') t = `👑 Podium : ${(c.list || []).map(x => `<b>${esc(P(x.id).p)}</b> (${+x.s})`).join(', ')}`;
    else if (c.t === 'montage') t = `🖼️ Montage des ${+c.n} photos`;
    else if (c.t === 'podium') t = `${c.rank === 1 ? '👑 Héritier du château' : ord(c.rank) + ' joueur'} : <b>${esc(P(c.id).p)}</b> (${+c.s})`;
    return `<div class="log" ${C.step === i + 1 ? 'style="background:rgba(231,195,106,.14)"' : ''}>${i + 1}. ${t} <button class="btn sm sec" data-act="cerset" data-s="${i + 1}">Montrer</button></div>`;
  };
  return `<div class="card"><h3>🏆 Cérémonie${C.step ? ' · en cours' : ''}</h3><p class="mut">Une carte à la fois, sur tous les téléphones et sur le grand écran : les prix spéciaux, le palmarès, la course des corporations, le podium, puis le montage et l'affiche. Les prix ne sont versés que si les scores sont figés. Tu avances avec « Suivant », ici ou sur l'écran de la cérémonie. ${C.frozen ? 'Les scores sont figés : ce palmarès est définitif.' : 'Les scores ne sont pas figés : c\'est une répétition, ce palmarès peut encore bouger et les prix ne sont pas versés.'} Toi seul vois cette liste.</p>
    ${C.step ? `<button class="btn sm" data-act="cerset" data-s="${Math.min(C.n, C.step + 1)}">Suivant ▶</button> <button class="btn sm sec" data-act="cerset" data-s="0">Arrêter la cérémonie</button>` : `<button class="btn sm" data-act="cerstart">Lancer la cérémonie</button>`}
    ${C.steps.map(line).join('')}</div>`;
}
// Le téléphone d'un joueur en clair, d'après ce que son navigateur annonce.
function device(ua) {
  ua = String(ua || ''); let os = '?', br = '?', m;
  if ((m = /iPhone OS (\d+)[_.](\d+)/.exec(ua)) || (m = /CPU OS (\d+)[_.](\d+)/.exec(ua))) os = `${/iPad/.test(ua) ? 'iPad' : 'iPhone'} iOS ${m[1]}.${m[2]}`;
  else if ((m = /Android (\d+)/.exec(ua))) { os = 'Android ' + m[1]; const d = /Android [^;]+; ([^;)]+)\)/.exec(ua); if (d && !/^K$|wv/.test(d[1].trim())) os += ' ' + d[1].trim().slice(0, 18); }
  else if (/Windows/.test(ua)) os = 'Windows'; else if (/Mac OS X/.test(ua)) os = 'Mac'; else if (/Linux/.test(ua)) os = 'Linux';
  if (/FBAN|FBAV|Instagram|WhatsApp/.test(ua)) br = 'navigateur d\'une appli';
  else if ((m = /SamsungBrowser\/(\d+)/.exec(ua))) br = 'Samsung Internet ' + m[1];
  else if ((m = /(?:CriOS|Chrome)\/(\d+)/.exec(ua))) br = 'Chrome ' + m[1];
  else if ((m = /(?:FxiOS|Firefox)\/(\d+)/.exec(ua))) br = 'Firefox ' + m[1];
  else if ((m = /Version\/(\d+)[^ ]* (?:Mobile\/\S+ )?Safari/.exec(ua))) br = 'Safari ' + m[1];
  return os + ' · ' + br;
}
function healthCard(H) {
  if (!H) return `<div class="card"><h3>📱 Santé des téléphones</h3><p class="mut">Le suivi n'est pas encore activé dans la base.</p></div>`;
  const col = (v, warn, bad) => v == null ? 'var(--mut)' : v >= bad ? 'var(--ko)' : v >= warn ? 'var(--gold)' : 'var(--ok)';
  const row = x => { const d = x.d || {}, c = d.cour, hl = d.hall, r = d.rtt;
    return `<div class="log"><b>${esc(x.p || 'Inconnu')}</b>${x.anon ? ' (pas connecté)' : ''} · ${esc(device(x.ua))}${d.v ? ` · v${esc(d.v)}` : ''} <span class="mut">· ${ago(x.at)}</span><br>
      ${c ? `<span style="color:${col(c.ms, 45, 70)}">cour 3D ${+c.ms} ms/image</span>` : '<span class="mut">cour 3D : pas mesurée</span>'}${hl ? ` · <span style="color:${col(hl.ms, 34, 60)}">accueil ${+hl.ms} ms/image${hl.niv ? ', allégé ' + (+hl.niv) : ''}</span>` : ''}
      · ${r ? `<span style="color:${col(r.med, 400, 1000)}">château ${+r.med} ms (max ${+r.max})</span>` : '<span class="mut">réseau : pas mesuré</span>'}${d.net ? ` · <span style="color:var(--gold)">${+d.net} appel${d.net > 1 ? 's' : ''} sans réponse</span>` : ''}
      · <span style="color:${x.errs ? 'var(--ko)' : 'var(--ok)'}">${+x.errs} erreur${x.errs > 1 ? 's' : ''}</span>${d.gl ? `<br><span class="mut">${esc(d.gl)} · écran ${+d.w}×${+d.h} ×${+d.dpr}${d.conn ? ' · ' + esc(d.conn) : ''}</span>` : ''}</div>`; };
  return `<div class="card"><h3>📱 Santé des téléphones (${H.phones.length})</h3><p class="mut">Chaque téléphone envoie ses mesures 25 secondes après l'ouverture du jeu, puis toutes les 4 minutes. Vert : fluide. Jaune : à surveiller. Rouge : ça rame ou ça plante. La cour 3D tourne volontairement à 33 ms par image au repos.</p>
    ${H.phones.map(row).join('') || '<p class="mut">Aucune mesure reçue pour l\'instant.</p>'}
    ${H.sans_mesure && H.sans_mesure.length ? `<p class="mut">Inscrits sans mesure : ${H.sans_mesure.map(esc).join(', ')}</p>` : ''}
    ${H.errors.length ? `<h3 style="margin-top:12px">Dernières erreurs</h3>${H.errors.slice(0, 25).map(e => `<div class="log"><b>${esc(e.p || 'Inconnu')}</b> · ${esc(device(e.ua))} <span class="mut">· ${ago(e.at)}</span><br>${e.k === 'boot' ? '🚫 ' : ''}${esc(e.m)}${e.d && e.d.at ? ` <span class="mut">(${esc(e.d.at)}${e.d.tab ? ', onglet ' + esc(e.d.tab) : ''})</span>` : ''}</div>`).join('')}
      <p></p><button class="btn sm sec" data-act="admhealthclear">Effacer les erreurs</button>` : ''}</div>`;
}
const inviteLink = code => location.origin + location.pathname.replace(/index\.html$/, '') + '#k=' + code;
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copié'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); toast(ok ? 'Copié' : 'Copie impossible sur ce navigateur'); }
}
async function viewAdmin() {
  const keep = AD && $('#admroot') ? window.scrollY : -1;   // après une action, on reste au même endroit de la page
  if (keep < 0) $('#view').innerHTML = `<div class="pad"><h2>Admin</h2><p class="mut">Chargement…</p></div>`;
  try { AD = await call('admin_state'); } catch (e) { if ($('#view')) $('#view').innerHTML = `<div class="pad">${esc(e.message)}</div>`; return; }
  [ADH, CR, QA, CE] = await Promise.all([call('admin_health', {}, 8000), call('crier', {}, 8000), call('qr_admin', {}, 8000), call('ceremony', {}, 8000)].map(x => x.catch(() => null)));
  if (S.tab !== 'admin' || !$('#view')) return;
  paintAdmin(); if (keep >= 0) window.scrollTo(0, keep);
}
const ADTABS = [['direct', 'En direct'], ['gossip', 'Rumeurs'], ['setup', 'Préparer'], ['players', 'Joueurs'], ['final', 'Final']];
function paintAdmin() {
  if (!AD || S.tab !== 'admin' || !$('#view')) return;
  const HL = ADH;
  const a = AD, nm = id => esc((a.players.find(p => p.id === id) || {}).p || '?');
  const split = k => Q[k].o.map((o, i) => `${esc(o)} : ${a.players.filter(p => p.answers[k] === i).length}`).join(' · ');
  const arg = o => esc(JSON.stringify(o)), ht = houseTotals(S.st), live = ht.filter(h => h.cnt), gap = live.length ? Math.max(...live.map(h => h.tot)) - Math.min(...live.map(h => h.tot)) : 0;
  let auto = 'désactivé'; if (a.freeze_at) { const d = ts(a.freeze_at); if (!isNaN(d)) auto = d.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  const idOf = new Map(a.players.map(p => [p.p, p.id])), pilBtn = (id, name, why) => pilOf(P(id)) ? `<button class="btn sm" data-act="pilfree" data-id="${esc(id)}">Libérer du pilori</button>` : `<button class="btn sm sec" data-act="pilopen" data-id="${esc(id)}" data-p="${esc(name)}" data-why="${esc(why || '')}">⛓️ Pilori</button>`;
  const SEC = {
    direct: () => `${(a.falcons || []).length ? `<div class="card alert" id="fqueue"><h3>Faucons à relire (${a.falcons.length})</h3>${a.falcons.map(f => `<div class="log"><b>${esc(f.p)}</b> : ${esc(f.t)}<p></p><button class="btn sm" data-act="adm" data-a="falcon_ok" data-arg="${arg({ id: f.id })}">Lâcher</button> <button class="btn sm sec" data-act="adm" data-a="falcon_no" data-arg="${arg({ id: f.id })}">Refuser</button></div>`).join('')}</div>` : ''}
      <div class="card"><b>Heure dorée</b> · ${a.golden ? `jusqu'à ${esc(h2m(a.golden))}` : 'éteinte'}<p></p>${a.golden ? `<button class="btn sm sec" data-act="adm" data-a="golden" data-arg="${arg({ minutes: '0' })}">Éteindre</button>` : ['30', '60', '90'].map(m => `<button class="btn sm" data-act="adm" data-a="golden" data-arg="${arg({ minutes: m })}">${m} min</button>`).join(' ')}</div>${crierCard(CR)}
    <div class="card"><h3>Points de corporation</h3><p class="mut">Une bonne action, une punition : de −3 à +3, avec un motif que tout le monde lira dans la gazette. Écart actuel entre la première et la dernière corporation : ${gap} points.</p>
      <input type="text" id="hpreason" maxlength="80" placeholder="Motif (ex. : a fait la vaisselle de tout le monde)">
      ${ht.map((h, i) => `<div class="log"><b>${h.e} ${esc(h.n)}</b> · ${h.tot} (moyenne ${h.avg}${h.b ? `, corporation ${h.b > 0 ? '+' : ''}${h.b}` : ''})<br>${[-3, -2, -1, 1, 2, 3].map(d => `<button class="btn sm ${d < 0 ? 'sec' : ''}" data-act="admhp" data-h="${i}" data-d="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join(' ')}</div>`).join('')}</div>
    ${betAdminCard(S.st)}
    <div class="card"><h3>Défis à arbitrer (${a.disputes.length})</h3>${a.disputes.map(d => `<div class="log">${d.cby ? `${d.topic ? esc(d.topic) + ' · ' : ''}<b>${nm(d.cby)}</b> conteste la victoire de ${(d.winners || []).map(nm).join(', ') || 'personne'}${d.why ? ` : « ${esc(d.why)} »` : ''}` : `${d.status === 'dispute' ? 'Désaccord' : 'Sans résultat depuis 3h'} : ${d.members.map(m => `${nm(m.id)} vote ${m.v ? nm(m.v) : 'rien'}`).join(' ; ')}`}<br>${d.cby && (d.winners || []).length ? `<button class="btn sm" data-act="adm" data-a="resolve" data-confirm="Le résultat annoncé était le bon ? Les vainqueurs sont repayés, le contestataire perd 5 points." data-arg="${arg({ duel: d.id, winner: '', keep: '1' })}">Résultat confirmé</button> ` : ''}${d.members.some(m => m.id === S.st.me.id) ? '<span class="mut">Tu es l\'un des joueurs de ce défi : laisse plutôt un autre admin trancher.</span><br>' : ''}
      ${d.members.map(m => `<button class="btn sm" data-act="adm" data-a="resolve" data-confirm="${esc(P(m.id).p + ' gagne ce défi ? Les points sont versés tout de suite.')}" data-arg="${arg({ duel: d.id, winner: m.id })}">${nm(m.id)} gagne</button>`).join(' ')} <button class="btn sm sec" data-act="adm" data-a="resolve" data-confirm="Rembourser ce défi ? Chacun reprend sa mise." data-arg="${arg({ duel: d.id, winner: '' })}">Rembourser</button></div>`).join('') || '<p class="mut">Rien.</p>'}</div>
    <div class="card"><h3>🎵 Blind test</h3><p class="mut">Préparer une playlist, lancer une partie, passer les morceaux : tout se fait dans la régie.</p><button class="btn sm" data-act="tab" data-t="bt">Ouvrir la régie du blind test</button></div>
    <div class="card"><h3>Gazette (${(a.feed || []).length})</h3><p class="mut">Retirer une ligne l'efface de la gazette, sans changer les points.</p>${(a.feed || []).map(f => `<div class="log"><span class="mut">${NEWS[f.k] || 'Brève'} ·</span> ${feedLine(f)} <button class="btn sm sec" data-act="adm" data-a="feed_hide" data-arg="${arg({ id: f.id })}">Retirer</button></div>`).join('') || '<p class="mut">Rien pour l\'instant.</p>'}</div>`,
    gossip: () => gossipTab(a),
    setup: () => `<div class="card"><h3>Liens personnels</h3><p class="mut">Un lien par joueur, à envoyer en message privé, avant le lien du village : il le reconnaît et le reconnecte tout seul. La plèbe, en bas de liste, passe par le lien du village envoyé au groupe.</p>
      <button class="btn sm" data-act="admlinks">Copier tous les messages (non inscrits)</button>
      ${(a.invites || []).slice().sort((x, y) => (x.role === 'plebe') - (y.role === 'plebe')).map(v => `<div class="log"><b>${esc(v.p)}</b>${v.role === 'plebe' ? ' · plèbe' : ''}${v.pris ? ' · ✓ inscrit' : ''}<br><button class="btn sm sec" data-act="admcopy" data-p="${esc(v.p)}" data-c="${esc(v.code)}">Copier le message</button> <a class="btn sm sec" href="https://wa.me/?text=${encodeURIComponent(INVITE_MSG(v.p, inviteLink(v.code)))}" target="_blank" rel="noopener">WhatsApp</a></div>`).join('')}</div>
    <div class="card"><h3>Pas encore inscrits (${a.missing.length})</h3><p>${a.missing.map(n => `<span class="tagx">${esc(n)}<button data-act="admrdel" data-p="${esc(n)}" aria-label="Retirer">×</button></span>`).join(' ') || 'Tout le monde est là.'}</p>
      <div class="row"><input type="text" id="addname" maxlength="30" placeholder="Ajouter un invité (prénom)"><select id="addrole" style="flex:0 0 auto;width:auto"><option value="plebe">Plèbe</option><option value="joueur">Joueur</option></select><button class="btn sm" style="flex:0 0 auto" data-act="admadd">Ajouter</button></div></div>
    <div class="card"><h3>Pont-levis</h3><button class="btn sm" data-act="pontprint">Affiche à imprimer</button></div>
    <div class="card"><h3>Sorts du village</h3>${[['on', 'Un par jour'], ['slow', 'Un tous les deux jours'], ['off', 'Coupés']].map(([k, l]) => `<button class="btn sm ${(S.st.me.spells || 'on') === k ? '' : 'sec'}" data-act="adm" data-a="spells" data-arg="${arg({ mode: k })}">${l}</button>`).join(' ')}</div>
    <div class="card"><h3>Ouverture du jeu</h3><p class="mut">Allumé, le jeu n'ouvre aux joueurs que lorsque chaque corporation a un membre et qu'ils sont au moins cinq. En attendant ils voient la file devant le château. Aujourd'hui : ${S.st.gate ? 'allumé' : 'éteint, le jeu est ouvert à tous'}.</p><button class="btn sm" data-act="adm" data-a="gate" data-arg="${arg({ on: !S.st.gate })}">${S.st.gate ? 'Ouvrir à tous' : 'Attendre cinq joueurs et les quatre corporations'}</button></div>
    ${qrCard(QA)}
    <div class="card"><h3>Questions bonus du quiz</h3>${a.seeds.map(s => `<div class="log">${esc(s.q)} → <b>${esc(s.a)}</b> <button class="btn sm ${s.on ? '' : 'sec'}" data-act="adm" data-a="seed" data-arg="${arg({ id: s.id, on: !s.on })}">${s.on ? 'Active' : 'Inactive'}</button></div>`).join('')}</div>
    <div class="card"><h3>Répartition des réponses</h3><p class="mut">${split('q1')}</p><p class="mut">${split('q3')}</p></div>`,
    players: () => `<div class="card"><h3>Joueurs (${a.players.filter(p => p.role !== 'plebe').length})${a.players.some(p => p.role === 'plebe') ? ` · Village (${a.players.filter(p => p.role === 'plebe').length})` : ''}</h3>${a.players.map(p => `<details class="pl" ${ADS === 'all' ? 'open' : ''}><summary>${img(p.id)}<b>${esc(p.p)}</b> ${HOUSES[p.h] ? HOUSES[p.h].e : ''} <span>${p.role === 'plebe' ? 'village' : `${+p.s} pts · ${p.in === false ? 'hors les murs' : 'dans les murs'}`}${p.banned ? ' · banni' : ''}${p.fails ? ` · ${+p.fails} codes faux` : ''}${p.hp ? ' · donneur' : ''}${pilOf(P(p.id)) ? ' · au pilori' : ''}</span></summary>
      ${TXT.map(k => `${esc(Q[k].t)} « ${esc(p.answers[k] ?? '—')} » <button class="btn sm sec" data-act="adm" data-a="${p.hidden.includes(k) ? 'unhide' : 'hide'}" data-arg="${arg({ player: p.id, qkey: k })}">${p.hidden.includes(k) ? 'Masquée, réafficher' : 'Masquer du quiz'}</button>`).join('<br>')}<br>
      ${pilBtn(p.id, p.p)} <button class="btn sm sec" data-act="admpin" data-id="${esc(p.id)}">Nouveau code</button> <button class="btn sm ${p.hp ? '' : 'sec'}" data-act="adm" data-a="set_hp" data-arg="${arg({ player: p.id, on: !p.hp })}">${p.hp ? 'Donne des points de corporation ✓' : 'Peut donner des points de corporation'}</button> <button class="btn sm sec" data-act="admpts" data-id="${esc(p.id)}" data-p="${esc(p.p)}">Corriger ses points</button> <button class="btn sm sec" data-act="adm" data-a="make_admin" data-arg="${arg({ player: p.id })}">Rendre admin</button> ${p.role === 'plebe' ? `<button class="btn sm sec" data-act="admin2" data-a="ban" data-arg="${arg({ player: p.id, on: !p.banned })}">${p.banned ? 'Lever le bannissement' : 'Bannir du village'}</button> ` : `<button class="btn sm ${p.in === false ? '' : 'sec'}" data-act="admin2" data-a="set" data-arg="${arg({ player: p.id, in: p.in === false })}">${p.in === false ? 'Faire entrer dans les murs' : 'Sortir des murs'}</button> `}<button class="btn sm sec" data-act="admnot" data-id="${esc(p.id)}" data-p="${esc(p.p)}">Ce n'est pas lui</button> <button class="btn sm sec" data-act="admdel" data-id="${esc(p.id)}" data-p="${esc(p.p)}">Supprimer</button></details>`).join('')}</div>
    ${healthCard(HL)}
    <div class="card"><h3>Journal des tricheurs (${a.cheats.length})</h3>${a.cheats.map(c => `<div class="log"><b>${esc(c.p || (c.suspects && c.suspects.length ? 'anonyme, même réseau que ' + c.suspects.join(', ') : 'anonyme'))}</b> · ${esc(c.what)} · ${esc(new Date(c.at).toLocaleString('fr-FR'))}<br><span class="mut">${esc(JSON.stringify(c.detail))} · ${esc(c.ip || '')} · ${esc((c.ua || '').slice(0, 90))}</span>${c.p && idOf.has(c.p) ? '<br>' + pilBtn(idOf.get(c.p), c.p, 'Pris la main dans le sac : a tenté de tricher') : ''}</div>`).join('') || '<p class="mut">Personne n\'a mordu.</p>'}</div>
    <div class="card"><h3>Paires qui se défient souvent</h3>${a.pairs.map(x => `<div class="log">${nm(x.a)} et ${nm(x.b)} : ${+x.n} défis</div>`).join('') || '<p class="mut">Rien de suspect.</p>'}</div>`,
    final: () => `${S.st.me.super ? `<div class="card"><h3>Régie</h3>${(a.admins || []).map(x => `<div class="log"><b>${esc(x.p)}</b>${x.super ? ' · super admin' : ` <button class="btn sm sec" data-act="adm" data-a="unmake_admin" data-arg="${arg({ player: x.id })}">Retirer</button>`}</div>`).join('')}
      <select id="admnew">${a.players.filter(p => p.role !== 'plebe' && !(a.admins || []).some(x => x.id === p.id)).map(p => `<option value="${esc(p.id)}">${esc(p.p)}</option>`).join('')}</select> <button class="btn sm" data-act="admmake">Nommer admin</button></div>` : ''}<div class="card"><b>Scores ${a.frozen ? 'figés' : 'ouverts'}</b> · figeage automatique : ${esc(auto)}<p></p>
      ${S.st.me.super ? `<button class="btn sm" data-act="adm" data-a="freeze" data-confirm="${a.frozen ? 'Rouvrir le jeu ? Les points bougeront de nouveau, et les prix d\'une cérémonie déjà jouée seront repris.' : 'Figer les scores maintenant ? Plus personne ne pourra marquer de points.'}" data-arg="${arg({ on: !a.frozen })}">${a.frozen ? 'Rouvrir le jeu' : 'Figer les scores maintenant'}</button>` : ''}
      <button class="btn sm sec" data-act="admphotos">Télécharger toutes les photos (un fichier zip)</button><p></p>
      <span class="mut">Base : ${+a.db_mb} Mo utilisés sur 500.</span> ${S.st.me.super ? '<button class="btn sm ko" data-act="admreset">Remise à zéro</button>' : ''}</div>
    ${cerAdminCard(CE)}`,
  };
  if (ADS !== 'all' && !SEC[ADS]) ADS = 'direct';   // « all » : tout sur une page, pour les essais automatiques
  const dots = { direct: (CRIER_ON ? ((CR && CR.todo) || []).length : 0) + a.disputes.length, gossip: (a.asks || []).filter(x => x.st === 'sent').length + (a.gossip || []).filter(g => g.st === 'pending').length, setup: a.missing.length, players: a.cheats.length };
  $('#view').innerHTML = `<div class="pad" id="admroot"><h2>Admin</h2><div class="admnav">${ADTABS.map(([k, l]) => `<button class="${k === ADS ? 'on' : ''}" data-act="admtab" data-s="${k}">${l}${dots[k] ? `<i>${dots[k]}</i>` : ''}</button>`).join('')}</div>${ADS === 'all' ? ADTABS.map(([k]) => SEC[k]()).join('') : SEC[ADS]()}</div>`;
  const nav = $('.admnav'), on = nav && nav.querySelector('.on'); if (on) nav.scrollLeft = on.offsetLeft - 60;
}

// ----------------------------------------------------------------- blind test
// Les extraits (30 s) viennent de Deezer et sont joués par l'appareil de la régie. Chacun tape ou dicte sa réponse :
// elle part toute seule vers le château, qui la compare au titre et à l'artiste (fautes de frappe tolérées). Les réponses ne sont jamais sur les téléphones.
const BT = { st: null, key: null, timer: 0, clock: 0, n: 0, off: 0, deb: 0, busy: false, again: false, sent: '', msg: '', inflight: false, zero: '', audio: null, next: null, curUrl: null, peeked: '', wake: null, rec: null, mic: false, lists: null, searching: false };
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const SRec = (IOS && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(navigator.userAgent)) ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
const micOff = () => { BT.noMic = true; btMic(false); const b = $('#btmic'); if (b) b.remove(); };
const COVER_RE = /^https:\/\/[a-z0-9-]+\.dzcdn\.net\/images\/cover\/[a-f0-9]{16,64}\/[0-9]{2,4}x[0-9]{2,4}-[0-9a-z-]{1,24}\.jpg$/;
const PREVIEW_RE = /^https:\/\/[a-z0-9-]+\.dzcdn\.net\/[A-Za-z0-9\/._-]+\.mp3(\?[^\s"'<>]*)?$/;
const BT_MODE = { both: 'le titre et l\'artiste', title: 'le titre', artist: 'l\'artiste' };
// L'API publique de Deezer ne se lit depuis une page web que sous cette forme (JSONP).
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__dz' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const done = (f, v) => { clearTimeout(t); try { delete window[cb]; } catch (e) {} s.remove(); f(v); };
    const t = setTimeout(() => done(rej, new Error('Deezer ne répond pas')), 10000);
    window[cb] = d => done(res, d); s.onerror = () => done(rej, new Error('Deezer est injoignable'));
    s.src = url + (url.includes('?') ? '&' : '?') + 'output=jsonp&callback=' + cb; document.head.appendChild(s);
  });
}
const dzPreview = async id => { const d = await jsonp('https://api.deezer.com/track/' + encodeURIComponent(id)); return d && PREVIEW_RE.test(d.preview || '') ? d.preview : null; };

function viewBT() {
  $('#view').innerHTML = `<div class="pad" id="btv"><h2>🎵 Blind test</h2><p class="mut">Chargement…</p></div>`;
  BT.key = null; BT.n = 0; clearInterval(BT.timer); clearInterval(BT.clock);
  // Tant qu'une partie est en cours, un appel par seconde : chaque téléphone apprend le départ d'un morceau à une seconde près
  // (à deux secondes, les premiers servis prenaient de l'avance sur les autres). Sans partie, un appel toutes les 4 secondes suffit.
  BT.timer = setInterval(() => { BT.n++; if ((BT.st && BT.st.game) || BT.n % 4 === 0) btTick(); }, 1000);
  BT.clock = setInterval(btClock, 200);   // le compte à rebours
  btTick();                               // et l'état tout de suite, sans attendre le premier battement
}
function stopBT() {
  if (!BT.timer) return; clearInterval(BT.timer); clearInterval(BT.clock); BT.timer = BT.clock = 0; btMic(false);
  if (BT.audio) BT.audio.pause(); if (BT.wake) { try { BT.wake.release(); } catch (e) {} BT.wake = null; }
}
async function btTick() {
  if (S.tab !== 'bt' || document.hidden || BT.inflight || !S.token) return; BT.inflight = true;
  try { const st = await call('bt_state', {}, 8000); BT.st = st; if (st.now) BT.off = ts(st.now) - Date.now(); paintBT(); btAdminAudio(); }
  catch (e) { const m = $('#btnet'); if (m) m.textContent = 'Réseau capricieux, je réessaie…'; }
  BT.inflight = false;
}
function btClock() {
  const st = BT.st, bar = $('#btbar'); if (!st || !st.game || st.game.phase !== 'play' || !bar) return;
  const left = Math.max(0, (ts(st.ends_at) - (Date.now() + BT.off)) / 1000);
  bar.style.width = Math.min(100, 100 * left / st.game.secs) + '%'; const l = $('#btleft'); if (l) l.textContent = Math.ceil(left) + ' s';
  if (left <= 0 && BT.zero !== BT.key) { BT.zero = BT.key; btTick(); }
}
function btScoresHtml(scores) {
  if (!scores || !scores.length) return '';
  const hs = HOUSES.map((h, i) => ({ ...h, s: scores.filter(x => P(x.p).h === i).reduce((a, x) => a + x.pts, 0) }));
  return `<div class="houses">${hs.map(h => `<div class="house" style="--hc:${h.c}">${h.e}<b>${h.s}</b><span>${esc(h.n)}</span></div>`).join('')}</div>
    <p class="mut">${scores.slice(0, 6).map(x => `${esc(P(x.p).p)} ${+x.pts}`).join(' · ')}</p>`;
}
const btFindsHtml = st => (st.finds || []).map(f => `<div class="log">${f.r === 1 ? '🥇' : '✅'} <b>${esc(P(f.p).p)}</b> a trouvé ${f.k === 'title' ? 'le titre' : 'l\'artiste'}${f.r === 1 ? ' en premier' : ''} <span class="mut">+${+f.pts}</span></div>`).join('');
function btFrame(st) {
  const g = st.game, adm = st.admin;
  if (!g) {
    let h = `<h2>🎵 Blind test</h2>`;
    if (st.last) h += `<div class="card"><h3>Résultat : ${esc(st.last.name)}</h3>${btScoresHtml(st.last.scores) || '<p class="mut">Personne n\'a marqué.</p>'}${st.last.hb ? `<p class="mut">La corporation en tête gagne ${+st.last.hb} points de corporation.</p>` : ''}</div>`;
    else if (!adm) h += `<p>Pas de blind test en cours. David donnera le signal.</p>`;
    return h + (adm ? btSetupHtml(st) : '');
  }
  const head = `<h2>🎵 ${esc(g.name)}</h2>`, admRow = b => adm ? `<div class="card"><h3>Régie</h3>${b}<p class="mut" id="btaud"></p></div>` : '';
  const replay = g.audio ? ` <button class="btn sm sec" data-act="btreplay">🔊 Relancer l'extrait</button>` : '';
  if (g.phase === 'idle') return head + `<div class="card"><p><b>${+g.n} morceaux</b>, ${+g.secs} secondes chacun. Il faut trouver <b>${BT_MODE[g.mode]}</b>.</p>
      <p>${+g.pf} points pour la première personne qui trouve, ${+g.po} pour les suivantes.${g.hb ? ` La corporation qui marque le plus gagne ${+g.hb} points de corporation.` : ''}</p>
      <p class="mut">Tape ta réponse, ou dicte-la avec le micro de ton clavier. Elle est validée toute seule, fautes de frappe comprises : pas de bouton à toucher.</p></div>
      ${admRow(`<button class="btn" data-act="btnext">▶️ Lancer le premier morceau</button><p></p><button class="btn sm sec" data-act="btfinish">Arrêter ce blind test</button>${g.audio ? '<p class="mut">Le son sort de cet appareil : branche-le sur l\'enceinte et monte le volume. Tu ne vois pas les titres, tu peux jouer.</p>' : '<p class="mut">Pas d\'extraits pour cette liste : lance toi-même chaque morceau sur ta sono, dans l\'ordre.</p>'}`)}<p class="mut" id="btnet"></p>`;
  if (g.phase === 'play') return `<p class="btline">🎵 Morceau ${+g.pos} sur ${+g.n} · <b id="btleft"></b></p><div class="btbar"><i id="btbar"></i></div>
      <div class="row" id="btchips"></div>
      <div class="row" style="margin-top:10px"><input type="text" id="btin" maxlength="200" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${g.mode === 'both' ? 'Titre ou artiste…' : g.mode === 'title' ? 'Le titre…' : 'L\'artiste…'}">${SRec && !BT.noMic ? `<button class="btn sm sec" id="btmic" data-act="btmic" style="flex:0 0 auto" aria-label="Dicter">🎤</button>` : ''}</div>
      <p id="btmsg" class="btmsg"></p><div id="btfound"></div>
      ${admRow(`<button class="btn sm" data-act="btreveal">Révéler maintenant</button>${replay}`)}<div id="btscores"></div><p class="mut" id="btnet"></p>`;
  const r = st.reveal || {}, cover = COVER_RE.test(r.cover || '') ? r.cover : '';
  return head + `<p class="mut">Morceau ${+g.pos} sur ${+g.n}</p><div class="card btrev">${cover ? `<img src="${cover}" alt="" referrerpolicy="no-referrer">` : ''}<div><h2>${esc(r.title)}</h2><p>${esc(r.artist)}</p></div></div>
    <div id="btfound"></div>${admRow(g.pos >= g.n ? `<button class="btn" data-act="btfinish">🏁 Terminer et annoncer la corporation gagnante</button>` : `<button class="btn" data-act="btnext">▶️ Morceau suivant</button><p></p><button class="btn sm sec" data-act="btfinish">Arrêter ici</button>`)}
    <div id="btscores"></div><p class="mut" id="btnet"></p>`;
}
function btSetupHtml(st) {
  const gs = st.games || [];
  return `${st.frozen ? '<div class="card">Les scores sont figés : pas de blind test.</div>' : ''}
    <div class="card"><h3>Blind tests préparés (${gs.length})</h3>${gs.map(x => `<div class="log"><b>${esc(x.name)}</b> · ${+x.n} morceaux · ${esc(BT_MODE[x.mode] || '')} · ${+x.secs} s${x.audio ? '' : ' · sans extraits'}${x.status === 'done' ? ' · <b>déjà joué</b>' : ''}<br>
      ${x.status === 'done' ? '' : `<button class="btn sm" data-act="btstart" data-id="${+x.id}">Lancer</button> `}<button class="btn sm sec" data-act="btspoil" data-id="${+x.id}">Voir la liste (ça gâche la surprise)</button> <button class="btn sm sec" data-act="btdelete" data-id="${+x.id}" data-name="${esc(x.name)}" data-done="${x.status === 'done' ? 1 : ''}">Supprimer</button></div>`).join('') || '<p class="mut">Aucun pour l\'instant.</p>'}</div>
    <div class="card"><h3>Nouveau blind test</h3>
      <input type="text" id="btname" maxlength="40" placeholder="Nom (vide : celui de la playlist)"><p></p>
      <div class="row"><select id="btmode"><option value="both">Titre et artiste</option><option value="title">Titre seulement</option><option value="artist">Artiste seulement</option></select>
        <select id="btsecs"><option value="30">30 secondes</option><option value="20">20 secondes</option><option value="15">15 secondes</option></select>
        <select id="btcount"><option value="20">20 morceaux</option><option value="10">10 morceaux</option><option value="15">15 morceaux</option><option value="30">30 morceaux</option></select></div>
      <h3 style="margin-top:14px">Depuis une playlist Deezer</h3><p class="mut">Les extraits de 30 secondes sont joués par cet appareil, les morceaux sont tirés au hasard dans la playlist et tu ne vois pas les titres : tu peux jouer.</p>
      <div class="row"><input type="text" id="btq" maxlength="200" placeholder="Années 90, rock français… ou lien d'une playlist"><button class="btn sm" data-act="btsearch" style="flex:0 0 auto">Chercher</button></div>
      <div id="btres"></div>
      <h3 style="margin-top:14px">Ou ta propre liste</h3><p class="mut">Un morceau par ligne, « Titre - Artiste », dans l'ordre où tu les passeras sur ta sono.</p>
      <textarea id="btlines" rows="5" placeholder="Billie Jean - Michael Jackson&#10;Les lacs du Connemara - Michel Sardou"></textarea><p></p>
      <button class="btn sm sec" data-act="btmanual">Créer avec cette liste</button></div>`;
}
function btResHtml() {
  if (BT.searching) return '<p class="mut">Je cherche…</p>';
  if (!BT.lists) return '';
  return BT.lists.map(x => `<div class="log"><b>${esc(x.title)}</b> · ${+x.n} morceaux${x.by ? ` · ${esc(x.by)}` : ''}<br><button class="btn sm" data-act="btpick" data-id="${esc(x.id)}" data-title="${esc(x.title)}">Créer avec cette playlist</button></div>`).join('') || '<p class="mut">Aucune playlist trouvée.</p>';
}
function paintBT() {
  const el = $('#btv'), st = BT.st; if (!el || !st) return;
  const g = st.game, key = g ? [g.id, g.pos, g.phase, !!st.admin].join('|') : ['none', !!st.admin, st.last ? st.last.name : '', (st.games || []).map(x => x.id + x.status).join(',')].join('|');
  if (key !== BT.key) {
    const keep = !g && $('#btname') ? ['btname', 'btq', 'btlines', 'btmode', 'btsecs', 'btcount'].map(id => [id, ($('#' + id) || {}).value]) : [];
    if (BT.key && !BT.key.startsWith('none') && !g) refresh(true).catch(() => {});   // la partie vient de finir : scores et gazette à jour
    BT.key = key; BT.sent = ''; BT.msg = ''; el.innerHTML = btFrame(st);
    for (const [id, v] of keep) { const x = $('#' + id); if (x && v != null) x.value = v; }
    const r = $('#btres'); if (r) r.innerHTML = btResHtml();
    const i = $('#btin');
    if (i) {
      i.addEventListener('input', () => { clearTimeout(BT.deb); BT.deb = setTimeout(btSend, 170); });
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(BT.deb); btSend(true); } });
      try { i.focus({ preventScroll: true }); } catch (e) {}
    }
    if (BT.mic && !i) btMic(false);
    if (st.admin && g && !BT.wake && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { BT.wake = w; }).catch(() => {});
  }
  if (!g) return;
  const me = S.st && S.st.me.id, mine = k => (st.finds || []).find(f => f.p === me && f.k === k), chips = $('#btchips');
  if (chips) chips.innerHTML = (g.mode === 'both' ? ['title', 'artist'] : [g.mode]).map(k => { const f = mine(k); return `<div class="btchip ${f ? 'ok' : ''}">${f ? '✅' : '⬜'} ${k === 'title' ? 'Titre' : 'Artiste'}${f ? ` +${+f.pts}${f.r === 1 ? ' 🥇' : ''}` : ''}</div>`; }).join('');
  const i = $('#btin'); if (i && (g.mode === 'both' ? mine('title') && mine('artist') : mine(g.mode)) && !i.disabled) { i.disabled = true; i.value = ''; i.placeholder = 'Tout trouvé. Bien joué !'; btMic(false); }
  const fo = $('#btfound'); if (fo) fo.innerHTML = btFindsHtml(st) || (g.phase === 'reveal' ? '<p class="mut">Personne n\'a trouvé.</p>' : '');
  const sc = $('#btscores'); if (sc) sc.innerHTML = btScoresHtml(st.scores);
  const m = $('#btmsg'); if (m) m.textContent = BT.msg; const nt = $('#btnet'); if (nt) nt.textContent = '';
  const mb = $('#btmic'); if (mb) mb.classList.toggle('on', BT.mic);
}
async function btSend(force) {
  const i = $('#btin'), st = BT.st; if (!i || i.disabled || !st || !st.game || st.game.phase !== 'play') return;
  const text = i.value.trim(); if (text.length < 2 || (force !== true && text === BT.sent)) return;
  if (BT.busy) { BT.again = true; return; }
  BT.busy = true; BT.sent = text; const g = st.game, k0 = BT.key;
  try {
    const r = await call('bt_guess', { p_game: g.id, p_pos: g.pos, p_text: text.slice(0, 280) }, 8000);
    if (k0 !== BT.key) { /* le morceau a changé entre-temps */ }
    else if (r.got && r.got.length) {
      try { if (navigator.vibrate) navigator.vibrate(90); } catch (e) {}
      const x = $('#btin'); if (x) x.value = ''; BT.sent = '';
      BT.msg = r.got.map(x2 => `✅ ${x2.k === 'title' ? 'Titre' : 'Artiste'} trouvé${x2.r === 1 ? ' en premier' : ''} : +${+x2.pts}`).join(' · ');
      BT.inflight = false; btTick(); refresh().catch(() => {});
    } else if (r.late) BT.msg = 'Trop tard pour ce morceau.';
    else if (r.title === 1 || r.artist === 1) BT.msg = '🔥 Presque !';
    else BT.msg = force === true ? 'Non, ce n\'est pas ça.' : '';
  } catch (e) { BT.msg = e.message; }
  const m = $('#btmsg'); if (m) m.textContent = BT.msg;
  BT.busy = false; if (BT.again) { BT.again = false; btSend(); }
}
// Dictée intégrée, là où le navigateur la propose. Ailleurs, le micro du clavier fait le même travail.
function btMic(on) {
  if (!on) { BT.mic = false; const r = BT.rec; BT.rec = null; if (r) { try { r.stop(); } catch (e) {} } const b = $('#btmic'); if (b) b.classList.remove('on'); return; }
  if (!SRec) return;
  try {
    const r = new SRec(); r.lang = 'fr-FR'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 3;
    r.onresult = e => {
      let t = ''; for (let k = Math.max(0, e.results.length - 2); k < e.results.length; k++) for (let a = 0; a < e.results[k].length; a++) t += ' ' + e.results[k][a].transcript;
      const i = $('#btin'); if (i && !i.disabled) { i.value = t.trim().slice(-200); clearTimeout(BT.deb); BT.deb = setTimeout(btSend, 120); }
    };
    r.onerror = e => { if (e.error === 'no-speech' || e.error === 'aborted') return; toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Micro refusé : utilise le micro de ton clavier' : 'La dictée ne marche pas ici : utilise le micro de ton clavier'); micOff(); };
    let started = false; r.onstart = r.onaudiostart = () => { started = true; };
    setTimeout(() => { if (BT.rec === r && !started) { toast('La dictée ne démarre pas ici : utilise le micro de ton clavier'); micOff(); } }, 3500);
    r.onend = () => { if (BT.mic && BT.rec === r) { try { r.start(); } catch (e) { btMic(false); } } };
    r.start(); BT.rec = r; BT.mic = true; const b = $('#btmic'); if (b) b.classList.add('on');
  } catch (e) { toast('La dictée ne marche pas ici : utilise le micro de ton clavier'); micOff(); }
}
// Régie : on prépare l'adresse de l'extrait suivant pour que le son parte dès que David touche « suivant ».
async function btAdminAudio() {
  const st = BT.st; if (!st || !st.admin || !st.game || !st.game.audio) return;
  const g = st.game, tag = g.id + ':' + g.pos; if (BT.peeked === tag) return; BT.peeked = tag;
  try {
    const r = await call('bt_admin', { p_action: 'peek', p_arg: { game: g.id } });
    if (r.next) { const url = await dzPreview(r.next); BT.next = { tag: g.id + ':' + (g.pos + 1), url }; if (url) { const pre = new Audio(); pre.preload = 'auto'; pre.muted = true; pre.src = url; } }
    if (!BT.curUrl && r.cur && g.phase === 'play') BT.curUrl = await dzPreview(r.cur);
  } catch (e) { BT.peeked = ''; }
}
function btPlay(url) {
  const a = BT.audio || (BT.audio = new Audio()); a.src = url; a.currentTime = 0; BT.curUrl = url;
  return a.play().then(() => { const x = $('#btaud'); if (x) x.textContent = ''; }).catch(() => { const x = $('#btaud'); if (x) x.textContent = 'Le navigateur a bloqué le son : touche « Relancer l\'extrait ».'; });
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function btCreate(name, tracks) {
  const v = id => ($('#' + id) || {}).value;
  const r = await call('bt_admin', { p_action: 'create', p_arg: { name: name.slice(0, 40), mode: v('btmode') || 'both', secs: +(v('btsecs') || 30), tracks } }, 20000);
  toast(`Blind test créé : ${+r.n} morceaux`); BT.lists = null; const q = $('#btq'); if (q) q.value = ''; const n = $('#btname'); if (n) n.value = ''; const l = $('#btlines'); if (l) l.value = '';
  BT.inflight = false; await btTick();
}
const BTACT = {
  btmic: () => btMic(!BT.mic),
  btstart: async d => { try { await call('bt_admin', { p_action: 'start', p_arg: { game: +d.id } }); BT.next = null; BT.curUrl = null; BT.peeked = ''; BT.inflight = false; await btTick(); refresh(true).catch(() => {}); } catch (e) { toast(e.message); } },
  btnext: async (d, el) => {
    const st = BT.st, g = st && st.game; if (!g) return; el.disabled = true;
    let url = BT.next && BT.next.tag === g.id + ':' + (g.pos + 1) ? BT.next.url : null;
    if (g.audio && url) btPlay(url);                      // dans le geste : le son part tout de suite
    try {
      const r = await call('bt_admin', { p_action: 'next', p_arg: { game: g.id } });
      if (r.end) return BTACT.btfinish({ sure: 1 });
      if (g.audio && !url) {                               // pas préparé (premier morceau, réseau lent) : on le charge maintenant
        const pk = await call('bt_admin', { p_action: 'peek', p_arg: { game: g.id } }); url = pk.cur ? await dzPreview(pk.cur) : null;
        if (url) btPlay(url); else toast('Pas d\'extrait pour ce morceau : passe au suivant');
      }
    } catch (e) { toast(e.message); if (BT.audio) BT.audio.pause(); el.disabled = false; }
    BT.inflight = false; await btTick();
  },
  btreplay: () => { if (BT.curUrl) btPlay(BT.curUrl); else toast('Extrait pas encore chargé'); },
  btreveal: async () => { try { await call('bt_admin', { p_action: 'reveal', p_arg: { game: BT.st.game.id } }); BT.inflight = false; await btTick(); } catch (e) { toast(e.message); } },
  btfinish: async d => {
    const g = BT.st && BT.st.game; if (!g) return;
    if (!d.sure && g.pos < g.n && !confirm('Arrêter ce blind test maintenant ? Les points déjà gagnés restent.')) return;
    try { await call('bt_admin', { p_action: 'finish', p_arg: { game: g.id } }); if (BT.audio) BT.audio.pause(); BT.inflight = false; await btTick(); refresh(true).catch(() => {}); } catch (e) { toast(e.message); }
  },
  btdelete: async d => {
    if (!confirm(d.done ? `Supprimer « ${d.name} » ? Les points gagnés dans ce blind test seront retirés.` : `Supprimer « ${d.name} » ?`)) return;
    try { await call('bt_admin', { p_action: 'delete', p_arg: { game: +d.id } }); BT.inflight = false; await btTick(); refresh(true).catch(() => {}); } catch (e) { toast(e.message); }
  },
  btspoil: async d => {
    if (!confirm('Voir la liste des morceaux ? Si tu joues, tu te gâches la surprise.')) return;
    try { const r = await call('bt_admin', { p_action: 'answers', p_arg: { game: +d.id } }); modal(`<div class="card" style="max-height:70vh;overflow:auto;width:100%;max-width:520px">${r.tracks.map(t => `<div class="log">${+t.pos}. <b>${esc(t.t)}</b> · ${esc(t.a)}</div>`).join('')}</div>`); } catch (e) { toast(e.message); }
  },
  btsearch: async () => {
    const q = (($('#btq') || {}).value || '').trim(); if (!q) return toast('Tape une recherche ou colle un lien de playlist');
    const m = /playlist\/(\d{3,15})/.exec(q) || /^(\d{5,15})$/.exec(q);
    BT.searching = true; BT.lists = null; const res = $('#btres'); if (res) res.innerHTML = btResHtml();
    try {
      if (m) { const p = await jsonp('https://api.deezer.com/playlist/' + m[1]); if (!p || p.error) throw new Error('Playlist introuvable ou privée'); BT.lists = [{ id: String(p.id), title: String(p.title || 'Playlist'), n: +p.nb_tracks || 0, by: p.creator && p.creator.name }]; }
      else { const r = await jsonp('https://api.deezer.com/search/playlist?limit=12&q=' + encodeURIComponent(q)); if (!r || r.error) throw new Error('Recherche impossible'); BT.lists = (r.data || []).filter(x => x.nb_tracks >= 10).map(x => ({ id: String(x.id), title: String(x.title || ''), n: +x.nb_tracks || 0, by: x.user && x.user.name })); }
    } catch (e) { toast(e.message); BT.lists = []; }
    BT.searching = false; const r2 = $('#btres'); if (r2) r2.innerHTML = btResHtml();
  },
  btpick: async (d, el) => {
    el.disabled = true; el.textContent = 'Je prépare…';
    try {
      let all = [];
      for (let page = 0; page < 3; page++) { const r = await jsonp('https://api.deezer.com/playlist/' + encodeURIComponent(d.id) + '/tracks?limit=200&index=' + page * 200); if (!r || r.error) throw new Error('Playlist illisible'); all = all.concat(r.data || []); if ((r.data || []).length < 200) break; }
      const ok = all.filter(x => x && x.readable !== false && PREVIEW_RE.test(x.preview || '') && x.artist && x.artist.name), want = +(($('#btcount') || {}).value || 20), per = {}, pick = [];
      for (const x of shuffle(ok)) { const a = x.artist.name; per[a] = (per[a] || 0) + 1; if (per[a] > 2) continue; pick.push({ t: String(x.title_short || x.title || ''), a: String(a), d: String(x.id), c: (x.album && x.album.cover_medium) || '' }); if (pick.length >= want) break; }
      if (pick.length < 3) throw new Error('Pas assez de morceaux avec un extrait dans cette playlist');
      await btCreate((($('#btname') || {}).value || '').trim() || d.title || 'Blind test', pick);
    } catch (e) { toast(e.message); el.disabled = false; el.textContent = 'Créer avec cette playlist'; }
  },
  btmanual: async (d, el) => {
    const lines = (($('#btlines') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean), tr = [];
    for (const l of lines) { const k = l.lastIndexOf(' - '); if (k < 1) return toast(`Ligne à corriger : « ${l.slice(0, 40)} » (il faut « Titre - Artiste »)`); tr.push({ t: l.slice(0, k).trim(), a: l.slice(k + 3).trim() }); }
    if (tr.length < 1) return toast('Écris au moins un morceau'); const name = (($('#btname') || {}).value || '').trim(); if (!name) return toast('Donne un nom au blind test');
    el.disabled = true; try { await btCreate(name, tr); } catch (e) { toast(e.message); el.disabled = false; }
  },
};

// ----------------------------------------------------------------- actions
let loginBusy = false;
const ACT = {
  reload: () => location.reload(),
  home: () => welcome(),
  introskip: () => endIntro(),
  introreplay: () => replayIntro(),
  back: () => { R.change = false; backToGame(); },
  logout: () => { document.querySelectorAll('.modal').forEach(m => m.remove()); logout(); },   // appelé par un appui long (data-hold), comme « Quitter le château » : plus de boîte de dialogue du navigateur, que certains navigateurs d'applis n'affichent pas (le bouton ne faisait alors rien)
  who: d => {
    const t = (INV.p === d.p ? { pris: INV.pris, i: 0 } : null) || PT.get(d.p); if (!t) return;
    if (t.pris) { stopHall(); return loginView(d.p); }
    if (!INV.code || INV.p !== d.p) { return toast('Ce portrait attend son invité, et son lien personnel'); }   // on ne s'inscrit qu'avec son propre lien
    stopHall();
    { R.prenom = d.p; R.pin = ''; R.selfie = ''; R.selfieS = ''; R.answers = {}; R.change = false; crop.img = null; pinView(); }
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
    if (!R.change) return INV.role === 'plebe' ? ACT.register({}, el) : questionsView();
    el.disabled = true;
    try { await call('set_selfie', { p_selfie: R.selfie, p_selfie_s: R.selfieS }); R.change = false; toast('Selfie mis à jour'); await backToGame(); }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  chgselfie: () => { R.change = true; crop.img = null; if (cour) cour.setActive(false); selfieView(); },
  ans: d => { R.answers[d.k] = +d.i; const y = window.scrollY; questionsView(); window.scrollTo(0, y); },
  register: async (d, el) => {
    const a = R.answers, pleb = INV.role === 'plebe'; if (!pleb && (a.q1 == null || a.q3 == null || !(a.q5 || '').trim())) return toast('Réponds aux 3 questions');
    el.disabled = true;
    try {
      const r = await rpc('register2', { p_code: INV.code, p_pin: R.pin, p_answers: a, p_selfie: R.selfie }, 30000); store.set('evp_new', '1');
      S.smallSent = true; CF.after = () => reveal(r.role === 'plebe' ? null : r.house, r.depart); await enter(r.token); if (!$('#confess') && CF.after) { const f = CF.after; CF.after = null; f(); }
      call('set_selfie', { p_selfie: null, p_selfie_s: R.selfieS }).catch(() => {});
    } catch (e) {
      // la première tentative est peut-être passée sans que la réponse arrive : on tente la connexion avec le code choisi
      if (/déjà inscrit/.test(e.message)) { try { const r = await rpc('login', { p_prenom: R.prenom, p_pin: R.pin }); await enter(r.token); return; } catch (e2) {} }
      toast(e.message); el.disabled = false;
    }
  },
  tab: d => { const same = S.tab === d.t; if (!same) QZ.why = ''; go(d.t); if (same) window.scrollTo(0, 0); },
  top: () => (S.tab === 'cour' && !S.tv ? playerCard(S.st.me.id) : go('cour')),   // l'en-tête : retour à la cour, ou sa propre fiche si on y est déjà
  menus: () => menuSheet(),
  plog: async d => { let r = null; try { r = await call('points_log', { p_player: d.id }, 8000); } catch (e) { return toast('Le château ne répond pas, réessaie'); } if (!r || !Array.isArray(r.rows)) return toast('Journal introuvable'); plogSheet(d.id, r.rows); },
  ranks: () => { const st = S.st; sheet(`<h2>Le classement</h2><div class="ranks">${st.players.map((p, i) => rankRow(p, i, st.me.id)).join('')}</div>`, 'tall'); },
  house: d => {
    const st = S.st, i = +d.h, h = houseTotals(st)[i]; if (!h) return; const L = st.players.map((p, k) => [p, k]).filter(x => x[0].h === i);
    sheet(`<span class="chip" style="--hc:${h.c}">${esc(h.n)}</span><h2>${hideTot() ? 'Score secret' : pts(h.tot)}</h2>${quote(houseQuote(st, i))}<p class="mut">${hideTot() ? (h.cnt ? `${h.cnt} membre${h.cnt > 1 ? 's' : ''}. Le score des corporations sera dévoilé à la cérémonie.` : 'Personne pour l\'instant') : `${h.cnt ? `Moyenne de ses ${h.cnt} membre${h.cnt > 1 ? 's' : ''} : ${h.avg}` : 'Personne pour l\'instant'}${h.b ? ` · points de corporation : ${h.b > 0 ? '+' : ''}${h.b}` : ''}`}</p>${st.me.hp && !st.frozen ? `<div class="hpbox"><input type="text" id="hpwhy" maxlength="80" placeholder="Motif, lu par tous dans la gazette"><div>${[-3, -2, -1, 1, 2, 3].map(x => `<button class="btn sm ${x < 0 ? 'sec' : ''}" data-act="hpgive" data-h="${i}" data-d="${x}">${x > 0 ? '+' : '−'}${Math.abs(x)}</button>`).join('')}</div></div>` : ''}<div class="ranks">${L.map(x => rankRow(x[0], x[1], st.me.id)).join('')}</div>`, 'tall');
  },
  hpgive: async d => {   // réservé aux quelques donneurs désignés par l'admin : les autres ne voient pas ces boutons, et le château refuse
    const why = (($('#hpwhy') || {}).value || '').trim(); if (why.length < 3) return toast('Donne un motif (3 caractères au moins)');
    try { await call('house_points', { p_house: +d.h, p_delta: +d.d, p_reason: why }); document.querySelectorAll('.modal').forEach(m => m.remove()); toast('C\'est noté'); await refresh(true).catch(() => {}); } catch (e) { toast(e.message); }
  },
  tomato: async d => {   // la tomate part tout de suite dans la cour ; le compte est partagé, les autres téléphones la voient au rafraîchissement suivant
    USE.tomate++; if (cour && cour.tomato) cour.tomato(d.id); const m = document.querySelector('.modal'); if (m) m.classList.add('peek');
    try { const r = await call('tomato', { p_player: d.id }); const e = $('#tomn'); if (e && r.tom) e.textContent = `${+r.tom} tomate${r.tom > 1 ? 's' : ''} reçue${r.tom > 1 ? 's' : ''}`; } catch (e) { toast(e.message); }
  },
  rule: () => { const R0 = $('#rules'); if (!R0 || R0.classList.contains('crack')) return; if (R0.dataset.ann) { store.set('evp_ann', R0.dataset.ann); seenMark('ann' + R0.dataset.ann); } if (R0.dataset.duel) seenMark('duel' + R0.dataset.duel); if (R0.dataset.call) seenMark('call' + R0.dataset.call); R0.classList.remove('hint'); R0.classList.add('crack'); if (navigator.vibrate) navigator.vibrate([12, 30, 25]); setTimeout(() => R0.classList.add('open'), 520); },
  rules: () => { document.querySelectorAll('.modal').forEach(m => m.remove()); rulesShow(true); },
  grim: () => { const r = $('#rules'); if (r) { r.classList.add('grim'); const b = r.querySelector('.gbody'); if (b) b.scrollTop = 0; } },
  enig: () => { if (ENIG.res || store.get('evp_enig')) return; ENIG.open = !ENIG.open; enigPaint(); },
  enigok: async () => {
    const i = $('#enigin'), v = i ? i.value.trim() : '';
    if (!/[0-9]/.test(v)) return toast('Une distance, c\'est un nombre.');
    if (ENIG.busy) return; ENIG.busy = true;
    try { const r = await call('enigme', { p_answer: v }); ENIG.res = r; store.set('evp_enig', JSON.stringify(r)); ENIG.open = false; enigPaint(); if (r && !r.already) setTimeout(refresh, 300); }
    catch (e) { toast(e.message); } finally { ENIG.busy = false; }
  },
  grimback: () => { const r = $('#rules'); if (r) r.classList.remove('grim'); },
  scores: () => { document.querySelectorAll('.modal').forEach(m => m.remove()); rulesShow(true); const r = $('#rules'); if (r && !r.classList.contains('roomlt')) r.classList.add('crack', 'open', 'grim'); },
  admnote: d => { ADS = d.s || 'direct'; go('admin'); },
  coqok: () => { const c = $('#coq'); if (c) c.remove(); },
  rulesok: () => { store.set('evp_rules', '1'); seenMark('rules'); store.set('evp_new', null); const r = $('#rules'); if (r) r.remove(); },
  annmenus: () => { ACT.annmis(); menuSheet(); },
  plimis: () => { const r = $('#rules'); if (r) { if (r.dataset.pli) store.set('evp_pli', r.dataset.pli); r.remove(); } },
  annmis: () => { const r = $('#rules'); if (r) { if (r.dataset.ann) store.set('evp_ann', r.dataset.ann); r.remove(); } paintAlerts(); if (S.tab === 'cour') paintCourList(); },
  roomok: () => { store.set('evp_room', '1'); seenMark('room'); const r = $('#rules'); if (r) r.remove(); const f = ROOM_DONE; ROOM_DONE = null; if (f) f(true); },
  sejour: async () => {
    let m = null; try { m = (await call('my_room', {}, 8000)).room; } catch (e) { return toast('Le château ne répond pas, réessaie'); }
    if (!m) return toast('Ta chambre te sera donnée à ton arrivée au château');
    sheet(`<h2>Mon séjour</h2><div class="sej"><p class="roomn"><small>Chambre</small><b>${esc(m.n)}</b></p><p class="rooms">${esc(m.floor || '')}${m.with ? ` · avec ${esc(m.with)}` : ''}</p>${planSvg(m)}${m.note ? `<p class="roomx">${esc(nb(m.note))}</p>` : ''}</div><button class="btn sec sm" data-act="room" style="max-width:240px;flex:0 0 auto">Relire la missive</button>`);
  },
  room: async () => { closeModal(); const ok = await roomShow(true); if (ok === false && !$('#rules')) toast('Ta chambre te sera donnée à ton arrivée au château'); },
  gzroll: () => { GZ.user = true; gzSet(!GZ.open); },
  gzmore: () => { GZ.all = true; paintCourList(); },
  msseal: (d, el) => {   // le sceau se rompt, la mission se lit
    const m = S.st.me.mission, p = el && el.closest('.pli'); if (!m || !m.id) return; if (p) p.classList.add('broken');
    setTimeout(() => { store.set('evp_ms', String(m.id)); if (S.tab === 'cour' && !GF.open) paintCourList(); }, 480);
  },
  enter: () => {   // « Entrer au château » : la page à gratter s'efface, le film part de l'image déjà à l'écran
    if (!SC.on) return; const my = wSeq, b = $('#enter'); scratchOpen(); SC.on = false; store.set('evp_intro', '1');
    if (b) { b.disabled = true; b.classList.add('go'); setTimeout(() => b.remove(), 650); }
    const start = n => {
      if (my !== wSeq || !$('#hero') || !IN.on) return;
      if (hall && IN.ready && hall.go) { hall.go(); return; }
      if (SC.nohall || n >= 30) return endIntro();   // pas de 3D sur cet appareil, ou elle tarde : la liste des portraits arrive
      setTimeout(() => start(n + 1), 100);
    };
    start(0);
  },
  card: d => playerCard(d.id),
  resume: async (d, el) => {
    el.disabled = true;
    try { const r = await rpc('invite', { p_code: INV.code }); if (r.token) await enter(r.token); else { INV.pris = false; welcome(); } }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  answers: () => answersView(),
  anssave: async (d, el) => {
    const o = {}; for (const k of TXT) { const v = (AN[k] || '').trim(); if (v) o[k] = v; else return toast('Écris ton pire job'); }
    el.disabled = true;
    try { await call('set_answers', { p_answers: o }); toast('Réponse enregistrée'); await backToGame(); } catch (e) { toast(e.message); el.disabled = false; }
  },
  linkstay: () => closeModal(),
  linkgo: d => { if (!/^[a-f0-9]{10}$/.test(d.code || '')) return; store.set('evp_code', d.code); store.set('evp_token', null); location.reload(); },
  msopen: () => { MS.open = true; MS.arm = null; paintCourList(); },
  msclose: () => { MS.open = false; MS.arm = null; paintCourList(); },
  msguess: async d => {
    const m = S.st.me.mission; if (MS.busy || !m || !m.id) return;
    if (MS.arm !== d.id) {   // premier toucher : le visage est retenu, le jeu demande de confirmer ; le second, sur le même visage, désigne (plus de boîte de dialogue du navigateur : là où elles ne s'affichent pas, le bouton ne faisait rien)
      MS.arm = d.id; clearTimeout(MS.armT); MS.armT = setTimeout(() => { MS.arm = null; if (MS.open && S.tab === 'cour' && $('#mission')) paintCourList(); }, 10000);
      if (S.tab === 'cour') paintCourList();
      return toast(`Touche encore ${P(d.id).p} pour confirmer${m.left >= 2 ? '' : ' : c\'est ton dernier essai'}`);   // message court : il ne doit pas masquer longtemps les visages
    }
    MS.arm = null; clearTimeout(MS.armT); MS.busy = true;
    try {
      const r = await call('mission_guess', { p_id: m.id, p_choice: d.id });
      if (r.correct) { MS.open = false; toast(`Mission accomplie ! +${+r.pts} points`); }
      else if (r.left > 0) toast(`Ce n'est pas ${P(d.id).p}. Il te reste un essai.`);
      else { MS.open = false; toast(`Mission ratée : c'était ${P(r.subject).p}.`); }
      await refresh(true).catch(() => {});
    } catch (e) { toast(e.message); }
    MS.busy = false; if (S.tab === 'cour') paintCourList();
  },
  gfopen: () => { GF.open = true; GF.sel = null; paintCourList(); },
  gfclose: () => { GF.open = false; paintCourList(); },
  gfsel: d => { GF.sel = GF.sel === d.id ? null : d.id; paintCourList(); },
  gfsend: async () => {
    const why = (GF.reason || '').trim(); if (!GF.sel || GF.busy) return; if (why.length < 3) return toast('Dis pourquoi, en quelques mots');
    GF.busy = true; paintCourList();
    try { const to = P(GF.sel).p; await call('give_gift', { p_to: GF.sel, p_reason: why }); GF.open = false; GF.sel = null; GF.reason = ''; toast(`Cadeau offert à ${to} 🎁`); await refresh(true).catch(() => {}); }
    catch (e) { toast(e.message); }
    GF.busy = false; if (S.tab === 'cour') paintCourList();
  },
  want3d: () => { S.want3d = true; const w = $('#want3d'); if (w) w.remove(); mountCour(); },
  update: () => doUpdate(true),
  xp: () => setXp(!XP.on),
  sky: () => {
    if (!cour) return;
    const flip = () => { SKY.on = !SKY.on; if (SKY.on) stopDisco(); cour.lookUp(SKY.on); paintCourBtns(); };
    // au doigt, le ciel se parcourt en grand : la scène s'agrandit d'abord, la caméra ne se lève qu'ensuite (les deux mouvements en même temps faisaient un à-coup)
    if (!SKY.on && coarse() && !XP.on && !S.tv) { setXp(true); requestAnimationFrame(() => setTimeout(() => { if (XP.on && cour && !SKY.on) flip(); }, 260)); }
    else flip();
  },
  cheer: () => {   // chaque appui rapproché monte d'un cran : le bouton rougeoie, le téléphone vibre plus fort
    if (!cour || !cour.cheer) return; const k = cour.cheer(), b = $('#cheerb'); if (!k) return;
    try { if (navigator.vibrate) navigator.vibrate(k > 0.95 ? [40, 50, 40, 50, 70] : k > 0.6 ? [30, 40, 30] : 20); } catch (e) { /* pas de vibreur */ }
    if (b) { b.classList.remove('h1', 'h2', 'h3'); void b.offsetWidth; b.classList.add(k > 0.95 ? 'h3' : k > 0.6 ? 'h2' : 'h1'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('h1', 'h2', 'h3'), 3200); }
  },
  skyin: () => { if (cour && cour.zoom) cour.zoom(0.7); },
  skyout: () => { if (cour && cour.zoom) cour.zoom(1.43); },
  disco: () => {
    if (!cour) return toast('La cour 3D n\'est pas chargée');
    if (DISCO.on) return stopDisco();
    DISCO.on = true; SKY.on = false; cour.lookUp(false);
    const ok = musicStart(); cour.setDisco(true, beat); paintCourBtns();
    clearTimeout(DISCO.egg); DISCO.egg = setTimeout(() => { if (DISCO.on && S.tab === 'cour' && !document.hidden) ACT.egg({ e: 'piste' }); }, 60000);   // une minute entière sur la piste : un secret
    toast(ok ? '🪩 Monte le son (et coupe le mode silencieux)' : '🪩 Pas de son sur ce téléphone, mais ça danse');
  },
  egg: async d => {
    const k = (d && d.e) || 'orion', E = EGGS[k]; if (!S.st || !S.token || !E) return;
    if (myEggs(S.st).includes(k)) return toast(E.again);
    if (!inWalls()) {   // hors les murs, pas de points : on le félicite et on lui raconte le mystère, rien de plus
      const seen = (store.get('evp_eggs_out') || '').split(',').filter(Boolean); if (seen.includes(k)) return toast(E.again);
      store.set('evp_eggs_out', seen.concat(k).join(',')); await new Promise(z => setTimeout(z, E.wait || 0));
      return modal(`<div style="font-size:4rem;line-height:1">${E.ic}</div><h2>Bravo, tu as percé un des mystères du château</h2><p style="max-width:420px;text-align:center"><b>${E.t.replace(/^Tu as trouvé /, '').replace(/^./, c => c.toUpperCase())}.</b> ${isPlebe() && E.out ? E.out : E.d}</p>`); }
    if (EGG.busy[k]) return; EGG.busy[k] = true;
    try {
      const r = await call('claim_egg', { p_egg: k }); await refresh(true).catch(() => {});
      if (!r.already) { await new Promise(z => setTimeout(z, E.wait || 0));   // le fantôme : on le laisse d'abord sortir
        modal(`<div style="font-size:4rem;line-height:1">${E.ic}</div><h2>${E.t}</h2><p style="max-width:420px;text-align:center">${r.pts ? `+${+r.pts} points. ` : ''}${E.d}</p><p class="mut">${r.n && r.tot ? `Secrets du château : ${+r.n} sur ${+r.tot}. ` : ''}Garde le secret. Ou pas.</p>`); }
    } catch (e) { toast(e.message); }
    EGG.busy[k] = false;
  },
  photoyes: d => act('respond_photo', { p_photo: d.id, p_ok: true }, r => r.status === 'valid' ? `Photo validée ! +${+r.gained} points${r.orion ? ' (dont 5 sous Orion ✨)' : ''}` : 'Confirmé, on attend les autres'),
  photono: d => act('respond_photo', { p_photo: d.id, p_ok: false }, 'Photo annulée'),
  phsel: d => { if (P(d.id).in === false) return toast(`${P(d.id).p} n'a pas encore franchi le pont-levis`); PH.sel.has(d.id) ? PH.sel.delete(d.id) : PH.sel.add(d.id); viewPhoto(); },
  phall: d => { const L = S.st.players.filter(p => p.id !== S.st.me.id && p.h === +d.h && p.in !== false), all = L.every(p => PH.sel.has(p.id)); L.forEach(p => { all ? PH.sel.delete(p.id) : PH.sel.add(p.id); }); viewPhoto(); },   // toute une corporation d'un coup
  phcancel: () => { PH.full = PH.thumb = null; PH.sel.clear(); PH.orion = false; viewPhoto(); },
  phorion: () => { PH.orion = !PH.orion; viewPhoto(); },
  phsend: async () => {
    if (PH.busy) return; PH.busy = true; viewPhoto();
    const r = await act('create_photo', { p_members: [...PH.sel], p_thumb: PH.thumb, p_full: PH.full, p_orion: !!(PH.orion && S.st.me.orion) }, r => r.status === 'valid' ? `Selfie validé : ${pts(r.gained || 0)}` : 'Envoyé ! Les autres doivent confirmer sur leur téléphone.', 60000);
    PH.busy = false; if (r) { PH.full = PH.thumb = null; PH.sel.clear(); PH.orion = false; GA.loaded = false; } if (S.tab === 'photo' && $('#view')) viewPhoto();
  },
  qzans: async d => { if (!QZ.q || QZ.res) return; try { const r = await call('quiz_answer', { p_qid: QZ.q.qid, p_choice: d.id }); QZ.res = { ...r, choice: d.id }; await refresh(true).catch(() => {}); } catch (e) { toast(e.message); QZ.q = null; } if (S.tab === 'quiz') viewQuiz(); },
  qznext: () => { QZ.q = null; QZ.res = null; if ((+S.st.me.quiz_left || 0) > 0 && !S.st.frozen) return ACT.qzdraw(); viewQuiz(); },
  qzdraw: async () => { if (QZ.spin) return; QZ.spin = true; QZ.why = ''; viewQuiz();
    const b = boul === null ? await loadBoulier() : boul, turn = b ? (b.spin(), null) : new Promise(ok => setTimeout(ok, 1700)), r = await call('quiz_next').catch(e => ({ done: true, why: e.message }));
    // le globe s'arrête, une boule sort, le billet se déplie ; si le téléphone s'endort en route, la question arrive quand même
    await (b ? Promise.race([r && !r.done ? b.reveal(quizSlip(r)) : b.stop(), new Promise(ok => setTimeout(ok, 12000))]) : turn);
    QZ.spin = false; QZ.q = r; QZ.res = null; if (b && r && !r.done) { QZ.fresh = true; if (b.phase === 'done') QZ.shown = r.qid; }
    await refresh(true).catch(() => {}); if (S.tab === 'quiz') viewQuiz(); },
  dfsel: d => { if (P(d.id).in === false) return toast(`${P(d.id).p} n'a pas encore franchi le pont-levis`); if (DF.sel.has(d.id)) DF.sel.delete(d.id); else if (DF.sel.size >= 7) return toast('7 adversaires au plus'); else DF.sel.add(d.id); viewDefi(); },
  tribask: d => { sheet(`<h2>Dénoncer ${esc(P(d.id).p)}</h2><input type="text" id="trr" maxlength="80" placeholder="Le motif"><p></p><button class="btn" data-act="tribgo" data-id="${esc(d.id)}">Dénoncer</button>`); },
  tribgo: async d => { const r = await act('tribunal', { p_action: 'accuse', p_arg: { player: d.id, reason: ($('#trr') || {}).value || '' } }, 'Accusation portée. Cinq signatures et c\'est le pilori.'); if (r) closeModal(); },
  tribsign: d => act('tribunal', { p_action: 'sign', p_arg: { id: +d.id } }, 'Signé.'),
  mirgo: () => { if (mirOn()) act('tribunal', { p_action: 'accuse', p_arg: { player: MIR.st.culprit, reason: MIR.st.reason || 'Faux en peinture' } }, `Tu as dénoncé ${MIR.st.prenom || 'le coupable'}. Encore 4 signatures et c'est le pilori.`); },
  mirsign: d => { const t = ((S.st && S.st.trib) || []).find(x => String(x.id) === String(d.id)), who = (MIR.st && MIR.st.prenom) || 'le coupable', n = t ? +t.n + 1 : 0, need = t ? +t.need : 5;
    act('tribunal', { p_action: 'sign', p_arg: { id: +d.id } }, t && n >= need ? `Dernière signature : ${who} part au pilori !` : `Tu as signé contre ${who} : ${n} sur ${need}.`); },
  mirshow: () => mirShow(),
  dflance: () => { DF.lance = !DF.lance; viewDefi(); },
  pkhorse: async () => { await act('perk', { p_action: 'horse', p_arg: {} }, 'Au galop : un écu.'); if (S.tab === 'quiz') viewQuiz(); },
  pksword: async d => { await act('perk', { p_action: 'sword', p_arg: { duel: d.id } }, 'L\'épée a parlé : le défi est à toi.'); if (S.tab === 'defi') viewDefi(); },
  pkcrown: async d => { const r = await act('perk', { p_action: 'crown', p_arg: { player: d.id } }, 'Grâce accordée.'); if (r) closeModal(); },
  pkfalcon: () => { sheet('<h2>Le faucon</h2><input type="text" id="pkf" maxlength="140" placeholder="Ton message à tout le château"><p></p><button class="btn" data-act="pkfalcongo">Lâcher le faucon</button>'); },
  pkfalcongo: async () => { const t = ($('#pkf') || {}).value || ''; const r = await act('perk', { p_action: 'falcon', p_arg: { txt: t } }, 'Le faucon attend le sceau du château.'); if (r) closeModal(); },
  pklute: () => { PKP.act = 'lute'; PKP.n = 6; pickSheet('La sérénade', p => p.h !== P(S.st.me.id).h, 'Chanter pour lui'); },
  pkgive: d => { PKP.act = 'give'; PKP.n = +d.n; pickSheet(`Offrir ${lootName(d.n)}`, p => !(p.it || []).length, 'Offrir'); },
  pkpick: d => { PKP.to = d.id; document.querySelectorAll('.modal .face[data-act="pkpick"]').forEach(f => f.classList.toggle('on', f.dataset.id === d.id)); setOff($('[data-act="pkpickgo"]'), false); },
  pkpickgo: async () => { if (!PKP.to) return; const r = await act('perk', { p_action: PKP.act, p_arg: { player: PKP.to, n: PKP.n } }, PKP.act === 'give' ? 'Offert.' : 'La sérénade est chantée : 5 points chacun.'); if (r) closeModal(); },
  pkmug: () => { PKM.to = null; mugSheet(); },
  pkmugto: d => { PKM.to = d.id; PKM.drink = ($('#pkd') || {}).value || ''; mugSheet(); },
  pkmuggo: async () => { const r = await act('perk', { p_action: 'mug', p_arg: { player: PKM.to, drink: ($('#pkd') || {}).value || '' } }, 'C\'est demandé.'); if (r) closeModal(); },
  pkmugok: async () => { await act('perk', { p_action: 'mug_done', p_arg: { ok: true } }, 'Santé !'); closeModal(); },
  pkmugno: async () => { await act('perk', { p_action: 'mug_done', p_arg: { ok: false } }, 'C\'est noté.'); closeModal(); },
  dftype: d => { const t = DTYPES[+d.i]; DF.type = DF.type === t ? '' : t; viewDefi(); },
  dfsend: async () => {
    if (!dfOk()) return;
    const topic = [DF.type, DF.detail.trim()].filter(Boolean).join(' : ');
    const r = await act('duel_declare', { p_members: [...DF.sel], p_topic: topic, p_lance: !!(DF.lance && perkN(5)) }, x => `Défi déclaré, ${+x.stake || 10} points misés chacun. Une fois joué, désigne le ou les vainqueurs.`);
    if (r) { DF.sel.clear(); DF.type = ''; DF.detail = ''; DF.lance = false; } if (S.tab === 'defi' && $('#view')) viewDefi();
  },
  duelyes: d => act('respond_duel', { p_duel: d.id, p_ok: true }, r => r.msg || (r.status === 'playing' ? `C'est parti ! ${+r.stake || 10} points misés.` : 'Accepté, on attend les autres')),
  duelno: d => act('respond_duel', { p_duel: d.id, p_ok: false }, 'Défi annulé'),
  ressel: d => { const du = S.st.duels.find(x => x.id === d.duel); if (!du) return; if (DR.duel !== d.duel) { DR.duel = d.duel; DR.sel = new Set(); }
    if (DR.sel.has(d.id)) DR.sel.delete(d.id); else if (DR.sel.size >= du.members.length - 1) return toast('Il faut au moins un perdant'); else DR.sel.add(d.id); viewDefi(); },
  rescancel: () => { DR.duel = null; DR.sel = new Set(); viewDefi(); },
  resgo: async () => { if (!DR.duel || !DR.sel.size) return;
    const r = await act('duel_result', { p_duel: DR.duel, p_winners: [...DR.sel] }, x => x.status === 'done' ? 'Résultat enregistré, les points sont versés.' : 'Annoncé. Un perdant doit confirmer.');
    if (r) { DR.duel = null; DR.sel = new Set(); } if (S.tab === 'defi' && $('#view')) viewDefi(); },
  resok: d => act('duel_confirm', { p_duel: d.id }, 'Défaite confirmée. Beau joueur.'),
  resno: d => { DR.duel = d.id; DR.sel = new Set(); viewDefi(); },
  duelout: d => sheet(`<h2>Annuler ce défi ?</h2><p class="mut">Tout le monde reprend sa mise. Possible seulement dans le quart d'heure qui suit la déclaration.</p><button class="btn" data-act="dueloutgo" data-id="${esc(d.id)}">Oui, annuler</button>`),
  dueloutgo: async d => { const r = await act('duel_cancel', { p_duel: d.id }, 'Défi annulé, les mises sont rendues.'); if (r) closeModal(); },
  contest: d => { const du = S.st.duels.find(x => x.id === d.id); if (du) lossLetter(du, true); },
  callgo: () => { const r = $('#rules'); if (r) r.remove(); confessOpen(false); },
  billetcall: async () => { try { const r = await call('billet_call', {}); toast(+r.n ? `Le faucon part chez ${+r.n} silencieux : ${r.who}` : 'Tout le monde dans les murs a déjà confié quelque chose'); } catch (e) { toast(e.message); } },
  lossok: () => { const r = $('#rules'); if (r) r.remove(); },
  losswarn: () => { const r = $('#rules'); if (r) r.classList.add('warn'); },
  lossgo: async () => { const r = $('#rules'); if (!r || !r.dataset.duel) return; const why = ($('#lossw') || {}).value || '';
    const x = await act('duel_contest', { p_duel: r.dataset.duel, p_why: why }, 'Contestation déposée. Le château tranchera.'); if (x) { r.remove(); if (S.tab === 'defi' && $('#view')) viewDefi(); } },
  votesel: d => { const same = DV.duel === d.duel && DV.sel === d.id; DV.duel = d.duel; DV.sel = same ? null : d.id; paintAlerts(); if (S.tab === 'defi') viewDefi(); },
  votechg: d => { DV.duel = d.id; DV.sel = null; viewDefi(); },
  votecancel: () => { DV.duel = DV.sel = null; paintAlerts(); if (S.tab === 'defi') viewDefi(); },
  votego: async () => {
    if (!DV.duel || !DV.sel) return;
    const r = await act('vote_duel', { p_duel: DV.duel, p_winner: DV.sel }, x => x.status === 'done' ? `${P(x.winner).p} rafle le pot !` : x.status === 'dispute' ? 'Désaccord : mettez-vous d\'accord, sinon un admin tranche' : 'Vote enregistré');
    if (r) DV.duel = DV.sel = null;
    if ($('#top') && S.st) { paintAlerts(); if (S.tab === 'defi') viewDefi(); }
  },
  vph: async d => { try { const r = await call('vote_photo', { p_photo: d.id }); S.st.me.pv = r.mine; S.sig = ''; if (S.tab === 'galerie') viewGalerie(); } catch (e) { toast(e.message); } },
  rsvp: async d => {
    try {
      const r = await call('rsvp', { p_ann: +d.id, p_ans: d.a }, 10000); RSVP[d.id] = r.me || d.a;
      store.set('evp_ann', String(d.id)); SEEN.keys.add('ann' + d.id);
      const m = $('#rules.annlt'); if (m && m.dataset.ann === String(d.id)) m.remove();
      const n = (+r.oui || 0) + (+r.retard || 0);
      toast(`${RSVP_OK[d.a] || 'Noté.'} ${n > 1 ? n + ' présences annoncées.' : ''}`.trim());
      paintAlerts(); if (S.tab === 'cour') paintCourList();
    } catch (e) { toast(e.message || 'Le château n\'a pas entendu, réessaie'); }
  },
  annok: d => { store.set('evp_ann', String(d.id)); seenMark('ann' + d.id); paintAlerts(); if (S.tab === 'cour') paintCourList(); },
  tvon: () => { setTv(true); ACT.tvfull(); },
  tvoff: () => { if (!TVK) setTv(false); },
  tvfull: () => { try { const e = document.documentElement; if (document.fullscreenElement) { if (!TVK) document.exitFullscreen(); } else if (e.requestFullscreen) e.requestFullscreen().catch(() => {}); } catch (e) {} },
  // crieur
  criwa: d => { const ta = $('#cri' + d.id); if (!ta) return; window.open('https://wa.me/?text=' + encodeURIComponent(ta.value.trim() + '\n' + gameLink()), '_blank', 'noopener'); return ACT.cri({ a: 'done', id: d.id }); },
  cricopy: d => { const ta = $('#cri' + d.id); if (ta) copyText(ta.value.trim() + '\n' + gameLink()); },
  cri: async d => { if (d.confirm && !confirm(d.confirm)) return; try { CR = await call('crier', { p_action: d.a, p_arg: { id: +d.id } }); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  annpre: d => { const i = $('#anntxt'); if (i) { i.value = ANN[+d.i] || ''; i.focus(); } },
  anngo: async () => {
    const v = (($('#anntxt') || {}).value || '').trim(); if (v.length < 3) return toast('Écris ton annonce');
    try { await call('crier', { p_action: 'announce', p_arg: { txt: v } }); toast('Annonce publiée'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); }
  },
  // pilori
  pilopen: d => {
    modal(`<h2>⛓️ ${esc(d.p)} au pilori</h2><p class="mut" style="max-width:420px;text-align:center">Son pantin sera exposé au milieu de la cour, tête et mains dans le carcan, sous les tomates. La gazette l'annonce et le Crieur prépare le message.</p>
      <div style="width:100%;max-width:420px"><label class="mut">Durée</label><select id="pilmin"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60" selected>1 heure</option><option value="120">2 heures</option></select>
      <p></p><label class="mut">Amende</label><select id="pilfine"><option value="0">Aucune</option><option value="5">5 points</option><option value="10">10 points</option><option value="20" selected>20 points</option></select>
      <p></p><label class="mut">Motif (tout le monde le lira)</label><input type="text" id="pilwhy" maxlength="80" value="${esc(d.why || '')}" placeholder="ex. : a tenté de s'ajouter des points">
      <p></p><button class="btn" data-act="pilgo" data-id="${esc(d.id)}">Mettre au pilori</button></div>`);
  },
  pilgo: async d => {
    const why = (($('#pilwhy') || {}).value || '').trim(); if (why.length < 3) return toast('Donne un motif (3 caractères au moins)');
    try {
      await call('pilori', { p_action: 'put', p_arg: { player: d.id, minutes: +$('#pilmin').value, fine: +$('#pilfine').value, reason: why } });
      closeModal(); toast('Au pilori !'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin();
    } catch (e) { toast(e.message); }
  },
  pilfree: async d => { try { await call('pilori', { p_action: 'free', p_arg: { player: d.id } }); closeModal(); toast('Libéré'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  // parchemins
  qron: async d => { try { QA = await call('qr_admin', { p_action: 'on', p_arg: { on: d.on === '1' } }); toast(d.on === '1' ? 'La chasse est ouverte' : 'La chasse est fermée'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  qrprint: () => {
    if (!QA) return; const old = $('#sheet'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'sheet';
    const nm = n => esc(lootName(n).replace(/^(le |la |l')/, '').replace(/^./, c => c.toUpperCase()));
    el.innerHTML = `<div class="noprint"><p><b>La planche des ${QA.items.length} parchemins.</b> Deux pages A4, quatre par page : l'objet, sa blague, son pouvoir à côté de son code. Imprime en couleur, découpe en suivant les pointillés et cache-les dans le château. Ne la laisse pas traîner : chaque code vaut des points.</p><div class="row"><button class="btn sm" data-act="qrdoprint">Imprimer</button><button class="btn sm sec" data-act="qrclose">Fermer</button></div></div>
      <div class="qsheet">${QA.items.map(x => `<div class="qcard"><div class="qin"><b>${nm(x.n)}</b><img class="qobj" data-n="${+x.n}" alt="">${LOOT_PERK[+x.n] ? `<i>${esc(LOOT_PERK[+x.n])}</i>` : ''}<div class="qfoot">${qrSvg(x.bits)}<span>${esc(LOOT_DO[+x.n] || '')}</span></div></div></div>`).join('')}</div>`;
    document.body.appendChild(el);
    load3d().then(m => { if (m && m.lootImage) el.querySelectorAll('.qobj').forEach(im => { const u = m.lootImage(+im.dataset.n, 900, true); if (u) im.src = u; else im.remove(); }); });   // l'objet mis en scène sur son socle, au-dessus de son code
  },
  qrdoprint: () => window.print(),
  qrclose: () => { const el = $('#sheet'); if (el) el.remove(); },
  // cérémonie
  pontask: () => sheet(`<h2>Franchir le pont-levis</h2><p class="pontw">À faire uniquement quand tu es sur place, au château de Tharoiseau.</p>
    <p>Une fois franchi, tu joues pour de bon : photos, défis, quiz, et tes points comptent pour ta corporation. Toute la cour est prévenue de ton entrée.</p>
    <p class="pontw">Le franchir avant d'être arrivé est interdit. Ça se voit tout de suite, et ça se paiera...</p>
    <button class="btn" data-hold="pontgo">Je suis au château (reste appuyé)</button>`),
  pontgo: async () => { try { await call('pont_cross', {}); const m = document.querySelector('.modal'); if (m) m.remove(); try { await pontLower(); } catch (e) { /* le dessin ne doit jamais retenir l'entrée */ } toast('Bienvenue dans les murs.'); S.tab = 'cour'; await refresh(true); paintChrome(); render(); setTimeout(() => rulesShow(!store.get('evp_rules')), 1500); setTimeout(claimQr, 4000); } catch (e) { toast(e.message); } },
  leave: async () => { try { await call('presence', { p_action: 'leave' }); const m = document.querySelector('.modal'); if (m) m.remove(); toast('Tu as quitté le château'); await refresh(true); paintChrome(); render(); } catch (e) { toast(e.message); } },
  admin2: async d => { try { await call('presence', { p_action: d.a, p_arg: JSON.parse(d.arg || '{}') }); toast('Fait'); await refresh(true).catch(() => {}); viewAdmin(); } catch (e) { toast(e.message); } },
  pontprint: () => { const po = AD && AD.pont; if (!po || !po.bits) return toast('Affiche indisponible'); const old = $('#sheet'); if (old) old.remove(); const el = document.createElement('div'); el.id = 'sheet';
    el.innerHTML = `<div class="noprint"><div class="row"><button class="btn sm" data-act="qrdoprint">Imprimer</button><button class="btn sm sec" data-act="qrclose">Fermer</button></div></div><div class="pont"><h1>Pont-levis</h1>${qrSvg(po.bits)}<p>Vise ce code avec ton téléphone pour entrer dans les murs.</p></div>`; document.body.appendChild(el); },
  hiresign: () => { const el = document.querySelector('.reveal.hire'); if (!el || !el.classList.contains('landed')) return; if (el.classList.contains('stamping')) return; el.classList.add('stamping');   // le tampon descend, presse la cire, se relève : le sceau est frappé
  setTimeout(() => { if (navigator.vibrate) navigator.vibrate([50, 30, 20]); }, 430);
  setTimeout(() => el.classList.add('signed'), 1900);
  setTimeout(() => { el.remove(); if (inWalls()) setTimeout(() => rulesShow(false), 400); }, 2800); },
  contract: () => { const m = document.querySelector('.modal'); if (m) m.remove(); reveal(isPlebe() ? null : S.st.me.h, 30, true); },
  champ: d => act('village', { p_action: 'champion', p_arg: { player: d.id } }, () => { VG.pick = false; return 'Ton champion est choisi'; }),
  spellopen: () => spellSheet(),
  spellkind: d => { VG.spell = d.k; const m = document.querySelector('.modal'); if (m) m.remove(); spellSheet(); },
  spellgo: async d => { try { await call('village', { p_action: 'spell', p_arg: { player: d.id, kind: VG.spell } }); const m = document.querySelector('.modal'); if (m) m.remove(); toast('Le sort est parti'); await refresh(true); paintCourList(); } catch (e) { toast(e.message); } },
  champmore: () => { VG.pick = true; paintCourList(); },
  vgsheet: () => villageSheet(),
  vstake: d => { VG.stake = +d.n; paintCourList(); },
  vbet: d => act('village', { p_action: 'bet', p_arg: { bet: +d.b, opt: +d.o, stake: VG.stake } }, () => 'Ta mise est posée'),
  vseal: async d => { try { await call('village', { p_action: 'seal', p_arg: { photo: d.id } }); const it = GA.items.find(x => x.id === d.id); if (it) { it.sealed = !it.sealed; it.seals = (+it.seals || 0) + (it.sealed ? 1 : -1); } viewGalerie(); } catch (e) { toast(e.message); } },
  gatein: () => { if (!GT.list.length) { GT.step = 'no'; GT.say = 'Personne n\'est encore entré, et vous n\'êtes pas sur ma liste. Veuillez contacter votre hôte.'; } else { GT.step = 'pick'; GT.say = 'Votre nom, je vous prie ?'; } gatePaint(); },
  gateno: () => { GT.step = 'no'; GT.say = 'Désolé, on n\'entre pas au château sans invitation. Veuillez contacter votre hôte.'; gatePaint(); },
  gateback: () => { GT.step = ''; GT.name = ''; gateShow(wSeq); },
  gateretry: () => location.reload(),   // lien personnel : réseau perdu ou « Non » touché par erreur, on repart du début (le code du lien est gardé sur le téléphone)
  gatewho: d => { GT.name = d.p; GT.step = 'pin'; GT.say = `${d.p}, bien sûr. Votre badge, je vous prie ?`; gatePaint(); },
  gatepin: async () => { const i = $('#gpin'); if (!i || GT.busy) return; GT.busy = true;
    try { const r = await rpc('login', { p_prenom: GT.name, p_pin: i.value }); GT.busy = false; GT.banq = true; bigShow(GT.name); gateOpen(() => enter(r.token).catch(e => { toast(e.message); welcome(); })); }
    catch (e) { GT.busy = false; GT.say = /Code faux/.test(e.message) ? 'Ce n\'est pas le bon badge. Si vous l\'avez égaré, votre hôte vous en remettra un autre.' : e.message; gatePaint(); } },
  gateyes: () => gateOpen(() => ACT.who({ p: INV.p })),
  grpyes: () => { GT.step = 'no'; GT.say = 'Alors votre invitation personnelle vous attend dans vos messages : c\'est elle qui ouvre le château. Si elle manque, voyez votre hôte.'; gatePaint(); },
  grpno: () => grpPick('plebe'), grpback: () => grpPick('pris'),
  grpwho: async d => { if (GT.busy) return; GT.busy = true;
    try { const r = await rpc('group_claim', { p_g: GRP.code, p_prenom: d.p }), v = await rpc('invite', { p_code: r.code }); INV.code = r.code; store.set('evp_code', r.code); INV.p = v.p; INV.pris = !!v.pris; INV.role = v.role || 'joueur'; GT.busy = false; GT.step = ''; gateShow(wSeq); }
    catch (e) { GT.busy = false; GT.say = e.message; gatePaint(); } },
  gatenotme: () => { if (GRP.code) { INV.code = null; INV.p = null; INV.pris = false; store.set('evp_code', null); GT.step = ''; GT.name = ''; return gateShow(wSeq); }   // lien du groupe : on revient à la question
    GT.step = 'no'; GT.say = 'Alors ce pli n\'est pas pour vous. Veuillez contacter votre hôte.'; gatePaint(); },
  gateskip: () => { if (hall && hall.skip) hall.skip(); const b = $('.introskip'); if (b) b.remove(); },
  noinvite: () => { const b = $('#bub'); if (b) { b.textContent = 'Désolé, on n\'entre pas au château sans invitation. Veuillez contacter votre hôte.'; b.classList.add('no'); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } },
  cfopen: () => { const m = document.querySelector('.modal'); if (m) m.remove(); confessOpen(false); },
  cfmore: () => { CF.pick = true; confessPaint(); },
  cfchoose: d => { CF.pick = false; if (!CF.extra.includes(d.p)) CF.extra.push(d.p); confessPaint(); const c = document.querySelector(`#confess .cfcard[data-p="${CSS.escape(d.p)}"] textarea`); if (c) c.focus(); },
  cfsend: async (d, el) => {
    const card = el.closest('.cfcard'), t = ((card && card.querySelector('textarea')) || {}).value || '', why = cfWhy(t); if (why) return toast(why);
    if (CF.busy) return; CF.busy = true; el.disabled = true;
    try { const r = await call('confess', { p_action: 'send', p_arg: { subject: d.p, txt: t.trim() } }); card.classList.add('sent'); if (navigator.vibrate) navigator.vibrate(20); await new Promise(ok => setTimeout(ok, 650)); CF.d = r; if (S.st) S.st.me.billets = (r.done || []).length; confessPaint(); }
    catch (e) { toast(e.message); el.disabled = false; }
    CF.busy = false;
  },
  cfmotus: async d => { try { CF.d = await call('confess', { p_action: 'motus', p_arg: { id: +d.id } }); confessPaint(); } catch (e) { toast(e.message); } },
  cfdone: () => { const el = $('#confess'); if (el) el.remove(); const f = CF.after; CF.after = null; if (f) f(); else if (CF.first && inWalls()) setTimeout(() => rulesShow(false), 600); },
  cfpass: () => { store.set('evp_cf', '1'); ACT.cfdone(); },   // « Plus tard » à l'accueil : le confessionnal ne se rouvre plus tout seul sur ce téléphone, il reste dans la fiche
  gosok: d => ACT.adm({ a: 'gossip_ok', arg: JSON.stringify({ id: +d.id, txt: (($('#gq' + d.id) || {}).value || '').trim() || undefined }) }),
  rumvote: d => act('rumor', { p_action: 'vote', p_arg: { choice: d.c } }, () => 'Ton vote est dans l\'urne'),
  blindtog: () => { store.set('evp_blind', BLIND() ? '0' : null); viewAdmin(); },
  // À l'aveugle : le château tire d'abord un joueur dans les murs (moins de chances s'il a déjà eu sa rumeur), puis un de ses billets neufs. L'admin la découvre avec tout le monde.
  rumrand: async () => { try { await call('rumor_draw', { p_minutes: 20 }); toast('La rumeur court'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  rumadm: async d => { try { await call('rumor', { p_action: d.a, p_arg: JSON.parse(d.arg || '{}') }); toast('Fait'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  betpick: d => act('bet', { p_action: 'pick', p_arg: { bet: +d.b, opt: +d.o } }, r => r.changed ? 'Choix modifié' : `Mise de ${+r.paid} points placée`),
  betnew: async () => {
    const t = (($('#bett') || {}).value || '').trim(), o = (($('#beto') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (t.length < 3) return toast('Écris la question du pari'); if (o.length < 2 || o.length > 8) return toast('Il faut de 2 à 8 choix, un par ligne');
    const r = await act('bet', { p_action: 'create', p_arg: { title: t, options: o, stake: +$('#bets').value } }, 'Pari ouvert : il est en tête de la cour de chacun'); if (r && S.tab === 'admin' && !S.tv) viewAdmin();
  },
  betclose: async d => { const r = await act('bet', { p_action: 'close', p_arg: { bet: +d.b } }, 'Mises fermées'); if (r && S.tab === 'admin' && !S.tv) viewAdmin(); },
  betwin: async d => {
    if (!confirm(`Gagnant : « ${d.n} » ? Les points sont versés tout de suite, sans retour possible.`)) return;
    const r = await act('bet', { p_action: 'settle', p_arg: { bet: +d.b, winner: +d.o } }, x => x.winners ? `${+x.winners} gagnant${x.winners > 1 ? 's' : ''} : ${+x.share} points chacun` : 'Personne n\'avait vu juste : mises rendues'); if (r && S.tab === 'admin' && !S.tv) viewAdmin();
  },
  betvoid: async d => { if (!confirm('Annuler ce pari et rendre les mises ?')) return; const r = await act('bet', { p_action: 'void', p_arg: { bet: +d.b } }, 'Pari annulé, mises rendues'); if (r && S.tab === 'admin' && !S.tv) viewAdmin(); },
  cerstart: () => { if (CE && !CE.frozen && !confirm('Les scores ne sont pas encore figés. Lancer quand même ? Tout le monde verra la cérémonie sur son téléphone.')) return; return ACT.cerset({ s: 1 }); },
  cerset: async d => { try { CE = await call('ceremony', { p_action: 'set', p_arg: { step: +d.s } }); await refresh(true).catch(() => {}); if (S.tab === 'admin' && !S.tv) viewAdmin(); } catch (e) { toast(e.message); } },
  cerhide: () => { CER.hidden = true; cerCourOut(); const el = $('#cer'); if (el) el.remove(); if ($('#top') && S.st) paintAlerts(); },
  cershow: () => { CER.hidden = false; cerPaint(); if ($('#top') && S.st) paintAlerts(); },
  full: async d => { try { const r = await call('photo_full', { p_photo: d.id }, 45000); const s = okImg(r && r.img); if (s) modal(`<img class="full" src="${s}" alt="">`); } catch (e) { toast(e.message); } },
  gamore: () => viewGalerie(true),
  garefresh: () => { GA.loaded = false; viewGalerie(); },
  gosadd: () => { const who = ($('#goswho') || {}).value, t = (($('#gostxt') || {}).value || '').trim(); if (!who || t.length < 3) return toast('Choisis la personne et écris la phrase'); return ACT.adm({ a: 'gossip_add', arg: JSON.stringify({ prenom: who, txt: t, source: (($('#gossrc') || {}).value || '').trim(), guest: ($('#gosguest') || {}).value || '' }) }); },
  admtab: d => { ADS = d.s; store.set('evp_adm', ADS); paintAdmin(); window.scrollTo(0, 0); },
  askpick: (d, el) => { const b = el || document.querySelector(`.chip.pick[data-p="${CSS.escape(d.p)}"]`); if (b) b.classList.toggle('on'); },
  askadd: () => { const guest = ($('#askwho') || {}).value || '', inf = guest || (($('#askname') || {}).value || '').trim(), subs = [...document.querySelectorAll('.chip.pick.on')].map(b => b.dataset.p);
    if (inf.length < 2) return toast('Qui veux-tu interroger ?'); if (!subs.length) return toast('Coche au moins un invité');
    return ACT.adm({ a: 'ask_add', arg: JSON.stringify({ informant: inf, guest, phone: (($('#asktel') || {}).value || '').trim(), subjects: subs }) }); },
  askwa: d => { window.open(askLink(d.inf), '_blank', 'noopener'); return ACT.adm({ a: 'ask_sent', arg: JSON.stringify({ informant: d.inf }) }); },
  askcopy: d => copyText(askMsg(d.inf)),
  asktel: d => ACT.adm({ a: 'ask_phone', arg: JSON.stringify({ informant: d.inf, phone: (($('#tel' + d.i) || {}).value || '').trim() }) }),
  askkeep: d => { const t = (($('#ans' + d.id) || {}).value || '').trim(); if (t.length < 3) return toast('Écris la phrase à garder'); return ACT.adm({ a: 'ask_keep', arg: JSON.stringify({ id: +d.id, txt: t }) }); },
  gmsgsave: () => ACT.adm({ a: 'gossip_msg', arg: JSON.stringify({ txt: (($('#gmsg') || {}).value || '').trim() }) }),
  admrdel: d => { if (!confirm(`Retirer ${d.p} de la liste des invités ?`)) return; return ACT.adm({ a: 'roster_del', arg: JSON.stringify({ prenom: d.p }) }); },
  admpts: d => { const n = parseInt(prompt(`Points à ajouter ou retirer à ${d.p} (de −50 à 50) :`, ''), 10); if (!n) return; const why = prompt('Motif (pour toi seul) :', '') || ''; return ACT.adm({ a: 'player_points', arg: JSON.stringify({ player: d.id, delta: n, reason: why }) }); },
  adm: async d => { if (d.confirm && !confirm(d.confirm)) return; try { await call('admin_action', { p_action: d.a, p_arg: JSON.parse(d.arg || '{}') }); toast('Fait'); await refresh(true).catch(() => {}); if (S.tab === 'admin') viewAdmin(); } catch (e) { toast(e.message); } },
  admhp: d => { const why = (($('#hpreason') || {}).value || '').trim(); if (why.length < 3) return toast('Donne un motif (3 caractères au moins)'); return ACT.adm({ a: 'house_points', arg: JSON.stringify({ house: +d.h, delta: +d.d, reason: why }) }); },
  admhealthclear: async () => { if (!confirm('Effacer le journal des erreurs des téléphones ?')) return; try { await call('admin_health', { p_clear: true }); viewAdmin(); } catch (e) { toast(e.message); } },
  admcopy: d => copyText(INVITE_MSG(d.p, inviteLink(d.c))),
  admlinks: () => { const l = ((AD && AD.invites) || []).filter(v => !v.pris); if (!l.length) return toast('Tout le monde est inscrit'); copyText(l.map(v => v.p + ' :\n' + INVITE_MSG(v.p, inviteLink(v.code))).join('\n\n')); },
  admadd: () => { const v = ($('#addname').value || '').trim(); if (v) return ACT.adm({ a: 'roster_add', arg: JSON.stringify({ prenom: v, role: ($('#addrole') || {}).value || 'plebe' }) }); },
  admmake: () => { const v = ($('#admnew') || {}).value; if (v) return ACT.adm({ a: 'make_admin', arg: JSON.stringify({ player: v }) }); },
  admreset: () => { if (prompt('Remettre TOUS les scores à zéro et supprimer photos, défis et quiz ? C\'est irréversible. Tape RESET pour confirmer :') === 'RESET') return ACT.adm({ a: 'reset_scores' }); },
  admnot: d => { if (!confirm(`Supprimer le compte de ${d.p} et changer son lien personnel ? Il faudra lui renvoyer le nouveau lien.`)) return; return ACT.adm({ a: 'not_him', arg: JSON.stringify({ player: d.id }) }); },
  admpin: d => { const pin = prompt('Nouveau code à 4 chiffres pour ce joueur :'); if (pin) return ACT.adm({ a: 'reset_pin', arg: JSON.stringify({ player: d.id, pin }) }); },
  admdel: d => { if (confirm(`Supprimer ${d.p} et tous ses points ?`)) return ACT.adm({ a: 'delete_player', arg: JSON.stringify({ player: d.id }) }); },
  admphotos: async (d, el) => {   // toutes les photos validées, en taille réelle, dans un seul fichier zip
    let off = 0; const files = [], lab = el && el.textContent;
    try {
      for (;;) {
        const page = await call('gallery', { p_offset: off }, 30000); if (!page.length) break;
        for (const p of page) {
          const r = await call('photo_full', { p_photo: p.id }, 45000); const s = okImg(r && r.img); if (!s) continue;
          const who = (p.members || []).map(m => (P(m.id) || {}).p).filter(Boolean).join('-').normalize('NFD').replace(/[^\w-]/g, '').slice(0, 60);
          files.push({ name: `evp-${String(files.length + 1).padStart(3, '0')}${who ? '_' + who : ''}.jpg`, data: Uint8Array.from(atob(s.slice(s.indexOf(',') + 1)), ch => ch.charCodeAt(0)) });
          if (el) el.textContent = files.length + ' photos…';
        }
        off += page.length; if (page.length < 12) break;
      }
      if (!files.length) toast('Aucune photo pour l\'instant');
      else { const u = URL.createObjectURL(zipStore(files)), l = document.createElement('a'); l.href = u; l.download = 'evp-photos.zip'; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast(files.length + ' photos dans evp-photos.zip'); }
    } catch (e) { toast(e.message); }
    if (el && lab) el.textContent = lab;
  },
};
Object.assign(ACT, BTACT);
// Verrou anti double clic : tant qu'une action est en route vers le château, et un court instant après le réaffichage,
// les autres actions qui changent quelque chose sont ignorées (un second toucher ne tombe plus sur le bouton apparu sous le doigt). La navigation reste libre.
const LOCKED = new Set(['rsvp', 'betpick', 'betnew', 'betclose', 'betwin', 'betvoid', 'login', 'register', 'selfok', 'resume', 'anssave', 'msguess', 'gfsend', 'photoyes', 'photono', 'phsend', 'qzans', 'dfsend', 'duelyes', 'duelno', 'votego', 'vph',
  'adm', 'admhp', 'hpgive', 'gosadd', 'rumvote', 'rumadm', 'askadd', 'askwa', 'asktel', 'askkeep', 'gmsgsave', 'admrdel', 'admpts', 'admnot', 'admin2', 'leave', 'gosok', 'cfmotus', 'champ', 'vbet', 'spellgo', 'admadd', 'admreset', 'admpin', 'admdel', 'cri', 'criwa', 'anngo', 'pilgo', 'pilfree', 'qron', 'cerset', 'cerstart']);
const LK = { n: 0, until: 0, timer: 0 };
function unlock(quick) { LK.n = 0; LK.until = quick ? 0 : performance.now() + 450; clearTimeout(LK.timer); document.body.classList.remove('busy'); document.querySelectorAll('.wait').forEach(x => x.classList.remove('wait')); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (el.getAttribute('aria-disabled') === 'true') return toast(el.dataset.why || 'Pas encore possible');
  const name = el.dataset.act, f = ACT[name]; if (!f) return;
  const lock = LOCKED.has(name);
  if (lock && (LK.n > 0 || performance.now() < LK.until)) { e.preventDefault(); if (LK.n > 0) toast('Un instant, l\'action précédente se termine…'); return; }
  const r = f(el.dataset, el);
  if (lock && r && typeof r.then === 'function') {
    LK.n++; document.body.classList.add('busy'); if (el.isConnected) el.classList.add('wait');
    clearTimeout(LK.timer); LK.timer = setTimeout(unlock, 30000);   // jamais bloqué pour de bon
    const t0 = performance.now();
    const done = () => { if (LK.n > 0 && --LK.n === 0) unlock(performance.now() - t0 < 60); };   // rien n'est parti au château (saisie incomplète) : pas de délai
    r.then(done, done);
  }
});
// Appui long (1,2 s) : pour les gestes qu'on ne veut pas faire d'un doigt qui glisse.
let holdT = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-hold]'); if (!b) return; b.classList.add('on'); clearTimeout(holdT); holdT = setTimeout(() => { b.classList.remove('on'); const f = ACT[b.dataset.hold]; if (f) f(b.dataset, b); }, 1200); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) document.addEventListener(ev, () => { clearTimeout(holdT); const was = document.querySelectorAll('[data-hold].on'); if (ev === 'pointerup' && was.length) toast('Reste appuyé pour confirmer'); was.forEach(b => b.classList.remove('on')); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'pin') { const b = app.querySelector('[data-act="login"],[data-act="pinok"]'); if (b) b.click(); } });

// ----------------------------------------------------------------- cycle
let seq = 0, applied = 0;
async function refresh(force) {
  if (!S.token) return;
  const my = ++seq, st = await call('state');
  if (my < applied || !S.token) return;   // une réponse plus récente est déjà affichée
  applied = my;
  const sig = JSON.stringify(st), same = sig === S.sig && !S.offline, wasOut = !!(S.st && S.st.me && S.st.me.in === false);
  if (wasOut && st.me && st.me.in === true && st.me.role === 'joueur') setTimeout(() => { S.tab = 'cour'; try { render(); } catch (e) { /* la vue se redessinera au prochain passage */ } arrival(true); }, 60);
  S.st = st; S.sig = sig; S.offline = false; markBadges(st);
  if (st.ann && st.ann.id) setTimeout(annShow, 2500);
  setTimeout(lossShow, 4200); setTimeout(callShow, 6000); seenSync();
  syncFaces(st);   // les têtes arrivent ensuite, sans retarder l'affichage
  if (!$('#top') || (same && !force)) return;
  repaint();
}
function repaint() {
  const st = S.st; if (!st || !$('#top')) return; paintWait();
  if (!inWalls()) { GF.open = false; MS.open = false; }   // sorti des murs avec le cadeau ou la mission dépliés : ces plis n'existent plus, la gazette doit se redessiner
  cerSync();
  paintChrome();
  if (cour) { cour.update(crowd(onCourt(st.players)), pics(), st.me.id, st.hb, { egg: !!st.me.egg, eggs: st.me.eggs || [], hideTot: hideTot() }); if (cour.village) cour.village(hamlet(st)); mirPaint(); raptPaint(); paintCourBtns(); }
  if (S.tv) paintTv();
  else if (S.tab === 'cour') { if (!GF.open && !MS.open) paintCourList(); }
  else if (S.tab === 'defi') { const a = document.activeElement; if (!(a && a.id === 'dfdetail')) viewDefi(); }   // on ne coupe pas quelqu'un qui écrit le sujet de son défi
  else if (S.tab === 'photo' && !PH.busy) viewPhoto();
}
// Les têtes, en deux temps : d'abord les vignettes de tout le monde (une centaine de Ko), puis les photos complètes, gardées ensuite sur le téléphone.
let facesBusy = false;
async function syncFaces(st) {
  if (facesBusy || !st.players.some(p => S.known[p.id] !== p.v)) return; facesBusy = true;
  try {
    if (st.players.filter(p => !pic(p.id)).length > 2) {
      try {
        const l = await rpc('portraits', {}, 20000), ids = new Map(st.players.map(p => [p.p, p.id])); let got = false;
        for (const x of l) { const id = ids.get(x.p); if (id && !S.selfies[id] && okImg(x.img)) { S.small[id] = x.img; got = true; } }
        if (got) repaint();
      } catch (e) {}
      await new Promise(r => setTimeout(r, 2500));   // on laisse passer la 3D avant les photos complètes
    }
    const l = await call('selfies', { p_known: S.known }, 45000); let fresh = false;
    for (const x of l) { S.known[x.id] = x.v; if (okImg(x.img)) { S.selfies[x.id] = x.img; fresh = true; } }
    if (fresh) { saveCache(); repaint(); }
    const me = S.st && S.st.me;
    if (me && me.need_s && !S.smallSent && S.selfies[me.id]) {   // comptes créés avant l'ajout de la petite version du selfie
      S.smallSent = true;
      loadImg(S.selfies[me.id]).then(i => call('set_selfie', { p_selfie: null, p_selfie_s: shrink(i, 112, 0.7) })).catch(() => {});
    }
  } catch (e) {}
  facesBusy = false;
}
const markBadges = st => { const B = st.badges || []; (st.players || []).forEach(p => { p.bdg = B.includes(p.h); }); };   // corporation photographiée au complet : ses membres portent son insigne
// Le jeu n'ouvre que quand chaque corporation a un membre et qu'on est au moins cinq (réglage de l'admin, éteint par défaut). En attendant : la file devant le château.
function paintWait() {
  const w = S.st && S.st.wait, old = $('#wait'); if (!w || (S.st.me && S.st.me.admin)) { if (old) old.remove(); return; }
  const el = old || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'wait', className: 'gz open' }));
  el.innerHTML = `<div class="gzin"><header class="gzh"><h2>Le château n'a pas encore ouvert</h2><p>la file s'allonge devant la grille</p></header><div class="queue">${Array.from({ length: Math.max(5, +w.n) }, (_, i) => `<i class="${i < w.n ? 'in' : ''}"></i>`).join('')}</div><div class="houses">${HOUSES.map((H, k) => `<div class="house ${(w.h || [])[k] ? '' : 'off'}" style="--hc:${H.c}">${H.e}<span>${esc(H.n)}</span></div>`).join('')}</div><p class="gznote">${nb(`${+w.n} dans la file. Il en faut cinq, et un par corporation.`)}</p></div>`;
}
async function enter(token) {
  S.token = token; if (!TVK) store.set('evp_token', token); stopHall();
  S.st = await call('state'); S.sig = ''; markBadges(S.st);
  if (okImg(R.selfie) && !pic(S.st.me.id)) S.small[S.st.me.id] = R.selfie;   // on vient de s'inscrire : sa propre tête est déjà là
  shell(); cerSync(); paintChrome(); render(); debugPanel(); paintWait();   // le jeu s'affiche dès que le château a répondu ; les têtes et la 3D suivent
  syncFaces(S.st); mirSync(true); raptSync(true);
  claimQr(); pontLevis();
  if (!S.tv && S.st.me.billets === 0 && !store.get('evp_cf')) confessOpen(true);   // l'accueil passe par le confessionnal : un premier billet, ou « Plus tard » (retenu sur le téléphone)
  if (!S.tv && inWalls()) setTimeout(() => { if (S.token && $('#top') && !document.querySelector('.modal,.reveal,#cer,#confess')) arrival(false); coqCheck(); hibouCheck(); }, 1200);
}
function poll() {
  if (!S.token || !S.st || document.hidden) return;
  refresh().catch(() => { if (!S.offline) { S.offline = true; if ($('#top') && S.st) paintChrome(); } });
  mirSync(); pliShow(); raptSync(!!(S.st.ann && S.st.ann.id !== RAPT.ann && ((RAPT.ann = S.st.ann.id), true)) || (raptOn() && ts(RAPT.st.until) - Date.now() < 15000));   // une annonce vient de tomber : on regarde tout de suite si c'est un rapt
}
setInterval(poll, 12000);
setInterval(() => { if (S.st && (S.st.cer || S.tv)) poll(); }, 3500);   // cérémonie ou grand écran : on suit de près
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { tperf(); stopDisco(); btMic(false); if (cour) cour.setActive(false); return; }
  if (S.tab === 'bt') btTick();
  checkVersion();
  if (S.token && S.st) { poll(); claimQr(); coqCheck(); hibouCheck(); if (S.tab === 'cour' && $('#courSlot')) mountCour(); }
});

// ----------------------------------------------------------------- parchemins cachés
// Un parchemin scanné est empoché dès que le joueur est connecté. Si le réseau flanche, on réessaie plus tard ; si le château refuse, on l'oublie.
let qrBusy = false;
async function claimQr() {
  const code = store.get('evp_q'); if (!code || !S.token || !S.st || qrBusy) return;
  if (!inWalls()) {   // hors les murs, le château refuserait et le noterait au journal des tricheurs : le parchemin attend sur le téléphone que le pont-levis soit franchi
    if (isPlebe()) { store.set('evp_q', null); return toast('Les parchemins se ramassent dans les murs du château.'); }
    if (store.get('evp_qt') !== code) { store.set('evp_qt', code); toast('🗝️ Parchemin trouvé ! Franchis le pont-levis pour l\'empocher.'); }
    return;
  }
  qrBusy = true;
  try {
    const r = await call('claim_qr', { p_code: code }); store.set('evp_q', null); await refresh(true).catch(() => {});
    const left = Math.max(0, (+r.tot || 0) - (+r.n || 0));
    const what = lootName(r.num);
    modal(r.already ? `<h2>${esc(what.charAt(0).toUpperCase() + what.slice(1))}</h2><p style="max-width:420px;text-align:center">Tu avais déjà trouvé ce parchemin. Il t'en reste ${left} à dénicher.</p>`
      : r.rank === 1 ? `<h2>À toi ${esc(what)} !</h2><p style="max-width:420px;text-align:center">Tu es le premier à trouver ce parchemin : ${esc(what)} t'appartient, tout le château le voit sur toi dans la cour. ${pts(r.pts)} en prime.</p>${LOOT_PERK[+r.num] ? `<p class="perk">${esc(LOOT_PERK[+r.num])}${LOOT_DO[+r.num] ? `<b>${esc(LOOT_DO[+r.num])}</b>` : ''}</p>` : ''}<p class="mut">Parchemins : ${+r.n} sur ${+r.tot}. Laisse-le en place.</p>`
      : r.held ? `<h2>${esc(what.charAt(0).toUpperCase() + what.slice(1))}</h2><p style="max-width:420px;text-align:center">Tu portes déjà un objet : offre celui-ci à qui tu veux. Tu gagnes quand même ${pts(r.pts)}.</p><button class="btn" style="max-width:300px;flex:0 0 auto" data-act="pkgive" data-n="${+r.num}">L'offrir</button><p class="mut">Parchemins : ${+r.n} sur ${+r.tot}.</p>`
      : `<h2>Trop tard pour ${esc(what)}</h2><p style="max-width:420px;text-align:center">Quelqu'un l'a trouvé avant toi et le porte déjà. Tu gagnes quand même ${pts(r.pts)}.</p><p class="mut">Parchemins : ${+r.n} sur ${+r.tot}.</p>`);
  } catch (e) { if (!/réseau|château ne répond|Session expirée/.test(e.message)) { store.set('evp_q', null); toast(e.message); } }
  qrBusy = false;
}

// ----------------------------------------------------------------- cérémonie
// L'admin dévoile une carte à la fois ; elle s'affiche en grand sur tous les téléphones et sur le grand écran.
const CER = { step: 0, hidden: false, disco: false, t0: 0, raf: 0, mir: false, race: false, imgs: {}, clock: () => Date.now() };
function cerSync() {
  const c = S.st && S.st.cer, el = $('#cer');
  if (!c || !c.card) { CER.step = 0; CER.hidden = false; cerCourOut(); if (el) el.remove(); return; }
  if (c.step === CER.step && (el || CER.hidden)) return;
  if (!CER.step) { cerImg('peintre'); cerImg('cache'); }   // les deux images de la cérémonie, chargées d'avance
  CER.step = c.step; CER.hidden = false; CER.t0 = Date.now() - (c.at && c.now ? Math.max(0, ts(c.now) - ts(c.at)) : 0); if (c.rs && c.step >= c.rs) TBL.ht = TBL.ht && !S.st.frozen ? TBL.ht : false; cerPaint();
}
function cerPaint() {
  const c = S.st && S.st.cer; if (!c || !c.card) return;
  let el = $('#cer'); if (!el) { el = document.createElement('div'); el.id = 'cer'; document.body.appendChild(el); }
  const k = c.card, adm = S.st.me.admin; let h = '', hc = '#16203a', conf = false;
  const fc = (id, big) => { const p = P(id); return `<div class="cface ${big ? 'big' : ''}" style="--hc:${(HOUSES[p.h] || VILLAGE).c}">${img(id)}<b>${esc(p.p)}</b></div>`; };
  let stage = null;
  if (k.t === 'intro') h = `<div class="em">🏰</div><h1>La cérémonie du château</h1><p>Place aux prix spéciaux, au palmarès, à la grande course des corporations, puis à l'héritier du château.</p>`;
  else if (CARDS[k.t]) { const o = CARDS[k.t](k, fc); h = o.h; hc = o.hc || hc; conf = !!o.conf; stage = o; }
  else if (k.t === 'trophy') { const ids = k.ids || []; h = `<p class="mut">Trophée</p><div class="em">${esc(k.icon)}</div><h1>${esc(k.title)}</h1><p>${esc(k.sub)}</p><div class="cfaces">${ids.map(id => fc(id, ids.length === 1)).join('')}</div>${k.more ? `<p class="mut">et ${+k.more} autres à égalité</p>` : ''}<p class="val">${esc(k.val)}</p>${k.bonus ? `<p class="mut">+${+k.bonus} pour sa corporation</p>` : ''}`; }
  else if (k.t === 'photo') { const src = okImg(k.thumb); conf = true; h = `<p class="mut">Vous avez voté</p><h1>⭐ La photo du week‑end</h1>${src ? `<img class="cphoto" src="${src}" alt="">` : ''}<p>${names(k.ids || [])}</p><p class="val">${esc(k.val)}</p>`; }
  else if (k.t === 'house') {
    const H = HOUSES[k.h] || HOUSES[0], first = k.rank === 1; hc = H.c; conf = first;
    h = `<p class="mut">${first ? 'La corporation victorieuse' : ord(k.rank) + ' corporation sur ' + (+k.of)}</p><div class="em">${H.e}</div><h1>${esc(H.n)}</h1><p class="val">${+k.tot} points</p>${first && k.second && k.second.length ? `<p class="mut">devant ${k.second.map(x => `${(HOUSES[x.h] || HOUSES[0]).e} ${esc((HOUSES[x.h] || HOUSES[0]).n)} (${+x.tot})`).join(' et ')}</p>` : ''}<div class="cfaces">${S.st.players.filter(p => p.h === k.h).map(p => fc(p.id)).join('')}</div>`;   // la 2e n'a pas sa carte : après la 3e, elle désignerait la gagnante
  } else if (k.t === 'podium') {
    const p = P(k.id), first = k.rank === 1; hc = HOUSES[p.h].c; conf = first;
    h = `<p class="mut">${first ? 'La vie pro de David est enterrée. Le château revient à' : ord(k.rank) + ' du classement'}</p><div class="em">${first ? '👑' : k.rank === 2 ? '🥈' : '🥉'}</div><div class="cfaces">${fc(k.id, true)}</div>${first ? '<h1>L\'héritier du château</h1>' : ''}<p class="val">${+k.s} points</p>${+k.eq ? `<p class="mut">Ex æquo aux points avec ${+k.eq} autre${k.eq > 1 ? 's' : ''} joueur${k.eq > 1 ? 's' : ''}</p>` : ''}`;
  } else { conf = true; h = `<h1 class="cptitle">EVP</h1><p class="cpsub">Château de Tharoiseau · 11 au 13 décembre 2026</p><div id="cerCour"></div><p><button class="btn sm" data-act="cersave">Garder l'affiche</button></p>`; }
  let cf = ''; if (conf) for (let i = 0; i < 70; i++) cf += `<i class="conf" style="left:${Math.random() * 100}%;background:${[hc, '#e7c36a', '#fff'][i % 3]};animation-duration:${2 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s"></i>`;
  el.style.setProperty('--hc', hc); cerCourOut(); el.className = stage && stage.stage ? 'stage' : '';
  el.innerHTML = `${cf}<div class="cbody">${h}</div><div class="cnav"><span class="mut">${+c.step} / ${+c.n}</span>${adm ? `<button class="btn sm sec" data-act="cerset" data-s="${Math.max(1, c.step - 1)}">◀</button><button class="btn sm" data-act="cerset" data-s="${Math.min(c.n, c.step + 1)}" ${c.step >= c.n ? 'disabled' : ''}>Suivant ▶</button><button class="btn sm sec" data-act="cerset" data-s="0">Terminer</button>` : ''}<button class="btn sm sec" data-act="cerhide">Revenir au jeu</button></div>`;
  if (k.t === 'end') cerPoster().catch(() => {});
  if (stage && stage.run) stage.run(c.step);
  if (k.t === 'photo' && k.pid) {   // la vignette d'abord, puis la photo en grand dès qu'elle arrive (grand écran)
    const step = c.step; call('photo_full', { p_photo: k.pid }).then(r => { const im = $('#cer .cphoto'); if (im && CER.step === step && r && okImg(r.img)) im.src = r.img; }).catch(() => {});
  }
}

// ----- la cérémonie, deuxième version : prix spéciaux, palmarès, course des corporations dans la cour 3D, podium, retournement, montage.
const cerEl = () => (CER.clock() - CER.t0) / 1000;
function cerLoop(step, fn) { if (CER.raf) cancelAnimationFrame(CER.raf); const run = () => { if (CER.step !== step || !$('#cer') || CER.hidden) { CER.raf = 0; return; } try { fn(cerEl()); } catch (e) { /* une image ratée n'arrête pas la cérémonie */ } CER.raf = requestAnimationFrame(run); }; CER.raf = requestAnimationFrame(run); }
function cerImg(k) { return CER.imgs[k] || (CER.imgs[k] = call('cer_img', { p_k: k }, 30000).then(r => okImg(r && r.img) || null).catch(() => { delete CER.imgs[k]; return null; })); }
async function cerStage(step) {   // la vraie cour 3D en plein écran derrière le texte ; faux si la 3D manque (le texte suffit alors)
  S.want3d = true; await mountCour().catch(() => {}); if (CER.step !== step || !$('#cerCour')) return false;
  if (!cour) { const el = $('#cer'); if (el) el.classList.add('no3d'); return false; }
  cour.lookUp(false); if (DISCO.on) stopDisco(); cour.setDisco(false); return true;
}
function cerConf(hc) { const el = $('#cer'); if (!el || el.querySelector('.conf')) return; let cf = ''; for (let i = 0; i < 80; i++) cf += `<i class="conf" style="left:${Math.random() * 100}%;background:${[hc, '#e7c36a', '#fff'][i % 3]};animation-duration:${2 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s"></i>`; el.insertAdjacentHTML('afterbegin', cf); }
async function cerMir(step, k, culprit, cries) {   // l'image géante se lève derrière le château, le village tombe à genoux
  const ok = await cerStage(step), src = await cerImg(k); if (CER.step !== step) return;
  if (!ok || !cour.miracle) { const slot = $('#cerCour'); if (slot && src) slot.outerHTML = `<img class="cphoto" src="${src}" alt="">`; return; }
  CER.mir = true; cour.miracle({ on: true, img: src, culprit: culprit || null, cries, onTap: () => {} });
}
// La course : les totaux montent ensemble ; à chaque palier la corporation arrivée s'arrête et tout le monde retient son souffle (4 s), sauf quand il n'en reste qu'une : elle file jusqu'au bout.
function racePlan(hs, t0 = 6) {
  const lv = [...new Set(hs.map(x => +x.tot))].sort((a, b) => a - b), max = Math.max(1, lv[lv.length - 1] || 1), segs = []; let t = t0, v = 0;
  lv.forEach((L, i) => { const left = hs.filter(x => x.tot > L).length, pause = left >= 2, d = Math.min(10, Math.max(i === lv.length - 1 ? 5 : 3.4, (L - v) / max * 21)); segs.push({ t0: t, t1: t + d, v0: v, v1: L, pause, left, who: hs.filter(x => +x.tot === L) }); t += d + (pause ? 4 : 0); v = L; });
  return { hs, max, segs, T: t, t0 };
}
function raceAt(pl, e) {
  let L = 0, seg = null, ph = 'wait';
  for (const g of pl.segs) { if (e >= g.t1) { L = g.v1; seg = g; ph = g.pause && e < g.t1 + 4 ? 'pause' : 'run'; } else { if (e >= g.t0) { const u = (e - g.t0) / (g.t1 - g.t0); L = g.v0 + (g.v1 - g.v0) * (g.pause || !g.left ? 1 - Math.pow(1 - u, 1.5) : u); ph = 'run'; if (!seg || !(seg.pause && e < seg.t1 + 4)) seg = seg || g; } break; } }
  const done = e >= pl.T, v = [null, null, null, null], stop = [false, false, false, false], rank = [null, null, null, null];
  for (const x of pl.hs) { const fin = L >= x.tot; v[x.h] = fin ? +x.tot : Math.floor(L); stop[x.h] = fin && (x.tot < pl.max || done); rank[x.h] = fin ? x.rank : null; }
  return { v, stop, rank, max: pl.max, done, win: pl.hs.filter(x => x.rank === 1).map(x => x.h), ph: done ? 'done' : ph, seg, left: pl.hs.filter(x => L < x.tot).length };
}
const hName = h => (HOUSES[h] || HOUSES[0]).n + ' Corp.';
const raceChips = hs => `<div class="rchips">${hs.slice().sort((a, b) => a.h - b.h).map(x => `<div class="rchip" data-h="${x.h}" style="--hc:${HOUSES[x.h].c}"><span class="rbar"><i></i></span>${HOUSES[x.h].e}<span class="rn">${esc(HOUSES[x.h].n)}</span><b>0</b><em></em></div>`).join('')}</div>`;
function raceHud(st) { for (const el of document.querySelectorAll('#cer .rchip')) { const h = +el.dataset.h, v = st.v[h]; if (v == null) continue; const b = el.querySelector('b'); if (b.textContent !== String(v)) b.textContent = v;
    const on = st.stop[h] || (st.done && st.win.includes(h)); el.classList.toggle('stop', st.stop[h] && !(st.done && st.win.includes(h))); el.classList.toggle('win', st.done && st.win.includes(h)); el.querySelector('em').textContent = on && st.rank[h] ? ord(st.rank[h]) : ''; el.querySelector('.rbar i').style.height = Math.round(100 * v / st.max) + '%'; } }
function raceWin(st, hs) { const w = st.win, box = $('#rcWin'); if (!box || box.dataset.on) return; box.dataset.on = 1; cerConf(HOUSES[w[0]].c); $('#cer').style.setProperty('--hc', HOUSES[w[0]].c);
  box.innerHTML = `<div class="cfaces">${S.st.players.filter(p => w.includes(p.h)).map(p => `<div class="cface" style="--hc:${HOUSES[p.h].c}">${img(p.id)}<b>${esc(p.p)}</b></div>`).join('')}</div>`; if (navigator.vibrate) navigator.vibrate([80, 60, 80, 60, 300]); }
const medals = L => { const ss = [...new Set(L.map(x => x.s))]; return L.map(x => `${['👑', '🥈', '🥉'][ss.indexOf(x.s)] || ''} ${esc(P(x.id).p)} (${+x.s})`).join(' · '); };
const CARDS = {
  prix(k, fc) { const ids = k.ids || [], many = ids.length > 1, art = k.k === 'peintre' && k.img, who = ids[0];
    if (art) return { stage: true, conf: true, hc: '#3a2440', h: `<div id="cerCour"></div><div class="ctop"><p class="mut">Prix spécial</p><h1>${esc(k.icon)} ${esc(k.title)}</h1><p>${esc(k.sub)}</p></div><div class="cbot"><div class="cfaces">${fc(who)}</div><p class="val2">${esc(k.val || '')}</p><p class="val">+${+k.pts} points</p></div>`, run: step => cerMir(step, k.k, who) };
    return { conf: true, h: `<p class="mut">Prix spécial</p><div class="em">${esc(k.icon)}</div><h1>${esc(k.title)}</h1><p>${esc(k.sub)}</p><div class="cfaces">${ids.map(id => fc(id, !many)).join('')}</div>${k.val ? `<p class="val2">${esc(k.val)}</p>` : ''}<p class="val">+${+k.pts} points${many ? ' chacun' : ''}</p>` }; },
  palmares(k) { const it = k.items || [], D = 5.2, T0 = 2;   // un trophée toutes les 5 secondes, son vainqueur sous le faisceau dans la cour ; puis la liste complète
    const row = x => `<div class="cprow"><span class="cpi">${esc(x.icon)}</span><div class="cpt"><b>${esc(x.title)}</b><i>${esc(x.val)}</i></div><div class="cpf">${(x.ids || []).map(id => `<span style="--hc:${(HOUSES[P(id).h] || VILLAGE).c}">${img(id)}</span>`).join('')}<b>${names(x.ids || [])}</b></div>${+x.pts ? `<span class="cpp">+${+x.pts}</span>` : '<span class="cpp"></span>'}</div>`;
    return { stage: true, hc: '#2a2140', h: `<div id="cerCour"></div><div class="ctop"><p class="mut">Le palmarès express · 5 points par trophée</p><h1 id="paT">Les exploits du week‑end</h1><p class="pdots">${it.map((x, i) => `<i data-i="${i}"></i>`).join('')}</p></div><div class="cbot"><div id="paOne"></div><div class="cpalm" id="paAll" hidden>${it.map(row).join('')}</div></div>`,
      run: async step => { const ok = await cerStage(step); if (CER.step !== step) return; let cur = -2;
        cerLoop(step, e => { const i = e < T0 ? -1 : Math.floor((e - T0) / D), n = i >= it.length ? it.length : i; if (n === cur) return; cur = n;
          document.querySelectorAll('#cer .pdots i').forEach(d => d.classList.toggle('on', +d.dataset.i <= n));
          if (n >= 0 && n < it.length) { const x = it[n], one = $('#paOne'); if (one) { one.innerHTML = `<div class="paone"><h1>${esc(x.icon)} ${esc(x.title)}</h1><div class="cfaces">${(x.ids || []).map(id => `<div class="cface" style="--hc:${(HOUSES[P(id).h] || VILLAGE).c}">${img(id)}<b>${esc(P(id).p)}</b></div>`).join('')}</div><p class="val2">${esc(x.val)}</p>${+x.pts ? `<p class="val">+${+x.pts} points</p>` : ''}</div>`; }
            if (ok && cour && cour.spot) cour.spot({ ids: x.ids || [], kind: x.k, icon: x.icon }); if (navigator.vibrate) navigator.vibrate(40); }
          else if (n >= it.length) { if (ok && cour && cour.spot) cour.spot(null); const one = $('#paOne'), all = $('#paAll'); if (one) one.innerHTML = ''; if (all) all.hidden = false; const T = $('#paT'); if (T) T.textContent = 'Le palmarès complet'; }
        }); } }; },
  cache(k, fc) { return { stage: true, hc: '#203a2a', h: `<div id="cerCour"></div><div class="ctop"><p class="mut">Dernière minute</p><h1>${esc(k.icon)} ${esc(k.title)}</h1><p>${esc(k.sub)}</p></div><div class="cbot"><p class="val2">${esc(k.val || '')}</p><div class="cfaces sm">${(k.ids || []).map(id => fc(id)).join('')}</div><p class="val">+${+k.pts} points chacun</p></div>`,
    run: step => cerMir(step, k.k, null, CACHE_CRIS) }; },
  race(k) { const hs = k.houses || [], pl = racePlan(hs);
    return { stage: true, h: `<div id="cerCour"></div><div class="ctop"><p class="mut">La course des corporations</p><h1 id="rcT">À vos marques…</h1></div><div class="cbot">${raceChips(hs)}<div id="rcWin"></div></div>`,
      run: async step => { const ok = await cerStage(step); if (CER.step !== step) return; if (ok && cour.race) { CER.race = true; cour.race({ on: true, get: () => raceAt(pl, cerEl()) }); }
        let last = ''; cerLoop(step, e => { const st = raceAt(pl, e); raceHud(st); let t;
          if (e < pl.t0) t = e < pl.t0 - 3.2 ? 'À vos marques…' : `Prêts ? ${Math.max(1, Math.ceil(pl.t0 - e))}`;
          else if (st.ph === 'done') { t = st.win.length > 1 ? `${st.win.map(hName).join(' et ')} l'emportent, ex æquo !` : `${hName(st.win[0])} remporte la course !`; raceWin(st, hs); }
          else if (st.ph === 'pause' && st.seg) t = `${ord(st.seg.who[0].rank)} place : ${st.seg.who.map(x => hName(x.h)).join(' et ')}`;
          else t = st.left >= 4 ? 'Qui s\'arrêtera la première ?' : st.left === 3 ? 'Plus que trois en course…' : st.left === 2 ? 'Plus que deux. Jusqu\'au bout !' : 'Jusqu\'où ira‑t‑elle ?';
          if (t !== last) { last = t; const el = $('#rcT'); if (el) { el.textContent = t; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } } }); } }; },
  podium3(k, fc) { const L = k.list || [], by = r => L.find(x => x.rank === r), eq = x => L.filter(y => y.s === x.s).length > 1;
    return { h: `<p class="mut">La vie pro de David est enterrée. Reste à désigner…</p><h1>L'héritier du château</h1><div class="cpod">${[2, 1, 3].map(r => { const x = by(r); return x ? `<div class="cpd r${r}" data-r="${r}" style="--hc:${HOUSES[P(x.id).h].c}">${fc(x.id, r === 1)}<p class="val">${+x.s}</p>${eq(x) ? '<p class="mut">ex æquo</p>' : ''}<div class="cps">${r === 1 ? '👑' : r === 2 ? '🥈' : '🥉'}</div></div>` : ''; }).join('')}</div>`,
      run: step => cerLoop(step, e => { for (const [r, t] of [[3, 1.2], [2, 4.4], [1, 8]]) { const el = $(`#cer .cpd.r${r}`); if (el && e >= t && !el.classList.contains('on')) { el.classList.add('on'); if (navigator.vibrate) navigator.vibrate(r === 1 ? [80, 60, 300] : 60); if (r === 1 && by(1)) cerConf(HOUSES[P(by(1).id).h].c); } } }) }; },
  twist(k, fc) { const A = k.before || [], B = k.after || [], T1 = 4.2, T2 = 14, T3 = 16.5, T4 = 23, max = Math.max(1, ...B.map(x => +x.tot)), win = B.filter(x => x.rank === 1).map(x => x.h), a0 = A.filter(x => x.rank === 1).map(x => x.h), newWin = win.join() !== a0.join();
    const get = e => { const u = Math.max(0, Math.min(1, (e - T3) / (T4 - T3))), q = u * u * (3 - 2 * u), end = e >= T4, v = [null, null, null, null], stop = [false, false, false, false], rank = [null, null, null, null];
      for (const b of B) { const a = A.find(x => x.h === b.h) || b; v[b.h] = Math.round(a.tot + (b.tot - a.tot) * q); stop[b.h] = end && b.rank !== 1; rank[b.h] = end ? b.rank : e < T3 ? a.rank : null; }
      return { v, stop: e < T3 ? A.map ? [0, 1, 2, 3].map(h => { const a = A.find(x => x.h === h); return !!a && a.rank !== 1; }) : stop : stop, rank, max, done: end || e < T3, win: end ? win : a0 }; };
    return { stage: true, hc: '#203a2a', h: `<div id="cerCour"></div><div class="olt"><b>One last thing…</b></div><div class="ctop"><p class="mut">Le retournement</p><h1 id="rcT">${esc(k.icon)} ${esc(k.title)}</h1><p id="twS">${esc(k.sub)}</p></div><div class="cbot"><div id="twA"><p class="val2">${esc(k.val || '')}</p><div class="cfaces sm">${(k.ids || []).map(id => fc(id)).join('')}</div><p class="val">+${+k.pts} points chacun</p></div><div id="twB" hidden>${raceChips(B)}<p class="val2" id="twP"></p><div id="rcWin"></div></div></div>`,
      run: async step => { const ok = await cerStage(step); if (CER.step !== step) return; let ph = 0; cerImg(k.k);
        cerLoop(step, e => {
          if (ph < 1 && e >= T1) { ph = 1; const o = $('#cer .olt'); if (o) o.classList.add('off'); cerMir(step, k.k, null, CACHE_CRIS); }
          if (ph < 2 && e >= T2) { ph = 2; if (CER.mir) { CER.mir = false; if (cour && cour.miracle) cour.miracle({ on: false }); } $('#twA').hidden = true; $('#twB').hidden = false; $('#rcT').textContent = 'Et ça change tout ?'; $('#twS').textContent = 'Les corporations reprennent leur course…';
            if (ok && cour && cour.race) { CER.race = true; cour.race({ on: true, get: () => get(cerEl()) }); } }
          if (ph >= 2) { const st = get(e); st.left = 0; raceHud({ ...st, done: e >= T4, stop: e >= T4 ? st.stop : [false, false, false, false] }); }
          if (ph < 3 && e >= T4) { ph = 3; $('#rcT').textContent = newWin ? `${win.map(hName).join(' et ')} ${win.length > 1 ? 'passent' : 'passe'} en tête !` : 'Le classement est bouleversé !';
            $('#twS').textContent = B.slice().sort((x, y) => x.rank - y.rank).map(x => `${ord(x.rank)} ${HOUSES[x.h].n}`).join(' · '); if (newWin) raceWin({ win }, B); else cerConf('#e7c36a'); }
          if (ph < 4 && e >= T4 + 3.5 && k.podium) { ph = 4; const el = $('#twP'); if (el) { el.innerHTML = 'Et chez les joueurs : ' + medals(k.podium); el.classList.add('pop'); } }
        }); } }; },
  montage(k) { return { stage: true, h: `<div class="cwall" id="cwall"></div><div class="cbot cwt"><h1>Le week‑end en ${+k.n} photos</h1><p><button class="btn sm" data-act="cerwall">Garder le montage</button></p></div>`, run: step => cerWall(step) }; },
};
const CACHE_CRIS = ['Trouvé !', 'Il était là !', 'Sous le lit ?', 'Dans l\'armoire !', 'Bien caché !', 'On a cherché partout !', 'Coucou !', 'Derrière le rideau !'];
// Le montage : toutes les photos de la galerie en mosaïque ; elles tombent une à une, puis l'une d'elles grossit à tour de rôle.
async function cerWall(step) {
  let L = []; try { const r = await call('cer_wall', {}, 60000); L = ((r && r.list) || []).filter(x => okImg(x.t)); } catch (e) { /* pas de réseau : le titre reste */ }
  const box = $('#cwall'); if (CER.step !== step || !box || !L.length) return; CER.wall = L;
  const W = box.clientWidth || innerWidth, H = box.clientHeight || innerHeight, n = L.length; let cols = 1, best = 9;
  for (let c = 2; c <= 16; c++) { const rws = Math.ceil(n / c), d = Math.abs(Math.log((W / c) / (H / rws) / 1.12)); if (d < best) { best = d; cols = c; } }
  const rows = Math.ceil(n / cols), tot = cols * rows, order = Array.from({ length: tot }, (_, i) => i).sort((a, b) => ((a * 7919) % 97) - ((b * 7919) % 97)); CER.grid = { cols, rows };
  box.style.gridTemplateColumns = `repeat(${cols}, 1fr)`; box.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  box.innerHTML = Array.from({ length: tot }, (_, i) => `<i style="background-image:url(${L[i % n].t});animation-delay:${(order.indexOf(i) * 0.05).toFixed(2)}s;transform-origin:${cols > 1 ? Math.round(100 * (i % cols) / (cols - 1)) : 50}% ${rows > 1 ? Math.round(100 * Math.floor(i / cols) / (rows - 1)) : 50}%"></i>`).join('');
  let k = 0, at = tot * 0.05 + 1.2; cerLoop(step, () => { const e = (Date.now() - CER.t0) / 1000; if (e < at) return; at = e + 2; const t = box.children; for (const x of box.querySelectorAll('.zoom')) x.classList.remove('zoom'); const el = t[(k++ * 37 + 11) % t.length]; if (el) el.classList.add('zoom'); });
}
ACT.cerwall = async () => {
  const L = CER.wall, G = CER.grid; if (!L || !G) return toast('Le montage n\'est pas encore chargé');
  try { const W = 2400, tw = W / G.cols, th = tw / 1.12, top = 250, H = Math.round(top + th * G.rows), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H; g.fillStyle = '#0b0716'; g.fillRect(0, 0, W, H);
    const ims = await Promise.all(L.map(x => loadImg(x.t).catch(() => null)));
    for (let i = 0; i < G.cols * G.rows; i++) { const im = ims[i % L.length]; if (!im) continue; const x = (i % G.cols) * tw, y = top + Math.floor(i / G.cols) * th, sc = Math.max(tw / im.width, th / im.height), sw = tw / sc, sh = th / sc; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x + 3, y + 3, tw - 6, th - 6); }
    g.textAlign = 'center'; g.fillStyle = '#e7c36a'; g.font = '800 130px Fraunces, Georgia, serif'; g.fillText('EVP', W / 2, 135); g.fillStyle = '#f3ecdc'; g.font = '600 46px Fraunces, Georgia, serif'; g.fillText('Château de Tharoiseau · 11 au 13 décembre 2026', W / 2, 205);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)), f = new File([blob], 'EVP-montage.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return void await navigator.share({ files: [f] }).catch(() => {});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (e) { toast('Impossible d\'enregistrer le montage sur ce téléphone'); }
};

// L'affiche du week-end, dernière carte de la cérémonie : la vraie cour 3D (pantins, selfies, objets, montures, village), en fête, sous le titre.
// « Garder l'affiche » en fait une image : le ciel de la cour, la cour telle qu'elle est à l'instant, le titre par-dessus.
const cerCourOut = () => { if (CER.raf) cancelAnimationFrame(CER.raf); CER.raf = 0; if (cour && cour.spot) cour.spot(null); if (CER.race) { CER.race = false; if (cour && cour.race) cour.race({ on: false }); } if (CER.mir) { CER.mir = false; mirPaint(); }
  if (courCanvas && courCanvas.closest('#cer')) { courCanvas.remove(); if (cour && CER.disco && !DISCO.on) cour.setDisco(false); CER.disco = false; setTimeout(() => mountCour().catch(() => {}), 0); } };
async function cerPoster() {
  S.want3d = true; await mountCour().catch(() => {});
  const slot = $('#cerCour'); if (!slot) return;
  if (!cour) { slot.outerHTML = `<div class="cfaces">${S.st.players.map(p => `<div class="cface" style="--hc:${(HOUSES[p.h] || VILLAGE).c}">${img(p.id)}<b>${esc(p.p)}</b></div>`).join('')}</div>`; const b = $('#cer [data-act="cersave"]'); if (b) b.remove(); return; }
  if (!DISCO.on) { cour.lookUp(false); cour.setDisco(true); CER.disco = true; }
}
ACT.cersave = async () => {
  const src = $('#cer #cour'); if (!src || !cour || !cour.snap) return;
  try {
    const W = src.width, H = src.height, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H;
    const bg = g.createLinearGradient(0, 0, 0, H); [[0, '#05030f'], [.6, '#1a0b33'], [1, '#0b0716']].forEach(([o, c]) => bg.addColorStop(o, c)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.drawImage(cour.snap(), 0, 0, W, H);   // l'image doit être prise dans le même geste que le rendu
    const top = g.createLinearGradient(0, 0, 0, H * .3); top.addColorStop(0, 'rgba(5,3,15,.85)'); top.addColorStop(1, 'rgba(5,3,15,0)'); g.fillStyle = top; g.fillRect(0, 0, W, H * .3);
    const u = Math.min(W, H * 1.4) / 100; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = u * 2;
    g.fillStyle = '#e7c36a'; g.font = `800 ${u * 13}px Fraunces, Georgia, serif`; g.fillText('EVP', W / 2, u * 14);
    g.fillStyle = '#f3ecdc'; g.font = `600 ${u * 3.6}px Fraunces, Georgia, serif`; g.fillText('Château de Tharoiseau · 11 au 13 décembre 2026', W / 2, u * 19.5);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)), f = new File([blob], 'EVP-affiche.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return void await navigator.share({ files: [f] }).catch(() => {});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (e) { toast('Impossible d\'enregistrer l\'affiche sur ce téléphone'); }
};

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

// ----------------------------------------------------------------- musique du mode disco
// Une boucle synthétisée par le téléphone (120 battements par minute) : aucun fichier, aucun morceau existant.
const MU = { ctx: null, out: null, timer: 0, next: 0, step: 0, t0: 0, on: false, noise: null };
const BASS = [55, 43.65, 65.41, 49], CHORD = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
function musicStart() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  try {
    const c = MU.ctx || (MU.ctx = new AC()); if (c.state === 'suspended') c.resume();
    if (!MU.out) {
      const comp = c.createDynamicsCompressor(); MU.out = c.createGain(); MU.out.connect(comp); comp.connect(c.destination);
      const n = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; MU.noise = n;
    }
    MU.out.gain.cancelScheduledValues(c.currentTime); MU.out.gain.setValueAtTime(0.0001, c.currentTime); MU.out.gain.exponentialRampToValueAtTime(0.85, c.currentTime + 0.4);
    MU.t0 = MU.next = c.currentTime + 0.1; MU.step = 0; MU.on = true;
    clearInterval(MU.timer); MU.timer = setInterval(musicSched, 50); musicSched(); return true;
  } catch (e) { MU.on = false; return false; }
}
function musicStop() {
  clearInterval(MU.timer); MU.timer = 0; if (!MU.on) return; MU.on = false;
  try { const c = MU.ctx; MU.out.gain.cancelScheduledValues(c.currentTime); MU.out.gain.setValueAtTime(MU.out.gain.value, c.currentTime); MU.out.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.25); } catch (e) {}
}
const beat = () => (MU.on && MU.ctx ? Math.max(0, (MU.ctx.currentTime - MU.t0) / 0.5) : performance.now() / 500);
function musicSched() {
  const c = MU.ctx; if (!MU.on || !c) return;
  const env = (g, t, peak, dur) => { g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); };
  const osc = (type, f, t, dur, peak, lp) => {
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); env(g, t, peak, dur);
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(lp, t); fl.frequency.exponentialRampToValueAtTime(lp * 0.35, t + dur); o.connect(fl); fl.connect(g); } else o.connect(g);
    g.connect(MU.out); o.start(t); o.stop(t + dur + 0.03); return o;
  };
  const noise = (t, dur, peak, type, f) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = MU.noise; fl.type = type; fl.frequency.value = f; env(g, t, peak, dur); s.connect(fl); fl.connect(g); g.connect(MU.out); s.start(t); s.stop(t + dur + 0.03); };
  while (MU.next < c.currentTime + 0.2) {
    const t = MU.next, k = MU.step % 16, bar = Math.floor(MU.step / 16) % 4;
    if (k % 4 === 0) { const o = osc('sine', 150, t, 0.32, 1.0); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); }          // grosse caisse sur chaque temps
    if (k === 4 || k === 12) noise(t, 0.16, 0.42, 'bandpass', 1700);                                                             // claquement de mains
    if (k % 2 === 1) noise(t, 0.035, 0.13, 'highpass', 8000); if (k % 4 === 2) noise(t, 0.14, 0.2, 'highpass', 7000);            // charleston, ouvert sur le contretemps
    if (k % 2 === 0) osc('sawtooth', BASS[bar] * (k % 4 === 2 ? 2 : 1), t, 0.2, 0.36, 520);                                       // basse à l'octave
    if (k === 3 || k === 6 || k === 11 || k === 14) for (const f of CHORD[bar]) osc('sawtooth', f, t, 0.18, 0.07, 2400);          // accords à contretemps
    MU.next += 0.125; MU.step++;
  }
}

// ----------------------------------------------------------------- mise à jour forcée
// Quand une correction sort, les téléphones déjà ouverts la prennent tout seuls : le fichier version.json du site dit quelle version doit tourner.
const UP = { target: 0 };
async function checkVersion() {
  try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (+j.v > +V) { UP.target = +j.v; tryUpdate(); } } catch (e) {}
}
// On ne coupe personne au milieu d'un geste : saisie, photo, inscription, fenêtre ouverte, blind test en cours.
function busyNow() {
  const a = document.activeElement;
  return (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || PH.busy || !!PH.full || !!$('.modal') || !!$('.reveal') || GF.open || MS.open
    || (S.tab === 'bt' && BT.st && !!BT.st.game) || (!$('#top') && !$('#cards')) || !!(S.st && S.st.cer) || S.tv || !!$('#sheet') || IN.on || !!$('#rules') || !!$('#coq') || !!$('.pontfx');
}
function doUpdate(manual) {
  if (!UP.target) return;
  store.set('evp_up', JSON.stringify({ to: UP.target, from: V, at: Date.now() }));
  location.replace(location.pathname + '?u=' + UP.target + (manual ? '&m=' + Date.now() : ''));
}
function tryUpdate() {
  if (!UP.target || +V >= UP.target) return;
  let last = null; try { last = JSON.parse(store.get('evp_up') || 'null'); } catch (e) {}
  const tried = last && last.to === UP.target && last.from === V && Date.now() - last.at < 300000;   // déjà tenté depuis cette version il y a moins de 5 minutes : pas de boucle
  if (!tried && !busyNow()) return doUpdate(false);
  if (!$('#upbar')) { const d = document.createElement('div'); d.id = 'upbar'; d.innerHTML = `<button data-act="update">Une correction du jeu est prête · Toucher pour mettre à jour</button>`; document.body.appendChild(d); }
}
setTimeout(checkVersion, 20000); setInterval(() => { if (!document.hidden) checkVersion(); }, 180000); setInterval(tryUpdate, 15000);

// ----------------------------------------------------------------- démarrage
// Un lien personnel ouvert sur un téléphone déjà connecté. Le sien : on le retient, rien à demander. Celui d'un autre : on demande avant de changer de compte.
async function linkSwitch() {
  const code = INV.alt; INV.alt = null; if (!code || !S.st) return;
  let r; try { r = await rpc('invite', { p_code: code }); } catch (e) { return; }   // lien inconnu ou réseau absent : on reste où on est
  if (!r || !r.p || !S.st) return;
  if (r.p === S.st.me.p) { INV.code = code; store.set('evp_code', code); return; }
  modal(`<div class="card"><h3>Ce lien est celui de ${esc(r.p)}</h3><p>Ce téléphone est connecté au nom de <b>${esc(S.st.me.p)}</b>.</p><button class="btn" data-act="linkstay">Rester ${esc(S.st.me.p)}</button><p></p>
    <button class="btn" style="background:transparent;border:1px solid var(--line);color:inherit" data-act="linkgo" data-code="${esc(code)}">Je suis ${esc(r.p)}</button></div>`);
}
async function boot() {
  loadCache();
  if (TVK) {   // écran de télé : directement le grand écran, sans compte ni accueil
    S.tv = true; document.body.classList.add('tv', 'tvk');
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { tvWake = w; }).catch(() => {}); } catch (e) {}
    document.addEventListener('visibilitychange', () => { try { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { tvWake = w; }).catch(() => {}); } catch (e) {} });
    try { await enter('tv'); } catch (e) { app.innerHTML = `<div class="pad"><h1>EVP</h1><div class="card">${esc(e.message)}</div></div>`; setTimeout(() => location.reload(), 30000); }
    return;
  }
  if (new URLSearchParams(location.search).has('tv')) { S.tv = true; document.body.classList.add('tv'); }
  if (S.token && !new URLSearchParams(location.search).has('gratter')) {   // ?gratter : revoir la page d'arrivée, même déjà inscrit
    try { await enter(S.token); linkSwitch(); return; }
    catch (e) { if (S.token) { app.innerHTML = `<div class="pad"><h1>EVP</h1><div class="card">${esc(e.message)}<br><br><button class="btn" data-act="reload">Réessayer</button></div></div>`; return; } }
    if (INV.alt) { store.set('evp_code', INV.alt); location.reload(); }   // la session a expiré : le lien qu'on vient d'ouvrir prend la suite
    return;   // session expirée : l'accueil est déjà affiché, avec le bandeau du lien personnel s'il y en a un
  }
  if (INV.code) {   // lien personnel : un invité déjà inscrit rentre directement
    try { const r = await rpc('invite', { p_code: INV.code }); INV.p = r.p; INV.pris = !!r.pris; INV.role = r.role || 'joueur'; if (r.token) { await enter(r.token); return; } }
    catch (e) { if (/Lien inconnu/.test(e.message)) { INV.code = null; store.set('evp_code', null); } if (S.token) { S.token = null; store.set('evp_token', null); } }
  }
  if (store.get('evp_q')) setTimeout(() => toast('🗝️ Parchemin trouvé ! Connecte-toi pour l\'empocher.'), 1200);
  welcome();
}
boot();
window.__evpBoot = 1;   // le jeu a démarré (voir le garde-fou dans index.html)
