// Les scènes 3D : la cour du château (classement) et le hall d'entrée (accueil).
import * as THREE from './vendor/three.module.min.js';

const HX = [-7.8, -2.6, 2.6, 7.8];
const L = c => new THREE.MeshLambertMaterial({ color: c });
// Texture de pierre de taille dessinée (assises décalées, joints, grain), répétée rx × ry fois.
function stoneTex(rx, ry, base = [235, 226, 208], seed = 5) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, col = k => `rgb(${base.map(v => Math.min(255, Math.round(v * k))).join(',')})`;
  g.fillStyle = col(0.62); g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) { let x = -(r % 2) * 50 - rnd() * 30; while (x < 512) { const bw = 84 + rnd() * 70; g.fillStyle = col(0.84 + rnd() * 0.2); g.fillRect(x + 2, r * 64 + 2, bw - 4, 60); x += bw; } }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.07})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}

function buildChateau() {
  // château de Tharoiseau : corps de logis en pierre blonde, toit d'ardoise à la Mansart avec lucarnes,
  // pavillon d'angle à gauche, tour ronde en poivrière à droite, volets gris-bleu.
  const stone = new THREE.MeshLambertMaterial({ color: 0xeac88c, map: stoneTex(5, 2.5) }), stone2 = L(0xcfa86c), band = L(0xf0dcae), slate = L(0x3f4658), slate2 = L(0x4b3b3f), brick = L(0xa85a3e), shut = L(0x9fb4c2), frameM = L(0xf4ead2);
  const lit = new THREE.MeshBasicMaterial({ color: 0xffd98a }), unlit = new THREE.MeshBasicMaterial({ color: 0x2c3550 });
  const chateau = new THREE.Group();
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); chateau.add(o); return o; };
  const frustum = (w, d, h, k, m, x, y, z) => { // toit : base w×d, sommet réduit du facteur k
    const g = new THREE.CylinderGeometry(k * Math.SQRT1_2, Math.SQRT1_2, h, 4, 1); g.rotateY(Math.PI / 4);
    const o = new THREE.Mesh(g, m); o.scale.set(w, 1, d); o.position.set(x, y + h / 2, z); chateau.add(o); return o;
  };
  const W = 19, H = 8.4, D = 6, FH = 2.8;
  box(W, H, D, stone, 0, H / 2, 0);
  box(W + 0.3, 0.5, D + 0.3, stone2, 0, 0.25, 0);
  for (const y of [FH, 2 * FH, H]) box(W + 0.25, 0.16, D + 0.25, band, 0, y, 0);
  frustum(W + 0.4, D + 0.4, 1.9, 0.86, slate, 0, H, 0);
  frustum((W + 0.4) * 0.86, (D + 0.4) * 0.86, 1.1, 0.3, slate, 0, H + 1.9, 0);
  // pavillon d'angle, en légère avancée
  const PX = -W / 2 - 1.2;
  box(5.2, H, 7.2, stone, PX, H / 2, 0.9);
  for (const y of [FH, 2 * FH, H]) box(5.45, 0.16, 7.45, band, PX, y, 0.9);
  frustum(5.6, 7.6, 2.2, 0.8, slate, PX, H, 0.9);
  frustum(5.6 * 0.8, 7.6 * 0.8, 1.3, 0.15, slate, PX, H + 2.2, 0.9);
  // fenêtres à volets, lucarnes, cheminées
  const winG = new THREE.PlaneGeometry(0.72, 1.55), frG = new THREE.PlaneGeometry(0.9, 1.75), shG = new THREE.PlaneGeometry(0.36, 1.55);
  const windowAt = (x, y, z, on) => {
    const f = new THREE.Mesh(frG, frameM); f.position.set(x, y, z); chateau.add(f);
    const p = new THREE.Mesh(winG, on ? lit : unlit); p.position.set(x, y, z + 0.01); chateau.add(p);
    for (const s of [-1, 1]) { const v = new THREE.Mesh(shG, shut); v.position.set(x + s * 0.66, y, z + 0.01); chateau.add(v); }
  };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < 3; f++) {
    for (let i = 0; i < 7; i++) { const x = -W / 2 + 1.6 + i * (W - 3.2) / 6; if (f === 0 && i === 3) continue; windowAt(x, 1.55 + f * FH, D / 2 + 0.02, rnd() < 0.7); }
    for (const dx of [-1.25, 1.25]) windowAt(PX + dx, 1.55 + f * FH, 0.9 + 3.62, rnd() < 0.7);
  }
  // porte d'entrée à deux battants (elle s'ouvre sur la page d'accueil)
  box(2.5, 3.5, 0.3, band, 0, 2.15, D / 2 + 0.02); box(2.0, 3.0, 0.34, new THREE.MeshBasicMaterial({ color: 0xffd98a }), 0, 1.9, D / 2 + 0.01);
  const woodD = L(0x5a3d28), woodP = L(0x402c1c), knob = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.8, roughness: 0.3 });
  chateau.userData.doors = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * 1.0, 0.4, D / 2 + 0.22); chateau.add(piv);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.0, 0.09), woodD); leaf.position.set(-s * 0.5, 1.5, 0); piv.add(leaf);
    for (const [y, h] of [[0.72, 1.0], [2.15, 1.3]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.66, h, 0.03), woodP); p.position.set(-s * 0.5, y, 0.05); piv.add(p); }
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), knob); k.position.set(-s * 0.9, 1.4, 0.09); piv.add(k);
    return piv;
  }); box(2.6, 0.2, 1.2, band, 0, 0.1, D / 2 + 0.6); box(2, 0.2, 0.7, band, 0, 0.3, D / 2 + 0.4);
  for (let i = 0; i < 6; i++) {
    const x = -W / 2 + 2.4 + i * (W - 4.8) / 5;
    box(0.85, 1.0, 0.9, stone, x, H + 0.75, D / 2 - 0.25); box(0.55, 0.65, 0.05, rnd() < 0.5 ? lit : unlit, x, H + 0.75, D / 2 + 0.21);
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 4), slate); r.rotation.y = Math.PI / 4; r.position.set(x, H + 1.55, D / 2 - 0.25); chateau.add(r);
  }
  box(0.85, 1.0, 0.9, stone, PX, H + 0.8, 0.9 + 3.3); box(0.55, 0.65, 0.05, lit, PX, H + 0.8, 0.9 + 3.76);
  for (const x of [-6.2, -1.6, 2.4, 6.4]) { box(0.8, 2.6, 0.8, brick, x, H + 2.6, -0.6); box(0.95, 0.18, 0.95, band, x, H + 3.9, -0.6); }
  box(0.8, 2.6, 0.8, brick, PX + 1.2, H + 3, -0.4);
  // tour ronde en poivrière, à l'angle droit
  const TX = W / 2 + 0.6, TZ = D / 2 - 0.6, TH = 11.6;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, TH, 24), stone); tower.position.set(TX, TH / 2, TZ); chateau.add(tower);
  const corb = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.15, 0.7, 24), stone2); corb.position.set(TX, TH - 0.2, TZ); chateau.add(corb);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.75, 5.2, 24), slate2); cone.position.set(TX, TH + 2.75, TZ); chateau.add(cone);
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), L(0x222222)); fin.position.set(TX, TH + 5.9, TZ); chateau.add(fin);
  for (let f = 0; f < 4; f++) { const a = 0.25 + (f % 2) * 0.5, y = 1.7 + f * FH; const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.1), f % 2 ? lit : unlit); w.position.set(TX + Math.sin(a) * 2.24, y, TZ + Math.cos(a) * 2.24); w.rotation.y = a; chateau.add(w); }
  // petite échauguette au pied de la façade
  const eg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 12), stone); eg.position.set(4.6, 1.1, D / 2 + 0.5); chateau.add(eg);
  const egc = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.1, 12), slate2); egc.position.set(4.6, 2.75, D / 2 + 0.5); chateau.add(egc);
  return chateau;
}

function buildPark(scene) {
  // haies, arbres, et la colline de Vézelay au loin
  const hedge = L(0x2f5a2a);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 16), hedge); h.position.set(sx * 15.5, 0.65, -6); scene.add(h); }
  const tree = (x, z, s, c) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2 * s, 6), L(0x4a3424)); t.position.set(x, s, z); scene.add(t);
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry((1.9 - i * 0.35) * s, 0), L(c)); f.position.set(x + (i - 1) * 0.5 * s, (2.6 + i * 1.1) * s, z + (i % 2) * 0.4 * s); scene.add(f); } };
  tree(15.5, -11, 2.1, 0x3d6b2c); tree(18.5, -6, 1.5, 0x4d7a30); tree(-18, -9, 1.7, 0x35602a); tree(-20, -2, 1.3, 0x4d7a30);
  const far = new THREE.MeshBasicMaterial({ color: 0x2a2440, fog: false });
  const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12), far); hill.scale.set(1.7, 0.42, 0.6); hill.position.set(-34, -2, -78); scene.add(hill);
  const bas = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 1.5), far); bas.position.set(-34, 11.2, -78); scene.add(bas);
  const bt = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.6, 1.3), far); bt.position.set(-36.2, 12.6, -78); scene.add(bt);
}

export function createCour(canvas, houses, onPick) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return null; }
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3a2f55, 34, 95);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const orbit = { theta: 0, phi: 1.14, r: 27, auto: true, tx: 0, ty: 5.4 };

  scene.add(new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.25));
  const sun = new THREE.DirectionalLight(0xffb86b, 2.3); sun.position.set(-14, 9, 16); scene.add(sun);
  const glow = new THREE.PointLight(0xffc86b, 60, 40); glow.position.set(0, 5, -6); scene.add(glow);

  // sol, étoiles
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: 0x2c4a2c }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const gravel = new THREE.Mesh(new THREE.CircleGeometry(19, 48), new THREE.MeshLambertMaterial({ color: 0x8a7a5e }));
  gravel.rotation.x = -Math.PI / 2; gravel.position.y = 0.01; scene.add(gravel);
  const sp = [];
  for (let i = 0; i < 140; i++) {
    const a = Math.random() * Math.PI * 2, e = Math.random() * 0.9 + 0.5, R = 90;
    sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, fog: false })));

  const chateau = buildChateau(); chateau.position.set(0, 0, -17); chateau.scale.setScalar(0.92); scene.add(chateau); buildPark(scene);

  // bannières des maisons
  const banners = houses.map((h, i) => {
    const g = new THREE.Group(); g.position.set(HX[i], 0, -2.8); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 6), new THREE.MeshLambertMaterial({ color: 0x8a6a2a })); pole.position.y = 4.5; g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 8, 1), new THREE.MeshLambertMaterial({ color: h.c, side: THREE.DoubleSide })); flag.position.set(1.35, 8.1, 0); g.add(flag);
    const label = makeLabel('', 512, 128); label.scale.set(5, 1.25, 1); label.position.set(0, 10.1, 0); g.add(label);
    return { flag, label, text: '' };
  });

  function makeLabel(text, w = 256, h = 96) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.userData = { cv, tex }; drawLabel(s, text); return s;
  }
  function drawLabel(s, text, sub, color) {
    const { cv, tex } = s.userData, c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${cv.height * 0.42}px Inter, sans-serif`; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.75)';
    const y = sub ? cv.height * 0.3 : cv.height * 0.5;
    c.strokeText(text, cv.width / 2, y); c.fillStyle = '#fff'; c.fillText(text, cv.width / 2, y);
    if (sub) {
      c.font = `800 ${cv.height * 0.4}px Fraunces, Georgia, serif`;
      c.strokeText(sub, cv.width / 2, cv.height * 0.74); c.fillStyle = color || '#e7c36a'; c.fillText(sub, cv.width / 2, cv.height * 0.74);
    }
    tex.needsUpdate = true;
  }

  // pantins
  const puppets = new Map();
  const skin = new THREE.MeshLambertMaterial({ color: 0xe8c9a6 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x23293a });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.6, roughness: 0.3, emissive: 0x6b5211 });
  const capeM = L(0xb3202e), yellowM = L(0xf2c230), whiteM = L(0xf1efe9), steelM = new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.7, roughness: 0.35 });
  const limbG = new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8); limbG.translate(0, -0.25, 0);
  const loader = new THREE.TextureLoader();

  function makePuppet(p) {
    const hc = new THREE.MeshLambertMaterial({ color: houses[p.h].c });
    const root = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 1, 20), hc); root.add(ped);
    const fig = new THREE.Group(); fig.scale.setScalar(1.55); root.add(fig);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.32), hc); torso.position.y = 0.86; fig.add(torso);
    const limb = (x, y, mat) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(new THREE.Mesh(limbG, mat)); fig.add(g); return g; };
    const la = limb(-0.37, 1.12, skin), ra = limb(0.37, 1.12, skin), ll = limb(-0.15, 0.55, dark), rl = limb(0.15, 0.55, dark);
    const head = new THREE.Group(); head.position.y = 1.62; fig.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), skin); skull.scale.z = 0.62; head.add(skull);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.41, 28), faceMat); face.position.z = 0.29; head.add(face);
    // la cour : 1er monarque (couronne, cape, sceptre), 2e chevalier (heaume, épée), 3e bouffon (bonnet à grelots), 4e valet (perruque, plateau)
    const put = (parent, geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.visible = false; parent.add(o); return o; };
    const crown = put(head, new THREE.CylinderGeometry(0.36, 0.26, 0.26, 8, 1, true), gold, 0, 0.52, 0); crown.material.side = THREE.DoubleSide;
    const roles = [[crown, put(fig, new THREE.BoxGeometry(0.66, 0.9, 0.05), capeM, 0, 0.78, -0.2), put(ra, new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), gold, 0, -0.66, 0.02), put(ra, new THREE.SphereGeometry(0.08, 10, 8), gold, 0, -1.0, 0.02)], [], [], []];
    const helm = put(head, new THREE.SphereGeometry(0.5, 18, 10, 0, Math.PI * 2, 0, 1.05), steelM, 0, 0.14, 0); helm.scale.z = 0.7;
    roles[1].push(helm, put(head, new THREE.ConeGeometry(0.09, 0.4, 8), capeM, 0, 0.78, 0), put(ra, new THREE.BoxGeometry(0.06, 0.8, 0.02), steelM, 0, -0.95, 0.03), put(ra, new THREE.BoxGeometry(0.26, 0.05, 0.05), gold, 0, -0.54, 0.03));
    for (const s of [-1, 1]) { const c = put(head, new THREE.ConeGeometry(0.15, 0.55, 10), s < 0 ? capeM : yellowM, s * 0.27, 0.52, 0); c.rotation.z = -s * 0.75; roles[2].push(c, put(head, new THREE.SphereGeometry(0.07, 8, 6), gold, s * 0.47, 0.72, 0)); }
    roles[2].push(put(fig, new THREE.TorusGeometry(0.3, 0.06, 6, 12), yellowM, 0, 1.2, 0)); roles[2][4].rotation.x = Math.PI / 2;
    roles[3].push(put(head, new THREE.SphereGeometry(0.22, 12, 10), whiteM, 0, 0.42, -0.08), put(head, new THREE.SphereGeometry(0.16, 10, 8), whiteM, -0.42, 0.08, -0.08), put(head, new THREE.SphereGeometry(0.16, 10, 8), whiteM, 0.42, 0.08, -0.08),
      put(la, new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16), steelM, 0, -0.52, 0.2), put(la, new THREE.CylinderGeometry(0.05, 0.035, 0.14, 8), gold, 0, -0.44, 0.2));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.visible = false; root.add(ring);
    const label = makeLabel(p.p); label.scale.set(2.4, 0.9, 1); label.position.y = 2.75; fig.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 1.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.2; hit.userData.id = p.id; fig.add(hit);
    scene.add(root);
    return { root, ped, fig, la, ra, ll, rl, head, faceMat, roles, ring, label, hit, hNow: 0.4, hTo: 0.4, x: 0, z: 0, phase: Math.random() * 6, img: null, txt: '', rank: 99 };
  }

  function update(players, selfies, meId) {
    if (fontsDirty) { fontsDirty = false; for (const u of puppets.values()) u.txt = ''; banners.forEach(b => { b.text = ''; }); }
    const max = Math.max(1, ...players.map(p => p.s));
    const seen = new Set();
    const byHouse = [[], [], [], []];
    players.forEach((p, i) => { byHouse[p.h].push(p); p._rank = i + 1; });
    byHouse.forEach((list, h) => {
      list.forEach((p, k) => {
        let u = puppets.get(p.id);
        if (!u) { u = makePuppet(p); puppets.set(p.id, u); }
        seen.add(p.id);
        const row = Math.floor(k / 2), col = k % 2, last = (k === list.length - 1 && col === 0);
        u.x = HX[h] + (last ? 0 : (col - 0.5) * 2.1); u.z = 0.5 + row * 2.3;
        u.hTo = 0.4 + 4.4 * (p.s / max);
        u.rank = p._rank;
        const role = p.s > 0 ? p._rank - 1 : 9; u.roles.forEach((objs, r) => objs.forEach(o => { o.visible = r === role; }));
        u.ring.visible = p.id === meId;
        const txt = p.p + '|' + p.s;
        if (txt !== u.txt) { u.txt = txt; drawLabel(u.label, p.p, String(p.s)); }
        const img = selfies[p.id];
        if (img && img !== u.img) {
          u.img = img;
          loader.load(img, t => { t.colorSpace = THREE.SRGBColorSpace; u.faceMat.map = t; u.faceMat.needsUpdate = true; });
        }
      });
      const avg = list.length ? Math.round(list.reduce((a, p) => a + p.s, 0) / list.length) : 0;
      const text = houses[h].n + '|' + avg;
      if (banners[h].text !== text) { banners[h].text = text; drawLabel(banners[h].label, houses[h].n, list.length ? 'moy. ' + avg : '', '#fff'); }
    });
    for (const [id, u] of puppets) if (!seen.has(id)) { scene.remove(u.root); puppets.delete(id); }
  }

  // caméra : glisser pour tourner, pincer pour zoomer
  const ptrs = new Map(); let moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; orbit.auto = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 1) { orbit.theta -= dx * 0.006; orbit.phi = Math.min(1.5, Math.max(0.55, orbit.phi - dy * 0.004)); moved += Math.abs(dx) + Math.abs(dy); }
    else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) orbit.r = Math.min(46, Math.max(9, orbit.r * pinch / d)); pinch = d; moved += 10;
    }
  });
  const up = e => {
    if (ptrs.size === 1 && moved < 8) pick(e);
    ptrs.delete(e.pointerId); pinch = 0;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); orbit.r = Math.min(46, Math.max(9, orbit.r * (1 + e.deltaY * 0.001))); orbit.auto = false; }, { passive: false });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hits = ray.intersectObjects([...puppets.values()].map(u => u.hit));
    if (hits.length && onPick) onPick(hits[0].object.userData.id);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    orbit.rMin = w < h ? 1.12 : 0.9; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  let lost = false, fontsDirty = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fontsDirty = true; });

  let active = false, raf = 0, last = 0, frames = 0, slow = 0;
  function frame(ts) {
    raf = active ? requestAnimationFrame(frame) : 0;
    if (!ptrs.size && ts - last < 30) return; // 30 images/s au repos, 60 pendant qu'on fait tourner la cour
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; const t = ts / 1000;
    // garde-fou performance : on baisse la résolution si le téléphone rame
    frames++; if (dt > 0.045) slow++;
    if (frames === 120) { if (slow > 60 && ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); } frames = 0; slow = 0; }
    if (orbit.auto) orbit.theta = Math.sin(t * 0.18) * 0.3;
    const r = orbit.r * (orbit.rMin || 1);
    cam.position.set(orbit.tx + r * Math.sin(orbit.phi) * Math.sin(orbit.theta), orbit.ty + r * Math.cos(orbit.phi), r * Math.sin(orbit.phi) * Math.cos(orbit.theta));
    cam.lookAt(orbit.tx, orbit.ty, -2);
    for (const u of puppets.values()) {
      u.hNow += (u.hTo - u.hNow) * Math.min(1, dt * 2.5);
      u.root.position.x += (u.x - u.root.position.x) * Math.min(1, dt * 3);
      u.root.position.z += (u.z - u.root.position.z) * Math.min(1, dt * 3);
      u.ped.scale.y = u.hNow; u.ped.position.y = u.hNow / 2;
      const a = t * (u.rank <= 3 ? 5.5 : 2.4) + u.phase, top = u.rank <= 3;
      u.fig.position.y = u.hNow + (top ? Math.abs(Math.sin(a)) * 0.35 : Math.sin(a) * 0.03);
      u.fig.rotation.y = Math.atan2(cam.position.x - u.root.position.x, cam.position.z - u.root.position.z);
      u.la.rotation.z = top ? -2.4 + Math.sin(a) * 0.5 : -0.25 + Math.sin(a) * 0.2;
      u.ra.rotation.z = top ? 2.4 - Math.sin(a + 1) * 0.5 : 0.25 - Math.sin(a) * 0.2;
      u.la.rotation.x = Math.sin(a) * 0.5; u.ra.rotation.x = -Math.sin(a) * 0.5;
      u.ll.rotation.x = Math.sin(a) * (top ? 0.7 : 0.15); u.rl.rotation.x = -Math.sin(a) * (top ? 0.7 : 0.15);
      u.head.rotation.z = Math.sin(a * 0.7) * 0.14;
      u.ring.position.y = 0.05; u.ring.rotation.z = t;
    }
    banners.forEach((b, i) => { b.flag.rotation.y = Math.sin(t * 1.5 + i) * 0.25; });
    renderer.render(scene, cam);
  }
  return {
    update,
    setActive(on) { if (on === active) return; active = on; if (on) { resize(); raf = requestAnimationFrame(frame); } else if (raf) cancelAnimationFrame(raf); },
    isLost: () => lost,
    dispose() { active = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); },
  };
}

function skyTexture() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#141a3c'); gr.addColorStop(0.45, '#4a3566'); gr.addColorStop(0.8, '#c7734f'); gr.addColorStop(1, '#f0b068');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Le valet en livrée qui ouvre la porte en s'inclinant.
function makeValet() {
  const g = new THREE.Group(), coat = L(0x7a1f2b), skin = L(0xe8c9a6), white = L(0xf1efe9), dark = L(0x1c1b22);
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.7, roughness: 0.35, emissive: 0x4a3608 });
  const add = (p, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  for (const s of [-1, 1]) { add(g, new THREE.CylinderGeometry(0.09, 0.075, 0.86, 10), white, s * 0.12, 0.45, 0); add(g, new THREE.BoxGeometry(0.14, 0.08, 0.3), dark, s * 0.12, 0.04, 0.06); add(g, new THREE.BoxGeometry(0.06, 0.03, 0.06), gold, s * 0.12, 0.09, 0.16); }
  const waist = new THREE.Group(); waist.position.y = 0.88; g.add(waist);
  add(waist, new THREE.BoxGeometry(0.52, 0.68, 0.3), coat, 0, 0.34, 0); add(waist, new THREE.BoxGeometry(0.54, 0.5, 0.1), coat, 0, -0.2, -0.12);
  add(waist, new THREE.BoxGeometry(0.07, 0.68, 0.31), gold, 0, 0.34, 0.006);
  for (const y of [0.14, 0.3, 0.46]) for (const s of [-1, 1]) add(waist, new THREE.SphereGeometry(0.025, 8, 6), gold, s * 0.12, y, 0.155);
  for (let i = -1; i <= 1; i++) add(waist, new THREE.SphereGeometry(0.07, 10, 8), white, i * 0.07, 0.62 - Math.abs(i) * 0.03, 0.16);
  const armG = new THREE.CylinderGeometry(0.075, 0.06, 0.6, 10); armG.translate(0, -0.3, 0);
  const arm = s => { const p = new THREE.Group(); p.position.set(s * 0.33, 0.64, 0); waist.add(p); p.add(new THREE.Mesh(armG, coat)); add(p, new THREE.CylinderGeometry(0.068, 0.068, 0.08, 10), gold, 0, -0.56, 0); add(p, new THREE.SphereGeometry(0.07, 10, 8), white, 0, -0.66, 0); return p; };
  const la = arm(1), ra = arm(-1);
  const head = new THREE.Group(); head.position.y = 0.9; waist.add(head);
  add(head, new THREE.SphereGeometry(0.19, 20, 16), skin, 0, 0, 0);
  add(head, new THREE.SphereGeometry(0.2, 16, 12), white, 0, 0.06, -0.05);
  for (const s of [-1, 1]) { add(head, new THREE.SphereGeometry(0.09, 10, 8), white, s * 0.18, -0.04, -0.02); add(head, new THREE.SphereGeometry(0.022, 8, 6), dark, s * 0.07, 0.03, 0.175); }
  add(head, new THREE.SphereGeometry(0.07, 10, 8), white, 0, -0.14, -0.2); add(head, new THREE.BoxGeometry(0.1, 0.06, 0.04), dark, 0, -0.06, -0.21);
  g.userData = { waist, la, ra, head };
  return g;
}

// Le hall d'entrée (page d'accueil) : on remonte l'allée, le valet s'incline et ouvre la porte à deux battants,
// puis on monte l'escalier en colimaçon de la tour, le long des portraits, jusqu'au grand cadre du palier.
// portraits : [{ name, cv }] (canvas dessinés par l'app, partagés avec la liste) ; big : canvas du grand cadre.
export function createHall(canvas, portraits, big, onPick) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const cam = new THREE.PerspectiveCamera(66, 1, 0.1, 220);
  const veil = document.createElement('div'); veil.className = 'veil'; canvas.after(veil);
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const goldM = std({ color: 0xd9b45a, metalness: 0.75, roughness: 0.32, emissive: 0x3a2a08 });

  // ---------- dehors
  const ext = new THREE.Scene(); ext.background = skyTexture(); ext.fog = new THREE.Fog(0x4a3566, 40, 120);
  ext.add(new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.2));
  const sun = new THREE.DirectionalLight(0xffb86b, 2.3); sun.position.set(-14, 9, 16); ext.add(sun);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(70, 48), L(0x2c4a2c)); lawn.rotation.x = -Math.PI / 2; ext.add(lawn);
  const gravel = new THREE.MeshLambertMaterial({ color: 0xa08f72, map: stoneTex(3, 20, [225, 215, 200], 14) });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 50), gravel); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, 10); ext.add(path);
  const ch = buildChateau(); ch.position.set(0, 0, -17); ch.scale.setScalar(0.92); ext.add(ch); buildPark(ext);
  const doors = ch.userData.doors, DZ = -17 + 0.92 * 3.22;
  const doorGlow = new THREE.PointLight(0xffc27a, 0, 14, 1.6); doorGlow.position.set(0, 2, DZ + 1.2); ext.add(doorGlow);
  const flameM = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  for (const s of [-1, 1]) { // lanternes de part et d'autre de la porte
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.1, 8), L(0x22202a)); p.position.set(s * 2.3, 1.05, DZ + 0.9); ext.add(p);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), flameM); f.position.set(s * 2.3, 2.25, DZ + 0.9); ext.add(f);
    const l = new THREE.PointLight(0xffb45a, 9, 9, 1.8); l.position.set(s * 2.3, 2.3, DZ + 1.1); ext.add(l);
  }
  const valet = makeValet(); valet.position.set(1.55, 0, DZ + 1.05); valet.rotation.y = -0.35; ext.add(valet);

  // ---------- dedans : la tour et son escalier en colimaçon
  const hall = new THREE.Scene(); hall.background = new THREE.Color(0x0d0906); hall.fog = new THREE.Fog(0x0d0906, 9, 30);
  hall.add(new THREE.HemisphereLight(0xffe2bd, 0x20140c, 0.42));
  const lamp = new THREE.PointLight(0xffc98a, 13, 16, 1.4); hall.add(lamp);
  const RO = 5.2, RC = 3.0, RN = 0.85, DT = Math.PI * 2 / 26, SR = 0.19;
  const n = portraits.length, TH0 = 1.0, DP = 0.3, THA = 0.2, THB = TH0 + (n - 1) * DP + 0.5, NS = Math.ceil((THB + 0.15) / DT);
  const hAt = th => Math.min(NS, Math.max(0, th / DT)) * SR;
  const at = (th, r, y, v) => (v || new THREE.Vector3()).set(Math.sin(th) * r, y, Math.cos(th) * r);
  const stepM = std({ color: 0xffffff, map: stoneTex(2, 1, [222, 212, 192], 3), roughness: 0.85 });
  const wallM = std({ color: 0xb8a68c, map: stoneTex(14, 7, [176, 158, 128], 8), roughness: 0.95, side: THREE.BackSide });
  const redM = std({ color: 0x8e1f2b, roughness: 0.9 });
  const m4 = new THREE.Matrix4();
  const steps = new THREE.InstancedMesh(new THREE.CylinderGeometry(RO, RO, 0.9, 6, 1, false, 0, DT), stepM, NS);
  const ringG = (a, b) => { const g = new THREE.RingGeometry(a, b, 5, 1, -Math.PI / 2, DT); g.rotateX(-Math.PI / 2); return g; };
  const carpet = new THREE.InstancedMesh(ringG(2.0, 4.1), redM, NS), bord1 = new THREE.InstancedMesh(ringG(1.9, 2.0), goldM, NS), bord2 = new THREE.InstancedMesh(ringG(4.1, 4.2), goldM, NS);
  for (let i = 0; i < NS; i++) {
    m4.makeRotationY(i * DT); m4.setPosition(0, (i + 1) * SR - 0.45, 0); steps.setMatrixAt(i, m4);
    m4.setPosition(0, (i + 1) * SR + 0.012, 0); carpet.setMatrixAt(i, m4); bord1.setMatrixAt(i, m4); bord2.setMatrixAt(i, m4);
  }
  hall.add(steps, carpet, bord1, bord2);
  const HT = NS * SR;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(RO + 0.06, RO + 0.06, HT + 14, 56, 1, true), wallM); wall.position.y = (HT + 14) / 2 - 2; hall.add(wall);
  const newel = new THREE.Mesh(new THREE.CylinderGeometry(RN, RN, HT + 14, 24), std({ color: 0xffffff, map: stoneTex(3, 8, [200, 186, 160], 4), roughness: 0.9 })); newel.position.y = (HT + 14) / 2 - 2; hall.add(newel);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(RO, 40), std({ color: 0x6d5a48, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; hall.add(floor);
  const land = new THREE.Mesh(new THREE.CylinderGeometry(RO, RO, 0.9, 16, 1, false, NS * DT, 1.9), stepM); land.position.y = HT - 0.45; hall.add(land);
  const landC = new THREE.RingGeometry(2.0, 4.1, 16, 1, NS * DT - Math.PI / 2, 1.9); landC.rotateX(-Math.PI / 2);
  const landCM = new THREE.Mesh(landC, redM); landCM.position.y = HT + 0.012; hall.add(landCM);
  // main courante dorée le long du noyau
  const rail = []; for (let i = 0; i <= NS * 2; i++) { const th = i * DT / 2; rail.push(at(th, RN + 0.14, hAt(th) + 1.05)); }
  hall.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), NS * 6, 0.04, 8), goldM));
  // appliques : une flamme entre deux portraits, et trois vraies lumières réparties dans la montée
  const flame2 = new THREE.MeshBasicMaterial({ color: 0xffdf9a });
  for (let k = 0; k < n - 1; k += 2) { const th = TH0 + (k + 0.5) * DP, y = hAt(th) + 2.55;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 6), goldM); b.position.copy(at(th, RO - 0.12, y - 0.2)); hall.add(b);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flame2); f.scale.y = 1.6; f.position.copy(at(th, RO - 0.12, y + 0.03)); hall.add(f); }
  for (const q of [0.2, 0.55, 0.9]) { const th = THA + (THB - THA) * q, l = new THREE.PointLight(0xffb866, 7, 12, 1.6); l.position.copy(at(th, RO - 1.2, hAt(th) + 3)); hall.add(l); }
  // les portraits, sur le mur extérieur, dans l'ordre de la montée
  const picks = [], byName = new Map(), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const pg = new THREE.PlaneGeometry(1.02, 1.355), backG = new THREE.BoxGeometry(1.1, 1.44, 0.07);
  portraits.forEach((p, i) => {
    const th = TH0 + i * DP, y = hAt(th) + 2.15;
    const tex = new THREE.CanvasTexture(p.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = an;
    const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex })); m.position.copy(at(th, RO - 0.16, y)); m.rotation.y = th + Math.PI; m.userData.name = p.name;
    const bk = new THREE.Mesh(backG, goldM); bk.position.copy(at(th, RO - 0.1, y)); bk.rotation.y = th + Math.PI;
    hall.add(bk, m); picks.push(m); byName.set(p.name, tex);
  });
  const THG = NS * DT + 0.75, bigT = new THREE.CanvasTexture(big); bigT.colorSpace = THREE.SRGBColorSpace; bigT.anisotropy = an;
  const bigM = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.52), new THREE.MeshBasicMaterial({ map: bigT })); bigM.position.copy(at(THG, RO - 0.16, HT + 2.2)); bigM.rotation.y = THG + Math.PI; hall.add(bigM);
  const bigB = new THREE.Mesh(new THREE.BoxGeometry(2.04, 2.66, 0.08), goldM); bigB.position.copy(at(THG, RO - 0.09, HT + 2.2)); bigB.rotation.y = THG + Math.PI; hall.add(bigB);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  // toucher un portrait = choisir ce prénom
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let down = null, inside = false;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || !inside || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return;
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam); const h = ray.intersectObjects(picks);
    if (h.length && onPick) onPick(h[0].object.userData.name);
  });

  const T_EXT = 6.6, T_UP = 18, T_HOLD = 3, TOTAL = T_EXT + T_UP + T_HOLD;
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ease = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, t) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
  const A = new THREE.Vector3(2.6, 2.5, 25), B = new THREE.Vector3(0, 1.75, DZ + 0.75), tgt = new THREE.Vector3(), tg2 = new THREE.Vector3();
  let raf = 0, t0 = 0, alive = true, veilNow = '';
  function frame(ts) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    const t = still ? T_EXT + T_UP * 0.4 : ((ts - t0) / 1000) % TOTAL; let fade = 0, tint = '#07050a';
    if (t < T_EXT) {
      inside = false; const u = ease(t / T_EXT), bow = sm(1.7, 3.1, t), open = sm(2.7, 4.9, t);
      cam.position.lerpVectors(A, B, u); cam.lookAt(0, lerp(4.2, 1.75, u), DZ - 0.4);
      doors[0].rotation.y = -open * 1.75; doors[1].rotation.y = open * 1.75; doorGlow.intensity = open * 12;
      const V = valet.userData; V.waist.rotation.x = bow * 1.15; V.head.rotation.x = bow * 0.25; V.ra.rotation.z = -bow * 1.25; V.la.rotation.x = -bow * 0.7;
      const out = sm(T_EXT - 0.9, T_EXT, t);
      if (out > 0) { fade = out; tint = '#ffe7b4'; } else fade = Math.max(0, 1 - t / 0.6);
      renderer.render(ext, cam);
    } else {
      inside = true; const tt = t - T_EXT, u = Math.min(1, tt / T_UP), e = ease(u), hold = Math.max(0, tt - T_UP) / T_HOLD;
      const th = lerp(THA, THB, e) + hold * 0.12, y = hAt(th) + 1.7;
      at(th, RC, y, cam.position);
      at(th + 0.8, RO - 1.5, hAt(th + 0.8) + 1.5, tgt); at(THG, RO - 0.2, HT + 1.75, tg2);
      tgt.lerp(tg2, sm(0.86, 1, u)); cam.lookAt(tgt);
      lamp.position.set(cam.position.x, y + 0.5, cam.position.z);
      const inn = 1 - sm(0, 0.8, tt), out = sm(T_UP + T_HOLD - 0.6, T_UP + T_HOLD, tt);
      if (still) fade = 0; else if (inn > 0) { fade = inn; tint = '#ffe7b4'; } else fade = out;
      renderer.render(hall, cam);
    }
    const key = Math.round(Math.min(1, fade) * 50) + tint;
    if (key !== veilNow) { veilNow = key; veil.style.background = tint; veil.style.opacity = Math.min(1, fade); }
  }
  raf = requestAnimationFrame(frame);
  return {
    touch(name) { const t = byName.get(name); if (t) t.needsUpdate = true; },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); veil.remove(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); },
  };
}
