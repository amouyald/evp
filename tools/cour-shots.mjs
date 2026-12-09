// Captures de la cour 3D, toujours les mêmes : le hasard et l'horloge sont maîtrisés, donc deux versions du jeu donnent
// la même image au pixel près si le dessin n'a pas changé. À lancer avant et après un changement dans scenes.js.
//   node tools/cour-shots.mjs                         le jeu de ce dépôt, images dans tools/shots/
//   node tools/cour-shots.mjs /autre/copie dossier    une autre copie du jeu, images dans le dossier indiqué
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, uid } from './harness.mjs';

const root = path.resolve(process.argv[2] || ROOT), outDir = path.resolve(process.argv[3] || path.join(ROOT, 'tools', 'shots'));
const N = Math.max(8, +(process.env.PLAYERS || 29));
fs.mkdirSync(outDir, { recursive: true });
const site = await serve(root, { steady: true }), browser = await launch(), errs = [], db = makeDb(N, { pilori: true });
const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 }), p = await ctx.newPage();
// WEBGL1=1 : le navigateur refuse WebGL 2, comme un téléphone ancien ; three.js se rabat alors sur WebGL 1.
if (process.env.WEBGL1) await ctx.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind === 'webgl2' ? null : get.call(this, kind, ...rest); };
});
await ctx.addInitScript(() => {
  localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111');
  // Hasard rejouable, et une horloge d'animation qui n'avance que sur ordre, de 1/30 s à chaque image.
  let s = 20261211; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let s3 = 7; self.__r3 = () => { s3 = (s3 * 1664525 + 1013904223) >>> 0; return s3 / 4294967296; };   // le tirage de la bibliothèque 3D, à part
  const raf0 = window.requestAnimationFrame.bind(window); window.__f = 0; window.__max = 0; window.__held = [];
  window.__ms = 0;   // temps passé par le téléphone à préparer chaque image (calcul et envoi des ordres de dessin)
  window.requestAnimationFrame = cb => raf0(() => { if (window.__f >= window.__max) { window.__held.push(cb); return; } window.__f++; const t0 = performance.now(); cb(1000 + window.__f * 1000 / 30); window.__ms += performance.now() - t0; });
  window.__run = n => { window.__max = window.__f + n; const h = window.__held; window.__held = []; h.forEach(cb => window.requestAnimationFrame(cb)); };
});
await attach(p, db, { admin: false }, errs);
const CPU = +(process.env.CPU || 1);   // CPU=4 : processeur quatre fois plus lent, pour approcher un téléphone modeste
if (CPU > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
await p.goto(site.url); await p.waitForSelector('#tabs button', { timeout: 20000 });
await p.waitForFunction(n => window.__evp && window.__evp.cour && Object.keys(window.__evp.S.selfies).length >= n, N, { timeout: 60000, polling: 100 });   // (l'attente par défaut passe par l'horloge d'animation, que l'on retient)
await p.waitForTimeout(1500);   // les textures des têtes finissent de se charger, aucune image n'a encore été dessinée

let lastMs = 0;
const run = async n => {
  const target = await p.evaluate(k => { window.__ms = 0; window.__run(k); return window.__max; }, n);
  await p.waitForFunction(t => window.__f >= t && window.__held.length >= 1, target, { timeout: 120000, polling: 50 });
  lastMs = await p.evaluate(k => window.__ms / k, n);
};
const stats = () => p.evaluate(() => { const s = window.__evp.cour.stats(); return { passes: s.calls, triangles: s.tris }; });
const shot = async name => { await p.locator('#cour').screenshot({ path: path.join(outDir, name + '.png') }); console.log(name.padEnd(14), JSON.stringify(await stats()), lastMs.toFixed(1) + ' ms de calcul par image'); };
const box = await p.locator('#cour').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;

await run(45); await shot('a-cour');
await run(30); await shot('b-plus-tard');
await p.mouse.move(cx, cy); await p.mouse.wheel(0, -700); await p.mouse.wheel(0, -700); await run(12); await shot('c-de-pres');
await p.mouse.down(); await p.mouse.move(cx + 220, cy, { steps: 4 }); await p.mouse.up(); await run(12); await shot('d-de-cote');
await p.evaluate(() => window.__evp.cour.setDisco(true, () => window.__f * 0.06)); await run(45); await shot('e-disco');
await run(7); await shot('f-disco-2');
await p.evaluate(() => window.__evp.cour.setDisco(false)); await run(45); await shot('g-retour');

// La cour change en cours de partie : deux joueurs partent, deux arrivent, le classement s'inverse (les tenues changent de porteur),
// le pilori change d'occupant. Le faux château change, et le jeu l'apprend par son chemin habituel (un rafraîchissement de l'état).
{
  const list = db.players.filter((x, i) => i !== 3 && i !== 10).map((x, i) => ({ ...x, s: 30 + i * 9, pil: null }));
  list.push({ id: uid(101), p: 'Nouveau', h: 2, s: 400, v: 1, g: 0, pil: null }, { id: uid(102), p: 'Nouvelle', h: 0, s: 5, v: 1, g: 0, pil: null });
  list[2].pil = { u: new Date(Date.now() + 3600000).toISOString(), r: 'essai', f: 0 };
  list.sort((a, b) => b.s - a.s); db.players.splice(0, db.players.length, ...list);
  await p.evaluate(() => window.__evp.refresh(true));
}
await run(70); await shot('h-changements');
await p.evaluate(() => window.__evp.cour.setDisco(true, () => window.__f * 0.06)); await run(45); await shot('i-pilori-disco');
await p.evaluate(() => window.__evp.cour.setDisco(false));

if (errs.length || db.unknown.length) console.log('ERREURS : ' + errs.concat(db.unknown).join(' | '));
await browser.close(); site.close();
