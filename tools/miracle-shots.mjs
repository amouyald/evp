// Captures de l'événement « miracle » dans la cour 3D : l'image géante derrière le château, le village à genoux, le béret du coupable.
//   node tools/miracle-shots.mjs [dossier]      IMG=/chemin/photo.jpg pour essayer avec une vraie image (sinon une mire dessinée)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, uid } from './harness.mjs';

const outDir = path.resolve(process.argv[2] || path.join(ROOT, 'tools', 'shots')), N = Math.max(8, +(process.env.PLAYERS || 29)), V = +(process.env.VILLAGE || 14);
fs.mkdirSync(outDir, { recursive: true });
const site = await serve(ROOT, { steady: true }), browser = await launch(), errs = [], db = makeDb(N, {});
db.village = Array.from({ length: V }, (x, i) => ({ id: uid(500 + i), p: 'Villageois ' + (i + 1), r: 'plebe' }));
const img = process.env.IMG ? 'data:image/jpeg;base64,' + fs.readFileSync(process.env.IMG).toString('base64') : null;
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
await run(45); await shot('m0-avant');
await p.evaluate(([src, who]) => {
  if (!src) { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#5aa9e6'); gr.addColorStop(1, '#f4d58d'); g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(500, 110, 60, 0, 7); g.fill(); g.fillStyle = '#20324a'; g.font = '700 64px sans-serif'; g.textAlign = 'center'; g.fillText('MIRE', 320, 300); src = c.toDataURL('image/jpeg', 0.8); }
  window.__taps = 0; window.__evp.cour.miracle({ on: true, img: src, culprit: who, onTap: () => { window.__taps++; } });
}, [img, db.players[5].id]);
await p.waitForTimeout(600);
await run(60); await shot('m1-apparition');
await run(90); await shot('m2-a-genoux');
await run(40); await shot('m3-prosternation');
const box = await p.locator('#cour').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
await p.mouse.click(cx, box.y + box.height * 0.1); await run(3);
await p.mouse.move(cx, cy); await p.mouse.wheel(0, 500); await p.mouse.wheel(0, 500); await run(12); await shot('m4-de-loin');
await p.mouse.wheel(0, -900); await p.mouse.wheel(0, -900); await run(20); await shot('m5-de-pres');
await p.evaluate(() => window.__evp.cour.miracle({ on: false })); await run(140); await shot('m6-apres');
console.log('touchers', await p.evaluate(() => window.__taps));
if (errs.length || db.unknown.length) console.log('ERREURS : ' + errs.concat(db.unknown).join(' | '));
await browser.close(); site.close();
