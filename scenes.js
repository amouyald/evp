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
  let oakMat = null, ironMat = null;
  const ironM = () => ironMat || (ironMat = new THREE.MeshStandardMaterial({ color: 0x23211f, metalness: 0.75, roughness: 0.55 }));
  const oakM = () => { if (oakMat) return oakMat;   // des planches de chêne : veines, nœuds, joints sombres
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#5b3c22'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 5; i++) { const x = i * 51.2; g.fillStyle = ['#63432a', '#573920', '#6a4a2e', '#51351d', '#5f4027'][i]; g.fillRect(x, 0, 51.2, 512);
      for (let k = 0; k < 46; k++) { g.strokeStyle = `rgba(${k % 3 ? '30,18,8' : '120,86,52'},${0.1 + (k * 37 % 10) / 40})`; g.lineWidth = 0.6 + (k * 13 % 7) / 5; const xx = x + 2 + (k * 53 % 47); g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + (k % 5) - 2, 170, xx - (k % 4) + 1, 340, xx + (k % 3) - 1, 512); g.stroke(); }
      g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(x - 1, 0, 2.4, 512);
      const ky = 60 + (i * 197 % 380), kx = x + 14 + (i * 23 % 22); const rg = g.createRadialGradient(kx, ky, 1, kx, ky, 11); rg.addColorStop(0, 'rgba(25,13,5,.8)'); rg.addColorStop(1, 'rgba(25,13,5,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(kx, ky, 8, 13, 0, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (oakMat = new THREE.MeshLambertMaterial({ map: t })); };
  const woodD = L(0x5a3d28), woodP = L(0x402c1c), knob = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.8, roughness: 0.3 });
  chateau.userData.lit = lit;
  chateau.userData.doors = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * 1.0, 0.4, open ? D / 2 - 0.1 : D / 2 + 0.22); chateau.add(piv);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.0, 0.09), open ? oakM() : woodD); leaf.position.set(-s * 0.5, 1.5, 0); piv.add(leaf);
    if (open) {   // la grande porte du hall : pentures de fer forgé, clous, heurtoir en anneau
      for (const f of [1, -1]) { for (const y of [0.42, 1.5, 2.58]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.085, 0.022), ironM()); st.position.set(-s * 0.46, y, f * 0.052); piv.add(st);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), ironM()); tip.position.set(-s * 0.93, y, f * 0.052); tip.rotation.z = s * Math.PI / 2; tip.scale.z = 0.25; piv.add(tip); }
        const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 6, 5), ironM(), 60), m4 = new THREE.Matrix4(); let n = 0;
        for (const y of [0.42, 1.5, 2.58]) for (let k = 0; k < 6; k++) studs.setMatrixAt(n++, m4.makeTranslation(-s * (0.1 + k * 0.15), y, f * 0.066));
        for (const x of [0.06, 0.94]) for (let k = 0; k < 14; k++) studs.setMatrixAt(n++, m4.makeTranslation(-s * x, 0.12 + k * 0.212, f * 0.05));
        studs.count = n; piv.add(studs); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 8, 20), knob); ring.position.set(-s * 0.84, 1.42, 0.085); piv.add(ring);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), knob); boss.position.set(-s * 0.84, 1.53, 0.075); piv.add(boss);
    }
    for (const f of open ? [1, -1] : [1]) {
      for (const [y, h] of [[0.72, 1.0], [2.15, 1.3]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.66, h, 0.03), woodP); p.position.set(-s * 0.5, y, f * 0.05); piv.add(p); }
      if (!open) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), knob); k.position.set(-s * 0.9, 1.4, f * 0.09); piv.add(k); }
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

// Soude plusieurs géométries, chacune avec sa place, en une seule (positions, normales, coordonnées de texture).
function weldGeo(parts) {
  const P = [], N = [], U = [], I = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(); let count = 0;
  for (const [g, m] of parts) {
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv; if (m) n3.getNormalMatrix(m);
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, k); if (m) v.applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z);
      U.push(uv ? uv.getX(k) : 0, uv ? uv.getY(k) : 0);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) I.push(g.index.getX(k) + count); else for (let k = 0; k < pos.count; k++) I.push(k + count);
    count += pos.count;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I);
  return o;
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

// Le ciel : étoiles jusqu'à la magnitude 6,5 (catalogue Hipparcos), vues de Tharoiseau une nuit de mi-décembre. Six octets par étoile.
const STARS = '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jf5eaeYU8geHPObHXBQCmuZMJxZEr+ZHNxecNOZT5SO2VeZhzjCbbubP5DFFteYwLDbTFubP6j5ooua+Wk03CuZ3FVqSfOYlN14nO+YswWOQ1eagZWTdW+aRpopHRea2ZpKHdOaoqpXcEea/d5ael+ajQZ/hpuZLBKQmAObUKrSvneailszaTOaak9pwxOa0hNvUFOaST9wePuYqevaxDuYfXvmGLOackvqyouYz5wDUCubXAxawxOYsjyL+zOYlcVZrPeYlTlohPOYasmAgLOYwImyOKuZPRXMNJ+YqMoROZeYwOIydCeYgsJ24seaJVaDhbeaT6KunQOZcka7xPeZZrrB7ceZjVrLHVuaY1cYTWuaslM4KlOaCW9s4GeYrwORamebZQu7QAeYdd/blHOYXif0WRuYpvQSbOeepvxfxSeegCRrUC+eXFiISQue/si6FhecpsDADpOc3HjjYMueJ81M1BudOUGLRgueKkmLQx+fjWGfMUOdwFmltTudAI3paPecm1H5pbOdhZoCabOfKkoUt7OfcX4ludud8vImQRueStJFdOefNspMkKufQRpUkG+fI2JZniOe205oKjec8Qal+oecuiLi5Iue8Zb3lyedPk9jbDec5sdnOWefNHODdsednz+YogeenxPOQG+c0HPdhHOcagPm5O+fTPwITFeeWrh1tS+eZfCbLxufB2CjeJeda3ytWLOduIlddVucqfVfyFOevKlsiq+enel5uE+dONmJ46uc25WbvN+cefWmlYuewmWmoPucfqXqSeecrgX6eIucs9IQGqOfJyIYKKecrop6hQOfF5KXcAuc0iLuUaOebONgSsOfVXtqKr+c4Tt18Hue3buS8xud9cOgfTefW/ulwh+dHB+6UbudKEu7Ra+cgoe8lLucesPDzt+c/i/+gF+ee2AenSudk+Awebece+hF4hOeMYx4fgOcjYiRNqecnCiuVh+fF1zijd+eoYEnE0ueZpUmqDOdK6la7tOcfK2oUYufZJG+WN+c3ao2HF+dQM5PUHudeyqgOGecw9b0VB+deo8AhnOcw6tgRJ+eOVeINwOcqleLwUudWSO57AecjPvGJrucjIfWjReehq/iZF+ciNf9nHeeiBgCFf+gWqgD5qujYFglUaOhuRSKpzOhVizX+A+ginTkVIeiF9z1LDug8u0EzIOjb2FQ8S+hcDF22kegowmCtCehl0WW9POgm0IuyLOgw55KNmOhjop9ULOhA2cPOIuineMbNuOjaDcjkMOioVdYSrOhSAunGAOiXq+unTujLJPF5Q+jDugAQQ+hZTwIVkugeqgn6X+gifBCZouhMbRjDAOhw7iQ2HehGTis5fOgoES2XwOgnfC6IoegfXzINs+gqzTzPDujGu0DBhOhnL1ZoAOgg11yG4Og37l77nugpX2AbiOhKcGqPJegc/X/Mf+hE44x8fuiYY6K/uehXArYm7Og1neTfluik1OQ6gOjOnuYvhujLBOm40OjZIuwhIOiaRu0mcOhV+O1SBugbDe6TFegXYvAMd+grM/vNlOiJzQqkough2Axwu+igKQ2BvugskiAYQOhiRyiiZeiMYDcrhehZfDmFweg5OUvnW+jUmlTpHuiw6FQ1C+giEFsGwehvaFvFTOhIs2RAS+gf/GsLBOh9VG7yvOhPsqEsfugmtaXMm+jLoLFNaug0ML4SG+ii3NgBG+izbNwohejcEulMSuhoLeo3RehYFu3dJuggKO/ndOghTvciPegaRPqVleiITfqSJegvIwDKcOmllASHYekk5g3gOuk8KiykjelXqz4kUukpOUkve+kgy0meSOl0BWDfzek+mmLefukj2WZlrunQLXIDeunUVXmhmem1eJ5vWOm4YKdCyukiz66YyunWU7GBOOlFHLvNHOm9dckAA+k7wcqkQenZT9Dkhemj+dfKhOmzItqJTOkr+NszIuliY+nSYenTIe1UBulM+fClOekwH/MpAOka2PqDFektNgsXMOnLrhFDNenVnCjIZ+mZbkCmZenGF0XuoelJEk68U+lkKlcqXekkTVf4UenLjG+3L+lafnGmQ+nHnn5Nt+koQH8vVulj6YnZLemSVaJeHOm8f70cVOlgW/GbBekc0/7pB+kipwUEF+k28hgrIum47RkZa+mJOEnnx+kn01d+POmX11idROmjMWnSxOk/32qmmulexY0la+namZuEXOnXx+A4yuk+GfceFOmBhPrGGOkcZyxwhOqszzhvcup51WAukupnSWaTjeqZrmm0NOpOM2r+EuoyumvHQ+okVG0bBuohZHXcfOo9Y4DpEuo3kIZVEOqZrJHaNOorrJdfXOpcYpv4dOpTxp0qZeqfrtjZHuqaxOLnbuopauhEWupQkOlDC+qtZ+8mu+qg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';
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
  g.font = '124px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (/^<svg/.test(h.e || '')) { const im = new Image(); im.onload = () => { g.drawImage(im, 208 - 76, 128 - 76, 152, 152); t.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(h.e.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="152" height="152" ')); }
  else g.fillText(h.e, 208, 138);
  return t;
}

  // ----- les objets des parchemins : chacun est unique, porté dans la cour par le premier qui a scanné son parchemin.
  // Un objet = une seule pièce fusionnée (une passe de dessin), couleurs portées par les sommets.
  const IM = new THREE.MeshLambertMaterial({ vertexColors: true });
  function fuse(parts) {   // [géométrie, couleur, x, y, z, rx, ry, rz, sx, sy, sz]
    const P = [], N = [], C = [], m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (const [geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo; m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz)); g.applyMatrix4(m4); col.set(c);
      const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) C.push(col.r, col.g, col.b);
      g.dispose(); geo.dispose();
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return new THREE.Mesh(G, IM);
  }
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), sp = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), co = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);
  const HF = Math.PI / 2;
  const ITEMS = {
    // 1. le destrier : robe baie, crinière et queue noires, liste blanche, selle rouge. Il regarde vers l'avant (z+).
    1: { at: [0, 0, 0], make: rig => { const R = 0x7b4a28, D = 0x23160e, W = 0xf1e7d2, S = 0x9c1f17, G = 0xd9b45a, P = [
      [sp(0.5, 16, 12), R, 0, 1.3, -0.05, 0, 0, 0, 0.92, 0.95, 1.75], [sp(0.46, 14, 10), R, 0, 1.36, 0.62, 0, 0, 0, 0.9, 1, 0.95], [sp(0.48, 14, 10), R, 0, 1.33, -0.68, 0, 0, 0, 0.95, 1, 0.9],
      [cy(0.2, 0.33, 1.05, 12), R, 0, 1.98, 1.02, 0.62], [bx(0.1, 0.95, 0.22), D, 0, 2.08, 0.84, 0.62], [sp(0.24, 12, 10), R, 0, 2.44, 1.36, 0.5, 0, 0, 0.85, 0.95, 1.25],
      [cy(0.13, 0.2, 0.52, 10), R, 0, 2.3, 1.68, 1.95], [bx(0.1, 0.5, 0.05), W, 0, 2.42, 1.56, 0.52], [sp(0.045, 8, 6), 0x111111, 0.2, 2.5, 1.44], [sp(0.045, 8, 6), 0x111111, -0.2, 2.5, 1.44],
      [co(0.07, 0.2, 6), R, 0.13, 2.74, 1.22], [co(0.07, 0.2, 6), R, -0.13, 2.74, 1.22], [bx(0.14, 0.12, 0.3), D, 0, 2.64, 1.3, 0.4],
      [bx(0.8, 0.07, 0.95), 0x2f4a7a, 0, 1.76, -0.02], [bx(0.5, 0.12, 0.62), S, 0, 1.83, -0.02], [bx(0.5, 0.2, 0.1), S, 0, 1.92, -0.33], [sp(0.07, 8, 6), G, 0, 1.94, 0.3],
      [cy(0.09, 0.03, 0.95, 8), D, 0, 1.25, -1.2, -0.55]];
      const LEGS = [[0.27, 0.72], [-0.27, 0.72], [0.28, -0.72], [-0.28, -0.72]], leg = (x, z, up) => [[cy(0.13, 0.1, 0.62, 8), R, x, 0.8 - up, z], [cy(0.085, 0.075, 0.5, 8), R, x, 0.3 - up, z], [cy(0.1, 0.11, 0.12, 8), D, x, 0.06 - up, z]];
      if (!rig) { for (const [x, z] of LEGS) P.push(...leg(x, z, 0)); return fuse(P); }
      // articulé (fiche du joueur) : le corps d'un côté, chaque jambe pendue à sa hanche, pour le galop
      const g = new THREE.Group(); g.add(fuse(P)); g.userData.legs = LEGS.map(([x, z]) => { const m = fuse(leg(0, 0, 1.1)); m.position.set(x, 1.1, z); g.add(m); return m; }); return g; } },
    // 2. le faucon, posé sur l'épaule droite
    2: { at: [0.6, 2.02, 0.02], make: () => fuse([[sp(0.15, 12, 10), 0x6b5440, 0, 0.2, 0, 0.25, 0, 0, 0.95, 1.45, 1], [sp(0.12, 10, 8), 0xe9dcc0, 0, 0.19, 0.07, 0.25, 0, 0, 0.8, 1.2, 0.7], [sp(0.1, 10, 8), 0x5a4634, 0, 0.44, 0.03],
      [co(0.035, 0.1, 6), 0xe2a52a, 0, 0.42, 0.13, HF + 0.5], [sp(0.02, 6, 5), 0x111111, 0.055, 0.47, 0.09], [sp(0.02, 6, 5), 0x111111, -0.055, 0.47, 0.09],
      [sp(0.14, 10, 8), 0x4f3d2c, 0.14, 0.2, -0.03, 0.3, 0, 0.12, 0.3, 1.4, 0.85], [sp(0.14, 10, 8), 0x4f3d2c, -0.14, 0.2, -0.03, 0.3, 0, -0.12, 0.3, 1.4, 0.85], [bx(0.12, 0.26, 0.03), 0x4f3d2c, 0, -0.04, -0.1, 0.5],
      [cy(0.012, 0.012, 0.1, 5), 0xe2a52a, 0.05, 0.0, 0.02], [cy(0.012, 0.012, 0.1, 5), 0xe2a52a, -0.05, 0.0, 0.02]]) },
    // 3. la couronne
    3: { at: [0, 2.62, 0], make: () => { const G = 0xe6bd4c, P = [[cy(0.33, 0.3, 0.16, 16), G, 0, 0.08, 0], [cy(0.34, 0.34, 0.05, 16), 0xf5f0e6, 0, 0.02, 0]];
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P.push([co(0.07, 0.2, 6), G, Math.sin(a) * 0.3, 0.25, Math.cos(a) * 0.3], [sp(0.035, 6, 5), i % 2 ? 0xc22a2a : 0x2f6fb5, Math.sin(a) * 0.33, 0.09, Math.cos(a) * 0.33]); }
      return fuse(P); } },
    // 4. l'épée, tenue pointe en l'air à main droite
    4: { at: [0.95, 1.2, 0.25], make: () => fuse([[bx(0.1, 1.45, 0.03), 0xd5dde6, 0, 0.95, 0], [co(0.05, 0.16, 4), 0xd5dde6, 0, 1.75, 0, 0, Math.PI / 4, 0, 1, 1, 0.3], [bx(0.46, 0.07, 0.09), 0xd9b45a, 0, 0.2, 0], [cy(0.04, 0.04, 0.26, 8), 0x4a2f1b, 0, 0.05, 0], [sp(0.065, 8, 6), 0xd9b45a, 0, -0.1, 0]]) },
    // 5. la lance de joute et son fanion, à main gauche
    5: { at: [-0.98, 0.1, 0.15], make: () => fuse([[cy(0.045, 0.055, 4.3, 8), 0x8a6a45, 0, 2.15, 0], [co(0.07, 0.34, 8), 0xd5dde6, 0, 4.47, 0], [co(0.17, 0.3, 10), 0x8a6a45, 0, 1.05, 0, Math.PI], [bx(0.62, 0.34, 0.02), 0xc22a2a, 0.34, 3.95, 0], [bx(0.62, 0.11, 0.025), 0xf1e7d2, 0.34, 3.95, 0]]) },
    // 6. le luth du ménestrel, en bandoulière
    6: { at: [0.12, 1.28, 0.42], rz: 0.95, make: () => fuse([[sp(0.3, 14, 10), 0xb7793a, 0, 0, 0, 0, 0, 0, 1, 1.3, 0.5], [cy(0.3, 0.3, 0.02, 16), 0xe2c08a, 0, 0, 0.1, HF, 0, 0, 1, 1, 1.28], [cy(0.08, 0.08, 0.03, 12), 0x2b1a0b, 0, 0.02, 0.11, HF],
      [bx(0.09, 0.62, 0.05), 0x5a3413, 0, 0.62, 0.06], [bx(0.11, 0.24, 0.05), 0x5a3413, 0, 0.98, -0.02, -0.9], [bx(0.012, 0.75, 0.012), 0xf1e7d2, 0.02, 0.42, 0.115], [bx(0.012, 0.75, 0.012), 0xf1e7d2, -0.02, 0.42, 0.115]]) },
    // 7. le bouclier, au bras gauche
    7: { at: [-0.82, 1.45, 0.3], make: () => fuse([[cy(0.52, 0.52, 0.07, 20), 0x2f6fb5, 0, 0, 0, HF], [cy(0.56, 0.56, 0.05, 20), 0xd9b45a, 0, 0, -0.02, HF], [bx(0.16, 1.0, 0.03), 0xf1e7d2, 0, 0, 0.045], [bx(1.0, 0.16, 0.03), 0xf1e7d2, 0, 0, 0.045], [sp(0.1, 10, 8), 0xd9b45a, 0, 0, 0.06]]) },
    // 8. la chope géante, mousse comprise
    8: { at: [0.95, 1.35, 0.3], make: () => fuse([[cy(0.3, 0.27, 0.62, 14), 0x9a6a3a, 0, 0.31, 0], [cy(0.31, 0.31, 0.06, 14), 0x8d949c, 0, 0.12, 0], [cy(0.31, 0.31, 0.06, 14), 0x8d949c, 0, 0.5, 0],
      [new THREE.TorusGeometry(0.17, 0.045, 8, 14, Math.PI), 0x8d949c, 0.3, 0.31, 0, 0, 0, -HF], [sp(0.2, 10, 8), 0xfbf6ea, 0.05, 0.66, 0.03], [sp(0.16, 10, 8), 0xfbf6ea, -0.12, 0.64, -0.06], [sp(0.14, 10, 8), 0xfbf6ea, 0.02, 0.72, -0.1], [sp(0.07, 8, 6), 0xfbf6ea, 0.3, 0.52, 0.1]]) },
  };
// L'image d'un objet, pour la planche des parchemins à imprimer : rendu à part, sur fond transparent.
// show : l'objet est mis en scène comme un trésor qu'on vient de trouver. Il flotte au-dessus d'un socle de pierre cerclé d'or, vu de trois quarts,
// éclairé de face et à contre-jour, devant un halo et des rayons dorés (pâles : c'est fait pour être imprimé sur du papier blanc).
export function lootImage(n, px = 512, show = false) {
  const def = ITEMS[n]; if (!def) return '';
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(px, px, false);
    const sc = new THREE.Scene(), m = def.make(); m.rotation.set(0, n === 1 ? -0.9 : -0.5, def.rz || 0); sc.add(new THREE.HemisphereLight(0xffffff, 0x9a8a76, show ? 2.3 : 2.6)); const d = new THREE.DirectionalLight(0xffffff, show ? 2.3 : 2); d.position.set(3, 5, 6); sc.add(d);
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), R = Math.max(z.x, z.y, z.z) * 0.6;
    const end = url => { sc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== IM) o.material.dispose(); }); r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); return url; };
    if (!show) {
      sc.add(m); const cam = new THREE.OrthographicCamera(-R, R, R, -R, 0.1, 200); cam.position.set(c.x, c.y + R * 0.35, c.z + 40); cam.lookAt(c);
      r.render(sc, cam); return end(r.domElement.toDataURL('image/png'));
    }
    const g = new THREE.Group(); m.position.sub(c); g.add(m); g.rotation.z = n === 1 || n === 8 ? 0 : 0.14; sc.add(g);   // légèrement penché, comme tenu en l'air (pas le destrier ni la chope, qui se renverserait)
    const rim = new THREE.DirectionalLight(0xffd98a, 1.7); rim.position.set(-4, 3, -6); sc.add(rim);
    const RR = R * 1.32, py = -z.y / 2 - R * 0.3, pr = Math.min(R * 0.62, Math.max(R * 0.34, Math.max(z.x, z.z) * 0.55));   // le socle : large pour le destrier, étroit sous la lance
    const stone = new THREE.MeshLambertMaterial({ color: 0xbdb6a8 }), gold = new THREE.MeshLambertMaterial({ color: 0xe3b84e }), dark = new THREE.MeshLambertMaterial({ color: 0x8f887b });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 1.08, R * 0.16, 28), stone), p2 = new THREE.Mesh(new THREE.CylinderGeometry(pr * 1.2, pr * 1.26, R * 0.1, 28), dark), p3 = new THREE.Mesh(new THREE.TorusGeometry(pr * 0.98, R * 0.022, 8, 40), gold);
    p1.position.y = py; p2.position.y = py - R * 0.13; p3.rotation.x = Math.PI / 2; p3.position.y = py + R * 0.08; sc.add(p1, p2, p3);
    const cam = new THREE.OrthographicCamera(-RR, RR, RR, -RR, 0.1, 200); cam.position.set(0, RR * 0.5 - R * 0.14, 40); cam.lookAt(0, -R * 0.14, 0);
    r.render(sc, cam);
    // le halo et les rayons, dessinés à plat derrière l'objet
    const cv = document.createElement('canvas'); cv.width = px; cv.height = px; const k = cv.getContext('2d'), cx = px / 2, cyy = px * 0.44, rad = px * 0.5;
    const fade = a => { const gr = k.createRadialGradient(cx, cyy, px * 0.06, cx, cyy, rad); gr.addColorStop(0, `rgba(238,196,92,${a})`); gr.addColorStop(0.55, `rgba(240,206,120,${a * 0.5})`); gr.addColorStop(1, 'rgba(240,206,120,0)'); return gr; };
    for (let i = 0; i < 16; i++) { const a0 = i / 16 * Math.PI * 2 - Math.PI / 2, w = (i % 2 ? 0.07 : 0.115); k.fillStyle = fade(i % 2 ? 0.34 : 0.55); k.beginPath(); k.moveTo(cx, cyy); k.arc(cx, cyy, rad, a0 - w, a0 + w); k.closePath(); k.fill(); }
    const halo = k.createRadialGradient(cx, cyy, 0, cx, cyy, px * 0.3); halo.addColorStop(0, 'rgba(255,246,214,.95)'); halo.addColorStop(0.6, 'rgba(250,226,160,.45)'); halo.addColorStop(1, 'rgba(250,226,160,0)'); k.fillStyle = halo; k.beginPath(); k.arc(cx, cyy, px * 0.3, 0, Math.PI * 2); k.fill();
    const star = (x, y, s) => { k.fillStyle = '#e0b04a'; k.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? s * 0.22 : s; k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); k.fill(); };
    [[0.16, 0.2, 0.034], [0.85, 0.14, 0.026], [0.9, 0.52, 0.02], [0.1, 0.56, 0.022], [0.74, 0.3, 0.014], [0.27, 0.36, 0.013]].forEach(([x, y, q2], i) => star(px * x, px * (y + (n % 3) * 0.012 * (i % 2 ? 1 : -1)), px * q2));
    k.fillStyle = 'rgba(60,45,20,.16)'; k.beginPath(); k.ellipse(cx, px * 0.9, px * 0.26, px * 0.03, 0, 0, Math.PI * 2); k.fill();   // l'ombre du socle
    k.drawImage(r.domElement, 0, 0, px, px);
    return end(cv.toDataURL('image/png'));
  } catch (e) { return ''; }
}
// Les objets sur la fiche d'un joueur : chacun dans un petit cadre à gauche de sa carte, qui tourne doucement sur lui-même.
// Le destrier, lui, galope sur place et c'est la caméra qui tourne autour de lui.
// Un seul moteur de rendu pour tous les cadres (un téléphone n'accepte qu'une poignée de contextes 3D, et la cour en tient déjà un) :
// il dessine chaque objet à son tour, et l'image est recopiée dans le cadre. L'angle suit l'horloge : une fiche redessinée ne fait pas sauter l'objet.
// list : [{ canvas, n }]. calm : une seule image, sans mouvement. Renvoie { dispose } ou null (pas de 3D sur cet appareil).
export function createLootViews(list, calm) {
  const L0 = (list || []).filter(v => v && v.canvas && ITEMS[v.n]); if (!L0.length) return null;
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  const px = Math.round(84 * Math.min(2, window.devicePixelRatio || 1)); r.setSize(px, px, false); r.setClearColor(0x000000, 0);
  const views = L0.map(({ canvas, n }) => {
    const def = ITEMS[n], sc = new THREE.Scene(), m = def.make(n === 1), pivot = new THREE.Group(); m.rotation.z = def.rz || 0;
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), R = Math.max(z.x, z.y, z.z) * 0.62;
    m.position.sub(c); pivot.add(m); sc.add(pivot, new THREE.HemisphereLight(0xffffff, 0x9a8a76, 2.6));
    const cam = new THREE.OrthographicCamera(-R, R, R, -R, 0.1, 200), d = new THREE.DirectionalLight(0xffffff, 2); cam.add(d); d.position.set(3, 5, 6); sc.add(cam);   // la lumière suit la caméra : l'objet reste éclairé de face
    canvas.width = px; canvas.height = px;
    return { n, canvas, g: canvas.getContext('2d'), sc, cam, m, pivot, R, y0: m.position.y };
  });
  let raf = 0, dead = false;
  const frame = now => {
    const t = now / 1000;
    for (const v of views) {
      const a = calm ? -0.6 : t * (v.n === 1 ? 0.5 : 0.7);
      if (v.n === 1) {   // la caméra tourne autour du destrier, qui galope : antérieurs et postérieurs en opposition, le corps qui se soulève
        const w = calm ? 0.9 : t * 9, legs = v.m.userData.legs || [];
        legs.forEach((lg, i) => { lg.rotation.x = Math.sin(w + (i < 2 ? 0 : Math.PI) + (i % 2 ? 0.45 : 0)) * 0.7; });
        v.m.position.y = v.y0 + Math.abs(Math.sin(w)) * 0.09; v.m.rotation.x = Math.sin(w) * 0.06;
        v.cam.position.set(Math.sin(a) * 40, v.R * 0.35, Math.cos(a) * 40);
      } else { v.pivot.rotation.y = a; v.cam.position.set(0, v.R * 0.35, 40); }
      v.cam.lookAt(0, 0, 0); r.render(v.sc, v.cam);
      v.g.clearRect(0, 0, px, px); v.g.drawImage(r.domElement, 0, 0, px, px);
    }
  };
  const api = { dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf);
    for (const v of views) v.sc.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); } };
  const loop = now => { if (dead) return; if (!views.some(v => v.canvas.isConnected)) return api.dispose();   // la fiche est fermée : on rend le contexte 3D
    raf = requestAnimationFrame(loop); if (!document.hidden) frame(now); };
  try { frame(performance.now()); } catch (e) { api.dispose(); return null; }
  if (!calm) raf = requestAnimationFrame(loop);
  return api;
}
export function createCour(canvas, houses, onPick, onEgg) {
  const VUE = +new URLSearchParams(location.search).get('vue') || 0, HEADK = VUE ? 1.3 : 1, VILK = VUE === 2 ? 0.86 : 1;   // essai d'échelles, sans effet sans ?vue= : 1 = têtes plus grosses, 2 = têtes plus grosses, cour vue de plus près, foule plus petite
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return null; }
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3a2f55, 34, 95);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const orbit = { theta: 0, phi: 1.14, r: VUE === 2 ? 30 : 33, auto: true, tx: 0, ty: 4.2, sky: 0, skyK: 0, intro: 0, dK: 0, thTo: null };

  const hemi = new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb86b, 2.3); sun.position.set(-14, 9, 16); scene.add(sun);
  const glow = new THREE.PointLight(0xffc86b, 60, 40); glow.position.set(0, 5, -6); scene.add(glow);

  // sol, étoiles
  // Les matières du sol, peintes une fois : une pelouse tondue (bandes à peine visibles, touffes), un gravier clair semé de cailloux dont le bord se perd dans l'herbe.
  let sr = 7919; const rs = () => { sr = (sr * 1664525 + 1013904223) >>> 0; return sr / 4294967296; };
  function lawnTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9dcd2'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const x = rs() * 256, y = rs() * 256, r = 14 + rs() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rs() < 0.5 ? '30,55,25' : '225,235,170'},.13)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t;
  }
  function gravelTex() {
    const S = 512, c = document.createElement('canvas');
    const K = S / 1024; c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#e4e0d6'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 46000 * K * K; i++) { const v = rs(), k = v < 0.45 ? `120,104,84,${0.1 + rs() * 0.25}` : v < 0.9 ? `255,250,236,${0.12 + rs() * 0.3}` : `70,62,58,${0.15 + rs() * 0.25}`; g.fillStyle = `rgba(${k})`; const d = (1 + rs() * 2.4) * Math.max(0.7, K); g.fillRect(rs() * S, rs() * S, d, d * (0.7 + rs() * 0.6)); }
    for (let i = 0; i < 60; i++) { const x = rs() * S, y = rs() * S, r = (40 + rs() * 120) * K, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rs() < 0.5 ? '90,78,60' : '255,246,224'},.13)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // le bord : il se perd dans l'herbe au lieu de finir net (un masque dégradé, grignoté par endroits)
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) { const a = rs() * 6.2832, d = S * (0.455 + rs() * 0.03), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = S * (0.015 + rs() * 0.03), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'destination-in'; const mk = g.createRadialGradient(S / 2, S / 2, S * 0.445, S / 2, S / 2, S * 0.475); mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = mk; g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'source-over';
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: 0x3b6137, map: lawnTex(), polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));   // la pelouse recule d'un cran dans la profondeur : rien de ce qui est posé dessus ne clignote
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const gravel = new THREE.Mesh(new THREE.CircleGeometry(20.5, 48), new THREE.MeshLambertMaterial({ color: 0x9a8a6c, map: gravelTex(), alphaTest: 0.5 }));   // opaque, bord découpé : aucun mélange à calculer sur toute la cour
  gravel.rotation.x = -Math.PI / 2; gravel.position.y = 0.02; scene.add(gravel);
  // Les ombres de contact : une tache douce, étirée à l'opposé du soleil couchant. Pas de carte d'ombres : la cour reste légère sur les petits téléphones.
  function blobTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(12,8,22,.74)'); gr.addColorStop(0.35, 'rgba(12,8,22,.46)'); gr.addColorStop(0.7, 'rgba(12,8,22,.12)'); gr.addColorStop(1, 'rgba(12,8,22,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
  const blobM = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), blobG = new THREE.PlaneGeometry(1, 1); blobG.rotateX(-Math.PI / 2);
  const SUNA = Math.atan2(14, -16);   // direction des ombres au sol (le soleil est devant à gauche)
  function blob(parent, x, z, w, len, op = 1) {
    const m = new THREE.Mesh(blobG, op === 1 ? blobM : Object.assign(blobM.clone(), { opacity: op })); m.rotation.y = SUNA; m.scale.set(w, 1, len);
    m.position.set(x + Math.sin(SUNA) * len * 0.28, 0.05, z + Math.cos(SUNA) * len * 0.28); m.renderOrder = -5; parent.add(m); return m;
  }

  // ---- Le ciel : le vrai ciel d'hiver au-dessus de Tharoiseau (47,5° nord) vers 1 h du matin à la mi-décembre. Orion est plein sud, au-dessus du château.
  // Les étoiles du catalogue sont rangées de la plus brillante à la plus faible : azimut, hauteur, magnitude, couleur. Au-delà de la magnitude 6,5,
  // des étoiles de remplissage tirées au hasard, plus serrées dans la Voie lactée : on les découvre en zoomant. Pas de traits, pas de planètes.
  const gtex = glowTex();
  const SKYR = 120, sky = new THREE.Group(); scene.add(sky);
  const GAL = [0.0596, -0.9468, 0.3162, 0.5479, 0.2958, 0.7825, -0.8344, 0.1266, 0.5364];   // de la scène (x ouest, y haut, z nord) au repère de la Galaxie
  const sraw = Uint8Array.from(atob(STARS), ch => ch.charCodeAt(0)), sview = new DataView(sraw.buffer), SN = sraw.length / 6, FILL = 5200, FUZ = 5, NS = SN + FILL + FUZ;
  const sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3), sDat = new Float32Array(NS * 4);
  let seed = 20261212; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function putStar(i, az, alt, mag, bv) {
    const ca = Math.cos(alt), sa = Math.sin(alt), up = Math.max(0, sa);
    sPos[i * 3] = Math.sin(az) * ca * SKYR; sPos[i * 3 + 1] = sa * SKYR; sPos[i * 3 + 2] = -Math.cos(az) * ca * SKYR;
    // l'épaisseur d'air traversée : près de l'horizon les étoiles pâlissent, rougissent et scintillent davantage
    const X = Math.min(30, 1 / (up + 0.025 * Math.exp(-11 * up))), red = Math.min(1, (X - 1) * 0.05), t = Math.max(0, Math.min(1, (bv + 0.3) / 2.1));
    const r = t < 0.36 ? 0.64 + t : 1, g = (t < 0.36 ? 0.75 + t * 0.7 : 1 - (t - 0.36) * 0.47) * (1 - 0.3 * red), b = (t < 0.36 ? 1 : 1 - (t - 0.36) * 0.86) * (1 - 0.55 * red);
    sCol[i * 3] = 0.3 + 0.7 * r; sCol[i * 3 + 1] = 0.3 + 0.7 * g; sCol[i * 3 + 2] = 0.3 + 0.7 * b;   // teinte adoucie, comme la voit l'œil
    sDat[i * 4] = mag + 0.28 * (X - 1); sDat[i * 4 + 1] = rnd() * 6.283; sDat[i * 4 + 2] = Math.min(0.5, 0.05 * Math.pow(X, 1.25)); sDat[i * 4 + 3] = -1;
  }
  for (let i = 0; i < SN; i++) putStar(i, sview.getUint16(i * 6, true) / 65536 * 6.2831853, (sview.getUint16(i * 6 + 2, true) / 65535 * 91 - 1) * 0.0174533, sraw[i * 6 + 4] / 255 * 8 - 1.5, sraw[i * 6 + 5] / 255 * 2.4 - 0.4);
  for (let i = SN, tries = 0; i < SN + FILL; tries++) {
    const y = rnd(), a = rnd() * 6.2831853, c = Math.sqrt(1 - y * y), x = Math.sin(a) * c, z = -Math.cos(a) * c, sb = GAL[6] * x + GAL[7] * y + GAL[8] * z;
    if (tries < 60000 && rnd() > 0.22 + 0.78 * Math.exp(-sb * sb / 0.06)) continue;
    putStar(i++, a, Math.asin(y), 6.5 + 1.8 * Math.pow(rnd(), 0.6), 0.2 + rnd() * 0.9);
  }
  // Nébuleuses et amas visibles à l'œil nu : la grande nébuleuse d'Orion sous la ceinture, Andromède, la Crèche, le Double amas, le voile des Pléiades.
  [[-1.65, 37.14, 0.55, 0.36, 1, 0.72, 0.8], [110.93, 40.13, 1.3, 0.26, 0.95, 0.9, 0.8], [-70.89, 42.67, 0.9, 0.14, 0.8, 0.86, 1], [126.65, 60.06, 0.6, 0.16, 0.85, 0.88, 1], [50.12, 59.01, 1.0, 0.13, 0.7, 0.8, 1]].forEach((f, k) => {
    const i = SN + FILL + k; putStar(i, f[0] * 0.0174533, f[1] * 0.0174533, 0, 0); sCol.set([f[4], f[5], f[6]], i * 3); sDat[i * 4] = f[3]; sDat[i * 4 + 3] = 10 + f[2];
  });
  // La ceinture d'Orion (Alnitak, Alnilam, Mintaka) : trois étoiles un peu plus vives, qui palpitent. Chacune s'allume quand on la touche et le reste ; les trois allumées, le secret est trouvé.
  const belt = [14, 13, 39], beltLit = [false, false, false], beltLv = [0, 0, 0];
  belt.forEach((s, i) => { sDat[s * 4 + 3] = i; });
  // Autres secrets du ciel : l'étoile Polaire (il faut parcourir le ciel vers le nord), la grande nébuleuse d'Orion (il faut zoomer), un vœu sur une étoile filante.
  const POL = 22, NEB = SN + FILL, found = { polaire: false, nebuleuse: false }, fLv = { polaire: 0, nebuleuse: 0 }; sDat[POL * 4 + 3] = 3;
  const sU = { uT: { value: 0 }, uLim: { value: 5 }, uA: { value: 1 }, uDeg: { value: 12 }, uFlash: { value: 0 }, uVis: { value: 0 }, uPol: { value: 0 }, uNeb: { value: 0 }, uBelt: { value: new THREE.Vector3() } };
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3)); sGeo.setAttribute('dat', new THREE.BufferAttribute(sDat, 4));
  // Chaque étoile a la même tache de lumière, comme sur une photo : un cœur très fin et des ailes douces. Seul son éclat change ; les plus brillantes saturent au centre et paraissent plus larges.
  const starM = new THREE.ShaderMaterial({ uniforms: sU, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true,
    vertexShader: `attribute vec3 color; attribute vec4 dat; uniform float uT, uLim, uA, uDeg, uFlash, uVis, uPol, uNeb; uniform vec3 uBelt; varying vec3 vC; varying vec4 vP;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vC = color;
        if (dat.w > 9.5) { gl_PointSize = max(2.0, (dat.w - 10.0) * 2.0 * uDeg); vP = vec4(dat.x * uVis * (abs(dat.w - 10.55) < 0.01 ? 1.0 + 1.6 * uNeb : 1.0), 1.0, 0.0, -1.0); return; }
        float m = dat.x, lv = 0.0, sp = clamp((1.3 - dat.x) * 0.1, 0.0, 0.26);
        float tw = 1.0 + dat.z * (0.6 * sin(uT * (4.0 + dat.y) + dat.y * 40.0) + 0.4 * sin(uT * 9.7 + dat.y * 91.0));
        if (dat.w > 2.5) { lv = uPol; float on = min(1.0, lv); m -= 1.5 * lv; tw = mix(tw, 1.0, on); vC = mix(color, vec3(1.0, 0.84, 0.5), on * 0.8); sp = max(sp, 0.7 * on); }
        else if (dat.w > -0.5) {
          lv = dat.w < 0.5 ? uBelt.x : (dat.w < 1.5 ? uBelt.y : uBelt.z); float on = min(1.0, lv);
          m -= 0.7 + 0.9 * lv + 0.8 * uFlash; tw = 1.0 + (1.0 - on) * 0.22 * sin(uT * 2.6 + dat.w * 2.1);
          vC = mix(color, vec3(1.0, 0.84, 0.5), on * 0.8); sp = 0.2 + 0.5 * on + 0.3 * uFlash;
        }
        float L = pow(10.0, 0.4 * (uLim - m)) * tw, A = 0.3 * pow(L, 0.8);   // uLim : la magnitude qui donne un point discret ; 1,5 magnitude plus bas, l'étoile s'efface
        if (A < 0.035) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
        float h = (sqrt(max(0.0, pow(A / 0.012, 0.4545) - 1.0)) + 1.2) * (1.0 + 1.25 * sp);   // demi-côté du carré, en rayons de cœur
        h = min(h, 60.0 / uA); gl_PointSize = 2.0 * h * uA; vP = vec4(A, h, sp, lv);
      }`,
    fragmentShader: `varying vec3 vC; varying vec4 vP;
      void main() {
        vec2 q = (gl_PointCoord - 0.5) * 2.0; float d = length(q);
        if (vP.w < -0.5) { float a = vP.x * exp(-d * d * 3.4) * (1.0 - smoothstep(0.75, 1.0, d)); gl_FragColor = vec4(vC * a, a); return; }
        vec2 p = q * vP.y, ap = abs(p); float r2 = dot(p, p), I = vP.x * pow(1.0 + r2, -2.2);
        if (vP.z > 0.0) { float len = 3.5 + 7.0 * vP.z, k = vP.z * min(vP.x, 5.0) * 0.36;   // les étoiles les plus vives portent une croix de lumière très fine
          I += k * (exp(-ap.y * 2.3) / (1.0 + ap.x * ap.x / (len * len)) + exp(-ap.x * 2.3) / (1.0 + ap.y * ap.y / (len * len))); }
        vec3 c = vC * I + vec3(1.0, 0.78, 0.42) * min(1.0, vP.w) * 0.16 * exp(-sqrt(r2) / 4.0);   // étoile allumée : un halo doré, discret
        c *= 1.0 - smoothstep(0.7, 1.0, d);
        gl_FragColor = vec4(c, min(1.0, max(c.r, max(c.g, c.b))));
      }` });
  const starP = new THREE.Points(sGeo, starM); starP.frustumCulled = false; starP.renderOrder = -1; sky.add(starP);
  // La voûte : un fond de nuit qui s'éclaircit vers l'horizon, et la Voie lactée d'hiver (de Cassiopée au Grand Chien), peinte une fois dans une image.
  function milkyTex() {
    const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), px = im.data;
    const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
    const vn = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
      const a = (i, j) => hs(X + i, Y + j, Z) * (1 - w) + hs(X + i, Y + j, Z + 1) * w; return (a(0, 0) * (1 - u) + a(1, 0) * u) * (1 - v) + (a(0, 1) * (1 - u) + a(1, 1) * u) * v; };
    const fbm = (x, y, z) => vn(x, y, z) * 0.55 + vn(x * 2.1, y * 2.1, z * 2.1) * 0.29 + vn(x * 4.3, y * 4.3, z * 4.3) * 0.16;
    for (let j = 0; j < H; j++) {
      const alt = (90 - j / (H - 1) * 102) * 0.0174533, ca = Math.cos(alt), y = Math.sin(alt);
      for (let i = 0; i < W; i++) {
        const az = (i / W - 0.5) * 6.2831853, x = Math.sin(az) * ca, z = -Math.cos(az) * ca;
        const gx = GAL[0] * x + GAL[1] * y + GAL[2] * z, gy = GAL[3] * x + GAL[4] * y + GAL[5] * z, gz = GAL[6] * x + GAL[7] * y + GAL[8] * z;
        const b = Math.asin(Math.max(-1, Math.min(1, gz))), cl = gx / Math.max(0.001, Math.hypot(gx, gy));
        const band = Math.exp(-b * b / 0.022) + 0.3 * Math.exp(-b * b / 0.14), wl = 0.5 + 0.5 * Math.pow(0.5 + 0.5 * cl, 1.3);   // plus pâle vers le Cocher, à l'opposé du centre de la Galaxie
        const n1 = fbm(gx * 5.5 + 3, gy * 5.5, gz * 5.5), n2 = fbm(gx * 12 + 9, gy * 12 + 4, gz * 12);
        const dust = 1 - 0.6 * Math.max(0, Math.min(1, (n2 - 0.48) * 5)) * Math.exp(-b * b / 0.012);                           // les nuées sombres qui la fendent
        const v = Math.max(0, Math.min(255, 255 * band * wl * (0.3 + 1.25 * n1) * dust)); px[(j * W + i) * 4] = px[(j * W + i) * 4 + 1] = px[(j * W + i) * 4 + 2] = v; px[(j * W + i) * 4 + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
  }
  const domeM = new THREE.ShaderMaterial({ uniforms: { map: { value: new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1) }, uO: { value: 0 } }, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform float uO; varying vec3 vD;
      void main() {
        vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0), alt = asin(clamp(d.y, -1.0, 1.0)), az = atan(d.x, -d.z);
        vec3 col = mix(vec3(0.062, 0.066, 0.118), vec3(0.008, 0.013, 0.036), pow(h, 0.4)) + vec3(0.05, 0.03, 0.012) * exp(-h * 10.0);
        float mw = texture2D(map, vec2(az / 6.2831853 + 0.5, (alt + 0.20944) / 1.78024)).r;
        col += vec3(0.6, 0.69, 0.95) * mw * 0.19 * smoothstep(0.02, 0.3, h);
        col = mix(col, vec3(0.045, 0.05, 0.075), smoothstep(0.0, -0.06, d.y));                                // sous l'horizon : la campagne dans la nuit
        col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;          // grain très fin, contre les paliers du dégradé
        gl_FragColor = vec4(col, uO);
      }` });
  domeM.uniforms.map.value.needsUpdate = true; let milky = false; const paintMilky = () => { if (milky) return; milky = true; const old = domeM.uniforms.map.value; domeM.uniforms.map.value = milkyTex(); old.dispose(); need = Math.max(need, 3); };
  setTimeout(() => (window.requestIdleCallback || (f => f()))(paintMilky, { timeout: 4000 }), 3500);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(SKYR * 1.03, 40, 24), domeM); dome.frustumCulled = false; dome.renderOrder = -2; dome.visible = false; sky.add(dome);
  // Une étoile filante de temps en temps : les Géminides, dont le maximum tombe ce week-end là, s'éloignent d'un point proche de Castor.
  // Elle traverse le champ de vision en deux secondes environ, tête brillante et longue traîne : on fait un vœu en la touchant (ou juste après son passage, là où elle a fini).
  const RAD = new THREE.Vector3(-0.416, 0.892, -0.177), met = { t: 0, next: 5, dur: 1, len: 0.2, tail: 0.1, until: 0, pop: 0, a: new THREE.Vector3(), ax: new THREE.Vector3(), h: new THREE.Vector3(), b: new THREE.Vector3(), s: new THREE.Vector3() };
  const mGeo = new THREE.BufferGeometry(); mGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); mGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0, 0.8, 0.88, 1, 0.8, 0.88, 1]), 3)); mGeo.setIndex([0, 1, 2, 1, 3, 2]);
  const mLine = new THREE.Mesh(mGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); mLine.frustumCulled = false; mLine.visible = false; sky.add(mLine);
  const mHead = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xe4eeff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); mHead.visible = false; sky.add(mHead);
  // Le regard dans le ciel : on se tient au bord de la cour, on tourne la tête (azimut, hauteur) et on zoome (champ de vision, en degrés).
  const SKYP = new THREE.Vector3(0, 7.5, 30), AZ0 = Math.atan2(sPos[belt[1] * 3], -sPos[belt[1] * 3 + 2]), EL0 = Math.asin(sPos[belt[1] * 3 + 1] / SKYR) - 0.03, FMIN = 9, FMAX = 82;
  const sk = { az: AZ0, el: EL0, fov: 40, azT: AZ0, elT: EL0, fovT: 40, f0: 40 }, qO = new THREE.Quaternion(), pO = new THREE.Vector3(), fogNight = new THREE.Color(0x0e101c);
  const zoomSky = f => { sk.fovT = Math.min(FMAX, Math.max(FMIN, sk.fovT * f)); };
  let hover = -1, oFlash = 0;
  // Le fantôme du château : frapper trois fois à une fenêtre éclairée le fait sortir. C'est la vie pro de David : elle a gardé sa cravate.
  function ghostTex() {
    const c = document.createElement('canvas'); c.width = 160; c.height = 208; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 208);
    gr.addColorStop(0, 'rgba(255,255,255,.96)'); gr.addColorStop(0.7, 'rgba(214,228,255,.82)'); gr.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(20, 196); g.lineTo(20, 80); g.bezierCurveTo(20, -4, 140, -4, 140, 80); g.lineTo(140, 196); g.quadraticCurveTo(125, 172, 110, 196); g.quadraticCurveTo(95, 172, 80, 196); g.quadraticCurveTo(65, 172, 50, 196); g.quadraticCurveTo(35, 172, 20, 196); g.fill();
    g.fillStyle = '#1b2238'; g.beginPath(); g.ellipse(60, 70, 9, 13, 0, 0, 7); g.ellipse(100, 70, 9, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(80, 100, 8, 10, 0, 0, 7); g.fill();
    g.fillStyle = '#a3262f'; g.beginPath(); g.moveTo(72, 118); g.lineTo(88, 118); g.lineTo(84, 128); g.lineTo(90, 160); g.lineTo(80, 172); g.lineTo(70, 160); g.lineTo(76, 128); g.closePath(); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const ghost = new THREE.Sprite(new THREE.SpriteMaterial({ map: ghostTex(), transparent: true, opacity: 0, depthWrite: false, fog: false })); ghost.visible = false; ghost.renderOrder = 5; scene.add(ghost);
  const gh = { t: 0, from: new THREE.Vector3(), knock: 0, at: 0, flash: 0 }, white = new THREE.Color(0xffffff);

  const chateau = buildChateau(); chateau.position.set(0, 0, -17); chateau.scale.setScalar(0.92); scene.add(chateau); buildPark(scene);
  const litM = chateau.userData.lit, litBase = litM.color.clone();
  blob(scene, 0, -13.2, 34, 9, 0.9); blob(scene, 13.5, -12, 9, 9, 0.8); blob(scene, -12, -12.5, 9, 8, 0.7);
  for (const [x, z, w] of [[15.5, -11, 9], [18.5, -6, 6.5], [-18, -9, 7.5], [-20, -2, 5.5], [15.5, -6, 4], [-15.5, -6, 4]]) blob(scene, x, z, w, w * 1.5, 0.75);
  const poolT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 7; i++) { const x = 52 + i * 25.3, gr = g.createRadialGradient(x, 0, 0, x, 0, 50); gr.addColorStop(0, 'rgba(255,196,110,.5)'); gr.addColorStop(1, 'rgba(255,196,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64); } return new THREE.CanvasTexture(c); })();
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(27, 7), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.07, -9.3); pool.renderOrder = -4; scene.add(pool);

  // bannières des maisons, avec leur emblème
  const banners = houses.map((h, i) => {
    const g = new THREE.Group(); g.position.set(HX[i], 0, -2.8); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 6), new THREE.MeshLambertMaterial({ color: 0x8a6a2a })); pole.position.y = 4.5; g.add(pole);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.7, roughness: 0.3, emissive: 0x4a3608 })); top.position.y = 9.1; g.add(top);
    const fg = new THREE.PlaneGeometry(2.9, 1.8, 10, 1);
    const flag = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: 0xffffff, map: flagTex(h), side: THREE.DoubleSide })); flag.position.set(1.5, 7.95, 0); g.add(flag);
    const neon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 8.6, 8), new THREE.MeshBasicMaterial({ color: h.c })); neon.position.y = 4.5; neon.visible = false; g.add(neon);
    const label = makeLabel('', 512, 128); label.scale.set(5, 1.25, 1); label.position.set(0, 10.3, 0); g.add(label);
    return { flag, fg, base: Float32Array.from(fg.attributes.position.array), neon, label, pole, top, text: '' };
  });
  // Les bannières montent d'elles-mêmes au-dessus des joueurs les plus hauts (socle, pantin, prénom, monture), pour rester lisibles derrière eux. BL : la hauteur gagnée.
  let BL = 0;

  // Le Graal : il flotte au-dessus de la bannière de la corporation seule en tête, et change de mât quand la tête change. Son nom passe à l'or.
  const grail = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.34, 0], [0.36, 0.06], [0.1, 0.13], [0.07, 0.5], [0.13, 0.6], [0.42, 0.86], [0.5, 1.25], [0.46, 1.28], [0.36, 0.95], [0, 0.72]].map(p => new THREE.Vector2(p[0], p[1])), 14),
    new THREE.MeshLambertMaterial({ color: 0xf6cf5a, emissive: 0x8a5f10, side: THREE.DoubleSide })); grail.visible = false; scene.add(grail);
  const gr = { h: -1, x: 0, k: 0 };

  // Les prénoms des joueurs : dès qu'ils sont nombreux ils se recouvrent, et plus aucun ne se lit. Toutes les 4 images on les pose dans l'ordre (le mien, les piloris, puis le classement) :
  // celui qui en recouvrirait un déjà posé s'efface, et revient dès que la place se libère (cour qui tourne, vue rapprochée). Un prénom affiché tient un peu mieux sa place, pour ne pas clignoter.
  const DC = { tick: 0, v: new THREE.Vector3(), r: new THREE.Vector3(), list: [], placed: [] };
  function declutter() {
    if (DC.tick++ % 4) return;
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, L = DC.list, PL = DC.placed; L.length = 0; PL.length = 0;
    for (const u of puppets.values()) L.push(u);
    L.sort((a, b) => (b.gone ? 1 : 0) - (a.gone ? 1 : 0) || (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || (b.pil >= 0 ? 1 : 0) - (a.pil >= 0 ? 1 : 0) || a.rank - b.rank);
    DC.r.setFromMatrixColumn(cam.matrixWorld, 0);
    for (const u of L) {
      const s = u.label; s.getWorldPosition(DC.v); const wx = DC.v.x, wy = DC.v.y, wz = DC.v.z; DC.v.project(cam);
      if (DC.v.z > 1) continue;
      const cx = (DC.v.x + 1) / 2 * W, cy = (1 - DC.v.y) / 2 * H; DC.v.set(wx, wy, wz).add(DC.r).project(cam);
      const px = Math.abs((DC.v.x + 1) / 2 * W - cx), k = s.visible ? 0.82 : 1, hw = px * s.scale.x / 2 * (s.userData.tw || 1) * k, hh = px * s.scale.y / 2 * 0.84 * k;
      let hit = false; if (!u.mine) for (const q of PL) if (Math.abs(q[0] - cx) < q[2] + hw && Math.abs(q[1] - cy) < q[3] + hh) { hit = true; break; }
      s.visible = !hit; if (!hit) PL.push([cx, cy, hw, hh]);
    }
  }
  function makeLabel(text, w = 256, h = 96) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.userData = { cv, tex }; drawLabel(s, text); return s;
  }
  function drawLabel(s, text, sub, color, me) {
    const { cv, tex } = s.userData, c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const soft = !!s.userData.soft && !me;   // prénom d'un joueur de la cour : discret (plus petit, plus fin, contour léger) ; le mien et les bannières gardent leur poids
    c.font = `${soft ? 600 : 700} ${cv.height * (soft ? 0.37 : 0.42)}px Inter, sans-serif`; c.lineWidth = soft ? 5 : 8; c.strokeStyle = soft ? 'rgba(8,10,20,.62)' : 'rgba(0,0,0,.75)';
    const y = sub ? cv.height * (soft ? 0.36 : 0.3) : cv.height * 0.5; let tw = c.measureText(text).width + (me ? 34 : 0);
    if (me) {   // moi : mon prénom sur un cartouche doré, pour me retrouver d'un coup d'œil
      const w = Math.min(cv.width - 8, c.measureText(text).width + 34), hh = cv.height * 0.5, x0 = (cv.width - w) / 2, y0 = y - hh / 2;
      c.fillStyle = '#e7c36a'; c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, w, hh, hh / 2); else c.rect(x0, y0, w, hh); c.fill(); c.lineWidth = 4; c.strokeStyle = '#2b1a0b'; c.stroke(); c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.75)';
      c.fillStyle = '#1a1206'; c.fillText(text, cv.width / 2, y + 2);
    } else { c.strokeText(text, cv.width / 2, y); c.fillStyle = soft ? 'rgba(255,255,255,.94)' : '#fff'; c.fillText(text, cv.width / 2, y); }
    if (sub) {
      c.font = `${soft ? 700 : 800} ${cv.height * (soft ? 0.29 : 0.4)}px Fraunces, Georgia, serif`; if (soft) c.lineWidth = 4;
      tw = Math.max(tw, c.measureText(sub).width);
      const ys = cv.height * (soft ? 0.71 : 0.74); c.strokeText(sub, cv.width / 2, ys); c.fillStyle = color || (soft ? 'rgba(231,195,106,.9)' : '#e7c36a'); c.fillText(sub, cv.width / 2, ys);
    }
    s.userData.tw = Math.min(1, (tw + 16) / cv.width);   // la part de l'étiquette réellement occupée par le texte (voir declutter)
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
  const woodM = L(0x6b4a2b), woodD = L(0x4a3320), tomM = L(0xd0312d), stocks = [], PILX = 9.7, PILZ = 6.1;   // le pilori : à l'écart, au premier plan à droite
  function makeStocks() {
    const g = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1.7), woodD); plank.position.y = -0.14; g.add(plank);
    for (const sd of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.9, 0.26), woodM); post.position.set(sd * 1.55, 1.25, 0); g.add(post); }
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.5, 0.18), woodM); board.position.set(0, 1.98, 0.04); g.add(board);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.1), steelM); lock.position.set(1.4, 1.98, 0.18); g.add(lock);
    const tom = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), tomM); tom.visible = false; g.add(tom);
    const splat = new THREE.Mesh(new THREE.CircleGeometry(0.34, 12), new THREE.MeshBasicMaterial({ color: 0xc02420, transparent: true, opacity: 0, depthWrite: false })); splat.position.set(0.12, 2.68, 0.62); g.add(splat);
    g.visible = false; scene.add(g);
    return { g, tom, splat, ph: Math.random() * 5, u: null, q: 0, tm: 0, pid: null, cl: 0 };
  }
  const loot = new Map(); let lootList = null;   // n → { g, m, u, t }
  const RIDE = 1.2;   // hauteur gagnée par le cavalier
  function lootSync() {   // qui porte quoi, d'après la dernière liste de joueurs
    for (const it of loot.values()) it.u = null; for (const u of puppets.values()) u.mount = false;
    for (const p of lootList || []) { const u = puppets.get(p.id); if (!u) continue;
      for (const n of (p.it || [])) { const def = ITEMS[n]; if (!def) continue; let it = loot.get(n);
        if (!it) { it = { n, g: new THREE.Group(), m: def.make(), u: null, t: 0, def }; if (n === 1) it.m.scale.setScalar(1.22); it.g.add(it.m); scene.add(it.g); loot.set(n, it); }
        it.u = u; if (n === 1) u.mount = true; } }
    for (const it of loot.values()) it.g.visible = !!it.u;
    lootList = null;
  }
  function lootFrame(t, dt) {
    if (lootList) lootSync();
    for (const it of loot.values()) {
      const u = it.u; if (!u) continue; const jail = u.pil >= 0, ride = u.mount && !jail, d = it.def, n = it.n;
      it.t = Math.max(0, it.t - dt); const a = it.t > 0 ? 1 - it.t / 1.6 : 0, w = Math.sin(Math.PI * a), m = it.m;   // a : avancement de l'animation au toucher
      it.g.position.set(u.root.position.x, u.hNow + (n !== 1 && ride ? RIDE : 0), u.root.position.z); it.g.rotation.y = u.fig.rotation.y;
      it.g.visible = !(jail && n !== 3) && !u.gone;   // au pilori on garde sa couronne, le reste attend
      m.position.set(d.at[0], d.at[1], d.at[2]); m.rotation.set(0, 0, d.rz || 0);
      if (n === 1) { m.rotation.x = -w * 0.34; m.position.y = w * 0.12 + Math.abs(Math.sin(t * 1.7 + u.phase)) * 0.015; }   // le destrier se cabre
      else if (n === 2) { m.position.y += Math.sin(t * 2.3) * 0.015 + w * 1.5; m.position.x += Math.sin(a * Math.PI * 2) * 0.9; m.position.z += (1 - Math.cos(a * Math.PI * 2)) * 0.5; m.rotation.y = a * Math.PI * 2; m.rotation.z = Math.sin(a * 40) * 0.25 * (w > 0 ? 1 : 0); }   // le faucon fait un tour et revient
      else if (n === 3) { m.position.y += w * 0.7; m.rotation.y = a * Math.PI * 4; }
      else if (n === 4) { m.rotation.z = -Math.sin(a * Math.PI * 3) * 0.9 * (a ? 1 : 0); m.rotation.x = w * 0.5; }
      else if (n === 5) { m.rotation.x = w * 1.1; m.position.y += w * 0.9; }
      else if (n === 6) { m.rotation.z += Math.sin(a * 30) * 0.12 * (a ? 1 : 0); m.position.y += w * 0.15; }
      else if (n === 7) { m.position.z += w * 0.55; m.rotation.x = -w * 0.3; }
      else if (n === 8) { m.rotation.z = w * 1.0; m.position.y += w * 0.55; m.position.x -= w * 0.35; }
      if (n === 1 && a) { u.fig.rotation.x = -w * 0.3; u.fig.position.z = -w * 0.25; } else if (n === 1) { u.fig.rotation.x = 0; u.fig.position.z = 0; }
    }
  }
  const pilNow = p => { if (!p.pil || !p.pil.u) return false; const d = new Date(String(p.pil.u).replace(/(\.\d{3})\d+/, '$1')); return !isNaN(d) && d > Date.now(); };
  const skin = new THREE.MeshLambertMaterial({ color: 0xe8c9a6 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x23293a });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7c36a, metalness: 0.6, roughness: 0.3, emissive: 0x6b5211 });
  const yellowM = L(0xf2c230), whiteM = L(0xf1efe9), steelM = new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.7, roughness: 0.35 });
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

  // ---- Les corps des pantins, dessinés par lots.
  // Avant, chaque pièce de chaque pantin était un objet à part : 29 passes de dessin par joueur, plus de 1 100 pour 29 joueurs, et c'est ce nombre
  // qui pèse sur les téléphones modestes. Désormais chaque pièce (torse, jambe, avant-bras…) est dessinée en une seule passe pour toute la cour :
  // le lot reçoit à chaque image la place de l'os qui porte la pièce chez chaque pantin. Les os gardent la même hiérarchie et la même animation ;
  // les têtes, les étiquettes et les tenues des quatre premiers restent des objets à part.
  const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), V3(sx, sy, sz));
  const KN = M4(0, -0.3, 0, 0.12);   // le genou, plié une fois pour toutes
  const glowU = { value: 0 };        // lueur des habits aux couleurs de la maison, en mode disco
  const hcM = new THREE.MeshLambertMaterial({ color: 0xffffff });   // la couleur de la maison arrive par pantin (couleur d'instance)
  hcM.onBeforeCompile = sh => {
    sh.uniforms.uGlow = glowU;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float iGlow;\nvarying float vGlow;\nvoid main() {\n\tvGlow = iGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uGlow;\nvarying float vGlow;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vColor * ( uGlow * vGlow );');
  };
  // Chaque lot : la géométrie dans le repère de l'os, la matière, le nombre de pièces par pantin, les os porteurs, et s'il prend la couleur de la maison.
  const LOTS = [
    [new THREE.CylinderGeometry(0.75, 0.85, 1, 20), hcM, 1, u => [u.ped], true],                                                                              // socle
    [weldGeo([[blobG, M4(Math.sin(SUNA) * 3.6 * 0.28, 0.05, Math.cos(SUNA) * 3.6 * 0.28, 0, SUNA, 2.5, 1, 3.6)]]), blobM, 1, u => [u.root], false],      // ombre au sol
    [weldGeo([[G.torso, M4(0, 1.0, 0)], [G.shoulders, M4(0, 1.25, 0)]]), hcM, 1, u => [u.fig], true],
    [weldGeo([[G.pelvis, M4(0, 0.7, 0)]]), dark, 1, u => [u.fig], false],
    [weldGeo([[G.belt, M4(0, 0.77, 0)]]), beltM, 1, u => [u.fig], false],
    [weldGeo([[new THREE.BoxGeometry(0.07, 0.07, 0.02), M4(0, 0.77, 0.14)]]), gold, 1, u => [u.fig], false],                                                 // boucle de ceinture
    [weldGeo([[G.neck, M4(0, 1.34, 0)]]), skin, 1, u => [u.fig], false],
    [weldGeo([[G.thigh], [G.knee, KN], [G.shin, KN]]), dark, 2, u => [u.ll, u.rl], false],
    [weldGeo([[G.shoe, KN.clone().multiply(M4(0, -0.3, 0.06))]]), shoeM, 2, u => [u.ll, u.rl], false],
    [weldGeo([[G.shoulder], [G.upper]]), hcM, 2, u => [u.la, u.ra], true],
    [G.elbow, hcM, 2, u => [u.la.userData.el, u.ra.userData.el], true],
    [weldGeo([[G.fore], [G.hand, M4(0, -0.28, 0)]]), skin, 2, u => [u.la.userData.el, u.ra.userData.el], false],
    [G.skull, skin, 1, u => [u.head], false],
  ];
  const lots = [], order = []; let cap = 0;
  function fitLots(n) {   // crée les lots, et les recrée plus grands si la cour dépasse leur capacité
    if (n <= cap) return; cap = Math.max(48, cap * 2, n);
    for (const l of lots) { scene.remove(l.im); l.im.dispose(); } lots.length = 0;
    for (const [geo, mat, per, pick, tint] of LOTS) {
      const im = new THREE.InstancedMesh(geo, mat, cap * per); im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if (tint) { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * per * 3).fill(1), 3); geo.setAttribute('iGlow', new THREE.InstancedBufferAttribute(new Float32Array(cap * per).fill(1), 1)); }
      if (mat === blobM) im.renderOrder = -5;
      scene.add(im); lots.push({ im, per, pick, tint });
    }
    order.forEach(tintLots);
  }
  function tintLots(u) {   // la place du pantin dans chaque lot : ses os, la couleur de sa maison, et pas de lueur disco au pilori
    u.parts = lots.map(l => l.pick(u));
    for (const l of lots) if (l.tint) {
      const gl = l.im.geometry.attributes.iGlow;
      for (let k = 0; k < l.per; k++) { l.im.setColorAt(u.slot * l.per + k, u.hcol); gl.setX(u.slot * l.per + k, u.pil >= 0 ? 0 : 1); }
      l.im.instanceColor.needsUpdate = true; gl.needsUpdate = true;
    }
  }
  function seat(u) { u.slot = order.length; order.push(u); fitLots(order.length); tintLots(u); for (const l of lots) l.im.count = order.length * l.per; }
  function unseat(u) { const last = order.pop(); if (last !== u) { order[u.slot] = last; last.slot = u.slot; tintLots(last); } for (const l of lots) l.im.count = order.length * l.per; }
  function syncLots() {   // à chaque image : les lots suivent les os
    for (const u of order) u.root.updateMatrixWorld(true);
    for (let k = 0; k < lots.length; k++) {
      const l = lots[k], a = l.im.instanceMatrix.array; let i = 0;
      for (const u of order) { const bs = u.parts[k]; for (let j = 0; j < bs.length; j++) { a.set(bs[j].matrixWorld.elements, i); i += 16; } }
      l.im.instanceMatrix.needsUpdate = true;
    }
  }

  // ----- l'insigne de corporation : une cape aux couleurs de la corporation et son médaillon sur le cœur.
  // Une seule pièce (cape + médaillon) dessinée en lot : une passe par corporation, quatre au plus.
  const capes = [], capeM = new THREE.Matrix4();
  function capeTex(h) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = h.c; g.fillRect(0, 0, 256, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#e7c36a'; g.lineWidth = 12; g.strokeRect(8, 8, 240, 240);
    g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(128, 118, 76, 0, 7); g.fill(); g.strokeStyle = '#e7c36a'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#e7c36a'; g.fillRect(256, 0, 256, 256); g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(384, 128, 104, 0, 7); g.fill(); g.strokeStyle = h.c; g.lineWidth = 10; g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (/^<svg/.test(h.e || '')) { const im = new Image(); im.onload = () => { g.drawImage(im, 128 - 60, 118 - 60, 120, 120); g.drawImage(im, 384 - 84, 128 - 84, 168, 168); t.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(h.e.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" ')); }
    return t;
  }
  function capeGeo() {
    const P = [], N = [], U = [], I = [], wt = 0.3, wb = 0.47, yt = 1.33, yb = 0.5, zt = -0.17, zb = -0.36;
    P.push(wt, yt, zt, -wt, yt, zt, wb, yb, zb, -wb, yb, zb); for (let k = 0; k < 4; k++) N.push(0, -0.22, -0.975); U.push(0, 1, 0.5, 1, 0, 0, 0.5, 0); I.push(0, 2, 3, 0, 3, 1);
    const cx = 0.115, cy = 1.13, cz = 0.158, r = 0.085, S = 18; P.push(cx, cy, cz); N.push(0, 0, 1); U.push(0.75, 0.5);
    for (let k = 0; k <= S; k++) { const a = k / S * Math.PI * 2; P.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz - Math.abs(Math.cos(a)) * 0.012); N.push(0, 0, 1); U.push(0.75 + Math.cos(a) * 0.25, 0.5 + Math.sin(a) * 0.5); if (k) I.push(4, 4 + k, 5 + k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  let capeG = null;
  function capeFrame() {
    for (const c of capes) if (c) c.count = 0;
    for (const u of puppets.values()) {
      if (!u.bdg || u.pil >= 0 || !houses[u.h]) continue;
      let c = capes[u.h];
      if (!c) { c = capes[u.h] = new THREE.InstancedMesh(capeG || (capeG = capeGeo()), new THREE.MeshLambertMaterial({ map: capeTex(houses[u.h]), side: THREE.DoubleSide }), 48); c.frustumCulled = false; c.instanceMatrix.setUsage(THREE.DynamicDrawUsage); c.count = 0; scene.add(c); }
      if (c.count >= 48) continue;
      u.fig.updateWorldMatrix(true, false); c.setMatrixAt(c.count++, capeM.copy(u.fig.matrixWorld));
    }
    for (const c of capes) if (c) { c.visible = c.count > 0; c.instanceMatrix.needsUpdate = true; }
  }

  // ----- le miracle (événement temporaire) : une image géante se lève derrière le château, auréolée ; le village se met à genoux, coiffe ses chapeaux de paille
  // et se croit en plein été sous un rayon de soleil. Le coupable porte un béret et un pinceau. Cinq passes de dessin au plus, aucune quand l'événement est éteint.
  const MIR = { on: false, k: 0, g: null, pic: null, aura: null, beam: null, src: null, who: null, hat: null, brush: null, worn: null, next: 0, tap: null, sun: new THREE.Color(0xfff0b4), torch: new THREE.Color(0xff9248), PW: 18, Y: 16.4 };
  // ----- le rapt (événement temporaire) : un joueur est introuvable. Son pantin quitte son socle, où ne reste que son prénom ; les autres s'affolent sur le leur,
  // le village court en tous sens, bras au ciel, et chacun crie « Où est … ? ». Aucune passe de dessin en plus : les cris passent par l'atlas des prénoms.
  const RAPT = { on: false, k: 0, nick: '', cell: ['', '', ''], next: 0, q: 0, vAt: 0, v: 0 }, NQ = 9;
  const CRIS_RAPT = ['Sonnez le tocsin !', 'Levez le pont-levis !', 'Fouillez les douves !', 'Aux oubliettes ?', 'Rendez-nous % !', 'Une rançon ? Combien ?', 'C\'est les Bourguignons !', 'Qui a vu % ?', 'Lâchez les chiens !', '%, reviens !', 'Pas dans le donjon…', 'On a ravi % !'];
  function raptSet(o) {
    const on = !!(o && o.on), nick = on ? String(o.nick || '').trim().slice(0, 12) || '…' : RAPT.nick;
    if (on === RAPT.on && nick === RAPT.nick) return; wake(240);
    if (!on) for (let i = 0; i < VG.n; i++) { const u = VG.men[i], sl = vgSlot(i); u.x = sl[0]; u.z = sl[1] + VG.zoff; u.pt = 0; }   // chacun regagne sa place
    RAPT.on = on; RAPT.nick = nick; RAPT.cell[0] = RAPT.cell[1] = 'Où est ' + nick + ' ?'; RAPT.cell[2] = nick + ' !'; RAPT.vAt = 0; VG.cries.length = 0; if (VG.mesh && VG.n) vgNames();
  }
  const CRIS_MIR = ['Quel été !', 'On étouffe !', 'Miracle !', 'Tu as de la crème ?', 'Il fait 31 degrés !', 'Plus jamais de manteau !', 'À la plage !', 'Gloire au soleil !', 'Qui a une ombrelle ?'];
  function mirInit() {
    const g = MIR.g = new THREE.Group(); g.position.set(0, MIR.Y, -25); g.visible = false; scene.add(g);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);   // l'auréole : une lueur et seize rayons
    gr.addColorStop(0, 'rgba(255,238,180,1)'); gr.addColorStop(0.4, 'rgba(255,205,110,.5)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(255,228,150,.2)'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, w = i % 2 ? 0.045 : 0.085; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a - w) * 180, 128 + Math.sin(a - w) * 180); x.lineTo(128 + Math.cos(a + w) * 180, 128 + Math.sin(a + w) * 180); x.fill(); }
    const fade = x.createRadialGradient(128, 128, 0, 128, 128, 128); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.55, 'rgba(0,0,0,.8)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = fade; x.fillRect(0, 0, 256, 256);
    const at = new THREE.CanvasTexture(c); at.colorSpace = THREE.SRGBColorSpace;
    MIR.aura = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: at, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); MIR.aura.scale.setScalar(MIR.PW * 2.5); MIR.aura.position.z = -0.5; MIR.aura.renderOrder = 1; g.add(MIR.aura);
    MIR.pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false })); MIR.pic.scale.set(MIR.PW, MIR.PW * 0.75, 1); MIR.pic.visible = false; MIR.pic.renderOrder = 2; g.add(MIR.pic);
    // le soleil du village : une tache chaude au sol, sous la foule, qui s'éteint vers ses bords
    const P = [], C = [], I = [], seg = 28, cx = 0, cz = 12, rx = 11.5, rz = 5.4, cl = k => C.push(1 * k, 0.84 * k, 0.5 * k);
    P.push(cx, 0.06, cz); cl(0.62);
    for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); P.push(cx + ca * rx * 0.55, 0.06, cz + sa * rz * 0.55); cl(0.4); P.push(cx + ca * rx, 0.06, cz + sa * rz); cl(0); }
    for (let i = 0; i < seg; i++) { const a = 1 + 2 * i, b = 1 + 2 * ((i + 1) % seg); I.push(0, b, a, a, b, b + 1, a, b + 1, a + 1); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bg.setIndex(I);
    MIR.beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); MIR.beam.frustumCulled = false; MIR.beam.renderOrder = 3; MIR.beam.visible = false; scene.add(MIR.beam);
    // le béret et le pinceau du coupable : une pièce chacun, aux couleurs peintes sur les sommets
    const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), o3 = new THREE.Vector3();
    const fuse = parts => { const p3 = [], n3 = [], c3 = [], ix = [];
      for (const [geo, hex, pos, rot, scl] of parts) { m.compose(o3.fromArray(pos), q.setFromEuler(e.set(...(rot || [0, 0, 0]))), sc.fromArray(scl || [1, 1, 1])); nm.getNormalMatrix(m); col.set(hex); const p = geo.attributes.position, n = geo.attributes.normal, o = p3.length / 3;
        for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m); p3.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); n3.push(v.x, v.y, v.z); c3.push(col.r, col.g, col.b); }
        for (let j = 0; j < geo.index.count; j++) ix.push(o + geo.index.getX(j)); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(p3, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(n3, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(c3, 3)); fg.setIndex(ix); return fg; };
    const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
    MIR.hat = new THREE.Mesh(fuse([[new THREE.SphereGeometry(0.52, 14, 8), 0x26262e, [0.08, 0.37, 0.02], [0.1, 0, -0.24], [1, 0.3, 1]], [new THREE.CylinderGeometry(0.385, 0.4, 0.08, 14), 0x15151a, [0, 0.27, 0]], [new THREE.CylinderGeometry(0.022, 0.022, 0.11, 5), 0x15151a, [0.1, 0.55, 0.02], [0, 0, -0.24]]]), lam);
    MIR.brush = new THREE.Mesh(fuse([[new THREE.CylinderGeometry(0.024, 0.032, 0.74, 6), 0x93703e, [0, -0.04, 0.26], [Math.PI / 2, 0, 0]], [new THREE.CylinderGeometry(0.042, 0.036, 0.1, 6), 0xc2c8d0, [0, -0.04, 0.66], [Math.PI / 2, 0, 0]], [new THREE.ConeGeometry(0.062, 0.22, 6), 0xc8362b, [0, -0.04, 0.82], [Math.PI / 2, 0, 0]]]), lam);
  }
  function mirWear() {   // le béret et le pinceau suivent le coupable, tant qu'il est dans la cour
    const u = (MIR.on && MIR.who && puppets.get(MIR.who)) || null; if (u === MIR.worn) return;
    MIR.hat.removeFromParent(); MIR.brush.removeFromParent(); MIR.worn = u; if (u) { u.head.add(MIR.hat); u.ra.userData.hand.add(MIR.brush); } wake(60);
  }
  function mirSet(o) {
    const on = !!(o && o.on); if (!on && !MIR.g) return; if (!MIR.g) mirInit();
    MIR.cries = on && o.cries ? o.cries : null; if (on !== MIR.on || (on && (o.culprit || null) !== MIR.who)) wake(240); MIR.on = on; MIR.who = on ? o.culprit || null : null; if (o && o.onTap) MIR.tap = o.onTap;
    if (on && o.img && o.img !== MIR.src) {   // l'image, peinte dans un cadre doré ; elle n'est chargée qu'une fois
      const src = MIR.src = o.img, im = new Image();
      im.onload = () => { if (MIR.src !== src || !im.width) return; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), ar = im.width / im.height, bx = 24, by = Math.round(24 * ar);
        const gd = x.createLinearGradient(0, 0, 1024, 1024); gd.addColorStop(0, '#f6dc8a'); gd.addColorStop(0.5, '#b0802c'); gd.addColorStop(1, '#f1cf73'); x.fillStyle = gd; x.fillRect(0, 0, 1024, 1024);
        x.drawImage(im, bx, by, 1024 - 2 * bx, 1024 - 2 * by); x.strokeStyle = 'rgba(60,36,8,.85)'; x.lineWidth = 5; x.strokeRect(bx, by, 1024 - 2 * bx, 1024 - 2 * by);
        const t = new THREE.CanvasTexture(c), old = MIR.pic.material.map; t.colorSpace = THREE.SRGBColorSpace; MIR.pic.material.map = t; MIR.pic.material.needsUpdate = true; if (old) old.dispose();
        MIR.pic.scale.set(MIR.PW, MIR.PW / ar, 1); MIR.pic.visible = true; wake(240); };
      im.src = src;
    }
  }
  function mirFrame(t, dt) {
    if (!MIR.g) return; const to = MIR.on ? 1 : 0; if (!to && MIR.k <= 0) { if (MIR.g.visible) { MIR.g.visible = MIR.beam.visible = false; mirWear(); } return; }
    MIR.k = VG.still || eco ? to : Math.max(0, Math.min(1, MIR.k + (to ? dt : -dt) / 3.5)); const k = MIR.k, e = k * k * (3 - 2 * k);
    MIR.g.visible = MIR.beam.visible = k > 0; MIR.g.position.y = MIR.Y - (1 - e) * 10 + (VG.still ? 0 : Math.sin(t * 0.5) * 0.12 * e);   // l'image se lève de derrière les toits
    MIR.pic.material.opacity = Math.min(1, e * 1.5); MIR.aura.material.opacity = 0.8 * e * (0.9 + 0.1 * Math.sin(t * 1.3)); MIR.aura.rotation.z = VG.still ? 0 : t * 0.045; MIR.beam.material.opacity = 0.9 * e * (0.93 + 0.07 * Math.sin(t * 0.9));
    mirWear();
    if (to && k > 0.95 && VG.n && !VG.still && t > MIR.next) { MIR.next = t + 5 + Math.random() * 4; if (performance.now() / 1000 - VG.cheer > 4) vgSay(MIR.cries || CRIS_MIR); }   // de temps en temps, un villageois s'extasie
    if (k > 0 && k < 1) wake(30);
  }

  // ----- la course des corporations (cérémonie). Quatre colonnes de lumière montent avec les scores ; la corporation qui s'arrête pâlit et son rang s'affiche.
  // À l'arrivée : la colonne de la gagnante vire à l'or, le Graal descend sur elle, feux d'artifice derrière le château, ses membres sautent bras au ciel,
  // toute la cour se tourne vers eux et s'incline par vagues, le village tombe à genoux. L'app donne l'état à chaque image : get() → { v, stop, rank, max, done, win }.
  const RACE = { on: false, k: 0, wk: 0, get: null, g: null, cols: [], tex: null, sp: null, fw: null, st: null, win: null, wx: 0, next: 0, say: 0, nb: 0, shake: 0, ZB: -2.8, HMAX: 10.4, gold: new THREE.Color(0xffd56a), tmp: new THREE.Color() };
  function raceInit() {
    const g = RACE.g = new THREE.Group(); g.visible = false; scene.add(g);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d');   // la matière des colonnes : des filets verticaux et des ondes qui montent
    x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 30; i++) { const w = 1 + Math.floor(rs() * 3), a = 0.25 + rs() * 0.75; x.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; x.fillRect(Math.floor(rs() * 64), 0, w, 256); }
    for (let j = 0; j < 4; j++) { const y0 = j * 64 + 8, gr0 = x.createLinearGradient(0, y0, 0, y0 + 44); gr0.addColorStop(0, 'rgba(255,255,255,0)'); gr0.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr0.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr0; x.fillRect(0, y0, 64, 44); }
    const tex = RACE.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 1);
    const tube = (r, k0, k1) => { const geo = new THREE.CylinderGeometry(r * 0.94, r * 1.06, 1, 28, 1, true); geo.translate(0, 0.5, 0); const p = geo.attributes.position, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const k = p.getY(i) > 0.5 ? k1 : k0; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo; };
    const gOut = tube(1.3, 1, 0.5), gIn = tube(0.42, 1, 0.8), gDisc = new THREE.PlaneGeometry(1, 1);
    houses.forEach((hh, h) => {
      const cg = new THREE.Group(); cg.position.set(HX[h], 0.05, RACE.ZB); cg.visible = false; g.add(cg);
      const mat = op => new THREE.MeshBasicMaterial({ color: hh.c, map: tex, vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
      const out = new THREE.Mesh(gOut, mat(0)), inn = new THREE.Mesh(gIn, mat(0)); out.renderOrder = 4; inn.renderOrder = 4; cg.add(out); cg.add(inn);
      const base = new THREE.Mesh(gDisc, new THREE.MeshBasicMaterial({ color: hh.c, map: gtex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); base.rotation.x = -Math.PI / 2; base.scale.setScalar(8.5); base.position.y = 0.06; base.renderOrder = 3; cg.add(base);
      const cap = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: hh.c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); cap.renderOrder = 5; cg.add(cap);
      const lcv = document.createElement('canvas'); lcv.width = 512; lcv.height = 288; const lt = new THREE.CanvasTexture(lcv); lt.colorSpace = THREE.SRGBColorSpace;
      const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false })); lab.scale.set(5, 2.81, 1); lab.renderOrder = 8; cg.add(lab);
      RACE.cols.push({ g: cg, out, inn, base, cap, lab, lcv, lt, key: '', top: 0.6, lv: 1, flash: 0, stop: false, c: new THREE.Color(hh.c), gk: 0 });
    });
    // les étincelles qui montent dans les colonnes : un seul nuage de points
    const NS = 168, sp = RACE.sp = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.62, map: gtex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    sp.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); sp.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); sp.frustumCulled = false; sp.renderOrder = 6; sp.userData = { n: NS, s: Float32Array.from({ length: NS * 3 }, () => rs()) }; g.add(sp);
    // les feux d'artifice : huit bouquets de quatre-vingts braises, au-dessus et derrière le château
    const NB = 8, NP = 80, fw = RACE.fw = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 1.15, map: gtex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    fw.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * NP * 3), 3)); fw.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NB * NP * 3), 3)); fw.frustumCulled = false; fw.renderOrder = 2;
    const dir = new Float32Array(NB * NP * 4); for (let i = 0; i < NB * NP; i++) { const u = rs() * 2 - 1, a = rs() * Math.PI * 2, q = Math.sqrt(1 - u * u); dir[i * 4] = q * Math.cos(a); dir[i * 4 + 1] = u; dir[i * 4 + 2] = q * Math.sin(a); dir[i * 4 + 3] = 0.55 + 0.45 * rs(); }
    fw.userData = { NB, NP, dir, b: Array.from({ length: NB }, () => ({ t0: -99, x: 0, y: 0, z: 0, c: new THREE.Color(), sp: 9, life: 2.4 })) }; g.add(fw);
  }
  function raceLabel(co, name, v, rank, lit) {   // le nom, le score qui monte, et le rang quand la corporation s'arrête
    const x = co.lcv.getContext('2d'), W = 512, H = 288; x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.font = '700 50px Inter, sans-serif'; x.lineWidth = 9; x.strokeStyle = 'rgba(4,6,14,.85)'; x.strokeText(name, W / 2, 44); x.fillStyle = lit ? '#ffe9a8' : 'rgba(255,255,255,.92)'; x.fillText(name, W / 2, 44);
    x.font = '800 132px Fraunces, Georgia, serif'; x.lineWidth = 14; x.strokeText(String(v), W / 2, 146); x.fillStyle = lit ? '#ffd56a' : '#fff'; x.fillText(String(v), W / 2, 146);
    if (rank) { const txt = rank === 1 ? '1re' : rank + 'e', w = 150, hh = 62, x0 = (W - w) / 2, y0 = 220; x.fillStyle = rank === 1 ? '#ffd56a' : 'rgba(10,14,28,.88)'; x.beginPath(); if (x.roundRect) x.roundRect(x0, y0, w, hh, 31); else x.rect(x0, y0, w, hh); x.fill();
      x.lineWidth = 4; x.strokeStyle = rank === 1 ? '#2b1a0b' : 'rgba(255,255,255,.75)'; x.stroke(); x.font = '800 44px Inter, sans-serif'; x.fillStyle = rank === 1 ? '#1a1206' : '#fff'; x.fillText(txt, W / 2, y0 + hh / 2 + 2); }
    co.lt.needsUpdate = true;
  }
  function raceSet(o) {
    const on = !!(o && o.on && o.get); if (!on && !RACE.g) return; if (!RACE.g) raceInit();
    if (on && !RACE.on) { RACE.wk = 0; RACE.win = null; RACE.next = 0; RACE.cols.forEach(co => { co.key = ''; co.stop = false; co.lv = 1; co.gk = 0; co.flash = 0; }); }
    if (on !== RACE.on) { wake(240); gr.h = -1; } RACE.on = on; RACE.get = on ? o.get : null;
  }
  function raceFrame(t, dt) {
    if (!RACE.g) return; const to = RACE.on ? 1 : 0;
    if (!to && RACE.k <= 0) { if (RACE.g.visible) { RACE.g.visible = false; RACE.wk = 0; RACE.win = null; banners.forEach(b => { b.label.visible = true; }); wake(60); } return; }
    RACE.k = Math.max(0, Math.min(1, RACE.k + (to ? dt : -dt) / 1.3)); const e = RACE.k * RACE.k * (3 - 2 * RACE.k); wake(4);
    let s = null; if (RACE.on && RACE.get) { try { s = RACE.get(); } catch (er) { s = null; } } if (s) RACE.st = s; else s = RACE.st; if (!s) return;
    RACE.g.visible = true; banners.forEach(b => { b.label.visible = RACE.k < 0.3; });
    const max = Math.max(1, s.max || 1), done = !!s.done && RACE.on, win = s.win || [];
    RACE.wk = Math.max(0, Math.min(1, RACE.wk + (done ? dt : -dt) / 1.4)); const w = RACE.wk * RACE.wk * (3 - 2 * RACE.wk);
    if (done && !RACE.win) { RACE.win = win.slice(); RACE.wx = win.length ? win.reduce((a, h) => a + HX[h], 0) / win.length : 0; RACE.next = t + 0.2; RACE.say = t + 2.5; RACE.shake = 1.4; vgCheer(false); if (win.length === 1) { gr.h = win[0]; gr.x = HX[win[0]]; } }
    if (!done) { gr.h = -1; if (RACE.win && RACE.wk <= 0) RACE.win = null; }
    RACE.tex.offset.y = -((t * 0.42) % 1); RACE.tex.offset.x = (t * 0.03) % 1; RACE.shake *= Math.exp(-dt * 5);
    RACE.cols.forEach((co, h) => {
      const v = s.v ? s.v[h] : null; if (v == null) { co.g.visible = false; return; } co.g.visible = true;
      const stop = !!(s.stop && s.stop[h]), isW = done && win.includes(h), rank = s.rank ? s.rank[h] : null, H = 0.6 + RACE.HMAX * Math.max(0, Math.min(1, v / max));
      if (stop && !co.stop) { co.flash = 1; RACE.shake = Math.max(RACE.shake, 0.9); vgCheer(false); } co.stop = stop;
      co.top += (H - co.top) * Math.min(1, dt * 14); co.lv += ((stop && !isW ? 0.26 : 1) - co.lv) * Math.min(1, dt * 3.2); co.flash = Math.max(0, co.flash - dt * 1.6); co.gk += ((isW ? 1 : 0) - co.gk) * Math.min(1, dt * 1.6);
      const pulse = 0.86 + 0.14 * Math.sin(t * 3.4 + h * 1.7), wide = 1 + 0.7 * co.gk + 0.25 * co.flash, col = RACE.tmp.copy(co.c).lerp(RACE.gold, co.gk);
      co.out.scale.set(wide, co.top, wide); co.inn.scale.set(wide, co.top, wide); co.out.material.color.copy(col); co.inn.material.color.copy(col).lerp(white, 0.45); co.base.material.color.copy(col); co.cap.material.color.copy(col).lerp(white, 0.25 + 0.5 * co.flash);
      co.out.material.opacity = e * co.lv * 0.5 * pulse * (1 + 0.5 * co.gk); co.inn.material.opacity = e * co.lv * 0.95; co.base.material.opacity = e * (0.35 + 0.55 * co.lv) * pulse; co.base.scale.setScalar(8.5 * (1 + 0.5 * co.gk));
      co.cap.position.y = co.top; co.cap.scale.setScalar((4.6 + 0.5 * Math.sin(t * 5 + h)) * (0.55 + 0.45 * co.lv) * (1 + 0.8 * co.gk + 1.6 * co.flash)); co.cap.material.opacity = e * (0.5 + 0.5 * co.lv);
      co.lab.position.y = co.top + 2.25 + 0.5 * co.gk; co.lab.material.opacity = e; co.lab.scale.set(5 * (1 + 0.22 * co.gk + 0.16 * co.flash), 2.81 * (1 + 0.22 * co.gk + 0.16 * co.flash), 1);
      const key = v + '|' + (rank || 0) + '|' + (isW ? 1 : 0); if (key !== co.key) { co.key = key; raceLabel(co, houses[h].n, v, stop || isW ? rank : null, isW); }
    });
    // les étincelles : elles montent en tournant dans les colonnes encore en course
    { const sp = RACE.sp, P = sp.geometry.attributes.position.array, C = sp.geometry.attributes.color.array, S0 = sp.userData.s, n = sp.userData.n;
      for (let i = 0; i < n; i++) { const h = i % 4, co = RACE.cols[h], a = S0[i * 3], b = S0[i * 3 + 1], q = S0[i * 3 + 2], yy = (a + t * (0.22 + 0.3 * q)) % 1, ang = b * 6.283 + t * (0.8 + 1.6 * q), rad = (0.35 + 1.25 * q) * (1 + 0.7 * co.gk);
        P[i * 3] = HX[h] + Math.cos(ang) * rad; P[i * 3 + 1] = 0.2 + yy * (co.top + 0.6); P[i * 3 + 2] = RACE.ZB + Math.sin(ang) * rad;
        const f = co.g.visible ? e * Math.sin(Math.PI * yy) * (co.stop && !co.gk ? 0.12 : 1) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0, cc = RACE.tmp.copy(co.c).lerp(RACE.gold, Math.max(co.gk, 0.25)); C[i * 3] = cc.r * f; C[i * 3 + 1] = cc.g * f; C[i * 3 + 2] = cc.b * f; }
      sp.geometry.attributes.position.needsUpdate = true; sp.geometry.attributes.color.needsUpdate = true; }
    // les feux d'artifice : un bouquet part toutes les demi-secondes tant que dure la fête
    { const fw = RACE.fw, U = fw.userData, P = fw.geometry.attributes.position.array, C = fw.geometry.attributes.color.array; fw.visible = w > 0 || U.b.some(b => t - b.t0 < b.life);
      if (done && t > RACE.next) { const b = U.b[RACE.nb++ % U.NB], k = RACE.nb; RACE.next = t + (eco ? 1.3 : 0.38 + rs() * 0.5); b.t0 = t; b.x = (rs() * 2 - 1) * 19; b.y = 15 + rs() * 10; b.z = -9 - rs() * 17; b.sp = 7 + rs() * 5; b.life = 2 + rs() * 0.8;
        if (k % 3 === 0 && win.length) b.c.set(houses[win[k % win.length]].c).lerp(white, 0.25); else if (k % 3 === 1) b.c.copy(RACE.gold); else b.c.setHSL(rs(), 0.9, 0.62); }
      if (fw.visible) { for (let j = 0; j < U.NB; j++) { const b = U.b[j], age = t - b.t0, live = age >= 0 && age < b.life, d = live ? (1 - Math.exp(-2.4 * age)) / 2.4 * b.sp : 0, fade = live ? Math.pow(1 - age / b.life, 1.4) : 0;
          for (let i = 0; i < U.NP; i++) { const o = (j * U.NP + i), o3 = o * 3, o4 = o * 4, sv = U.dir[o4 + 3];
            P[o3] = b.x + U.dir[o4] * d * sv; P[o3 + 1] = b.y + U.dir[o4 + 1] * d * sv - 1.5 * age * age; P[o3 + 2] = b.z + U.dir[o4 + 2] * d * sv;
            const f = fade * (0.65 + 0.35 * Math.sin(t * 22 + o)) * (age < 0.12 ? 2.2 : 1); C[o3] = b.c.r * f; C[o3 + 1] = b.c.g * f; C[o3 + 2] = b.c.b * f; } }
        fw.geometry.attributes.position.needsUpdate = true; fw.geometry.attributes.color.needsUpdate = true; } }
    if (done && win.length && VG.n && !VG.still && t > RACE.say) { RACE.say = t + 3.5 + rs() * 3; const nm = houses[win[RACE.nb % win.length]].n; vgSay(['Vive les ' + nm + ' !', 'Gloire aux ' + nm + ' !', 'Hourra !', 'Quelle course !', nm + ' ! ' + nm + ' !', 'Une augmentation !', 'On s\'incline !']); }
  }

  // ----- le palmarès (cérémonie) : l'œil se pose sur le vainqueur d'un trophée, un faisceau de lumière tombe sur lui, l'emblème du trophée tourne au-dessus
  // de sa tête et il joue son trophée (le ménestrel danse, le songeur montre les étoiles, le lanceur mouline, la cible esquive, le bagnard traîne les pieds…).
  const SP = { on: false, k: 0, set: null, kind: '', cx: 0, cz: 3, top: 3, beam: null, ico: null, icv: null, key: '' };
  function spotInit() {
    SP.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.6, 16, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1c4, map: gtex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    SP.beam.renderOrder = 6; scene.add(SP.beam);
    SP.icv = document.createElement('canvas'); SP.icv.width = SP.icv.height = 256; const t = new THREE.CanvasTexture(SP.icv); t.colorSpace = THREE.SRGBColorSpace;
    SP.ico = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false })); SP.ico.renderOrder = 9; scene.add(SP.ico);
  }
  function spotSet(o) {
    const on = !!(o && o.ids && o.ids.length); if (!on && !SP.beam) return; if (!SP.beam) spotInit(); wake(240);
    SP.on = on; if (!on) return; SP.set = new Set(o.ids); SP.kind = o.kind || '';
    const key = (o.icon || '') + '|' + o.ids.join(); if (key !== SP.key) { SP.key = key; const x = SP.icv.getContext('2d'); x.clearRect(0, 0, 256, 256);
      const g = x.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(255,236,170,.95)'); g.addColorStop(0.62, 'rgba(231,195,106,.55)'); g.addColorStop(1, 'rgba(231,195,106,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText(o.icon || '🏆', 128, 136); SP.ico.material.map.needsUpdate = true; }
  }
  function spotFrame(t, dt) {
    if (!SP.beam) return; SP.k = Math.max(0, Math.min(1, SP.k + (SP.on ? dt : -dt) / 0.9)); const e = SP.k * SP.k * (3 - 2 * SP.k);
    SP.beam.visible = SP.ico.visible = e > 0.01; if (!SP.beam.visible) return; wake(4);
    if (SP.on) { let n = 0, x = 0, z = 0, top = 0; for (const u of puppets.values()) if (SP.set.has(u.pid) && !u.gone) { n++; x += u.root.position.x; z += u.root.position.z; top = Math.max(top, u.hNow + (u.mount ? RIDE : 0)); }
      if (n) { x /= n; z /= n; } else { x = 0; z = 12.5; top = 1; }   // un villageois : le faisceau tombe sur le village
      const f = Math.min(1, dt * 3); SP.cx += (x - SP.cx) * f; SP.cz += (z - SP.cz) * f; SP.top += (top - SP.top) * f; }
    SP.beam.position.set(SP.cx, 8, SP.cz); SP.beam.material.opacity = 0.32 * e * (0.85 + 0.15 * Math.sin(t * 4));
    SP.ico.position.set(SP.cx, SP.top + 6.2 + Math.sin(t * 2.2) * 0.3, SP.cz); const sc = 3.2 * e * (1 + 0.08 * Math.sin(t * 5)); SP.ico.scale.set(sc, sc, 1); SP.ico.material.opacity = e; SP.ico.material.rotation = Math.sin(t * 1.6) * 0.18;
  }
  function spotPose(u, t, face) {   // le vainqueur joue son trophée
    const ph = u.phase, lel = u.la.userData.el, rel = u.ra.userData.el, w = SP.k * SP.k * (3 - 2 * SP.k), k = SP.kind; u.bowed = true; u.hc.emissive.setRGB(0, 0, 0);
    u.fig.position.x = u.fig.position.z = 0; u.fig.rotation.x = 0; u.fig.rotation.z = 0; u.fig.rotation.y = face; u.head.rotation.x = 0; u.head.rotation.y = 0; u.head.rotation.z = 0; lel.rotation.x = rel.rotation.x = -0.32; u.la.rotation.x = u.ra.rotation.x = 0; u.ll.rotation.x = u.rl.rotation.x = 0;
    let y = 0;
    if (k === 'dj') { const b = t * 7 + ph, s1 = Math.sin(b); y = Math.abs(s1) * 0.35; u.fig.rotation.y = face + s1 * 0.5; u.la.rotation.z = -1.6 - s1 * 1; u.ra.rotation.z = 1.6 - s1 * 1; u.ll.rotation.x = s1 * 0.6; u.rl.rotation.x = -s1 * 0.6; u.head.rotation.z = s1 * 0.25; }
    else if (k === 'songeur') { u.head.rotation.x = -0.65; u.ra.rotation.z = 2.75; u.ra.rotation.x = -0.25; rel.rotation.x = 0; u.la.rotation.z = -0.3; u.fig.rotation.y = face + Math.sin(t * 0.7 + ph) * 0.35; u.head.rotation.y = Math.sin(t * 0.9) * 0.3; }
    else if (k === 'lanceur') { const a2 = t * 9 + ph; u.ra.rotation.x = -(a2 % 6.283); u.ra.rotation.z = 0.3; rel.rotation.x = -0.1; u.la.rotation.z = -0.6; u.la.rotation.x = -0.4; lel.rotation.x = -1.4; u.fig.rotation.y = face - 0.5; u.ll.rotation.x = -0.35; u.rl.rotation.x = 0.3; }
    else if (k === 'cible') { const c2 = (t * 1.4 + ph) % 1, hit = c2 < 0.2 ? 1 - c2 / 0.2 : 0; u.la.rotation.x = u.ra.rotation.x = -1.9; lel.rotation.x = rel.rotation.x = -1.7; u.la.rotation.z = -0.35; u.ra.rotation.z = 0.35; u.head.rotation.x = -0.6 * hit; u.fig.rotation.x = -0.25 * hit; u.fig.rotation.z = Math.sin(t * 20) * 0.05 * hit; y = Math.abs(Math.sin(t * 3)) * 0.05; }
    else if (k === 'bagnard') { u.head.rotation.x = 0.55; u.la.rotation.x = u.ra.rotation.x = 0.7; u.la.rotation.z = 0.25; u.ra.rotation.z = -0.25; u.fig.rotation.y = face + Math.sin(t * 0.8 + ph) * 0.25; u.ll.rotation.x = Math.sin(t * 2.4) * 0.25; u.rl.rotation.x = -Math.sin(t * 2.4) * 0.25; u.head.rotation.z = Math.sin(t * 1.2) * 0.15; }
    else if (k === 'rageux') { const s1 = Math.sin(t * 16 + ph); u.la.rotation.z = -2.35 + s1 * 0.25; u.ra.rotation.z = 2.35 - s1 * 0.25; lel.rotation.x = rel.rotation.x = -1.1; u.ll.rotation.x = Math.max(0, Math.sin(t * 6)) * 0.7; y = Math.max(0, Math.sin(t * 6)) * 0.12; u.head.rotation.z = Math.sin(t * 5) * 0.25; }
    else if (k === 'cerveau') { u.ra.rotation.x = -1.65; u.ra.rotation.z = 0.25; rel.rotation.x = -2.05; u.la.rotation.x = -0.9; lel.rotation.x = -1.2; u.la.rotation.z = -0.1; u.head.rotation.z = 0.22 + Math.sin(t * 1.1) * 0.06; u.head.rotation.x = -0.1; u.fig.rotation.y = face + 0.25; }
    else if (k === 'fouineur') { u.ra.rotation.z = 0.5; u.ra.rotation.x = -2.0; rel.rotation.x = -1.75; u.la.rotation.z = -1.3; u.la.rotation.x = -0.5; u.fig.rotation.y = face + Math.sin(t * 1.3 + ph) * 1.2; u.head.rotation.x = 0.12; }
    else if (k === 'filou') { const s1 = Math.sin(t * 3 + ph); y = -0.12; u.fig.rotation.x = 0.35; u.fig.position.x = s1 * 0.4; u.la.rotation.z = -1.1; u.ra.rotation.z = 1.1; u.la.rotation.x = u.ra.rotation.x = -0.9; lel.rotation.x = rel.rotation.x = -1.3; u.ll.rotation.x = s1 * 0.4; u.rl.rotation.x = -s1 * 0.4; u.head.rotation.y = Math.sin(t * 2.2) * 0.6; }
    else if (k === 'percee') { const c2 = (t * 0.9 + ph) % 1, hop = Math.sin(Math.PI * c2); y = hop * 1.6; u.la.rotation.z = -2.8; u.ra.rotation.z = 2.8; u.ll.rotation.x = -0.4 * hop; u.rl.rotation.x = -0.4 * hop; u.fig.rotation.y = face + c2 * 6.283 * (hop > 0.2 ? 1 : 0); }
    else if (k === 'degringolade') { const c2 = (t * 0.45 + ph) % 1, f = c2 < 0.35 ? Math.pow(c2 / 0.35, 2) : c2 < 0.85 ? 1 : 1 - (c2 - 0.85) / 0.15; u.fig.rotation.x = -1.45 * f; y = 0.25 * f; u.la.rotation.z = -1.4 - Math.sin(t * 14) * 0.6 * f; u.ra.rotation.z = 1.4 + Math.sin(t * 14) * 0.6 * f; u.ll.rotation.x = -0.9 * f; u.rl.rotation.x = -0.5 * f; }
    else { const a2 = t * 6 + ph; y = Math.abs(Math.sin(a2)) * 0.4; u.la.rotation.z = -2.4; u.ra.rotation.z = 2.4; }
    u.fig.position.y = u.hNow + y * w + (u.mount ? RIDE : 0) * 0;
  }

  // ----- le village : la plèbe, en foule au bas de la cour, de dos, tournée vers le château. De vrais membres, une torche ou une fourche, un prénom chacun.
  // Quatre passes de dessin quel que soit leur nombre : les corps (une seule pièce, dont les sommets sont replacés à chaque image d'après un petit squelette
  // par villageois), les flammes, les halos des torches, les prénoms (un atlas). La place, la tenue et l'outil dépendent du rang d'inscription.
  const VG = { cap: 28, n: 0, men: [], sig: null, first: true, mesh: null, fire: null, halo: null, tags: null, light: null, cv: null, tex: null, lw: [], st: [], sl: [], cheer: -99, heat: 0, cries: [], last: 0, tick: 0, zoff: 0,
    still: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), v: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3() };
  const vgK = i => (i * 7919 % 97) / 97, vgTorch = i => i % 2 === 0;
  function vgSlot(i) {   // des rangs en quinconce : 7, 6, 7, 6… Le premier rang, le plus près du château, est celui des premiers inscrits.
    let r = 0, j = i; for (;;) { const n = r % 2 ? 6 : 7; if (j < n) break; j -= n; r++; }
    const n = r % 2 ? 6 : 7; return [(j - (n - 1) / 2) * 2.45 + (vgK(i) - 0.5) * 0.5, 9.7 + r * 1.6 + (((i * 31) % 17) / 17 - 0.5) * 0.4];
  }
  function vgInit() {
    const hang = (a, b, h, n = 6) => { const g = new THREE.CylinderGeometry(a, b, h, n); g.translate(0, -h / 2, 0); return g; }, up = (a, b, h, n = 5) => { const g = new THREE.CylinderGeometry(a, b, h, n); g.translate(0, h / 2, 0); return g; };
    const cape = new THREE.CylinderGeometry(0.23, 0.38, 0.54, 9, 1, true, -0.62 * Math.PI, 1.24 * Math.PI); cape.translate(0, -0.27, 0);
    const stick = new THREE.CylinderGeometry(0.03, 0.034, 0.85, 5); stick.translate(0, -0.3, 0);
    const fl1 = new THREE.ConeGeometry(0.12, 0.4, 6); fl1.translate(0, 0.2, 0); const fl2 = new THREE.ConeGeometry(0.065, 0.25, 5); fl2.translate(0, 0.145, 0);
    const G = { thigh: hang(0.1, 0.085, 0.42), shin: hang(0.08, 0.066, 0.4), boot: new THREE.BoxGeometry(0.15, 0.1, 0.28), torso: new THREE.CylinderGeometry(0.2, 0.3, 0.72, 8), belt: new THREE.CylinderGeometry(0.278, 0.285, 0.07, 8),
      mantle: new THREE.CylinderGeometry(0.17, 0.34, 0.21, 9), cape, face: new THREE.SphereGeometry(0.15, 8, 6), hood: new THREE.SphereGeometry(0.192, 9, 7), tip: new THREE.ConeGeometry(0.11, 0.3, 6),
      uarm: hang(0.076, 0.066, 0.3), farm: hang(0.064, 0.056, 0.28), hand: new THREE.SphereGeometry(0.064, 6, 4), stick, wrap: new THREE.CylinderGeometry(0.062, 0.046, 0.16, 6),
      shaft: up(0.027, 0.031, 2.02), bar: new THREE.BoxGeometry(0.34, 0.04, 0.04), tine: up(0.012, 0.019, 0.38, 4),
      brim: new THREE.CylinderGeometry(0.4, 0.42, 0.025, 12), crown: new THREE.CylinderGeometry(0.15, 0.2, 0.14, 10), band: new THREE.CylinderGeometry(0.205, 0.21, 0.045, 10) };
    const CAPE = [0x553a30, 0x33483a, 0x652f2d, 0x3a4462, 0x625030, 0x4c3a56], TUNIC = [0x97805a, 0x806c54, 0x727e60, 0x98664a, 0x756e90], SKIN = [0xe8c39c, 0xd9a878, 0xf0cfae, 0xb98660];
    const LEG = 0x77614a, BOOT = 0x2c2119, WOOD = 0x93703e, PITCH = 0x2a1c12, IRON = 0xc2c8d0, BELT = 0x2c2119;
    const P = [], N = [], C = [], I = [], R = [], FP = [], FC = [], FI = [], FR = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3(), col = new THREE.Color(), v = new THREE.Vector3();
    const put = (geo, hex, bone, x = 0, y = 0, z = 0, rx = 0) => {   // une pièce du corps, rangée à la suite, attachée à un os
      m.makeRotationX(rx).setPosition(x, y, z); nm.getNormalMatrix(m); col.set(hex); const p = geo.attributes.position, n = geo.attributes.normal, o = P.length / 3;
      for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm); N.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); }
      for (let j = 0; j < geo.index.count; j++) I.push(o + geo.index.getX(j)); R.push(bone, o, p.count);
    };
    const flame = (geo, hex) => { col.set(hex); const p = geo.attributes.position, o = FP.length / 3; for (let j = 0; j < p.count; j++) { FP.push(p.getX(j), p.getY(j), p.getZ(j)); FC.push(col.r, col.g, col.b); } for (let j = 0; j < geo.index.count; j++) FI.push(o + geo.index.getX(j)); FR.push(13, o, p.count); };
    for (let i = 0; i < VG.cap; i++) {   // os : 0 corps, 1-2 jambe gauche, 3-4 jambe droite, 5 cape, 6 tête, 7-9 bras gauche, 10-12 bras droit, 13 outil (flamme ou fourche)
      const cm = CAPE[i % CAPE.length], tm = TUNIC[(i * 3) % TUNIC.length], sm = SKIN[(i * 5) % SKIN.length], r0 = R.length, f0 = FR.length;
      for (const b of [1, 3]) { put(G.thigh, LEG, b); put(G.shin, LEG, b + 1); put(G.boot, BOOT, b + 1, 0, -0.39, -0.06); }
      put(G.torso, tm, 0, 0, 1.12, 0); put(G.belt, BELT, 0, 0, 0.98, 0); put(G.mantle, cm, 0, 0, 1.44, 0); put(G.cape, cm, 5);
      put(G.face, sm, 6); put(G.hood, cm, 6, 0, 0.025, 0.05); put(G.tip, cm, 6, 0, 0.1, 0.2, 2.0);
      for (const b of [7, 10]) { put(G.uarm, tm, b); put(G.farm, tm, b + 1); put(G.hand, sm, b + 2); }
      if (vgTorch(i)) { put(G.stick, WOOD, 12); put(G.wrap, PITCH, 12, 0, -0.74, 0); flame(fl1, 0xff8a2a); flame(fl2, 0xffe08a); }
      else { put(G.shaft, WOOD, 13); put(G.bar, IRON, 13, 0, 2.02, 0); for (const x of [-0.15, 0, 0.15]) put(G.tine, IRON, 13, x, 2.02, 0); }
      if (i % 3 === 1) { put(G.brim, 0xe3c56a, 14, 0, 0.16, 0.03); put(G.crown, 0xe9cf7c, 14, 0, 0.235, 0.03); put(G.band, 0x8a3b2a, 14, 0, 0.19, 0.03); }   // un sur trois a son chapeau de paille (os 14, sorti au miracle seulement)
      VG.sl.push({ r0, r1: R.length, i1: I.length, f0, f1: FR.length, fi1: FI.length });
    }
    const dyn = (arr, n) => { const a = new THREE.BufferAttribute(new Float32Array(arr), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', dyn(P, 3)); bg.setAttribute('normal', dyn(N, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bg.setIndex(I); bg.setDrawRange(0, 0);
    VG.mesh = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); VG.mesh.frustumCulled = false; VG.mesh.userData = { p: new Float32Array(P), n: new Float32Array(N), r: Int32Array.from(R) }; scene.add(VG.mesh);
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', dyn(FP, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(FC, 3)); fg.setIndex(FI); fg.setDrawRange(0, 0);
    VG.fire = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); VG.fire.frustumCulled = false; VG.fire.userData = { p: new Float32Array(FP), r: Int32Array.from(FR) }; scene.add(VG.fire);
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', dyn(new Array(VG.cap * 3).fill(0), 3)); hg.setDrawRange(0, 0);
    VG.halo = new THREE.Points(hg, new THREE.PointsMaterial({ map: glowTex(), color: 0xff9a3c, size: 3.6, sizeAttenuation: true, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); VG.halo.frustumCulled = false; scene.add(VG.halo);
    // les prénoms : un atlas de 32 cases (4 × 8), la dernière porte « … » ; un rectangle par villageois, tourné vers l'œil à chaque image
    VG.cv = document.createElement('canvas'); VG.cv.width = 1024; VG.cv.height = 512; VG.tex = new THREE.CanvasTexture(VG.cv); VG.tex.colorSpace = THREE.SRGBColorSpace;
    const tg = new THREE.BufferGeometry(), ti = []; for (let i = 0; i < VG.cap + NQ; i++) ti.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    tg.setAttribute('position', dyn(new Array((VG.cap + NQ) * 12).fill(0), 3)); tg.setAttribute('uv', dyn(new Array((VG.cap + NQ) * 8).fill(0), 2)); tg.setIndex(ti);
    for (let j = 0; j < NQ; j++) { const u0 = (j < 3 ? j : j % 2) / 4, o = (VG.cap + j) * 8, a = tg.attributes.uv.array; a[o] = u0; a[o + 1] = 0; a[o + 2] = u0 + 0.25; a[o + 3] = 0; a[o + 4] = u0 + 0.25; a[o + 5] = 0.125; a[o + 6] = u0; a[o + 7] = 0.125; }   // les cris : cases 28 à 30 de l'atlas (neuf rectangles se les partagent : au rapt, tout le village crie à la fois)
    VG.tags = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ map: VG.tex, transparent: true, depthWrite: false })); VG.tags.frustumCulled = false; VG.tags.renderOrder = 4; scene.add(VG.tags);
    VG.light = new THREE.PointLight(0xff9248, 0, 16, 1.6); VG.light.position.set(0, 3.4, 11.2); scene.add(VG.light);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (VG.n) vgNames(); });
  }
  function vgRig(i) {   // le squelette d'un villageois : des repères vides, rien n'est dessiné ici
    const g = () => new THREE.Group(), root = g(), fig = g(); root.add(fig); fig.scale.setScalar((1.36 + vgK(i) * 0.14) * VILK);
    const limb = (x, y, d1, d2) => { const a = g(); a.position.set(x, y, 0); fig.add(a); const b = g(); b.position.y = d1; a.add(b); const c = g(); c.position.y = d2; b.add(c); return [a, b, c]; };
    const [ll, lk] = limb(-0.11, 0.84, -0.42, 0), [rl, rk] = limb(0.11, 0.84, -0.42, 0), [la, le, lh] = limb(-0.27, 1.45, -0.3, -0.28), [ra, re, rh] = limb(0.27, 1.45, -0.3, -0.28);
    const cape = g(); cape.position.set(0, 1.5, 0); fig.add(cape); const head = g(); head.position.y = 1.66; fig.add(head);
    const tool = g(); if (!vgTorch(i)) { tool.position.set(0.3, 0, -0.42); fig.add(tool); }   // la flamme, elle, reste droite : on la pose à la main au bout du manche
    const hat = g(); hat.scale.setScalar(0); head.add(hat);
    return { root, fig, bones: [fig, ll, lk, rl, rk, cape, head, la, le, lh, ra, re, rh, tool, hat], k: vgK(i), torch: vgTorch(i), x: 0, z: 0, yaw: Math.PI, wa: 0, id: null };
  }
  function vgNames() {
    const c = VG.cv.getContext('2d'); c.clearRect(0, 0, 1024, 512); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 38px Inter, sans-serif'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(10,8,6,.86)';
    const cell = (j, text) => { const x = (j % 4) * 256 + 128, y = Math.floor(j / 4) * 64 + 33; c.strokeText(text, x, y, 246); c.fillStyle = '#f0dfb4'; c.fillText(text, x, y, 246); return Math.min(1, (c.measureText(text).width + 16) / 256); };
    for (let i = 0; i < VG.n; i++) VG.lw[i] = cell(i, VG.men[i].name); cell(31, '…');
    c.font = 'italic 700 36px Fraunces, Georgia, serif'; for (const k of (RAPT.on ? RAPT.cell.map((txt, j) => ({ j, txt })) : VG.cries)) { if (!k) continue; const x = (k.j % 4) * 256 + 128, y = 7 * 64 + 33; c.strokeText(k.txt, x, y, 246); c.fillStyle = '#ffd56a'; c.fillText(k.txt, x, y, 246); }
    VG.tex.needsUpdate = true; VG.st.fill(-1);
  }
  function villageSet(list) {
    list = (list || []).filter(v => v && v.p).slice(0, VG.cap); if (!VG.mesh) { if (!list.length) return; vgInit(); }
    const sig = list.map(v => v.id + ':' + v.p).join('|'); if (sig === VG.sig) return; VG.sig = sig;
    const was = new Map(VG.men.slice(0, VG.n).map(u => [u.id, [u.root.position.x, u.root.position.z, u.yaw]])), fresh = list.filter(v => !was.has(v.id)).length, walk = !VG.first && !VG.still && !eco && fresh <= 3;
    list.forEach((v, i) => {
      const u = VG.men[i] || (VG.men[i] = vgRig(i)), [x, z] = vgSlot(i), o = was.get(v.id); u.id = v.id; u.name = v.p; u.x = x; u.z = z + VG.zoff;
      if (o) { u.root.position.set(o[0], 0, o[1]); u.yaw = o[2]; } else if (walk) { u.root.position.set(x + (x < 0 ? -3.5 : 3.5), 0, 18 + (i % 3)); u.yaw = Math.PI; } else { u.root.position.set(x, 0, u.z); u.yaw = Math.atan2(x * 0.55, z + 3) + (u.k - 0.5) * 1.3; }   // un nouveau venu arrive à pied, par le bas de l'image
    });
    VG.n = list.length; if (VG.n) VG.first = false; const s = VG.n ? VG.sl[VG.n - 1] : null;
    VG.mesh.geometry.setDrawRange(0, s ? s.i1 : 0); VG.fire.geometry.setDrawRange(0, s ? s.fi1 : 0); VG.tags.geometry.attributes.position.array.fill(0); VG.tags.visible = VG.n > 0; VG.st.length = VG.n; VG.cries.length = 0; vgNames(); wake(90);
  }
  const CRIS = ['Hourra !', 'Vive le château !', 'Du pain !', 'Et nos RTT ?', 'Remboursez !', 'On veut entrer !', 'Santé !', 'Une chanson !', 'Vive la plèbe !', 'À boire !', 'C\'est qui le patron ?', 'Des augmentations !', 'Gontran, démission !', 'Un discours !'],
    CRIS_PIL = ['Des tomates !', 'Au cachot !', 'Bouh !', 'Hou, la honte !', 'Pas de quartier !', 'Qu\'on l\'arrose !'], CRIS_FEU = ['À l\'assaut !', 'Ouvrez la herse !', 'Révolution !', 'Tous au buffet !', 'On prend le château !'];
  // Une acclamation. Redemandée dans les 3 secondes, elle monte d'un cran (trois crans) : sauts plus hauts, flammes plus grandes, la foule avance, et jusqu'à trois villageois crient.
  function vgCheer(push) {
    if (!VG.n || VG.still) return 0; const now = performance.now() / 1000; VG.heat = push ? Math.min(1, (now - VG.cheer < 3.2 ? VG.heat : 0) + 0.34) : Math.max(VG.heat, 0.34); VG.cheer = now;
    if (RAPT.on) { wake(200); return VG.heat; }
    const jail = [...puppets.values()].some(u => u.pil >= 0), pool = (VG.heat > 0.95 ? CRIS_FEU : jail ? CRIS_PIL : MIR.k > 0.5 ? CRIS_MIR : CRIS).slice(), nb = Math.min(VG.n, 1 + Math.round(VG.heat * 2)), who = new Set(); VG.cries.length = 0;
    const i0 = Math.floor(Math.random() * VG.n); for (let j = 0; j < nb; j++) { let i = (i0 + j * Math.max(1, Math.round(VG.n / nb))) % VG.n, g = 0; while (who.has(i) && g++ < 9) i = (i + 1) % VG.n; who.add(i); VG.cries.push({ i, j, txt: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], t0: now + 0.25 + (VG.men[i].root.position.x + 8) * 0.07 }); }
    vgNames(); wake(200); return VG.heat;
  }
  function vgSay(pool) {   // un seul villageois dit quelque chose, sans que la foule saute
    if (!VG.n || RAPT.on) return; const i = Math.floor(Math.random() * VG.n); VG.cries.length = 0; VG.cries.push({ i, j: 0, txt: pool[Math.floor(Math.random() * pool.length)], t0: performance.now() / 1000 + 0.1 }); vgNames(); wake(120);
  }
  function villageFrame(t) {
    if (!VG.mesh) return; if (!VG.n) { VG.light.intensity = 0; VG.halo.geometry.setDrawRange(0, 0); return; }
    const dt = Math.min(0.05, Math.max(0, t - VG.last)); VG.last = t; if (VG.still) t = 0;
    if (t - VG.cheer > 2.8) VG.heat = Math.max(0, VG.heat - dt * 0.6); const heat = VG.heat, D = 1.9 + heat * 1.3;
    const km = MIR.k * MIR.k * (3 - 2 * MIR.k), kn = Math.max(km, RACE.wk * RACE.wk * (3 - 2 * RACE.wk));   // 0 debout, 1 à genoux : devant l'image du miracle, ou devant les vainqueurs de la course
    const kp = VG.still ? 0 : RAPT.k * RAPT.k * (3 - 2 * RAPT.k), run = RAPT.on && !VG.still && !eco, nowS = performance.now() / 1000;   // 0 calme, 1 affolé : on cherche le disparu
    if (RAPT.on && nowS > RAPT.next) {   // tout le village crie, chacun son tour et presque sans reprendre son souffle
      const nq = Math.min(NQ, VG.n), q = RAPT.q = (RAPT.q + 1) % nq; RAPT.next = nowS + 1.8 / nq;
      if (nowS > RAPT.vAt) { RAPT.vAt = nowS + 4.5; RAPT.cell[2] = CRIS_RAPT[RAPT.v++ % CRIS_RAPT.length].replace('%', RAPT.nick); vgNames(); }   // une case sur trois change de refrain
      let i = Math.floor(Math.random() * VG.n), g = 0; while (g++ < VG.n && VG.cries.some(c => c && c.i === i && nowS - c.t0 < 1.7)) i = (i + 1) % VG.n;
      const j = q === 2 ? 2 : q % 2; VG.cries[q] = { i, j, txt: RAPT.cell[j], t0: nowS };
    }
    VG.light.intensity = Math.min(1, VG.n / 5) * (21 + 5 * Math.sin(t * 9) * Math.sin(t * 5.3)) * (1 + heat * 0.9) * (1 + kn * 1.3); VG.halo.material.opacity = (0.42 + heat * 0.3) * (1 - 0.75 * kn);
    if (kn > 0 || VG.sunny) { VG.light.color.copy(MIR.torch).lerp(MIR.sun, kn); VG.light.position.y = 3.4 + 3.2 * kn; VG.sunny = kn > 0; }
    const B = VG.mesh.userData, BP = B.p, BN = B.n, BR = B.r, OP = VG.mesh.geometry.attributes.position.array, ON = VG.mesh.geometry.attributes.normal.array;
    const F = VG.fire.userData, FP = F.p, FR = F.r, OF = VG.fire.geometry.attributes.position.array, HP = VG.halo.geometry.attributes.position.array; let nh = 0;
    for (let i = 0; i < VG.n; i++) {
      const u = VG.men[i], k = u.k, p = u.root.position, dx = u.x - p.x, dz = u.z - p.z, dist0 = Math.hypot(dx, dz), aim = run && (!(u.pt > t) || dist0 < 0.05), [fig, ll, lk, rl, rk, cape, head, la, le, , ra, re, rh, tool] = u.bones;
      if (aim) { u.pt = t + 0.8 + Math.random() * 1.7; u.x = (Math.random() - 0.5) * 19; u.z = 8.9 + VG.zoff + Math.random() * 6.6; }   // affolé, il court d'un bout à l'autre du village
      const ex = u.x - p.x, ez = u.z - p.z, dist = aim ? Math.hypot(ex, ez) : dist0, moving = dist > 0.04 && !VG.still, dxx = aim ? ex : dx, dzz = aim ? ez : dz;
      if (moving) { const st = Math.min(dist, (2.7 + 3.4 * kp) * dt); p.x += dxx / dist * st; p.z += dzz / dist * st; } else if (dist > 0) { p.x = u.x; p.z = u.z; }
      u.wa += ((moving ? 1 : 0) - u.wa) * Math.min(1, dt * 6);
      const yawTo = moving && dist > 0.5 ? Math.atan2(-dxx, -dzz) : kn > 0.3 ? Math.atan2(p.x, p.z + 25) + (k - 0.5) * 0.14 : Math.atan2(p.x * 0.55, p.z + 3) + (k - 0.5) * 1.3;
      let dy = yawTo - u.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); u.yaw += dy * Math.min(1, dt * 5); u.root.rotation.y = u.yaw;
      const e = t - VG.cheer - (p.x + 8) * 0.07, c = (e > 0 && e < D && !VG.still) ? Math.sin(Math.PI * e / D) * (1 - u.wa) : 0, amp = 0.75 + heat * 1.1;   // l'acclamation parcourt la foule comme une vague
      const wa = u.wa, id = 1 - wa, ph = t * (7.5 + 4.5 * kp) + k * 6, s = Math.sin(t * 0.7 + k * 9), hop = Math.abs(Math.sin(t * 10 + k * 3));
      fig.rotation.z = id * s * 0.035; fig.position.x = id * s * 0.03; fig.position.y = wa * Math.abs(Math.sin(ph)) * 0.05 + c * hop * 0.2 * amp; fig.position.z = -c * heat * 0.9; fig.rotation.x = -c * heat * 0.12;
      ll.rotation.x = wa * Math.sin(ph) * 0.6 + id * Math.max(0, s) * 0.12; rl.rotation.x = -wa * Math.sin(ph) * 0.6 + id * Math.max(0, -s) * 0.12;
      lk.rotation.x = -wa * Math.max(0, Math.sin(ph + 1.2)) * 0.8 - id * Math.max(0, s) * 0.22; rk.rotation.x = -wa * Math.max(0, -Math.sin(ph + 1.2)) * 0.8 - id * Math.max(0, -s) * 0.22;
      head.rotation.y = id * Math.sin(t * 0.33 + k * 20) * 0.6 * (1 - c); head.rotation.x = 0.08 + c * 0.3;
      cape.rotation.x = -0.05 - Math.sin(t * 1.3 + k * 5) * 0.03 - wa * 0.16 - c * 0.12;
      const fist = Math.max(c, Math.pow(Math.max(0, Math.sin(t * 0.4 + k * 30)), 10) * (k > 0.45 ? 1 : 0) * id);
      la.rotation.x = wa * -Math.sin(ph) * 0.5 + id * Math.sin(t * 0.9 + k * 4) * 0.08 + fist * (2.6 + Math.sin(t * 10 + k) * 0.22); la.rotation.z = fist * 0.2; le.rotation.x = 0.25 + fist * 0.5;
      if (u.torch) { ra.rotation.x = 1.75 + Math.sin(t * 1.6 + k * 7) * 0.07 + c * (0.25 + Math.sin(t * 10 + k) * 0.22); ra.rotation.z = -0.18 + Math.sin(t * 1.1 + k * 3) * 0.05; re.rotation.x = 0.5 - c * 0.3; }
      else { ra.rotation.x = 0.5 + c * 0.45 + wa * 0.1; ra.rotation.z = -0.05; re.rotation.x = 1.3 - c * 0.3; tool.position.y = wa * Math.abs(Math.sin(ph)) * 0.03 + c * (0.18 + hop * 0.3 * amp); tool.rotation.z = id * Math.sin(t * 0.8 + k * 13) * 0.03; tool.rotation.x = -0.04 - wa * 0.12; }
      if (kp > 0.001) {   // la panique : bras au ciel qui battent l'air, tête qui cherche partout, torche ou fourche secouée, petits bonds sur place
        const fl = Math.sin(t * 15 + k * 9), r1 = 1 - kp;
        fig.position.y += kp * (wa * 0.04 + id * Math.abs(Math.sin(t * 8.5 + k * 7)) * 0.16); fig.rotation.x -= kp * wa * 0.16; fig.rotation.z += kp * Math.sin(t * 9 + k * 4) * 0.05;
        head.rotation.y = head.rotation.y * r1 + kp * Math.sin(t * 5.2 + k * 20) * 1.05; head.rotation.x = head.rotation.x * r1 - kp * 0.12;
        la.rotation.x = la.rotation.x * r1 + kp * (2.75 + fl * 0.3); la.rotation.z = la.rotation.z * r1 + kp * (0.25 + Math.sin(t * 11 + k * 5) * 0.3); le.rotation.x = le.rotation.x * r1 + kp * 0.3;
        if (u.torch) { ra.rotation.x = ra.rotation.x * r1 + kp * (2.3 + Math.sin(t * 10 + k * 3) * 0.45); ra.rotation.z = ra.rotation.z * r1 + kp * (-0.2 + Math.sin(t * 7.5 + k) * 0.4); }
        else { tool.position.y += kp * Math.abs(Math.sin(t * 9 + k * 13)) * 0.3; tool.rotation.z += kp * Math.sin(t * 12 + k * 13) * 0.2; }
      }
      const kq = kn * id; let bow = 0;
      if (kq > 0.001) {   // à genoux : les tibias au sol, le buste qui se prosterne par vagues autour des hanches, les bras tendus vers l'image
        const sv = Math.sin(t * 0.75 + k * 1.3 - p.z * 0.35 - p.x * 0.06), w = sv > 0 ? sv * sv * (3 - 2 * sv) : 0, s0 = fig.scale.x, r1 = 1 - kq; bow = kq * (0.16 + 1.02 * w);
        fig.rotation.x -= bow; fig.position.y += s0 * (0.84 * (1 - Math.cos(bow)) - 0.36 * kq); fig.position.z += s0 * 0.84 * Math.sin(bow);
        ll.rotation.x = ll.rotation.x * r1 + bow; rl.rotation.x = rl.rotation.x * r1 + bow; lk.rotation.x = lk.rotation.x * r1 - 1.5 * kq; rk.rotation.x = rk.rotation.x * r1 - 1.5 * kq;
        head.rotation.y *= r1; head.rotation.x = head.rotation.x * r1 + kq * 0.5 * (1 - w);
        la.rotation.x = la.rotation.x * r1 + kq * (2.4 + 0.62 * w); la.rotation.z = la.rotation.z * r1 + kq * 0.14; le.rotation.x = le.rotation.x * r1 + kq * 0.12;
        if (u.torch) ra.rotation.x += bow; else { ra.rotation.x = ra.rotation.x * r1 + kq * (2.4 + 0.62 * w); ra.rotation.z = ra.rotation.z * r1 - kq * 0.14; re.rotation.x = re.rotation.x * r1 + kq * 0.12; }
      }
      u.bones[14].scale.setScalar(Math.min(1, km * id * 1.6));
      u.root.updateMatrixWorld(true);
      if (!u.torch && kq > 0.001) {   // la fourche reste plantée à côté de lui, droite
        const s0 = fig.scale.x, cy = Math.cos(u.yaw), sy = Math.sin(u.yaw), ox = 0.62, oz = -0.05; VG.v.setFromMatrixPosition(tool.matrixWorld); VG.s.set(p.x + ox * cy + oz * sy, 0, p.z - ox * sy + oz * cy); VG.v.lerp(VG.s, kq);
        tool.matrixWorld.compose(VG.v, VG.q.setFromEuler(VG.e.set(-0.04, u.yaw, 0.05 * (1 - kq) + 0.07 * kq)), VG.s.set(s0, s0, s0));
      }
      if (u.torch) {   // la flamme : au bout du manche, toujours droite, elle vacille
        const f = (1 + 0.28 * Math.sin(t * 13 + k * 40) * Math.sin(t * 7.3 + k * 17)) * (1 + c * (0.5 + heat * 1.3)), sc = fig.scale.x; VG.v.set(0, -0.8, 0).applyMatrix4(rh.matrixWorld);
        tool.matrixWorld.compose(VG.v, VG.q.setFromEuler(VG.e.set(Math.sin(t * 5 + k * 9) * 0.1, 0, Math.sin(t * 6 + k * 11) * 0.14)), VG.s.set(sc * (0.85 + f * 0.15), sc * f, sc * (0.85 + f * 0.15)));
        HP[nh * 3] = VG.v.x; HP[nh * 3 + 1] = VG.v.y + 0.24 * sc; HP[nh * 3 + 2] = VG.v.z; nh++;
      }
      const sl = VG.sl[i];
      for (let r = sl.r0; r < sl.r1; r += 3) { const m = u.bones[BR[r]].matrixWorld.elements, a = m[0], b = m[1], cc = m[2], d = m[4], ee = m[5], ff = m[6], g = m[8], h = m[9], ii = m[10], tx = m[12], ty = m[13], tz = m[14];
        for (let o = BR[r + 1] * 3, end = o + BR[r + 2] * 3; o < end; o += 3) { const x = BP[o], y = BP[o + 1], z = BP[o + 2], nx = BN[o], ny = BN[o + 1], nz = BN[o + 2];
          OP[o] = a * x + d * y + g * z + tx; OP[o + 1] = b * x + ee * y + h * z + ty; OP[o + 2] = cc * x + ff * y + ii * z + tz; ON[o] = a * nx + d * ny + g * nz; ON[o + 1] = b * nx + ee * ny + h * nz; ON[o + 2] = cc * nx + ff * ny + ii * nz; } }
      for (let r = sl.f0; r < sl.f1; r += 3) { const m = tool.matrixWorld.elements;
        for (let o = FR[r + 1] * 3, end = o + FR[r + 2] * 3; o < end; o += 3) { const x = FP[o], y = FP[o + 1], z = FP[o + 2]; OF[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; OF[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; OF[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } }
    }
    VG.mesh.geometry.attributes.position.needsUpdate = VG.mesh.geometry.attributes.normal.needsUpdate = VG.fire.geometry.attributes.position.needsUpdate = VG.halo.geometry.attributes.position.needsUpdate = true; VG.halo.geometry.setDrawRange(0, nh);
    // les prénoms : face à l'œil. Toutes les 4 images on les repose : d'abord ceux des joueurs (ils gardent la priorité), puis les villageois dans l'ordre d'inscription ;
    // celui qui en recouvrirait un autre devient « … »
    const TP = VG.tags.geometry.attributes.position.array, TU = VG.tags.geometry.attributes.uv.array, right = VG.a.setFromMatrixColumn(cam.matrixWorld, 0), upv = VG.b.setFromMatrixColumn(cam.matrixWorld, 1), again = VG.tick++ % 4 === 0;
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, placed = [];
    if (again) for (const pu of puppets.values()) { if (!pu.label.visible) continue; pu.label.getWorldPosition(VG.v); const wx = VG.v.x, wy = VG.v.y, wz = VG.v.z; VG.v.project(cam); if (VG.v.z > 1) continue; const cx = (VG.v.x + 1) / 2 * W, cyy = (1 - VG.v.y) / 2 * H; VG.v.set(wx, wy, wz).add(right).project(cam); const px = Math.abs((VG.v.x + 1) / 2 * W - cx); placed.push([cx, cyy, px * 1.3, px * 0.62]); }
    for (let i = 0; i < VG.n; i++) {
      const u = VG.men[i], cx0 = u.root.position.x, cy0 = 3.9 - 0.75 * kn, cz0 = u.root.position.z;
      if (again) {
        VG.v.set(cx0, cy0, cz0).project(cam); const z = VG.v.z, cx = (VG.v.x + 1) / 2 * W, cyy = (1 - VG.v.y) / 2 * H; VG.v.set(cx0, cy0, cz0).addScaledVector(right, 1.5).project(cam);
        const half = Math.abs((VG.v.x + 1) / 2 * W - cx), hw = half * VG.lw[i] + 3, hh = half * 0.17 + 1, hit = placed.some(r => Math.abs(r[0] - cx) < r[2] + hw && Math.abs(r[1] - cyy) < r[3] + hh), st = z > 1 ? 0 : hit ? 2 : 1;
        if (!hit && z <= 1) placed.push([cx, cyy, hw, hh]);
        if (st !== VG.st[i]) { VG.st[i] = st; const j = st === 2 ? 31 : i, u0 = (j % 4) / 4, v1 = 1 - Math.floor(j / 4) / 8, o = i * 8; TU[o] = u0; TU[o + 1] = v1 - 0.125; TU[o + 2] = u0 + 0.25; TU[o + 3] = v1 - 0.125; TU[o + 4] = u0 + 0.25; TU[o + 5] = v1; TU[o + 6] = u0; TU[o + 7] = v1; VG.tags.geometry.attributes.uv.needsUpdate = true; }
      }
      const hw = VG.st[i] ? 1.5 : 0, hh = VG.st[i] ? 0.375 : 0, o = i * 12, y = VG.st[i] === 2 ? cy0 - 0.2 : cy0;
      for (let c = 0; c < 4; c++) { const sx = (c === 0 || c === 3) ? -hw : hw, sy = c < 2 ? -hh : hh; TP[o + c * 3] = cx0 + right.x * sx + upv.x * sy; TP[o + c * 3 + 1] = y + right.y * sx + upv.y * sy; TP[o + c * 3 + 2] = cz0 + right.z * sx + upv.z * sy; }
    }
    for (let j = 0; j < NQ; j++) {   // les cris : ils jaillissent au-dessus de celui qui crie, montent un peu, puis s'effacent
      const k = VG.cries[j], o = (VG.cap + j) * 12, e = k ? (performance.now() / 1000 - k.t0) / 1.7 : -1, on = k && e > 0 && e < 1 && k.i < VG.n, pop = on ? Math.min(1, e * 7) * (e > 0.85 ? (1 - e) / 0.15 : 1) : 0;
      const u = on ? VG.men[k.i] : null, big = RAPT.on ? 1.4 : 1, hw = 2.0 * pop * big, hh = 0.5 * pop * big, cx0 = u ? u.root.position.x : 0, cz0 = u ? u.root.position.z : 0, y = 4.9 + (on ? e * 0.7 : 0);
      for (let c = 0; c < 4; c++) { const sx = (c === 0 || c === 3) ? -hw : hw, sy = c < 2 ? -hh : hh; TP[o + c * 3] = cx0 + right.x * sx + upv.x * sy; TP[o + c * 3 + 1] = y + right.y * sx + upv.y * sy; TP[o + c * 3 + 2] = cz0 + right.z * sx + upv.z * sy; }
    }
    VG.tags.geometry.attributes.position.needsUpdate = true;
  }

  function makePuppet(p) {
    const hc = new THREE.MeshLambertMaterial({ color: houses[p.h].c });   // ne sert plus qu'aux pièces de tenue aux couleurs de la maison (l'écu du chevalier)
    const root = new THREE.Group();
    const ped = new THREE.Object3D(); root.add(ped);
    const fig = new THREE.Group(); fig.scale.setScalar(1.5); fig.rotation.order = 'YXZ'; root.add(fig);   // lacet d'abord : une révérence se fait vers l'avant du pantin
    const leg = s => { const hip = new THREE.Group(); hip.position.set(s * 0.12, 0.68, 0); fig.add(hip);
      const kn = new THREE.Group(); kn.position.y = -0.3; kn.rotation.x = 0.12; hip.add(kn); hip.userData.kn = kn; return hip; };
    const ll = leg(-1), rl = leg(1);
    const arm = s => { const sh = new THREE.Group(); sh.position.set(s * 0.3, 1.22, 0); fig.add(sh);
      const el = new THREE.Group(); el.position.y = -0.27; el.rotation.x = -0.32; sh.add(el);
      const hand = new THREE.Group(); hand.position.y = -0.28; el.add(hand); sh.userData = { el, hand }; return sh; };
    const la = arm(-1), ra = arm(1);
    const head = new THREE.Group(); head.position.y = 1.78; head.scale.setScalar(HEADK); fig.add(head);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const face = new THREE.Mesh(G.face, faceMat); face.position.z = 0.386; head.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.visible = false; root.add(ring);
    const label = makeLabel(p.p); label.userData.soft = true; label.scale.set(2.2, 0.825, 1); label.position.y = 2.86; fig.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 1.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.3; hit.userData.id = p.id; fig.add(hit);
    scene.add(root);
    const u = { pid: p.id, root, ped, fig, la, ra, ll, rl, head, hc, hcol: new THREE.Color(houses[p.h].c), faceMat, roles: [null, null, null, null], ring, label, hit, h: p.h, hNow: 0.4, hTo: 0.4, x: 0, z: 0, pil: -1, phase: Math.random() * 6, style: puppets.size % 4, img: null, txt: '', rank: 99 };
    seat(u);
    return u;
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
    return weldOutfit(u, o);
  }
  // Une tenue compte des dizaines de petites pièces (une cinquantaine pour le monarque) : on les soude par os et par matière,
  // une passe de dessin par paire au lieu d'une par pièce.
  function weldOutfit(u, list) {
    const bones = new Set([u.fig, u.head, u.la, u.ra, u.ll, u.rl, u.la.userData.el, u.ra.userData.el, u.la.userData.hand, u.ra.userData.hand, u.ll.userData.kn, u.rl.userData.kn]);
    const by = new Map(), out = [], gone = new Set();
    for (const top of list) top.traverse(m => {
      if (!m.isMesh) return;
      const rel = new THREE.Matrix4(); let b = m;
      while (b && !bones.has(b)) { b.updateMatrix(); rel.premultiply(b.matrix); b = b.parent; }
      if (!b) return;
      let per = by.get(b); if (!per) by.set(b, per = new Map());
      let parts = per.get(m.material); if (!parts) per.set(m.material, parts = []);
      parts.push([m.geometry, rel]); gone.add(top);
    });
    for (const top of list) { if (gone.has(top)) { if (top.parent) top.parent.remove(top); } else out.push(top); }
    for (const [bone, per] of by) for (const [mat, parts] of per) { const m = new THREE.Mesh(weldGeo(parts), mat); bone.add(m); out.push(m); }
    return out;
  }

  function update(players, selfies, meId, hb, opt) {
    wake(60); lootList = players; const hideTot = !!(opt && opt.hideTot);   // scores des corporations cachés jusqu'à la cérémonie : bannières à « ? », pas de graal
    if (opt && opt.egg && !beltLit.every(Boolean)) beltLit.fill(true);
    if (opt && opt.eggs) for (const k of opt.eggs) if (k in found) found[k] = true;   // secrets du ciel déjà trouvés : ils restent allumés   // secret déjà trouvé : la ceinture reste allumée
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
        if ((u.pil >= 0) !== (j >= 0)) { if (j >= 0) vgCheer(false); u.pil = j; tintLots(u); }   // au pilori, pas de lueur disco
        u.pil = j;
        if (j >= 0) { u.x = PILX - j * 0.6; u.z = PILZ - j * 3.4; u.hTo = 0.7; const sk = stocks[j], tm = (p.pil && +p.pil.tom) || 0; if (sk.pid === p.id && tm > sk.tm) sk.q = Math.min(8, sk.q + tm - sk.tm); sk.pid = p.id; sk.tm = tm; sk.u = u; }
        else {
          const row = Math.floor(k / 2), col = k % 2, last = (k === free.length - 1 && col === 0);
          u.x = HX[h] + (last ? 0 : (col - 0.5) * 2.1); u.z = 0.5 + row * 2.3;
          u.hTo = 0.4 + 4.4 * (p.s / max);
        }
        u.rank = p._rank;
        const role = p.s > 0 ? p._rank - 1 : 9;
        for (let r = 0; r < 4; r++) { if (r === role && !u.roles[r]) u.roles[r] = dress(u, r); if (u.roles[r]) for (const o of u.roles[r]) o.visible = r === role; }
        u.ring.visible = p.id === meId;
        const mine = p.id === meId, gone = !!p.gone, txt = p.p + '|' + p.s + '|' + (j >= 0 ? 1 : 0) + (mine ? '|moi' : '') + (gone ? '|rapt' : ''); u.mine = mine; u.gone = gone;
        u.h = p.h;
        if (!!p.bdg !== !!u.bdg) { u.bdg = !!p.bdg; u.txt = ''; }   // l'insigne de sa corporation : une étoile devant le prénom
        if (txt !== u.txt) { u.txt = txt; if (gone) drawLabel(u.label, p.p + ' ?', 'INTROUVABLE', '#ef6b6b', mine); else if (j >= 0) drawLabel(u.label, p.p, 'AU PILORI', '#ef6b6b', mine); else drawLabel(u.label, (p.bdg ? '✦ ' : '') + p.p, String(p.s), null, mine); u.label.scale.set(mine ? 3 : 2.2, mine ? 1.125 : 0.825, 1); u.label.position.y = (mine ? 3.15 : 2.86) + (HEADK - 1) * 0.8; u.label.renderOrder = mine ? 5 : 0;
          if (gone) { u.root.add(u.label); u.label.scale.multiplyScalar(2.2); u.label.renderOrder = 5; } else if (u.label.parent !== u.fig) u.fig.add(u.label); }   // le prénom du disparu reste sur le socle vide
        const img = selfies[p.id];
        if (img && img !== u.img) {
          u.img = img;
          loader.load(img, t => { t.colorSpace = THREE.SRGBColorSpace; u.faceMat.map = t; u.faceMat.needsUpdate = true; wake(10); });
        }
      });
      const bonus = (hb && +hb[h]) || 0, tot = (list.length ? Math.round(list.reduce((a, p) => a + p.s, 0) / list.length) : 0) + bonus;
      const text = houses[h].n + '|' + tot + '|' + list.length;
      banners[h].tot = list.length ? tot : null; banners[h].key = text + (hideTot ? '|?' : ''); banners[h].sub = hideTot ? (list.length ? '?' : '') : list.length || bonus ? String(tot) : '';
    });
    for (const [id, u] of puppets) if (!seen.has(id)) { scene.remove(u.root); unseat(u); puppets.delete(id); }
    let lead = -1, best = -1e9, tie = false; banners.forEach((b, h) => { if (b.tot == null || hideTot) return; if (b.tot > best) { best = b.tot; lead = h; tie = false; } else if (b.tot === best) tie = true; }); if (tie) lead = -1;
    banners.forEach((b, h) => { const text = b.key + '|' + (h === lead); if (b.text !== text) { b.text = text; drawLabel(b.label, houses[h].n, b.sub, h === lead ? '#ffd56a' : '#fff'); } });
    if (!RACE.on && lead !== gr.h) { if (gr.k < 0.05 && lead >= 0) gr.x = HX[lead]; gr.h = lead; wake(240); }
    // la foule du village recule d'un rang si une corporation déborde vers elle (plus de six membres)
    let zm = 0; for (const u of puppets.values()) if (u.pil < 0) zm = Math.max(zm, u.z); const zo = Math.min(1.6, Math.max(0, zm - 5.3));
    if (zo !== VG.zoff) { for (let i = 0; i < VG.n; i++) VG.men[i].z += zo - VG.zoff; VG.zoff = zo; }
  }

  // caméra : glisser pour tourner, pincer pour zoomer
  const ptrs = new Map(); let moved = 0, pinch = 0, freeTouch = false;
  const applyTA = () => { canvas.style.touchAction = (orbit.sky || freeTouch) ? 'none' : ''; };   // ciel ou exploration en grand : tous les gestes vont à la scène
  // Au doigt, hors du mode ciel, la page défile verticalement sur l'image : tant que le geste ne s'est pas déclaré horizontal (9 px, plus large que haut), la caméra ne bouge pas,
  // et elle ne s'incline jamais au doigt. Sinon le début d'un défilement faisait tourner la cour une demi-seconde avant que la page ne parte.
  canvas.addEventListener('pointerdown', e => {
    const free = e.pointerType === 'mouse' || orbit.sky || freeTouch || ptrs.size > 0; wake(); ptrs.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY, free ? 'go' : '']); moved = 0;
    if (free) { orbit.auto = false; orbit.thTo = null; if (ptrs.size > 1) for (const q of ptrs.values()) q[4] = 'go'; }
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) {   // souris qui survole la ceinture d'Orion : l'étoile visée gagne en éclat
      if (e.pointerType === 'mouse' && !ptrs.size) { const n = beltNear(e.clientX, e.clientY, 30), hv = n.length ? n[0][1] : -1; if (hv !== hover) { hover = hv; canvas.style.cursor = hv >= 0 ? 'pointer' : ''; wake(60); } }
      return;
    }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if (ptrs.size === 1 && p[4] !== 'go') {   // geste au doigt pas encore déclaré, ou déclaré vertical : la page s'en charge
      moved += Math.abs(dx) + Math.abs(dy); const tx = Math.abs(e.clientX - p[2]), ty = Math.abs(e.clientY - p[3]);
      if (!p[4] && Math.hypot(tx, ty) >= 9) { p[4] = tx > ty * 1.3 ? 'turn' : 'scroll'; if (p[4] === 'turn') { orbit.auto = false; orbit.thTo = null; } }
      if (p[4] === 'turn' && !orbit.sky) orbit.theta -= dx * 0.006;
      return;
    }
    if (ptrs.size === 1) {
      if (orbit.sky) { const s = cam.fov * 0.0174533 / (canvas.clientHeight || 400); sk.azT -= dx * s / Math.max(0.3, Math.cos(sk.elT)); sk.elT = Math.min(1.52, Math.max(-0.04, sk.elT + dy * s)); }   // le ciel suit le doigt
      else { orbit.theta -= dx * 0.006; orbit.phi = Math.min(1.5, Math.max(0.55, orbit.phi - dy * 0.004)); }
      moved += Math.abs(dx) + Math.abs(dy);
    }
    else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) { if (orbit.sky) zoomSky(pinch / d); else orbit.r = Math.min(46, Math.max(9, orbit.r * pinch / d)); } pinch = d; moved += 10;
    }
  });
  const up = e => {
    if (ptrs.size === 1 && moved < 8) pick(e);
    ptrs.delete(e.pointerId); pinch = 0; wake();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; canvas.style.cursor = ''; wake(30); } });
  canvas.addEventListener('wheel', e => { wake(); e.preventDefault(); if (orbit.sky) zoomSky(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004)); else orbit.r = Math.min(46, Math.max(9, orbit.r * (1 + e.deltaY * 0.001))); orbit.auto = false; }, { passive: false });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  // Les étoiles de la ceinture proches d'un point de l'écran, de la plus proche à la plus lointaine : [distance en pixels, numéro].
  const XAX = new THREE.Vector3(1, 0, 0), TILT = 0.75, starW = i => v3.fromArray(sPos, i * 3).applyAxisAngle(XAX, starP.rotation.x).add(sky.position), beltW = i => starW(belt[i]);
  function beltNear(cx, cy, tol) {
    const r = canvas.getBoundingClientRect(), mx = ((cx - r.left) / r.width) * 2 - 1, my = -((cy - r.top) / r.height) * 2 + 1, out = [];
    belt.forEach((st, i) => { beltW(i).project(cam); if (v3.z > 1) return; const d = Math.hypot((v3.x - mx) * r.width / 2, (v3.y - my) * r.height / 2); if (d < tol) out.push([d, i]); });
    return out.sort((a, b) => a[0] - b[0]);
  }
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hits = ray.intersectObjects([...puppets.values()].map(u => u.hit));
    if (hits.length) { const id = hits[0].object.userData.id, u = puppets.get(id); let n = 0; for (const it of loot.values()) if (it.u === u && it.g.visible) { it.t = 1.6; n++; }
      if (n) { wake(120); setTimeout(() => { if (onPick) onPick(id); }, 1500); } else if (onPick) onPick(id); return; }   // ses objets s'animent d'abord, sa fiche s'ouvre ensuite
    if (MIR.on && MIR.pic && MIR.pic.visible && MIR.k > 0.9) {   // toucher l'image du miracle (là où le château ne la cache pas) l'ouvre en grand
      const h = ray.intersectObject(MIR.pic)[0], w = h && ray.intersectObject(chateau, true)[0];
      if (h && !(w && w.distance < h.distance)) { if (MIR.tap) MIR.tap(); return; }
    }
    if (!orbit.sky && !disco.on) {   // toc, toc, toc à une fenêtre éclairée
      const w = ray.intersectObject(chateau, true)[0];
      if (w && w.object.material === litM) {
        const now = performance.now(); gh.knock = now - gh.at < 5000 ? gh.knock + 1 : 1; gh.at = now; gh.flash = 0.28; wake(60);
        if (gh.knock >= 3 && gh.t <= 0) { gh.knock = 0; gh.t = 6.5; gh.from.copy(w.point); ghost.visible = true; wake(420); if (onEgg) onEgg('fantome'); }
        return;
      }
    }
    // un toucher sur la ceinture d'Orion : l'étoile s'allume et le reste. Sous un doigt les trois sont serrées :
    // si la plus proche brille déjà, c'est sa voisine encore éteinte qui s'allume.
    const near = beltNear(e.clientX, e.clientY, Math.max(34, r.height * 0.075));
    if (!near.length) {   // ailleurs dans le ciel : la Polaire, la nébuleuse (seulement de près), ou un vœu pendant qu'une étoile filante passe
      if (!orbit.sky || orbit.skyK < 0.9) return;
      const tol = Math.max(30, r.height * 0.065), dist = i => { starW(i).project(cam); return v3.z > 1 ? 1e9 : Math.hypot((v3.x - v2.x) * r.width / 2, (v3.y - v2.y) * r.height / 2); };
      const mdist = () => { v3.copy(met.h).add(sky.position).project(cam); return v3.z > 1 ? 1e9 : Math.hypot((v3.x - v2.x) * r.width / 2, (v3.y - v2.y) * r.height / 2); };
      const k = dist(POL) < tol ? 'polaire' : (sk.fov < 24 && dist(NEB) < tol * 1.3) ? 'nebuleuse' : (met.until > performance.now() && mdist() < Math.max(70, r.height * 0.16)) ? 'voeu' : '';
      if (k) { if (k in found) found[k] = true; if (k === 'voeu') { met.until = 0; met.t = 0; mLine.visible = false; met.pop = 0.7; } oFlash = Math.max(oFlash, 0.5); wake(120); if (onEgg) onEgg(k); }
      return;
    }
    const i = (near.find(x => !beltLit[x[1]]) || near[0])[1];
    wake(120);
    if (!beltLit[i]) { beltLit[i] = true; oFlash = 0.7; }
    if (beltLit.every(Boolean)) { oFlash = 2.2; if (onEgg) onEgg('orion'); }
  }

  let need = 0;   // images encore à dessiner en mode économe (déclaré avant le premier calcul de taille)
  let szW = 0, szH = 0, szR = 0, drawn = false, fovB = 50;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const same = w === szW && h === szH && renderer.getPixelRatio() === szR; szW = w; szH = h; szR = renderer.getPixelRatio(); if (same) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const asp = w / h; fovB = asp < 0.8 ? 50 + 12 * Math.min(1, (0.8 - asp) / 0.35) : 50;
    orbit.rMin = w < h ? 1.12 * Math.min(1.5, Math.max(1, 0.87 / asp * 0.4663 / Math.tan(fovB * 0.0087266))) : 0.9; cam.updateProjectionMatrix(); need = Math.max(need, 5);
    sk.f0 = Math.max(30, Math.min(46, h * 0.0805)); if (!orbit.sky) sk.fov = sk.fovT = sk.f0;
    if (drawn) renderer.render(scene, cam);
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
    if (!ptrs.size && !disco.on && !RACE.on && ts - last < 30) return; // 30 images/s au repos, 60 pendant qu'on fait tourner la cour ou qu'on danse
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
    if (orbit.arr > 0.001) orbit.arr += (0 - orbit.arr) * Math.min(1, dt * 1.7);
    const mk = MIR.k * MIR.k * (3 - 2 * MIR.k), rk = RACE.k * RACE.k * (3 - 2 * RACE.k), wz = RACE.wk * RACE.wk * (3 - 2 * RACE.wk), oty = orbit.ty + Math.max(1.8 * mk, (3.1 - 0.5 * wz) * rk);   // pendant le miracle ou la course, l'œil recule et se lève : l'image géante, ou les colonnes, tiennent dans le cadre
    const r = orbit.r * (orbit.rMin || 1) * (1 + 0.13 * (orbit.arr || 0)) * (1 + Math.max(0.24 * mk, (0.2 - 0.08 * wz) * rk)), phi = orbit.phi, th = orbit.theta * (1 - 0.8 * orbit.dK), ks = orbit.skyK * orbit.skyK * (3 - 2 * orbit.skyK);
    cam.position.set(orbit.tx + r * Math.sin(phi) * Math.sin(th), Math.max(0.6, oty + r * Math.cos(phi)), r * Math.sin(phi) * Math.cos(th));
    { const sk2 = SP.k * SP.k * (3 - 2 * SP.k); if (sk2 > 0.001) { const tx = SP.cx, tz = SP.cz, ty2 = SP.top + 1.6, P0 = cam.position; P0.x += (tx * 0.9 + Math.sin(orbit.theta) * 3 - P0.x) * sk2 * 0.62; P0.y += (ty2 + 5.2 - P0.y) * sk2 * 0.62; P0.z += (tz + 15 - P0.z) * sk2 * 0.62; SP.look = [orbit.tx + (tx - orbit.tx) * sk2, oty + (ty2 - oty) * sk2, -2 + (tz + 2) * sk2]; } else SP.look = null; }
    if (RACE.shake > 0.01) { cam.position.x += Math.sin(t * 71) * 0.16 * RACE.shake; cam.position.y += Math.cos(t * 83) * 0.12 * RACE.shake; }
    if (SP.look) cam.lookAt(SP.look[0], SP.look[1], SP.look[2]); else cam.lookAt(orbit.tx, oty, -2);
    if (ks > 0.001) {   // le regard quitte la cour pour le ciel : on fond la position, l'orientation et le champ
      const e = Math.min(1, dt * (ptrs.size ? 22 : 9)); sk.az += (sk.azT - sk.az) * e; sk.el += (sk.elT - sk.el) * e; sk.fov += (sk.fovT - sk.fov) * Math.min(1, dt * 9);
      pO.copy(cam.position); qO.copy(cam.quaternion); cam.position.copy(SKYP); const ce = Math.cos(sk.el);
      cam.lookAt(SKYP.x + Math.sin(sk.az) * ce, SKYP.y + Math.sin(sk.el), SKYP.z - Math.cos(sk.az) * ce);
      cam.quaternion.slerpQuaternions(qO, cam.quaternion.clone(), ks); cam.position.lerpVectors(pO, SKYP, ks);
    }
    const fv = fovB + (sk.fov - fovB) * ks; if (Math.abs(fv - cam.fov) > 0.005) { cam.fov = fv; cam.updateProjectionMatrix(); }
    sky.position.copy(cam.position); starP.rotation.x = -TILT * (1 - ks);   // le ciel est à l'infini : il suit l'œil
    // disco : fondu d'entrée et de sortie, tout est calé sur le tempo
    disco.k += ((disco.on ? 1 : 0) - disco.k) * Math.min(1, dt * 3);
    const K = disco.k, dOn = K > 0.01, b = disco.beat ? disco.beat() : t * 2, pulse = Math.pow(1 - (b % 1), 2.2);
    if (dOn !== disco.g.visible) { disco.g.visible = dOn; banners.forEach(x => { x.neon.visible = dOn; }); if (!dOn) { litM.color.copy(litBase); glowU.value = 0; for (const u of puppets.values()) u.hc.emissive.setRGB(0, 0, 0); } }
    if (K > 0.5) glowU.value = 0.08 + 0.3 * pulse;   // la même lueur que u.hc.emissive plus bas, pour les pièces dessinées par lots
    const N = ks * (1 - K), wkE = RACE.wk * RACE.wk * (3 - 2 * RACE.wk), dim = rk * (1 - 0.55 * wkE);   // la course se joue dans la pénombre, la victoire rallume tout en or
    hemi.intensity = (1.25 - 0.75 * K) * (1 - 0.5 * N) * (1 - 0.5 * dim); sun.intensity = (2.3 - 2.05 * K) * (1 - 0.72 * N) * (1 - 0.62 * dim); glow.intensity = 60 - 45 * K + wkE * (120 + 40 * Math.sin(t * 5.5));
    scene.fog.color.copy(fogBase).lerp(fogDisco, K).lerp(fogNight, Math.max(N * 0.9, dim * 0.6)); gravel.material.color.copy(gravelBase).multiplyScalar(1 - 0.45 * K); ground.material.color.copy(groundBase).multiplyScalar(1 - 0.5 * K);
    if (dOn) {
      ball.rotation.y = t * 0.9; dots.rotation.y = t * 0.35; dots.material.opacity = (0.45 + 0.4 * pulse) * K;
      beams.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.75; m.rotation.x = Math.cos(t * 0.7 + i * 2.1) * 0.6 + 0.25; m.material.opacity = (0.07 + 0.1 * pulse) * K; });
      dLights.forEach((l, i) => { const a = t * 0.8 + i * 2.094; l.position.set(Math.cos(a) * 9, 6.5, 1 + Math.sin(a) * 7); l.intensity = (55 + 120 * pulse) * K; l.color.setHSL(((b / 8) + i / 3) % 1, 1, 0.55); });
      ringN.material.color.setHSL((b / 4) % 1, 1, 0.5 + 0.2 * pulse); litM.color.setHSL((Math.floor(b) * 0.17) % 1, 0.95, 0.6);
    }
    RAPT.k = Math.max(0, Math.min(1, RAPT.k + (RAPT.on ? dt : -dt) / 1.1)); const pk = RAPT.k;
    for (const u of puppets.values()) {
      const fs = u.gone ? 0.0001 : 1.5; if (u.fig.scale.x !== fs) { const s = u.fig.scale.x + (fs - u.fig.scale.x) * Math.min(1, dt * 7); u.fig.scale.setScalar(Math.abs(s - fs) < 0.004 ? fs : s); }   // pouf : le disparu n'est plus sur son socle
      if (u.gone) u.label.position.y = u.hNow + 2.5 + Math.sin(t * 2.2) * 0.12;
      u.hNow += (u.hTo - u.hNow) * Math.min(1, dt * 2.5);
      u.root.position.x += (u.x - u.root.position.x) * Math.min(1, dt * 3);
      u.root.position.z += (u.z - u.root.position.z) * Math.min(1, dt * 3);
      u.ped.scale.y = u.hNow; u.ped.position.y = u.hNow / 2;
      const a = t * (u.rank <= 3 ? 5.5 : 2.4) + u.phase, top = u.rank <= 3, face = Math.atan2(cam.position.x - u.root.position.x, cam.position.z - u.root.position.z);
      const spotMe = SP.k > 0.02 && SP.set && SP.set.has(u.pid) && u.pil < 0 && !u.gone;
      if (u.bowed && !(RACE.wk > 0.02 && RACE.win) && !spotMe) { u.bowed = false; u.fig.rotation.x = 0; u.fig.position.x = u.fig.position.z = 0; u.head.rotation.x = 0; u.la.userData.el.rotation.x = u.ra.userData.el.rotation.x = -0.32; }
      if (spotMe) spotPose(u, t, face);
      else if (u.pil < 0 && RACE.wk > 0.02 && RACE.win && !u.gone) {
        // la course est finie. Les vainqueurs sautent bras au ciel ; tous les autres se tournent vers eux et font la révérence, par vagues qui partent des vainqueurs
        const w = RACE.wk * RACE.wk * (3 - 2 * RACE.wk), ph = u.phase, lel = u.la.userData.el, rel = u.ra.userData.el; u.bowed = true; u.hc.emissive.setRGB(0, 0, 0);
        if (RACE.win.includes(u.h)) {
          const a2 = t * 6.4 + ph, hop = Math.abs(Math.sin(a2));
          u.fig.position.y = u.hNow + hop * 0.6 * w; u.fig.position.x = u.fig.position.z = 0; u.fig.rotation.y = face + Math.sin(t * 2.3 + ph) * 0.4 * w; u.fig.rotation.z = Math.sin(a2 * 0.5) * 0.09 * w; u.fig.rotation.x = 0;
          u.la.rotation.z = -0.25 - 2.3 * w + Math.sin(a2) * 0.35; u.ra.rotation.z = 0.25 + 2.3 * w - Math.sin(a2 + 1) * 0.35; u.la.rotation.x = u.ra.rotation.x = 0; lel.rotation.x = rel.rotation.x = -0.32;
          u.ll.rotation.x = Math.sin(a2) * 0.55; u.rl.rotation.x = -Math.sin(a2) * 0.55; u.head.rotation.x = -0.18 * w; u.head.rotation.z = Math.sin(a2 * 0.7) * 0.14;
        } else {
          const dxw = RACE.wx - u.root.position.x, yaw = Math.abs(dxw) < 0.8 ? face : Math.atan2(dxw, 2.2 - u.root.position.z) * 0.82 + face * 0.18, sv = 0.5 + 0.5 * Math.sin(t * 1.7 - Math.abs(dxw) * 0.3 - u.root.position.z * 0.25), wv = sv * sv * (3 - 2 * sv);
          const b = w * (0.34 + 0.86 * wv) * (u.mount ? 0.28 : 1), LH = 1.02, sb = Math.sin(b), cy = Math.cos(yaw), sy = Math.sin(yaw);
          u.fig.rotation.y = yaw; u.fig.rotation.z = 0; u.fig.rotation.x = b; u.fig.position.y = u.hNow + LH * (1 - Math.cos(b)); u.fig.position.x = -sy * LH * sb; u.fig.position.z = -cy * LH * sb;
          u.ll.rotation.x = u.rl.rotation.x = u.mount ? 0 : -b; u.head.rotation.x = 0.25 * b; u.head.rotation.z = 0;
          u.la.rotation.z = -0.18; u.la.rotation.x = -0.75 * w; lel.rotation.x = -0.32 - 1.55 * w; u.ra.rotation.z = 0.35 + 0.95 * w * wv; u.ra.rotation.x = 0.55 * w; rel.rotation.x = -0.32;
        }
      } else if (u.pil >= 0) {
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
      } else if (pk > 0.4 && !u.gone) {
        // le rapt : chacun s'affole à sa façon sur son socle. 0 court sur place les bras au ciel, 1 se prend la tête à deux mains, 2 scrute l'horizon la main en visière, 3 tourne en rond
        const st = u.style, ph = u.phase, lel = u.la.userData.el, rel = u.ra.userData.el; u.jailed = true; u.hc.emissive.setRGB(0, 0, 0);
        u.fig.rotation.z = Math.sin(t * 23 + ph) * 0.025; u.head.rotation.z = 0; u.head.rotation.x = 0; lel.rotation.x = rel.rotation.x = -0.32;
        if (st === 0) {
          u.fig.position.y = u.hNow + Math.abs(Math.sin(t * 11 + ph)) * 0.14; u.fig.rotation.y = face + Math.sin(t * 1.9 + ph) * 0.9;
          u.la.rotation.z = -2.55 + Math.sin(t * 15 + ph) * 0.32; u.ra.rotation.z = 2.55 - Math.sin(t * 15 + ph + 1.4) * 0.32; u.la.rotation.x = u.ra.rotation.x = Math.sin(t * 8 + ph) * 0.2;
          u.ll.rotation.x = Math.sin(t * 11 + ph) * 0.75; u.rl.rotation.x = -Math.sin(t * 11 + ph) * 0.75; u.head.rotation.y = Math.sin(t * 4.3 + ph) * 0.5;
        } else if (st === 1) {
          u.fig.position.y = u.hNow + Math.abs(Math.sin(t * 3.1 + ph)) * 0.05; u.fig.rotation.y = face + Math.sin(t * 1.3 + ph) * 0.45;
          u.la.rotation.z = -0.55; u.ra.rotation.z = 0.55; u.la.rotation.x = u.ra.rotation.x = -1.35; lel.rotation.x = rel.rotation.x = -2.1 + Math.sin(t * 19 + ph) * 0.06;
          u.ll.rotation.x = Math.sin(t * 13 + ph) * 0.1; u.rl.rotation.x = -Math.sin(t * 13 + ph) * 0.1; u.head.rotation.y = Math.sin(t * 7.5 + ph) * 0.5;
        } else if (st === 2) {
          u.fig.position.y = u.hNow + Math.max(0, Math.sin(t * 2.6 + ph)) * 0.16; u.fig.rotation.y = face + Math.sin(t * 1.05 + ph) * 1.45;
          u.ra.rotation.z = 0.5; u.ra.rotation.x = -2.0; rel.rotation.x = -1.75; u.la.rotation.z = -1.35 + Math.sin(t * 2.1 + ph) * 0.25; u.la.rotation.x = -0.5;
          u.ll.rotation.x = u.rl.rotation.x = 0; u.head.rotation.x = 0.12; u.head.rotation.y = Math.sin(t * 2.1 + ph) * 0.3;
        } else {
          u.fig.position.y = u.hNow + Math.abs(Math.sin(t * 10 + ph)) * 0.1; u.fig.rotation.y = face + t * 4.2 + ph;
          u.la.rotation.z = -1.7 + Math.sin(t * 9 + ph) * 0.4; u.ra.rotation.z = 1.7 + Math.sin(t * 9 + ph) * 0.4; u.la.rotation.x = u.ra.rotation.x = 0;
          u.ll.rotation.x = Math.sin(t * 10 + ph) * 0.6; u.rl.rotation.x = -Math.sin(t * 10 + ph) * 0.6; u.head.rotation.y = Math.sin(t * 3 + ph) * 0.3;
        }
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
      if (u.mount && u.pil < 0) { u.fig.position.y += RIDE; u.ll.rotation.z = -0.5; u.rl.rotation.z = 0.5; u.ll.rotation.x = u.rl.rotation.x = -0.3; } else if (u.ll.rotation.z) { u.ll.rotation.z = u.rl.rotation.z = 0; }
      u.ring.position.y = 0.05; u.ring.rotation.z = t;
    }
    lootFrame(t, dt);
    capeFrame();
    declutter();
    villageFrame(t);
    mirFrame(t, dt);
    raceFrame(t, dt);
    spotFrame(t, dt);
    // carcans : ils suivent leur condamné ; une tomate part de la foule, s'écrase, la tête part en arrière
    for (const sk of stocks) {
      const u = sk.u; if (!sk.g.visible || !u) continue;
      sk.g.position.set(u.root.position.x, u.hNow, u.root.position.z); sk.g.rotation.y = u.fig.rotation.y;
      const c0 = Math.floor(sk.cl); sk.cl += dt * (sk.q > 0 ? 1.8 : 0.16); if (Math.floor(sk.cl) > c0 && sk.q > 0) sk.q--;   // une tomate de temps en temps ; en rafale quand quelqu'un en lance
      const c = sk.cl % 1, side = Math.floor(sk.cl) % 2 ? 1 : -1;
      if (c < 0.5) { const q = c / 0.5; sk.tom.visible = true; sk.tom.position.set(side * 3.4 * (1 - q) + 0.12 * q, 0.7 + (2.68 - 0.7) * q + Math.sin(Math.PI * q) * 1.7, 6.5 * (1 - q) + 0.6 * q); sk.splat.material.opacity = 0; }
      else { sk.tom.visible = false; const f = Math.max(0, 1 - (c - 0.5) / 0.3); sk.splat.material.opacity = 0.85 * f; u.head.rotation.x = -0.4 * f; }
      if (c < 0.5) u.head.rotation.x = 0;
    }
    syncLots();
    gr.k += ((gr.h >= 0 ? 1 : 0) - gr.k) * Math.min(1, dt * 2.5); if (gr.h >= 0) gr.x += (HX[gr.h] - gr.x) * Math.min(1, dt * 2.2);
    grail.visible = gr.k > 0.02; if (grail.visible) { const rc = RACE.on && gr.h >= 0 && RACE.cols[gr.h] ? RACE.cols[gr.h] : null; grail.scale.setScalar((rc ? 2.3 : 1.5) * gr.k); grail.position.set(gr.x, (rc ? rc.top + 5.4 : 11.7 + BL) + Math.sin(t * 1.4) * 0.18, -2.8); grail.rotation.y = t * 0.9; grail.rotation.z = Math.sin(t * 0.7) * 0.08; }
    { let hi = 0; for (const u of puppets.values()) if (u.pil < 0) hi = Math.max(hi, u.hTo + (u.mount ? RIDE : 0));
      const to = Math.max(0, Math.min(4.5, hi + 4.4 - 7.05)); if (Math.abs(to - BL) > 0.002) { BL += (to - BL) * Math.min(1, dt * 2);
        banners.forEach(bn => { bn.pole.scale.y = (9 + BL) / 9; bn.pole.position.y = (9 + BL) / 2; bn.top.position.y = 9.1 + BL; bn.flag.position.y = 7.95 + BL; bn.neon.scale.y = (8.6 + BL) / 8.6; bn.neon.position.y = 4.5 + BL / 2; bn.label.position.y = 10.3 + BL; }); } }
    // les drapeaux ondulent au vent (plus fort quand ça danse)
    banners.forEach((bn, i) => {
      const pos = bn.fg.attributes.position, base = bn.base, sp2 = 3.2 + 5 * K;
      for (let k = 0; k < pos.count; k++) { const x = base[k * 3] + 1.45, amp = 0.05 + x * (0.085 + 0.05 * K); pos.setZ(k, Math.sin(x * 2.4 - t * sp2 + i) * amp); pos.setY(k, base[k * 3 + 1] + Math.sin(x * 1.7 - t * sp2 * 0.8 + i) * amp * 0.25); }
      pos.needsUpdate = true;
    });
    // le ciel : plus on zoome, plus on voit d'étoiles faibles (comme aux jumelles) ; au crépuscule de la cour, seules les plus brillantes percent
    const pr = renderer.getPixelRatio(), ppd = (canvas.clientHeight || 400) / cam.fov, lz = Math.log2(ppd / 12);
    sU.uT.value = t; sU.uDeg.value = ppd * pr; sU.uVis.value = ks; sU.uA.value = pr * Math.max(0.8, Math.min(1.5, 0.86 + 0.17 * lz));
    sU.uLim.value = 5.0 + ks * (Math.max(4.1, Math.min(7.0, 5.0 + 1.15 * lz)) - 5.0); sU.uFlash.value = Math.min(1, oFlash);
    belt.forEach((s, i) => { beltLv[i] += ((beltLit[i] ? 1 : hover === i ? 0.5 : 0) - beltLv[i]) * Math.min(1, dt * 7); }); sU.uBelt.value.set(beltLv[0], beltLv[1], beltLv[2]);
    domeM.uniforms.uO.value = ks; dome.visible = ks > 0.004;
    for (const k in found) fLv[k] += ((found[k] ? 1 : 0) - fLv[k]) * Math.min(1, dt * 5); sU.uPol.value = fLv.polaire; sU.uNeb.value = fLv.nebuleuse;
    if (gh.flash > 0 && !dOn) { gh.flash -= dt; litM.color.copy(litBase).lerp(white, Math.max(0, gh.flash) / 0.28 * 0.85); }
    if (gh.t > 0) {
      gh.t -= dt; const u = 1 - Math.max(0, gh.t) / 6.5;
      ghost.position.set(gh.from.x + Math.sin(u * 9) * 0.5, gh.from.y + 0.4 + u * 6.5, gh.from.z + 0.9 + u * 2.2); const sc = 3.4 + u * 1.8; ghost.scale.set(sc, sc * 1.3, 1);
      ghost.material.opacity = Math.min(1, u * 6) * Math.min(1, (1 - u) * 3) * 0.92; if (gh.t <= 0) ghost.visible = false;
    }
    if (met.pop > 0) { met.pop -= dt; const q = Math.max(0, met.pop) / 0.7; mHead.visible = q > 0; mHead.position.copy(met.h); mHead.scale.setScalar(SKYR * (0.06 + (1 - q) * 0.2)); mHead.material.opacity = q * ks; }   // vœu fait : elle éclate
    else if (met.t > 0) {
      met.t -= dt; const u = 1 - Math.max(0, met.t) / met.dur, pa = mGeo.attributes.position, R = SKYR * 0.97, fade = Math.min(1, Math.sin(Math.PI * u) * 2.2) * ks;
      met.b.copy(met.a).applyAxisAngle(met.ax, Math.max(0, u * met.len - met.tail)).multiplyScalar(R); met.h.copy(met.a).applyAxisAngle(met.ax, u * met.len).multiplyScalar(R);
      met.s.copy(met.h).sub(met.b).cross(met.h).normalize().multiplyScalar(R * 0.0042);   // la traîne : un ruban qui s'élargit vers la tête
      pa.setXYZ(0, met.b.x, met.b.y, met.b.z); pa.setXYZ(1, met.b.x, met.b.y, met.b.z); pa.setXYZ(2, met.h.x + met.s.x, met.h.y + met.s.y, met.h.z + met.s.z); pa.setXYZ(3, met.h.x - met.s.x, met.h.y - met.s.y, met.h.z - met.s.z); pa.needsUpdate = true;
      mLine.material.opacity = fade; mHead.visible = true; mHead.position.copy(met.h); mHead.scale.setScalar(SKYR * 0.055 * (0.85 + 0.15 * Math.sin(t * 40))); mHead.material.opacity = fade;
      if (met.t <= 0) { mLine.visible = false; mHead.visible = false; }
    } else if (ks > 0.95 && !eco && (met.next -= dt) < 0) {
      met.next = 9 + Math.random() * 7; const fov = sk.fov * Math.PI / 180; cam.getWorldDirection(v3); met.ax.copy(RAD).cross(v3); if (met.ax.lengthSq() < 0.01) met.ax.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).cross(v3); met.ax.normalize();
      met.len = fov * (0.5 + Math.random() * 0.25); met.tail = met.len * 0.42; met.dur = 1.7 + Math.random() * 0.6;
      met.b.copy(v3).cross(met.ax).normalize(); met.a.copy(v3).applyAxisAngle(met.ax, -met.len / 2).applyAxisAngle(met.b, (Math.random() - 0.5) * fov * 0.45).normalize();   // elle passe près du centre du regard
      if (met.a.y > 0.1 && met.h.copy(met.a).applyAxisAngle(met.ax, met.len).y > 0.1) { met.t = met.dur; met.until = performance.now() + (met.dur + 0.9) * 1000; mLine.visible = true; } else met.next = 1.5;
    }
    if (oFlash > 0) oFlash = Math.max(0, oFlash - dt * 0.55);
    renderer.render(scene, cam); drawn = true;
  }
  return {
    update,
    setDisco(on, beat) { wake(90); disco.on = !!on; disco.beat = on ? beat : null; canvas.classList.toggle('disco', !!on); },
    lookUp(on) {   // lever les yeux : la vue se pose sur Orion ; ensuite on parcourt et on zoome librement
      orbit.sky = on ? 1 : 0; orbit.intro = 0; applyTA(); if (on) paintMilky();
      if (on) { orbit.auto = false; orbit.thTo = 0; sk.az = Math.atan2(Math.sin(sk.az), Math.cos(sk.az)); sk.azT = AZ0; sk.elT = EL0; sk.fovT = sk.f0; }
      wake(120);
    },
    zoom(f) { if (orbit.sky) { zoomSky(f); wake(60); } },
    setFree(on) { freeTouch = !!on; applyTA(); wake(30); },   // exploration en grand : un doigt tourne et incline, la page ne défile plus dessous
    // pour les essais : où se trouve un secret du ciel à l'écran, faire passer une étoile filante tout de suite, où en est le fantôme
    secretAt(k) { const r = canvas.getBoundingClientRect(); starW(k === 'polaire' ? POL : NEB).project(cam); return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height, front: v3.z < 1, lit: !!found[k] }; },
    village(list) { villageSet(list); },
    miracle(o) { mirSet(o); },
    race(o) { raceSet(o); },
    spot(o) { spotSet(o); },   // { ids, kind, icon } : le vainqueur d'un trophée sous le faisceau ; null pour éteindre   // { on, get } : la course des corporations de la cérémonie
    rapt(o) { raptSet(o); },   // { on, nick } : un joueur est introuvable, la cour s'affole et le village crie son nom   // { on, img, culprit, onTap } : l'image géante, le village à genoux, le béret du coupable
    cheer() { return vgCheer(true); },   // renvoie le cran atteint (0 s'il n'y a personne), pour que le bouton vibre plus fort   // la foule acclame : au pilori, à la tomate, ou à la demande
    tomato(id) { const u = puppets.get(id); for (const sk of stocks) if (sk.u === u && sk.g.visible) { sk.q = Math.min(8, sk.q + 1); sk.tm++; wake(120); if (performance.now() / 1000 - VG.cheer > 6) vgCheer(false); return true; } return false; },
    meteor() { met.next = 0; met.t = 0; met.pop = 0; }, meteorAt() { const r = canvas.getBoundingClientRect(); v3.copy(met.h).add(sky.position).project(cam); return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height, on: met.t > 0, until: met.until > performance.now() }; }, ghost() { return { on: gh.t > 0, knock: gh.knock }; },
    litWindow() { const r = canvas.getBoundingClientRect(); for (let j = 4; j < 20; j++) for (let i = 2; i < 22; i++) { v2.set(i / 12 - 1, 1 - j / 12); ray.setFromCamera(v2, cam); if (ray.intersectObjects([...puppets.values()].map(u => u.hit)).length) continue; const w = ray.intersectObject(chateau, true)[0]; if (w && w.object.material === litM) return { x: r.left + (v2.x + 1) / 2 * r.width, y: r.top + (1 - v2.y) / 2 * r.height }; } return null; },
    look(az, el) { if (orbit.sky) { sk.azT = az; sk.elT = el; wake(120); } },
    skyView() { return { az: sk.az, el: sk.el, fov: sk.fov, lim: sU.uLim.value, n: NS, k: orbit.skyK, th: orbit.theta, ph: orbit.phi, auto: orbit.auto }; },
    orion() { const r = canvas.getBoundingClientRect(); return belt.map((st, i) => { beltW(i).project(cam); return { lit: beltLit[i], x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; }); },
    stats() { return { n: pfN, ms: pfN ? Math.round(pfSum / pfN) : 0, slow: pfN ? Math.round(100 * pfSlow / pfN) : 0, ratio, eco, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, sum: pfSum, ns: pfSlow, pup: puppets.size }; },
    setActive(on) {
      if (on === active) return; active = on;
      if (on) { resize(); last = 0; wake(90); const now = performance.now(); if (introAt < 0) { introAt = now; orbit.arr = 1; } raf = requestAnimationFrame(frame); }
      else if (raf) cancelAnimationFrame(raf);
    },
    isLost: () => lost,
    snap() { renderer.render(scene, cam); return canvas; },   // pour l'affiche : à dessiner ailleurs tout de suite, avant que l'image ne soit rendue à l'écran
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
// opt.mode : 'intro' (une seule entrée de 10 secondes, puis arrêt sur le palier), 'short' (la même en 4,6 secondes), 'rest' (directement sur le palier), sinon une boucle.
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
  const bigMesh = add(new THREE.PlaneGeometry(1.75, 2.32), new THREE.MeshBasicMaterial({ map: bigT }), 0, BY, zAt(LEN) + 0.14); add(new THREE.BoxGeometry(1.9, 2.47, 0.08), goldM, 0, BY, zAt(LEN) + 0.09);
  const bigLow = new THREE.Vector3(0, BY - 1.235, zAt(LEN) + 0.13), bigTop = new THREE.Vector3(0, BY + 1.235, zAt(LEN) + 0.13), pv = new THREE.Vector3();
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
  const onMouse = e => { if (e.pointerType !== 'mouse') return; look.touch = false; const on = e.target === canvas, cy = aimPx != null ? aimPx * 0.55 : innerHeight / 2;
    look.tx = on ? cU((e.clientX / innerWidth) * 2 - 1) : 0; look.ty = on ? cU((e.clientY - cy) / (innerHeight * 0.5)) : 0; dirty = 3; };
  window.addEventListener('pointermove', onMouse, { passive: true });
  // au doigt, le regard ne tourne que de gauche à droite, et seulement une fois le geste déclaré horizontal : le vertical fait défiler la page, il ne doit pas faire bouger la scène
  canvas.addEventListener('pointermove', e => { if (!look.drag || e.pointerType === 'mouse') return; const mx = e.clientX - look.drag[0], my = e.clientY - look.drag[1];
    if (!look.drag[4]) { if (Math.hypot(mx, my) < 9) return; look.drag[4] = Math.abs(mx) > Math.abs(my) * 1.3 ? 'turn' : 'scroll'; look.drag[0] = e.clientX; return; }
    if (look.drag[4] !== 'turn') return; const r = canvas.getBoundingClientRect(); look.tx = cU(look.drag[2] - mx / (r.width * 0.45)); dirty = 3; });
  const endDrag = () => { look.drag = null; };
  canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('pointerleave', endDrag);
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') { look.touch = true; look.drag = [e.clientX, e.clientY, look.tx, look.ty]; } });
  canvas.addEventListener('pointerup', e => {
    endDrag();
    if (!down || !inside || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return;
    if (once) {   // pas de choix de portrait pendant l'entrée ; une fois sur le palier, toucher le grand cadre mène aux portraits
      if (!arrived || !opt.onBig) return; const r0 = canvas.getBoundingClientRect(); v2.set(((e.clientX - r0.left) / r0.width) * 2 - 1, -((e.clientY - r0.top) / r0.height) * 2 + 1);
      ray.setFromCamera(v2, cam); if (ray.intersectObject(bigMesh).length) opt.onBig(); return;
    }
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam); const h = ray.intersectObjects(picks);
    if (h.length && onPick) onPick(h[0].object.userData.name);
  });

  // la caméra : on approche, on attend que la porte s'ouvre, puis on marche tout droit, à pas d'homme, jusqu'au palier
  let T_AP, T_WALK, T0, TOTAL, once = false, arrived = false, tOff = 0, fadeOutAt = 0, tNow = 0;
  const setTimes = (ap, wait, wk, hold) => { T_AP = ap; T_WALK = wk; T0 = ap + wait; TOTAL = T0 + wk + hold; };
  // 'rest' : pas de film, on est déjà sur le palier (le film se revoit avec replay())
  if (opt.mode === 'intro' || opt.mode === 'rest') { setTimes(3.0, 0.3, opt.walk || 6.7, 0); once = true; } else if (opt.mode === 'short') { setTimes(1.3, 0.2, 3.1, 0); once = true; } else setTimes(3.8, 0.7, 16.5, 2.8);   // opt.walk : durée de la montée (le souvenir prend son temps devant les portraits)
  let clk = opt.mode === 'rest' ? (opt.gate ? 3.0 * 0.78 : T0 + T_WALK) : 0, started = !!opt.raw, warm = 0, paused = false, shiftTo = 0, shiftNow = 0, aimPx = null;
  // 'hold' : la scène est prête et dessinée sur la première image du film (le château vu de l'allée), mais le film attend go() : c'est ce qu'on découvre en grattant la page d'arrivée
  let held = !!opt.hold, noIn = false, heldN = 0;
  // 'gate' : le film s'arrête devant la porte fermée. Elle ne s'ouvre (le valet s'incline, on entre) qu'à l'appel de open().
  const gate = !!opt.gate; let og = -1, gPass = false, gTold = false;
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
    else if (!held) clk += dts;
    if (gate && once && !gPass) {
      if (og >= 0) og += dts;
      if (og >= 1.3) { gPass = true; }                                        // le valet s'est incliné, les battants s'écartent : on avance
      else if (clk + tOff >= T_AP * 0.78) { clk = T_AP * 0.78 - tOff; if (!gTold && started) { gTold = true; if (opt.onGate) setTimeout(opt.onGate, 0); } }
    } else if (gate && og >= 0) og += dts;
    // en attente : quelques images pour tout compiler, puis on ne redessine que si quelque chose change (le téléphone garde sa puissance pour le grattage)
    if (held && started) { const lm = Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.002; if (heldN > 8 && dirty <= 0 && !lm) { lastTs = ts; return; } heldN++; if (dirty > 0) dirty--; }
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
      t = still ? (gate && !gPass ? T_AP * 0.78 : T0 + T_WALK) : Math.min(clk + tOff, T0 + T_WALK);
      if (!arrived && t >= T0 + T_WALK) { arrived = true; if (opt.onArrive) setTimeout(opt.onArrive, 0); }
      if (fadeOutAt && ts - fadeOutAt > 700) { once = false; fadeOutAt = 0; tOff = 0; setTimes(3.8, 0.7, 16.5, 2.8); clk = 0; t = 0; }
    } else t = still ? T0 + T_WALK * 0.55 : clk % TOTAL;
    tNow = t;
    const f = T_AP / 3.8, gOn = gate && once, bow = gOn ? (og < 0 ? 0 : sm(0, 0.8, og) * (1 - sm(2.4, 3.6, og))) : sm(1.5 * f, 2.9 * f, t) * (1 - sm(T0 + 1.2 * f, T0 + 2.4 * f, t)), open = gOn ? (og < 0 ? 0 : sm(0.4, 2.6, og)) : sm(2.3 * f, 4.4 * f, t);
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
      const a = d + 5.2, sway = Math.sin(d * 0.5) * 1.55 * (opt.sway || 1) * sm(0.5, 3, d) * (1 - sm(0.8, 0.97, u));
      tgt.set(sway, (floorAt(a - 0.5) + floorAt(a) + floorAt(a + 0.5)) / 3 + 1.75, zAt(a)).lerp(once ? tg3 : tg2, sm(0.8, 0.98, u)); cam.lookAt(tgt);
    }
    inside = d > 0.2;
    // le regard se décale un peu vers la souris ou le doigt, puis revient (au doigt) quand on lâche
    if (look.touch && !look.drag) { const kk = Math.min(1, (dts || 0.016) * 1.6); look.tx -= look.tx * kk; look.ty -= look.ty * kk; }
    const lk = Math.min(1, (dts || 0.05) * 6); look.x += (look.tx - look.x) * lk; look.y += (look.ty - look.y) * lk;
    // sur le palier, le bas du grand cadre vient se poser à la hauteur demandée (juste au-dessus de la feuille des portraits), quel que soit l'écran
    if (aimPx != null && once && arrived && vh) { cam.updateMatrixWorld(); pv.copy(bigLow).project(cam); shiftTo = Math.max(-0.1, Math.min(0.45, ((1 - pv.y) / 2 * vh + Math.round(shiftNow * vh) - aimPx) / vh)); }
    cam.rotateY(-look.x * 0.4); cam.rotateX(-look.y * 0.2); cam.translateX(look.x * 0.2); cam.translateY(-look.y * 0.08);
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
    const fade = still || held ? 0 : once ? Math.max(noIn ? 0 : 1 - (t - tOff) / 0.7, fadeOutAt ? (ts - fadeOutAt) / 700 : 0) : Math.max(1 - t / 0.7, sm(TOTAL - 0.7, TOTAL, t));
    const key = String(Math.round(cl(fade) * 50));
    if (key !== veilNow) { veilNow = key; veil.style.opacity = cl(fade); }
    renderer.render(scene, cam); ready = true;
  }
  raf = requestAnimationFrame(frame);
  return {
    touch(name) { const t = byName.get(name); if (t) t.needsUpdate = true; dirty = 3; },
    loop() { if (once && !fadeOutAt) fadeOutAt = lastTs || 1; },
    skip() { if (gate && og < 0) return; if (once && !arrived) { held = false; noIn = false; gPass = true; if (og >= 0) og = 9; tOff = T0 + T_WALK - 0.7; clk = 0; dirty = 8; } },
    open() { if (gate && og < 0) { og = still ? 9 : 0; if (still) gPass = true; dirty = 8; } },                        // le badge est bon : le valet s'incline, les battants s'ouvrent, on entre
    go() { if (!held) return; held = false; noIn = true; tOff = 0; clk = 0; dirty = 8; },   // le film démarre depuis l'image déjà à l'écran, sans fondu au noir
    replay() { setTimes(3.0, 0.3, 6.7, 0); once = true; arrived = false; held = false; noIn = false; fadeOutAt = 0; tOff = 0; clk = 0; og = -1; gPass = false; gTold = false; paused = false; dirty = 8; },   // revoir l'entrée complète
    shift(k) { aimPx = null; shiftTo = Math.max(0, Math.min(0.4, +k || 0)); dirty = 8; },
    aim(px) { aimPx = px == null ? null : +px; dirty = 8; },                    // bas du grand cadre à px du haut de l'image
    big() { bigT.needsUpdate = true; dirty = 3; },                               // le dessin du grand cadre a changé
    frame() { cam.updateMatrixWorld(); const y = v => (1 - pv.copy(v).project(cam).y) / 2 * vh; return { top: y(bigTop), bottom: y(bigLow) }; },   // où se trouve le grand cadre à l'écran
    pause(b) { paused = !!b; },
    state() { return { once, arrived, started, held, gate: gate && og < 0, t: tNow, level, look: [look.x, look.y], shift: shiftNow }; },
    stats() { return { n: pfN, ms: pfN ? Math.round(pfSum / pfN) : 0, slow: pfN ? Math.round(100 * pfSlow / pfN) : 0, ratio, level, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; },
    dispose() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMouse); ro.disconnect(); veil.remove(); if (envT) envT.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); },
  };
}

// La salle des fêtes vue du balcon : quatre tablées aux couleurs des corporations, jongleur, ménestrel, montreur d'ours. Une courte plongée, pour ceux qui reviennent.
export function createBanquet(canvas, colors = [0xc0392b, 0x2e86c1, 0x27ae60, 0xe08a1e]) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x120a08); scene.fog = new THREE.Fog(0x1a0e0a, 26, 60);
  const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 120), std = o => new THREE.MeshStandardMaterial(o);
  const add = (geo, m, x, y, z, p = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const W = 22, D = 40, H = 13;
  // la salle : dallage, boiseries, tentures, plafond à caissons
  const fl = add(new THREE.PlaneGeometry(W, D), std({ map: canvasTex(256, 256, marbleDraw, 7, 13), roughness: 0.42, metalness: 0.08 }), 0, 0, -D / 2 + 6); fl.rotation.x = -Math.PI / 2;
  const cl2 = add(new THREE.PlaneGeometry(W, D), std({ map: canvasTex(256, 256, cofferDraw, 5, 9), roughness: 0.9 }), 0, H, -D / 2 + 6); cl2.rotation.x = Math.PI / 2;
  const wallM = std({ map: canvasTex(256, 256, damaskDraw, 10, 2), roughness: 0.95 }), woodM = std({ map: canvasTex(256, 256, woodDraw, 14, 1), roughness: 0.7 });
  for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(D, H), wallM, s * W / 2, H / 2, -D / 2 + 6); w.rotation.y = -s * Math.PI / 2; const b = add(new THREE.PlaneGeometry(D, 3), woodM, s * (W / 2 - 0.02), 1.5, -D / 2 + 6); b.rotation.y = -s * Math.PI / 2; }
  add(new THREE.PlaneGeometry(W, H), wallM, 0, H / 2, -D + 6);
  // la cheminée du fond et son feu
  const stone = std({ color: 0x8d8375, roughness: 0.9 });
  add(new THREE.BoxGeometry(7, 5.2, 1), stone, 0, 2.6, -D + 6.5); add(new THREE.BoxGeometry(8, 0.5, 1.4), stone, 0, 5.3, -D + 6.6); add(new THREE.BoxGeometry(5, 3.6, 0.6), std({ color: 0x0c0706 }), 0, 1.8, -D + 6.9);
  const fireM = new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xff8a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const fire = add(new THREE.PlaneGeometry(4.6, 3.4), fireM, 0, 1.6, -D + 7.3);
  const fireL = new THREE.PointLight(0xff8a3a, 90, 30, 1.6); fireL.position.set(0, 2.2, -D + 9); scene.add(fireL);
  scene.add(new THREE.AmbientLight(0xffd9a8, 0.5));
  // les lustres : une couronne de fer, des flammes, une lumière chaude
  const flames = [], iron = std({ color: 0x23211f, metalness: 0.7, roughness: 0.5 });
  for (const z of [-4, -15, -26]) { add(new THREE.TorusGeometry(1.7, 0.07, 6, 24), iron, 0, 8.6, z).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.03, 0.03, H - 8.6, 5), iron, 0, (H + 8.6) / 2, z);
    for (let i = 0; i < 10; i++) flames.push(Math.cos(i / 10 * 6.283) * 1.7, 8.85, z + Math.sin(i / 10 * 6.283) * 1.7);
    const l = new THREE.PointLight(0xffc27a, 70, 26, 1.7); l.position.set(0, 8.2, z); scene.add(l); }
  // les tablées : nappe à la couleur de la corporation, convives, chandelles, plats
  const TX = [-7.2, -2.4, 2.4, 7.2], TZ = -15, TL = 20, seats = [];
  const body = new THREE.CylinderGeometry(0.2, 0.3, 0.75, 8), head = new THREE.SphereGeometry(0.19, 10, 8), nG = 4 * 2 * 9;
  const bodies = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial(), nG), heads = new THREE.InstancedMesh(head, new THREE.MeshLambertMaterial({ color: 0xe8c9a6 }), nG);
  const nP = 4 * 8, plate = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.26, 0.06, 12), std({ color: 0xd9b45a, metalness: 0.75, roughness: 0.35 }), nP), food = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial(), nP);
  const nC = 4 * 5, cand = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), new THREE.MeshLambertMaterial({ color: 0xf3ead6 }), nC);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), FOOD = [0xb5521e, 0x7a9a2e, 0xc9302c, 0xe0b03c]; let gi = 0, pi = 0, ci = 0, sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  TX.forEach((x, h) => {
    add(new THREE.BoxGeometry(1.5, 0.1, TL), std({ color: colors[h], roughness: 0.85 }), x, 0.95, TZ); add(new THREE.BoxGeometry(1.3, 0.9, TL - 0.4), std({ color: 0x3a2516, roughness: 0.8 }), x, 0.45, TZ);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.4, 0.08, TL), std({ color: 0x4a301c, roughness: 0.8 }), x + s * 1.15, 0.5, TZ);
      for (let i = 0; i < 9; i++) { const z = TZ - TL / 2 + 1.2 + i * (TL - 2.4) / 8 + (rnd() - 0.5) * 0.3; seats.push({ x: x + s * 1.15, z, ph: rnd() * 6.283, sp: 1.2 + rnd() * 1.6 });
        col.set(colors[h]).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.18); bodies.setColorAt(gi, col); gi++; } }
    for (let i = 0; i < 8; i++) { const z = TZ - TL / 2 + 1.6 + i * (TL - 3.2) / 7; m4.makeTranslation(x, 1.03, z); plate.setMatrixAt(pi, m4); m4.makeTranslation(x, 1.14, z); food.setMatrixAt(pi, m4); col.set(FOOD[(i + h) % 4]); food.setColorAt(pi, col); pi++; }
    for (let i = 0; i < 5; i++) { const z = TZ - TL / 2 + 2.6 + i * (TL - 5.2) / 4; m4.makeTranslation(x, 1.25, z); cand.setMatrixAt(ci, m4); ci++; flames.push(x, 1.56, z); }
  });
  scene.add(bodies, heads, plate, food, cand);
  const fl2 = new THREE.BufferGeometry(); fl2.setAttribute('position', new THREE.Float32BufferAttribute(flames, 3));
  const flM = new THREE.PointsMaterial({ map: glowTex(), color: 0xffc46a, size: 0.75, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); scene.add(new THREE.Points(fl2, flM));
  // l'estrade du fond : jongleur, ménestrel, ours et son montreur
  add(new THREE.BoxGeometry(12, 0.35, 4), std({ color: 0x5a3a22, roughness: 0.8 }), 0, 0.17, -29);
  const fig = (x, z, c, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0.35, z); g.scale.setScalar(s); scene.add(g); add(new THREE.CylinderGeometry(0.22, 0.34, 1.1, 8), L(c), 0, 0.75, 0, g); add(new THREE.SphereGeometry(0.21, 10, 8), L(0xe8c9a6), 0, 1.5, 0, g); return g; };
  const jug = fig(-3.2, -28.6, 0x7b2d8e), balls = [0xe74c3c, 0xf1c40f, 0x3498db].map(c => add(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: c }), 0, 0, 0, jug));
  add(new THREE.ConeGeometry(0.2, 0.4, 8), L(0xf1c40f), 0, 1.86, 0, jug);
  const min = fig(0, -29.4, 0x1f6f5c); add(new THREE.SphereGeometry(0.24, 10, 8), L(0x9a5a22), 0.22, 1.0, 0.26, min).scale.set(1, 1.3, 0.5); add(new THREE.BoxGeometry(0.06, 0.6, 0.05), L(0x5a3a22), 0.42, 1.38, 0.26, min).rotation.z = -0.7; add(new THREE.ConeGeometry(0.24, 0.3, 8), L(0x8e2d2d), 0, 1.8, 0, min);
  const bear = new THREE.Group(); bear.position.set(3.4, 0.35, -28.8); scene.add(bear); const fur = L(0x5b3a22);
  add(new THREE.SphereGeometry(0.62, 12, 10), fur, 0, 1.0, 0, bear).scale.set(1, 1.35, 0.9); add(new THREE.SphereGeometry(0.36, 12, 10), fur, 0, 2.05, 0.08, bear); add(new THREE.SphereGeometry(0.15, 8, 6), L(0x7a5232), 0, 1.98, 0.4, bear);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.12, 8, 6), fur, s * 0.27, 2.36, 0, bear); add(new THREE.CylinderGeometry(0.15, 0.13, 0.75, 8), fur, s * 0.6, 1.5, 0.22, bear).rotation.set(-0.9, 0, s * 0.5); add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8), fur, s * 0.3, 0.25, 0, bear); }
  fig(5.3, -28.3, 0x8e5a1f); 
  // le balcon d'où l'on regarde : balustres et main courante au premier plan
  const bal = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.13, 0.95, 8), std({ color: 0xcfc4ad, roughness: 0.6 }), 24);
  for (let i = 0; i < 24; i++) { m4.makeTranslation(-W / 2 + 0.5 + i * (W - 1) / 23, 5.5, 3.0); bal.setMatrixAt(i, m4); } scene.add(bal);
  add(new THREE.BoxGeometry(W, 0.16, 0.36), std({ color: 0xd9cfb8, roughness: 0.55 }), 0, 6.05, 3.0); add(new THREE.BoxGeometry(W, 0.3, 5.4), std({ color: 0x6b5a48, roughness: 0.8 }), 0, 4.9, 5.6);
  const resize = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 58; cam.updateProjectionMatrix(); };
  resize(); window.addEventListener('resize', resize);
  let raf = 0, t0 = 0, dead = false; const sm = x => x * x * (3 - 2 * x), look = new THREE.Vector3();
  function frame(ts) {
    if (dead) return; raf = requestAnimationFrame(frame); if (!t0) t0 = ts; const t = (ts - t0) / 1000, u = sm(Math.min(1, t / 4.2));
    cam.position.set(Math.sin(t * 0.35) * 0.5, 9.0 - u * 0.5, 7.4 - u * 1.9); look.set(0, 2.6 - u * 0.6, -17); cam.lookAt(look);
    seats.forEach((s, i) => { const b = Math.max(0, Math.sin(t * s.sp + s.ph)) * 0.07, lean = Math.sin(t * s.sp * 0.5 + s.ph) * 0.12; m4.makeRotationZ(lean); m4.setPosition(s.x, 0.93 + b, s.z); bodies.setMatrixAt(i, m4); m4.makeTranslation(s.x - lean * 0.5, 1.5 + b, s.z); heads.setMatrixAt(i, m4); });
    bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
    balls.forEach((b, i) => { const a = t * 4.2 + i * 2.094; b.position.set(Math.cos(a) * 0.42, 1.75 + Math.abs(Math.sin(a)) * 0.75, 0.3); });
    bear.rotation.y = Math.sin(t * 1.3) * 0.5; bear.position.y = 0.35 + Math.abs(Math.sin(t * 2.6)) * 0.12; min.rotation.z = Math.sin(t * 2.2) * 0.08; jug.rotation.y = Math.sin(t * 0.9) * 0.3;
    const fk = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23.7) * 0.07; fireL.intensity = 90 * fk; fire.scale.set(1 + (fk - 0.85) * 0.6, fk + 0.1, 1); flM.size = 0.7 + (fk - 0.85) * 0.5;
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(frame);
  return { calls: () => renderer.info.render.calls, dispose() { dead = true; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); renderer.dispose(); } };
}
