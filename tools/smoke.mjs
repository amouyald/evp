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
const ok = (name, cond, extra = '') => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'ÉCHEC ') + name + (extra ? ' : ' + extra : '')); };
const browser = await launch();
const t0 = Date.now();
try {
  // 1. L'accueil, sans être connecté
  {
    const errs = [], db = makeDb(N), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }), p = await ctx.newPage();
    await attach(p, db, { admin: false }, errs); await p.goto(URL0); await p.waitForSelector('.pcard', { timeout: 20000 });
    ok('accueil : un portrait par invité', await p.locator('.pcard').count() === N, (await p.locator('.pcard').count()) + ' sur ' + N);
    ok('accueil : les inscrits sont marqués', await p.locator('.pcard small').count() === 5);
    await p.locator('.pcard:not(:has(small))').first().click(); await p.waitForSelector('#pin', { timeout: 5000 }).catch(() => {});
    ok('accueil : toucher un portrait libre demande un code', await p.locator('#pin').count() === 1);
    ok('accueil : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 2. Le jeu, connecté (un admin, pour voir tous les onglets)
  {
    const errs = [], db = makeDb(N), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => {
      localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); window.__m = {};
      new MutationObserver(() => { const n = performance.now(), m = window.__m; if (!m.view && document.querySelector('#btv')) m.view = n; if (!m.input && document.querySelector('#btin')) m.input = n; }).observe(document, { childList: true, subtree: true });
    });
    await attach(p, db, { admin: true }, errs); await p.goto(URL0); await p.waitForSelector('#tabs button', { timeout: 20000 });
    const me = db.players[0], tab = async t => { await p.click(`#tabs button[data-t="${t}"]`); };
    ok('en-tête : prénom et score du joueur', (await p.locator('#top').innerText()).includes(me.p) && (await p.locator('#top .sc').innerText()).includes(String(me.s)));
    ok('onglets : cour, photo, quiz, défi, galerie, blind, admin', await p.locator('#tabs button').count() === 7, String(await p.locator('#tabs button').count()));
    ok('cour : une ligne de classement par joueur', await p.locator('#courList .rank').count() === N);
    ok('cour : les quatre maisons, un pari ouvert, la gazette', await p.locator('#courList .house').count() === 4 && await p.locator('#courList [data-bet]').count() === 1 && await p.locator('#courList .gaz article').count() === 4);

    await tab('photo'); await p.waitForSelector('#alerts .card.alert', { timeout: 5000 }).catch(() => {});
    ok('photo : la demande de confirmation s\'affiche', /t'a tagué/.test(await p.locator('#alerts').innerText()));
    await p.waitForSelector('#alerts img.shot', { timeout: 5000 }).catch(() => {});
    ok('photo : la vignette de la photo à confirmer arrive, demandée à part', await p.locator('#alerts img.shot').count() === 1);
    await p.waitForTimeout(400); await tab('cour'); await tab('photo'); await p.waitForTimeout(400);
    ok('photo : la vignette n\'est demandée qu\'une fois', db.photoThumbCalls === 1, db.photoThumbCalls + ' appels');
    await tab('quiz'); await p.waitForSelector('#view .face.big', { timeout: 5000 }).catch(() => {});
    ok('quiz : une question et quatre têtes', await p.locator('#view .face.big').count() === 4);
    await tab('defi');
    ok('défi : l\'invitation reçue et le formulaire', /te lance un défi/.test(await p.locator('#alerts').innerText()) && await p.locator('[data-act="dfsend"]').count() === 1);
    await tab('galerie'); await p.waitForSelector('#view figure', { timeout: 5000 }).catch(() => {});
    ok('galerie : les photos validées', await p.locator('#view figure').count() === 3);
    await tab('admin'); await p.waitForSelector('#admroot', { timeout: 8000 }).catch(() => {});
    ok('admin : la page se charge avec la liste des joueurs', (await p.locator('#admroot').innerText().catch(() => '')).includes(`Joueurs (${N})`));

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
    // Toucher un pantin ouvre sa carte : on balaie le bas de l'image jusqu'à en trouver un.
    const box = await p.locator('#cour').boundingBox(); let hit = false;
    for (const fy of [0.62, 0.7, 0.78, 0.86]) { for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      await p.mouse.click(box.x + box.width * fx, box.y + box.height * fy); await p.waitForTimeout(120);
      if (await p.locator('.modal').count()) { hit = true; break; } } if (hit) break; }
    ok('cour 3D : toucher un pantin ouvre sa carte', hit, hit ? (await p.locator('.modal h2').innerText()) : 'aucun pantin sous le doigt');
    if (hit) await p.locator('.modal > button.btn.sec').click();
    ok('jeu : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
  // 3. La répétition générale : six vrais joueurs, la cour complétée à 29 par des pantins inventés (…/?foule=29)
  {
    const errs = [], db = makeDb(6), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
    await ctx.addInitScript(() => { localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); });
    await attach(p, db, { admin: false }, errs); await p.goto(URL0 + '?foule=29'); await p.waitForSelector('#tabs button', { timeout: 20000 });
    await p.waitForFunction(() => /ms entre deux images/.test((document.querySelector('#foule') || {}).textContent || ''), null, { timeout: 45000 }).catch(() => {});
    const txt = await p.locator('#foule').innerText().catch(() => ''), st = await p.evaluate(() => { const c = window.__evp && window.__evp.cour; return c ? c.stats() : null; });
    ok('répétition : ?foule=29 complète la cour à 29 pantins et affiche la mesure', !!st && st.pup === 29 && /29 pantins · \d+ ms entre deux images/.test(txt), txt);
    ok('répétition : le classement ne montre que les vrais joueurs', await p.locator('#courList .rank').count() === 6);
    ok('répétition : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
} catch (e) { fails++; out.push('ÉCHEC essai interrompu : ' + String(e && e.message || e).split('\n')[0]); }
await browser.close(); site.close();
console.log(out.join('\n'));
console.log(`${fails ? 'ÉCHEC' : 'OK  '} ${out.length - fails} vérifications sur ${out.length} en ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fails ? 1 : 0);
