// Captures de l'événement « rapt » dans la cour 3D : le socle vide du disparu, la cour qui s'affole, le village qui court et crie son nom.
//   node tools/rapt-shots.mjs [dossier]      NICK=Gab VILLAGE=7 PLAYERS=24
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, uid } from './harness.mjs';

const outDir = path.resolve(process.argv[2] || path.join(ROOT, 'tools', 'shots')), N = Math.max(8, +(process.env.PLAYERS || 29)), V = +(process.env.VILLAGE || 14);
fs.mkdirSync(outDir, { recursive: true });
const site = await serve(ROOT, { steady: true }), browser = await launch(), errs = [], db = makeDb(N, {});
db.village = Array.from({ length: V }, (x, i) => ({ id: uid(500 + i), p: 'Villageois ' + (i + 1), r: 'plebe' }));

const ctx = await browser.newContext({ viewport: { width: +(process.env.W || 1000), height: +(process.env.H || 800) }, deviceScaleFactor: 1 }), p = await ctx.newPage();
await ctx.addInitScript(() => {
  localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111');
  let s = 20261211; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let s3 = 7; self.__r3 = () => { s3 = (s3 * 1664525 + 1013904223) >>> 0; return s3 / 4294967296; };   // le tirage de la bibliothèque 3D, à part (voir cour-shots.mjs)
  const raf0 = window.requestAnimationFrame.bind(window); window.__f = 0; window.__max = 0; window.__held = [];
  window.requestAnimationFrame = cb => raf0(() => { if (window.__f >= window.__max) { window.__held.push(cb); return; } window.__f++; cb(1000 + window.__f * 1000 / 30); });
  window.__run = n => { window.__max = window.__f + n; const h = window.__held; window.__held = []; h.forEach(cb => window.requestAnimationFrame(cb)); };
});
await attach(p, db, { admin: false }, errs);
await p.goto(site.url); await p.waitForSelector('#tabs button', { timeout: 20000 });
await p.waitForFunction(n => window.__evp && window.__evp.cour && Object.keys(window.__evp.S.selfies).length >= n, N, { timeout: 60000, polling: 100 });
await p.waitForTimeout(1500);
const run = async n => { const target = await p.evaluate(k => { window.__run(k); return window.__max; }, n); await p.waitForFunction(t => window.__f >= t && window.__held.length >= 1, target, { timeout: 120000, polling: 50 }); };
const stats = () => p.evaluate(() => { const s = window.__evp.cour.stats(); return { passes: s.calls, triangles: s.tris }; });
const shot = async name => { await p.locator('#cour').screenshot({ path: path.join(outDir, name + '.png') }); console.log(name.padEnd(16), JSON.stringify(await stats())); };
await run(45); await shot('r0-avant');
db.rapt = { on: true, from: new Date(Date.now() - 60000).toISOString(), until: new Date(Date.now() + 3600000).toISOString(), victim: db.players[+(process.env.WHO || 5)].id, nick: process.env.NICK || 'Gab' };
await p.evaluate(() => window.__evp.raptSync(true)); await p.waitForTimeout(600);
await run(50); await shot('r1-panique');
await run(40); await shot('r2-panique');
await run(33); await shot('r3-panique');
const box = await p.locator('#cour').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
await p.mouse.move(cx, cy); await p.mouse.wheel(0, -900); await p.mouse.wheel(0, -900); await run(20); await shot('r4-de-pres');
await p.mouse.wheel(0, 900); await p.mouse.wheel(0, 900); await run(12);
await p.locator('#cour').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(outDir, 'r5-ecran.png') });
await p.locator('.avis.wanted').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(outDir, 'r7-avis.png') });
await p.evaluate(() => { const S = window.__evp.S; S.st.ann = { id: 990, at: new Date().toISOString(), t: '\u2062Gab est introuvable !\nOyez, gentes dames et preux chevaliers : on a ravi Gab.\n\nFouillez le château.' }; window.__evp.annShow(); });
await p.waitForTimeout(5200); await p.locator('#rules .env').click({ timeout: 3000 }).catch(e => console.log('sceau', e.message)); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(outDir, 'r8-missive.png') });
await p.locator('[data-act="annmis"]').click({ timeout: 3000 }).catch(e => console.log('lu', e.message));
db.rapt = { ...db.rapt, pli: { id: 1, t: 'Te voilà gibier !\nDernier à chercher, te voilà recherché par tout le château. Cours te cacher, vite, très vite.\n\nYou are now the prey. Run and hide, fast.' } };
await p.evaluate(() => window.__evp.raptSync(true)); await p.waitForTimeout(5200); await p.locator('#rules .env').click({ timeout: 3000 }).catch(e => console.log('sceau', e.message)); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(outDir, 'r9-pli.png') });
await p.locator('[data-act="plimis"]').click({ timeout: 3000 }).catch(e => console.log('lu', e.message)); await p.waitForTimeout(300);
db.rapt = null; await p.evaluate(() => window.__evp.raptSync(true)); await p.waitForTimeout(600); await run(150); await shot('r6-apres');
if (errs.length || db.unknown.length) console.log('ERREURS : ' + errs.concat(db.unknown).join(' | '));
await browser.close(); site.close();
