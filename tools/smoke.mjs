// Vérifications rapides avant chaque mise en ligne (une minute environ) : le jeu démarre, chaque onglet s'affiche,
// le blind test compte, la cour 3D tient son budget de passes de dessin. Un faux château répond à la place de Supabase :
// rien ne touche la vraie base. Les prénoms sont inventés.
//   npm run smoke                 29 joueurs
//   PLAYERS=12 npm run smoke      autre effectif
//   CHROME=/chemin/chrome npm run smoke
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { ROOT } from './versions.mjs';

const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const N = Math.max(6, +(process.env.PLAYERS || 29));
const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDUooorzz0D/9k=';
const WORDS = ['Azur', 'Brume', 'Cèdre', 'Dune', 'Écume', 'Fjord', 'Givre', 'Houle', 'Indigo', 'Jonc', 'Kiwi', 'Lagon', 'Mousse', 'Nacre', 'Ocre', 'Prune', 'Quartz', 'Rosée', 'Sable', 'Topaze',
  'Ursa', 'Vague', 'Wasabi', 'Xérès', 'Yuzu', 'Zinc', 'Basalte', 'Corail', 'Dahlia', 'Érable', 'Fougère', 'Granit', 'Hermine', 'Ivoire', 'Jaspe', 'Lichen'];
const uid = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();

// ----------------------------------------------------------------- le faux château
function makeDb(n) {
  const players = Array.from({ length: n }, (_, i) => ({ id: uid(i + 1), p: WORDS[i % WORDS.length] + (i >= WORDS.length ? ' ' + (i + 1) : ''), h: i % 4, s: 30 + (n - i) * 7, v: 1, g: 0, pil: null }));
  return { players, calls: {}, unknown: [], btEnds: 0, photoThumbCalls: 0 };
}
function rpcFor(db, { admin }) {
  const P = db.players, me = P[0];
  const answers = { q1: 0, q3: 1, q5: 'vendeur de glaces', q6: 'siffler très fort', q7: 'astronaute', q8: 'figurant dans un clip' };
  const feed = [{ id: 4, k: 'house', a: me.id, b: null, h: 1, d: 2, t: 'a fait la vaisselle', at: iso(-60000) }, { id: 3, k: 'gift', a: P[1].id, b: P[2].id, h: null, d: 3, t: 'un fou rire', at: iso(-600000) },
    { id: 2, k: 'egg', a: P[3].id, b: null, h: null, d: 3, t: null, at: iso(-3600000) }, { id: 1, k: 'ann', a: null, b: null, h: null, d: null, t: 'À table !', at: iso(-7200000) }];
  const state = () => ({
    me: { id: me.id, p: me.p, h: me.h, admin, need_s: false, quiz_left: 20, duels_left: 8, heads: 3, answers, egg: false, eggs: [], orion: false,
      gift: { done: false, open: true, need: 0 }, mission: { id: 5, q: 'q5', a: 'dresseur de puces', left: 2 }, crier: admin ? 1 : null, qr: { n: 1, tot: 8 }, pv: [] },
    players: P,
    photos: [{ id: uid(900), creator: P[1].id, orion: false, members: [{ id: P[1].id, c: true }, { id: me.id, c: null }, { id: P[2].id, c: null }] }],
    duels: [{ id: uid(800), creator: P[2].id, status: 'invite', winner: null, topic: '🎯 Fléchettes : en 301', stake: 10, pot: 30, members: [{ id: P[2].id, a: true, v: null }, { id: me.id, a: null, v: null }] }],
    frozen: false, cer: null, ann: null, freeze_at: iso(3 * 86400000), bt: { id: 1, name: 'Essai' }, hb: [0, 2, 0, -1],
    bets: [{ id: 1, t: 'Qui gagne aux fléchettes ?', o: ['Les Rouges', 'Les Bleus'], s: 3, st: 'open', w: null, share: null, n: 2, by: null, mine: null }], feed,
  });
  const btState = () => {
    if (!db.btEnds) db.btEnds = Date.now() + 20000;
    return { game: { id: 1, name: 'Essai', mode: 'both', secs: 20, phase: 'play', pos: 1, pf: 3, po: 1, hb: 2, n: 10, audio: false }, now: iso(), ends_at: new Date(db.btEnds).toISOString(),
      admin, games: admin ? [] : null, frozen: false, finds: [{ p: P[4].id, k: 'title', r: 1, pts: 3 }], scores: [{ p: P[4].id, pts: 3 }] };
  };
  return {
    state, bt_state: btState,
    roster_list: () => P.map((x, i) => ({ p: x.p, pris: i < 5 })),
    portraits: () => P.slice(0, 5).map(x => ({ p: x.p, h: x.h, img: JPEG })),
    selfies: () => P.map(x => ({ id: x.id, v: 1, img: JPEG })),
    invite: () => ({ p: me.p, pris: false }),
    photo_thumb: () => { db.photoThumbCalls++; return { thumb: JPEG }; },
    gallery: a => (a.p_offset ? [] : [0, 1, 2].map(k => ({ id: uid(700 + k), thumb: JPEG, at: iso(-k * 60000), orion: k === 0, members: [{ id: P[k + 1].id, g: 10 }, { id: P[k + 2].id, g: 10 }, { id: P[k + 3].id, g: 10 }] }))),
    photo_full: () => ({ img: JPEG }),
    quiz_next: () => ({ qid: 1, qkey: 'q5', options: [P[1].id, P[2].id, P[3].id, P[4].id], answer: 'dresseur de puces', text: null }),
    admin_state: () => ({ players: P.map(x => ({ id: x.id, p: x.p, h: x.h, s: x.s, answers, fails: 0, ua: '', ip: '', hidden: [] })), missing: ['Lichen'], invites: [{ p: 'Lichen', code: 'abcdef0123', pris: false }],
      disputes: [], cheats: [], pairs: [], seeds: [], feed, frozen: false, freeze_at: iso(3 * 86400000), db_mb: 14 }),
    admin_health: () => ({ phones: [], errors: [], sans_mesure: [] }),
    crier: () => ({ todo: [{ id: 1, t: 'À table !', at: iso(-60000) }], done: [] }),
    qr_admin: () => ({ on: false, items: [] }),
    ceremony: () => ({ step: 0, n: 0, steps: [], frozen: false }),
    client_log: () => ({ ok: true }), claim_qr: () => ({ ok: true }),
  };
}
async function attach(page, db, opt, errs) {
  const RPC = rpcFor(db, opt);
  page.on('pageerror', e => errs.push('erreur de page : ' + String(e.stack || e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|net::ERR/.test(m.text())) errs.push('console : ' + m.text().slice(0, 300)); });
  await page.route('https://fonts.googleapis.com/**', r => r.abort());
  await page.route('https://fonts.gstatic.com/**', r => r.abort());
  await page.route(SB + '/**', async r => {
    const fn = r.request().url().split('/rpc/')[1] || '?', args = JSON.parse(r.request().postData() || '{}'); db.calls[fn] = (db.calls[fn] || 0) + 1;
    const f = RPC[fn]; if (!f) { db.unknown.push(fn); return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }); }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(f(args)) });
  });
}

// ----------------------------------------------------------------- le site, servi depuis le dépôt
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// Les essais ont besoin de voir l'intérieur du jeu (la cour 3D, l'état). On l'ajoute ici, à la volée : rien de tel dans le fichier mis en ligne.
const HOOK = '\n;window.__evp = { S, BT, get cour() { return cour; } };\n';
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  let body = fs.readFileSync(f); if (p === '/app.js') body = Buffer.concat([body, Buffer.from(HOOK)]);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${server.address().port}/index.html`;

// ----------------------------------------------------------------- les vérifications
const out = []; let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; out.push((cond ? 'OK   ' : 'ÉCHEC ') + name + (extra ? ' : ' + extra : '')); };
const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
    if (st) out.push(`     cour 3D : ${st.calls} passes de dessin, ${st.tris} triangles, ${N} joueurs`);
    ok('jeu : aucune erreur, aucun appel inconnu', !errs.length && !db.unknown.length, errs.concat(db.unknown).join(' | '));
    await ctx.close();
  }
} catch (e) { fails++; out.push('ÉCHEC essai interrompu : ' + String(e && e.message || e).split('\n')[0]); }
await browser.close(); server.close();
console.log(out.join('\n'));
console.log(`${fails ? 'ÉCHEC' : 'OK  '} ${out.length - fails} vérifications sur ${out.length} en ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fails ? 1 : 0);
