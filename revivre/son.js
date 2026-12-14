// Le son du souvenir, tout synthétisé (aucun fichier) : une musique de ménestrel en ré dorien (luth pincé, flûte, bourdon),
// et les bruits du château (aiguille, sceau, tampon, cloche de chapitre, foule, tomate, fanfare…).
// createSon({ ctx }) : un AudioContext réel, ou un OfflineAudioContext pour rendre la bande-son d'une vidéo.
const midi = n => 440 * Math.pow(2, (n - 69) / 12), LVL = 2.4;   // niveau général (mesuré : −33 LUFS à 1, environ −25 ici)
// une pièce de 16 mesures à 3 temps (danse), en ré dorien : accords et mélodie, en numéros MIDI
const CHORDS = [[50, 57, 62], [48, 55, 60], [50, 57, 62], [45, 52, 57], [53, 57, 60], [48, 55, 60], [43, 50, 55], [45, 52, 57],
  [50, 57, 62], [48, 55, 60], [46, 53, 58], [45, 52, 57], [43, 50, 55], [48, 55, 60], [45, 52, 57], [50, 57, 62]];
const MEL = [[74, 2], [72, 1], [71, 1], [72, 1], [74, 1], [76, 2], [74, 1], [72, 3], [69, 2], [71, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 2], [69, 1], [69, 3],
  [74, 1], [76, 1], [77, 1], [76, 2], [74, 1], [72, 1], [74, 1], [76, 1], [74, 3], [72, 2], [70, 1], [69, 3], [67, 1.5], [69, 0.5], [70, 1], [69, 3]];   // 48 temps : 16 mesures
const MELT = []; { let b = 0; for (const [n, d] of MEL) { MELT.push([b, n, d]); b += d; } }

export function createSon(o = {}) {
  let ctx = o.ctx || null, out = null, mus = null, sfx = null, rev = null, noiseB = null, muted = !!o.muted, playing = false, nextBar = 0, bar = 0, timer = 0;
  const BEAT = 60 / 112;   // à trois temps, une danse légère
  function init() {
    if (out) return true;
    try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); } } catch (e) { return false; }
    const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 10; cp.ratio.value = 4; cp.attack.value = 0.004; cp.release.value = 0.25; cp.connect(ctx.destination);   // rien ne sature
    out = ctx.createGain(); out.gain.value = muted ? 0 : LVL; out.connect(cp);
    // une salle de pierre : réverbération courte, faite d'un bruit qui s'éteint
    rev = ctx.createConvolver(); const L = Math.round(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, L, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
    rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = 0.22; rev.connect(rg); rg.connect(out);
    mus = ctx.createGain(); mus.gain.value = 0.16; mus.connect(out); mus.connect(rev);
    sfx = ctx.createGain(); sfx.gain.value = 0.55; sfx.connect(out); sfx.connect(rev);
    noiseB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = noiseB.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  const now = () => ctx.currentTime;
  function env(g, t, a, d, peak, sus = 0) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + d); }
  // luth : une corde pincée (dent de scie filtrée, qui s'éteint vite)
  function pluck(f, t, v = 0.5, dur = 1.4, dest = mus) {
    const os = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    os.type = 'sawtooth'; o2.type = 'triangle'; os.frequency.value = f; o2.frequency.value = f * 2.003;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.6), t + 0.35); lp.Q.value = 1.4;
    env(g, t, 0.004, dur, v * 0.32); os.connect(lp); o2.connect(lp); lp.connect(g); g.connect(dest); os.start(t); o2.start(t); os.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  // flûte : un triangle doux, un souffle, un léger vibrato
  function flute(f, t, dur, v = 0.5) {
    const os = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    os.type = 'triangle'; os.frequency.value = f; vib.frequency.value = 5.2; vg.gain.value = f * 0.006; vib.connect(vg); vg.connect(os.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.2, t + 0.06); g.gain.setValueAtTime(v * 0.17, t + Math.max(0.08, dur - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
    os.connect(lp); lp.connect(g); g.connect(mus); os.start(t); vib.start(t); os.stop(t + dur + 0.1); vib.stop(t + dur + 0.1);
  }
  function drone(t, dur) { for (const [n, v] of [[38, 0.07], [45, 0.04]]) { const os = ctx.createOscillator(), g = ctx.createGain(); os.type = 'sine'; os.frequency.value = midi(n); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.4); g.gain.setValueAtTime(v, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur); os.connect(g); g.connect(mus); os.start(t); os.stop(t + dur + 0.05); } }
  function noise(t, dur, { f = 1200, q = 0.8, type = 'bandpass', v = 0.4, a = 0.005, dest = sfx } = {}) {
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseB; bp.type = type; bp.frequency.value = f; bp.Q.value = q;
    env(g, t, a, dur, v); s.connect(bp); bp.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + a + dur + 0.05); return { s, bp, g };
  }
  function tone(f, t, dur, { type = 'sine', v = 0.3, a = 0.005, to = null } = {}) {
    const os = ctx.createOscillator(), g = ctx.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (to) os.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, a, dur, v); os.connect(g); g.connect(sfx); os.start(t); os.stop(t + a + dur + 0.05);
  }
  // une mesure de musique : l'accord arpégé au luth, la mélodie à la flûte deux tours sur trois, le bourdon dessous.
  // Tout dépend du seul numéro de mesure : la vidéo peut rendre n'importe quel passage à part et retomber juste.
  function scheduleBar(t, b = bar) {
    const ch = CHORDS[b % 16], round = Math.floor(b / 16) % 3, pb = (b % 16) * 3;
    if (b % 4 === 0) drone(t, BEAT * 12);
    pluck(midi(ch[0] - 12), t, 0.7, 2.2); [ch[1], ch[2], ch[1] + 12].forEach((n, k) => pluck(midi(n), t + BEAT * (0.5 + k * 0.85), 0.35, 1.1));
    if (round !== 1) for (const [at, n, d] of MELT) if (at >= pb && at < pb + 3) flute(midi(n + (round === 2 ? 12 : 0)), t + BEAT * (at - pb), BEAT * d * 0.94, round === 2 ? 0.35 : 0.5);
    if (b === bar) bar++;
  }
  function pump() { if (!playing || !ctx) return; while (nextBar < now() + 0.6) { scheduleBar(nextBar); nextBar += BEAT * 3; } }
  // les bruits du château
  const FX = {
    cloche(t) { for (const [h, v] of [[1, 0.22], [2.76, 0.08], [5.4, 0.05]]) tone(659 * h, t, 2.4 / h, { v, a: 0.002 }); },   // un nouveau chapitre
    page(t) { const n = noise(t, 0.28, { f: 2600, q: 0.6, v: 0.12, a: 0.03 }); n.bp.frequency.exponentialRampToValueAtTime(900, t + 0.3); },   // une carte se pose
    aiguille(t) { for (let i = 0; i < 6; i++) noise(t + i * 0.19 + Math.random() * 0.04, 0.03, { f: 4200, q: 3, v: 0.07 }); },   // points de broderie
    anneau(t) { tone(1318, t, 0.5, { v: 0.09 }); tone(1975, t + 0.09, 0.6, { v: 0.06 }); },   // à vous de jouer
    ok(t) { tone(880, t, 0.25, { v: 0.12, type: 'triangle' }); tone(1318, t + 0.08, 0.4, { v: 0.1, type: 'triangle' }); },
    sceau(t) { noise(t, 0.09, { f: 1800, q: 0.9, v: 0.5 }); noise(t + 0.05, 0.16, { f: 600, q: 0.7, v: 0.35 }); tone(120, t, 0.18, { v: 0.35, to: 60 }); },
    tampon(t) { tone(90, t, 0.22, { v: 0.6, to: 45 }); noise(t, 0.07, { f: 500, q: 0.6, v: 0.45 }); },
    tomate(t) { noise(t, 0.18, { f: 700, q: 0.5, v: 0.55, type: 'lowpass' }); tone(220, t, 0.12, { v: 0.2, to: 90 }); },
    foule(t, v = 1) { const n = noise(t, 1.6, { f: 900, q: 0.5, v: 0.2 * v, a: 0.35 }); n.bp.frequency.linearRampToValueAtTime(1400, t + 0.8); for (let i = 0; i < 5; i++) tone(260 + Math.random() * 300, t + 0.1 + i * 0.12, 0.5, { type: 'sawtooth', v: 0.015 * v, a: 0.05 }); },
    huee(t) { const n = noise(t, 1.2, { f: 420, q: 0.7, v: 0.2, a: 0.25 }); n.bp.frequency.linearRampToValueAtTime(260, t + 1.2); tone(180, t, 1.1, { type: 'sawtooth', v: 0.03, a: 0.2, to: 120 }); },
    etoiles(t) { [2093, 2637, 3136, 4186].forEach((f, k) => tone(f, t + k * 0.09, 0.9, { v: 0.05 })); },
    fanfare(t) { [[392, 0], [523, 0.16], [659, 0.32], [784, 0.48], [659, 0.68], [784, 0.84]].forEach(([f, d], k) => { tone(f, t + d, k === 5 ? 1.2 : 0.22, { type: 'sawtooth', v: 0.07, a: 0.02 }); tone(f / 2, t + d, k === 5 ? 1.2 : 0.22, { type: 'square', v: 0.03, a: 0.02 }); }); },
    pont(t) { for (let i = 0; i < 14; i++) noise(t + i * 0.11, 0.05, { f: 2400 + Math.random() * 1500, q: 5, v: 0.12 }); tone(70, t + 1.7, 0.5, { v: 0.5, to: 40 }); noise(t + 1.7, 0.4, { f: 300, q: 0.6, v: 0.3, type: 'lowpass' }); },
    faucon(t) { const n = noise(t, 1.1, { f: 800, q: 1.2, v: 0.25, a: 0.4 }); n.bp.frequency.exponentialRampToValueAtTime(2400, t + 1.1); tone(1900, t + 0.7, 0.5, { v: 0.05, to: 1500 }); },
    hibou(t) { tone(392, t, 0.45, { v: 0.16, a: 0.06, to: 370 }); tone(392, t + 0.55, 0.7, { v: 0.16, a: 0.06, to: 350 }); },
    coq(t) { tone(700, t, 0.18, { type: 'sawtooth', v: 0.05, to: 900 }); tone(900, t + 0.2, 0.18, { type: 'sawtooth', v: 0.05, to: 1100 }); tone(1100, t + 0.42, 0.55, { type: 'sawtooth', v: 0.05, to: 700 }); },
    fantome(t) { const os = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(380, t); os.frequency.linearRampToValueAtTime(260, t + 1.6); vib.frequency.value = 6; vg.gain.value = 18; vib.connect(vg); vg.connect(os.frequency); env(g, t, 0.3, 1.5, 0.14); os.connect(g); g.connect(sfx); os.start(t); vib.start(t); os.stop(t + 2); vib.stop(t + 2); },
    boule(t) { for (let i = 0; i < 8; i++) tone(1400 + Math.random() * 900, t + i * 0.07, 0.06, { v: 0.05 }); tone(300, t + 0.7, 0.15, { v: 0.2, to: 200 }); },
    porte(t) { const n = noise(t, 0.5, { f: 500, q: 8, v: 0.18, a: 0.05 }); n.bp.frequency.linearRampToValueAtTime(900, t + 0.5); },
    toc(t) { tone(160, t, 0.08, { v: 0.4, to: 110 }); noise(t, 0.04, { f: 900, q: 1, v: 0.2 }); },
  };
  return {
    get ctx() { return ctx; }, get muted() { return muted; },
    unlock() { if (!init()) return false; if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {}); return true; },
    mute(on) { muted = !!on; if (out) out.gain.setTargetAtTime(muted ? 0 : LVL, now(), 0.08); },
    music(on) { if (!init()) return; if (on && !playing) { playing = true; nextBar = Math.max(now() + 0.1, nextBar); if (!o.offline) timer = setInterval(pump, 150); pump(); } else if (!on && playing) { playing = false; clearInterval(timer); } },
    pause(on) { if (!ctx || o.offline) return; if (on && ctx.state === 'running') ctx.suspend().catch(() => {}); else if (!on && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    play(name, at, v) { if (!init() || !FX[name]) return; try { FX[name](at != null ? at : now() + 0.01, v); } catch (e) { /* un bruit raté n'arrête rien */ } },
    // pour la vidéo, une tranche à la fois : les mesures qui commencent entre a et b (secondes de la vidéo), la musique ayant commencé à « origine » ;
    // « base » : l'instant de la vidéo où commence le contexte hors ligne de la tranche
    renderMusic(a, b, origin = 0, base = a) { init(); const BAR = BEAT * 3; for (let k = Math.max(0, Math.ceil((a - origin) / BAR - 1e-9)); origin + k * BAR < b; k++) scheduleBar(origin + k * BAR - base, k); },
    tail: 4,
    names: Object.keys(FX),
  };
}
