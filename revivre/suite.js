// Revivre l'EVP, la suite : du vendredi 23 h aux adieux du dimanche.
// Chaque chapitre : la tapisserie le brode, la scène paraît avec la légende, Gontran le dit en deux lignes, et parfois le visiteur le fait.
// Comme le reste du souvenir, rien d'un invité n'est écrit ici : prénoms, heures, mots et images viennent du château figé.
// Les textes des invités montrés (rumeurs, mots des cadeaux) sont choisis par leur numéro : les drôles, pas les crus.
const GIFTS_OK = [4642, 4662, 4862, 5215, 5216, 5327, 5329, 5333, 5334, 5339];   // feed : mots des cadeaux gardés pour le souvenir
let BOUL = null;   // le boulier 3D : créé une fois, remonté à chaque passage
const RUM_OK = [5345, 5356, 5364];                                              // feed : rumeurs closes, montrées
const QUIZ_OK = [481, 492, 493, 494, 471];                                       // gossip : questions du boulier, montrées sans nom
const OBJ = { 1: ['Le destrier', 'relance le quiz'], 2: ['Le faucon', 'écrit à tout le château'], 3: ['La couronne', 'gracie un condamné'], 4: ['L\'épée', 'vole une victoire'],
  5: ['La lance', 'triple une mise'], 6: ['Le luth', 'joue pour quelqu\'un'], 7: ['Le bouclier', 'retourne un pilori'], 8: ['La chope', 'exige un verre'] };

// ------------------------------------------------------------------ qui a fait quoi, et quand : tout est lu dans les données
export function castSuite(F, C) {
  const by = (a, k = 'T') => [...a].sort((x, y) => x[k] - y[k]), near = (T, ms) => x => Math.abs(x.T - T) <= ms;
  const feed = by(F.feed), anns = feed.filter(f => f.k === 'ann'), duels = by(F.duels), pil = by(F.pilori), led = by(F.ledger), snap = F.cfg.ceremony_snap || { steps: [] };
  const step = t => snap.steps.find(s => s.t === t) || {}, palm = k => ((step('palmares').items) || []).find(x => x.k === k) || { ids: [] };
  const S = { snap, palmK: palm };
  // 5. les défis
  S.d0 = duels.slice(0, 3); S.defiBy = S.d0[0] && S.d0[0].by; S.nDuels = duels.length; S.nDone = duels.filter(d => d.st === 'done').length;
  // 6. le pot de cornichons : la photo refusée, les complices, l'œil qui a refusé
  S.corn = pil.filter(x => /cornichon/i.test(x.why || '')); const c0 = S.corn[0] || { T: C.t[5] + 12 * 60e3 };
  S.jarBy = (S.corn.slice().sort((a, b) => (b.fine || 0) - (a.fine || 0))[0] || {}).p;
  S.jarPh = by(F.photos.filter(p => p.st === 'refused' && p.by === S.jarBy && p.T < c0.T && p.T > c0.T - 40 * 60e3));
  S.jarBig = S.jarPh.slice().sort((a, b) => (b.m || []).length - (a.m || []).length)[0] || { m: [], T: c0.T - 19 * 60e3 };
  S.jarNo = (led.find(l => l.k === 'admin' && l.d > 0 && near(c0.T, 120e3)(l) && !S.corn.some(x => x.p === l.p)) || {}).p;
  S.cornT = c0.T;
  // 7. les parchemins : le premier trouvé de chaque objet
  S.qr = {}; for (const e of by(F.eggs)) { const m = /^qr(\d)$/.exec(e.e); if (m && e.own && !S.qr[m[1]]) S.qr[m[1]] = { n: +m[1], p: e.p, T: e.T }; }
  S.qr1 = Object.values(S.qr).sort((a, b) => a.T - b.T)[0];
  // 8. la nuit : les défis éclair et leur pilori, le luth, la partie de 2 h, le premier debout
  S.ePil = pil.find(x => /défis réglés/i.test(x.why || ''));
  S.eclair = S.ePil ? pil.filter(x => x.why === S.ePil.why && Math.abs(x.T - S.ePil.T) < 60e3).map(x => x.p) : [];
  S.eclairD = S.ePil ? duels.filter(d => d.st === 'done' && d.T < S.ePil.T && d.T > S.ePil.T - 40 * 60e3 && (d.m || []).length === 2 && d.m.every(k => S.eclair.includes(k.p))) : [];
  S.ePen = S.ePil ? led.filter(l => l.k === 'admin' && l.d < 0 && near(S.ePil.T, 120e3)(l) && S.eclair.includes(l.p)).reduce((a, l) => Math.min(a, l.d), 0) : 0;
  const lu = F.perks.find(x => x.n === 6); S.luth = lu ? { by: lu.p, to: lu.to, T: lu.T, d: (led.find(l => l.k === 'luth' && l.p === lu.p) || {}).d || 5 } : null; S.luthBy = lu && lu.p;
  const rv = by((F.ev.reveil || []).map(r => ({ ...r, T: Date.parse(r.at) })));
  S.coq = rv[0] ? anns.find(a => a.a === rv[0].player_id && near(rv[0].T, 120e3)(a)) || { a: rv[0].player_id, T: rv[0].T } : null;
  S.sonar = S.ePil && S.coq ? anns.find(a => a.T > S.ePil.T + 10 * 60e3 && a.T < S.coq.T - 60e3) : null;
  // 9. le faucon, et les mots des cadeaux
  const fa = F.perks.find(x => x.n === 2) || {}; S.falconBy = fa.p; S.falconT = fa.T; S.falconTxt = fa.t || '';
  S.gifts = feed.filter(f => f.k === 'gift' && GIFTS_OK.includes(f.id));
  S.giftAfter = S.gifts.find(g => fa.T && g.T > fa.T && g.T < fa.T + 30 * 60e3);
  // 10. le miracle : la faussaire, ses accusateurs, son pilori
  const acc = by(F.denounce.filter(d => d.mir)); S.mirBy = acc[0] && acc[0].to; S.mirAcc = acc.map(d => d.by);
  S.mirPil = pil.find(x => x.p === S.mirBy && acc.length && x.T > acc[acc.length - 1].T) || null;
  S.peintre = (step('palmares').t ? snap.steps : []).find(s => s.k === 'peintre') || snap.steps.find(s => s.k === 'peintre') || {};
  // 11. l'après-midi : la percée, le footing, le goûter, les mots doux
  S.perc = palm('percee'); S.percee = S.perc.ids[0];
  const pm = S.mirPil ? anns.filter(a => a.T > S.mirPil.T && a.T < S.mirPil.T + 4 * 3600e3) : []; S.foot = pm[0] || null; S.gouter = pm[1] || null; S.footBy = S.foot && S.foot.a;
  S.love = S.gifts.filter(g => S.mirPil && g.T > S.mirPil.T && g.T < S.mirPil.T + 2 * 3600e3 && S.gifts.some(h => h !== g && h.a === g.b && h.b === g.a));
  // 12. l'énigme
  S.enig = by(F.enigme); S.enigOk = S.enig.find(x => x.ok) || null; S.enigBefore = S.enigOk ? S.enig.filter(x => x.T <= S.enigOk.T) : [];
  // 13. les rumeurs : celle qu'on devine, les autres
  S.rum = feed.filter(f => f.k === 'rum' && RUM_OK.includes(f.id)); S.rumMain = S.rum.find(f => f.a) || S.rum[0] || null; S.rumWho = S.rumMain && S.rumMain.a;
  S.rumNext = S.rum.find(f => f.a && f !== S.rumMain) || null; S.rumOpen = S.rum.find(f => !f.a) || null;
  S.quizN = F.quiz.length; S.quizOk = F.quiz.filter(q => q.ok).length; S.cerveau = palm('cerveau');
  S.quizFun = (F.ev.gossip || []).filter(g => QUIZ_OK.includes(g.id)).map(g => g.t);
  // 14. l'épée, et les objets du samedi soir
  const ep = F.perks.find(x => x.n === 4) || {}; S.epeeBy = ep.p; S.epeeTo = ep.to; S.epeeT = ep.T; S.epeeD = (led.find(l => l.k === 'epee' && l.d > 0) || {}).d || 0;
  S.epeePil = pil.find(x => x.p === ep.p && x.T > ep.T && x.T < ep.T + 3600e3) || null;
  S.epeeAcc = F.denounce.find(d => d.to === ep.p && d.T > ep.T && S.epeePil && d.T < S.epeePil.T) || null;
  S.lance = duels.find(d => (d.mult || 1) > 1) || null;
  // 15. le rapt
  S.raptA = anns.filter(a => /⁢/.test(a.t || '')); const nick = S.raptA[0] ? ((/^⁢?\s*(.+?) est introuvable/.exec(S.raptA[0].t) || [])[1] || '').trim() : '';
  S.raptNick = nick; S.raptWho = nick ? (F.joueurs.find(p => p.p === nick) || F.joueurs.find(p => p.p.startsWith(nick)) || {}).id : null;
  S.rapt2 = F.cfg.rapt || null; S.rapt2T = S.rapt2 ? Date.parse(S.rapt2.from) : null; S.raptEnd = S.rapt2 ? Date.parse(S.rapt2.until) : (S.raptA[0] ? S.raptA[0].T + 25 * 60e3 : null);
  S.cache = step('cache');
  // 16. la soirée : la piste, le mauvais joueur, l'oiseau de nuit
  S.dj = palm('dj').ids[0]; S.rageux = palm('rageux'); S.dance2 = palm('songeur').ids[0] || S.rageux.ids[0];
  S.rPil = S.raptEnd ? pil.find(x => x.T > S.raptEnd && x.T < S.raptEnd + 3 * 3600e3 && (x.fine || 0) >= 10) || null : null;
  const hb = led.find(l => l.k === 'hibou'); S.hibou = hb ? { p: hb.p, T: hb.T, d: hb.d } : null;
  // 17. le dernier matin : le fantôme
  S.reveil2 = rv[1] ? { p: rv[1].player_id, T: rv[1].T } : null;
  const gh = by(F.eggs.filter(e => e.e === 'fantome' && e.own)); S.ghost = gh.map(e => e.p); S.ghostT = gh.map(e => e.T);
  S.ghostAnn = gh[0] ? anns.filter(a => a.T < gh[0].T).pop() : null;
  S.nSecrets = new Set(F.eggs.filter(e => !/^qr/.test(e.e)).map(e => e.e)).size;
  // 18. la cérémonie
  S.prix = snap.steps.filter(s => s.t === 'prix'); S.palm = (step('palmares').items || []); S.race = step('race').houses || []; S.podium = (step('podium3').list || []).slice().sort((a, b) => a.rank - b.rank);
  S.cerT = Date.parse(snap.at || 0) || null; S.cerPaid = led.filter(l => l.k === 'prix').map(l => l.T); S.cerEnd = S.cerPaid.length ? Math.max(...S.cerPaid) : (S.cerT || 0) + 6 * 60e3;
  const cnt = new Map(); S.palm.forEach(x => (x.ids || []).forEach(id => cnt.set(id, (cnt.get(id) || 0) + 1))); S.palmTop = [...cnt].sort((a, b) => b[1] - a[1])[0] || null;
  // 19. l'épilogue : tout le monde, et les chiffres
  S.tous = F.joueurs.filter(p => p.inMs).sort((a, b) => a.inMs - b.inMs).map(p => p.id);
  S.stats = { photos: F.photos.filter(p => p.st === 'valid').length, duels: S.nDuels, quiz: S.quizN, tomates: F.pilori.reduce((a, x) => a + (x.tom || 0), 0), piloris: F.pilori.length, secrets: S.nSecrets, village: F.plebe.length, joueurs: S.tous.length };
  // les bornes des chapitres 5 à 19 : toujours croissantes, au moins une minute chacun
  const m = 60e3, t = [
    S.d0[0] ? S.d0[0].T - 30e3 : C.t[5],
    S.cornT - m,
    S.qr1 ? S.qr1.T - m : S.cornT + 9 * m,
    S.ePil ? S.ePil.T - 26 * m : null,
    S.falconT ? S.falconT - 2 * m : null,
    S.falconT ? S.falconT + 20 * m : null,
    S.mirPil ? S.mirPil.T + 30e3 : null,
    S.enigOk ? S.enigOk.T - 6 * m : null,
    S.rumMain ? S.rumMain.T - 2.5 * m : null,
    S.epeeT ? S.epeeT - 2 * m : null,
    S.raptA[0] ? S.raptA[0].T - m : null,
    S.raptEnd ? S.raptEnd + m : null,
    S.reveil2 ? S.reveil2.T - 5 * m : null,
    S.cerT ? S.cerT - m : null,
    S.cerEnd + 2 * m,
    S.cerEnd + 12 * m];
  for (let i = 0; i < t.length; i++) { const prev = i ? t[i - 1] : C.t[4] + m; if (t[i] == null || t[i] < prev + m) t[i] = prev + m; }
  C.t = [...C.t.slice(0, 5), ...t];
  return S;
}

// ------------------------------------------------------------------ les chapitres
export function chapitres(K) {
  const { D, CLK, $, esc, hm, et, N, membres } = K;
  const S = () => K.F.cast.S, F = () => K.F, C = () => K.C, nm = id => N(id), ids = l => l.map(nm);
  const face = (id, cls = '') => `<img class="fc ${cls}" src="${K.face(id)}" alt="">`;
  const faces = (l, cls = '') => l.filter(Boolean).map(id => face(id, cls)).join('');
  const cap1 = s => String(s || '').replace(/^\s+/, '').replace(/^./, c => c.toUpperCase());
  const onlyT = l => l.filter(Boolean);
  // la planche des huit parchemins : chaque objet trouvé s'y allume, avec son découvreur et l'heure
  const LOOT = {}; const loot = n => LOOT[n] || (LOOT[n] = (K.mod3d && K.mod3d.lootImage ? K.mod3d.lootImage(n, 220, true) : '') || '');
  function planche(upto, o = {}) {
    const q = S().qr, slot = (n, force) => { const f = q[n], on = f && (force || f.T <= upto); return `<div class="pq${on ? ' on' : ''}" data-n="${n}"><div class="pqi">${on ? `<img src="${loot(n)}" alt="">` : '<i>?</i>'}</div><b>${esc(OBJ[n][0])}</b>${on ? `<span>${face(f.p)}${nm(f.p)} · ${hm(f.T)}</span>` : `<span class="pqs">${esc(OBJ[n][1])}</span>`}</div>`; };
    const el = K.cardAdd(`<div class="planche${o.cls ? ' ' + o.cls : ''}"><h3>Les huit parchemins <small></small></h3><div class="pqg">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => slot(n)).join('')}</div></div>`);
    const count = () => { el.querySelector('h3 small').textContent = '· ' + el.querySelectorAll('.pq.on').length + ' sur 8'; }; count();
    el.light = (n, T) => { const f = q[n], s = el.querySelector(`.pq[data-n="${n}"]`); if (!f || !s || s.classList.contains('on')) return; if (T) K.sfx('etoiles'); s.outerHTML = slot(n, true).replace('class="pq on"', 'class="pq on pop"'); count(); };
    el.follow = () => { const sub = tt => { for (const n of Object.keys(q)) if (q[n].T <= tt) el.light(n, tt); }; CLK.subs.add(sub); };
    return el;
  }
  // une carte de défi : le sujet, les têtes, ce qu'il est devenu
  const ST = { done: 'joué', refused: 'refusé', annule: 'jamais joué', playing: 'en cours' };
  const defiCard = (d, o = {}) => `<div class="defi${o.cls ? ' ' + o.cls : ''}" style="--r:${o.r || 0}deg"><small>Défi · ${hm(d.T)}</small><h4>${esc(cap1(d.topic))}</h4><div class="dfc">${faces((d.m || []).map(k => k.p))}</div>${o.st === false ? '' : `<em class="st ${d.st}">${ST[d.st] || d.st}</em>`}</div>`;

  return [
    // ---------------------------------------------------------------- 5. les défis
    { label: 'Les défis', n: 3, draw: 'defis', w: 400, cap: () => ['ICI LES DÉFIS COMMENCENT', 'ET VISENT TOUS ' + K.C.host.p.toUpperCase()],
      async run(i) {
        const s = S(), host = C().host; K.at(C().t[i]); let box = null;
        await K.brode(i, () => { box = K.cardAdd(`<div class="defis">${s.d0.map((d, k) => defiCard(d, { r: [-4, 3, -2][k], st: false, cls: 'k' + k })).join('')}</div>`); });
        await K.say(`<b>${hm(s.d0[0].T)}</b> : premier défi du week-end. Chacun mise 10 points, le vainqueur rafle la cagnotte. Les trois premiers visent… ${nm(host.id)}.`, { to: s.d0[2].T + 40e3 });
        const tgt = () => box && [...box.querySelectorAll('.k0 .fc')].find(im => im.src === K.face(host.id));
        let hit = false; box.addEventListener('click', e => { if (e.target === tgt()) { hit = true; e.target.classList.add('bouh'); K.sfx('toc'); } });
        if (!tgt()) D.k++; else await K.geste({ text: `<b>À vous :</b> faites sursauter ${nm(host.id)}, touchez sa tête.`, where: () => { const im = tgt(); if (!im) return null; const r = im.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, done: () => hit, act: () => { const im = tgt(); if (im) im.click(); } });
        box.querySelectorAll('.defi').forEach((el, k) => { el.insertAdjacentHTML('beforeend', `<em class="st ${s.d0[k].st}">${ST[s.d0[k].st] || s.d0[k].st}</em>`); });
        await K.say(`Pour de vrai, ce défi-là est refusé dans la minute, et les deux autres ne seront jamais joués. Sur le week-end, <b>${s.nDuels} défis</b>, ${s.nDone} joués jusqu'au bout.`, { to: C().t[i + 1] - 20e3, min: 6000 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 6. le pot de cornichons
    { label: 'Les cornichons', n: 3, draw: 'cornichons', cap: () => ['ICI UN POT DE CORNICHONS', 'PASSE POUR UNE PHOTO DE GROUPE'],
      async run(i) {
        const s = S(), big = s.jarBig, tags = (big.m || []).map(k => k.p); K.at(C().t[i]); let card = null, choice = null;
        await K.brode(i, () => {
          card = K.cardAdd(`<div class="jarph"><figure><svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="jg" cx=".4" cy=".35"><stop offset="0" stop-color="#d9e8b0"/><stop offset="1" stop-color="#7f9a45"/></radialGradient></defs>
            <rect width="200" height="200" fill="#2b2418"/><rect y="150" width="200" height="50" fill="#5b3c27"/><path d="M62 52h76v18c10 8 14 24 14 50v52c0 8-6 12-14 12H62c-8 0-14-4-14-12v-52c0-26 4-42 14-50z" fill="url(#jg)" stroke="#3f5233" stroke-width="3"/>
            <rect x="58" y="36" width="84" height="20" rx="4" fill="#d8b257" stroke="#8a6a20" stroke-width="2"/>${[0, 1, 2, 3, 4].map(k => `<ellipse cx="${72 + k * 14}" cy="${120 + (k % 2) * 18}" rx="7" ry="26" transform="rotate(${(k - 2) * 7} ${72 + k * 14} ${120 + (k % 2) * 18})" fill="#55702a" stroke="#3f5233"/>`).join('')}
            <path d="M70 80q8-10 16 0" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></svg>
            <div class="tags">${tags.map((id, k) => `<span style="--a:${(k / tags.length * 360).toFixed(0)}deg">${face(id)}</span>`).join('')}</div></figure>
            <figcaption>Photo de groupe · <b>${tags.length} têtes</b> · par ${nm(s.jarBy)}</figcaption><div class="jarb"><button type="button" data-v="ok">Valider</button><button type="button" data-v="no">Refuser</button></div><div class="stamp">Refusée</div></div>`);
          card.querySelectorAll('.jarb button').forEach(b => b.addEventListener('click', () => { if (choice) return; choice = b.dataset.v; card.classList.add('voted', 'v' + choice); setTimeout(() => { card.classList.add('refused'); K.sfx('tampon'); }, choice === 'no' ? 200 : 1100); }));
        });
        await K.say(`À <b>${hm(big.T)}</b>, ${nm(s.jarBy)} envoie une photo de groupe : ${tags.length} têtes taguées. Sur la photo, un pot de cornichons.`, { to: s.cornT - 30e3 });
        await K.geste({ text: `Vous êtes ${nm(s.jarNo)}, il manque votre accord. <b>Validez-vous cette photo ?</b>`, where: () => K.mid(K.rectEl(card.querySelector('[data-v="no"]'))), done: () => !!choice, act: () => card.querySelector('[data-v="no"]').click() });
        await K.wait(1300); await K.cardOff();
        const pils = s.corn.map(x => x.p); K.cour.spot({ ids: pils, kind: 'pilori', icon: '🥒' }); K.sfx('huee');
        await K.say(`${choice === 'ok' ? `${nm(s.jarNo)} a refusé, contrairement à vous. ` : ''}<b>${hm(s.cornT)}</b>, verdict : ${nm(s.jarBy)} au pilori, −${s.corn.find(x => x.p === s.jarBy).fine}, avec ${et(ids(pils.filter(p => p !== s.jarBy)))}. ${nm(s.jarNo)} : +5 pour son œil.`, { to: C().t[i + 1] - 20e3, min: 7000 });
        K.cour.spot(null);
      } },

    // ---------------------------------------------------------------- 7. les parchemins
    { label: 'Les parchemins', n: 3, draw: 'parchemins', cap: () => [`ICI ${K.F.by.get(S().qr1.p).p.toUpperCase()} TROUVE`, 'LE PREMIER PARCHEMIN'],
      async run(i) {
        const s = S(), q = s.qr1; K.at(C().t[i]); let pl = null, opened = false;
        await K.brode(i, () => { pl = planche(0, { cls: 'sealed' }); const sl = pl.querySelector(`.pq[data-n="${q.n}"]`); sl.classList.add('seal'); sl.addEventListener('click', () => { if (opened) return; opened = true; K.sfx('sceau'); K.at(q.T + 20e3); pl.light(q.n); K.sfx('etoiles'); }); });
        await K.geste({ text: `Huit parchemins cachés dans le château, huit objets magiques. <b>Brisez le sceau du n° ${q.n}.</b>`, where: () => K.mid(K.rectEl(pl.querySelector(`.pq[data-n="${q.n}"]`))), done: () => opened, act: () => pl.querySelector(`.pq[data-n="${q.n}"]`).click() });
        await K.say(`<b>${hm(q.T)}</b> : ${nm(q.p)} trouve le premier parchemin, ${OBJ[q.n][0].toLowerCase()}. Son pouvoir : il ${OBJ[q.n][1]}.`, { to: q.T + 3 * 60e3 });
        await K.say('Les sept autres tomberont un à un, jusqu\'au samedi soir. Chacun son pouvoir : l\'épée vole une victoire, la couronne gracie un condamné…', { to: C().t[i + 1] - 20e3 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 8. la nuit
    { label: 'La nuit', n: 3, draw: 'nuit', cap: () => ['ICI LA NUIT', 'NE DORT PAS'],
      async run(i) {
        const s = S(), dd = s.eclairD, [a, b] = s.eclair; K.at(C().t[i]); let col = null;
        await K.brode(i, () => { col = K.cardAdd('<div class="eclair"><h3>Défis réglés <small></small></h3><div class="ecl"></div></div>'); });
        const box = col.querySelector('.ecl'), small = col.querySelector('h3 small'); let shown = 0;
        CLK.subs.add(t => { while (shown < dd.length && dd[shown].T <= t) { const d = dd[shown++], w = d.ws && d.ws[0] || d.w; box.insertAdjacentHTML('beforeend', `<div class="el"><b>${hm(d.T).replace(' h ', ':')}</b><span>${esc(cap1(String(d.topic || '').replace(/\s*:.*$/, '')))}</span>${face(w)}</div>`); small.textContent = '· ' + shown; } });
        const mins = dd.length ? Math.max(1, Math.round((dd[dd.length - 1].T - dd[0].T) / 60e3)) : 0, pc = K.pace(dd.map(d => d.T), CLK.t, s.ePil.T + 40e3, 380, { dwell: 30e3 });
        await K.say(`Minuit passé : ${nm(a)} et ${nm(b)} règlent <b>${dd.length} défis en ${mins} minutes</b>. À ${hm(s.ePil.T)}, le château n'y croit plus : pilori, et ${(s.ePil.fine || 0) - s.ePen} points de moins chacun.`, { to: s.ePil.T + 40e3, map: pc.map, flowMs: Math.max(pc.ms, 6500) });
        await K.cardOff();
        if (s.luth) {
          const pl = planche(s.luth.T - 3 * 60e3); pl.follow();
          await K.say(`<b>${hm(s.qr[7] ? s.qr[7].T : s.luth.T)}</b> : ${nm(s.qr[7] ? s.qr[7].p : s.luth.by)} trouve deux parchemins d'un coup et offre le luth à ${nm(s.luth.by)}, qui en joue pour ${nm(s.luth.to)} : +${s.luth.d} chacun.`, { to: s.luth.T + 60e3 });
          await K.cardOff();
        } else D.k++;
        // la partie de 2 h, puis le château s'endort jusqu'au premier debout ; le téléphone reçoit sa missive
        const coq = s.coq, sonar = s.sonar, phP = coq ? K.phoneAt(coq.T + 30e3, { vu: true }) : null; let up = false;
        await K.say(`${sonar ? `<b>${hm(sonar.T)}</b>, une dernière partie à trois contre trois. ` : ''}Puis le château s'endort, jusqu'au premier debout : <b>${hm(coq.T)}</b>, ${nm(coq.a)}, cocorico !`, { to: coq.T + 20e3, flowMs: 6000, min: 7500,
          during: async () => { const ph = await phP; await K.until(() => CLK.t >= coq.T - 1000 || !CLK.dur, 9000); if (!ph) return; await ph.refresh(); K.phoneUp(true); up = true; K.sfx('coq'); try { ph.game().annShow(); } catch (e) { /* rien */ } await K.sleep(1600); ph.tap('#rules .env'); } });
        if (up) await K.hold(4200);   // le temps de lire la missive du coq ; un toucher abrège
        K.phoneUp(false); await K.wait(400); K.phoneClean();
      } },

    // ---------------------------------------------------------------- 9. le faucon
    { label: 'Le faucon', n: 2, draw: 'faucon', cap: () => [`ICI LE FAUCON DE ${K.F.by.get(S().falconBy).p.toUpperCase()}`, 'PORTE SA QUESTION'],
      async run(i) {
        const s = S(); K.at(C().t[i]); await K.brode(i);
        const host = document.createElement('div'); host.className = 'falchost'; document.body.appendChild(host); let pli = null;
        const fly = async () => { try { const m = await import('../faucon.js?v=13'); const f = m.flyFalcon(host); K.sfx('faucon'); await K.sleep(m.DROP * 1000); pli = K.cardAdd(`<div class="pli"><div class="pls">🦅</div><small>Le faucon de ${nm(s.falconBy)} · à tout le château</small><p>« ${esc(s.falconTxt)} »</p></div>`); await f.done; } catch (e) { pli = pli || K.cardAdd(`<div class="pli"><small>Le faucon de ${nm(s.falconBy)}</small><p>« ${esc(s.falconTxt)} »</p></div>`); } host.remove(); };
        await K.say(`Samedi, <b>${hm(s.falconT)}</b> : ${nm(s.falconBy)} lâche le faucon. Une question urgente, pour tout le château.`, { to: s.falconT + 60e3, min: 9500, during: () => { fly(); } });
        const g = s.giftAfter, L = s.gifts.filter(x => x.T <= C().t[i + 1]).slice(-5);
        await K.cardOff();
        K.cardAdd(`<div class="gifts"><h3>Les largesses <small>· 3 points, et un mot</small></h3>${L.map(x => `<div class="gf${x === g ? ' hi' : ''}">${face(x.a)}<span class="ar">→</span>${face(x.b)}<p><b>${nm(x.a)}</b> à <b>${nm(x.b)}</b> : « ${esc(x.t || '')} »</p></div>`).join('')}</div>`);
        await K.say(g ? `Chacun peut offrir 3 points, avec un mot. Quinze minutes après le faucon, ${nm(g.a)} en offre à ${nm(g.b)}. Motif : « ${esc(g.t)} ».` : 'Chacun peut offrir 3 points, avec un mot.', { to: C().t[i + 1] - 30e3 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 10. le miracle
    { label: 'Le miracle', n: 3, draw: 'miracle', cap: () => ['ICI LE SOLEIL SE LÈVE', 'SUR THAROISEAU EN DÉCEMBRE'],
      async run(i) {
        const s = S(), cul = s.mirBy; K.at(C().t[i]); const img = await K.prixImg('peintre'); let w = null, dn = false;
        await K.brode(i, () => { if (img) { K.cour.miracle({ on: true, img, culprit: cul, onTap: () => {} }); setTimeout(() => K.sfx('foule', 0.8), 2200); } });
        await K.say('Certains ont un peu abusé de l\'IA : une photo de groupe, cinq invités en maillot, au grand soleil. En décembre. Le village crie au miracle.', { to: C().t[i] + 12 * 60e3, min: 8000 });
        w = K.cardAdd(`<div class="wanted"><small>Avis de recherche</small><h2>Wanted</h2><div class="wp">${img ? `<img src="${img}" alt="">` : ''}</div><p>Qui a peint ça ?</p><button type="button">Dénoncer ${nm(cul)}</button><div class="stamp">Au tribunal</div></div>`);
        w.querySelector('button').addEventListener('click', () => { dn = true; w.classList.add('done'); K.sfx('tampon'); });
        await K.geste({ text: `<b>À vous :</b> le tribunal populaire est ouvert. Dénoncez la faussaire.`, where: () => K.mid(K.rectEl(w.querySelector('button'))), done: () => dn, act: () => w.querySelector('button').click() });
        await K.wait(900); await K.cardOff();
        const end = s.mirPil ? s.mirPil.T + 40e3 : C().t[i + 1] - 20e3;
        let hu = false; CLK.subs.add(t => { if (s.mirPil && t >= s.mirPil.T) { K.cour.miracle({ on: false }); if (!hu) { hu = true; K.sfx('huee'); } } });
        await K.say(`Vous n'êtes pas les premiers : ${et(ids(s.mirAcc))} avaient déjà dénoncé ${nm(cul)}. À <b>${s.mirPil ? hm(s.mirPil.T) : ''}</b>, le château tranche : faux en peinture, pilori.`, { to: end, flowMs: 6500, min: 7500 });
        K.cour.miracle({ on: false });
      } },

    // ---------------------------------------------------------------- 11. l'après-midi
    { label: 'L\'après-midi', n: 3, draw: 'apresmidi', cap: () => ['ICI ON COURT, ON GOÛTE', 'ET L\'ON S\'AIME'],
      async run(i) {
        const s = S(), p = s.percee; K.at(C().t[i]); await K.brode(i);
        const m = /de la (\d+)\D+ à la (\d+)\D+ place en ([^,]+)/.exec(s.perc.val || ''), tp = (/vers ([\d h]+)/.exec(s.perc.val || '') || [])[1];
        K.cardAdd(`<div class="percee">${face(p, 'big')}<div><small>La percée du week-end</small><h3>${nm(p)}</h3>${m ? `<p class="rk"><span>${m[1]}<sup>e</sup></span><i>→</i><b>${m[2]}<sup>e</sup></b></p><p>en ${esc(m[3])}</p>` : `<p>${esc(s.perc.val || '')}</p>`}</div></div>`);
        await K.say(m ? `Samedi${tp ? `, vers ${esc(tp.trim())}` : ''} : ${nm(p)} passe de la ${m[1]}<sup>e</sup> à la ${m[2]}<sup>e</sup> place en ${esc(m[3])}. La plus belle percée du week-end.` : `${nm(p)} : ${esc(s.perc.val || '')}.`, { to: C().t[i] + 40 * 60e3 });
        await K.cardOff();
        // les mots doux d'abord (16 h), puis le footing et le goûter qui closent l'après-midi
        const [l1, l2] = s.love;
        if (l1) { K.cardAdd(`<div class="gifts love"><h3>Les mots doux <small>· 3 points chacun</small></h3>${s.love.map(x => `<div class="gf">${face(x.a)}<span class="ar">♥</span>${face(x.b)}<p><b>${nm(x.a)}</b> : « ${esc(x.t || '')} »</p></div>`).join('')}</div>`);
          await K.say(l2 ? `Et l'amour, en points : ${nm(l1.a)} offre 3 points à ${nm(l1.b)}, « ${esc(l1.t)} ». Deux minutes plus tard, la réponse : « ${esc(l2.t)} »` : `${nm(l1.a)} offre 3 points à ${nm(l1.b)} : « ${esc(l1.t)} ».`, { to: (l2 || l1).T + 60e3 });
          await K.cardOff(); } else D.k++;
        const fl = t => esc(String(t || '').replace(/^[^\wÀ-ÿ]+/, '').split('\n')[0]).replace(/\s*🇬🇧.*$/, ''), fh = s.foot ? (/(\d{1,2}) ?h\b/.exec(s.foot.t || '') || [])[1] : null;
        K.cardAdd(`<div class="anns">${[s.foot, s.gouter].filter(Boolean).map(a => `<div class="an"><small>${hm(a.T)} · le crieur</small><p>${fl(a.t)}</p></div>`).join('')}</div>`);
        await K.say(`${fh ? `${fh} h : footing pour les courageux. ` : ''}${s.gouter ? `${hm(s.gouter.T)} : le goûter sonne, les ventres grondent plus fort que le pont-levis.` : ''}`, { to: C().t[i + 1] - 20e3, min: 7500 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 12. l'énigme
    { label: 'L\'énigme', n: 3, draw: 'enigme', cap: () => ['ICI UNE GUIRLANDE', 'FAIT LE TOUR DE LA TOUR'],
      async run(i) {
        const s = S(), ok = s.enigOk; K.at(C().t[i]); let el = null, val = null;
        await K.brode(i, () => {
          el = K.cardAdd(`<div class="enig"><svg viewBox="0 0 320 170" aria-hidden="true"><circle cx="120" cy="92" r="62" fill="#d8c49a" stroke="#5b3c27" stroke-width="3"/><path d="M120 92h62" stroke="#5b3c27" stroke-dasharray="4 3"/><text x="140" y="86" fill="#5b3c27" font-size="14" font-family="Fondamento,serif">5 m</text>
            <path d="M64 63A62 62 0 1 0 176 63L262 92Z" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 4"/><circle cx="262" cy="92" r="6" fill="#c0392b"/><path d="M182 104h80" stroke="#3c4b6d" stroke-width="2"/><path d="M182 98v12M262 98v12" stroke="#3c4b6d" stroke-width="2"/><text x="222" y="126" fill="#3c4b6d" font-size="16" text-anchor="middle" font-family="Fondamento,serif">?</text></svg>
            <p>Une tour ronde de <b>5 m</b> de rayon. Une guirlande en fait le tour au ras des pierres ; on la rallonge de <b>1 m</b> et on la tire en un seul point, tendue. <b>À quelle distance du mur, la main ?</b></p>
            <div class="sl"><input type="range" min="0" max="300" step="1" value="0" aria-label="Distance en centimètres"><output>0 cm</output></div><button type="button">Rendre ma copie</button><ol class="cop"></ol></div>`);
          const r = el.querySelector('input'), o = el.querySelector('output'); r.addEventListener('input', () => { o.textContent = r.value + ' cm'; });
          el.querySelector('button').addEventListener('click', () => { if (val != null) return; val = +r.value; el.classList.add('rendu'); K.sfx('page'); });
        });
        await K.say(`Depuis samedi matin, le grimoire cache un problème. Une copie par joueur : <b>12 points</b> si la toute première est juste, 4 sinon.`, { to: C().t[i] + 60e3 });
        const r = el.querySelector('input');
        await K.geste({ text: '<b>À vous :</b> glissez jusqu\'à votre réponse, puis rendez votre copie.', total: 20000, where: () => K.mid(K.rectEl(val == null && +r.value === 0 ? r : el.querySelector('button'))),
          done: () => val != null, act: () => { if (+r.value === 0) { r.value = 16; r.dispatchEvent(new Event('input')); } else el.querySelector('button').click(); }, multi: true });
        const cop = el.querySelector('.cop'), rows = [...s.enigBefore.map(x => ({ t: x.T, p: x.p, a: x.a, ok: x.ok })), ...(val != null ? [{ you: true, a: val }] : [])];
        rows.forEach((x, k) => setTimeout(() => cop.insertAdjacentHTML('beforeend', `<li class="${x.ok ? 'ok' : ''}${x.you ? ' you' : ''}">${x.you ? '<b>Vous</b>' : `<b>${hm(x.t)}</b>${face(x.p)}${nm(x.p)}`}<span>${esc(String(x.a))} cm</span>${x.ok ? '<i>✓</i>' : ''}</li>`), 300 + k * 450));
        const near = val != null && Math.abs(val - 119.5) <= 5;
        const f1 = s.enig[0], prime = f1 && f1.ok && f1 === ok;
        await K.say(`${near ? 'Bravo ! ' : ''}Réponse : <b>119,5 cm</b>. À <b>${hm(ok.T)}</b>, ${nm(ok.p)} est le seul à trouver${prime ? ', et touche les 12 points.' : `. Les 12 points ? Perdus dès ${hm(f1.T)} : la toute première copie était fausse.`}`, { to: ok.T + 40e3, min: 8000 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 13. les rumeurs du boulier
    { label: 'Les rumeurs', n: 3, draw: 'rumeurs', cap: () => ['ICI LE BOULIER', 'DÉMASQUE UNE COUPABLE'],
      async run(i) {
        const s = S(), r = s.rumMain, who = r.a; K.at(C().t[i]); let host = null, boul = null, vote = null;
        const others = K.F.joueurs.filter(p => p.id !== who && p.inMs && p.inMs < r.T).sort((a, b) => ((a.id.charCodeAt(3) * 7) % 13) - ((b.id.charCodeAt(3) * 7) % 13)).slice(0, 3).map(p => p.id);
        const opts = [...others.slice(0, 2), who, ...others.slice(2)];
        const txt = String(r.t || '').replace(/poingouin/gi, 'pingouin');
        await K.brode(i, () => { host = K.cardAdd('<div class="boul"><div class="bh"></div><div class="bv"></div><p class="bres"></p></div>'); });
        try { if (!BOUL) { const m = await import('../boulier.js?v=13'); BOUL = m.createBoulier() || false; } boul = BOUL || null; if (boul) { boul.rest(); boul.mount(host.querySelector('.bh')); boul.spin(); } } catch (e) { boul = null; }
        if (boul) setTimeout(() => K.sfx('boule'), 1300);
        const reveal = boul ? boul.reveal({ t: 'Quelqu\'un, ici… ' + cap1(txt).replace(/^A /, 'a ').replace(/…$/, '') + '.' }) : Promise.resolve();
        await K.say(`Toutes les deux heures, le boulier tire une rumeur, sans nom. Ceux qui devinent de qui il s'agit marquent 5 points.`, { to: r.T - 60e3, min: 7000 });
        await Promise.race([reveal, K.sleep(6000)]);
        if (!boul) host.querySelector('.bh').innerHTML = `<div class="slip">Quelqu'un, ici… ${esc(txt)}</div>`;
        const bv = host.querySelector('.bv'); bv.innerHTML = opts.map(id => `<button type="button" data-id="${id}">${face(id)}<b>${nm(id)}</b></button>`).join(''); host.classList.add('voting');
        bv.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (vote) return; vote = b.dataset.id; host.classList.add('voted'); bv.querySelectorAll('button').forEach(x => { x.classList.toggle('right', x.dataset.id === who); x.classList.toggle('wrong', x.dataset.id === vote && vote !== who); }); K.sfx(vote === who ? 'foule' : 'huee', 0.7); }));
        await K.geste({ text: `<b>À vous de voter :</b> qui, ici, ${esc(txt.replace(/^A /, 'a ').replace(/^Est /, 'est '))} ?`, where: () => K.mid(K.rectEl(bv.querySelector(`[data-id="${who}"]`))), done: () => !!vote, act: () => bv.querySelector(`[data-id="${who}"]`).click() });
        host.querySelector('.bres').innerHTML = vote === who ? 'Bien vu !' : `Raté : c'était ${nm(who)}.`;
        const nx = s.rumNext, bons = K.F.ledger.filter(l => l.k === 'rumeur' && l.d === 5 && Math.abs(l.T - r.T) < 90e3).length;
        await K.say(`${vote === who ? 'Bien vu' : 'Le château, lui, a trouvé'} : à <b>${hm(r.T)}</b>, ${bons} joueurs devinent juste, +5 chacun. ${nx ? `Deux heures plus tard, ${nm(nx.a)} tombe à son tour : « ${esc(String(nx.t || '').replace(/^./, c => c.toLowerCase()))} ».` : ''}`, { to: C().t[i + 1] - 15e3, min: 8000 });
        await K.cardOff(); if (boul && boul.el) boul.el.remove();   // le contexte 3D reste, prêt pour un autre passage
      } },

    // ---------------------------------------------------------------- 14. l'épée
    { label: 'L\'épée', n: 3, draw: 'epee', cap: () => [`ICI ${K.F.by.get(S().epeeBy).p.toUpperCase()} VOLE`, 'UNE VICTOIRE AVEC L\'ÉPÉE'],
      async run(i) {
        const s = S(); K.at(C().t[i]); let pl = null;
        await K.brode(i, () => { pl = planche(C().t[i]); pl.follow(); });
        await K.say(`<b>${hm(s.qr[4] ? s.qr[4].T : s.epeeT)}</b> : ${nm(s.epeeBy)} trouve l'épée. Une minute plus tard, il la tire sur ${nm(s.epeeTo)} : un défi perdu devient gagné, <b>${s.epeeD} points</b> changent de main.`, { to: s.epeeT + 30e3 });
        await K.cardOff();
        const sig = K.cardAdd(`<div class="trib"><small>Tribunal populaire · ${s.epeeAcc ? hm(s.epeeAcc.T) : ''}</small><h3>${s.epeeAcc ? `« ${esc(s.epeeAcc.why)} »` : 'Au voleur !'}</h3><p>${face(s.epeeBy, 'big')}Accusé : <b>${nm(s.epeeBy)}</b></p><div class="sigs">${[0, 1, 2, 3, 4].map(k => `<i class="${k < 4 ? 'on' : ''}">${k === 0 && s.epeeAcc ? face(s.epeeAcc.by) : k < 4 ? '✍' : '?'}</i>`).join('')}</div><button type="button">Signer l'accusation</button><div class="stamp">Pilori</div></div>`);
        let signed = false; sig.querySelector('button').addEventListener('click', () => { if (signed) return; signed = true; sig.querySelectorAll('.sigs i')[4].classList.add('on', 'you'); sig.querySelectorAll('.sigs i')[4].textContent = '✍'; setTimeout(() => { sig.classList.add('done'); K.sfx('tampon'); }, 500); });
        await K.geste({ text: `Il faut cinq signatures pour envoyer quelqu'un au pilori. <b>Signez la cinquième.</b>`, where: () => K.mid(K.rectEl(sig.querySelector('button'))), done: () => signed, act: () => sig.querySelector('button').click() });
        await K.wait(1200); await K.cardOff();
        pl = planche(CLK.t); pl.follow(); const L = s.lance, opp = L && ((L.m || []).find(k => k.p !== L.by) || {}).p, won = L && (L.ws || [L.w]).includes(L.by);
        await K.say(`${s.epeePil ? `<b>${hm(s.epeePil.T)}</b> : ${nm(s.epeeBy)} au pilori. ` : ''}Les parchemins tombent un à un.${L ? ` ${nm(L.by)} triple sa mise avec la lance contre ${nm(opp)}… ${won ? `et gagne : ${L.pot} points` : `et perd : ${L.pot} points pour ${nm(opp)}`}.` : ''}`,
          { to: L && L.dn ? Math.min(L.dn + 30e3, C().t[i + 1] - 10e3) : C().t[i + 1] - 10e3, min: 9000 });
        await K.cardOff();
      } },

    // ---------------------------------------------------------------- 15. le rapt
    { label: 'Le rapt', n: 4, draw: 'rapt', cap: () => [`ICI ${S().raptNick.toUpperCase()} DISPARAÎT`, 'ET LE VILLAGE LA CHERCHE'],
      async run(i) {
        const s = S(), A = s.raptA[0]; K.at(C().t[i]); let found = 0, opened = 0;
        await K.brode(i, () => { D.courO.gone = s.raptWho; K.syncCour(true); K.cour.rapt({ on: true, nick: s.raptNick }); });
        // l'alerte, filmée sur le vif (la vidéo et sa légende viennent du château à clé)
        const [cri, criCap] = await Promise.all([K.souv('cri'), K.souv('cri_cap')]);
        if (cri && cri.startsWith('data:video')) K.clip(K.cardAdd('<div class="pile"></div>'), cri, criCap, { name: 'cri', r: -2 });
        await K.say(cri ? `<b>${hm(A.T)}</b> : un cri traverse le château, « ${K.N(s.raptWho)} ! ». ${esc(s.raptNick)} a disparu, pour de vrai. Le village sort les fourches.` : `<b>${hm(A.T)}</b> : ${esc(s.raptNick)} a disparu, pour de vrai, quelque part dans le château. Le village sort les fourches.`, { to: A.T + 4 * 60e3, min: cri ? 8500 : 0 });
        if (cri) await K.cardOff();
        const hide = 4, dv = K.cardAdd(`<div class="doors"><h3>Où est ${esc(s.raptNick)} ?</h3><div class="dg">${[0, 1, 2, 3, 4, 5].map(k => `<button type="button" data-k="${k}"><span class="door"></span><em>${k === hide ? face(s.raptWho) : 'Personne'}</em></button>`).join('')}</div></div>`);
        dv.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('open') || found) return; b.classList.add('open'); opened++; K.sfx('porte'); if (+b.dataset.k === hide || opened >= 3) { found = 1; dv.querySelector(`[data-k="${hide}"]`).classList.add('open', 'found'); K.sfx('foule'); } }));
        await K.geste({ text: '<b>À vous :</b> ouvrez les portes, trouvez-la avant les autres.', multi: true, where: () => { const b = [...dv.querySelectorAll('button:not(.open)')].sort((x, y) => (+y.dataset.k === hide) - (+x.dataset.k === hide))[opened < 1 ? 1 : 0]; return b ? K.mid(K.rectEl(b)) : null; }, done: () => !!found, act: p => { const el = document.elementFromPoint(p.x, p.y); const b = el && el.closest('.doors button'); if (b) b.click(); } });
        await K.wait(1400); await K.cardOff();
        const c = s.cache, fv = (c.ids || []).slice(-1)[0], tv = (c.ids || []).slice(0, -1);
        let ph2 = -1; CLK.subs.add(t => { const k = !s.rapt2T || t < s.rapt2T ? 0 : t < s.raptEnd ? 1 : 2; if (k === ph2) return; ph2 = k;
          D.courO.gone = k === 0 ? s.raptWho : k === 1 ? s.rapt2.victim : null; K.syncCour(true); K.cour.rapt(k === 2 ? { on: false } : { on: true, nick: k === 0 ? s.raptNick : s.rapt2.nick }); });
        // la sardine : qui la trouve se cache avec elle ; à la fin, tout le monde dans une salle de bain (la photo, servie par le château à clé)
        const sard = await K.souvImg('sardine');
        if (sard) { const pile = K.cardAdd('<div class="pile"></div>'); K.polaroid(pile, null, Promise.resolve(sard), 'Cache-cache sardine', { r: -3, s: 1 }); setTimeout(() => K.sfx('foule'), 900);
          await K.say(`${fv ? `${nm(fv)} trouve ${esc(s.raptNick)} le premier. ` : ''}Façon sardine, chacun s'y cache à son tour : à la fin, tout le château tient dans une salle de bain.`, { to: (s.rapt2T || C().t[i + 1]) - 60e3, min: 9000 });
          await K.cardOff(); } else D.k++;
        await K.say(`${!sard && fv ? `${nm(fv)} trouve ${esc(s.raptNick)} le premier. ` : ''}Puis la chasse s'inverse : à <b>${hm(s.rapt2T)}</b>, ${esc(s.rapt2.nick)} devient le gibier. Débusqué à ${hm(s.raptEnd)}${tv.length ? `, par ${et(ids(tv))}` : ''}.`, { to: C().t[i + 1] - 15e3, flowMs: 7000, min: 8500 });
        D.courO.gone = null; K.cour.rapt({ on: false }); K.syncCour(true);
      } },

    // ---------------------------------------------------------------- 16. la soirée
    { label: 'La soirée', n: 4, draw: 'soiree', cap: () => ['ICI LA COUR DANSE', 'ET LE HIBOU VEILLE'],
      async run(i) {
        const s = S(); K.at(C().t[i]);
        // le dîner : les deux tablées sous les voûtes (photos servies par le château à clé)
        const [d1, d2] = await Promise.all([K.souvImg('diner1'), K.souvImg('diner2')]);
        await K.brode(i, () => { if (!d1 && !d2) K.cour.setDisco(true); });
        if (d1 || d2) { const pile = K.cardAdd('<div class="pile duo"></div>');
          K.polaroid(pile, null, Promise.resolve(d1), 'La tablée de la cheminée', { r: -5, dx: -215, dy: -6 });
          setTimeout(() => { if (pile.isConnected) K.polaroid(pile, null, Promise.resolve(d2), 'La tablée des cuivres', { r: 4, dx: 165, dy: 24 }); }, 700);
          await K.say('Samedi soir, le château passe à table : deux grandes tablées sous les voûtes de la cuisine, et beaucoup d’assiettes vides.', { to: C().t[i] + 12 * 60e3, min: 9000 });
          await K.cardOff(); K.cour.setDisco(true); } else D.k++;
        const dj = s.palmK('dj');
        await K.say(`Puis la cour vire à la piste de danse. ${dj.ids[0] ? `${nm(dj.ids[0])}, ménestrel du week-end : ${esc(dj.val)}.` : ''}`, { to: C().t[i] + 25 * 60e3 });
        if (s.rPil) { K.cour.spot({ ids: [s.rPil.p], kind: 'rageux', icon: '🙅' });
          await K.say(`<b>${hm(s.rPil.T)}</b> : ${nm(s.rPil.p)} « ${esc(s.rPil.why)} ». Le château n'aime pas les mauvais joueurs : pilori, −${s.rPil.fine}.`, { to: s.rPil.T + 60e3 });
          K.cour.spot(null); } else D.k++;
        K.cour.setDisco(false);
        const h = s.hibou, phP = h ? K.phoneAt(h.T + 20e3, { vu: true }) : null; let up = false;
        await K.say(h ? `Le château s'endort. À <b>${hm(h.T)}</b>, un seul joueur ouvre encore le jeu : ${nm(h.p)}. La chouette le note, +${h.d} points.` : 'Le château s\'endort.', { to: h ? h.T + 30e3 : C().t[i + 1] - 20e3, flowMs: 6000, min: 8000,
          during: async () => { const ph = await phP; await K.until(() => !CLK.dur || CLK.t >= h.T, 9000); if (!ph || h.p !== ph.game().S.st.me.id) return; K.phoneUp(true); up = true; K.sfx('hibou'); try { ph.game().hibouShow(h.d); } catch (e) { /* rien */ } } });
        if (up) await K.hold(4200);
        K.phoneUp(false); await K.wait(400); K.phoneClean();
      } },

    // ---------------------------------------------------------------- 17. le dernier matin
    { label: 'Le fantôme', n: 3, draw: 'matin', cap: () => ['ICI LE DERNIER SECRET', 'SORT DE SA FENÊTRE'],
      async run(i) {
        const s = S(); K.at(C().t[i]); await K.brode(i);
        await K.say(`Dimanche matin. ${s.reveil2 ? `${nm(s.reveil2.p)} est le premier debout, à ${hm(s.reveil2.T)}. ` : ''}À ${s.ghostAnn ? hm(s.ghostAnn.T) : 'midi'}, le château avoue : un secret n'a jamais été percé.`, { to: s.ghostAnn ? s.ghostAnn.T + 60e3 : C().t[i] + 3 * 3600e3, flowMs: 6500 });
        const lit = () => K.cour.litWindow && K.cour.litWindow();
        if (lit()) await K.geste({ text: '<b>À vous :</b> frappez trois fois à une fenêtre éclairée.', multi: true, total: 18000, where: () => lit(), done: () => K.cour.ghost && K.cour.ghost().on, act: p => { K.tapCour(p); K.sfx('toc'); } }); if (K.cour.ghost && K.cour.ghost().on) K.sfx('fantome');
        else {   // aucune fenêtre éclairée à l'écran (cadrage de la cour) : la tour en dessin, et sa fenêtre
          let kn = 0; const gw = K.cardAdd(`<div class="ghostwin"><svg viewBox="0 0 160 200" aria-hidden="true"><path d="M30 200V60h-8V40h16v10h12V40h16v10h12V40h16v10h12V40h16v20h-8v140Z" fill="#3a2a22"/><rect class="lw" x="62" y="88" width="36" height="48" rx="18" fill="#ffcf6b"/></svg><div class="gh">👻</div><p>Toc, toc, toc…</p></div>`);
          gw.querySelector('.lw').addEventListener('click', () => { kn++; K.sfx('toc'); if (kn === 3) setTimeout(() => K.sfx('fantome'), 300); gw.classList.remove('k'); void gw.offsetWidth; gw.classList.add('k'); if (kn >= 3) gw.classList.add('out'); });
          await K.geste({ text: '<b>À vous :</b> frappez trois fois à la fenêtre éclairée.', multi: true, total: 18000, where: () => K.mid(K.rectEl(gw.querySelector('.lw'))), done: () => kn >= 3, act: () => gw.querySelector('.lw').dispatchEvent(new MouseEvent('click', { bubbles: true })) });
          await K.wait(1400); await K.cardOff();
        }
        const [a, b] = s.ghost;
        await K.say(`Le fantôme ! <b>${hm(s.ghostT[0])}</b> : ${nm(a)} le débusque${b ? `, ${nm(b)} deux minutes après` : ''}. Les ${s.nSecrets} secrets du château sont percés.`, { to: s.ghostT[0] + 60e3 });
        const gp = (K.F.ledger.find(l => l.k === 'oeuf' && l.r === 'fantome' && l.p === a) || {}).d || 2;
        K.secretCard('👻', 'Le fantôme', `+${gp} points`, 'Il hantait les fenêtres éclairées. Trois coups, et il sort.', `Secret du château · ${s.nSecrets} sur ${s.nSecrets}`);
        await K.wait(2600); await K.cardOff();
      } },

    // ---------------------------------------------------------------- 18. la cérémonie
    { label: 'La cérémonie', n: 7, draw: 'ceremonie', w: 420, cap: () => ['ICI LE CHÂTEAU', 'DÉSIGNE SON HÉRITIER'],
      async run(i) {
        const s = S(), P = s.prix; K.at(C().t[i]); await K.brode(i);
        // les prix spéciaux, la peintre et son soleil
        const img = await K.prixImg('peintre');
        K.cardAdd(`<div class="prix">${P.map((x, k) => `<div class="pz" style="--d:${k * 0.35}s"><span class="pzi">${esc(x.icon || '')}</span><b>${esc(x.title)}</b><div>${faces(x.ids || [])}</div><em>+${x.pts}</em></div>`).join('')}</div>`);
        const pe = P.find(x => x.k === 'peintre'), chef = P.find(x => x.k === 'chef');
        await K.say(`Dimanche, ${hm(s.cerT)} : les scores sont figés, la cérémonie commence. ${chef ? `${nm(chef.ids[0])}, Grand Queux du bourguignon : +${chef.pts}. ` : ''}${pe ? `Et la peintre du soleil, ${nm(pe.ids[0])} : +${pe.pts}.` : ''}`,
          { to: s.cerT + 3 * 60e3, min: 8000, during: () => { if (img && pe) setTimeout(() => K.cour.miracle({ on: true, img, culprit: pe.ids[0], onTap: () => {} }), 2500); } });
        K.cour.miracle({ on: false }); await K.cardOff();
        // le palmarès : un trophée sous le faisceau, l'un après l'autre
        const L = s.palm.filter(x => (x.ids || []).length), one = K.cardAdd('<div class="palm"><h3>Le palmarès</h3><div class="pa1"></div><p class="pdots"></p></div>'); let k = 0, stop = false;
        one.querySelector('.pdots').innerHTML = L.map(() => '<i></i>').join('');
        const show = x => { K.sfx('cloche', 0.5); one.querySelector('.pa1').innerHTML = `<div class="pai"><span>${esc(x.icon)}</span><b>${esc(x.title)}</b><div>${faces(x.ids)}</div><p>${et(ids(x.ids))}</p><em>${esc(x.val || '')}</em></div>`; one.querySelectorAll('.pdots i').forEach((d, j) => d.classList.toggle('on', j <= k)); K.cour.spot({ ids: x.ids, kind: x.k, icon: x.icon }); };
        const run = async () => { try { for (k = 0; k < L.length && !stop; k++) { show(L[k]); await K.wait(1500); } } catch (e) { /* chapitre quitté */ } };
        const top = s.palmTop, tops = top ? L.filter(x => x.ids.includes(top[0])) : [], cib = tops.find(x => x.k === 'cible');
        await K.say(`Le palmarès : ${L.length} trophées tirés du jeu. ${top ? `${nm(top[0])} en rafle ${top[1]}${cib ? `, dont la Cible : ${esc(cib.val)}` : ''}.` : ''}`, { to: s.cerT + 4 * 60e3, min: L.length * 1500 + 800, during: run, skip: () => { stop = true; } });
        K.cour.spot(null); await K.cardOff();
        // la course des corporations : le visiteur donne le départ
        const pl = racePlan(s.race), chips = K.cardAdd(`<div class="race"><h3>La course des corporations</h3><div class="rch">${s.race.slice().sort((a, b) => a.h - b.h).map(x => `<div class="rc" data-h="${x.h}" style="--hc:${K.HOUSES[x.h].c}"><span class="rb"><i></i></span>${K.HOUSES[x.h].e}<b>0</b><em></em></div>`).join('')}</div><button type="button" class="go">Donner le départ</button></div>`);
        let t0 = 0; chips.querySelector('.go').addEventListener('click', () => { if (t0) return; t0 = performance.now(); chips.classList.add('run'); K.sfx('cloche'); });
        await K.geste({ text: '<b>À vous :</b> donnez le départ de la course.', where: () => K.mid(K.rectEl(chips.querySelector('.go'))), done: () => !!t0, act: () => chips.querySelector('.go').click() });
        let rt = 0, lt = 0; const clk = () => { const n = performance.now(); if (t0 && !D.paused) rt += (n - (lt || n)) / 1000 * K.SPEED; lt = n; return rt; };
        K.cour.race({ on: true, get: () => raceAt(pl, rt) });
        const hud = () => { const st = raceAt(pl, clk()); chips.querySelectorAll('.rc').forEach(c => { const h = +c.dataset.h, v = st.v[h]; if (v == null) return; c.querySelector('b').textContent = v; c.querySelector('.rb i').style.height = Math.round(100 * v / st.max) + '%'; c.classList.toggle('stop', !!st.stop[h] && !(st.done && st.win.includes(h))); c.classList.toggle('win', st.done && st.win.includes(h)); c.querySelector('em').textContent = st.rank[h] && (st.stop[h] || st.done) ? st.rank[h] + (st.rank[h] === 1 ? 're' : 'e') : ''; }); return st; };
        const tick = setInterval(hud, 60); const winH = s.race.find(x => x.rank === 1);
        await K.say('Les quatre corporations montent ensemble ; à chaque palier, l\'une s\'arrête. Qui héritera du château ?', { min: pl.T * 1000 + 1500, skip: () => { rt = pl.T + 1; } });
        hud(); clearInterval(tick); K.sfx('fanfare'); K.sfx('foule');
        await K.say(`<b>${K.HOUSES[winH.h].n} Corp.</b> l'emporte, ${winH.tot} points : la corporation hérite du château. ${s.race.filter(x => x.rank > 1).sort((a, b) => a.rank - b.rank).map(x => `${K.HOUSES[x.h].n} ${x.tot}`).join(', ')}.`, { to: s.cerT + 6 * 60e3, min: 7000 });
        K.cour.race({ on: false }); await K.cardOff();
        // le podium : le visiteur retourne la dernière carte
        const [p1, p2, p3] = s.podium, pod = K.cardAdd(`<div class="pod">${[p2, p1, p3].map((x, k) => x ? `<div class="pd r${x.rank}${x.rank === 1 ? ' hidden' : ''}" style="--hc:${(K.HOUSES[K.F.by.get(x.id).h] || {}).c}"><div class="pdf">${face(x.id, 'big')}<span class="q">?</span></div><b>${nm(x.id)}</b><em>${x.s} pts</em><i>${['🥈', '👑', '🥉'][k]}</i></div>` : '').join('')}</div>`);
        let shown = false; const c1 = pod.querySelector('.r1'); c1.addEventListener('click', () => { if (shown) return; shown = true; K.sfx('fanfare'); setTimeout(() => K.sfx('foule'), 600); c1.classList.remove('hidden'); c1.classList.add('reveal'); K.cour.spot({ ids: [p1.id], kind: 'percee', icon: '👑' }); });
        await K.geste({ text: '<b>À vous :</b> retournez la dernière carte. L\'héritier du château, c\'est…', where: () => K.mid(K.rectEl(c1)), done: () => shown, act: () => c1.click() });
        await K.say(`${nm(p1.id)}, <b>${p1.s} points</b> : héritier du château. ${p2 ? `${nm(p2.id)}, deuxième… à ${p1.s - p2.s} point${p1.s - p2.s > 1 ? 's' : ''}.` : ''} ${p3 ? `${nm(p3.id)} complète le podium.` : ''}`, { to: C().t[i + 1] - 15e3, min: 8000 });
        K.cour.spot(null); await K.cardOff();
      } },

    // ---------------------------------------------------------------- 19. l'épilogue
    { label: 'L\'épilogue', n: 2, draw: 'epilogue', w: 980, cap: () => ['ICI FINIT LA TAPISSERIE', 'DE THAROISEAU'],
      async run(i) {
        const s = S(), st = s.stats; K.at(C().t[i]); await K.brode(i);
        const all = await K.thumbs(); const wall = K.cardAdd(`<div class="wall">${all.map((x, k) => `<i style="background-image:url(${x.thumb});animation-delay:${(((k * 7919) % 97) / 97 * 2.4).toFixed(2)}s"></i>`).join('')}</div>`);
        let z = 0; const zt = setInterval(() => { const t = wall.children; for (const x of wall.querySelectorAll('.zoom')) x.classList.remove('zoom'); const el = t[(z++ * 37 + 11) % t.length]; if (el) el.classList.add('zoom'); }, 1600);
        await K.say(`Le week-end en chiffres : <b>${st.joueurs} joueurs</b>, ${st.village} au village, ${st.photos} photos, ${st.duels} défis, ${st.quiz} réponses au quiz, ${st.piloris} piloris, ${st.tomates} tomates, ${st.secrets} secrets.`, { min: 9000 });
        clearInterval(zt); await K.cardOff();
        D.courO.egg = true; K.cour.setDisco(true); K.sfx('fanfare');
        await K.say('Merci d\'être venus. Le château garde tout : les points, les photos, et une légère odeur de raclette.', { min: 7500 });
      } },
  ];
}

// La course de la cérémonie, telle que le jeu la joue : les totaux montent ensemble ; à chaque palier la corporation arrivée s'arrête (4 s de suspense), sauf la dernière.
export function racePlan(hs, t0 = 3) {
  const lv = [...new Set(hs.map(x => +x.tot))].sort((a, b) => a - b), max = Math.max(1, lv[lv.length - 1] || 1), segs = []; let t = t0, v = 0;
  lv.forEach((L, i) => { const left = hs.filter(x => x.tot > L).length, pause = left >= 2, d = Math.min(8, Math.max(i === lv.length - 1 ? 4.5 : 3, (L - v) / max * 17)); segs.push({ t0: t, t1: t + d, v0: v, v1: L, pause, left }); t += d + (pause ? 2.6 : 0); v = L; });
  return { hs, max, segs, T: t, t0 };
}
export function raceAt(pl, e) {
  let L = 0;
  for (const g of pl.segs) { if (e >= g.t1) L = g.v1; else { if (e >= g.t0) { const u = (e - g.t0) / (g.t1 - g.t0); L = g.v0 + (g.v1 - g.v0) * (g.pause || !g.left ? 1 - Math.pow(1 - u, 1.5) : u); } break; } }
  const done = e >= pl.T, v = [null, null, null, null], stop = [false, false, false, false], rank = [null, null, null, null];
  for (const x of pl.hs) { const fin = L >= x.tot; v[x.h] = fin ? +x.tot : Math.floor(L); stop[x.h] = fin && (x.tot < pl.max || done); rank[x.h] = fin ? x.rank : null; }
  return { v, stop, rank, max: pl.max, done, win: pl.hs.filter(x => x.rank === 1).map(x => x.h) };
}
