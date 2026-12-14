// Le château figé : les vraies données du week-end, lues une fois (fonction souvenir, clé dans le lien),
// et rejouées à n'importe quelle heure T. Sert la cour 3D de la scène et le téléphone (le vrai jeu, branché ici au lieu de Supabase).
export const SB = 'https://naaskpgaeomvsdhyojch.supabase.co';
export const KEY = 'sb_publishable_XSWkGRPhxqtXuanimcNf5Q_peLNeNFc';
const post = (fn, args) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
  .then(r => { if (!r.ok) throw new Error('Le château ne répond pas (' + r.status + ')'); return r.json(); });
export const ms = s => s == null ? null : Date.parse(typeof s === 'string' ? s.replace(/(\.\d{3})\d+/, '$1') : s);
export const loadImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

export async function loadFige(key) {
  const [base, events, ledger, faces] = await Promise.all([post('souvenir', { p_key: key, p_part: 'base' }), post('souvenir', { p_key: key, p_part: 'events' }), post('souvenir', { p_key: key, p_part: 'ledger' }), post('souvenir_faces', { p_key: key }).catch(() => ({}))]);
  if (!base || base.err) throw new Error(base && base.err === 'auth' ? 'clé' : 'données');
  return new Fige(base, events, ledger || [], faces && !faces.err ? faces : {});   // les visages se décodent à part (loadFaces), quand la page a fini d'être grattée
}
export const photoOf = (key, id) => post('souvenir', { p_key: key, p_part: 'photo', p_arg: id });
export const thumbsTo = (key, iso) => post('souvenir', { p_key: key, p_part: 'thumbs', p_arg: iso });
export const prixImgOf = (key, k) => post('souvenir', { p_key: key, p_part: 'prix_img', p_arg: k });
export const souvImgOf = (key, k) => post('souvenir', { p_key: key, p_part: 'img', p_arg: k });   // images ajoutées après le week-end

export class Fige {
  constructor(base, ev, ledger, faces) {
    this.base = base; this.ev = ev; this.ledger = ledger; this.facesOver = faces;
    this.all = base.players; this.joueurs = this.all.filter(p => p.role === 'joueur'); this.plebe = this.all.filter(p => p.role === 'plebe');
    this.by = new Map(this.all.map(p => [p.id, p])); this.byName = new Map(this.all.map(p => [p.p, p]));
    for (const p of this.all) { p.inMs = ms(p.in); p.outMs = ms(p.out); p.atMs = ms(p.at); }
    // le journal des points, cumulé par joueur
    this.led = new Map(); for (const l of ledger) { l.T = ms(l.at); if (!this.led.has(l.p)) this.led.set(l.p, []); this.led.get(l.p).push(l); }
    for (const a of this.led.values()) { a.sort((x, y) => x.T - y.T || x.id - y.id); let c = 0; for (const l of a) { c += l.d; l.cum = c; } }
    for (const k of ['feed', 'crier', 'pilori', 'eggs', 'duels', 'photos', 'bin', 'cheats', 'gossip', 'quiz', 'enigme', 'perks', 'spells', 'denounce', 'deniers']) { this[k] = ev[k] || []; for (const x of this[k]) x.T = ms(x.at); }
    for (const x of this.pilori) x.u = ms(x.until);
    for (const x of this.photos) x.dn = ms(x.done);
    for (const x of this.duels) x.dn = ms(x.done);
    for (const x of this.spells) x.e = ms(x.end);
    this.hp = (base.house_points || []).map(x => ({ ...x, T: ms(x.at) }));
    this.badges = (base.house_badge || []).map(x => ({ h: x.house, T: ms(x.created_at) }));
    this.rooms = new Map((base.chambres || []).map(c => [c.prenom, c]));
    this.cfg = base.config || {};
    this.img = new Map(); this.src = new Map();
  }
  loadFaces() { return this.facesP || (this.facesP = this.decodeFaces()); }
  async decodeFaces() {
    await Promise.all(this.all.map(async p => { const s = this.facesOver[p.id] || p.selfie; if (!s || !/^data:image\//.test(s)) return; this.src.set(p.id, s); try { this.img.set(p.id, await loadImg(s)); } catch (e) { /* une tête manquante n'arrête rien */ } }));
  }
  P(name) { return this.byName.get(name); }
  scoreAt(id, T) { const a = this.led.get(id); if (!a || !a.length || a[0].T > T) return 0; let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m].T <= T) lo = m; else hi = m - 1; } return a[lo].cum; }
  inAt(p, T) { return p.role === 'joueur' && p.inMs != null && p.inMs <= T && (p.outMs == null || p.outMs > T); }
  pilAt(p, T) { let r = null; for (const x of this.pilori) if (x.p === p.id && x.T <= T && x.u > T) r = { u: x.until, r: x.why, f: x.fine, tom: x.tom || 0, tomv: x.tomv || 0 }; return r; }
  itemsAt(p, T) {
    const first = new Map(); for (const e of this.eggs) if (e.T <= T && /^qr\d+$/.test(e.e) && e.own && !first.has(e.e)) first.set(e.e, e.p);
    return [...first].filter(([, pid]) => pid === p.id).map(([e]) => +e.slice(2));
  }
  eggsOf(id, T) { return this.eggs.filter(e => e.p === id && e.T <= T && !/^qr/.test(e.e)).map(e => e.e); }
  spAt(p, T) { for (const s of this.spells) if (s.to === p.id && s.T <= T && (s.e == null ? s.T + 3600e3 : s.e) > T && s.st !== 'cancel') return s.k; return null; }
  hbAt(T) { const h = [0, 0, 0, 0]; for (const x of this.hp) if (x.T <= T) h[x.h] += x.d; return h; }
  // la liste des joueurs telle que la cour et le téléphone la voient à l'heure T (triée comme le château : score, puis prénom)
  playersAt(T) {
    return this.joueurs.map(p => ({ id: p.id, p: p.p, h: p.h, s: this.scoreAt(p.id, T), v: p.v || 1, g: 0, pil: this.pilAt(p, T), it: this.itemsAt(p, T), in: this.inAt(p, T), sp: this.spAt(p, T) }))
      .sort((a, b) => b.s - a.s || a.p.localeCompare(b.p, 'fr'));
  }
  feedAt(T, n = 12) { const l = this.feed.filter(f => f.T <= T); return l.slice(-n).reverse().map(f => ({ id: f.id, k: f.k, a: f.a, b: f.b, h: f.h, d: f.d, t: f.t, at: f.at })); }
  annAt(T) { let a = null; for (const f of this.feed) if (f.k === 'ann' && f.T <= T && f.T > T - 90 * 60e3) a = { id: f.id, t: f.t, at: f.at }; return a; }
  firstIn() { return Math.min(...this.joueurs.filter(p => p.inMs).map(p => p.inMs)); }
}

// ------------------------------------------------------------------ le téléphone : le vrai jeu, branché sur le château figé
// Chaque fonction de la base est rejouée à l'heure du téléphone, pour le joueur dont c'est le téléphone (« moi »).
export function makeRpc(F, ctl) {
  const me = () => F.by.get(ctl.me), T = () => ctl.now();
  const room = p => { const c = F.rooms.get(p.p); return c ? { n: c.chambre, floor: c.etage, with: c.avec, note: c.note } : null; };
  const state = () => {
    const m = me(), t = T(), pl = F.playersAt(t);
    const photos = F.photos.filter(x => x.T <= t && (x.dn == null || x.dn > t) && (x.m || []).some(k => k.p === m.id)).map(x => ({ id: x.id, creator: x.by, orion: !!x.orion, members: (x.m || []).map(k => ({ id: k.p, c: null })) }));
    const duels = F.duels.filter(d => d.T <= t && (d.m || []).some(k => k.p === m.id) && (d.dn == null || d.dn > t - 20 * 60e3))
      .map(d => ({ id: d.id, creator: d.by, status: d.dn != null && d.dn <= t ? d.st : 'playing', winner: d.dn <= t ? d.w : null, winners: d.dn <= t ? d.ws : null, by: null, cby: null, topic: d.topic, stake: 10, mult: d.mult || 1, at: d.at, pot: d.pot || 0, members: (d.m || []).map(k => ({ id: k.p, a: true, v: null })) })).reverse();
    const ann = F.annAt(t);
    return {
      me: { id: m.id, p: m.p, h: m.h, admin: false, super: false, hp: false, need_s: false, role: m.role, in: F.inAt(m, t), den: 0, spells: 'on', spell_ok: false, champion: null, champ_left: 0, vbets: {}, fans: [], billets: 1, banned: false,
        quiz_left: 0, quiz_at: null, quiz_open: false, duels_left: 8, perks: { own: {}, spare: [], mug: null, asks: [] }, heads: 0, answers: m.answers || {}, egg: F.eggsOf(m.id, t).includes('orion'), eggs: F.eggsOf(m.id, t), orion: false,
        gift: { done: false, open: true, need: 0 }, mission: null, crier: null, adm: null, qr: { n: F.eggs.filter(e => /^qr/.test(e.e) && e.T <= t).length, tot: 8 }, pv: [] },
      players: pl, photos, phres: [], duels, frozen: false, fog: null, golden: null, badges: F.badges.filter(b => b.T <= t).map(b => b.h), gate: false, wait: null,
      cer: null, ann: ann ? { id: ann.id, t: ann.t || '', at: ann.at } : null, freeze_at: F.cfg.freeze_at || null, bt: null, hb: F.hbAt(t), bets: [], trib: [], rumor: null,
      village: F.plebe.map(v => ({ id: v.id, p: v.p, r: 'plebe', h: null, v: 1, ch: v.champion, d: 0 })),
      feed: F.feedAt(t),
    };
  };
  const R = {
    state,
    seen: a => { const s = ctl.seen || (ctl.seen = new Set()); (a.p_keys || []).forEach(k => s.add(k)); return { ok: true, keys: [...s], call: null }; },
    my_room: () => { const m = me(); return F.inAt(m, T()) ? { ok: true, room: room(m) } : { ok: true, room: null }; },
    selfies: a => { const known = a.p_known || {}; return F.all.filter(p => F.src.has(p.id) && +(known[p.id] || 0) < (p.v || 1)).map(p => ({ id: p.id, v: p.v || 1, img: F.src.get(p.id) })); },
    portraits: () => F.joueurs.filter(p => F.src.has(p.id)).map(p => ({ p: p.p, h: p.h, img: F.src.get(p.id) })),
    table_now: () => ({ ok: true, t: null, ht: true }), usage: () => ({ ok: true }), rapt: () => ({ on: false }), miracle: () => ({ on: false }),
    cer_img: () => ({ ok: true, img: null }), cer_wall: () => ({ ok: true, list: [] }), reveil: () => ({ ok: true, first: false }), hibou: () => ({ ok: true, first: false }),
    rsvp: () => ({ ok: true, me: null, oui: 0, retard: 0, non: 0 }), billet_call: () => ({ ok: true }),
    points_log: a => { const t = T(), l = (F.led.get(a.p_player) || []).filter(x => x.T <= t).slice(-300).reverse(); return { ok: true, rows: l.map(x => ({ k: x.k, d: x.d, at: x.at, t: x.k.startsWith('defi') ? (F.duels.find(d => d.id === x.r) || {}).topic || null : null, n: x.k === 'photo' ? ((F.photos.find(p => p.id === x.r) || {}).m || []).length || null : null })) }; },
    gallery: a => { if (a.p_offset) return []; const t = T(); return F.photos.filter(p => p.st === 'valid' && p.dn != null && p.dn <= t).slice(-40).reverse().map(p => ({ id: p.id, thumb: ctl.thumb ? ctl.thumb(p.id) : null, at: p.at, orion: p.orion, members: (p.m || []).map(k => ({ id: k.p, g: k.g })) })); },
    photo_thumb: a => ({ thumb: ctl.thumb ? ctl.thumb(a.p_photo || a.p_id) : null }), photo_full: a => ({ img: ctl.full ? ctl.full(a.p_photo || a.p_id) : null }),
    roster_list: () => F.joueurs.map(p => ({ p: p.p, pris: true })),
    invite: () => ({ p: me().p, pris: true, role: me().role }),
    crier: () => ({ todo: [], done: [] }), ceremony: () => ({ step: 0, n: 0, steps: [], frozen: false }),
    confess: () => ({ ok: true, orders: [], done: [], free: 0, subjects: [] }),
  };
  return (fn, args) => {
    const f = R[fn]; if (f) { try { return f(args || {}); } catch (e) { console.warn('château figé :', fn, e); return { err: 'Le souvenir ne sait pas répondre à cela' }; } }
    return { err: 'Ce geste appartient au week-end : il est fini' };   // toute écriture est refusée poliment
  };
}
