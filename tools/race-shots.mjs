// Captures de la course des corporations (cérémonie) : node tools/race-shots.mjs [dossier]   W= H= pour la taille, CARD=twist pour le retournement
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './versions.mjs';
import { launch, serve, makeDb, attach, uid } from './harness.mjs';
const outDir = path.resolve(process.argv[2] || path.join(ROOT, 'tools', 'shots')), N = 23; fs.mkdirSync(outDir, { recursive: true });
const site = await serve(ROOT, { steady: true }), browser = await launch(), errs = [], db = makeDb(N, {});
db.village = Array.from({ length: 12 }, (x, i) => ({ id: uid(500 + i), p: 'Villageois ' + (i + 1), r: 'plebe' }));
const ctx = await browser.newContext({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 720) }, deviceScaleFactor: 1 }), p = await ctx.newPage();
await ctx.addInitScript(() => {
  localStorage.setItem('evp_token', '11111111-1111-4111-8111-111111111111'); localStorage.setItem('evp_rules', '1'); localStorage.setItem('evp_room', '1');
  let s3 = 7; self.__r3 = () => { s3 = (s3 * 1664525 + 1013904223) >>> 0; return s3 / 4294967296; };
  const raf0 = window.requestAnimationFrame.bind(window); window.__f = 0; window.__max = 0; window.__held = [];
  window.requestAnimationFrame = cb => raf0(() => { if (window.__f >= window.__max) { window.__held.push(cb); return; } window.__f++; cb(1000 + window.__f * 1000 / 30); });
  window.__run = n => { window.__max = window.__f + n; const h = window.__held; window.__held = []; h.forEach(cb => window.requestAnimationFrame(cb)); };
});
await attach(p, db, { admin: true }, errs);
await p.goto(site.url); await p.waitForSelector('#tabs button', { timeout: 20000 });
await p.waitForFunction(n => window.__evp && window.__evp.cour && Object.keys(window.__evp.S.selfies).length >= n, N, { timeout: 60000, polling: 100 });
const run = async n => { const target = await p.evaluate(k => { window.__run(k); return window.__max; }, n); await p.waitForFunction(t => window.__f >= t, target, { timeout: 180000, polling: 50 }); };
const shot = async name => { await p.screenshot({ path: path.join(outDir, name + '.png') }); const s = await p.evaluate(() => { const s = window.__evp.cour.stats(); return s.calls + ' passes'; }); console.log(name, s, await p.evaluate(() => (document.querySelector('#rcT') || {}).textContent || '')); };
await run(30);
const houses = [{ h: 0, tot: 212, rank: 1 }, { h: 1, tot: 150, rank: 2 }, { h: 2, tot: 133, rank: 4 }, { h: 3, tot: 146, rank: 3 }];
const ks = ['percee', 'degringolade', 'cible', 'bagnard', 'rageux', 'cerveau', 'dj', 'songeur', 'lanceur', 'filou'], ic = ['🚀', '📉', '🎯', '⛓️', '🙅', '🧠', '🎶', '🔭', '🍅', '🦹'];
const card = process.env.CARD === 'palm' ? { t: 'palmares', items: ks.map((k, i) => ({ k, icon: ic[i], title: 'Trophée ' + k, val: 'valeur ' + i, pts: 5, ids: [db.players[(i * 3 + 1) % N].id] })) } : process.env.CARD === 'twist' ? { t: 'twist', k: 'cache', icon: '🙈', title: 'Le cache-cache', sub: 'On a enfin retrouvé Victor.', ids: db.players.slice(2, 7).map(x => x.id), pts: 10, val: 'Quatre joueurs ont débusqué Victor les premiers.', before: houses, after: [{ h: 0, tot: 214, rank: 1 }, { h: 1, tot: 152, rank: 3 }, { h: 2, tot: 136, rank: 4 }, { h: 3, tot: 156, rank: 2 }], podium: db.players.slice(0, 3).map((x, i) => ({ id: x.id, s: 265 - (i > 1 ? 40 : 0), rank: i + 1 })) } : { t: 'race', houses };
// l'horloge de la cérémonie suit les images : 30 par seconde
db.cer = { step: 7, n: 11, rs: 7, card }; db.cerImg = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#5aa9e6'; g.fillRect(0, 0, 640, 480); g.fillStyle = '#20324a'; g.font = '700 64px sans-serif'; g.textAlign = 'center'; g.fillText('PHOTO', 320, 260); return c.toDataURL('image/jpeg', 0.8); });
await p.evaluate(() => window.__evp.refresh(true)); await p.waitForSelector('#cer', { timeout: 15000 });
await p.evaluate(() => { const E = window.__evp, f0 = window.__f; E.CER.clock = () => (window.__f - f0) * 1000 / 30; E.CER.t0 = 0; E.cerPaint(); });
await p.waitForTimeout(2500);
const T = process.env.CARD === 'palm' ? ks.map((k, i) => [2 + i * 5.2 + 3, 'p' + i + '-' + k]).concat([[56, 'p-liste']]) : process.env.CARD === 'twist' ? [[2, 'w0-one-last-thing'], [9, 'w1-photo'], [15.5, 'w2-avant'], [20, 'w3-montee'], [25, 'w4-apres'], [29, 'w5-podium']] : [[3, 'c0-marques'], [12, 'c1-montee'], [17.5, 'c2-arret-4e'], [25, 'c3-arret-3e'], [33, 'c4-sprint'], [38.5, 'c5-victoire'], [41, 'c6-reverence'], [45, 'c7-fete']];
let at = 0; for (const [t, name] of T) { await run(Math.round((t - at) * 30)); at = t; await p.waitForTimeout(150); await shot(name); }
if (errs.length) console.log('ERREURS', errs.join(' | '));
await browser.close(); process.exit(0);
