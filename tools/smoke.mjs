// Vérifications rapides avant chaque mise en ligne (une dizaine de secondes) : le jeu démarre, chaque onglet s'affiche,
// le blind test compte, la cour 3D se dessine. Un faux château répond à la place de Supabase : rien ne touche la vraie base.
//   npm run smoke                 29 joueurs
//   PLAYERS=12 npm run smoke      autre effectif
//   CHROME=/chemin/chrome npm run smoke
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach } from './harness.mjs';

const N = Math.max(6, +(process.env.PLAYERS || 29));
const site = await serve(ROOT), URL0 = site.url;

// ----------------------------------------------------------------- les vérifications
const out = []; let fails = 0;
// Aucun bouton, lien ou champ visible ne doit dépasser de l'écran (sauf dans une bande qui défile exprès).
const spill = pg => pg.evaluate(() => { const W = innerWidth, bad = [];
  for (const el of document.querySelectorAll('button, a.btn, input, select, textarea, .btn')) { const r = el.getBoundingClientRect(); if (!r.width || !r.height || el.closest('.admnav, [hidden]')) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (r.left < -1 || r.right > W + 1) bad.push((el.dataset.act || el.id || el.className || el.tagName) + ' ' + Math.round(r.left) + '→' + Math.round(r.right)); }
  return bad.slice(0, 5); });
const ok = (name, cond, extra = '') => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'ÉCHEC ') + name + (extra ? ' : ' + extra : '')); };
const browser = await launch();
const t0 = Date.now();
try {
  // 0. La toute première visite : une page banale qui se gratte, le château chargé derrière, un seul bouton
  {
    const errs = [], db = makeDb(N), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
    const swipe = async (x0, y0, x1, y1) => {   // un doigt qui glisse, comme pour faire défiler
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 10, y: y0 + (y1 - y0) * i / 10 }] }); await p.waitForTimeout(12); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await attach(p, db, { admin: false }, errs); const t = Date.now(); await p.goto(URL0); await p.waitForSelector('#scratch', { timeout: 20000 }); const shown = Date.now() - t;
    ok('première visite : la page à gratter couvre tout l\'écran, le bouton attend dessous', await p.locator('#enter').count() === 1 && await p.evaluate(() => { const c = document.querySelector('#scratch').getBoundingClientRect(); return c.width >= innerWidth && c.height >= innerHeight; }), shown + ' ms');
    await swipe(250, 640, 240, 300);
    const hole = await p.evaluate(() => { const c = document.querySelector('#scratch'); return !!c && c.getContext('2d').getImageData(Math.round(245 * c.width / c.clientWidth), Math.round(450 * c.height / c.clientHeight), 1, 1).data[3] === 0; });
    ok('première visite : un geste de défilement gratte la page au lieu de la faire défiler', hole && await p.evaluate(() => window.scrollY === 0) && await p.locator('#scratch.out').count() === 0);
    await swipe(150, 640, 160, 400); await swipe(110, 560, 290, 560); await swipe(110, 590, 290, 530);
    await p.waitForSelector('#enter.ready', { timeout: 4000 }).catch(() => {});
    ok('première visite : le bouton dégagé, le reste de la page s\'efface', await p.locator('#enter.ready').count() === 1);
    await p.waitForFunction(() => document.querySelector('#hero.on'), null, { timeout: 45000 }).catch(() => {});
    await p.click('#enter'); await p.waitForSelector('#gate.on', { timeout: 15000 }).catch(() => {});
    const gs = await p.evaluate(() => { const h = window.__evp && window.__evp.hall; return h && h.state ? h.state() : null; }).catch(() => null);
    ok('première visite : « Entrer au château » remonte l\'allée et s\'arrête devant la porte fermée', await p.locator('#gate.on [data-act="gatein"]').count() === 1 && /Qui dois-je annoncer/.test(await p.locator('#bub').innerText()) && await p.locator('#scratch').count() === 0 && (!gs || gs.gate === true), JSON.stringify(gs && { gate: gs.gate, t: gs.t }));
    ok('première visite : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 0 bis. Les filets de sécurité de la page à gratter : personne ne doit rester dehors
  {
    // sans aucun geste, le château gratte de lui-même par-dessus le bouton, puis la page s'efface
    const errs = [], db = makeDb(8), ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage();
    await attach(p, db, { admin: false }, errs); await p.goto(URL0); await p.waitForSelector('#scratch', { timeout: 20000 }); const t = Date.now();
    await p.waitForSelector('#enter.ready', { timeout: 40000 }).catch(() => {});
    ok('page à gratter : sans aucun geste, elle s\'ouvre d\'elle-même', await p.locator('#enter.ready').count() === 1, 'au bout de ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
    await ctx.close();
    // à la souris (le simple survol gratte), puis au clavier
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 720 } }), q = await ctx2.newPage(); await attach(q, db, { admin: false }, errs); await q.goto(URL0); await q.waitForSelector('#scratch', { timeout: 20000 });
    await q.mouse.move(300, 200); await q.mouse.move(500, 300, { steps: 12 });
    const hole = await q.evaluate(() => { const c = document.querySelector('#scratch'); return c.getContext('2d').getImageData(Math.round(400 * c.width / c.clientWidth), Math.round(250 * c.height / c.clientHeight), 1, 1).data[3] === 0; });
    for (let i = 0; i < 4 && !(await q.locator('#enter.ready').count()); i++) { await q.keyboard.press('ArrowDown'); await q.waitForTimeout(900); }
    ok('page à gratter : la souris gratte en passant, les touches de défilement aussi', hole && await q.locator('#enter.ready').count() === 1);
    await ctx2.close();
    // sans 3D (module introuvable) : le bouton mène quand même à la liste des portraits
    const ctx3 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), r = await ctx3.newPage(); await attach(r, db, { admin: false }, []); await r.route('**/scenes.js*', x => x.abort());
    await r.goto(URL0); await r.waitForSelector('#scratch', { timeout: 20000 }); await r.waitForTimeout(1500);
    await r.evaluate(() => document.querySelector('#enter').click()); await r.waitForSelector('#gate.on', { timeout: 12000 }).catch(() => {}); await r.waitForTimeout(1500);
    ok('page à gratter : sans 3D, « Entrer au château » mène quand même au majordome', await r.locator('#gate.on [data-act="gatein"]').count() === 1 && await r.locator('#scratch').count() === 0, (await r.locator('#gate.on').count()) + ' porte, ' + (await r.locator('#scratch').count()) + ' page à gratter');
    await ctx3.close();
    // déjà inscrit : ?gratter permet de revoir la page d'arrivée
    const ctx4 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), u = await ctx4.newPage(); await ctx4.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); localStorage.setItem('evp_intro', '1'); });
    await attach(u, db, { admin: false }, errs); await u.goto(URL0 + '?gratter'); await u.waitForSelector('#scratch', { timeout: 20000 }).catch(() => {});
    ok('page à gratter : ?gratter la montre de nouveau à un joueur déjà inscrit', await u.locator('#scratch').count() === 1);
    ok('page à gratter : aucune erreur dans ces cas', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx4.close();
  }
  // 1. L'accueil, sans être connecté
  {
    const errs = [], db = makeDb(N), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }), p = await ctx.newPage();
    await attach(p, db, { admin: false }, errs); await p.goto(URL0); await p.waitForSelector('#gate.on', { timeout: 20000 });
    ok('porte, sans lien : le majordome demande qui annoncer, aucun portrait, aucune liste d\'invités', await p.locator('[data-act="gatein"]').count() === 1 && await p.locator('.pcard').count() === 0 && await p.locator('#tabs').count() === 0);
    await p.click('[data-act="gateno"]'); await p.waitForTimeout(200);
    ok('porte, sans lien : « Pas encore » : on n\'entre pas sans invitation, rien d\'autre à faire que revenir', /sans invitation/.test(await p.locator('#bub').innerText()) && await p.locator('#gate .gbody button').count() === 1 && await p.locator('#gpin').count() === 0);
    await p.click('[data-act="gateback"]'); await p.click('[data-act="gatein"]'); await p.waitForTimeout(200); const nNames = await p.locator('[data-act="gatewho"]').count();
    await p.locator('[data-act="gatewho"]').first().click(); await p.fill('#gpin', '0000'); await p.waitForTimeout(500);
    ok('porte, déjà inscrit : seuls les inscrits sont proposés, un mauvais badge laisse la porte fermée', nNames === 5 && /pas le bon badge/.test(await p.locator('#bub').innerText()) && await p.locator('#tabs').count() === 0 && (db.log || []).length === 1);
    await p.fill('#gpin', '1234'); await p.waitForSelector('#tabs button', { timeout: 20000 }).catch(() => {});
    ok('porte, déjà inscrit : le bon badge ouvre, on arrive dans le jeu', await p.locator('#tabs button').count() >= 2);
    { const dbk = makeDb(N); dbk.inv = dbk.players[6]; const ck = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }), k = await ck.newPage(), ek = [];
      await ck.addInitScript(() => { localStorage.setItem('evp_intro', '1'); });
      await attach(k, dbk, { admin: false }, ek); await k.goto(URL0 + '#k=abcdef0123'); await k.waitForSelector('#gate.on [data-act="gateyes"]', { timeout: 20000 }).catch(() => {});
      ok('lien personnel : le majordome l\'attendait et demande confirmation', new RegExp('Vous devez être ' + dbk.players[6].p).test(await k.locator('#bub').innerText().catch(() => '')) && await k.locator('[data-act="gatein"]').count() === 0);
      await k.click('[data-act="gatenotme"]'); await k.waitForTimeout(200); const notme = /pas pour vous/.test(await k.locator('#bub').innerText()) && await k.locator('#gate .gbody button').count() === 1 && /Réessayer/.test(await k.locator('#gate .gbody button').innerText());   // la porte reste fermée, seul « Réessayer » (rechargement) est offert
      await k.reload(); await k.waitForSelector('[data-act="gateyes"]', { timeout: 20000 }).catch(() => {}); await k.click('[data-act="gateyes"]'); await k.waitForSelector('#pin', { timeout: 20000 }).catch(() => {});
      ok('lien personnel : « Non » ferme la porte, « Oui » mène au choix du code', notme && /Bienvenue/.test(await k.locator('#app').innerText()) && !ek.length, ek.join(' | ')); await ck.close(); }
    ok('accueil : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 2. Le jeu, connecté (un admin, pour voir tous les onglets)
  {
    const errs = [], db = makeDb(N), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => {
      localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); window.__m = {};
      new MutationObserver(() => { const n = performance.now(), m = window.__m; if (!m.view && document.querySelector('#btv')) m.view = n; if (!m.input && document.querySelector('#btin')) m.input = n; }).observe(document, { childList: true, subtree: true });
    });
    await attach(p, db, { admin: true }, errs); await p.goto(URL0); await p.waitForSelector('#tabs button', { timeout: 20000 });
    const me = db.players[0], tab = async t => { await p.click(`#tabs button[data-t="${t}"]`); };
    ok('en-tête : prénom et score du joueur', (await p.locator('#top').innerText()).includes(me.p) && (await p.locator('#top .sc').innerText()).includes(String(me.s)));
    ok('onglets : cour, photo, quiz, défi, galerie, blind, admin', await p.locator('#tabs button').count() === 7, String(await p.locator('#tabs button').count()));
    ok('cour : trois parties et rien d\'autre (la scène, les quatre maisons, la gazette)', await p.locator('#courList > *').count() === 2 && await p.locator('#courList .house').count() === 4 && await p.locator('#courList #gz').count() === 1 && (await p.locator('#alerts').innerText()).trim() === '');
    await p.waitForSelector('#gz.open', { timeout: 5000 }).catch(() => {});
    ok('gazette : le rouleau se déroule de lui-même, sections titrées', await p.locator('#gz.open').count() === 1, (await p.locator('#gz .gzs').allInnerTexts()).join(' · '));
    ok('gazette : un pari ouvert dans les avis, quatre nouvelles avec l\'heure en marge', await p.locator('#gz .avis[data-bet]').count() === 1 && await p.locator('#gz .gzn li:not(.day) time').count() === 4);
    ok('gazette : ce qui attend le joueur est « à son nom » (photo, défi, mission scellée, cadeau)', await p.locator('#gz .pli').count() >= 4 && await p.locator('#gz .wax').count() === 1);
    await p.click('#gz .wax'); await p.waitForSelector('#mission', { timeout: 3000 }).catch(() => {});
    ok('gazette : rompre le sceau fait lire la mission', /dresseur de puces/.test(await p.locator('#mission').innerText().catch(() => '')));
    await p.waitForTimeout(6500);   // la table du château est lue 6 secondes après l'ouverture
    ok('annonce : le séparateur invisible ne s\'affiche nulle part dans la gazette', !(await p.locator('#gz').innerText()).includes('\u2063'));
    await p.click('[data-act="top"]'); await p.waitForSelector('.modal [data-act="menus"]', { timeout: 3000 }).catch(() => {}); await p.click('.modal [data-act="menus"]').catch(() => {}); await p.waitForSelector('.modal .mnu', { timeout: 3000 }).catch(() => {});
    await p.screenshot({ path: '/tmp/menus.png' }).catch(() => {});
    ok('profil : les menus dans « Mon séjour », plus dans la gazette, sept services, le service en cours dit par la régie', await p.locator('#gz [data-menus]').count() === 0 && await p.locator('.modal .mnu').count() === 7 && await p.locator('.modal .mnu.now').count() === 1 && await p.locator('.modal .mnu.past').count() === 1 && /Goûter/.test(await p.locator('.modal .mnu.now').innerText().catch(() => '')) && /glisse/.test(await p.locator('.modal').innerText())); await p.locator('.modal > button.btn.sec').click();
    await p.click('#gz .gzc [data-act="card"]'); await p.waitForSelector('.modal [data-act="plog"]', { timeout: 3000 }).catch(() => {}); await p.click('.modal [data-act="plog"]').catch(() => {}); await p.waitForSelector('.modal .pllines', { timeout: 3000 }).catch(() => {});
    await p.screenshot({ path: '/tmp/plog.png' }).catch(() => {});
    ok('fiche : le journal des points, quatre lignes, le total et le retour à la fiche', await p.locator('.modal .pllines li:not(.day)').count() === 4 && /89 points/.test(await p.locator('.modal').innerText()) && await p.locator('.modal [data-act="card"]').count() === 1); await p.locator('.modal > button.btn.sec').click();
    await p.click('[data-act="ranks"]'); await p.waitForSelector('.modal .rank', { timeout: 3000 }).catch(() => {});
    ok('classement : une ligne par joueur, ouvert depuis la gazette', await p.locator('.modal .rank').count() === N); await p.locator('.modal > button.btn.sec').click();
    await p.click('#courList .house'); await p.waitForSelector('.modal .rank', { timeout: 3000 }).catch(() => {});
    ok('maisons : toucher une maison montre ses membres', await p.locator('.modal .rank').count() === db.players.filter(x => x.h === 0).length && /dévoilé à la cérémonie/.test(await p.locator('.modal').innerText()) && !/Moyenne/.test(await p.locator('.modal').innerText()));
    ok('maisons : scores des corporations cachés jusqu\'à la cérémonie', (await p.locator('#courList .houses .house b').allInnerTexts()).every(t => t === '?'));
    await p.fill('#hpwhy', 'a rangé la cuisine'); await p.click('[data-act="hpgive"][data-d="2"]'); await p.waitForTimeout(600);
    ok('maisons : un donneur désigné donne des points depuis la fiche de la maison', (db.hp || []).length === 1 && db.hp[0].p_delta === 2 && db.hp[0].p_house === 0 && await p.locator('.modal').count() === 0);

    await tab('photo'); await p.waitForSelector('#alerts .card.alert', { timeout: 5000 }).catch(() => {});
    ok('photo : la demande de confirmation s\'affiche', /t'a tagué/.test(await p.locator('#alerts').innerText()));
    await p.waitForSelector('#alerts img.shot', { timeout: 5000 }).catch(() => {});
    ok('photo : la vignette de la photo à confirmer arrive, demandée à part', await p.locator('#alerts img.shot').count() === 1);
    await p.waitForTimeout(400); await tab('cour'); await tab('photo'); await p.waitForTimeout(400);
    ok('photo : la vignette n\'est demandée qu\'une fois', db.photoThumbCalls === 1, db.photoThumbCalls + ' appels');
    await tab('quiz'); await p.waitForSelector('#boulier canvas', { timeout: 8000 }).catch(() => {});
    ok('quiz : la bourse (2 écus sur 3) et le boulier en 3D, aucune question tirée d\'office', await p.locator('#boulier canvas').count() === 1 && await p.locator('.ecus i.on').count() === 2 && await p.locator('.ecus i').count() === 3 && await p.locator('#view .qzvote .face').count() === 0 && !db.calls.quiz_next, String(db.calls.quiz_next || 0) + ' appel');
    const tq = Date.now(); await p.click('[data-act="qzdraw"]'); await p.waitForSelector('#view .qzvote .face', { timeout: 14000 }).catch(() => {}); const spun = Date.now() - tq;
    ok('quiz : le globe tourne, une boule sort, le billet se déplie, puis la question arrive', spun > 4500 && spun < 10000, spun + ' ms');
    ok('quiz : le billet reste à l\'écran, quatre têtes posées dessus', await p.locator('#view .qzvote .face').count() === 4 && await p.locator('#boulier canvas').count() === 1 && await p.locator('#view .card .faces').count() === 0);
    await p.click('#view .qzvote .face >> nth=0'); await p.waitForSelector('[data-act="qznext"]', { timeout: 5000 }).catch(() => {});
    ok('quiz : on vote sur le billet, le verdict s\'affiche dessous et le billet ne bouge pas', await p.locator('#view .qzvote .face.good').count() === 1 && await p.locator('#boulier canvas').count() === 1 && await p.locator('.qzres').count() === 1);
    await tab('defi');
    ok('défi : l\'invitation reçue et le formulaire', /te lance un défi/.test(await p.locator('#alerts').innerText()) && await p.locator('[data-act="dfsend"]').count() === 1);
    await tab('galerie'); await p.waitForSelector('#view figure', { timeout: 5000 }).catch(() => {});
    ok('galerie : les photos validées', await p.locator('#view figure').count() === 3);
    await tab('admin'); await p.waitForSelector('#admroot', { timeout: 8000 }).catch(() => {});
    ok('admin : cinq sous-onglets, « En direct » ouvert d\'abord', await p.locator('.admnav button').count() === 5 && await p.locator('.admnav button.on').innerText().then(t => /En direct/.test(t)) && await p.locator('#hpreason').count() === 1 && await p.locator('#asks').count() === 0);
    const seen = [], spa = await spill(p); for (const k of ['gossip', 'setup', 'players', 'final']) { await p.click(`.admnav [data-s="${k}"]`); seen.push((await p.locator('#admroot h3').allInnerTexts()).join(' | ')); spa.push(...(await spill(p)).map(x => k + ' : ' + x)); }
    ok('admin, écran étroit : aucun bouton ne dépasse dans les cinq sous-onglets', !spa.length, spa.join(' | '));
    ok('admin : chaque sous-onglet a ses cartes (récolte, liens, joueurs, cérémonie)', /Récolte/.test(seen[0]) && /Liens personnels/.test(seen[1]) && /Parchemins/.test(seen[1]) && seen[2].includes(`Joueurs (${N})`) && /Santé/.test(seen[2]) && /Cérémonie/.test(seen[3]), seen.map(x => x.split(' | ').length).join(' + ') + ' cartes');
    await p.click('.admnav [data-s="players"]'); await p.locator('details.pl summary').first().click(); await p.locator('details.pl [data-act="admin2"]').first().click(); await p.waitForTimeout(500);
    ok('admin : sortir un joueur des murs', (db.pres || []).some(a => a.p_action === 'set' && a.p_arg.in === false));
    await p.click('.admnav [data-s="players"]'); ok('admin : la page se charge avec la liste des joueurs', (await p.locator('#admroot').innerText().catch(() => '')).includes(`Joueurs (${N})`));

    // Blind test, pendant un morceau : le champ de réponse doit être là tout de suite, et le compte à rebours doit descendre.
    await tab('bt'); await p.waitForSelector('#btin', { timeout: 8000 }).catch(() => {});
    const m = await p.evaluate(() => window.__m), wait = m.input && m.view ? Math.round(m.input - m.view) : -1;
    ok('blind test : le champ de réponse arrive en moins d\'une seconde', wait >= 0 && wait < 1000, wait + ' ms');
    await p.waitForFunction(() => { const b = document.querySelector('#btbar'); return b && b.style.width; }, null, { timeout: 3000 }).catch(() => {});
    const w1 = await p.evaluate(() => parseFloat(document.querySelector('#btbar').style.width) || 0); await p.waitForTimeout(1500);
    const w2 = await p.evaluate(() => parseFloat(document.querySelector('#btbar').style.width) || 0), left = await p.locator('#btleft').innerText();
    ok('blind test : le compte à rebours descend', w1 > 0 && w2 > 0 && w2 < w1 && /^\d+ s$/.test(left), `${w1} % puis ${w2} %, « ${left} »`);
    const c0 = db.calls.bt_state || 0; await p.waitForTimeout(3100); const perS = ((db.calls.bt_state || 0) - c0) / 3.1;
    ok('blind test : un appel par seconde pendant un morceau', perS > 0.6 && perS < 1.5, perS.toFixed(2) + ' par seconde');

    // La cour 3D : elle se charge, et le nombre de passes de dessin reste sous le budget.
    await tab('cour');
    const st = await p.waitForFunction(() => { const c = window.__evp && window.__evp.cour, s = c && c.stats(); return s && s.calls > 0 ? s : null; }, null, { timeout: 45000 }).then(h => h.jsonValue()).catch(() => null);
    ok('cour 3D : la scène se charge et se dessine', !!st);
    // Le budget : les corps des pantins sont dessinés par lots (13 passes pour toute la cour), il reste 2 passes par joueur (tête, étiquette),
    // les tenues des quatre premiers et le décor. La version 19 demandait 1 100 passes pour 29 joueurs.
    const budget = 150 + 2 * N;
    if (st) ok(`cour 3D : passes de dessin sous le budget (${budget} pour ${N} joueurs)`, st.calls <= budget, `${st.calls} passes, ${st.tris} triangles`);
    if (st) {   // la foule est posée et mesurée dans le même geste : le rafraîchissement du jeu la vide (le faux château n'a pas de village), et la mesure prise 900 ms plus tard tombait parfois après
      const [s1, s2] = await p.evaluate(async () => { const c = window.__evp.cour, L = Array.from({ length: 60 }, (x, i) => ({ id: 'v' + i, p: 'Villageois ' + i, r: 'plebe' })), a = c.stats(); let b = a;
        for (let k = 0; k < 15; k++) { c.village(L); await new Promise(r => setTimeout(r, 200)); b = c.stats(); if (b.tris > a.tris) break; } return [a, b]; });
      ok('foule du village : 60 inscrits (28 dessinés, membres, torches, prénoms) ne coûtent que 4 passes de dessin', s2.calls - s1.calls <= 4 && s2.calls - s1.calls >= 1 && s2.calls <= budget && s2.tris > s1.tris, `${s1.calls} puis ${s2.calls} passes, ${s2.tris} triangles`);
      ok('foule du village : elle acclame à la demande, et plus fort si on insiste', await p.evaluate(() => { const c = window.__evp.cour; c.village(Array.from({ length: 9 }, (x, i) => ({ id: 'w' + i, p: 'Villageois ' + i, r: 'plebe' }))); return c.cheer() > 0 && c.cheer() > 0.6; })); }
    // Toucher un pantin ouvre sa carte : on balaie le bas de l'image jusqu'à en trouver un.
    const box = await p.locator('#cour').boundingBox(); let hit = false;
    for (const fy of [0.62, 0.7, 0.78, 0.86]) { for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      await p.mouse.click(box.x + box.width * fx, box.y + box.height * fy); await p.waitForTimeout(120);
      if (await p.locator('.modal').count()) { hit = true; break; } } if (hit) break; }
    ok('cour 3D : toucher un pantin ouvre sa carte', hit, hit ? (await p.locator('.modal h2').innerText()) : 'aucun pantin sous le doigt');
    if (hit) await p.locator('.modal > button.btn.sec').click();
    if (st) {   // Le miracle (événement temporaire) : l'avis de recherche dans la gazette, la dénonciation en un geste, l'image dans la cour sans faire exploser les passes
      db.miracleImg = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; c.getContext('2d').fillRect(0, 0, 64, 48); return c.toDataURL('image/jpeg', 0.7); });
      db.miracle = { on: true, from: new Date(Date.now() - 60000).toISOString(), until: new Date(Date.now() + 3600000).toISOString(), culprit: db.players[5].id, prenom: db.players[5].p, reason: 'Faux en peinture', pilori: false, open: null };
      await p.evaluate(() => window.__evp.mirSync(true));
      const seen = await p.locator('.avis.wanted').count() === 1 && await p.locator('.avis.wanted .wsvg').count() === 1;
      await p.locator('.avis.wanted [data-act="mirgo"]').click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(400);
      const acc = (db.tr || []).some(a => a.p_action === 'accuse' && a.p_arg.player === db.players[5].id && a.p_arg.reason === 'Faux en peinture');
      await p.waitForTimeout(4500); const s1 = await p.evaluate(() => window.__evp.cour.stats().calls);
      ok(`miracle : avis de recherche dans la gazette, dénonciation en un geste, image et béret dans la cour (${budget + 6} passes au plus)`, seen && acc && s1 > st.calls && s1 <= budget + 6, `avis ${seen}, accusation ${acc}, ${s1} passes`);
      db.miracle = null; await p.evaluate(() => window.__evp.mirSync(true)); await p.waitForTimeout(4500);
      const s2 = await p.evaluate(() => window.__evp.cour.stats().calls);
      ok('miracle éteint : l\'avis disparaît, la cour revient sous son budget', await p.locator('.avis.wanted').count() === 0 && s2 <= budget, `${s2} passes`);
    }
    if (st) {   // Le rapt (événement temporaire) : l'avis de disparition dans la gazette, le pantin du disparu hors de son socle, aucune passe de dessin en plus
      const s0 = await p.evaluate(() => window.__evp.cour.stats().calls);
      db.rapt = { on: true, from: new Date(Date.now() - 60000).toISOString(), until: new Date(Date.now() + 3600000).toISOString(), victim: db.players[5].id, nick: 'Gab' };
      await p.evaluate(() => window.__evp.raptSync(true)); await p.waitForTimeout(3000);
      const avis = await p.locator('.avis.wanted').count() === 1 && /Où est Gab/.test(await p.locator('.avis.wanted').innerText());
      const s1 = await p.evaluate(() => window.__evp.cour.stats().calls);
      ok('rapt : avis de disparition dans la gazette, la cour s\'affole sans passe de dessin en plus', avis && s1 <= s0, `avis ${avis}, ${s0} puis ${s1} passes`);
      db.rapt = null; await p.evaluate(() => window.__evp.raptSync(true)); await p.waitForTimeout(2500);
      const s2 = await p.evaluate(() => window.__evp.cour.stats().calls);
      ok('rapt éteint : l\'avis disparaît, la cour retrouve ses passes', await p.locator('.avis.wanted').count() === 0 && Math.abs(s2 - s0) <= 2, `${s2} passes`);
    }
    ok('jeu : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 2 bis. Les règles (une fois), le Crieur et les indiscrétions
  {
    const errs = [], db = makeDb(8), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111112'); });
    await attach(p, db, { admin: true }, errs); await p.goto(URL0); await p.waitForSelector('#tabs button', { timeout: 20000 }); await p.waitForTimeout(2200);
    ok('règles : sur un téléphone qui n\'a pas fait l\'inscription, la lettre ne vient pas d\'elle-même', await p.locator('#rules').count() === 0);
    await p.evaluate(() => localStorage.setItem('evp_new', '1')); await p.reload(); await p.waitForSelector('#rules', { timeout: 20000 }).catch(() => {});
    ok('règles : à la première entrée, une seule lettre cachetée', await p.locator('#rules .env .seal2').count() === 1 && await p.locator('#rules.open').count() === 0 && await p.locator('#rules.hint').count() === 0);
    await p.waitForTimeout(4300); ok('règles : sans geste pendant 4 secondes, une indication apparaît', await p.locator('#rules.hint').count() === 1 && /Touche le sceau/.test(await p.locator('.rhint').innerText()));
    await p.click('#rules .env'); await p.waitForSelector('#rules.open', { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900);
    const lt = await p.locator('.letter').innerText().catch(() => ''), fits = await p.evaluate(() => { const r = document.querySelector('.letter').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
    ok('règles : le sceau rompu, la lettre se déplie, tient à l\'écran, une ligne par onglet, sans pilori ni secrets ni rumeur', await p.locator('.letter .rl').count() === 5 && await p.locator('.rnav span').count() === 5 && fits && !/pilori|secret|rumeur|écu/i.test(lt) && /corporation/.test(lt), 'tient : ' + fits);
    for (const [w, hh] of [[393, 600], [375, 540], [360, 560]]) { await p.setViewportSize({ width: w, height: hh }); await p.waitForTimeout(250); const vis = await p.evaluate(() => { const b = document.querySelector('#rulesok').getBoundingClientRect(), l = document.querySelector('.letter').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && l.top >= 0 && l.bottom <= innerHeight + 1; }); ok(`règles : « Entrer dans la cour » visible sans défiler sur ${w} × ${hh}`, vis); } await p.setViewportSize({ width: 390, height: 844 });
    await p.click('#rulesok'); ok('règles : montrées une seule fois', await p.locator('#rules').count() === 0 && await p.evaluate(() => localStorage.getItem('evp_rules') === '1'));
    await p.click('#tabs button[data-t="admin"]'); await p.waitForSelector('#admroot #anntxt', { timeout: 8000 }).catch(() => {});
    ok('Crieur coupé : plus de message à relayer sur WhatsApp, seulement « Faire une annonce »', await p.locator('#admroot #anntxt').count() === 1 && await p.locator('textarea[id^="cri"]').count() === 0 && !/à crier/.test(await p.locator('#gz').innerText().catch(() => '')));
    await p.click('.admnav [data-s="gossip"]'); await p.waitForSelector('#gossip', { timeout: 8000 }).catch(() => {});
    ok('billets : scellés par défaut dans l\'admin, lisibles et modifiables sur demande', await p.locator('#gqueue .log').count() === 1 && await p.locator('#gq9').getAttribute('type') === 'hidden' && /Billet scellé/.test(await p.locator('#gqueue').innerText()));
    await p.click('[data-act="blindtog"]'); await p.waitForSelector('#gq9[type="text"]');
    await p.fill('#gq9', 'a déjà chanté dans le métro.'); await p.click('[data-act="gosok"]'); await p.waitForTimeout(400);
    ok('billets : approuver envoie le texte corrigé', (db.adm || []).some(a => a.p_action === 'gossip_ok' && a.p_arg.id === 9 && /déjà chanté/.test(a.p_arg.txt)));
    ok('récolte : un bloc par personne interrogée, une ligne par invité, le compte par état', await p.locator('#asks .askg').count() === 2 && await p.locator('#asks .askt tr').count() === 3 && /À envoyer 1 · En attente 1 · Reçues 1/.test(await p.locator('#asks').innerText()));
    const wa = await p.evaluate(() => { let u = ''; const o = window.open; window.open = x => { u = x; return null; }; document.querySelector('[data-act="askwa"]').click(); window.open = o; return u; }); await p.waitForTimeout(500);
    ok('récolte : le lien WhatsApp vise son numéro, avec le message à son prénom et sur le bon invité', wa.startsWith('https://wa.me/33612345678?text=') && decodeURIComponent(wa).includes('Hello Tante') && decodeURIComponent(wa).includes(db.players[2].p) && !decodeURIComponent(wa).includes(db.players[3].p) && (db.adm || []).some(a => a.p_action === 'ask_sent' && a.p_arg.informant === 'Tante Zoé'), decodeURIComponent(wa).slice(0, 90));
    await p.fill('#ans2', 'a déjà chanté dans le métro.'); await p.click('[data-act="askkeep"][data-id="2"]'); await p.waitForTimeout(500);
    ok('récolte : la réponse collée est gardée comme indiscrétion', (db.adm || []).some(a => a.p_action === 'ask_keep' && a.p_arg.id === 2 && /métro/.test(a.p_arg.txt)));
    await p.selectOption('#askwho', { index: 3 }); await p.locator('.chip.pick').nth(0).click(); await p.locator('.chip.pick').nth(1).click(); await p.click('[data-act="askadd"]'); await p.waitForTimeout(500);
    const add = (db.adm || []).find(a => a.p_action === 'ask_add');
    ok('récolte : interroger un invité sur deux autres, il est noté comme invité (donc écarté du quiz sur ses réponses)', !!add && add.p_arg.guest === db.players[2].p && add.p_arg.informant === db.players[2].p && add.p_arg.subjects.length === 2, JSON.stringify(add && add.p_arg));
    await p.selectOption('#goswho', { index: 2 }); await p.fill('#gostxt', 'a déjà raté un train pour finir un dessert.'); await p.fill('#gossrc', 'sa sœur'); await p.click('[data-act="gosadd"]'); await p.waitForTimeout(500);
    ok('indiscrétions : la phrase part au château avec sa source, la liste montre celles déjà gardées', (db.adm || []).some(a => a.p_action === 'gossip_add' && a.p_arg.source === 'sa sœur') && /baignoire/.test(await p.locator('#gossip').innerText()));

    ok('règles, Crieur, indiscrétions : aucune erreur', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 2 ter. Photo à plusieurs, insigne de corporation, objets portés, tomates, file d'attente
  {
    const errs = [], db = makeDb(9, { pilori: true, loot: true, badges: [1] }), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111113'); localStorage.setItem('evp_rules', '1'); });
    await attach(p, db, { admin: false }, errs); await p.goto(URL0); await p.waitForSelector('#tabs button', { timeout: 20000 });
    await p.click('#tabs button[data-t="photo"]'); await p.waitForSelector('.phin', { state: 'attached' });
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
    await p.locator('.phin').first().setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: png }); await p.waitForSelector('[data-act="phall"]', { timeout: 5000 }).catch(() => {});
    ok('photo : les invités sont rangés par corporation, un bouton par corporation', await p.locator('.phh').count() === 4 && await p.locator('[data-act="phall"]').count() === 4 && /Envoyer mon selfie/.test(await p.locator('[data-act="phsend"]').innerText()));
    const inH1 = db.players.filter((x, i) => i && x.h === 1).length; await p.locator('[data-act="phall"][data-h="1"]').click();
    ok('photo : le bouton coche toute la corporation', await p.locator('.phh .face.on').count() === inH1 && new RegExp(`${inH1 + 1} sur la photo`).test(await p.locator('[data-act="phsend"]').innerText()), `${inH1} attendus`);
    await p.locator('[data-act="phall"][data-h="2"]').click(); await p.locator('[data-act="phall"][data-h="3"]').click(); const big = await p.locator('.phh .face.on').count();
    await p.click('[data-act="phsend"]'); await p.waitForTimeout(600);
    ok('photo : aucune limite de taille, la liste part au château', big >= 6 && (db.ph || []).length === 1 && db.ph[0].p_members.length === big, big + ' personnes cochées');
    await p.click('#tabs button[data-t="cour"]'); await p.click('[data-act="ranks"]'); await p.waitForSelector('.modal .rank');
    const withB = await p.locator('.modal .rank svg.emb').count();
    ok('insigne : les membres d\'une corporation photographiée au complet le portent au classement', withB === db.players.filter(x => x.h === 1).length, withB + ' insignes');
    await p.locator(`.modal .rank[data-id="${db.players[2].id}"]`).click(); await p.waitForTimeout(400);
    ok('objets : la fiche d\'un joueur dit ce qu\'il porte', await p.locator('.modal .pk').count() >= 2 && /Destrier[\s\S]*Faucon/.test(await p.locator('.modal').last().innerText()));
    await p.locator('.modal > button.btn.sec').last().click(); await p.waitForTimeout(300); if (!await p.locator('.modal .rank').count()) { await p.click('[data-act="ranks"]'); await p.waitForSelector('.modal .rank'); }
    await p.locator(`.modal .rank[data-id="${db.players[6].id}"]`).click(); await p.waitForSelector('[data-act="tomato"]', { timeout: 3000 }).catch(() => {});
    await p.locator('[data-act="tomato"]').click().catch(() => {}); await p.waitForTimeout(500);
    ok('pilori : la tomate part sur le joueur puni', (db.tom || []).length === 1 && db.tom[0].p_player === db.players[6].id);
    ok('photo, insigne, objets, tomate : aucune erreur', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
    { const dbr = makeDb(8), cr = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), pr = await cr.newPage(), er = []; dbr.rumor = { st: 'open' };
      await cr.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111116'); localStorage.setItem('evp_rules', '1'); });
      await attach(pr, dbr, { admin: false }, er); await pr.goto(URL0); await pr.waitForSelector('.avis.rum', { timeout: 20000 }).catch(() => {});
      ok('rumeur : quatre suspects et « quelqu\'un d\'autre », les voix visibles', await pr.locator('.avis.rum button.bopt').count() === 5 && (await pr.locator('.avis.rum .bopt small').allInnerTexts()).join(',') === '0,2,0,0,1' && /On murmure que quelqu.un, ici, a déjà dormi/.test((await pr.locator('.avis.rum').innerText()).replace(/\u00a0/g, ' ')));
      await pr.locator('.avis.rum button.bopt').nth(1).click(); await pr.waitForTimeout(700);
      ok('rumeur : un vote part, puis plus de bouton', (dbr.rum || []).length === 1 && dbr.rum[0].p_arg.choice === dbr.players[2].id && await pr.locator('.avis.rum button.bopt').count() === 0 && await pr.locator('.avis.rum .bopt.on').count() === 1);
      dbr.rumor.st = 'found'; await pr.reload(); await pr.waitForSelector('#gz .gzs', { timeout: 20000 }).catch(() => {}); await pr.waitForTimeout(1500);
      ok('rumeur : finie, elle quitte la gazette', await pr.locator('#gz').count() === 1 && await pr.locator('.avis.rum').count() === 0 && !er.length, er.join(' | ')); await cr.close(); }
    { // présence : hors les murs, pont-levis, départ
      const dv = makeDb(8), cv = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), v = await cv.newPage(), ev = []; dv.out = true;
      await cv.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111117'); });
      await attach(v, dv, { admin: false }, ev); await v.goto(URL0); await v.waitForSelector('#tabs button', { timeout: 20000 }); await v.waitForTimeout(1600);
      ok('hors les murs : la cour et la galerie seulement, « Au village », pas de règles du jeu', await v.locator('#tabs button').count() === 2 && /Au village/.test(await v.locator('#top').innerText()) && await v.locator('#rules').count() === 0);
      await v.goto(URL0 + '#pont=abcdef0123'); await v.reload(); await v.waitForSelector('#tabs button[data-t="quiz"]', { timeout: 20000 }).catch(() => {});
      ok('pont-levis : le scan fait entrer, le jeu complet s\'ouvre', (dv.pres || []).length === 1 && dv.pres[0].p_action === 'enter' && dv.pres[0].p_arg.code === 'abcdef0123' && await v.locator('#tabs button').count() >= 5 && !/Au village/.test(await v.locator('#top').innerText()));
      await v.evaluate(() => { localStorage.setItem('evp_rules', '1'); const r = document.querySelector('#rules'); if (r) r.remove(); }); await v.click('#top'); await v.waitForSelector('[data-hold="logout"]', { timeout: 5000 }).catch(() => {});
      ok('départ : plus de bouton « Quitter le château », c\'est David qui fait sortir', await v.locator('[data-hold="leave"]').count() === 0 && await v.locator('[data-hold="logout"]').count() === 1 && dv.pres.length === 1 && !ev.length, ev.join(' | ')); await cv.close();
      const dp = makeDb(8), cp = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), pp = await cp.newPage(), ep = []; dp.out = true; dp.role = 'plebe';
      await cp.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111118'); });
      await attach(pp, dp, { admin: false }, ep); await pp.goto(URL0 + '#pont=abcdef0123'); await pp.waitForSelector('#tabs button', { timeout: 20000 }); await pp.waitForTimeout(1500);
      ok('village, écran étroit : aucun bouton ne dépasse', !(await spill(pp)).length, (await spill(pp)).join(' | '));
      ok('plèbe : ses deniers en tête, le choix du champion', /12\s*deniers/.test(await pp.locator('#top').innerText()) && await pp.locator('.vg [data-act="champ"]').count() >= 5);
      ok('plèbe : l\'enjeu du champion est dit au moment du choix', /te rapporte un denier/.test(await pp.locator('.vg .vgwhy').innerText().catch(() => '')));
      await pp.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'egg'; b.dataset.e = 'orion'; b.id = 'eggt'; b.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; b.textContent = 'x'; document.body.appendChild(b); }); await pp.click('#eggt'); await pp.waitForSelector('.modal', { timeout: 4000 }).catch(() => {});
      ok('hors les murs : un secret trouvé vaut un bravo et son explication, sans refus', /Bravo, tu as percé un des mystères du château/.test(await pp.locator('.modal').last().innerText().catch(() => '')) && /Orion/.test(await pp.locator('.modal').last().innerText().catch(() => '')) && !/hors les murs|point/i.test(await pp.locator('.modal').last().innerText().catch(() => '')));
      await pp.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); const b = document.getElementById('eggt'); if (b) b.remove(); });
      await pp.locator('.vg [data-act="champ"]').nth(2).click(); await pp.waitForTimeout(700);
      ok('plèbe : le champion est choisi, un seul changement reste proposé', (dp.vil || []).some(a => a.p_action === 'champion' && !!a.p_arg.player) && await pp.locator('.vg [data-act="champmore"]').count() === 1 && await pp.locator('.vg [data-act="champ"]').count() === 0);
      const bx = pp.locator('.avis[data-bet] [data-act="vbet"]'); if (await bx.count()) { await pp.locator('[data-act="vstake"][data-n="5"]').first().click(); await pp.locator('.avis[data-bet] [data-act="vbet"]').first().click(); await pp.waitForTimeout(600); }
      ok('plèbe : pari en deniers, dans la caisse du village', (dp.vil || []).some(a => a.p_action === 'bet' && a.p_arg.stake === 5) && !(dp.calls.bet), JSON.stringify((dp.vil || []).map(a => a.p_action)));
      await pp.click('[data-act="spellopen"]'); await pp.click('[data-act="spellkind"][data-k="poule"]'); await pp.locator('.modal [data-act="spellgo"]').first().click(); await pp.waitForTimeout(700);
      ok('sorcière : un sort au choix sur un joueur des murs, puis le chaudron refroidit', (dp.vil || []).some(a => a.p_action === 'spell' && a.p_arg.kind === 'poule' && !!a.p_arg.player) && await pp.locator('[data-act="spellopen"]').count() === 0);
      ok('plèbe : pas de corporation en tête, deux onglets, pas de règles', !/Salmons|Cookies|Kbis|Ultrasons/.test(await pp.locator('#top').innerText()) && await pp.locator('#tabs button').count() === 2 && await pp.locator('#rules').count() === 0 && !ep.length, ep.join(' | ')); await cp.close(); }
    { // confessionnal : l'accueil ne se termine qu'après un premier billet
      const dc = makeDb(8), cc = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), c = await cc.newPage(), ec = []; dc.billets = 0;
      await cc.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111119'); localStorage.setItem('evp_rules', '1'); });
      await attach(c, dc, { admin: false }, ec); await c.goto(URL0); await c.waitForSelector('#confess .cfcard', { timeout: 20000 }).catch(() => {});
      ok('confessionnal : l\'enjeu est expliqué, rien ne dépasse', /deviendra une rumeur/.test(await c.locator('.cfwhy').innerText().catch(() => '')) && !(await spill(c)).length, (await spill(c)).join(' | '));
      ok('confessionnal : il s\'ouvre tout seul, avec la commande du château, et « Continuer » attend un billet', await c.locator('#confess .cfcard').count() === 1 && await c.locator('[data-act="cfdone"]').isDisabled() && await c.locator('[data-act="cfmotus"]').count() === 1 && /Quelqu.un, ici,/.test(await c.locator('#confess .cfcard').innerText()));
      await c.fill('#confess textarea', 'a déjà dormi dans une baignoire.'); await c.click('[data-act="cfsend"]'); await c.waitForSelector('#confess .cfcard.done', { timeout: 5000 }).catch(() => {});
      ok('confessionnal : le billet part, la commande est cochée', (dc.cf || []).some(a => a.p_action === 'send' && a.p_arg.subject === dc.players[3].p && /baignoire/.test(a.p_arg.txt)) && await c.locator('#confess .cfcard.done').count() === 1 && !(await c.locator('[data-act="cfdone"]').isDisabled()));
      ok('confessionnal : à l\'accueil, trois têtes proposées au plus', await c.locator('.cfsug .cfp').count() === 3);
      await c.click('[data-act="cfmore"]'); await c.locator('.cfp').first().click(); const extra = await c.locator('#confess .cfcard:not(.done)').count();
      await c.fill('#confess .cfcard:not(.done) textarea', 'a raté trois fois son permis.'); await c.click('#confess .cfcard:not(.done) [data-act="cfsend"]'); await c.waitForFunction(() => document.querySelectorAll('#confess .cfcard.done').length === 2, null, { timeout: 5000 }).catch(() => {});
      ok('confessionnal : à l\'accueil, deux billets au plus, puis seulement « Continuer »', await c.locator('#confess .cfcard.done').count() === 2 && await c.locator('#confess .cfcard:not(.done)').count() === 0 && await c.locator('.cfsug .cfp, [data-act="cfmore"]').count() === 0 && !(await c.locator('[data-act="cfdone"]').isDisabled()));
      await c.click('[data-act="cfdone"]'); await c.waitForTimeout(300);
      ok('confessionnal : « Un autre ? » ajoute un sujet au choix, « Continuer » referme', extra === 1 && await c.locator('#confess').count() === 0 && !ec.length, ec.join(' | ')); await cc.close(); }
    { // les compétences des objets : faucon et chope depuis sa fiche, lance au défi
      const dk = makeDb(8); dk.perks = { 2: 2, 5: 1, 8: 1 }; dk.players[0].it = [2, 5, 8]; dk.spare = [3];
      const ck = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), kp = await ck.newPage(), ek = [];
      await ck.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111120'); localStorage.setItem('evp_rules', '1'); });
      await attach(kp, dk, { admin: false }, ek); await kp.goto(URL0); await kp.waitForSelector('#tabs button', { timeout: 20000 });
      await kp.click('#top'); await kp.waitForSelector('[data-act="pkfalcon"]', { timeout: 5000 }).catch(() => {});
      const sk = await spill(kp); await kp.click('[data-act="pkfalcon"]'); await kp.fill('#pkf', 'Apéro au salon'); await kp.click('[data-act="pkfalcongo"]'); await kp.waitForTimeout(500);
      await kp.click('#top'); await kp.click('[data-act="pkmug"]'); await kp.locator('.modal .face[data-act="pkmugto"]').first().click(); await kp.fill('#pkd', 'un spritz'); await kp.click('[data-act="pkmuggo"]'); await kp.waitForTimeout(500);
      await kp.click('#top'); const mugOpen = await kp.locator('[data-act="pkmugok"]').count(); await kp.click('[data-act="pkmugno"]'); await kp.waitForTimeout(400);
      await kp.click('#top'); await kp.click('[data-act="pkgive"]'); await kp.locator('.modal .face[data-act="pkpick"]').first().click(); await kp.click('[data-act="pkpickgo"]'); await kp.waitForTimeout(400); const gv = (dk.pk || []).find(x => x.p_action === 'give');
      ok('objets : un objet trouvé en trop s\'offre à un joueur depuis sa fiche', !!gv && gv.p_arg.n === 3 && !!gv.p_arg.player, JSON.stringify(gv || null)); await kp.locator('.modal > button.btn.sec').last().click().catch(() => {});
      await kp.click('#tabs button[data-t="defi"]'); const lanceBtn = await kp.locator('[data-act="dflance"]').count(); await kp.click('[data-act="dflance"]'); const lbl = await kp.locator('[data-act="dfsend"]').innerText();
      const acts = (dk.pk || []).map(x => x.p_action).join(',');
      ok('objets : faucon, chope (demande puis verdict) depuis sa fiche, lance qui triple la mise affichée', !sk.length && acts === 'falcon,mug,mug_done,give' && dk.pk[0].p_arg.txt === 'Apéro au salon' && dk.pk[1].p_arg.drink === 'un spritz' && dk.pk[2].p_arg.ok === false && mugOpen === 1 && lanceBtn === 1 && /mise 30/.test(lbl) && !ek.length, JSON.stringify([sk, acts, mugOpen, lanceBtn, lbl, ek])); await ck.close(); }
    { // l'embauche : le contrat, le sceau, la signature
      const dh = makeDb(8), ch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), hp = await ch.newPage(), eh = [];
      await ch.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111120'); localStorage.setItem('evp_rules', '1'); });
      await attach(hp, dh, { admin: false }, eh); await hp.goto(URL0); await hp.waitForSelector('#tabs button', { timeout: 20000 });
      const sp = []; for (const t of ['cour', 'photo', 'quiz', 'defi', 'galerie']) { await hp.click(`#tabs button[data-t="${t}"]`); await hp.waitForTimeout(500); sp.push(...(await spill(hp)).map(x => t + ' : ' + x)); }
      await hp.click('#tabs button[data-t="cour"]'); await hp.click('#top'); await hp.waitForSelector('#account'); sp.push(...(await spill(hp)).map(x => 'fiche : ' + x));
      ok('écran étroit (390 px) : aucun bouton ne dépasse, dans les cinq onglets et dans sa fiche', !sp.length, sp.join(' | ')); const hb = await hp.locator('.modal [data-hold="logout"]').count(); if (hb) await hp.click('.modal [data-hold="logout"]'); ok('fiche : un appui court sur « Me déconnecter » ne referme pas la fiche', hb === 1 && await hp.locator('.modal #account').count() === 1); await hp.locator('.modal > button.btn.sec').last().click().catch(() => {}); await hp.click('#top'); await hp.click('[data-act="contract"]'); await hp.waitForSelector('.reveal.hire.landed', { timeout: 5000 }).catch(() => {});
      const txt = (await hp.locator('.contrat').innerText().catch(() => '')).replace(/\u00a0/g, ' ');
      ok('embauche : contrat à son nom, poste tiré de ses réponses, corporation scellée', /Contrat à durée indéterminée/.test(txt) && txt.includes(dh.players[0].p) && /Poste : /.test(txt) && /Corp\./.test(txt) && await hp.locator('.hseal').count() === 1, JSON.stringify([/Contrat à durée indéterminée/.test(txt), txt.includes(dh.players[0].p), /Poste : /.test(txt), /Corp\\./.test(txt), txt.slice(0, 40)]));
      await hp.locator('.hseal').click(); await hp.waitForTimeout(700); const still = await hp.locator('.reveal.hire.stamping').count(); await hp.waitForTimeout(2600);
      ok('embauche : un appui sur la cire, le tampon frappe le sceau, le contrat se referme', still === 1 && await hp.locator('.reveal.hire').count() === 0 && !eh.length, eh.join(' | ')); await ch.close(); }
    const db2 = makeDb(6, { wait: { n: 3, h: [true, true, true, false] } }), c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), q = await c2.newPage(), e2 = [];
    await c2.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111114'); localStorage.setItem('evp_rules', '1'); });
    await attach(q, db2, { admin: false }, e2); await q.goto(URL0); await q.waitForSelector('#wait', { timeout: 20000 }).catch(() => {});
    ok('ouverture : tant qu\'il manque du monde, la file d\'attente couvre le jeu', await q.locator('#wait .queue i.in').count() === 3 && await q.locator('#wait .house.off').count() === 1 && /3 dans la file/.test((await q.locator('#wait').innerText()).replace(/ /g, ' ')) && !e2.length, e2.join(' | '));
    await c2.close();
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), a3 = await c3.newPage();
    await c3.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111115'); localStorage.setItem('evp_rules', '1'); });
    await attach(a3, db2, { admin: true }, []); await a3.goto(URL0); await a3.waitForSelector('#tabs button', { timeout: 20000 }); await a3.waitForTimeout(600);
    ok('ouverture : l\'admin, lui, entre quand même', await a3.locator('#wait').count() === 0); await c3.close();
  }
  // 3. La répétition générale : six vrais joueurs, la cour complétée à 29 par des pantins inventés (…/?foule=29)
  {
    const errs = [], db = makeDb(6), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); });
    await attach(p, db, { admin: false }, errs); await p.goto(URL0 + '?foule=29'); await p.waitForSelector('#tabs button', { timeout: 20000 });
    await p.waitForFunction(() => /ms entre deux images/.test((document.querySelector('#foule') || {}).textContent || ''), null, { timeout: 45000 }).catch(() => {});
    const txt = await p.locator('#foule').innerText().catch(() => ''), st = await p.evaluate(() => { const c = window.__evp && window.__evp.cour; return c ? c.stats() : null; });
    ok('répétition : ?foule=29 complète la cour à 29 pantins et affiche la mesure', !!st && st.pup === 29 && /29 pantins · \d+ ms entre deux images/.test(txt), txt);
    await p.click('[data-act="ranks"]'); await p.waitForSelector('.modal .rank', { timeout: 3000 }).catch(() => {});
    ok('répétition : le classement ne montre que les vrais joueurs', await p.locator('.modal .rank').count() === 6); await p.locator('.modal > button.btn.sec').click();
    await p.click('#courList .house'); await p.waitForSelector('.modal'); ok('maisons : un joueur ordinaire ne voit aucun bouton de points', await p.locator('[data-act="hpgive"]').count() === 0); await p.locator('.modal > button.btn.sec').click();
    ok('répétition : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
} catch (e) { fails++; out.push('ÉCHEC essai interrompu : ' + String(e && e.message || e).split('\n')[0]); }
await browser.close(); site.close();
console.log(out.join('\n'));
console.log(`${fails ? 'ÉCHEC' : 'OK  '} ${out.length - fails} vérifications sur ${out.length} en ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fails ? 1 : 0);
