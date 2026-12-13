// Le banc d'essai : un faux château qui répond à la place de Supabase, et un petit serveur qui sert le jeu depuis un dossier.
// Rien ne touche la vraie base. Les prénoms sont inventés.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

export const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
export const launch = () => chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
export const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
export const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDUooorzz0D/9k=';
const WORDS = ['Azur', 'Brume', 'Cèdre', 'Dune', 'Écume', 'Fjord', 'Givre', 'Houle', 'Indigo', 'Jonc', 'Kiwi', 'Lagon', 'Mousse', 'Nacre', 'Ocre', 'Prune', 'Quartz', 'Rosée', 'Sable', 'Topaze',
  'Ursa', 'Vague', 'Wasabi', 'Xérès', 'Yuzu', 'Zinc', 'Basalte', 'Corail', 'Dahlia', 'Érable', 'Fougère', 'Granit', 'Hermine', 'Ivoire', 'Jaspe', 'Lichen'];
export const uid = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();

// ----------------------------------------------------------------- le faux château
export function makeDb(n, opt = {}) {
  const db0 = {};
  const players = Array.from({ length: n }, (_, i) => ({ id: uid(i + 1), p: WORDS[i % WORDS.length] + (i >= WORDS.length ? ' ' + (i + 1) : ''), h: i % 4, s: 30 + (n - i) * 7, v: 1, g: 0, pil: null }));
  if (opt.pilori && players[6]) players[6].pil = { u: iso(3600000), r: 'a triché au Mario Kart', f: 5 };
  if (opt.loot && players[2]) players[2].it = [1, 2];
  db0.badges = opt.badges || null; db0.wait = opt.wait || null;
  return { players, calls: {}, unknown: [], btEnds: 0, photoThumbCalls: 0, ...db0 };
}
function rpcFor(db, { admin }) {
  const P = db.players, me = P[0];
  const answers = { q1: 0, q3: 1, q5: 'vendeur de glaces', q6: 'siffler très fort', q7: 'astronaute', q8: 'figurant dans un clip' };
  const feed = [{ id: 4, k: 'house', a: me.id, b: null, h: 1, d: 2, t: 'a fait la vaisselle', at: iso(-60000) }, { id: 3, k: 'gift', a: P[1].id, b: P[2].id, h: null, d: 3, t: 'un fou rire', at: iso(-600000) },
    { id: 2, k: 'egg', a: P[3].id, b: null, h: null, d: 3, t: null, at: iso(-3600000) }, { id: 1, k: 'ann', a: null, b: null, h: null, d: null, t: 'À table !\u2063', at: iso(-7200000) }];
  const state = () => ({
    me: { id: me.id, p: me.p, h: me.h, admin, super: admin, hp: admin, need_s: false, quiz_left: 2, quiz_at: null, quiz_open: false, role: db.role || 'joueur', in: db.out ? false : true, billets: db.billets == null ? 1 : db.billets, spells: 'on', spell_ok: !db.spelled, den: 12, champion: db.champ || null, champ_left: 1, vbets: db.vb || {}, fans: [], duels_left: 8, perks: { own: db.perks || {}, spare: db.spare || [], mug: db.mug || null, asks: db.asks || [] }, heads: 3, answers, egg: false, eggs: [], orion: false,
      gift: { done: false, open: true, need: 0 }, mission: { id: 5, q: 'q5', a: 'dresseur de puces', left: 2 }, crier: admin ? 1 : null, adm: admin ? (db.adm || { falcons: 0, disputes: 0, billets: 0 }) : null, qr: { n: 1, tot: 8 }, pv: [] },
    players: P,
    photos: [{ id: uid(900), creator: P[1].id, orion: false, members: [{ id: P[1].id, c: true }, { id: me.id, c: null }, { id: P[2].id, c: null }] }],
    duels: [...(db.duels || []), { id: uid(800), creator: P[2].id, status: 'invite', winner: null, topic: '🎯 Fléchettes : en 301', stake: 10, pot: 30, members: [{ id: P[2].id, a: true, v: null }, { id: me.id, a: null, v: null }] }],
    frozen: false, cer: db.cer || null, ann: db.ann || null, freeze_at: iso(3 * 86400000), bt: { id: 1, name: 'Essai' }, hb: [0, 2, 0, -1],
    badges: db.badges || [], trib: db.trib || [], wait: db.wait || null, village: db.village || [], rumor: db.rumor ? { id: 1, t: 'a déjà dormi dans une baignoire.', opts: [P[1].id, P[2].id, P[3].id, P[4].id], ends: iso(600000), st: db.rumor.st || 'open', n: 3, counts: { [P[2].id]: 2, other: 1 }, mine: db.rumor.mine || null, role: null, who: db.rumor.st === 'found' ? P[2].id : null, right: db.rumor.st === 'found' ? true : null, ok: 3, tot: 5 } : null,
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
    group_list: () => ({ list: [{ p: 'Ronce', role: 'plebe', pris: false }, { p: 'Ortie', role: 'plebe', pris: false }, { p: 'Chardon', role: 'plebe', pris: true }] }), group_claim: a => { db.inv = { p: a.p_prenom }; return { code: 'abcdef0123' }; },
    rumor_draw: a => { (db.draw = db.draw || []).push(a); return { ok: true }; },
    my_room: () => ({ ok: true, room: db.room || null }),
    usage: () => ({ ok: true }), cer_img: () => ({ ok: true, img: db.cerImg || null }), cer_wall: () => ({ ok: true, list: db.wall || [] }),
    table_now: () => ({ ok: true, t: { i: 1, when: 'en cours, essai', note: 'Le planning glisse un peu.' }, ht: db.ht !== false }),   // la régie a déplacé le service en cours
    points_log: () => ({ ok: true, rows: [{ k: 'defi_gain', d: 48, at: iso(), t: '✨ Autre : Perudo', n: null }, { k: 'defi_mise', d: -5, at: iso(), t: '✨ Autre : Perudo', n: null }, { k: 'photo', d: 16, at: iso(), t: null, n: 8 }, { k: 'depart', d: 30, at: new Date(Date.now() - 864e5).toISOString(), t: null, n: null }] }),
    // les défis déclarés par un seul joueur (v89) : le faux château les garde dans db.duels
    duel_declare: b => { const id = uid(900 + (db.duels || []).length), ids = [...new Set([...(b.p_members || []), me.id])], n = ids.length; db.duels = db.duels || []; db.duels.unshift({ id, creator: me.id, status: 'playing', winner: null, winners: null, by: null, cby: null, topic: b.p_topic, stake: n >= 5 ? 5 : 10, pot: n * (n >= 5 ? 8 : 15), at: new Date().toISOString(), members: ids.map(i => ({ id: i, a: true, v: null })) }); return { ok: true, id, stake: n >= 5 ? 5 : 10 }; },
    duel_result: b => { const d = (db.duels || []).find(x => x.id === b.p_duel); if (!d) return { err: 'Défi introuvable ou déjà réglé' }; d.by = me.id; d.winners = b.p_winners; if (b.p_winners.includes(me.id)) return { ok: true, status: 'claim' }; d.status = 'done'; d.winner = b.p_winners[0]; d.at = new Date().toISOString(); return { ok: true, status: 'done', winners: b.p_winners }; },
    duel_confirm: b => { const d = (db.duels || []).find(x => x.id === b.p_duel); if (!d) return { err: 'Rien à confirmer sur ce défi' }; d.status = 'done'; d.winner = d.winners[0]; d.at = new Date().toISOString(); return { ok: true, status: 'done' }; },
    duel_cancel: b => { const d = (db.duels || []).find(x => x.id === b.p_duel); if (d) d.status = 'annule'; return { ok: true, status: 'annule' }; },
    duel_contest: b => { const d = (db.duels || []).find(x => x.id === b.p_duel); if (!d) return { err: 'Défi introuvable' }; d.status = 'dispute'; d.cby = me.id; d.why = b.p_why; return { ok: true, status: 'dispute' }; },
    seen: b => { db.seen = db.seen || []; (b.p_keys || []).forEach(k => { if (!db.seen.includes(k)) db.seen.push(k); }); return { ok: true, keys: db.seen, call: db.call && !db.seen.includes('call' + db.call) ? db.call : null }; },
    billet_call: () => ({ ok: true, id: 77, n: 4, who: 'Brume, Cèdre, Dune, Écume' }),   // la mémoire des missives, côté château
    rsvp: b => ({ ok: true, me: b.p_ans || null, oui: 12, retard: 2, non: 1 }),
    hibou: () => { const f = !!db.hibou; db.hibou = false; return f ? { ok: true, first: true, pts: 5 } : { ok: true, first: false }; },
    reveil: () => { const f = !!db.coq; db.coq = false; return f ? { ok: true, first: true, pts: 5, ann: 9999 } : { ok: true, first: false }; },   // la missive de chambre : rien, sauf si l'essai en pose une
    pont_cross: () => { db.out = false; (db.pres = db.pres || []).push({ p_action: 'cross' }); return { ok: true }; },
    portraits: () => P.slice(0, 5).map(x => ({ p: x.p, h: x.h, img: JPEG })),
    selfies: () => P.map(x => ({ id: x.id, v: 1, img: JPEG })),
    login: a => { (db.log = db.log || []).push(a); return a.p_pin === '1234' ? { token: '11111111-1111-4111-8111-111111111198' } : { err: 'Code faux' }; },
    invite: () => ({ p: (db.inv || me).p, pris: false }), register2: a => { (db.reg = db.reg || []).push(a); return { token: '11111111-1111-4111-8111-111111111199', house: 1, depart: 30 }; },
    photo_thumb: () => { db.photoThumbCalls++; return { thumb: JPEG }; },
    gallery: a => (a.p_offset ? [] : [0, 1, 2].map(k => ({ id: uid(700 + k), thumb: JPEG, at: iso(-k * 60000), orion: k === 0, members: [{ id: P[k + 1].id, g: 10 }, { id: P[k + 2].id, g: 10 }, { id: P[k + 3].id, g: 10 }] }))),
    photo_full: () => ({ img: JPEG }),
    quiz_next: () => ({ qid: 1, qkey: 'q5', options: [P[1].id, P[2].id, P[3].id, P[4].id], answer: 'dresseur de puces', text: null }),
    quiz_answer: a => ({ ok: true, correct: a.p_choice === P[1].id, pts: a.p_choice === P[1].id ? 8 : -2, subject: P[1].id }),
    admin_state: () => ({ falcons: db.falcons || [], admins: [{ id: P[0].id, p: P[0].p, super: true }], golden: null, players: P.map(x => ({ id: x.id, p: x.p, h: x.h, s: x.s, answers, fails: 0, ua: '', ip: '', hidden: [] })), missing: ['Lichen'], invites: P.map(x => ({ p: x.p, code: 'abcdef0123', pris: true })).concat([{ p: 'Lichen', code: 'abcdef0123', pris: false }]),
      gossip: [{ id: 9, who: P[2].id, p: P[2].p, sp: P[5].p, quiz: true, t: 'a chanté dans le métro.', st: 'pending', src: P[5].p, riddle: false, out: false }, { id: 1, who: P[1].id, p: P[1].p, sp: null, quiz: true, st: 'ok', t: 'a déjà dormi dans une baignoire.', src: 'un cousin', riddle: false, out: false }],
      asks: [{ id: 1, inf: 'Tante Zoé', guest: null, tel: '0612345678', p: P[2].p, st: 'todo', g: null }, { id: 2, inf: 'Tante Zoé', guest: null, tel: '0612345678', p: P[3].p, st: 'sent', g: null }, { id: 3, inf: P[4].p, guest: P[4].p, tel: null, p: P[1].p, st: 'done', g: 1 }], gmsg: null, disputes: [], cheats: [], pairs: [], seeds: [], feed, frozen: false, freeze_at: iso(3 * 86400000), db_mb: 14 }),
    admin_action: a => { (db.adm = db.adm || []).push(a); return { ok: true }; }, admin_health: () => ({ phones: [], errors: [], sans_mesure: [] }),
    crier: () => ({ todo: [{ id: 1, t: 'À table !', at: iso(-60000) }], done: [] }),
    qr_admin: () => ({ on: false, items: [] }),
    ceremony: () => ({ step: 0, n: 0, steps: [], frozen: false }),
    rumor: a => { (db.rum = db.rum || []).push(a); if (a.p_action === 'vote') db.rumor.mine = a.p_arg.choice; return { ok: true }; },
    confess: a => { (db.cf = db.cf || []).push(a); if (a.p_action === 'send') { db.cfdone = (db.cfdone || []).concat(a.p_arg.subject); db.billets = db.cfdone.length; }
      return { ok: true, orders: [{ id: 7, p: P[3].p, st: (db.cfdone || []).includes(P[3].p) ? 'done' : 'todo' }], done: db.cfdone || [], free: 3, subjects: P.slice(1).map(x => x.p).filter(n => !(db.cfdone || []).includes(n)) }; },
    village: a => { (db.vil = db.vil || []).push(a); if (a.p_action === 'champion') db.champ = a.p_arg.player; if (a.p_action === 'spell') db.spelled = true; if (a.p_action === 'bet') db.vb = { [a.p_arg.bet]: { o: a.p_arg.opt, s: a.p_arg.stake } }; return { ok: true }; },
    presence: a => { (db.pres = db.pres || []).push(a); if (a.p_action === 'enter') db.out = false; if (a.p_action === 'leave') db.out = true; return { ok: true }; },
    tribunal: a => { (db.tr = db.tr || []).push(a); return { ok: true }; },
    rapt: () => db.rapt || { on: false },   // l'événement du rapt : éteint, sauf si l'essai le règle
    miracle: a => db.miracle ? { ...db.miracle, ...(a.p_img === 'full' ? { img: db.miracleImg } : {}) } : { on: false },   // l'événement du miracle : éteint, sauf si l'essai le règle
    perk: a => { (db.pk = db.pk || []).push(a); if (a.p_action === 'falcon') db.perks = { ...db.perks, 2: (db.perks[2] || 1) - 1 }; if (a.p_action === 'mug') { db.mug = { to: a.p_arg.player, drink: a.p_arg.drink }; db.perks = { ...db.perks, 8: 0 }; } if (a.p_action === 'mug_done') db.mug = null; return { ok: true }; }, tomato: a => { (db.tom = db.tom || []).push(a); return { ok: true, tom: db.tom.length }; }, create_photo: a => { (db.ph = db.ph || []).push(a); return { ok: true, status: a.p_members.length ? 'pending' : 'valid', gained: 1 }; }, house_points: a => { (db.hp = db.hp || []).push(a); return { ok: true }; }, client_log: () => ({ ok: true }), claim_qr: () => ({ ok: true }),
  };
}
export async function attach(page, db, opt, errs) {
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
const HOOK = '\n;window.__evp = { S, BT, refresh, mirSync: typeof mirSync === "function" ? mirSync : null, raptSync: typeof raptSync === "function" ? raptSync : null, annShow: typeof annShow === "function" ? annShow : null, CER: typeof CER === "object" ? CER : null, cerPaint: typeof cerPaint === "function" ? cerPaint : null, get cour() { return cour; } };\n';
// « steady » : la bibliothèque 3D tire ses propres nombres au hasard (un identifiant par objet créé). On lui donne un tirage à part,
// sinon le hasard du jeu dépendrait du nombre d'objets créés et deux versions ne seraient plus comparables image par image.
export async function serve(root, { steady = false } = {}) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(root, p === '/' ? 'index.html' : p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    let body = fs.readFileSync(f); if (p === '/app.js') body = Buffer.concat([body, Buffer.from(HOOK)]);
    if (steady && p === '/vendor/three.module.min.js') body = Buffer.from(body.toString('utf8').split('Math.random()').join('self.__r3()'));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/index.html`, close: () => server.close() };
}
