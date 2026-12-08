// La cour du château : chaque joueur est un pantin articulé avec son selfie sur la tête.
import * as THREE from 'three';

const HX = [-7.8, -2.6, 2.6, 7.8];

export function createCour(canvas, houses, onPick) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return null; }
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a1022, 30, 75);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const orbit = { theta: 0, phi: 1.12, r: 23, auto: true, tx: 0, ty: 4.3 };

  scene.add(new THREE.HemisphereLight(0x8fa6ff, 0x1a2a1a, 1.1));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.6); sun.position.set(8, 18, 14); scene.add(sun);
  const glow = new THREE.PointLight(0xffc86b, 60, 40); glow.position.set(0, 5, -6); scene.add(glow);

  // sol, étoiles
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: 0x1d3a2a }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const gravel = new THREE.Mesh(new THREE.CircleGeometry(19, 48), new THREE.MeshLambertMaterial({ color: 0x4a4436 }));
  gravel.rotation.x = -Math.PI / 2; gravel.position.y = 0.01; scene.add(gravel);
  const sp = [];
  for (let i = 0; i < 350; i++) {
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + 0.15, R = 90;
    sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, fog: false })));

  // château
  const stone = new THREE.MeshLambertMaterial({ color: 0xb9ad94 });
  const slate = new THREE.MeshLambertMaterial({ color: 0x39435c });
  const win = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const chateau = new THREE.Group(); chateau.position.set(0, 0, -15); scene.add(chateau);
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 7, 5), stone); body.position.y = 3.5; chateau.add(body);
  const roofG = new THREE.CylinderGeometry(0.01, 3.6, 3, 4, 1); roofG.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofG, slate); roof.scale.set(4.4, 1, 1); roof.position.y = 8.5; chateau.add(roof);
  for (const x of [-11.5, 11.5, 0]) {
    const h = x === 0 ? 13 : 10, r = x === 0 ? 2 : 2.4;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), stone); t.position.set(x, h / 2, x === 0 ? -1.5 : 1); chateau.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r + 0.4, 4, 16), slate); c.position.set(x, h + 2, x === 0 ? -1.5 : 1); chateau.add(c);
  }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) {
    if (Math.random() < 0.25) continue;
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.3), win); w.position.set(-8.4 + i * 2.1, 2 + j * 2.6, 2.51); chateau.add(w);
  }

  // bannières des maisons
  const banners = houses.map((h, i) => {
    const g = new THREE.Group(); g.position.set(HX[i], 0, -5.5); scene.add(g);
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
        u.x = HX[h] + (last ? 0 : (col - 0.5) * 2.1); u.z = -2.4 + row * 2.3;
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
  new ResizeObserver(resize).observe(canvas); resize();

  let active = false, raf = 0, last = 0, frames = 0, slow = 0;
  function frame(ts) {
    raf = active ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; const t = ts / 1000;
    // garde-fou performance : on baisse la résolution si le téléphone rame
    frames++; if (dt > 0.045) slow++;
    if (frames === 120) { if (slow > 60 && ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); } frames = 0; slow = 0; }
    if (orbit.auto) orbit.theta = Math.sin(t * 0.18) * 0.55;
    const r = orbit.r * (orbit.rMin || 1);
    cam.position.set(orbit.tx + r * Math.sin(orbit.phi) * Math.sin(orbit.theta), orbit.ty + r * Math.cos(orbit.phi), r * Math.sin(orbit.phi) * Math.cos(orbit.theta));
    cam.lookAt(orbit.tx, orbit.ty, 0);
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
  };
}
