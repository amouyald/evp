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

function buildChateau(open = false) {
  // château de Tharoiseau : corps de logis en pierre blonde, toit d'ardoise à la Mansart avec lucarnes,
  // pavillon d'angle à gauche, tour ronde en poivrière à droite, volets gris-bleu.
  const stone = new THREE.MeshLambertMaterial({ color: 0xeac88c, map: stoneTex(5, 2.5) }), stone2 = L(0xcfa86c), band = L(0xf0dcae), slate = L(0x3f4658), slate2 = L(0x4b3b3f), brick = L(0xa85a3e), shut = L(0x9fb4c2), frameM = L(0xf4ead2);
  const lit = new THREE.MeshBasicMaterial({ color: 0xffd98a }), unlit = new THREE.MeshBasicMaterial({ color: 0x2c3550 });
  if (open) { stone.bumpMap = stone.map; stone.bumpScale = 1.6; lit.toneMapped = false; band.map = stoneTex(1.5, 1.5, [250, 242, 224], 9); band.bumpMap = band.map; band.bumpScale = 1; band.color.set(0xf3e2ba); }   // accueil : relief des assises de pierre, fenêtres éclairées franches
  const chateau = new THREE.Group();
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); chateau.add(o); return o; };
  const frustum = (w, d, h, k, m, x, y, z) => { // toit : base w×d, sommet réduit du facteur k
    const g = new THREE.CylinderGeometry(k * Math.SQRT1_2, Math.SQRT1_2, h, 4, 1); g.rotateY(Math.PI / 4);
    const o = new THREE.Mesh(g, m); o.scale.set(w, 1, d); o.position.set(x, y + h / 2, z); chateau.add(o); return o;
  };
  const W = 19, H = 8.4, D = 6, FH = 2.8;
  if (!open) {
    box(W, H, D, stone, 0, H / 2, 0);
    box(W + 0.3, 0.5, D + 0.3, stone2, 0, 0.25, 0);
    for (const y of [FH, 2 * FH, H]) box(W + 0.25, 0.16, D + 0.25, band, 0, y, 0);
  } else {
    // façade percée d'une vraie porte : on voit le hall depuis l'allée
    const T = 0.5, zf = D / 2 - T / 2, sw = W / 2 - 1;
    for (const s of [-1, 1]) {
      box(sw, H, T, stone, s * (1 + sw / 2), H / 2, zf);
      box(T, H, D, stone, s * (W / 2 - T / 2), H / 2, 0);
      box(sw + 0.15, 0.5, 0.4, stone2, s * (1.3 + sw / 2), 0.25, D / 2 + 0.05);
      box(0.4, 0.16, D + 0.25, band, s * W / 2, FH, 0); box(0.4, 0.16, D + 0.25, band, s * W / 2, 2 * FH, 0);
    }
    box(2, H - 3.4, T, stone, 0, 3.4 + (H - 3.4) / 2, zf); box(2, 0.4, T, stone2, 0, 0.2, zf);
    for (const y of [2 * FH, H]) box(W + 0.25, 0.16, 0.5, band, 0, y, D / 2 - 0.12);
    for (const s of [-1, 1]) box(sw + 0.1, 0.16, 0.5, band, s * (1.15 + sw / 2), FH, D / 2 - 0.12);
  }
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
  if (!open) { box(2.5, 3.5, 0.3, band, 0, 2.15, D / 2 + 0.02); box(2.0, 3.0, 0.34, new THREE.MeshBasicMaterial({ color: 0xffd98a }), 0, 1.9, D / 2 + 0.01); }
  else { for (const s of [-1, 1]) box(0.28, 3.3, 0.62, band, s * 1.14, 2.05, D / 2 - 0.2); box(2.56, 0.3, 0.62, band, 0, 3.55, D / 2 - 0.2); box(1.1, 0.5, 0.2, band, 0, 3.95, D / 2 + 0.06); }
  const woodD = L(0x5a3d28), woodP = L(0x402c1c), knob = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.8, roughness: 0.3 });
  chateau.userData.lit = lit;
  chateau.userData.doors = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * 1.0, 0.4, open ? D / 2 - 0.1 : D / 2 + 0.22); chateau.add(piv);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.0, 0.09), woodD); leaf.position.set(-s * 0.5, 1.5, 0); piv.add(leaf);
    for (const f of open ? [1, -1] : [1]) {
      for (const [y, h] of [[0.72, 1.0], [2.15, 1.3]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.66, h, 0.03), woodP); p.position.set(-s * 0.5, y, f * 0.05); piv.add(p); }
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), knob); k.position.set(-s * 0.9, 1.4, f * 0.09); piv.add(k);
    }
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
  mergeStatic(chateau);   // tout sauf les battants de la porte, qui bougent
  return chateau;
}

// Fusionne les pièces fixes d'un groupe en une seule par matière : le téléphone dessine le château en une dizaine de passes au lieu de 180.
// only : ne fusionner que les pièces de ces matières (pour une scène qui contient aussi des objets animés).
function mergeStatic(group, only) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), by = new Map(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const o of [...group.children]) {
    if (!o.isMesh || o.isInstancedMesh || o.children.length || Array.isArray(o.material) || !o.visible || (only && !only.has(o.material)) || o.userData.name || o.userData.id) continue;
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv; if (!pos || !nor) continue;
    let b = by.get(o.material); if (!b) by.set(o.material, b = { p: [], n: [], u: [], i: [], count: 0 });
    m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k).applyMatrix4(m4); b.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, k).applyMatrix3(n3).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(uv ? uv.getX(k) : 0, uv ? uv.getY(k) : 0);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) b.i.push(g.index.getX(k) + b.count); else for (let k = 0; k < pos.count; k++) b.i.push(k + b.count);
    b.count += pos.count; group.remove(o);
  }
  for (const [mat, b] of by) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i);
    group.add(new THREE.Mesh(g, mat));
  }
}

function buildPark(root) {
  // haies, arbres, et la colline de Vézelay au loin
  const scene = new THREE.Group(), mats = {}, L = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c })); root.add(scene);
  const hedge = L(0x2f5a2a);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 16), hedge); h.position.set(sx * 15.5, 0.65, -6); scene.add(h); }
  const tree = (x, z, s, c) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2 * s, 6), L(0x4a3424)); t.position.set(x, s, z); scene.add(t);
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry((1.9 - i * 0.35) * s, 0), L(c)); f.position.set(x + (i - 1) * 0.5 * s, (2.6 + i * 1.1) * s, z + (i % 2) * 0.4 * s); scene.add(f); } };
  tree(15.5, -11, 2.1, 0x3d6b2c); tree(18.5, -6, 1.5, 0x4d7a30); tree(-18, -9, 1.7, 0x35602a); tree(-20, -2, 1.3, 0x4d7a30);
  const far = new THREE.MeshBasicMaterial({ color: 0x2a2440, fog: false });
  const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12), far); hill.scale.set(1.7, 0.42, 0.6); hill.position.set(-34, -2, -78); scene.add(hill);
  const bas = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 1.5), far); bas.position.set(-34, 11.2, -78); scene.add(bas);
  const bt = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.6, 1.3), far); bt.position.set(-36.2, 12.6, -78); scene.add(bt);
  mergeStatic(scene);
}

// Petit halo rond (étoiles d'Orion, taches de lumière de la boule à facettes).
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.85)'); gr.addColorStop(0.6, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Le drapeau d'une maison : sa couleur, un liseré doré et son emblème.
function flagTex(h) {
  const c = document.createElement('canvas'); c.width = 416; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 416, 256); gr.addColorStop(0, h.c); gr.addColorStop(1, '#000'); g.fillStyle = h.c; g.fillRect(0, 0, 416, 256);
  g.globalAlpha = 0.28; g.fillStyle = gr; g.fillRect(0, 0, 416, 256); g.globalAlpha = 1;
  g.strokeStyle = '#e7c36a'; g.lineWidth = 12; g.strokeRect(10, 10, 396, 236); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeRect(22, 22, 372, 212);
  g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(208, 128, 96, 0, 7); g.fill(); g.strokeStyle = '#e7c36a'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.beginPath(); g.arc(208, 128, 88, 0, 7); g.stroke(); g.fillStyle = '#000';
  g.font = '124px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(h.e, 208, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createCour(canvas, houses, onPick, onEgg) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return null; }
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3a2f55, 34, 95);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const orbit = { theta: 0, phi: 1.14, r: 27, auto: true, tx: 0, ty: 5.4, sky: 0, skyK: 0, intro: 0, dK: 0, thTo: null };

  const hemi = new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb86b, 2.3); sun.position.set(-14, 9, 16); scene.add(sun);
  const glow = new THREE.PointLight(0xffc86b, 60, 40); glow.position.set(0, 5, -6); scene.add(glow);

  // sol, étoiles
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: 0x2c4a2c }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const gravel = new THREE.Mesh(new THREE.CircleGeometry(19, 48), new THREE.MeshLambertMaterial({ color: 0x8a7a5e }));
  gravel.rotation.x = -Math.PI / 2; gravel.position.y = 0.01; scene.add(gravel);
  const sp = [];
  for (let i = 0; i < 170; i++) {
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.05 + 0.3, R = 90;
    sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, fog: false })));

  // Le ciel : Orion au-dessus du château ; à sa droite, l'étoile Polaire, la Petite Ourse qui y pend et la Grande Ourse en dessous
  // (comme on les voit un soir de décembre). Pas de traits, seulement des étoiles. x, y en degrés autour d'un centre, taille, couleur.
  const gtex = glowTex();
  const sky = new THREE.Group(); scene.add(sky);
  function constel(az, el, k, list) {
    const C = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(88);
    const right = new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), upv = new THREE.Vector3().crossVectors(right, C).normalize().negate();
    if (upv.y < 0) upv.negate();
    return list.map(([x, y, sz, col], i) => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: col, transparent: true, depthWrite: false, fog: false }));
      m.position.copy(C).addScaledVector(right, x * k).addScaledVector(upv, y * k); m.scale.setScalar(sz); m.userData = { s: sz, ph: i * 1.7 + az * 9, col: new THREE.Color(col) }; sky.add(m); return m;
    });
  }
  const oStars = constel(-0.1, 0.64, 2.0, [[-4.75, 7.4, 3.0, 0xffb07a], [2.75, 6.3, 2.5, 0xdde6ff], [-2.2, -2.45, 3.4, 0xffffff], [0, -1.2, 3.4, 0xffffff], [2.1, -0.05, 3.4, 0xffffff],
    [-2.95, -9.7, 2.4, 0xdde6ff], [5.4, -8.2, 3.0, 0xbfd6ff], [0, 9.9, 1.7, 0xffffff]]);
  // Polaire, puis Petite Ourse (delta, epsilon, zeta, eta, Pherkad, Kochab), puis Grande Ourse (Dubhe, Merak, Phecda, Megrez, Alioth, Mizar, Alkaid).
  // Merak et Dubhe pointent vers la Polaire, comme dans le vrai ciel.
  constel(0.36, 0.86, 0.56, [[0, 0, 3.2, 0xfff4d6], [-2.9, -1.8, 1.5, 0xffffff], [-5.7, -5.5, 1.5, 0xffffff], [-6.2, -10.5, 1.6, 0xffffff], [-8.9, -11.1, 1.4, 0xffffff], [-7.6, -16.5, 2.0, 0xdde6ff], [-4.7, -15.1, 2.4, 0xffd2a1],
    [18.0, -21.8, 2.6, 0xffe2b0], [21.6, -25.8, 2.4, 0xffffff], [16.5, -32.4, 2.4, 0xffffff], [12.1, -30.7, 1.9, 0xffffff], [7.1, -33.3, 2.6, 0xffffff], [2.8, -35.0, 2.4, 0xffffff], [-1.0, -40.7, 2.5, 0xdde6ff]]);
  // La ceinture d'Orion : trois étoiles un peu plus vives, qui scintillent. Chacune s'allume quand on la touche et le reste ; les trois allumées, le secret est trouvé.
  const belt = [oStars[2], oStars[3], oStars[4]], beltLit = [false, false, false], warm = new THREE.Color(0xffe2a0);
  const halos = belt.map(st => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xffe9a8, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    m.position.copy(st.position); m.scale.setScalar(6); sky.add(m); return m;
  });
  let hover = -1, oFlash = 0;

  const chateau = buildChateau(); chateau.position.set(0, 0, -17); chateau.scale.setScalar(0.92); scene.add(chateau); buildPark(scene);
  const litM = chateau.userData.lit, litBase = litM.color.clone();

  // bannières des maisons, avec leur emblème
  const banners = houses.map((h, i) => {
    const g = new THREE.Group(); g.position.set(HX[i], 0, -2.8); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 6), new THREE.MeshLambertMaterial({ color: 0x8a6a2a })); pole.position.y = 4.5; g.add(pole);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.7, roughness: 0.3, emissive: 0x4a3608 })); top.position.y = 9.1; g.add(top);
    const fg = new THREE.PlaneGeometry(2.9, 1.8, 10, 1);
    const flag = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: 0xffffff, map: flagTex(h), side: THREE.DoubleSide })); flag.position.set(1.5, 7.95, 0); g.add(flag);
    const neon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 8.6, 8), new THREE.MeshBasicMaterial({ color: h.c })); neon.position.y = 4.5; neon.visible = false; g.add(neon);
    const label = makeLabel('', 512, 128); label.scale.set(5, 1.25, 1); label.position.set(0, 10.3, 0); g.add(label);
    return { flag, fg, base: Float32Array.from(fg.attributes.position.array), neon, label, text: '' };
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

  // mode disco : boule à facettes, faisceaux, taches de lumière, néons
  const disco = { on: false, beat: null, k: 0, g: new THREE.Group() };
  disco.g.visible = false; scene.add(disco.g);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.22, flatShading: true, emissive: 0x30304a }));
  ball.position.set(0, 12.2, 1.5); disco.g.add(ball);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 9, 4), new THREE.MeshBasicMaterial({ color: 0x555566 })); wire.position.set(0, 17.8, 1.5); disco.g.add(wire);
  const DCOL = [0xff2d95, 0x28e0ff, 0xffe14a, 0x7cff4a, 0xb14aff, 0xff7a1a];
  const beams = DCOL.slice(0, 5).map((col, i) => {
    const g = new THREE.CylinderGeometry(0.06, 2.6, 13, 14, 1, true); g.translate(0, -6.5, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.copy(ball.position); m.userData.i = i; disco.g.add(m); return m;
  });
  const dLights = DCOL.slice(0, 3).map(col => { const l = new THREE.PointLight(col, 0, 42, 1.3); disco.g.add(l); return l; });
  const dotPos = [], dotCol = [], cc = new THREE.Color();
  for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = 2 + Math.sqrt(Math.random()) * 17; dotPos.push(Math.cos(a) * r, 0.06 + Math.random() * 0.02, Math.sin(a) * r); cc.set(DCOL[i % 6]); dotCol.push(cc.r, cc.g, cc.b); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dotPos, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(dotCol, 3));
  const dots = new THREE.Points(dg, new THREE.PointsMaterial({ size: 1.5, map: gtex, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  disco.g.add(dots);
  const ringN = new THREE.Mesh(new THREE.TorusGeometry(19, 0.13, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff2d95, fog: false })); ringN.rotation.x = Math.PI / 2; ringN.position.y = 0.2; disco.g.add(ringN);
  const fogBase = scene.fog.color.clone(), fogDisco = new THREE.Color(0x0b0618), gravelBase = gravel.material.color.clone(), groundBase = ground.material.color.clone();

  // pantins
  const puppets = new Map();
  // le pilori : un carcan par condamné, au premier rang ; la foule lui lance des tomates
  const woodM = L(0x6b4a2b), woodD = L(0x4a3320), tomM = L(0xd0312d), stocks = [];
  function makeStocks() {
    const g = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1.7), woodD); plank.position.y = -0.14; g.add(plank);
    for (const sd of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.9, 0.26), woodM); post.position.set(sd * 1.55, 1.25, 0); g.add(post); }
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.5, 0.18), woodM); board.position.set(0, 1.98, 0.04); g.add(board);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.1), steelM); lock.position.set(1.4, 1.98, 0.18); g.add(lock);
    const tom = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), tomM); tom.visible = false; g.add(tom);
    const splat = new THREE.Mesh(new THREE.CircleGeometry(0.34, 12), new THREE.MeshBasicMaterial({ color: 0xc02420, transparent: true, opacity: 0, depthWrite: false })); splat.position.set(0.12, 2.68, 0.62); g.add(splat);
    g.visible = false; scene.add(g);
    return { g, tom, splat, ph: Math.random() * 5, u: null };
  }
  const pilNow = p => { if (!p.pil || !p.pil.u) return false; const d = new Date(String(p.pil.u).replace(/(\.\d{3})\d+/, '$1')); return !isNaN(d) && d > Date.now(); };
  const skin = new THREE.MeshLambertMaterial({ color: 0xe8c9a6 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x23293a });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.6, roughness: 0.3, emissive: 0x6b5211 });
  const capeM = L(0xb3202e), yellowM = L(0xf2c230), whiteM = L(0xf1efe9), steelM = new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.7, roughness: 0.35 });
  const loader = new THREE.TextureLoader();
  // Corps du pantin : géométries partagées (cuisse, tibia, bras en deux segments, torse cintré) et tissus.
  const cyl = (rt, rb, len, seg = 12) => { const g = new THREE.CylinderGeometry(rt, rb, len, seg); g.translate(0, -len / 2, 0); return g; };
  const flat = (g, sx, sy, sz) => { g.scale(sx, sy, sz); return g; };
  const G = {
    thigh: cyl(0.1, 0.082, 0.3), shin: cyl(0.076, 0.058, 0.28), knee: new THREE.SphereGeometry(0.082, 10, 8), shoe: flat(new THREE.SphereGeometry(0.09, 10, 8), 0.8, 0.5, 1.6),
    pelvis: flat(new THREE.CylinderGeometry(0.195, 0.2, 0.16, 14), 1, 1, 0.68), torso: flat(new THREE.CylinderGeometry(0.255, 0.19, 0.5, 16), 1, 1, 0.64), shoulders: flat(new THREE.SphereGeometry(0.255, 16, 10), 1, 0.42, 0.64),
    belt: flat(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14), 1, 1, 0.68), neck: new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10),
    shoulder: new THREE.SphereGeometry(0.095, 10, 8), upper: cyl(0.085, 0.07, 0.27), elbow: new THREE.SphereGeometry(0.07, 10, 8), fore: cyl(0.066, 0.052, 0.26), hand: flat(new THREE.SphereGeometry(0.062, 10, 8), 0.85, 1.15, 0.7),
    skull: flat(new THREE.SphereGeometry(0.44, 24, 18), 1, 1, 0.86), face: new THREE.CircleGeometry(0.4, 32),
  };
  const side2 = m => { m.side = THREE.DoubleSide; return m; };
  const shoeM = L(0x15161d), beltM = L(0x3a2a1c), blackM = L(0x121218), purpleM = L(0x5b2a86), greenM = L(0x2f8a4a), liveryM = L(0x1f3a6b), woodM2 = L(0x6a4526);
  const capeM2 = side2(L(0xa3182a)), goldS = side2(new THREE.MeshStandardMaterial({ color: 0xf0c84a, metalness: 0.75, roughness: 0.25, emissive: 0x6b5211 }));
  const steelS = side2(new THREE.MeshStandardMaterial({ color: 0xb4bec9, metalness: 0.8, roughness: 0.28 })), rubyM = new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.3, roughness: 0.2, emissive: 0x4a0510 });
  const sapphM = new THREE.MeshStandardMaterial({ color: 0x1f4fd8, metalness: 0.3, roughness: 0.2, emissive: 0x0a1c55 }), glassM = new THREE.MeshStandardMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.75, roughness: 0.1 });
  const UPV = new THREE.Vector3(0, 1, 0), V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  function makePuppet(p) {
    const hc = new THREE.MeshLambertMaterial({ color: houses[p.h].c });
    const root = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 1, 20), hc); root.add(ped);
    const fig = new THREE.Group(); fig.scale.setScalar(1.5); root.add(fig);
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); parent.add(o); return o; };
    const leg = s => { const hip = new THREE.Group(); hip.position.set(s * 0.12, 0.68, 0); fig.add(hip); add(hip, G.thigh, dark);
      const kn = new THREE.Group(); kn.position.y = -0.3; kn.rotation.x = 0.12; hip.add(kn); add(kn, G.knee, dark); add(kn, G.shin, dark); add(kn, G.shoe, shoeM, 0, -0.3, 0.06); hip.userData.kn = kn; return hip; };
    const ll = leg(-1), rl = leg(1);
    add(fig, G.pelvis, dark, 0, 0.7, 0); add(fig, G.torso, hc, 0, 1.0, 0); add(fig, G.shoulders, hc, 0, 1.25, 0); add(fig, G.belt, beltM, 0, 0.77, 0);
    add(fig, new THREE.BoxGeometry(0.07, 0.07, 0.02), gold, 0, 0.77, 0.14); add(fig, G.neck, skin, 0, 1.34, 0);
    const arm = s => { const sh = new THREE.Group(); sh.position.set(s * 0.3, 1.22, 0); fig.add(sh); add(sh, G.shoulder, hc); add(sh, G.upper, hc);
      const el = new THREE.Group(); el.position.y = -0.27; el.rotation.x = -0.32; sh.add(el); add(el, G.elbow, hc); add(el, G.fore, skin);
      const hand = new THREE.Group(); hand.position.y = -0.28; el.add(hand); add(hand, G.hand, skin); sh.userData = { el, hand }; return sh; };
    const la = arm(-1), ra = arm(1);
    const head = new THREE.Group(); head.position.y = 1.78; fig.add(head);
    add(head, G.skull, skin);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    add(head, G.face, faceMat, 0, 0, 0.386);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.visible = false; root.add(ring);
    const label = makeLabel(p.p); label.scale.set(2.4, 0.9, 1); label.position.y = 3.05; fig.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 1.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.3; hit.userData.id = p.id; fig.add(hit);
    scene.add(root);
    return { root, ped, fig, la, ra, ll, rl, head, hc, hcol: new THREE.Color(houses[p.h].c), faceMat, roles: [null, null, null, null], ring, label, hit, hNow: 0.4, hTo: 0.4, x: 0, z: 0, pil: -1, phase: Math.random() * 6, style: puppets.size % 4, img: null, txt: '', rank: 99 };
  }

  // Les tenues de la cour, cousues seulement pour les quatre premiers : 0 monarque, 1 chevalier, 2 bouffon, 3 valet.
  function dress(u, r) {
    const o = [], { fig, head, la, ra, ll, rl } = u, lh = la.userData.hand, rh = ra.userData.hand, lel = la.userData.el, rel = ra.userData.el;
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); o.push(m); return m; };
    const taper = (parent, pts, rad, mat) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], d = pts[i + 1].clone().sub(a), len = d.length();
      const m = add(parent, new THREE.CylinderGeometry(rad[i + 1], rad[i], len, 10), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPV, d.normalize());
      add(parent, new THREE.SphereGeometry(rad[i + 1], 10, 8), mat).position.copy(pts[i + 1]); } };
    const aim = (m, x, y, z) => { m.quaternion.setFromUnitVectors(UPV, V3(x, y, z).normalize()); return m; };
    if (r === 0) {
      // couronne fermée : bandeau, fleurons perlés, pierres, calotte de velours, arches et globe
      const cr = new THREE.Group(); cr.position.y = 0.36; head.add(cr); o.push(cr);
      const c = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); cr.add(m); return m; };
      c(new THREE.CylinderGeometry(0.335, 0.315, 0.14, 24, 1, true), goldS);
      for (const y of [-0.07, 0.07]) c(new THREE.TorusGeometry(0.328, 0.022, 8, 28), goldS, 0, y, 0).rotation.x = Math.PI / 2;
      c(flat(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 1, 0.85, 1), capeM2, 0, 0.05, 0);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, tall = i % 2 === 0, h = tall ? 0.2 : 0.11, x = Math.sin(a) * 0.325, z = Math.cos(a) * 0.325;
        c(new THREE.ConeGeometry(tall ? 0.055 : 0.04, h, 8), goldS, x, 0.07 + h / 2, z); c(new THREE.SphereGeometry(0.03, 8, 6), whiteM, x, 0.085 + h, z);
        c(new THREE.SphereGeometry(0.036, 10, 8), tall ? rubyM : sapphM, Math.sin(a) * 0.336, 0, Math.cos(a) * 0.336); }
      for (const ry of [0, Math.PI / 2]) { const ar = c(new THREE.TorusGeometry(0.3, 0.02, 6, 18, Math.PI), goldS, 0, 0.07, 0); ar.rotation.y = ry; ar.scale.y = 0.75; }
      c(new THREE.SphereGeometry(0.055, 12, 10), goldS, 0, 0.33, 0); c(new THREE.BoxGeometry(0.025, 0.12, 0.025), goldS, 0, 0.43, 0); c(new THREE.BoxGeometry(0.08, 0.025, 0.025), goldS, 0, 0.44, 0);
      // manteau rouge bordé d'hermine
      const cape = add(fig, new THREE.CylinderGeometry(0.33, 0.52, 1.12, 20, 1, true, Math.PI / 2, Math.PI), capeM2, 0, 0.72, -0.02); cape.scale.z = 0.8;
      const col = add(fig, new THREE.TorusGeometry(0.27, 0.085, 10, 24), whiteM, 0, 1.28, 0); col.rotation.x = Math.PI / 2; col.scale.y = 0.72;
      for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325; add(fig, new THREE.SphereGeometry(0.02, 6, 5), blackM, Math.sin(a) * 0.3, 1.33, Math.cos(a) * 0.3 * 0.72 + 0.04); }
      const hem = add(fig, new THREE.TorusGeometry(0.52, 0.06, 8, 20, Math.PI), whiteM, 0, 0.17, -0.02); hem.rotation.x = -Math.PI / 2; hem.scale.y = 0.8;
      const ch = add(fig, new THREE.TorusGeometry(0.17, 0.016, 6, 22), goldS, 0, 1.1, 0.1); ch.rotation.x = 1.15; add(fig, new THREE.SphereGeometry(0.045, 10, 8), rubyM, 0, 0.96, 0.185);
      // sceptre et globe
      add(rh, new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), goldS, 0, 0.02, 0.1).rotation.x = Math.PI / 2 - 0.9;
      const tip = V3(0, 0.02 + Math.sin(0.9) * 0.4, 0.1 + Math.cos(0.9) * 0.4); add(rh, new THREE.SphereGeometry(0.065, 12, 10), goldS).position.copy(tip); add(rh, new THREE.SphereGeometry(0.035, 10, 8), rubyM).position.copy(tip).add(V3(0, 0.07, 0.05));
      add(lh, new THREE.SphereGeometry(0.1, 14, 12), sapphM, 0, -0.04, 0.08); add(lh, new THREE.TorusGeometry(0.1, 0.014, 6, 20), goldS, 0, -0.04, 0.08).rotation.x = Math.PI / 2;
      add(lh, new THREE.BoxGeometry(0.02, 0.1, 0.02), goldS, 0, 0.1, 0.08); add(lh, new THREE.BoxGeometry(0.07, 0.02, 0.02), goldS, 0, 0.11, 0.08);
    } else if (r === 1) {
      // armure : plastron, tassettes, gorgerin, épaulières, canons d'avant-bras, heaume à plumet, épée et écu aux couleurs de la maison
      add(fig, flat(new THREE.SphereGeometry(0.275, 18, 14), 1, 1.05, 0.72), steelS, 0, 1.04, 0.01);
      add(fig, flat(new THREE.CylinderGeometry(0.215, 0.28, 0.2, 14, 1, true), 1, 1, 0.7), steelS, 0, 0.72, 0);
      add(fig, new THREE.TorusGeometry(0.12, 0.05, 8, 16), steelS, 0, 1.33, 0).rotation.x = Math.PI / 2;
      add(fig, new THREE.BoxGeometry(0.03, 0.4, 0.02), goldS, 0, 1.05, 0.2);
      for (const sh of [la, ra]) { add(sh, flat(new THREE.SphereGeometry(0.14, 12, 10), 1.1, 0.8, 1.1), steelS, 0, 0.02, 0); add(sh.userData.el, cyl(0.078, 0.066, 0.22), steelS, 0, -0.02, 0); add(sh.userData.hand, new THREE.SphereGeometry(0.075, 10, 8), steelS); }
      for (const hp of [ll, rl]) add(hp.userData.kn, cyl(0.086, 0.068, 0.26), steelS, 0, 0.0, 0);
      const helm = add(head, new THREE.SphereGeometry(0.485, 22, 16, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6), steelS); helm.scale.z = 0.9;
      add(head, new THREE.CylinderGeometry(0.46, 0.46, 0.11, 12, 1, true, -0.85, 1.7), steelS, 0, 0.33, 0).scale.z = 0.9;
      add(head, new THREE.BoxGeometry(0.035, 0.07, 0.75), goldS, 0, 0.47, -0.05);
      taper(head, [V3(0, 0.46, -0.08), V3(0, 0.74, -0.16), V3(0, 0.86, -0.38), V3(0, 0.78, -0.62)], [0.05, 0.1, 0.085, 0.03], capeM2);
      add(rh, new THREE.BoxGeometry(0.07, 0.02, 0.9), steelS, 0, 0, 0.55); add(rh, new THREE.BoxGeometry(0.28, 0.045, 0.045), goldS, 0, 0, 0.09); add(rh, new THREE.SphereGeometry(0.04, 8, 6), goldS, 0, 0, -0.08);
      const shp = new THREE.Shape(); shp.moveTo(-0.24, 0.27); shp.lineTo(0.24, 0.27); shp.lineTo(0.24, -0.02); shp.quadraticCurveTo(0.2, -0.26, 0, -0.38); shp.quadraticCurveTo(-0.2, -0.26, -0.24, -0.02); shp.closePath();
      const shield = add(lel, new THREE.ExtrudeGeometry(shp, { depth: 0.04, bevelEnabled: false }), u.hc, -0.11, -0.12, 0.02); shield.rotation.y = -Math.PI / 2;
      add(lel, new THREE.BoxGeometry(0.02, 0.62, 0.05), goldS, -0.16, -0.17, 0.02); add(lel, new THREE.BoxGeometry(0.02, 0.05, 0.46), goldS, -0.16, -0.02, 0.02);
    } else if (r === 2) {
      // bouffon : pourpoint mi-parti rouge et jaune, basques et collerette à pointes et grelots, bonnet à trois cornes, poulaines, marotte
      for (const s of [-1, 1]) { add(fig, flat(new THREE.CylinderGeometry(0.265, 0.2, 0.53, 10, 1, true, s < 0 ? Math.PI : 0, Math.PI), 1, 1, 0.66), s < 0 ? capeM2 : side2(yellowM), 0, 1.0, 0); add(fig, flat(new THREE.SphereGeometry(0.265, 12, 8, s < 0 ? Math.PI : 0, Math.PI), 1, 0.42, 0.66), s < 0 ? side2(yellowM) : capeM2, 0, 1.25, 0); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39, m = i % 2 ? capeM2 : yellowM, x = Math.sin(a), z = Math.cos(a) * 0.68;
        aim(add(fig, new THREE.ConeGeometry(0.075, 0.24, 8), m, x * 0.22, 0.66, z * 0.22), x * 0.25, -1, z * 0.25); add(fig, new THREE.SphereGeometry(0.03, 8, 6), goldS, x * 0.25, 0.53, z * 0.25);
        aim(add(fig, new THREE.ConeGeometry(0.07, 0.26, 8), i % 2 ? yellowM : capeM2, x * 0.24, 1.3, z * 0.24), x, -0.45, z); add(fig, new THREE.SphereGeometry(0.032, 8, 6), goldS, x * 0.36, 1.245, z * 0.36); }
      add(head, flat(new THREE.SphereGeometry(0.455, 20, 12, 0, Math.PI * 2, 0, 1.12), 1, 1, 0.88), purpleM, 0, 0.02, 0);
      const band = add(head, new THREE.TorusGeometry(0.405, 0.05, 8, 26), yellowM, 0, 0.215, 0); band.rotation.x = Math.PI / 2; band.scale.y = 0.78;
      taper(head, [V3(-0.2, 0.36, 0), V3(-0.5, 0.6, 0), V3(-0.76, 0.52, 0.03), V3(-0.86, 0.26, 0.06)], [0.15, 0.11, 0.07, 0.03], capeM2); add(head, new THREE.SphereGeometry(0.065, 10, 8), goldS, -0.87, 0.2, 0.06);
      taper(head, [V3(0.2, 0.36, 0), V3(0.5, 0.6, 0), V3(0.76, 0.52, 0.03), V3(0.86, 0.26, 0.06)], [0.15, 0.11, 0.07, 0.03], yellowM); add(head, new THREE.SphereGeometry(0.065, 10, 8), goldS, 0.87, 0.2, 0.06);
      taper(head, [V3(0, 0.42, -0.05), V3(0, 0.78, -0.12), V3(0, 0.96, 0.08), V3(0, 0.86, 0.32)], [0.15, 0.11, 0.07, 0.03], greenM); add(head, new THREE.SphereGeometry(0.065, 10, 8), goldS, 0, 0.82, 0.37);
      [ll, rl].forEach((hp, i) => { const kn = hp.userData.kn, m = i ? capeM2 : yellowM; add(kn, cyl(0.08, 0.062, 0.27), i ? yellowM : capeM2); taper(kn, [V3(0, -0.3, 0.14), V3(0, -0.29, 0.3), V3(0, -0.2, 0.37)], [0.05, 0.035, 0.014], m); add(kn, new THREE.SphereGeometry(0.03, 8, 6), goldS, 0, -0.17, 0.38); });
      add(la.userData.el, cyl(0.07, 0.056, 0.26), yellowM); add(ra.userData.el, cyl(0.07, 0.056, 0.26), capeM2);
      add(rh, new THREE.BoxGeometry(0.03, 0.03, 0.62), woodM2, 0, 0, 0.26); add(rh, new THREE.SphereGeometry(0.075, 12, 10), skin, 0, 0, 0.6);
      for (const s of [-1, 1]) aim(add(rh, new THREE.ConeGeometry(0.04, 0.16, 8), s < 0 ? capeM2 : yellowM, s * 0.07, 0.07, 0.62), s * 0.8, 1, 0);
    } else {
      // valet : habit de livrée à galons, jabot, gants blancs, perruque à rouleaux et catogan, plateau de champagne
      add(fig, flat(new THREE.CylinderGeometry(0.27, 0.22, 0.58, 16, 1, true), 1, 1, 0.68), side2(liveryM), 0, 0.98, 0); add(fig, flat(new THREE.SphereGeometry(0.27, 16, 10), 1, 0.42, 0.68), liveryM, 0, 1.255, 0);
      for (const s of [-1, 1]) { add(fig, new THREE.BoxGeometry(0.18, 0.42, 0.04), liveryM, s * 0.1, 0.52, -0.13); add(fig, new THREE.BoxGeometry(0.03, 0.56, 0.02), goldS, s * 0.035, 0.98, 0.186);
        for (const y of [0.82, 0.98, 1.14]) add(fig, new THREE.SphereGeometry(0.024, 8, 6), goldS, s * 0.1, y, 0.176); }
      for (let k = 0; k < 3; k++) add(fig, new THREE.SphereGeometry(0.065 - k * 0.008, 10, 8), whiteM, 0, 1.27 - k * 0.07, 0.17);
      for (const sh of [la, ra]) { add(sh, new THREE.SphereGeometry(0.1, 10, 8), liveryM); add(sh, cyl(0.09, 0.075, 0.27), liveryM); add(sh.userData.el, cyl(0.072, 0.06, 0.2), liveryM); add(sh.userData.el, new THREE.CylinderGeometry(0.07, 0.07, 0.07, 12), goldS, 0, -0.21, 0); add(sh.userData.hand, new THREE.SphereGeometry(0.068, 10, 8), whiteM); }
      add(head, flat(new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI * 2, 0, 1.15), 1, 1, 0.9), whiteM, 0, 0.01, 0);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(head, new THREE.CylinderGeometry(0.085, 0.085, 0.2, 12), whiteM, s * 0.43, 0.14 - k * 0.15, -0.03).rotation.x = Math.PI / 2;
      taper(head, [V3(0, -0.06, -0.36), V3(0, -0.4, -0.43)], [0.075, 0.05], whiteM); add(head, new THREE.BoxGeometry(0.22, 0.07, 0.04), blackM, 0, -0.12, -0.42);
      const tray = new THREE.Group(); tray.position.set(-0.44, 1.0, 0.3); fig.add(tray); o.push(tray);
      const t = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); tray.add(m); return m; };
      t(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 24), steelS); t(new THREE.TorusGeometry(0.27, 0.018, 6, 28), steelS, 0, 0.015, 0).rotation.x = Math.PI / 2;
      for (const [x, z] of [[-0.1, 0.06], [0.08, 0.1]]) { t(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 10), glassM, x, 0.02, z); t(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), glassM, x, 0.07, z); t(new THREE.CylinderGeometry(0.045, 0.014, 0.14, 12), glassM, x, 0.19, z); }
      t(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), L(0x1d4a2a), 0.02, 0.11, -0.1); t(new THREE.CylinderGeometry(0.022, 0.05, 0.12, 10), L(0x1d4a2a), 0.02, 0.27, -0.1); t(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 10), goldS, 0.02, 0.35, -0.1);
      add(rel, new THREE.BoxGeometry(0.05, 0.24, 0.17), whiteM, 0.07, -0.13, 0.04);
    }
    return o;
  }

  function update(players, selfies, meId, hb, opt) {
    wake(60);
    if (opt && opt.egg && !beltLit.every(Boolean)) beltLit.fill(true);   // secret déjà trouvé : la ceinture reste allumée
    if (fontsDirty) { fontsDirty = false; for (const u of puppets.values()) u.txt = ''; banners.forEach(b => { b.text = ''; }); }
    const max = Math.max(1, ...players.map(p => p.s));
    const seen = new Set();
    const byHouse = [[], [], [], []];
    players.forEach((p, i) => { byHouse[p.h].push(p); p._rank = i + 1; });
    const jail = players.filter(pilNow);
    while (stocks.length < jail.length) stocks.push(makeStocks());
    stocks.forEach((sk, i) => { sk.g.visible = i < jail.length; sk.u = null; });
    byHouse.forEach((list, h) => {
      const free = list.filter(p => !pilNow(p));
      list.forEach(p => {
        let u = puppets.get(p.id);
        if (!u) { u = makePuppet(p); puppets.set(p.id, u); }
        seen.add(p.id);
        const j = jail.indexOf(p), k = free.indexOf(p);
        u.pil = j;
        if (j >= 0) { u.x = (j - (jail.length - 1) / 2) * 4.2; u.z = 7.2; u.hTo = 0.25; stocks[j].u = u; }
        else {
          const row = Math.floor(k / 2), col = k % 2, last = (k === free.length - 1 && col === 0);
          u.x = HX[h] + (last ? 0 : (col - 0.5) * 2.1); u.z = 0.5 + row * 2.3;
          u.hTo = 0.4 + 4.4 * (p.s / max);
        }
        u.rank = p._rank;
        const role = p.s > 0 ? p._rank - 1 : 9;
        for (let r = 0; r < 4; r++) { if (r === role && !u.roles[r]) u.roles[r] = dress(u, r); if (u.roles[r]) for (const o of u.roles[r]) o.visible = r === role; }
        u.ring.visible = p.id === meId;
        const txt = p.p + '|' + p.s + '|' + (j >= 0 ? 1 : 0);
        if (txt !== u.txt) { u.txt = txt; if (j >= 0) drawLabel(u.label, p.p, 'AU PILORI', '#ef6b6b'); else drawLabel(u.label, p.p, String(p.s)); }
        const img = selfies[p.id];
        if (img && img !== u.img) {
          u.img = img;
          loader.load(img, t => { t.colorSpace = THREE.SRGBColorSpace; u.faceMat.map = t; u.faceMat.needsUpdate = true; wake(10); });
        }
      });
      const bonus = (hb && +hb[h]) || 0, tot = (list.length ? Math.round(list.reduce((a, p) => a + p.s, 0) / list.length) : 0) + bonus;
      const text = houses[h].n + '|' + tot + '|' + list.length;
      if (banners[h].text !== text) { banners[h].text = text; drawLabel(banners[h].label, houses[h].n, list.length || bonus ? String(tot) : '', '#fff'); }
    });
    for (const [id, u] of puppets) if (!seen.has(id)) { scene.remove(u.root); puppets.delete(id); }
  }

  // caméra : glisser pour tourner, pincer pour zoomer
  const ptrs = new Map(); let moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', e => { wake(); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; orbit.auto = false; orbit.thTo = null; try { canvas.setPointerCapture(e.pointerId); } catch (er) {} });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) {   // souris qui survole la ceinture d'Orion : l'étoile visée gagne en éclat
      if (e.pointerType === 'mouse' && !ptrs.size) { const n = beltNear(e.clientX, e.clientY, 30), hv = n.length ? n[0][1] : -1; if (hv !== hover) { hover = hv; canvas.style.cursor = hv >= 0 ? 'pointer' : ''; wake(60); } }
      return;
    }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 1) { orbit.theta -= dx * 0.006; orbit.phi = Math.min(1.5, Math.max(0.55, orbit.phi - dy * 0.004)); moved += Math.abs(dx) + Math.abs(dy); }
    else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) orbit.r = Math.min(46, Math.max(9, orbit.r * pinch / d)); pinch = d; moved += 10;
    }
  });
  const up = e => {
    if (ptrs.size === 1 && moved < 8) pick(e);
    ptrs.delete(e.pointerId); pinch = 0; wake();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; canvas.style.cursor = ''; wake(30); } });
  canvas.addEventListener('wheel', e => { wake(); e.preventDefault(); orbit.r = Math.min(46, Math.max(9, orbit.r * (1 + e.deltaY * 0.001))); orbit.auto = false; }, { passive: false });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  // Les étoiles de la ceinture proches d'un point de l'écran, de la plus proche à la plus lointaine : [distance en pixels, numéro].
  function beltNear(cx, cy, tol) {
    const r = canvas.getBoundingClientRect(), mx = ((cx - r.left) / r.width) * 2 - 1, my = -((cy - r.top) / r.height) * 2 + 1, out = [];
    belt.forEach((st, i) => { v3.copy(st.position).project(cam); if (v3.z > 1) return; const d = Math.hypot((v3.x - mx) * r.width / 2, (v3.y - my) * r.height / 2); if (d < tol) out.push([d, i]); });
    return out.sort((a, b) => a[0] - b[0]);
  }
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hits = ray.intersectObjects([...puppets.values()].map(u => u.hit));
    if (hits.length) { if (onPick) onPick(hits[0].object.userData.id); return; }
    // un toucher sur la ceinture d'Orion : l'étoile s'allume et le reste. Sous un doigt les trois sont serrées :
    // si la plus proche brille déjà, c'est sa voisine encore éteinte qui s'allume.
    const near = beltNear(e.clientX, e.clientY, Math.max(34, r.height * 0.075));
    if (!near.length) return;
    const i = (near.find(x => !beltLit[x[1]]) || near[0])[1];
    wake(120);
    if (!beltLit[i]) { beltLit[i] = true; oFlash = 0.7; }
    if (beltLit.every(Boolean)) { oFlash = 2.2; if (onEgg) onEgg(); }
  }

  let need = 0;   // images encore à dessiner en mode économe (déclaré avant le premier calcul de taille)
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    orbit.rMin = w < h ? 1.12 : 0.9; cam.updateProjectionMatrix(); need = Math.max(need, 5);
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  let lost = false, fontsDirty = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fontsDirty = true; });

  let active = false, raf = 0, last = 0, frames = 0, slow = 0, slow2 = 0, bad2 = 0, introAt = -1e9, pfN = 0, pfSum = 0, pfSlow = 0, eco = false;
  const wake = (n = 40) => { need = Math.max(need, n); };   // en mode économe, on ne redessine que quand quelque chose change
  function frame(ts) {
    raf = active ? requestAnimationFrame(frame) : 0;
    if (!ptrs.size && !disco.on && ts - last < 30) return; // 30 images/s au repos, 60 pendant qu'on fait tourner la cour ou qu'on danse
    if (eco && !ptrs.size && !disco.on) { if (need <= 0) { last = ts; return; } need--; }   // téléphone à la peine : image fixe, redessinée seulement quand il le faut
    const gap = ts - last; if (last && gap < 1000) { pfN++; pfSum += gap; if (gap > 70) pfSlow++; }   // mesure de fluidité, remontée à l'admin
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; const t = ts / 1000;
    // garde-fou performance : on baisse la résolution si le téléphone rame
    // garde-fou en deux paliers : d'abord la finesse d'affichage, puis l'image fixe si chaque image prend encore plus de 70 ms
    frames++; if (dt > 0.045) slow++; if (gap > 70 && gap < 1000) slow2++;
    if (frames === 120) { if (slow > 60 && ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); } else if (slow2 > 60 && ratio <= 1 && !eco && !disco.on) { if (++bad2 >= 2) { eco = true; wake(20); } } else bad2 = 0; frames = 0; slow = 0; slow2 = 0; }
    if (orbit.auto) orbit.theta = Math.sin(t * 0.18) * 0.3;
    // le regard se lève vers le ciel à l'ouverture de la cour (2 secondes), puis quand on le demande
    if (orbit.intro > 0) orbit.intro -= dt;
    orbit.skyK += (((orbit.sky || orbit.intro > 0) ? 1 : 0) - orbit.skyK) * Math.min(1, dt * 2.2);
    orbit.dK += ((orbit.intro > 0 ? 1 : 0) - orbit.dK) * Math.min(1, dt * 2.2);
    // quand on lève les yeux, la vue revient vers Orion ; ensuite on tourne librement pour voir le reste du ciel
    if (orbit.thTo != null && !ptrs.size) { orbit.theta += (orbit.thTo - orbit.theta) * Math.min(1, dt * 3); if (Math.abs(orbit.theta - orbit.thTo) < 0.004) { orbit.theta = orbit.thTo; orbit.thTo = null; } }
    const r = orbit.r * (orbit.rMin || 1), phi = orbit.phi + (1.7 - orbit.phi) * orbit.skyK, th = orbit.theta * (1 - 0.8 * orbit.dK);
    cam.position.set(orbit.tx + r * Math.sin(phi) * Math.sin(th), Math.max(0.6, orbit.ty + r * Math.cos(phi)), r * Math.sin(phi) * Math.cos(th));
    cam.lookAt(orbit.tx, orbit.ty + Math.max(0, phi - 1.5) * 34, -2);
    // disco : fondu d'entrée et de sortie, tout est calé sur le tempo
    disco.k += ((disco.on ? 1 : 0) - disco.k) * Math.min(1, dt * 3);
    const K = disco.k, dOn = K > 0.01, b = disco.beat ? disco.beat() : t * 2, pulse = Math.pow(1 - (b % 1), 2.2);
    if (dOn !== disco.g.visible) { disco.g.visible = dOn; banners.forEach(x => { x.neon.visible = dOn; }); if (!dOn) { litM.color.copy(litBase); for (const u of puppets.values()) u.hc.emissive.setRGB(0, 0, 0); } }
    hemi.intensity = 1.25 - 0.75 * K; sun.intensity = 2.3 - 2.05 * K; glow.intensity = 60 - 45 * K;
    scene.fog.color.copy(fogBase).lerp(fogDisco, K); gravel.material.color.copy(gravelBase).multiplyScalar(1 - 0.45 * K); ground.material.color.copy(groundBase).multiplyScalar(1 - 0.5 * K);
    if (dOn) {
      ball.rotation.y = t * 0.9; dots.rotation.y = t * 0.35; dots.material.opacity = (0.45 + 0.4 * pulse) * K;
      beams.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.75; m.rotation.x = Math.cos(t * 0.7 + i * 2.1) * 0.6 + 0.25; m.material.opacity = (0.07 + 0.1 * pulse) * K; });
      dLights.forEach((l, i) => { const a = t * 0.8 + i * 2.094; l.position.set(Math.cos(a) * 9, 6.5, 1 + Math.sin(a) * 7); l.intensity = (55 + 120 * pulse) * K; l.color.setHSL(((b / 8) + i / 3) % 1, 1, 0.55); });
      ringN.material.color.setHSL((b / 4) % 1, 1, 0.5 + 0.2 * pulse); litM.color.setHSL((Math.floor(b) * 0.17) % 1, 0.95, 0.6);
    }
    for (const u of puppets.values()) {
      u.hNow += (u.hTo - u.hNow) * Math.min(1, dt * 2.5);
      u.root.position.x += (u.x - u.root.position.x) * Math.min(1, dt * 3);
      u.root.position.z += (u.z - u.root.position.z) * Math.min(1, dt * 3);
      u.ped.scale.y = u.hNow; u.ped.position.y = u.hNow / 2;
      const a = t * (u.rank <= 3 ? 5.5 : 2.4) + u.phase, top = u.rank <= 3, face = Math.atan2(cam.position.x - u.root.position.x, cam.position.z - u.root.position.z);
      if (u.pil >= 0) {
        // au pilori : tête et mains dans le carcan, il se débat et fait non de la tête
        u.fig.position.y = u.hNow; u.fig.rotation.y = face; u.fig.rotation.z = Math.sin(t * 3.1 + u.phase) * 0.035;
        u.la.rotation.z = -2.2 + Math.sin(t * 7 + u.phase) * 0.1; u.ra.rotation.z = 2.2 - Math.sin(t * 6.3 + u.phase) * 0.1; u.la.rotation.x = u.ra.rotation.x = 0;
        u.la.userData.el.rotation.x = u.ra.userData.el.rotation.x = 0; u.jailed = true;
        u.ll.rotation.x = Math.sin(t * 6 + u.phase) * 0.3; u.rl.rotation.x = -Math.sin(t * 6 + u.phase) * 0.3;
        u.head.rotation.z = 0; u.head.rotation.y = Math.sin(t * 5.2 + u.phase) * 0.45; u.hc.emissive.setRGB(0, 0, 0);
      } else if (K > 0.5) {
        if (u.jailed) { u.jailed = false; u.head.rotation.y = u.head.rotation.x = 0; u.la.userData.el.rotation.x = u.ra.userData.el.rotation.x = -0.32; }
        // quatre pas de danse, sur le tempo
        const w = Math.PI * b, s1 = Math.sin(w), s2 = Math.sin(w * 2), hop = Math.abs(Math.sin(w)), st = u.style;
        u.fig.position.y = u.hNow + (st === 0 ? hop * 0.42 : hop * 0.12);
        u.fig.rotation.y = face + (st === 2 ? s1 * 0.75 : s1 * 0.15); u.fig.rotation.z = st === 1 ? s1 * 0.16 : 0;
        if (st === 0) { u.la.rotation.z = -2.6 + s2 * 0.3; u.ra.rotation.z = 2.6 - s2 * 0.3; u.la.rotation.x = u.ra.rotation.x = 0; }
        else if (st === 1) { u.la.rotation.z = -1.6 + s1 * 0.9; u.ra.rotation.z = 1.6 + s1 * 0.9; u.la.rotation.x = u.ra.rotation.x = s2 * 0.3; }
        else if (st === 2) { u.la.rotation.z = -0.9; u.ra.rotation.z = 0.9; u.la.rotation.x = -1.2 + s2 * 0.5; u.ra.rotation.x = -1.2 - s2 * 0.5; }
        else { const upB = Math.floor(b) % 2 === 0; u.ra.rotation.z = upB ? 2.5 : 0.5; u.ra.rotation.x = upB ? 0 : -0.9; u.la.rotation.z = -0.9; u.la.rotation.x = -0.5 + s2 * 0.2; }
        u.ll.rotation.x = s1 * 0.5; u.rl.rotation.x = -s1 * 0.5; u.head.rotation.z = s2 * 0.2;
        u.hc.emissive.copy(u.hcol).multiplyScalar(0.08 + 0.3 * pulse);
      } else {
        if (u.jailed) { u.jailed = false; u.head.rotation.y = u.head.rotation.x = 0; u.la.userData.el.rotation.x = u.ra.userData.el.rotation.x = -0.32; }
        u.fig.position.y = u.hNow + (top ? Math.abs(Math.sin(a)) * 0.35 : Math.sin(a) * 0.03);
        u.fig.rotation.y = face; u.fig.rotation.z = 0;
        u.la.rotation.z = top ? -2.4 + Math.sin(a) * 0.5 : -0.25 + Math.sin(a) * 0.2;
        u.ra.rotation.z = top ? 2.4 - Math.sin(a + 1) * 0.5 : 0.25 - Math.sin(a) * 0.2;
        u.la.rotation.x = Math.sin(a) * 0.5; u.ra.rotation.x = -Math.sin(a) * 0.5;
        u.ll.rotation.x = Math.sin(a) * (top ? 0.7 : 0.15); u.rl.rotation.x = -Math.sin(a) * (top ? 0.7 : 0.15);
        u.head.rotation.z = Math.sin(a * 0.7) * 0.14;
      }
      u.ring.position.y = 0.05; u.ring.rotation.z = t;
    }
    // carcans : ils suivent leur condamné ; une tomate part de la foule, s'écrase, la tête part en arrière
    for (const sk of stocks) {
      const u = sk.u; if (!sk.g.visible || !u) continue;
      sk.g.position.set(u.root.position.x, u.hNow, u.root.position.z); sk.g.rotation.y = u.fig.rotation.y;
      const c = (t * 0.42 + sk.ph) % 1, side = Math.floor(t * 0.42 + sk.ph) % 2 ? 1 : -1;
      if (c < 0.5) { const q = c / 0.5; sk.tom.visible = true; sk.tom.position.set(side * 3.4 * (1 - q) + 0.12 * q, 0.7 + (2.68 - 0.7) * q + Math.sin(Math.PI * q) * 1.7, 6.5 * (1 - q) + 0.6 * q); sk.splat.material.opacity = 0; }
      else { sk.tom.visible = false; const f = Math.max(0, 1 - (c - 0.5) / 0.3); sk.splat.material.opacity = 0.85 * f; u.head.rotation.x = -0.4 * f; }
      if (c < 0.5) u.head.rotation.x = 0;
    }
    // les drapeaux ondulent au vent (plus fort quand ça danse)
    banners.forEach((bn, i) => {
      const pos = bn.fg.attributes.position, base = bn.base, sp2 = 3.2 + 5 * K;
      for (let k = 0; k < pos.count; k++) { const x = base[k * 3] + 1.45, amp = 0.05 + x * (0.085 + 0.05 * K); pos.setZ(k, Math.sin(x * 2.4 - t * sp2 + i) * amp); pos.setY(k, base[k * 3 + 1] + Math.sin(x * 1.7 - t * sp2 * 0.8 + i) * amp * 0.25); }
      pos.needsUpdate = true;
    });
    // les étoiles scintillent ; la ceinture d'Orion plus fort que les autres, pour donner envie d'y toucher
    for (const st of sky.children) if (st.userData.s) st.scale.setScalar(st.userData.s * (1 + 0.1 * Math.sin(t * 2.3 + st.userData.ph)));
    belt.forEach((st, i) => {
      const lit = beltLit[i], hv = hover === i, tw = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 2.1);
      st.scale.setScalar(st.userData.s * (lit ? 1.5 : 1.05 + 0.3 * tw + (hv ? 0.5 : 0)) * (1 + 0.3 * Math.min(1, oFlash)));
      st.material.color.copy(st.userData.col).lerp(warm, lit ? 0.6 : 0);
      const hm = halos[i].material; hm.opacity += ((lit ? 0.6 : hv ? 0.35 : 0.12 * tw) - hm.opacity) * Math.min(1, dt * 6);
      halos[i].scale.setScalar(lit ? 8.5 + 0.7 * tw : 6.5);
    });
    if (oFlash > 0) oFlash = Math.max(0, oFlash - dt * 0.55);
    renderer.render(scene, cam);
  }
  return {
    update,
    setDisco(on, beat) { wake(90); disco.on = !!on; disco.beat = on ? beat : null; canvas.classList.toggle('disco', !!on); },
    lookUp(on) { orbit.sky = on ? 1 : 0; orbit.intro = 0; if (on) { orbit.auto = false; orbit.thTo = 0; } wake(90); },
    orion() { const r = canvas.getBoundingClientRect(); return belt.map((st, i) => { v3.copy(st.position).project(cam); return { lit: beltLit[i], x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; }); },
    stats() { return { n: pfN, ms: pfN ? Math.round(pfSum / pfN) : 0, slow: pfN ? Math.round(100 * pfSlow / pfN) : 0, ratio, eco, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; },
    setActive(on) {
      if (on === active) return; active = on;
      if (on) { resize(); last = 0; wake(90); const now = performance.now(); if (!disco.on && !orbit.sky && now - introAt > 90000) { introAt = now; orbit.intro = 2.1; orbit.skyK = 1; orbit.dK = 1; } raf = requestAnimationFrame(frame); }
      else if (raf) cancelAnimationFrame(raf);
    },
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

// Textures dessinées de l'intérieur : dallage en damier, boiseries, tenture, tapis, plafond à caissons.
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
function speckle(g, w, h, n, a, seed = 3) { let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } return rnd; }
const marbleDraw = (g, w, h) => { // deux dalles claires, deux sombres, veinées
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const lightTile = (i + j) % 2 === 0; g.fillStyle = lightTile ? '#e9e2d3' : '#2b2a2f'; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
    g.strokeStyle = lightTile ? 'rgba(120,105,85,.35)' : 'rgba(220,215,205,.22)'; g.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) { g.beginPath(); let x = i * w / 2 + (k * 53 % (w / 2)), y = j * h / 2; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += ((k * 7 + s * 13) % 30) - 13; y += h / 12; g.lineTo(Math.max(i * w / 2, Math.min((i + 1) * w / 2, x)), y); } g.stroke(); }
  }
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(0, 0, w / 2, h / 2); g.strokeRect(w / 2, h / 2, w / 2, h / 2); speckle(g, w, h, 1500, 0.05);
};
const woodDraw = (g, w, h) => { // un panneau de boiserie mouluré
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a2f1c'); gr.addColorStop(1, '#33200f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(20,10,4,.35)'; g.lineWidth = 1; for (let x = 3; x < w; x += 7) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h * 0.3, x - 4, h * 0.7, x + 2, h); g.stroke(); }
  const m = w * 0.1; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(m, m, w - 2 * m, h - 2 * m); g.fillStyle = '#51341f'; g.fillRect(m + 5, m + 5, w - 2 * m - 10, h - 2 * m - 10);
  g.strokeStyle = 'rgba(255,220,170,.22)'; g.lineWidth = 2; g.strokeRect(m + 1, m + 1, w - 2 * m - 2, h - 2 * m - 2); g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeRect(m + 6, m + 6, w - 2 * m - 12, h - 2 * m - 12);
  speckle(g, w, h, 900, 0.06, 9);
};
const damaskDraw = (g, w, h) => { // tenture verte à motif, ton sur ton
  g.fillStyle = '#1d3f38'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,170,140,.16)'; g.strokeStyle = 'rgba(214,180,90,.16)'; g.lineWidth = 1.5;
  const motif = (cx, cy) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy - 46); g.bezierCurveTo(cx + s * 44, cy - 30, cx + s * 40, cy + 16, cx, cy + 46); g.bezierCurveTo(cx + s * 14, cy + 10, cx + s * 14, cy - 16, cx, cy - 46); g.fill(); g.stroke(); } g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); };
  motif(w / 4, h / 4); motif(3 * w / 4, 3 * h / 4); motif(-w / 4, 3 * h / 4); motif(5 * w / 4, 3 * h / 4); motif(w / 4, 5 * h / 4); motif(3 * w / 4, -h / 4);
  speckle(g, w, h, 2500, 0.05, 21);
};
const carpetDraw = (g, w, h) => {
  g.fillStyle = '#8a1a26'; g.fillRect(0, 0, w, h); g.fillStyle = '#a3212f'; g.fillRect(w * 0.12, 0, w * 0.76, h);
  g.fillStyle = '#d9b45a'; g.fillRect(w * 0.05, 0, w * 0.035, h); g.fillRect(w * 0.915, 0, w * 0.035, h);
  g.strokeStyle = 'rgba(217,180,90,.5)'; g.lineWidth = 2; for (let y = 16; y < h; y += 64) { g.beginPath(); g.moveTo(w * 0.5, y); g.lineTo(w * 0.56, y + 16); g.lineTo(w * 0.5, y + 32); g.lineTo(w * 0.44, y + 16); g.closePath(); g.stroke(); }
  speckle(g, w, h, 3000, 0.07, 5);
};
const cofferDraw = (g, w, h) => {
  g.fillStyle = '#2a1a0e'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2514'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#1c110a'; g.fillRect(30, 30, w - 60, h - 60);
  g.strokeStyle = 'rgba(217,180,90,.45)'; g.lineWidth = 3; g.strokeRect(31, 31, w - 62, h - 62); g.fillStyle = 'rgba(217,180,90,.5)'; g.beginPath(); g.arc(w / 2, h / 2, 10, 0, 7); g.fill();
};

// Le hall d'entrée (page d'accueil), une seule scène continue : on remonte l'allée, le valet s'incline, la porte à deux battants
// s'ouvre vers l'intérieur sur le vestibule et le grand escalier droit ; on entre, on monte entre les portraits, jusqu'au grand cadre du palier.
// portraits : [{ name, cv }] (canvas dessinés par l'app, partagés avec la liste) ; big : canvas du grand cadre.
// opt.mode : 'intro' (une seule entrée de 9 secondes, puis arrêt sur le palier), 'short' (la même en 4,6 secondes), 'rest' (directement sur le palier), sinon une boucle.
// opt.onReady : appelé quand la scène est prête et que le film commence ; opt.onArrive : une fois, à l'arrivée sur le palier. loop() relance ensuite la boucle.
// Le regard suit légèrement la souris ou le doigt. shift(k) remonte le cadrage (une feuille couvre le bas de l'écran), pause(b) suspend le dessin.
export function createHall(canvas, portraits, big, onPick, opt = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return null; }
  let ratio = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio);
  // rendu : courbe de tons de cinéma, ombres portées du soleil couchant (calculées seulement tant qu'on est dehors)
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const extraLights = [];   // lumières d'appoint, éteintes si le téléphone peine
  const cam = new THREE.PerspectiveCamera(64, 1, 0.1, 220);
  const veil = document.createElement('div'); veil.className = 'veil'; canvas.after(veil);
  const std = o => new THREE.MeshStandardMaterial(o);
  const goldM = std({ color: 0xd9b45a, metalness: 0.78, roughness: 0.3, emissive: 0x3a2a08 });
  const scene = new THREE.Scene(); scene.background = skyTexture(); scene.fog = new THREE.Fog(0x4a3566, 45, 130);
  const add = (geo, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
  // reflets : une petite ambiance peinte (plafond chaud, sol sombre, points de bougies) que renvoient les dorures, le laiton et le marbre
  let envT = null;
  try {
    const ec = document.createElement('canvas'); ec.width = 128; ec.height = 64; const eg = ec.getContext('2d'), gr = eg.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, '#7a5c3c'); gr.addColorStop(0.45, '#3c2b1c'); gr.addColorStop(1, '#120c08'); eg.fillStyle = gr; eg.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 9; i++) { const x = 8 + i * 14, y = 13 + (i % 3) * 5, rg = eg.createRadialGradient(x, y, 0, x, y, 7); rg.addColorStop(0, 'rgba(255,228,175,1)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); eg.fillStyle = rg; eg.fillRect(x - 7, y - 7, 14, 14); }
    const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace; et.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); envT = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose(); scene.environment = envT;
  } catch (e) { envT = null; }

  // ---------- dehors
  const hemi = new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.2); scene.add(hemi);
  const hemiOut = hemi.color.clone(), hemiIn = new THREE.Color(0xffe2bd), gOut = hemi.groundColor.clone(), gIn = new THREE.Color(0x2a1a10);
  const sun = new THREE.DirectionalLight(0xffb86b, 2.6); sun.position.set(-21, 13.5, 20); sun.target.position.set(0, 0, -4); scene.add(sun, sun.target);
  const SHQ = (navigator.hardwareConcurrency || 4) >= 6 ? 2048 : 1024;
  sun.castShadow = true; sun.shadow.mapSize.set(SHQ, SHQ); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06;
  { const c = sun.shadow.camera; c.left = -34; c.right = 34; c.top = 30; c.bottom = -16; c.near = 1; c.far = 110; }
  const lawnT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2f5230'; g.fillRect(0, 0, w, h); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = rnd() * h, k = rnd(); g.strokeStyle = k < 0.5 ? 'rgba(20,45,22,.5)' : 'rgba(95,140,70,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 2 - rnd() * 4); g.stroke(); } }, 34, 34);
  const lawn = add(new THREE.CircleGeometry(70, 48), new THREE.MeshLambertMaterial({ color: 0xc9d8c0, map: lawnT }), 0, 0, 0); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true;
  { // premières étoiles dans le haut du ciel
    const sp = []; let sd = 23; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, e = 0.5 + rnd() * 1.0; sp.push(Math.cos(a) * Math.cos(e) * 190, Math.sin(e) * 190, Math.sin(a) * Math.cos(e) * 190); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff6e0, size: 0.9, fog: false, transparent: true, opacity: 0.85, toneMapped: false })));
  }
  const glowBig = [], glowSmall = [];   // halos des flammes : [x, y, z]
  const gravel = new THREE.MeshLambertMaterial({ color: 0xa08f72, map: stoneTex(3, 20, [225, 215, 200], 14) });
  const path = add(new THREE.PlaneGeometry(5.5, 50), gravel, 0, 0.01, 10); path.rotation.x = -Math.PI / 2; path.receiveShadow = true;
  const K = 0.92, CZ = -17;
  const ch = buildChateau(true); ch.position.set(0, 0, CZ); ch.scale.setScalar(K); scene.add(ch); buildPark(scene); const park = scene.children[scene.children.length - 1];
  const doors = ch.userData.doors, ZF = CZ + K * 3;          // nu extérieur de la façade
  const flameM = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  for (const s of [-1, 1]) { // lanternes de part et d'autre de la porte
    add(new THREE.CylinderGeometry(0.05, 0.07, 2.1, 8), L(0x22202a), s * 2.3, 1.05, ZF + 1.1);
    add(new THREE.SphereGeometry(0.16, 12, 10), flameM, s * 2.3, 2.25, ZF + 1.1);
    const l = new THREE.PointLight(0xffb45a, 9, 9, 1.8); l.position.set(s * 2.3, 2.3, ZF + 1.3); scene.add(l); extraLights.push(l);
    glowBig.push([s * 2.3, 2.25, ZF + 1.1]);
  }
  // l'allée : haies basses, lanternes sur pied et leur flaque de lumière sur le gravier
  const alley = new THREE.Group(); scene.add(alley);
  const hedgeM = L(0x2c5528), postM = L(0x1d1b24), poolM = new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffb060, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.75, 0.62, 30), hedgeM, s * 3.55, 0.31, 9.5, alley);
    for (const z of [22, 14.5, 7, -0.5]) {
      add(new THREE.CylinderGeometry(0.045, 0.07, 2.3, 8), postM, s * 3.55, 1.45, z, alley); add(new THREE.BoxGeometry(0.26, 0.05, 0.26), postM, s * 3.55, 2.62, z, alley); add(new THREE.BoxGeometry(0.2, 0.3, 0.2), flameM, s * 3.55, 2.78, z, alley); add(new THREE.ConeGeometry(0.2, 0.18, 4), postM, s * 3.55, 3.02, z, alley);
      glowBig.push([s * 3.55, 2.78, z]);
      const pool = add(new THREE.CircleGeometry(2.6, 20), poolM, s * 2.2, 0.03, z); pool.rotation.x = -Math.PI / 2;
    }
  }
  mergeStatic(alley);
  const valet = makeValet(); valet.position.set(1.75, 0, ZF + 1.2); valet.rotation.y = -0.45; scene.add(valet);

  // ---------- dedans : vestibule, grand escalier droit entre deux murs, palier
  const Y0 = 0.4 * K, ZI = CZ + K * 2.5, HW = 3.3;           // sol du vestibule, nu intérieur de la façade, demi-largeur
  const LV = 5.6, NS = 22, RISE = 0.165, RUN = 0.42, LS = NS * RUN, LL = 4.4, HT = NS * RISE, CV = 4.7, CL = 3.7;
  const LEN = LV + LS + LL, zAt = d => ZI - d;
  const floorAt = d => d <= LV ? Y0 : d >= LV + LS ? Y0 + HT : Y0 + ((d - LV) / RUN) * RISE;
  const ceilAt = d => d <= LV ? Y0 + CV : d >= LV + LS ? Y0 + HT + CL : Y0 + CV + ((d - LV) / LS) * (HT + CL - CV);
  const WH = 1.05;                                            // hauteur des boiseries
  // un quadrilatère texturé en mètres (u le long du mur, v en hauteur)
  const quad = (pts, uv, m) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.flat(), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); scene.add(o); return o;
  };
  const wallM = new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, damaskDraw), side: THREE.DoubleSide });
  const woodM = new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, woodDraw), side: THREE.DoubleSide });
  const ceilM = new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, cofferDraw), side: THREE.DoubleSide });
  const stepM = std({ color: 0xe9e0cf, map: stoneTex(3, 1, [226, 218, 200], 3), roughness: 0.72, envMapIntensity: 0.35 });
  const carpetT = canvasTex(256, 256, carpetDraw), carpetM = new THREE.MeshLambertMaterial({ map: carpetT });
  const segs = [[0, LV], [LV, LV + LS], [LV + LS, LEN]];
  for (const s of [-1, 1]) for (const [a, b] of segs) {
    const x = s * HW, fa = floorAt(a), fb = floorAt(b), ca = ceilAt(a), cb = ceilAt(b);
    quad([[x, fa + WH, zAt(a)], [x, fb + WH, zAt(b)], [x, cb, zAt(b)], [x, ca, zAt(a)]], [[a / 1.6, (fa + WH) / 1.6], [b / 1.6, (fb + WH) / 1.6], [b / 1.6, cb / 1.6], [a / 1.6, ca / 1.6]], wallM);
    quad([[x - s * 0.04, fa - 0.2, zAt(a)], [x - s * 0.04, fb - 0.2, zAt(b)], [x - s * 0.04, fb + WH, zAt(b)], [x - s * 0.04, fa + WH, zAt(a)]], [[a / 0.8, 0], [b / 0.8, 0], [b / 0.8, 1], [a / 0.8, 1]], woodM);
    // cimaise dorée au-dessus des boiseries, et corniche sous le plafond
    for (const [h0, th] of [[WH, 0.07], [null, 0.12]]) {
      const ya = h0 === null ? ca - 0.1 : fa + h0, yb = h0 === null ? cb - 0.1 : fb + h0, len = Math.hypot(b - a, yb - ya);
      const r = add(new THREE.BoxGeometry(0.09, th, len), goldM, x - s * 0.07, (ya + yb) / 2, zAt((a + b) / 2)); r.rotation.x = Math.atan2(yb - ya, b - a);
    }
  }
  for (const [a, b] of segs) quad([[-HW, ceilAt(a), zAt(a)], [HW, ceilAt(a), zAt(a)], [HW, ceilAt(b), zAt(b)], [-HW, ceilAt(b), zAt(b)]], [[0, a / 2.2], [3, a / 2.2], [3, b / 2.2], [0, b / 2.2]], ceilM);
  // mur du fond (palier) et revers de la façade (autour de la porte)
  quad([[-HW, Y0 + HT, zAt(LEN)], [HW, Y0 + HT, zAt(LEN)], [HW, ceilAt(LEN), zAt(LEN)], [-HW, ceilAt(LEN), zAt(LEN)]], [[0, 0], [2 * HW / 1.6, 0], [2 * HW / 1.6, CL / 1.6], [0, CL / 1.6]], wallM);
  add(new THREE.BoxGeometry(2 * HW, WH, 0.08), woodM, 0, Y0 + HT + WH / 2, zAt(LEN) + 0.04); add(new THREE.BoxGeometry(2 * HW, 0.07, 0.1), goldM, 0, Y0 + HT + WH, zAt(LEN) + 0.06);
  for (const s of [-1, 1]) quad([[s * 1.02, Y0, ZI - 0.02], [s * HW, Y0, ZI - 0.02], [s * HW, Y0 + CV, ZI - 0.02], [s * 1.02, Y0 + CV, ZI - 0.02]], [[0, 0], [1.4, 0], [1.4, 3], [0, 3]], wallM);
  quad([[-1.02, K * 3.7, ZI - 0.02], [1.02, K * 3.7, ZI - 0.02], [1.02, Y0 + CV, ZI - 0.02], [-1.02, Y0 + CV, ZI - 0.02]], [[0, 0], [1.3, 0], [1.3, 1], [0, 1]], wallM);
  // sols : damier du vestibule, palier
  const marbleT = canvasTex(256, 256, marbleDraw, HW, LV / 2);
  const vf = add(new THREE.PlaneGeometry(2 * HW, LV + 0.5), std({ map: marbleT, roughness: 0.32, metalness: 0.05 }), 0, Y0, zAt(LV / 2) + 0.25); vf.rotation.x = -Math.PI / 2;
  add(new THREE.BoxGeometry(2 * HW, 0.4, LL), std({ map: canvasTex(256, 256, marbleDraw, HW, LL / 2), roughness: 0.35 }), 0, Y0 + HT - 0.2, zAt(LV + LS + LL / 2));
  // marches pleines, tapis rouge bordé d'or, tringles de laiton
  const m4 = new THREE.Matrix4(), CW = 2.5;
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(2 * HW, RISE, RUN + 0.035), stepM, NS);
  const runner = new THREE.InstancedMesh(new THREE.BoxGeometry(CW, RISE + 0.012, RUN + 0.047), new THREE.MeshLambertMaterial({ color: 0x9a1f2c }), NS);
  const edge = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, RISE + 0.018, RUN + 0.053), std({ color: 0xd9b45a, metalness: 0.5, roughness: 0.45 }), NS * 2);
  const rodG = new THREE.CylinderGeometry(0.014, 0.014, CW + 0.3, 6); rodG.rotateZ(Math.PI / 2);
  const rods = new THREE.InstancedMesh(rodG, goldM, NS);
  for (let i = 0; i < NS; i++) {
    const y = Y0 + (i + 0.5) * RISE, z = zAt(LV + (i + 0.5) * RUN) + 0.0175;
    m4.makeTranslation(0, y, z); steps.setMatrixAt(i, m4); m4.makeTranslation(0, y + 0.006, z + 0.006); runner.setMatrixAt(i, m4);
    for (const s of [0, 1]) { m4.makeTranslation((s ? 1 : -1) * (CW / 2 - 0.1), y + 0.009, z + 0.009); edge.setMatrixAt(i * 2 + s, m4); }
    m4.makeTranslation(0, Y0 + i * RISE + 0.03, zAt(LV + i * RUN) + 0.05); rods.setMatrixAt(i, m4);
  }
  scene.add(steps, runner, edge, rods);
  const c1 = add(new THREE.PlaneGeometry(CW, LV + 0.6), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, carpetDraw, 1, 3) }), 0, Y0 + 0.012, zAt(LV / 2) + 0.3); c1.rotation.x = -Math.PI / 2;
  const c2 = add(new THREE.PlaneGeometry(CW, LL - 0.5), carpetM, 0, Y0 + HT + 0.012, zAt(LV + LS + LL / 2) + 0.25); c2.rotation.x = -Math.PI / 2;
  // mains courantes de laiton le long des deux murs
  const slope = Math.atan2(HT, LS), railLen = Math.hypot(LS, HT) + 0.6;
  for (const s of [-1, 1]) {
    const r = add(new THREE.CylinderGeometry(0.035, 0.035, railLen, 10), goldM, s * (HW - 0.2), Y0 + HT / 2 + 0.98, zAt(LV + LS / 2)); r.rotation.x = Math.PI / 2 + slope;
    for (let k = 0; k <= 4; k++) { const d = LV + 0.4 + k * (LS - 0.8) / 4; add(new THREE.BoxGeometry(0.2, 0.03, 0.03), goldM, s * (HW - 0.1), floorAt(d) + 0.95, zAt(d)); }
    // torchères au pied de l'escalier
    add(new THREE.CylinderGeometry(0.05, 0.16, 1.5, 10), goldM, s * 1.75, Y0 + 0.75, zAt(LV) + 0.5); add(new THREE.SphereGeometry(0.17, 14, 10), flameM, s * 1.75, Y0 + 1.66, zAt(LV) + 0.5); glowBig.push([s * 1.75, Y0 + 1.66, zAt(LV) + 0.5]);
  }
  // lustres : couronne dorée et bougies, avec une vraie lumière
  const candleM = new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), waxM = L(0xf4efe2);
  const lustre = (d, drop, power) => {
    const g = new THREE.Group(); g.position.set(0, ceilAt(d) - drop, zAt(d)); scene.add(g);
    const ring = add(new THREE.TorusGeometry(0.75, 0.045, 8, 28), goldM, 0, 0, 0, g); ring.rotation.x = Math.PI / 2; const r2 = add(new THREE.TorusGeometry(0.42, 0.035, 8, 22), goldM, 0, 0.32, 0, g); r2.rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.02, 0.02, drop, 6), goldM, 0, drop / 2, 0, g); add(new THREE.SphereGeometry(0.11, 10, 8), goldM, 0, -0.16, 0, g);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; add(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6), waxM, Math.cos(a) * 0.75, 0.1, Math.sin(a) * 0.75, g); const f = add(new THREE.SphereGeometry(0.045, 8, 6), candleM, Math.cos(a) * 0.75, 0.22, Math.sin(a) * 0.75, g); f.scale.y = 1.7; }
    mergeStatic(g);
    const l = new THREE.PointLight(0xffc98a, power, 17, 1.5); l.position.set(0, -0.3, 0); g.add(l); g.userData.light = l; g.userData.power = power;
    for (let i = 0; i < 10; i += 2) { const a = i * Math.PI / 5; glowSmall.push([Math.cos(a) * 0.75, ceilAt(d) - drop + 0.22, zAt(d) + Math.sin(a) * 0.75]); } glowBig.push([0, ceilAt(d) - drop + 0.1, zAt(d)]); return g;
  };
  const lustres = [lustre(LV * 0.5, 1.5, 34), lustre(LV + LS * 0.5, 1.2, 30), lustre(LV + LS - 0.6, 0.9, 30)];
  const lamp = new THREE.PointLight(0xffd2a0, 0, 9, 1.6); scene.add(lamp); extraLights.push(lamp, lustres[1].userData.light);

  // les portraits, sur les deux murs, dans l'ordre de la marche
  const picks = [], byName = new Map(), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const pg = new THREE.PlaneGeometry(1.02, 1.355), backG = new THREE.BoxGeometry(0.07, 1.44, 1.1), n = portraits.length, per = Math.ceil(n / 2), gap = (LEN - 2.2) / Math.max(1, per);
  portraits.forEach((p, i) => {
    const s = i % 2 ? 1 : -1, d = 1.1 + (Math.floor(i / 2) + 0.5 + (s > 0 ? 0.18 : -0.18)) * gap, y = floorAt(d) + 2.2;
    const tex = new THREE.CanvasTexture(p.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = an;
    const m = add(pg, new THREE.MeshBasicMaterial({ map: tex }), s * (HW - 0.12), y, zAt(d)); m.rotation.y = -s * Math.PI / 2; m.userData.name = p.name;
    add(backG, goldM, s * (HW - 0.07), y, zAt(d)); picks.push(m); byName.set(p.name, tex);
  });
  // appliques entre les portraits (une flamme sur un bras doré)
  for (const s of [-1, 1]) for (let k = 0; k < per; k += 2) { const d = 1.1 + (k + 1 + (s > 0 ? 0.18 : -0.18)) * gap; if (d > LEN - 0.8) continue;
    add(new THREE.BoxGeometry(0.22, 0.03, 0.03), goldM, s * (HW - 0.14), floorAt(d) + 2.35, zAt(d)); const f = add(new THREE.SphereGeometry(0.055, 8, 6), candleM, s * (HW - 0.26), floorAt(d) + 2.47, zAt(d)); f.scale.y = 1.7; glowSmall.push([s * (HW - 0.26), floorAt(d) + 2.47, zAt(d)]); }
  // le grand cadre du palier
  const bigT = new THREE.CanvasTexture(big); bigT.colorSpace = THREE.SRGBColorSpace; bigT.anisotropy = an;
  const BY = Y0 + HT + 2.25;
  add(new THREE.PlaneGeometry(1.75, 2.32), new THREE.MeshBasicMaterial({ map: bigT }), 0, BY, zAt(LEN) + 0.14); add(new THREE.BoxGeometry(1.9, 2.47, 0.08), goldM, 0, BY, zAt(LEN) + 0.09);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.03, 0.03, 0.25), goldM, s * 1.5, BY + 0.1, zAt(LEN) + 0.16); const f = add(new THREE.SphereGeometry(0.06, 8, 6), candleM, s * 1.5, BY + 0.24, zAt(LEN) + 0.28); f.scale.y = 1.7; glowSmall.push([s * 1.5, BY + 0.24, zAt(LEN) + 0.28]); }

  mergeStatic(scene, new Set([goldM, candleM, flameM, woodM]));   // dorures, flammes et boiseries fixes : une passe par matière
  // halos des flammes (deux passes en tout) ; les flammes elles-mêmes gardent leur éclat malgré la courbe de tons
  candleM.toneMapped = false; flameM.toneMapped = false;
  const halo = (list, size, op) => { if (!list.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), color: 0xffb968, size, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); scene.add(o); return o; };
  const haloB = halo(glowBig, 2.3, 0.55), haloS = halo(glowSmall, 0.85, 0.6);
  // ombres : seul le dehors en porte et en reçoit (château, parc, allée, valet)
  for (const grp of [ch, park, alley, valet]) grp.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } });
  let ready = false;   // vrai dès la première image (déclaré avant le premier calcul de taille)
  let offK = 0, vw = 0, vh = 0; const applyShift = () => { if (!vw || !vh) return; if (offK) cam.setViewOffset(vw, vh, 0, Math.round(offK * vh), vw, vh); else cam.clearViewOffset(); };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; vw = w; vh = h; if (offK) cam.setViewOffset(w, h, 0, Math.round(offK * h), w, h);
    cam.fov = 64 + 10 * Math.min(1, Math.max(0, (0.8 - w / h) / 0.35));   // écran en hauteur (plein écran sur téléphone) : champ plus large
    cam.updateProjectionMatrix();
    if (ready) renderer.render(scene, cam);   // redessiné tout de suite : pas d'image vide pendant que le cadre change de taille
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  // toucher un portrait = choisir ce prénom
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let down = null, inside = false;
  const look = { x: 0, y: 0, tx: 0, ty: 0, drag: null, touch: false }, cU = v => Math.max(-1, Math.min(1, v));
  const onMouse = e => { if (e.pointerType !== 'mouse') return; look.touch = false; look.tx = cU((e.clientX / innerWidth) * 2 - 1); look.ty = cU((e.clientY / innerHeight) * 2 - 1); dirty = 3; };
  window.addEventListener('pointermove', onMouse, { passive: true });
  canvas.addEventListener('pointermove', e => { if (!look.drag || e.pointerType === 'mouse') return; const r = canvas.getBoundingClientRect(); look.tx = cU(look.drag[2] - (e.clientX - look.drag[0]) / (r.width * 0.45)); look.ty = cU(look.drag[3] - (e.clientY - look.drag[1]) / (r.height * 0.45)); dirty = 3; });
  const endDrag = () => { look.drag = null; };
  canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('pointerleave', endDrag);
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') { look.touch = true; look.drag = [e.clientX, e.clientY, look.tx, look.ty]; } });
  canvas.addEventListener('pointerup', e => {
    endDrag();
    if (!down || !inside || once || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return;   // pas de choix de portrait pendant l'entrée
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam); const h = ray.intersectObjects(picks);
    if (h.length && onPick) onPick(h[0].object.userData.name);
  });

  // la caméra : on approche, on attend que la porte s'ouvre, puis on marche tout droit, à pas d'homme, jusqu'au palier
  let T_AP, T_WAIT, T_WALK, T_HOLD, T0, TOTAL, once = false, arrived = false, tOff = 0, fadeOutAt = 0, tNow = 0;
  const setTimes = (ap, wait, wk, hold) => { T_AP = ap; T_WAIT = wait; T_WALK = wk; T_HOLD = hold; T0 = ap + wait; TOTAL = T0 + wk + hold; };
  // 'rest' : pas de film, on est déjà sur le palier (le film se revoit avec replay())
  if (opt.mode === 'intro' || opt.mode === 'rest') { setTimes(2.7, 0.3, 6.0, 0); once = true; } else if (opt.mode === 'short') { setTimes(1.3, 0.2, 3.1, 0); once = true; } else setTimes(3.8, 0.7, 16.5, 2.8);
  let clk = opt.mode === 'rest' ? T0 + T_WALK : 0, started = !!opt.raw, warm = 0, paused = false, shiftTo = 0, shiftNow = 0;
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ease = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t, cl = x => Math.min(1, Math.max(0, x)), sm = (a, b, t) => ease(cl((t - a) / (b - a)));
  const A = new THREE.Vector3(2.4, 2.6, 26), D0 = -4.6, EYE = 1.62;   // D : distance le long de l'axe, 0 au seuil intérieur
  const eyeY = d => d < -0.6 ? lerp(1.78, Y0 + EYE, cl((d - D0) / (-0.6 - D0))) : (floorAt(d - 0.5) + floorAt(d) + floorAt(d + 0.5)) / 3 + EYE;
  const P1 = new THREE.Vector3(0, eyeY(D0), zAt(D0)), tgt = new THREE.Vector3(), tg2 = new THREE.Vector3(0, BY - 0.15, zAt(LEN)), tg3 = new THREE.Vector3(0, BY - 0.75, zAt(LEN));
  const walk = u => { const e = 0.14, v = 1 / (1 - e); return u < e ? v * u * u / (2 * e) : u > 1 - e ? 1 - v * (1 - u) * (1 - u) / (2 * e) : v * (u - e / 2); };   // départ et arrivée en douceur, vitesse constante entre les deux
  let raf = 0, t0 = 0, alive = true, veilNow = '', lastTs = 0, pfN = 0, pfSum = 0, pfSlow = 0, win = 0, winSum = 0, level = 0, dirty = 3;
  function frame(ts) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    if (paused) { lastTs = 0; return; }
    if (still && !started) { started = true; if (opt.onReady) setTimeout(opt.onReady, 0); }
    if (still) { if (dirty <= 0) return; dirty--; }   // image fixe : on ne redessine que si un portrait change
    const rawDt = lastTs ? Math.max(0, (ts - lastTs) / 1000) : 0, dts = opt.raw ? rawDt : Math.min(0.12, rawDt);
    if (!started) { warm++; if ((warm >= 3 && rawDt < 0.25) || warm >= 7) { started = true; if (opt.onReady) setTimeout(opt.onReady, 0); } }   // les premières images compilent tout : le film attend
    else clk += dts;
    // fluidité : si le téléphone peine, on baisse la finesse, puis on éteint les lumières d'appoint
    const gap = ts - lastTs; lastTs = ts;
    if (gap > 0 && gap < 1000 && !still) {
      pfN++; pfSum += gap; if (gap > 70) pfSlow++;
      if (pfN > 25) { win++; winSum += gap; if (win === 70) { const avg = winSum / 70; win = 0; winSum = 0;
        if (avg > 40 && level === 0) { level = 1; sun.castShadow = false; if (ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); } }   // d'abord les ombres et la finesse
        else if (avg > 40 && level === 1) { level = 2; for (const l of extraLights) l.visible = false; }
        else if (avg > 55 && level === 2) { level = 3; lustres[0].userData.light.visible = false; } } }
    }
    let t;
    if (once) {   // l'entrée : une seule fois, puis on reste sur le palier jusqu'à ce que la boucle soit relancée
      t = still ? T0 + T_WALK : Math.min(clk + tOff, T0 + T_WALK);
      if (!arrived && t >= T0 + T_WALK) { arrived = true; if (opt.onArrive) setTimeout(opt.onArrive, 0); }
      if (fadeOutAt && ts - fadeOutAt > 700) { once = false; fadeOutAt = 0; tOff = 0; setTimes(3.8, 0.7, 16.5, 2.8); clk = 0; t = 0; }
    } else t = still ? T0 + T_WALK * 0.55 : clk % TOTAL;
    tNow = t;
    const f = T_AP / 3.8, bow = sm(1.5 * f, 2.9 * f, t) * (1 - sm(T0 + 1.2 * f, T0 + 2.4 * f, t)), open = sm(2.3 * f, 4.4 * f, t);
    doors[0].rotation.y = open * 1.62; doors[1].rotation.y = -open * 1.62;
    const V = valet.userData; V.waist.rotation.x = bow * 1.1; V.head.rotation.x = bow * 0.25; V.ra.rotation.z = -bow * 1.25; V.la.rotation.x = -bow * 0.7;
    let d;
    if (t < T0) {
      const u = ease(cl(t / T_AP)); cam.position.lerpVectors(A, P1, u); d = D0;
      tgt.set(0, lerp(4.4, 2.0, u), ZF); cam.lookAt(tgt);
    } else {
      const tt = t - T0, u = cl(tt / T_WALK); d = lerp(D0, LEN - (once ? 5.0 : 3.7), walk(u));   // pendant l'entrée on s'arrête un peu plus tôt : le grand cadre tient en entier sur un téléphone
      const bob = Math.sin(d * 4.3) * (once ? 0.008 : 0.022) * (1 - sm(0.9, 1, u)) + (once && arrived ? Math.sin(ts / 1000 * 0.9) * 0.012 : 0);
      cam.position.set(Math.sin(d * 0.42) * 0.16 * (1 - sm(0.8, 0.97, u)), eyeY(d) + bob + 0.25 * sm(0.85, 1, u), zAt(d));
      // le regard balaie doucement les portraits, à gauche puis à droite, et finit sur le grand cadre
      const a = d + 5.2, sway = Math.sin(d * 0.5) * 1.55 * sm(0.5, 3, d) * (1 - sm(0.8, 0.97, u));
      tgt.set(sway, (floorAt(a - 0.5) + floorAt(a) + floorAt(a + 0.5)) / 3 + 1.75, zAt(a)).lerp(once ? tg3 : tg2, sm(0.8, 0.98, u)); cam.lookAt(tgt);
    }
    inside = d > 0.2;
    // le regard se décale un peu vers la souris ou le doigt, puis revient (au doigt) quand on lâche
    if (look.touch && !look.drag) { const kk = Math.min(1, (dts || 0.016) * 1.6); look.tx -= look.tx * kk; look.ty -= look.ty * kk; }
    const lk = Math.min(1, (dts || 0.05) * 6); look.x += (look.tx - look.x) * lk; look.y += (look.ty - look.y) * lk;
    cam.rotateY(-look.x * 0.14); cam.rotateX(-look.y * 0.085);
    // cadrage remonté quand une feuille couvre le bas de l'écran
    if (Math.abs(shiftTo - shiftNow) > 0.0005) { shiftNow += (shiftTo - shiftNow) * Math.min(1, (dts || 0.05) * 3.5); if (Math.abs(shiftTo - shiftNow) <= 0.0005) shiftNow = shiftTo; offK = shiftNow; applyShift(); }
    // l'œil s'habitue : la lumière du dehors s'efface quand on passe la porte
    const k = sm(-1.2, 1.6, d);
    sun.intensity = 2.6 * (1 - k); hemi.intensity = lerp(1.2, 0.5, k); hemi.color.copy(hemiOut).lerp(hemiIn, k); hemi.groundColor.copy(gOut).lerp(gIn, k);
    lamp.intensity = 5 * k; lamp.position.set(cam.position.x, cam.position.y + 0.5, cam.position.z); if (level >= 2) hemi.intensity += (level >= 3 ? 0.7 : 0.35) * k;
    const tt2 = ts / 1000;
    for (let i = 0; i < 3; i++) {   // les lustres se balancent à peine, leurs bougies vacillent
      lustres[i].rotation.y = Math.sin(tt2 * 0.5 + i) * 0.05;
      lustres[i].userData.light.intensity = lustres[i].userData.power * (1 + 0.06 * Math.sin(tt2 * 9.1 + i * 2.3) + 0.05 * Math.sin(tt2 * 14.7 + i * 5.1));
    }
    if (haloB) haloB.material.opacity = 0.55 + 0.05 * Math.sin(tt2 * 7.3); if (haloS) haloS.material.opacity = 0.6 + 0.08 * Math.sin(tt2 * 11.9 + 1);
    // ombres du soleil : recalculées seulement dehors (valet et battants bougent), figées ensuite
    if (sun.castShadow && d < 1.2) renderer.shadowMap.needsUpdate = true;
    const fade = still ? 0 : once ? Math.max(1 - (t - tOff) / 0.7, fadeOutAt ? (ts - fadeOutAt) / 700 : 0) : Math.max(1 - t / 0.7, sm(TOTAL - 0.7, TOTAL, t));
    const key = String(Math.round(cl(fade) * 50));
    if (key !== veilNow) { veilNow = key; veil.style.opacity = cl(fade); }
    renderer.render(scene, cam); ready = true;
  }
  raf = requestAnimationFrame(frame);
  return {
    touch(name) { const t = byName.get(name); if (t) t.needsUpdate = true; dirty = 3; },
    loop() { if (once && !fadeOutAt) fadeOutAt = lastTs || 1; },
    replay() { setTimes(2.7, 0.3, 6.0, 0); once = true; arrived = false; fadeOutAt = 0; tOff = 0; clk = 0; paused = false; dirty = 8; },   // revoir l'entrée complète
    shift(k) { shiftTo = Math.max(0, Math.min(0.4, +k || 0)); dirty = 8; },
    pause(b) { paused = !!b; },
    state() { return { once, arrived, started, t: tNow, level, look: [look.x, look.y], shift: shiftNow }; },
    stats() { return { n: pfN, ms: pfN ? Math.round(pfSum / pfN) : 0, slow: pfN ? Math.round(100 * pfSlow / pfN) : 0, ratio, level, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; },
    dispose() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMouse); ro.disconnect(); veil.remove(); if (envT) envT.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); },
  };
}
