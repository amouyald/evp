// Les scènes 3D : la cour du château (classement) et le hall d'entrée (accueil).
import * as THREE from './vendor/three.module.min.js';

const HX = [-7.8, -2.6, 2.6, 7.8];
const L = c => new THREE.MeshLambertMaterial({ color: c });

function buildChateau() {
  // château de Tharoiseau : corps de logis en pierre blonde, toit d'ardoise à la Mansart avec lucarnes,
  // pavillon d'angle à gauche, tour ronde en poivrière à droite, volets gris-bleu.
  const stone = L(0xe0bd82), stone2 = L(0xcfa86c), band = L(0xf0dcae), slate = L(0x3f4658), slate2 = L(0x4b3b3f), brick = L(0xa85a3e), shut = L(0x9fb4c2), frameM = L(0xf4ead2);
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
  box(1.5, 2.5, 0.1, L(0x5a3d28), 0, 1.25, D / 2 + 0.05); box(2.6, 0.2, 1.2, band, 0, 0.1, D / 2 + 0.6); box(2, 0.2, 0.7, band, 0, 0.3, D / 2 + 0.4);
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
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.22, 7, 1, true), gold); crown.position.y = 0.5; crown.visible = false; head.add(crown);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.visible = false; root.add(ring);
    const label = makeLabel(p.p); label.scale.set(2.4, 0.9, 1); label.position.y = 2.75; fig.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 1.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.2; hit.userData.id = p.id; fig.add(hit);
    scene.add(root);
    return { root, ped, fig, la, ra, ll, rl, head, faceMat, crown, ring, label, hit, hNow: 0.4, hTo: 0.4, x: 0, z: 0, phase: Math.random() * 6, img: null, txt: '', rank: 99 };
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
        u.crown.visible = p._rank === 1 && p.s > 0;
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

// Le hall d'entrée (page d'accueil) : on arrive devant le château au crépuscule, on entre,
// puis on monte le grand escalier entre les portraits des invités, jusqu'au grand cadre du palier.
// portraits : [{ name, cv }] (canvas dessinés par l'app, partagés avec la liste HTML) ; big : canvas du grand cadre.
export function createHall(canvas, portraits, big, onPick) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const cam = new THREE.PerspectiveCamera(62, 1, 0.1, 220);
  const veil = document.createElement('div'); veil.className = 'veil'; canvas.after(veil);

  // dehors
  const ext = new THREE.Scene(); ext.background = skyTexture(); ext.fog = new THREE.Fog(0x4a3566, 40, 120);
  ext.add(new THREE.HemisphereLight(0xb9a8ff, 0x2a3320, 1.25));
  const sun = new THREE.DirectionalLight(0xffb86b, 2.3); sun.position.set(-14, 9, 16); ext.add(sun);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(70, 40), L(0x2c4a2c)); lawn.rotation.x = -Math.PI / 2; ext.add(lawn);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 46), L(0x8a7a5e)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, 8); ext.add(path);
  const ch = buildChateau(); ch.position.set(0, 0, -17); ch.scale.setScalar(0.92); ext.add(ch); buildPark(ext);

  // dedans
  const hall = new THREE.Scene(); hall.background = new THREE.Color(0x140d08); hall.fog = new THREE.Fog(0x140d08, 7, 30);
  hall.add(new THREE.HemisphereLight(0xffe6c4, 0x2a1a10, 1.0));
  const lamp = new THREE.PointLight(0xffc27a, 40, 18, 1.5); hall.add(lamp);
  const SD = 0.42, SR = 0.2, N = 36, SW = 5.2, LEN = N * SD, TOP = N * SR;
  const stairY = z => Math.min(N, Math.max(0, -z / SD)) * SR;
  const stoneM = L(0xd9cdb6), redM = L(0x8e1f2b), wallM = L(0x25483c), woodM = L(0x4a3020);
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 0.7, roughness: 0.35, emissive: 0x3a2a08 });
  const m4 = new THREE.Matrix4();
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(SW, SR, SD), stoneM, N);
  const runner = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, SR + 0.02, SD + 0.02), redM, N);
  for (let i = 0; i < N; i++) {
    m4.makeTranslation(0, (i + 0.5) * SR, -(i + 0.5) * SD); steps.setMatrixAt(i, m4);
    m4.makeTranslation(0, (i + 0.5) * SR + 0.012, -(i + 0.5) * SD + 0.012); runner.setMatrixAt(i, m4);
  }
  hall.add(steps, runner);
  const slab = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); hall.add(o); return o; };
  slab(SW + 1, 0.2, 10, L(0x6d5a48), 0, -0.1, 5); slab(2.3, 0.02, 10, redM, 0, 0.012, 5);
  slab(SW + 1, 0.2, 6, stoneM, 0, TOP - 0.1, -LEN - 3); slab(2.3, 0.02, 6, redM, 0, TOP + 0.012, -LEN - 3);
  const hyp = Math.hypot(LEN, TOP), ang = Math.atan2(TOP, LEN);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), wallM); w.position.set(s * (SW / 2 + 0.3), 10, -8); w.rotation.y = -s * Math.PI / 2; hall.add(w);
    slab(0.08, 1.15, hyp, woodM, s * (SW / 2 + 0.26), TOP / 2 + 0.55, -LEN / 2).rotation.x = ang;
    slab(0.09, 0.09, hyp, goldM, s * (SW / 2 + 0.2), TOP / 2 + 1.17, -LEN / 2).rotation.x = ang;
  }
  const endW = new THREE.Mesh(new THREE.PlaneGeometry(SW + 1, 18), wallM); endW.position.set(0, TOP + 7, -LEN - 6); hall.add(endW);
  // lustres
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6a8 });
  for (const z of [-3.5, -10.5]) {
    const g = new THREE.Group(); g.position.set(0, stairY(z) + 5.3, z); hall.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 24), goldM); ring.rotation.x = Math.PI / 2; g.add(ring);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 5, 5), goldM); chain.position.y = 2.5; g.add(chain);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bulbM); b.position.set(Math.cos(i * 1.047) * 0.75, 0.12, Math.sin(i * 1.047) * 0.75); g.add(b); }
  }
  // les portraits, en quinconce le long de la montée
  const picks = [], byName = new Map(), an = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const pg = new THREE.PlaneGeometry(1.02, 1.355);
  portraits.forEach((p, i) => {
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), z = -1.0 - k * 1.1;
    const tex = new THREE.CanvasTexture(p.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = an;
    const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex }));
    m.position.set(s * (SW / 2 + 0.26), stairY(z) + 2.25 + (k % 2 ? 0.14 : -0.1), z); m.rotation.y = -s * Math.PI / 2; m.userData.name = p.name;
    hall.add(m); picks.push(m); byName.set(p.name, tex);
  });
  const bigT = new THREE.CanvasTexture(big); bigT.colorSpace = THREE.SRGBColorSpace;
  const bigM = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 3.0), new THREE.MeshBasicMaterial({ map: bigT })); bigM.position.set(0, TOP + 2.9, -LEN - 5.95); hall.add(bigM);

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

  const T_EXT = 4.4, T_UP = 15, T_HOLD = 2.8, FADE = 0.55, TOTAL = T_EXT + T_UP + T_HOLD;
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ease = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t;
  const A = new THREE.Vector3(5, 3.4, 30), B = new THREE.Vector3(0, 1.7, -10.6);
  let raf = 0, t0 = 0, alive = true, veilNow = -1;
  function frame(ts) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    const t = still ? T_EXT + T_UP * 0.35 : ((ts - t0) / 1000) % TOTAL; let fade = 0;
    if (t < T_EXT) {
      inside = false; const u = ease(t / T_EXT);
      cam.position.lerpVectors(A, B, u); cam.lookAt(0, lerp(5, 1.3, u), -14.2);
      fade = Math.max(1 - t / FADE, (t - (T_EXT - FADE)) / FADE, 0);
      renderer.render(ext, cam);
    } else {
      inside = true; const tt = t - T_EXT, u = Math.min(1, tt / T_UP), e = ease(u), hold = Math.max(0, tt - T_UP) / T_HOLD;
      const z = lerp(5.4, -LEN - 0.8, e) - hold * 0.5, sway = Math.sin(e * Math.PI * 5) * Math.sin(Math.PI * e), yaw = sway * 0.66;
      const y = stairY(z) + 1.65 + (u < 1 ? Math.sin(tt * 5.4) * 0.02 : 0);
      cam.position.set(-sway * 0.6, y, z);
      const tz = z - Math.cos(yaw) * 4.5;
      cam.lookAt(cam.position.x + Math.sin(yaw) * 4.5, lerp(stairY(tz) + 2.0, TOP + 1.9, ease(Math.max(0, (u - 0.82) / 0.18))), tz);
      lamp.position.set(cam.position.x, y + 0.4, z);
      fade = still ? 0 : Math.max(1 - tt / FADE, (tt - (T_UP + T_HOLD - FADE)) / FADE, 0);
      renderer.render(hall, cam);
    }
    fade = Math.min(1, Math.round(fade * 50) / 50);
    if (fade !== veilNow) { veilNow = fade; veil.style.opacity = fade; }
  }
  raf = requestAnimationFrame(frame);
  return {
    touch(name) { const t = byName.get(name); if (t) t.needsUpdate = true; },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); veil.remove(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); },
  };
}
