// Vérifications de la version 77 : correctifs de l'audit des blocages du 11/12 (personne ne reste dehors, aucun refus sans message),
// libellés relus par David, une seule question libre. Même faux château que smoke.mjs ; rien ne touche la vraie base ni le site en ligne.
//   node tools/audit.mjs            tous les scénarios
//   node tools/audit.mjs porte      seulement ceux dont le nom contient « porte »
//   SHOTS=/tmp/captures node tools/audit.mjs      garde une capture des écrans retouchés
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, SB } from './harness.mjs';

const ONLY = process.argv[2] || '', SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const site = await serve(ROOT), URL0 = site.url, out = [], BL = []; let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'ÉCHEC ') + name + (extra ? ' : ' + extra : '')); };
const block = (name, fn) => BL.push([name, fn]);
const browser = await launch();
const TOKEN = { evp_token: '11111111-1111-4111-8111-111111111111', evp_rules: '1', evp_intro: '1' };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR4nGP8z4AdMOEQH0ES9JcAAHGiARHRUW5IAAAAAElFTkSuQmCC', 'base64');
// Une page du jeu. « store » : ce que le téléphone a déjà en mémoire. « mut » : retouche de l'état rendu par le faux château (texte d'une fonction de st).
// « patch » : réponses du château remplacées, par fonction ; 'abort' imite un réseau absent, undefined laisse répondre le faux château.
async function open({ hash = '', query = '', store = {}, mut = '', patch = null, n = 12, calm = true, init = null, dbSet = null } = {}) {
  const errs = [], db = makeDb(n), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...(calm ? { reducedMotion: 'reduce' } : {}) }), p = await ctx.newPage();
  if (dbSet) dbSet(db);
  await ctx.addInitScript(([m, st]) => {
    if (!sessionStorage.getItem('audit_once')) { sessionStorage.setItem('audit_once', '1'); for (const k in st) localStorage.setItem(k, st[k]); }   // une seule fois : un rechargement garde ce que le jeu a écrit depuis
    const mutate = m ? new Function('st', m) : null, f = window.fetch;
    window.fetch = async (...a) => { const r = await f(...a), u = String((a[0] && a[0].url) || a[0]);
      if (mutate && /\/rpc\/state$/.test(u)) { const j = await r.json(); if (j && j.me) mutate(j); return new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); } return r; };
  }, [mut, store]);
  if (init) await ctx.addInitScript(init);
  await attach(p, db, { admin: false }, errs);
  if (patch) await p.route(SB + '/**', async r => {
    const fn = r.request().url().split('/rpc/')[1] || '?', f = patch[fn]; if (!f) return r.fallback();
    db.seen = db.seen || {}; db.seen[fn] = (db.seen[fn] || 0) + 1;
    const res = typeof f === 'function' ? f(JSON.parse(r.request().postData() || '{}'), db) : f;
    if (res === undefined) return r.fallback();
    if (res === 'abort') return r.abort('internetdisconnected');
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await p.goto(URL0 + query + hash);
  return { p, db, errs, ctx };
}
const txt = async (p, sel) => (await p.locator(sel).first().innerText().catch(() => '')).replace(/ /g, ' ');
const toast = p => p.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('on') ? t.textContent : ''; });
const tap = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);   // un toucher, même sur un bouton estompé (il doit alors dire pourquoi)
const gateBtns = p => p.evaluate(() => [...document.querySelectorAll('#gate .gbody button')].map(b => b.innerText.trim()));
const ls = (p, k) => p.evaluate(key => localStorage.getItem(key), k);
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }).catch(() => {}); };
const fiche = async p => { await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.waitForTimeout(900); await p.evaluate(() => { const r = document.querySelector('#rules'); if (r) r.remove(); }); await p.click('#top'); await p.waitForSelector('.modal #account', { timeout: 8000 }); };
// Un compte hors les murs, personne dans les murs, cadeau débloqué (10 joueurs inscrits) : la situation du vendredi matin.
const OUT = role => `st.me.role = '${role}'; st.me.in = false; st.me.mission = null; st.photos = []; st.duels = []; st.bets = []; st.me.gift = { done: false, open: true, need: 0 }; st.players.forEach(x => { x.in = false; });`
  + (role === 'plebe' ? ` st.village = [{ id: st.me.id, p: st.me.p, r: 'plebe', h: null, v: 1, ch: null, d: 10 }]; st.players = st.players.filter(x => x.id !== st.me.id); st.me.h = null;` : '');

block('porte : lien valable, château injoignable', async () => {   // on ne parle pas d'invitation, on propose de réessayer
  let down = true;
  const { p, errs } = await open({ hash: '#k=abcdef0123', store: { evp_intro: '1' }, patch: { invite: () => (down ? 'abort' : undefined) } });
  await p.waitForSelector('#gate.on', { timeout: 25000 });
  const say = await txt(p, '#bub'), btns = await gateBtns(p); await shot(p, 'porte-injoignable');
  ok('porte : lien valable et château injoignable, le majordome parle du réseau et pas d\'invitation', /Impossible de joindre le château/.test(say) && !/invitation/.test(say), say);
  ok('porte : un seul bouton, « Réessayer »', btns.length === 1 && btns[0] === 'Réessayer', btns.join(','));
  ok('porte : le code du lien reste sur le téléphone', await ls(p, 'evp_code') === 'abcdef0123');
  down = false; await p.click('[data-act="gateretry"]'); await p.waitForSelector('[data-act="gateyes"]', { timeout: 25000 });
  ok('porte : réseau revenu, « Réessayer » ramène au majordome qui reconnaît l\'invité', /Vous devez être /.test(await txt(p, '#bub')) && !errs.length, (await txt(p, '#bub')) + ' ' + errs.join(' | '));
});
block('porte : sans lien, liste injoignable', async () => {   // « Réessayer », pas « Retour » (qui menait à une liste vide)
  const { p } = await open({ store: { evp_intro: '1' }, patch: { roster_list: 'abort' } });
  await p.waitForSelector('#gate.on', { timeout: 25000 }); const btns = await gateBtns(p);
  ok('porte, sans lien : château injoignable, « Réessayer » seulement', /Impossible de joindre le château/.test(await txt(p, '#bub')) && btns.length === 1 && btns[0] === 'Réessayer', btns.join(','));
});
block('porte : mauvais badge', async () => {
  const { p } = await open({ hash: '#k=abcdef0123', store: { evp_intro: '1' }, patch: { invite: { p: 'Azur', pris: true, role: 'joueur' } } });
  await p.waitForSelector('#gpin', { timeout: 25000 }); await p.fill('#gpin', '9999'); await p.waitForFunction(() => /badge/.test((document.querySelector('#bub') || {}).textContent || '') && !/je vous prie/.test(document.querySelector('#bub').textContent), null, { timeout: 8000 }).catch(() => {});
  const say = await txt(p, '#bub'); ok('porte : après un mauvais badge, le majordome dit vers qui se tourner', /pas le bon badge/.test(say) && /égaré/.test(say) && await p.locator('#gpin').count() === 1, say);
});
block('inscription : libellés relus par David, une seule question libre', async () => {
  const { p, db, errs } = await open({ hash: '#k=abcdef0123', store: { evp_intro: '1' }, dbSet: d => { d.billets = 0; } });
  await p.waitForSelector('#gate.on [data-act="gateyes"]', { timeout: 25000 }); await p.click('[data-act="gateyes"]');
  await p.waitForSelector('#pin', { timeout: 30000 }); const code = await txt(p, '#app'); await shot(p, 'inscription-code');
  ok('libellé, code : « Il te servira à te reconnecter. », sans la suite', /Choisis un code à 4 chiffres\. Il te servira à te reconnecter\./.test(code) && !/changes de téléphone/.test(code), code.replace(/\n/g, ' ').slice(0, 140));
  await p.fill('#pin', '1234'); await p.click('[data-act="pinok"]'); await p.waitForSelector('#selfin', { state: 'attached', timeout: 8000 });
  ok('libellé, selfie : « Cadre bien tout ton visage dans le rond. »', /Cadre bien tout ton visage dans le rond\./.test(await txt(p, '#app')));
  await p.locator('#selfin').setInputFiles({ name: 's.png', mimeType: 'image/png', buffer: PNG }); await p.waitForSelector('#cropc', { timeout: 8000 }); await p.click('[data-act="selfok"]');
  await p.waitForSelector('[data-act="register"]', { timeout: 8000 }); const q = await txt(p, '#app'), ph = await p.locator('.qtxt').getAttribute('placeholder'); await shot(p, 'inscription-questions');
  const fits = () => p.evaluate(() => { const i = document.querySelector('.qtxt'), cs = getComputedStyle(i), d = document.createElement('div'), w = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);   // l'exemple, mis en page comme dans le champ : sa hauteur doit tenir dans le champ
    d.style.cssText = `position:absolute;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;width:${w}px;font:${cs.font};line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing}`; d.textContent = i.placeholder; document.body.appendChild(d);
    const h = d.getBoundingClientRect().height; d.remove(); return [Math.ceil(h), Math.floor(i.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)), innerWidth]; });
  const fit = await fits(); await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(150); const fit320 = await fits(); await shot(p, 'inscription-questions-320'); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(150);
  ok('libellé, questions : « rien de tout ça... » en 4e réponse, une seule question libre', /rien de tout ça\.\.\./.test(q) && !/aucune idée/.test(q) && await p.locator('.qtxt').count() === 1 && /3 questions/.test(q));
  ok('libellé, pire job : l\'exemple « vendeur de chouchous sur une plage nudiste » se lit en entier', ph === 'Ex. : vendeur de chouchous sur une plage nudiste' && fit[0] <= fit[1] + 2 && fit320[0] <= fit320[1] + 2, `${ph} : ${fit[0]} px de haut pour ${fit[1]} à 390 px de large, ${fit320[0]} pour ${fit320[1]} à 320 px`);   // 2 px de marge : arrondis de la hauteur de ligne
  await p.locator('[data-act="ans"][data-k="q1"]').first().click(); await p.locator('[data-act="ans"][data-k="q3"]').last().click(); await p.fill('.qtxt', 'vendeur de glaces'); await p.click('[data-act="register"]');
  await p.waitForSelector('.reveal.hire .contrat', { timeout: 20000 }); await p.waitForTimeout(600); const ct = await txt(p, '.contrat'); await shot(p, 'inscription-contrat');
  const h1 = await p.evaluate(() => { const h = document.querySelector('.contrat h1'), c = document.querySelector('.contrat'); return [h.scrollWidth <= h.clientWidth + 1, c.scrollWidth <= c.clientWidth + 1, Math.round(h.getBoundingClientRect().height)]; });
  ok('libellé, contrat : « CDI (Contrat à durée indéterminée) », sans débordement', /CDI \(Contrat à durée indéterminée\)/.test(ct) && h1[0] && h1[1], ct.replace(/\n/g, ' ').slice(0, 60) + ' ' + h1.join(','));
  const reg = (db.calls.register2 || 0) === 1; ok('inscription : elle part une seule fois, sans erreur', reg && !errs.length, String(db.calls.register2) + ' ' + errs.join(' | '));
});
block('confessionnal de l\'accueil', async () => {   // « Plus tard » ouvre la porte, le téléphone s'en souvient ; un billet creux est refusé avec sa raison
  const { p, db, errs } = await open({ store: TOKEN, dbSet: d => { d.billets = 0; } });
  await p.waitForSelector('#confess .cfcard', { timeout: 20000 }); await shot(p, 'confessionnal-accueil');
  ok('confessionnal : à l\'accueil, « Plus tard » est offert tant qu\'aucun billet n\'est parti', await p.locator('[data-act="cfpass"]').count() === 1 && /Plus tard/.test(await txt(p, '[data-act="cfpass"]')) && await p.locator('[data-act="cfdone"]').isDisabled());
  const send = async t => { await p.fill('#confess textarea', t); await p.waitForTimeout(80); const hint = await txt(p, '#confess .cfn'); await tap(p, '#confess [data-act="cfsend"]'); await p.waitForTimeout(200); return [await toast(p), hint]; };
  const r1 = await send('aaaaaaaaaaaaaaa'), r2 = await send('a a a a a a a a a a'), r3 = await send('anticonstitutionnellement');
  ok('confessionnal : « aaaaaaaaaaaaaaa », des lettres seules ou un mot seul sont refusés, avec la raison', [r1, r2, r3].every(r => /Un vrai billet : quelques mots/.test(r[0])) && /un vrai billet : quelques mots/.test(r1[1]) && !(db.cf || []).some(a => a.p_action === 'send'), [r1, r2, r3].join(' | '));
  await p.fill('#confess textarea', 'a a'); await p.waitForTimeout(100); ok('confessionnal : trop court, le nombre de caractères manquants est toujours dit', /encore 12 caractères/.test(await txt(p, '#confess .cfn')), await txt(p, '#confess .cfn'));
  const fine = []; for (const t of ['ronfle énormément', 'a déjà dormi dans une baignoire.']) { await p.fill('#confess textarea', t); await p.waitForTimeout(100); fine.push(!(await p.locator('#confess [data-act="cfsend"]').getAttribute('aria-disabled')) && /sur 140/.test(await txt(p, '#confess .cfn'))); }
  ok('confessionnal : un vrai billet reste accepté, même en deux mots', fine.every(Boolean), fine.join(','));
  await p.fill('#confess textarea', ''); await p.click('[data-act="cfpass"]'); await p.waitForTimeout(500);
  ok('confessionnal : « Plus tard » referme et laisse entrer dans le jeu', await p.locator('#confess').count() === 0 && await p.locator('#tabs button').count() >= 2 && await ls(p, 'evp_cf') === '1');
  await p.reload(); await p.waitForSelector('#top', { timeout: 20000 }); await p.waitForTimeout(1500);
  ok('confessionnal : à l\'ouverture suivante, il ne se rouvre plus tout seul', await p.locator('#confess').count() === 0);
  await fiche(p); await p.click('.modal [data-act="cfopen"]'); await p.waitForSelector('#confess', { timeout: 5000 });
  ok('confessionnal : il reste dans la fiche, avec « Fermer » et sans « Plus tard »', /Fermer/.test(await txt(p, '[data-act="cfdone"]')) && await p.locator('[data-act="cfpass"]').count() === 0 && !errs.length, errs.join(' | '));
});
block('mission : deux touchers', async () => {   // sans boîte de dialogue du navigateur (ici confirm() répond toujours non, comme dans certains navigateurs d'applis)
  const { p, db, errs } = await open({ store: { ...TOKEN, evp_ms: '5' }, init: () => { window.confirm = () => false; }, patch: { mission_guess: { ok: true, correct: false, left: 1 } } });
  await p.waitForSelector('[data-act="msopen"]', { timeout: 20000 }); await p.click('[data-act="msopen"]'); await p.waitForSelector('#mission [data-act="msguess"]', { timeout: 5000 });
  const faces = p.locator('#mission [data-act="msguess"]'); await faces.nth(0).click(); await p.waitForTimeout(250); const t1 = await toast(p), on1 = await p.locator('#mission .face.on').count(); await shot(p, 'mission-confirmer');
  ok('mission : le premier toucher retient le visage et demande de confirmer, rien ne part', /^Touche encore .+ pour confirmer$/.test(t1) && on1 === 1 && !(db.seen || {}).mission_guess, t1 + ' ' + on1);
  await faces.nth(1).click(); await p.waitForTimeout(250);
  ok('mission : toucher un autre visage change seulement le visage retenu', !(db.seen || {}).mission_guess && await p.locator('#mission .face.on').count() === 1);
  await p.locator('#mission .face.on').click(); await p.waitForFunction(() => /Il te reste un essai/.test((document.querySelector('#toast') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
  ok('mission : le second toucher sur le même visage désigne, une seule fois', (db.seen || {}).mission_guess === 1 && /Il te reste un essai/.test(await toast(p)) && !errs.length, String((db.seen || {}).mission_guess) + ' ' + (await toast(p)) + ' ' + errs.join(' | '));
});
block('fiche : déconnexion par appui long, une seule question', async () => {
  const { p, db, errs } = await open({ store: TOKEN, init: () => { window.confirm = () => false; }, patch: { set_answers: (a, d) => { d.sa = a; return { ok: true }; } } });
  await fiche(p); const card = await txt(p, '.modal #account'); await shot(p, 'fiche');
  ok('fiche : « Mon pire job » à la place de « Mes réponses »', /Mon pire job/.test(card) && !/Mes réponses/.test(card), card.replace(/\n/g, ' '));
  await p.locator('.modal [data-hold="logout"]').dispatchEvent('pointerdown'); await p.waitForTimeout(300); await p.locator('.modal [data-hold="logout"]').dispatchEvent('pointerup'); await p.waitForTimeout(250); const t1 = await toast(p), tok1 = await ls(p, 'evp_token');
  ok('déconnexion : un toucher court dit « Reste appuyé », la fiche et la session restent', /Reste appuyé pour confirmer/.test(t1) && !!tok1 && await p.locator('.modal #account').count() === 1, t1);
  await p.click('.modal [data-act="answers"]'); await p.waitForSelector('[data-act="anssave"]', { timeout: 5000 }); const scr = await txt(p, '#app'); await shot(p, 'mon-pire-job');
  ok('pire job : l\'écran ne montre que cette question, déjà remplie', await p.locator('.qtxt').count() === 1 && /Ton pire job ou petit boulot/.test(scr) && !/talent caché|8 ans|presque personne/.test(scr) && await p.locator('.qtxt').inputValue() === 'vendeur de glaces', scr.replace(/\n/g, ' ').slice(0, 120));
  await p.fill('.qtxt', '  '); await p.click('[data-act="anssave"]'); await p.waitForTimeout(200); const tv = await toast(p);
  await p.fill('.qtxt', 'plongeur dans une crêperie'); await p.click('[data-act="anssave"]'); await p.waitForSelector('#tabs button', { timeout: 8000 });
  const sent = db.sa; ok('pire job : vide refusé avec un message, sinon seule cette réponse part au château, une fois', /Écris ton pire job/.test(tv) && (db.seen || {}).set_answers === 1 && JSON.stringify(sent && sent.p_answers) === JSON.stringify({ q5: 'plongeur dans une crêperie' }), tv + ' ' + JSON.stringify(sent));
  await fiche(p); await p.locator('.modal [data-hold="logout"]').dispatchEvent('pointerdown'); await p.waitForSelector('#gate', { state: 'attached', timeout: 8000 });
  ok('déconnexion : l\'appui long déconnecte, referme la fiche et ramène à la porte', await ls(p, 'evp_token') === null && await p.locator('#tabs').count() === 0 && await p.locator('.modal').count() === 0 && !errs.length, errs.join(' | '));
});
block('quiz : tirage sans réseau', async () => {   // le jeu le dit, et le message ne traîne pas
  let down = false;
  const { p, errs } = await open({ store: TOKEN, patch: { quiz_next: () => (down ? 'abort' : undefined) } });
  await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.click('#tabs [data-t="quiz"]'); await p.waitForSelector('[data-act="qzdraw"]', { timeout: 15000 }); await p.waitForTimeout(1500);
  down = true; await p.click('[data-act="qzdraw"]'); await p.waitForFunction(() => /Pas de réseau/.test((document.querySelector('#view') || {}).innerText || ''), null, { timeout: 25000 }).catch(() => {}); await shot(p, 'quiz-sans-reseau');
  ok('quiz : tirage sans réseau, le message s\'affiche et le bouton reste', /Pas de réseau, réessaie/.test(await txt(p, '#view')) && await p.locator('#view [data-act="qzdraw"]').count() === 1, (await txt(p, '#view')).replace(/\n/g, ' ').slice(0, 160));
  await p.click('#tabs [data-t="cour"]'); await p.waitForTimeout(300); await p.click('#tabs [data-t="quiz"]'); await p.waitForSelector('[data-act="qzdraw"]', { timeout: 8000 });
  ok('quiz : le message ne survit pas à un changement d\'onglet', !/Pas de réseau/.test(await txt(p, '#view')) && !errs.length, errs.join(' | '));
});
for (const role of ['joueur', 'plebe']) block(`hors les murs (${role})`, async () => {   // ni cadeau, ni blind test, et un sort sans cible le dit
  const { p, db, errs } = await open({ store: TOKEN, mut: OUT(role), n: 24, patch: { give_gift: { err: 'Tu es hors les murs' } } });
  await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.waitForTimeout(1500); const gz = await txt(p, '#gz'); await shot(p, 'hors-les-murs-' + role);
  ok(`hors les murs (${role}) : la gazette ne propose ni le cadeau (pli ou formulaire) ni le blind test`, !/3 points à offrir/.test(gz) && await p.locator('#gift').count() === 0 && !/Blind test/i.test(gz), gz.replace(/\n/g, ' ').slice(0, 120));
  await p.click('[data-act="spellopen"]'); await p.waitForTimeout(300);
  ok(`hors les murs (${role}) : « Jeter un sort » sans personne dans les murs le dit, sans ouvrir de feuille vide`, /Personne à ensorceler/.test(await toast(p)) && await p.locator('.modal').count() === 0, await toast(p));
  await p.click('#tabs [data-t="galerie"]'); await p.waitForTimeout(600);
  ok(`hors les murs (${role}) : pas de bandeau « blind test » dans la galerie, aucun appel refusé`, !/Blind test/i.test(await txt(p, '#alerts')) && !(db.seen || {}).give_gift && !errs.length, errs.join(' | '));
});
block('dans les murs : rien n\'a bougé', async () => {   // le cadeau et le blind test sont toujours proposés aux joueurs présents
  const { p, errs } = await open({ store: TOKEN, mut: 'st.me.gift = { done: false, open: true, need: 0 }; st.bets = [];', n: 24 });
  await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.waitForTimeout(1500); const gz = await txt(p, '#gz');
  await p.click('[data-act="gfopen"]'); await p.waitForTimeout(300);
  ok('dans les murs : le pli du cadeau est là et ouvre son formulaire, le blind test est annoncé', /3 points à offrir/.test(gz) && /Blind test/i.test(gz) && await p.locator('#gift [data-act="gfsel"]').count() > 0 && !errs.length, errs.join(' | '));
});
block('pont-levis et parchemin', async () => {   // parchemin scanné avant le pont-levis : gardé sur le téléphone, empoché après l'entrée ; aucun appel refusé entre-temps
  const at16h = () => { const T = Date.parse('2026-12-11T16:00:00+01:00'), D = Date, off = T - D.now(); Date.now = () => D.prototype.getTime.call(new D()) + off; };
  const { p, db, errs } = await open({ store: { ...TOKEN, evp_q: 'abcdef01' }, init: at16h, dbSet: d => { d.out = true; }, n: 24 });
  await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.waitForTimeout(1500);
  ok('parchemin hors les murs : gardé, annoncé une fois, le château n\'est pas appelé', !db.calls.claim_qr && await ls(p, 'evp_q') === 'abcdef01' && await ls(p, 'evp_qt') === 'abcdef01');
  await p.click('[data-act="pontask"]'); await p.waitForSelector('[data-hold="pontgo"]', { timeout: 5000 }); const w = (await p.locator('.pontw').allInnerTexts()).join(' ¦ ').replace(/\u00a0/g, ' '); await shot(p, 'pont-levis');
  ok('libellé, pont-levis : « …et ça se paiera... », sans la liste des peines', /Le franchir avant d'être arrivé est interdit\. Ça se voit tout de suite, et ça se paiera\.\.\.$/.test(w.trim()) && !/pilori|points en moins/.test(w), w);
  await p.locator('[data-hold="pontgo"]').dispatchEvent('pointerdown');
  await p.waitForFunction(() => !localStorage.getItem('evp_q'), null, { timeout: 15000 }).catch(() => {});
  ok('parchemin : une fois le pont-levis franchi, il est empoché', db.calls.claim_qr === 1 && await ls(p, 'evp_q') === null && !errs.length, String(db.calls.claim_qr) + ' ' + errs.join(' | '));
  const v = await open({ store: { ...TOKEN, evp_q: 'abcdef01' }, mut: OUT('plebe'), n: 24 }); await v.p.waitForSelector('#tabs button', { timeout: 20000 }); await v.p.waitForTimeout(1500);
  ok('parchemin au village : oublié sans appel au château', !v.db.calls.claim_qr && await ls(v.p, 'evp_q') === null && !v.errs.length, v.errs.join(' | '));
});
block('grimoire : énigme de la guirlande', async () => {   // l'encadré se touche, une seule copie, réponse corrigée par le château
  const { p, db, errs } = await open({ store: { evp_token: TOKEN.evp_token, evp_intro: '1', evp_new: '1' }, patch: { enigme: (a, d) => { d.en = a; return { ok: true, right: false, pts: 4, first: false, by: 'Azur', sol: 'SOLUTION DU CHATEAU' }; } } });
  await p.waitForSelector('#rules [data-act="rule"]', { timeout: 20000 }); await p.click('#rules [data-act="rule"]'); await p.waitForTimeout(900);
  await tap(p, '#rules [data-act="grim"]'); await p.waitForTimeout(300);
  const arts = await p.evaluate(() => [...document.querySelectorAll('#rules .gbody .gs h3')].map(h => h.textContent));
  ok('grimoire : l\'énigme est un article parmi les autres, vers le milieu', arts.length === 10 && arts.indexOf('Problème de la guirlande') >= 4 && arts.indexOf('Problème de la guirlande') <= 6, arts.join(' | '));
  ok('grimoire : la réponse n\'est pas dans la page', !/11[5-9]|12[0-4]|1,2/.test(await p.evaluate(() => document.querySelector('#rules .genig').textContent)));
  await tap(p, '#rules .genb'); await p.waitForSelector('#enigin', { timeout: 3000 }).catch(() => {}); await shot(p, 'grimoire-enigme');
  await p.fill('#enigin', 'bof'); await tap(p, '[data-act="enigok"]'); await p.waitForTimeout(200); const t1 = await toast(p);
  ok('grimoire : une copie sans nombre est refusée avec un message, sans appel', /Une distance, c'est un nombre/.test(t1) && !(db.seen || {}).enigme, t1);
  await p.fill('#enigin', '16'); await tap(p, '[data-act="enigok"]'); await p.waitForSelector('#rules .genr', { timeout: 5000 }).catch(() => {}); const r = await txt(p, '#rules .genig'); await shot(p, 'grimoire-enigme-faux');
  ok('grimoire : la copie part une fois, la réponse s\'affiche, le champ disparaît', (db.seen || {}).enigme === 1 && db.en && db.en.p_answer === '16' && /\+4 points/.test(r) && /Azur/.test(r) && /SOLUTION DU CHATEAU/.test(r) && await p.locator('#enigin').count() === 0 && !errs.length, r.replace(/\n/g, ' ').slice(-120) + ' ' + errs.join(' | '));
  await tap(p, '#rules .genb'); await p.waitForTimeout(200);
  ok('grimoire : après la copie, l\'encadré ne rouvre pas le champ', await p.locator('#enigin').count() === 0 && /SOLUTION/.test(await ls(p, 'evp_enig') || ''));
});
block('page à gratter', async () => {   // sans aucun geste : un premier trait avant 10 s, la page ouverte avant 23 s (27 à 29 s avant la version 77)
  const { p, errs } = await open({ calm: false }); await p.waitForSelector('#scratch', { timeout: 20000 }); const t0 = Date.now();
  ok('libellé, page à gratter : le bouton dit « Entrer au château »', (await p.locator('#enter').textContent()) === 'Entrer au château');
  const holes = () => p.evaluate(() => { const c = document.querySelector('#scratch'), b = document.querySelector('#enter'); if (!c || !b) return -1; const r = b.getBoundingClientRect(), k = c.width / c.clientWidth, g = c.getContext('2d'); let n = 0;
    for (const f of [0.3, 0.5, 0.72]) { const d = g.getImageData(Math.round((r.left - 20) * k), Math.round((r.top + r.height * f) * k), Math.round((r.width + 40) * k), 1).data; for (let i = 3; i < d.length; i += 4) if (d[i] === 0) n++; } return n; });
  await p.waitForTimeout(Math.max(0, 5000 - (Date.now() - t0))); const at5 = await holes();
  await p.waitForTimeout(Math.max(0, 9800 - (Date.now() - t0))); const at10 = await holes(); await shot(p, 'page-a-gratter-10s');
  await p.waitForSelector('#enter.ready', { timeout: 20000 }).catch(() => {}); const open1 = Date.now() - t0; await shot(p, 'page-a-gratter-ouverte');
  ok('page à gratter : intacte à 5 s, un premier trait avant 10 s, ouverte avant 23 s sans aucun geste', at5 === 0 && at10 > 0 && await p.locator('#enter.ready').count() === 1 && open1 < 23000 && !errs.length, `${at5} puis ${at10} points grattés, ouverte en ${(open1 / 1000).toFixed(1)} s ` + errs.join(' | '));
  const seen = await open({ store: { evp_intro: '1' } }); await seen.p.waitForSelector('#gate', { state: 'attached', timeout: 20000 }); await seen.p.waitForTimeout(800);
  ok('page à gratter : un téléphone qui l\'a déjà vue ne la revoit pas (une fois par téléphone)', await seen.p.locator('#scratch').count() === 0);
});

try {
  for (const [name, fn] of BL) {
    if (ONLY && !name.includes(ONLY)) continue;
    try { await fn(); } catch (e) { ok(name + ' : le scénario va au bout', false, String(e && e.message).split('\n').slice(0, 3).join(' ')); }
    for (const c of browser.contexts()) await c.close().catch(() => {});
  }
} finally { await browser.close(); if (site.close) site.close(); }
console.log(out.join('\n')); console.log(`${fails ? 'ÉCHEC' : 'OK  '} ${out.length - fails} vérifications sur ${out.length}`);
process.exit(fails ? 1 : 0);
