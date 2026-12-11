// Le faucon du château, en 3D : il arrive du fond du ciel, cabre, lâche le pli cacheté et repart par-dessus l'épaule du joueur.
// Chargé à la demande par app.js (annShow). Tout est construit ici, sans image : plumes, corps et parchemin sont peints sur des canevas.
import * as THREE from './vendor/three.module.min.js';

export const DROP = 2.5;      // seconde où le pli quitte les serres
export const TOTAL = 4.5;     // durée du vol

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);

// Une plume : limbe barré, rachis clair, bord fondu. dark : rémige ou rectrice ; sinon couverture, plus pâle.
function featherTex(dark) {
  return tex(64, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.beginPath(); g.moveTo(w / 2, h - 2); g.bezierCurveTo(w * 1.02, h * 0.8, w * 0.98, h * 0.22, w / 2, 3); g.bezierCurveTo(w * 0.02, h * 0.22, -w * 0.02, h * 0.8, w / 2, h - 2); g.closePath(); g.save(); g.clip();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, dark ? '#1f1712' : '#5d4936'); gr.addColorStop(0.55, dark ? '#4a382b' : '#8a6f55'); gr.addColorStop(1, dark ? '#6e5743' : '#b79d7e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 14; y < h - 20; y += dark ? 26 : 20) { g.fillStyle = dark ? 'rgba(214,190,150,.34)' : 'rgba(60,44,30,.3)'; g.beginPath(); g.ellipse(w / 2, y, w * 0.6, dark ? 5 : 4, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(20,14,10,.22)'; g.lineWidth = 1; for (let y = 6; y < h; y += 5) { g.beginPath(); g.moveTo(w / 2, y + 10); g.lineTo(2, y - 8); g.moveTo(w / 2, y + 10); g.lineTo(w - 2, y - 8); g.stroke(); }
    g.restore(); g.strokeStyle = '#e9d9b8'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(w / 2, h - 2); g.lineTo(w / 2, 8); g.stroke();
  });
}
// Le corps : dos ardoise, ventre crème barré de sombre, comme un pèlerin.
function bodyTex() {
  return tex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c221b'); gr.addColorStop(0.42, '#4d3b2d'); gr.addColorStop(0.56, '#e8d8b6'); gr.addColorStop(1, '#f4ead2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = h * (0.56 + rnd() * 0.44), x = rnd() * w; g.fillStyle = `rgba(52,38,27,${0.35 + rnd() * 0.4})`; g.beginPath(); g.ellipse(x, y, 5 + rnd() * 7, 1.6 + rnd() * 1.6, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '20,14,10' : '120,96,72'},.16)`; g.fillRect(rnd() * w, rnd() * h * 0.5, 2 + rnd() * 5, 1.4); }
  });
}
function headTex() {
  return tex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d1611'); gr.addColorStop(0.5, '#33271e'); gr.addColorStop(0.6, '#efe2c4'); gr.addColorStop(1, '#f6ecd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
function letterTex() {
  return tex(256, 176, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6ecd0'); gr.addColorStop(1, '#dcc99b'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,62,30,${rnd() * 0.07})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
    g.strokeStyle = 'rgba(70,45,20,.55)'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4); g.beginPath(); g.moveTo(3, 3); g.lineTo(w / 2, h * 0.58); g.lineTo(w - 3, 3); g.moveTo(3, h - 3); g.lineTo(w * 0.36, h * 0.44); g.moveTo(w - 3, h - 3); g.lineTo(w * 0.64, h * 0.44); g.stroke();
  });
}
function sealTex() {
  return tex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w * 0.38, h * 0.32, 4, w / 2, h / 2, w * 0.5); gr.addColorStop(0, '#e37567'); gr.addColorStop(0.55, '#a3241b'); gr.addColorStop(1, '#5f0f0b'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, 7); g.stroke(); g.fillStyle = '#f4d5c2'; g.font = 'bold 34px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EVP', w / 2, h / 2 + 2); });
}
function glowTex() {
  return tex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,214,140,.9)'); gr.addColorStop(0.35, 'rgba(255,170,80,.32)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}

function buildFalcon() {
  const F = { dark: featherTex(true), pale: featherTex(false) };
  const fm = t => new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.78, metalness: 0 });
  const mDark = fm(F.dark), mPale = fm(F.pale), std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  // une plume couchée à l'horizontale, pied à l'origine, pointe vers l'arrière ; fan la fait pivoter vers l'extérieur de l'aile
  const feather = (len, wid, mat, fan = 0, y = 0, tilt = 0) => { const geo = new THREE.PlaneGeometry(wid, len, 1, 4); geo.translate(0, len / 2, 0);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / len; p.setZ(i, -0.05 * len * k * k + 0.012 * Math.cos(p.getX(i) / wid * Math.PI)); } geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.rotation.set(0, -fan, tilt, 'YXZ'); m.position.y = y; return m; };
  const root = new THREE.Group(), model = new THREE.Group(); root.add(model);
  // corps, tête, bec
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), new THREE.MeshStandardMaterial({ map: bodyTex(), roughness: 0.85 })); body.scale.set(0.92, 0.86, 2.15); model.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.4); model.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 16), new THREE.MeshStandardMaterial({ map: headTex(), roughness: 0.85 })); skull.scale.set(1, 0.95, 1.12); head.add(skull);
  for (const sx of [1, -1]) {
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.031, 12, 10), std(0xe8b530, { roughness: 0.5 })); ring.position.set(0.078 * sx, 0.03, 0.062); head.add(ring);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), std(0x080605, { roughness: 0.15, metalness: 0.3 })); eye.position.set(0.086 * sx, 0.031, 0.068); head.add(eye);
    const mal = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), std(0x1d1611)); mal.scale.set(0.5, 1.5, 0.8); mal.position.set(0.085 * sx, -0.035, 0.05); head.add(mal);   // la moustache du pèlerin
  }
  const cere = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), std(0xe8b530, { roughness: 0.5 })); cere.scale.set(1, 0.8, 1.1); cere.position.set(0, -0.005, 0.118); head.add(cere);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.095, 10), std(0x2b2622, { roughness: 0.35 })); beak.rotation.x = Math.PI / 2 + 0.75; beak.position.set(0, -0.03, 0.155); head.add(beak);
  // queue en éventail
  const tail = new THREE.Group(); tail.position.set(0, 0.0, -0.36); model.add(tail); const tf = [];
  for (let i = 0; i < 9; i++) { const f = feather(0.5, 0.085, mDark, 0, -Math.abs(i - 4) * 0.004); tail.add(f); tf.push(f); }
  // ailes : bras (rémiges secondaires) puis main (primaires digitées), deux articulations
  const wings = [];
  for (const sx of [1, -1]) {
    const side = new THREE.Group(); side.scale.x = sx; side.position.set(0.13 * sx, 0.06, 0.1); model.add(side);
    const arm = new THREE.Group(); side.add(arm); const L1 = 0.5;
    const armC = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(0x3a2c21)); armC.scale.set(L1 * 0.56, 0.036, 0.085); armC.position.set(L1 * 0.48, 0.008, 0.035); arm.add(armC);
    for (let i = 0; i < 8; i++) { const f = feather(0.36 + i * 0.012, 0.105, mDark, 0.05 + i * 0.03, -i * 0.003, -0.05); f.position.x = 0.03 + i * 0.062; arm.add(f); }
    for (let i = 0; i < 9; i++) { const f = feather(0.17, 0.085, mPale, 0.08 + i * 0.03, 0.02 - i * 0.001, -0.06); f.position.set(0.02 + i * 0.056, 0.02, 0.03); arm.add(f); }
    const hand = new THREE.Group(); hand.position.set(L1, 0, 0); arm.add(hand);
    const handC = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), std(0x33261c)); handC.scale.set(0.2, 0.028, 0.06); handC.position.set(0.15, 0.006, 0.03); hand.add(handC);
    const prim = []; for (let j = 0; j < 10; j++) { const k = j / 9, f = feather(0.42 + 0.26 * Math.sin(k * 2.2), 0.09 - k * 0.03, mDark, 0.3 + k * 1.12, -j * 0.004, -0.04); f.position.x = j * 0.036; hand.add(f); prim.push(f); }
    for (let j = 0; j < 7; j++) { const f = feather(0.16, 0.07, mPale, 0.35 + j * 0.13, 0.016, -0.05); f.position.set(j * 0.045, 0.016, 0.02); hand.add(f); }
    wings.push({ arm, hand, prim });
  }
  // pattes et serres
  const legs = new THREE.Group(); legs.position.set(0, -0.14, -0.02); model.add(legs);
  for (const sx of [1, -1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.17, 8), std(0xe8b530, { roughness: 0.5 })); l.position.set(0.055 * sx, -0.07, 0); legs.add(l);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.06, 6), std(0x1a1512, { roughness: 0.3 })); c.position.set(0.055 * sx + (k - 1) * 0.022, -0.17, 0.012); c.rotation.x = Math.PI + 0.25; legs.add(c); } }
  // le pli cacheté, pendu aux serres
  const letter = new THREE.Group(); letter.position.set(0, -0.47, 0.0); model.add(letter);
  const lm = new THREE.MeshStandardMaterial({ map: letterTex(), roughness: 0.9, transparent: true }), sm = new THREE.MeshStandardMaterial({ map: sealTex(), roughness: 0.35, transparent: true, alphaTest: 0.3 });
  const page = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.014), [std(0xd9c79a), std(0xd9c79a), std(0xd9c79a), std(0xd9c79a), lm, lm]); page.material.forEach(m => { m.transparent = true; }); letter.add(page);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), sm); seal.position.set(0, -0.03, 0.012); letter.add(seal);
  return { root, model, body, head, tail, tf, wings, legs, letter, page, seal };
}

// Lance le vol dans le conteneur donné (plein écran, sans capter les touchers). opt.manual : ne s'anime pas tout seul, on appelle renderAt(t) (essais).
export function flyFalcon(host, opt = {}) {
  const cv = document.createElement('canvas'); cv.className = 'falc3d'; cv.setAttribute('aria-hidden', 'true'); host.appendChild(cv);
  const W = () => host.clientWidth || innerWidth, H = () => host.clientHeight || innerHeight;
  const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W(), H(), false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 80); cam.position.set(0, 0.3, 6.5); cam.lookAt(0, 0.55, 0);
  scene.add(new THREE.HemisphereLight(0xffe9c4, 0x7a6450, 1.35));
  const key = new THREE.DirectionalLight(0xffd9a0, 2.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9c8ff, 0.8); rim.position.set(-4, 2, -5); scene.add(rim);
  const B = buildFalcon(); B.root.scale.setScalar(1.08); scene.add(B.root);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); glow.scale.setScalar(6.5); glow.position.set(0, 0.9, -4.5); scene.add(glow);
  // plumes perdues au cabré
  const loose = []; { const m = new THREE.MeshStandardMaterial({ map: featherTex(false), alphaTest: 0.2, side: THREE.DoubleSide, transparent: true, roughness: 0.8 });
    for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.24), m.clone()); f.visible = false; scene.add(f); loose.push({ f, vx: (rnd() - 0.5) * 0.9, vz: rnd() * 0.6, ph: rnd() * 6, sp: 1.6 + rnd() * 2 }); } }

  const HOVER = new THREE.Vector3(0, 0.95, -2);
  const inP = new THREE.CatmullRomCurve3([new THREE.Vector3(5.5, 5.6, -30), new THREE.Vector3(3.0, 3.6, -16), new THREE.Vector3(-1.0, 1.7, -7.5), new THREE.Vector3(0.25, 0.8, -3.2), HOVER.clone()], false, 'centripetal');
  const outP = new THREE.CatmullRomCurve3([HOVER.clone(), new THREE.Vector3(-0.35, 1.25, -0.6), new THREE.Vector3(-1.5, 2.0, 2.8), new THREE.Vector3(-4.2, 3.6, 7.5)], false, 'centripetal');
  const T1 = 2.25, T2 = 2.95, ease = x => 1 - Math.pow(1 - x, 2.4), easeIn = x => x * x * (0.6 + 0.4 * x), sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const tilt = new THREE.Group(); B.root.add(tilt); tilt.add(B.model);
  const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), lw = new THREE.Vector3(), lq = new THREE.Quaternion(); let released = false, phase = 0, lastT = 0; const letterHome = B.letter.position.clone();
  // battement : fréquence et amplitude selon le moment du vol
  const beat = t => t < 1.0 ? [3.4, 0.8] : t < 1.75 ? [1.2, 0.16 + 0.64 * (1 - sm(1.0, 1.2, t)) + 0.5 * sm(1.6, 1.75, t)] : t < T2 ? [5.6, 1.0] : [4.6, 0.95];
  function pose(t) {
    // phase intégrée par petits pas : déterministe, y compris quand on saute dans le temps (essais)
    if (t < lastT) { phase = 0; lastT = 0; } for (let s = lastT; s < t; s += 1 / 120) phase += Math.PI * 2 * beat(s)[0] / 120; lastT = t;
    const [, amp] = beat(t), s = Math.sin(phase), c = Math.cos(phase), flare = sm(1.85, 2.3, t) * (1 - sm(T2 - 0.1, T2 + 0.35, t));
    if (t <= T1) { const u = ease(t / T1); inP.getPoint(u, tmp); inP.getTangent(Math.min(0.999, u), tan); }
    else if (t < T2) { tmp.copy(HOVER); tmp.y += 0.07 * Math.sin((t - T1) * 9) - 0.05 * sm(T1, T2, t); tan.set(0, 0.05, 1); }
    else { const u = easeIn(Math.min(1, (t - T2) / (TOTAL - T2))); outP.getPoint(u, tmp); outP.getTangent(Math.min(0.999, Math.max(0.02, u)), tan); }
    B.root.position.copy(tmp); B.root.lookAt(tmp.x + tan.x, tmp.y + tan.y, tmp.z + tan.z);
    tilt.rotation.set(-flare * 0.95, 0, t < T1 ? -0.5 * Math.sin(t / T1 * Math.PI * 1.6) * (1 - flare) : t >= T2 ? 0.55 * sm(T2, T2 + 0.5, t) : 0);
    B.model.position.y = -0.06 * amp * s;
    for (const w of B.wings) {
      w.arm.rotation.set(0.28 * amp * c - flare * 0.35, flare * 0.3, 0.12 + amp * (0.18 + 0.82 * s) * 0.95, 'ZYX');
      w.hand.rotation.set(0.2 * amp * c, -0.2 - 0.42 * amp * Math.max(0, c) + flare * 0.25, -0.12 + amp * 0.78 * Math.sin(phase - 1.05), 'ZYX');
      w.prim.forEach((f, j) => { f.rotation.x = -0.1 * amp * c * (j / 9) + flare * 0.12 * (j / 9); });   // les primaires se vrillent et s'écartent au cabré
    }
    const spread = 0.045 + 0.1 * flare + 0.02 * amp; B.tf.forEach((f, i) => { f.rotation.y = -(i - 4) * spread; }); B.tail.rotation.x = 0.1 + flare * 0.55 - 0.08 * amp * s;
    B.head.rotation.x = flare * 0.75 + 0.05 * amp * s; B.legs.rotation.x = 0.9 * (1 - flare) * (released ? 1 : 0.25) - flare * 0.5;
    glow.material.opacity = 0.75 * sm(1.5, 2.4, t) * (1 - sm(3.0, 3.9, t));
    // le pli : pendu aux serres, puis lâché ; il tombe en tournoyant vers le joueur et s'efface quand la lettre de l'écran prend le relais
    if (t < DROP) { if (released) { tilt.children[0].add(B.letter); B.letter.position.copy(letterHome); B.letter.scale.setScalar(1); released = false; } B.letter.rotation.set(0.25 * flare - 0.2 * (1 - flare) + 0.1 * amp * c, 0, 0.12 * Math.sin(phase * 0.5)); B.page.material.forEach(m => { m.opacity = 1; }); B.seal.material.opacity = 1; B.letter.visible = true; }
    else {
      if (!released) { B.letter.getWorldPosition(lw); B.letter.getWorldQuaternion(lq); scene.attach(B.letter); B.letter.userData.p0 = lw.clone(); B.letter.userData.q0 = lq.clone(); released = true; }
      const k = Math.min(1, (t - DROP) / 0.8), e = k * k * (3 - 2 * k), p0 = B.letter.userData.p0;
      B.letter.position.set(p0.x * (1 - e) + 0.0 * e + 0.25 * Math.sin(k * Math.PI * 2) * (1 - k), p0.y * (1 - e) + (-0.02) * e + 0.3 * Math.sin(k * Math.PI) * (1 - k), p0.z * (1 - e) + 2.6 * e);
      B.letter.quaternion.copy(B.letter.userData.q0).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.12)), e); B.letter.rotateY((1 - e) * Math.PI * 2 * 1.0); B.letter.rotateZ(Math.sin(k * 9) * 0.25 * (1 - k));
      B.letter.scale.setScalar(1.08 * (1 + 0.35 * e)); const o = 1 - sm(0.72, 1, k); B.page.material.forEach(m => { m.opacity = o; }); B.seal.material.opacity = o; B.letter.visible = o > 0.01;
    }
    loose.forEach((L, i) => { const a = t - (2.1 + i * 0.09); if (a < 0 || a > 2.2) { L.f.visible = false; return; } L.f.visible = true;
      L.f.position.set(HOVER.x + (i - 2) * 0.22 + L.vx * a + 0.18 * Math.sin(a * 3 + L.ph), HOVER.y - 0.1 - 0.75 * a + 0.05 * Math.sin(a * 5 + L.ph), HOVER.z + 0.3 + L.vz * a); L.f.rotation.set(a * L.sp, a * 1.3 + L.ph, Math.sin(a * 4 + L.ph) * 0.9); L.f.material.opacity = Math.min(1, a * 6) * (1 - sm(1.5, 2.2, a)); });
  }
  const renderAt = t => { pose(Math.max(0, Math.min(TOTAL, t))); R.render(scene, cam); };
  let raf = 0, dead = false;
  const stop = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); try { R.forceContextLoss(); } catch (e) { /* déjà perdu */ } cv.remove(); };
  const fit = () => { if (dead) return; R.setSize(W(), H(), false); cam.aspect = W() / H(); cam.updateProjectionMatrix(); };
  addEventListener('resize', fit);
  const done = new Promise(res => {
    if (opt.manual) return res();
    const t0 = performance.now(); const tick = now => { if (dead) return res(); const t = Math.max(0, (now - t0) / 1000); if (t >= TOTAL || !cv.isConnected) { stop(); return res(); } renderAt(t); raf = requestAnimationFrame(tick); };
    renderAt(0); raf = requestAnimationFrame(tick);
  });
  return { done, stop, renderAt };
}
