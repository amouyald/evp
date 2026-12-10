// Vérifications des corrections issues des parcours E2E du 10/12 (ex æquo, gel, dénouement d'une photo, lien d'un autre, cérémonie, heure dorée, quiz, crieur).
// Même faux château que smoke.mjs ; l'état renvoyé est retouché à la volée pour poser chaque situation.   node tools/corrections.mjs
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, uid, JPEG } from './harness.mjs';

const site = await serve(ROOT), URL0 = site.url, out = []; let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'ÉCHEC ') + name + (extra ? ' : ' + extra : '')); };
const browser = await launch();
// Une page connectée, dont l'état passe par « mut » (une fonction sérialisée) avant d'arriver au jeu.
async function open(mut, { admin = false, hash = '', store = {}, dbOpt = {}, n = 12, shot = '' } = {}) {
  const errs = [], db = makeDb(n, dbOpt), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage();
  await ctx.addInitScript(([m, st]) => {
    localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); localStorage.setItem('evp_intro', '1');
    for (const k in st) localStorage.setItem(k, st[k]);
    const mutate = m ? new Function('st', m) : null, f = window.fetch;
    window.fetch = async (...a) => { const r = await f(...a), u = String((a[0] && a[0].url) || a[0]);
      if (mutate && /\/rpc\/state$/.test(u)) { const j = await r.json(); mutate(j); return new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); } return r; };
  }, [mut, store]);
  p.on('dialog', d => d.accept());
  await attach(p, db, { admin }, errs); await p.goto(URL0 + hash); await p.waitForSelector('#top', { timeout: 20000 });
  if (shot) { await p.waitForTimeout(6000); await p.screenshot({ path: shot }); }
  return { p, db, errs, ctx };
}
const txt = (p, sel) => p.locator(sel).innerText().catch(() => '');
const tab = async (p, t) => { await p.click(`#tabs [data-t="${t}"]`); await p.waitForTimeout(500); };
try {
  { // ex æquo : le rang est partagé, et « 1er » s'écrit bien
    const { p, errs, ctx } = await open('st.players[1].s = st.players[0].s; st.players[3].s = st.players[2].s;');
    const top = await txt(p, '#top');
    ok('ex æquo : l\'en-tête dit « 1ᵉʳ ex æquo »', /1ᵉʳ ex æquo sur 12/.test(top), top.replace(/\n/g, ' '));
    await p.evaluate(() => document.querySelector('[data-act="ranks"]').click()); await p.waitForTimeout(400);
    const nums = await p.evaluate(() => [...document.querySelectorAll('.modal .rank i')].slice(0, 5).map(i => i.textContent).join(','));
    ok('ex æquo : le classement numérote 1, 1, 3, 3, 5', nums === '1,1,3,3,5', nums);
    ok('ex æquo : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
  }
  { // sans ex æquo : rien ne change
    const { p, ctx } = await open('');
    const top = await txt(p, '#top'); ok('rang : « 1ᵉʳ sur 12 » sans ex æquo', /1ᵉʳ sur 12/.test(top) && !/æquo/.test(top), top.replace(/\n/g, ' ')); await ctx.close();
  }
  { // gel : chaque écran le dit, plus de formulaire qui refusera
    const { p, errs, ctx } = await open('st.frozen = true;');
    await tab(p, 'photo'); const a = await txt(p, '#view'), ain = await p.locator('#view .phin').count();
    await tab(p, 'quiz'); await p.waitForTimeout(600); const b = await txt(p, '#view'), bbtn = await p.locator('#view [data-act="qzdraw"]').count();
    await tab(p, 'defi'); const c = await txt(p, '#view'), cbtn = await p.locator('#view [data-act="dfsend"]').count();
    ok('gel : Photo, Quiz et Défi disent « Les scores sont figés » et n\'offrent plus de formulaire', [a, b, c].every(t => /Les scores sont figés/.test(t)) && !ain && !bbtn && !cbtn, [ain, bbtn, cbtn].join(','));
    ok('gel : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
  }
  { // sans gel : les formulaires sont là
    const { p, ctx } = await open('');
    await tab(p, 'photo'); const ain = await p.locator('#view .phin').count(); await tab(p, 'defi'); const cbtn = await p.locator('#view [data-act="dfsend"]').count();
    ok('sans gel : les formulaires Photo et Défi sont toujours là', ain === 2 && cbtn === 1, ain + ',' + cbtn); await ctx.close();
  }
  { // dénouement d'une photo : validée avec ses points, ou annulée et par qui
    const { p, errs, ctx } = await open(`const P = st.players, me = st.me.id; st.phres = [{ id: 'a', st: 'valid', g: 20, ids: [me, P[1].id, P[2].id], no: null }, { id: 'b', st: 'refused', g: null, ids: [me, P[3].id], no: P[3].id }, { id: 'c', st: 'refused', g: null, ids: [me, P[4].id], no: me }];`);
    const g = await txt(p, '#view'); await tab(p, 'photo'); const v = await txt(p, '#view');
    ok('photo : la gazette annonce la photo validée et ses points', /Photo avec Brume, Cèdre validée : 20 points pour toi/.test(g.replace(/ /g, ' ')), g.slice(0, 200).replace(/\n/g, ' '));
    ok('photo : l\'onglet Photo dit qui a refusé, et se tait pour celui qui a refusé lui-même', /annulée : Dune a dit ne pas y être/.test(v) && !/Écume/.test(v), v.slice(0, 200).replace(/\n/g, ' '));
    ok('photo : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
  }
  { // lien personnel d'un autre : la session reste, on demande
    const { p, db, errs, ctx } = await open('', { hash: '#k=abcdef0123' }); await p.waitForTimeout(1200);
    ok('son propre lien : rien à demander, le code est retenu', await p.locator('.modal').count() === 0 && await p.evaluate(() => localStorage.getItem('evp_code')) === 'abcdef0123' && !!(await p.evaluate(() => localStorage.getItem('evp_token'))));
    ok('son propre lien : aucune erreur', !errs.length, errs.join(' | ')); void db; await ctx.close();
  }
  { // (suite) le lien d'un autre, sur une page neuve
    const errs = [], db = makeDb(12), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await ctx.newPage(); db.inv = db.players[6];
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); localStorage.setItem('evp_intro', '1'); } });
    await attach(p, db, { admin: false }, errs); await p.goto(URL0 + '#k=abcdef0123'); await p.waitForSelector('.modal', { timeout: 10000 }).catch(() => {});
    const m = await txt(p, '.modal'), tok = await p.evaluate(() => localStorage.getItem('evp_token')), code = await p.evaluate(() => localStorage.getItem('evp_code'));
    ok('lien d\'un autre : le jeu demande, la session est gardée', /Ce lien est celui de Givre/.test(m) && /connecté au nom de Azur/.test(m) && !!tok && tok !== 'null' && !code, m.slice(0, 120).replace(/\n/g, ' ') + ' | ' + tok + ' | ' + code);
    await p.click('[data-act="linkstay"]'); await p.waitForTimeout(400);
    ok('lien d\'un autre : « Rester » referme, on est toujours soi', await p.locator('.modal').count() === 0 && /Azur/.test(await txt(p, '#top')));
    ok('lien d\'un autre : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
  }
  { // cérémonie : photo en grand, titre insécable, ex æquo au podium, « Suivant » éteint à la fin
    const { p, db, errs, ctx } = await open(`st.cer = { step: 12, n: 20, card: { t: 'photo', pid: '${uid(700)}', thumb: '${JPEG}', ids: [st.players[1].id], val: '1 voix' } };`, { admin: true });
    await p.waitForSelector('#cer .cphoto', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800);
    ok('cérémonie : la photo du week-end demande l\'image en grand', (db.calls.photo_full || 0) >= 1 && /week‑end/.test(await txt(p, '#cer h1')), String(db.calls.photo_full));
    ok('cérémonie : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
    const o = await open(`st.cer = { step: 20, n: 20, card: { t: 'podium', rank: 1, id: st.players[0].id, s: 100, eq: 2 } };`, { admin: true });
    await o.p.waitForSelector('#cer', { timeout: 8000 }).catch(() => {});
    ok('cérémonie : le podium signale les ex æquo, « Suivant » est éteint à la dernière carte', /Ex æquo aux points avec 2 autres joueurs/.test(await txt(o.p, '#cer')) && await o.p.locator('#cer .cnav button[disabled]').count() === 1);
    await o.ctx.close();
  }
  { // heure dorée : la mission annonce le montant doublé
    const { p, ctx } = await open(`st.golden = new Date(Date.now() + 1800000).toISOString();`, { store: { evp_ms: '5' } });
    const g = (await txt(p, '#view')).replace(/ /g, ' '); ok('heure dorée : la mission annonce 20 points, 10 au second essai', /20 points, 10 au second essai · heure dorée/.test(g), g.slice(0, 160).replace(/\n/g, ' ')); await ctx.close();
    const o = await open('', { store: { evp_ms: '5' } }); const g2 = (await txt(o.p, '#view')).replace(/ /g, ' ');
    ok('hors heure dorée : la mission annonce 10 points, 5 au second essai', /10 points, 5 au second essai/.test(g2) && !/heure dorée/i.test(g2)); await o.ctx.close();
  }
  { // quiz : « Question suivante » enchaîne sans repasser par l'accueil
    const { p, db, errs, ctx } = await open('');
    await tab(p, 'quiz'); await p.click('[data-act="qzdraw"]'); await p.waitForSelector('#view .face.big', { timeout: 6000 }).catch(() => {});
    await p.locator('#view [data-act="qzans"]').first().click(); await p.waitForSelector('[data-act="qznext"]', { timeout: 5000 }).catch(() => {});
    const lab = await txt(p, '[data-act="qznext"]'), n0 = db.calls.quiz_next || 0; await p.click('[data-act="qznext"]'); await p.waitForSelector('#view [data-act="qzans"]', { timeout: 6000 }).catch(() => {});
    ok('quiz : « Question suivante » tire la question suivante', /Question suivante/.test(lab) && (db.calls.quiz_next || 0) === n0 + 1 && await p.locator('#view [data-act="qzans"]').count() === 4, lab + ' ' + n0 + '→' + db.calls.quiz_next);
    ok('quiz : aucune erreur', !errs.length, errs.join(' | ')); await ctx.close();
  }
  { // admin : plus de bandeau du crieur en tête des onglets ; figer demande confirmation
    const { p, db, errs, ctx } = await open('', { admin: true });
    await tab(p, 'photo'); ok('crieur : plus de bandeau en tête de l\'onglet Photo', !/à crier/.test(await txt(p, '#alerts')));
    ok('admin : aucune erreur', !errs.length, errs.join(' | ')); void db; await ctx.close();
  }
  { // un joueur soutenu par un villageois ouvre quand même sa fiche (elle plantait : le villageois n'a pas de corporation), et toutes ses actions y sont, sans bouton « Plus »
    const { p, errs, ctx } = await open(`st.village = [{ id: 'vil1', p: 'Alexandra', r: 'plebe', h: null, v: 0, ch: st.me.id, d: 10 }]; st.me.fans = ['vil1'];`);
    await p.evaluate(() => document.querySelector('[data-act="top"]').click()); await p.waitForSelector('.modal #account', { timeout: 4000 }).catch(() => {});
    const m = await txt(p, '.modal'), n = await p.locator('.modal #account button').count();
    ok('fiche : elle s\'ouvre avec un soutien au village, huit actions visibles, pas de « Plus »', /1 soutien au village/.test(m) && /Alexandra/.test(m) && n === 8 && !/\bPlus\b/.test(m) && !errs.length, n + ' | ' + errs.join(' | ')); await ctx.close();
    { // la dernière carte : l'affiche du week-end, dessinée, et une carte de gagnante qui cite la 2e
      const mut = "st.village = Array.from({ length: 9 }, (_, i) => ({ id: 'vil' + i, p: 'Village ' + i, r: 'plebe', h: null, v: 0, d: 12 })); st.players.forEach((p, i) => { p.it = i < 8 ? [i + 1] : []; }); st.cer = { step: 20, n: 20, card: { t: 'end' } };";
      for (const [w, h, f] of [[390, 844, 'affiche-tel.png'], [1280, 720, 'affiche-tv.png']]) {
        const q = await open(mut, { admin: true, n: 24 }); await q.p.setViewportSize({ width: w, height: h }); await q.p.waitForSelector('#cer #cerCour #cour', { timeout: 30000 }).catch(() => {}); await q.p.waitForTimeout(7000);
        const box = await q.p.evaluate(() => { const c = document.querySelector('#cer #cour'); if (!c) return null; const r = c.getBoundingClientRect(); return { ok: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.height >= 240, cls: c.className }; });
        ok(`cérémonie : la dernière carte est l'affiche, la vraie cour 3D en fête sous le titre (${w} × ${h}), bouton pour la garder`, !!box && box.ok && /disco/.test(box.cls) && /EVP/.test(await txt(q.p, '#cer .cptitle')) && await q.p.locator('[data-act="cersave"]').count() === 1 && !/Merci d'avoir joué/.test(await txt(q.p, '#cer')) && !q.errs.length, JSON.stringify(box) + ' ' + q.errs.join(' | '));
        if (process.env.SHOTS) await q.p.screenshot({ path: process.env.SHOTS + '/' + f }); await q.p.click('[data-act="cerhide"]'); await q.p.waitForTimeout(1200);
        ok(`cérémonie : en revenant au jeu, la cour retrouve sa place (${w} × ${h})`, await q.p.locator('#courSlot #cour').count() === 1 && !(await q.p.evaluate(() => document.querySelector('#cour').classList.contains('disco'))) && !q.errs.length, q.errs.join(' | ')); await q.ctx.close(); }
      const g = await open("st.cer = { step: 17, n: 20, card: { t: 'house', h: 3, tot: 118, rank: 1, of: 4, second: [{ h: 1, tot: 82 }] } };", { admin: true }); await g.p.waitForSelector('#cer', { timeout: 8000 }).catch(() => {});
      ok('cérémonie : la gagnante est dévoilée avec la 2e citée sur sa carte', /La corporation victorieuse/.test(await txt(g.p, '#cer')) && /devant[\s\S]*\(82\)/.test(await txt(g.p, '#cer'))); await g.ctx.close(); }
    const o = await open(`st.village = [{ id: 'vil1', p: 'Alexandra', r: 'plebe', h: null, v: 0, d: 30 }]; st.cer = { step: 13, n: 20, card: { t: 'trophy', icon: '🏘️', title: 'Le Prix du village', sub: 'La plus grosse bourse du village', ids: ['vil1'], more: 0, val: '30 deniers' } };`, { admin: true });
    await o.p.waitForSelector('#cer', { timeout: 8000 }).catch(() => {});
    ok('cérémonie : le Prix du village s\'affiche avec la tête d\'un villageois', /Le Prix du village/.test(await txt(o.p, '#cer')) && /Alexandra/.test(await txt(o.p, '#cer')) && !o.errs.length, o.errs.join(' | ')); await o.ctx.close();
  }
  { // cour : les prénoms qui se recouvrent s'effacent (image à regarder)
    const { ctx } = await open('', { n: 29, shot: process.env.SHOT || '/tmp/cour-corrections.png' }); await ctx.close();
  }
} finally { await browser.close(); site.close && site.close(); }
console.log(out.join('\n')); console.log(`${fails ? 'ÉCHEC' : 'OK  '} ${out.length - fails} vérifications sur ${out.length}`);
process.exit(fails ? 1 : 0);
