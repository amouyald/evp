// Le boulier des rumeurs (onglet Quiz) : un globe de verre monté sur un axe, plein de boules laquées.
// On le fait tourner, une trappe s'ouvre, une boule tombe dans la rigole de laiton, vient jusqu'à l'œil,
// s'ouvre, et le billet qu'elle contenait se déplie : on y lit la rumeur.
// Fichier à part, chargé seulement à l'onglet Quiz : si la 3D ne se charge pas, le quiz garde son tirage simple.
import * as THREE from './vendor/three.module.min.js';

const BR = 0.165, N = 18, RI = 1 - 0.03 - BR;   // rayon d'une boule, effectif, rayon utile du globe (rayon 1)
const G = 12, W_SPIN = 3.2;                      // pesanteur et vitesse du globe : juste sous le seuil où les boules resteraient collées à la paroi
const PAL = [0xa51f30, 0xe0ac32, 0x24497a, 0xf1e7d2];
const PW = 0.8, PH = 0.64;                       // un quart du billet : il est plus large que haut, comme le cadre du dessin (5 sur 4)
const FOLD = Math.PI * 0.985;
const TAN = Math.tan(Math.PI / 12);               // demi-angle de vue de la caméra (30° en tout)
const GUT = z => -1.22 - 0.12 * ((z + 0.12) / 1.14) - 0.035;   // hauteur du centre d'une boule posée dans la rigole
const REST = new THREE.Vector3(0, GUT(1.02), 1.02);
const ease = u => u * u * (3 - 2 * u), eout = u => 1 - (1 - u) * (1 - u), ein = u => u * u, sat = u => Math.min(1, Math.max(0, u));
const seg = (u, a, b) => sat((u - a) / (b - a));

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function woodTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#4b2a15'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const y = r() * 512, k = r(); g.strokeStyle = k < 0.5 ? `rgba(20,8,2,${0.10 + r() * 0.22})` : `rgba(150,92,46,${0.06 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath(); g.moveTo(0, y); const a = 2 + r() * 7, f = 0.006 + r() * 0.012, p = r() * 6;
    for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * a); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

function blobTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(0.62, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Le billet : un parchemin plié en quatre. `slip` = { t: la question, a: la réponse à attribuer (facultative) }.
function drawSheet(c, slip) {
  const W = c.width, H = c.height, g = c.getContext('2d'), r = rng(7);
  const bg = g.createRadialGradient(W / 2, H / 2, W * 0.15, W / 2, H / 2, W * 0.78); bg.addColorStop(0, '#f6e9c8'); bg.addColorStop(0.7, '#ecd9ae'); bg.addColorStop(1, '#cfae75');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,60,20' : '255,250,235'},${r() * 0.07})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(120,85,40,${0.04 + r() * 0.06})`; g.lineWidth = 1; const x = r() * W, y = r() * H, a = r() * 6.3, l = 20 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 5; i++) { const x = r() * W, y = r() * H, s = 40 + r() * 90, st = g.createRadialGradient(x, y, 0, x, y, s); st.addColorStop(0, 'rgba(150,105,50,.10)'); st.addColorStop(1, 'rgba(150,105,50,0)'); g.fillStyle = st; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  // les deux plis
  for (const [x0, y0, x1, y1] of [[W / 2, 0, W / 2, H], [0, H / 2, W, H / 2]]) {
    const v = x0 === x1; for (const [o, col] of [[-2, 'rgba(90,60,25,.22)'], [1.5, 'rgba(255,252,240,.5)']]) { g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 + (v ? o : 0), y0 + (v ? 0 : o)); g.lineTo(x1 + (v ? o : 0), y1 + (v ? 0 : o)); g.stroke(); }
  }
  // l'ombre de chaque pli : un quart un peu plus sombre le long de la pliure, comme un papier qui a gardé sa forme
  for (const [x, y, w, h, dx, dy] of [[0, 0, W / 2, H / 2, 1, 1], [W / 2, 0, W / 2, H / 2, -1, 1], [0, H / 2, W / 2, H / 2, 1, -1], [W / 2, H / 2, W / 2, H / 2, -1, -1]]) {
    const gx = g.createLinearGradient(dx > 0 ? x + w : x, 0, dx > 0 ? x + w - 90 : x + 90, 0); gx.addColorStop(0, `rgba(70,45,15,${dx > 0 ? 0.16 : 0.05})`); gx.addColorStop(1, 'rgba(70,45,15,0)'); g.fillStyle = gx; g.fillRect(x, y, w, h);
    const gy = g.createLinearGradient(0, dy > 0 ? y + h : y, 0, dy > 0 ? y + h - 90 : y + 90); gy.addColorStop(0, `rgba(70,45,15,${dy > 0 ? 0.05 : 0.16})`); gy.addColorStop(1, 'rgba(70,45,15,0)'); g.fillStyle = gy; g.fillRect(x, y, w, h);
  }
  // les bords : brunis, puis déchirés à la main (la découpe est la même au recto et au verso)
  const eg = g.createLinearGradient(0, 0, 0, H); eg.addColorStop(0, 'rgba(120,80,30,.28)'); eg.addColorStop(0.05, 'rgba(120,80,30,0)'); eg.addColorStop(0.95, 'rgba(120,80,30,0)'); eg.addColorStop(1, 'rgba(120,80,30,.3)'); g.fillStyle = eg; g.fillRect(0, 0, W, H);
  const eh = g.createLinearGradient(0, 0, W, 0); eh.addColorStop(0, 'rgba(120,80,30,.28)'); eh.addColorStop(0.05, 'rgba(120,80,30,0)'); eh.addColorStop(0.95, 'rgba(120,80,30,0)'); eh.addColorStop(1, 'rgba(120,80,30,.3)'); g.fillStyle = eh; g.fillRect(0, 0, W, H);
  const e = rng(3), k = W / 1024; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  const tear = (n, at) => { let d = 7; g.beginPath(); at(0, -30 * k); for (let i = 0; i <= n; i++) { d = Math.min(13, Math.max(3, d + (e() - 0.5) * 5.5)); at(i / n, (d + (e() < 0.04 ? 7 : 0)) * k); } at(1, -30 * k); g.closePath(); g.fill(); };
  tear(150, (u, d) => g.lineTo(u * W, d)); tear(150, (u, d) => g.lineTo(u * W, H - d)); tear(160, (u, d) => g.lineTo(d, u * H)); tear(160, (u, d) => g.lineTo(W - d, u * H)); g.restore();
  if (!slip) return;
  const ink = '#3a2412', F = (px, fam, st = '') => `${st} ${px}px ${fam}`.trim(), SER = "'Cormorant Garamond', Georgia, serif", TIT = "'Cinzel Decorative', Fraunces, Georgia, serif";
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#7a1c29'; g.font = F(60, TIT, '700'); g.fillText('Rumeur', W / 2, 112);
  g.strokeStyle = 'rgba(122,28,41,.7)'; g.lineWidth = 2; const tw = g.measureText('Rumeur').width / 2 + 26;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * tw, 114); g.lineTo(W / 2 + s * (W * 0.40), 114); g.stroke(); g.beginPath(); g.arc(W / 2 + s * (tw + 2), 114, 4, 0, 6.3); g.fillStyle = '#7a1c29'; g.fill(); }
  const wrap = (txt, px, fam, st, maxW) => { g.font = F(px, fam, st); const out = []; let line = ''; for (const w of String(txt).trim().split(/ +/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; };
  const maxW = W * 0.82, ans = slip.a ? `«\u00a0${slip.a}\u00a0»` : '';
  let qp = ans ? 62 : 78, ap = 92, ql, al, total;
  for (let k = 0; k < 14; k++) {   // on réduit le corps jusqu'à ce que tout tienne
    ql = wrap(slip.t || '', qp, SER, 'italic 600', maxW); al = ans ? wrap(ans, ap, SER, 'italic 600', maxW) : [];
    total = ql.length * qp * 1.18 + (al.length ? 44 + al.length * ap * 1.12 : 0); if (total <= H * 0.345) break; qp *= 0.92; ap *= 0.92;
  }
  let y = H * 0.35 - total / 2 + qp * 0.59;   // le bas du billet reste libre : les quatre visages s'y posent (app.js, .qzvote)
  g.fillStyle = ink; g.font = F(qp, SER, 'italic 600'); for (const l of ql) { g.fillText(l, W / 2, y); y += qp * 1.18; }
  if (al.length) { y += 44 - qp * 0.59 + ap * 0.56; g.fillStyle = '#8f2331'; g.font = F(ap, SER, 'italic 600'); for (const l of al) { g.fillText(l, W / 2, y); y += ap * 1.12; } }
  // le cachet de cire
  const sx = W / 2, sy = H - 80, sr = 32; g.save(); g.shadowColor = 'rgba(40,10,5,.45)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, rr = sr * (1 + 0.07 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9)); g[i ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
  const wx = g.createRadialGradient(sx - 16, sy - 18, 4, sx, sy, sr * 1.1); wx.addColorStop(0, '#c8404f'); wx.addColorStop(0.6, '#8f2331'); wx.addColorStop(1, '#5c121c'); g.fillStyle = wx; g.fill(); g.restore();
  g.strokeStyle = 'rgba(60,10,16,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, sr * 0.72, 0, 6.3); g.stroke();
  g.fillStyle = 'rgba(60,10,16,.7)'; g.font = F(18, TIT, '700'); g.fillText('EVP', sx, sy + 2); g.fillStyle = 'rgba(255,190,190,.25)'; g.fillText('EVP', sx - 1, sy);
}

// Le voile prend exactement la couleur de la page : là où le dessin est transparent, il ne se voit pas, et la machine s'efface dans le fond.
function pageBg() { let c = ''; try { c = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); } catch (e) {} return new THREE.Color(/^#[0-9a-f]{6}$/i.test(c) ? c : '#0d1424'); }

// Un décor de studio, jamais affiché : il ne sert qu'aux reflets du verre, du laiton et de la laque.
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x0e0b0c, side: THREE.BackSide })));
  const panel = (w, h, c, k, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  panel(10, 10, 0xfff0d2, 9, [-10, 12, 9]);     // grande boîte à lumière, en haut à gauche
  panel(2.4, 15, 0xc4d6ff, 6, [15, 3, 3]);      // bandeau froid à droite
  panel(13, 4, 0xffffff, 3, [0, 15, -7]);       // plafonnier
  panel(7, 3.5, 0xff9a4a, 3.5, [-11, -6, 8]);   // lueur de bougie, en bas
  panel(1.6, 11, 0xfff4e0, 7, [5, 3, 17]);      // filet clair de face : le trait de lumière sur le verre
  panel(18, 6, 0x3a2a1c, 1.2, [0, -14, 0]);     // sol chaud
  return s;
}

const GLASS_V = `varying vec3 vN; varying vec3 vP;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`;
const GLASS_F = `uniform samplerCube env; uniform float k; uniform float flip; varying vec3 vN; varying vec3 vP;
void main(){
  vec3 N = normalize(vN) * flip, V = normalize(cameraPosition - vP);
  float f = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  vec3 e = textureCube(env, reflect(-V, N), 2.0).rgb;
  vec3 col = e * (0.028 + 0.97 * f) * k + vec3(0.55, 0.78, 0.82) * f * 0.05;
  float a = clamp(0.03 + f * 0.45 + dot(col, vec3(0.3333)) * 0.5, 0.0, 1.0);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createBoulier() {
  const canvas = document.createElement('canvas'); canvas.className = 'boulier3d';
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 60);
  cam.position.set(1.6, 0.72, 6.75); cam.lookAt(0, -0.4, 0.1); scene.add(cam);

  // --- reflets
  const st = studio(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(st, 0.03).texture; pm.dispose();
  const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(0.1, 100, crt).update(renderer, st);
  st.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  const key = new THREE.DirectionalLight(0xfff0dc, 2.0); key.position.set(-3, 5, 4); scene.add(key, new THREE.HemisphereLight(0x93a6cc, 0x2a1c12, 0.4));

  // --- matières
  const wood = woodTex();
  const mWood = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.22 });
  const mBrass = new THREE.MeshStandardMaterial({ color: 0xd3a84c, metalness: 1, roughness: 0.22 });
  const mBrassIn = new THREE.MeshStandardMaterial({ color: 0xd9b45c, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  const glass = (flip, k) => new THREE.ShaderMaterial({ uniforms: { env: { value: crt.texture }, k: { value: k }, flip: { value: flip } }, vertexShader: GLASS_V, fragmentShader: GLASS_F, transparent: true, premultipliedAlpha: true, depthWrite: false, side: flip < 0 ? THREE.BackSide : THREE.FrontSide });
  const mBall = new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });

  // --- le socle
  const M = (geo, mat, parent = scene) => { const m = new THREE.Mesh(geo, mat); parent.add(m); return m; };
  const lathe = (pts, mat, parent, n = 64) => M(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), mat, parent);
  const base = lathe([[0, -1.84], [1.6, -1.84], [1.66, -1.8], [1.66, -1.72], [1.6, -1.67], [1.52, -1.62], [1.48, -1.55], [1.44, -1.52], [0, -1.52]], mWood);
  base.scale.z = 0.94; wood.repeat.set(3, 1);
  const inlay = M(new THREE.TorusGeometry(1.665, 0.022, 10, 80), mBrass); inlay.rotation.x = Math.PI / 2; inlay.position.y = -1.76; inlay.scale.y = 0.94;
  const blob = M(new THREE.PlaneGeometry(4.3, 3.5), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = -1.845;
  // les deux colonnes tournées qui portent l'axe
  for (const sx of [-1, 1]) {
    const col = lathe([[0, -1.52], [0.2, -1.52], [0.2, -1.46], [0.13, -1.42], [0.1, -1.3], [0.075, -1.0], [0.07, -0.55], [0.1, -0.36], [0.115, -0.3], [0.08, -0.26], [0.075, -0.2], [0.13, -0.16], [0.13, 0.13], [0.1, 0.17], [0, 0.17]], mWood, scene, 28);
    col.position.x = sx * 1.27;
    const ring = M(new THREE.TorusGeometry(0.135, 0.018, 8, 28), mBrass); ring.rotation.x = Math.PI / 2; ring.position.set(sx * 1.27, -0.33, 0);
    const foot = M(new THREE.TorusGeometry(0.205, 0.02, 8, 28), mBrass); foot.rotation.x = Math.PI / 2; foot.position.set(sx * 1.27, -1.49, 0);
    const cap = M(new THREE.CylinderGeometry(0.07, 0.07, 0.31, 24), mBrass); cap.rotation.z = Math.PI / 2; cap.position.set(sx * 1.27, 0, 0);
  }
  // la rigole de laiton et sa coupelle
  const gut = M(new THREE.CylinderGeometry(0.2, 0.2, 1.146, 28, 1, true, -Math.PI / 2, Math.PI), mBrassIn);
  gut.rotation.x = Math.PI / 2 + Math.atan2(0.12, 1.14); gut.position.set(0, -1.28, 0.45);
  M(new THREE.SphereGeometry(0.2, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mBrassIn).position.set(0, -1.34, 1.02);
  const lip = M(new THREE.TorusGeometry(0.2, 0.016, 8, 32), mBrass); lip.rotation.x = Math.PI / 2; lip.position.set(0, -1.34, 1.02);
  for (const [z, h] of [[-0.02, 0.1], [0.3, 0.07]]) M(new THREE.CylinderGeometry(0.035, 0.055, h, 14), mBrass).position.set(0, -1.52 + h / 2, z);

  // --- le globe (tourne autour de l'axe des x) : verre, méridiens de laiton, deux trappes, manivelle
  const globe = new THREE.Group(); scene.add(globe);
  const gGlass = new THREE.SphereGeometry(1, 64, 40);
  const back = M(gGlass, glass(-1, 0.55), globe), front = M(gGlass, glass(1, 1.0), globe); back.renderOrder = 1; front.renderOrder = 3;
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const rib = M(new THREE.TorusGeometry(1.004, 0.02, 10, 96), mBrass, globe); rib.rotation.set(a, 0, 0); }
  for (const sx of [-1, 1]) { const hub = lathe([[0, 0], [0.2, 0], [0.2, 0.02], [0.12, 0.06], [0.07, 0.1], [0.07, 0.16], [0, 0.16]], mBrass, globe, 28); hub.rotation.z = -sx * Math.PI / 2; hub.position.x = sx * 0.975; }
  const doors = [-1, 1].map(sy => {   // la trappe du bas (sy = -1 quand l'angle du globe est un multiple de 2π) et celle d'en face
    const g = new THREE.Group(); g.rotation.x = sy < 0 ? Math.PI : 0; globe.add(g);          // repère local : la trappe est au pôle +y
    const rim = M(new THREE.TorusGeometry(0.262, 0.024, 10, 44), mBrass, g); rim.rotation.x = Math.PI / 2; rim.position.y = Math.sqrt(1 - 0.262 * 0.262);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.966, 0.25); g.add(hinge);   // la charnière se retrouve côté fond quand la trappe est en bas
    M(new THREE.SphereGeometry(1.006, 32, 8, 0, Math.PI * 2, 0, Math.asin(0.25)), mBrass, hinge).position.set(0, -0.966, -0.25);
    M(new THREE.SphereGeometry(0.035, 12, 8), mBrass, hinge).position.set(0, 0.045, -0.25);
    return { hinge, dir: 1 };
  });
  const crank = new THREE.Group(); crank.position.x = 1.44; globe.add(crank);
  M(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 16), mBrass, crank).rotation.z = Math.PI / 2;
  const arm = M(new THREE.BoxGeometry(0.035, 0.46, 0.07), mBrass, crank); arm.position.set(0.03, 0.2, 0);
  const grip = lathe([[0, 0], [0.04, 0], [0.058, 0.05], [0.062, 0.14], [0.045, 0.22], [0.03, 0.24], [0, 0.24]], mWood, crank, 18); grip.rotation.z = -Math.PI / 2; grip.position.set(0.05, 0.4, 0);

  // --- les boules
  const gBall = new THREE.SphereGeometry(BR, 28, 18), gBand = new THREE.TorusGeometry(BR * 1.004, 0.011, 6, 36); gBand.rotateX(Math.PI / 2);
  const balls = new THREE.InstancedMesh(gBall, mBall, N), bands = new THREE.InstancedMesh(gBand, mBrass, N); balls.renderOrder = bands.renderOrder = 2; balls.frustumCulled = bands.frustumCulled = false; scene.add(balls, bands);
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), quat = [], alive = new Uint8Array(N).fill(1), col = new THREE.Color();
  const r0 = rng(29);
  for (let i = 0; i < N; i++) {
    let ok = false; while (!ok) { const x = (r0() * 2 - 1) * 0.7, y = (r0() * 2 - 1) * 0.7, z = (r0() * 2 - 1) * 0.7; if (x * x + y * y + z * z > 0.5) continue; ok = true; for (let j = 0; j < i; j++) { const dx = pos[j * 3] - x, dy = pos[j * 3 + 1] - y, dz = pos[j * 3 + 2] - z; if (dx * dx + dy * dy + dz * dz < 4 * BR * BR) ok = false; } if (ok) pos.set([x, y, z], i * 3); }
    quat.push(new THREE.Quaternion().setFromEuler(new THREE.Euler(r0() * 6, r0() * 6, r0() * 6))); balls.setColorAt(i, col.setHex(PAL[i % 4]));
  }
  balls.instanceColor.needsUpdate = true;
  const dq = new THREE.Quaternion(), ax = new THREE.Vector3();
  let energy = 0;
  function step(h, w, lively) {
    for (let i = 0; i < N; i++) {
      if (!alive[i]) continue; const k = i * 3;
      vel[k + 1] -= G * h; pos[k] += vel[k] * h; pos[k + 1] += vel[k + 1] * h; pos[k + 2] += vel[k + 2] * h;
      const d = Math.hypot(pos[k], pos[k + 1], pos[k + 2]);
      if (d > RI) {
        const nx = pos[k] / d, ny = pos[k + 1] / d, nz = pos[k + 2] / d; pos[k] = nx * RI; pos[k + 1] = ny * RI; pos[k + 2] = nz * RI;
        const vn = vel[k] * nx + vel[k + 1] * ny + vel[k + 2] * nz; if (vn > 0) { const j = (vn > 0.5 ? 1.42 : 1) * vn; vel[k] -= j * nx; vel[k + 1] -= j * ny; vel[k + 2] -= j * nz; }
        // la paroi entraîne la boule : vitesse de la paroi = (w, 0, 0) × p
        let rx = -vel[k], ry = -w * pos[k + 2] - vel[k + 1], rz = w * pos[k + 1] - vel[k + 2]; const rn = rx * nx + ry * ny + rz * nz; rx -= rn * nx; ry -= rn * ny; rz -= rn * nz;
        const mu = 1 - Math.exp(-h * 9); vel[k] += rx * mu; vel[k + 1] += ry * mu; vel[k + 2] += rz * mu;
        if (lively && Math.random() < h * 2.2) { const s = 1.6 + Math.random() * 2.6; vel[k] += -nx * s + (Math.random() - 0.5) * 1.6; vel[k + 1] += -ny * s; vel[k + 2] += -nz * s + (Math.random() - 0.5) * 1.2; }
      }
    }
    for (let it = 0; it < 2; it++) for (let i = 0; i < N; i++) {
      if (!alive[i]) continue; const a = i * 3;
      for (let j = i + 1; j < N; j++) {
        if (!alive[j]) continue; const b = j * 3, dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= 4 * BR * BR || d2 < 1e-9) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, ov = (2 * BR - d) * 0.5;
        pos[a] -= nx * ov; pos[a + 1] -= ny * ov; pos[a + 2] -= nz * ov; pos[b] += nx * ov; pos[b + 1] += ny * ov; pos[b + 2] += nz * ov;
        const rv = (vel[b] - vel[a]) * nx + (vel[b + 1] - vel[a + 1]) * ny + (vel[b + 2] - vel[a + 2]) * nz;
        if (rv < 0) { const j2 = -(rv < -0.6 ? 1.5 : 1) * rv * 0.5; vel[a] -= nx * j2; vel[a + 1] -= ny * j2; vel[a + 2] -= nz * j2; vel[b] += nx * j2; vel[b + 1] += ny * j2; vel[b + 2] += nz * j2; }
      }
    }
    energy = 0; const calm = !lively && Math.abs(w) < 0.3, damp = 1 - h * (calm ? 2.2 : 0.3);
    for (let i = 0; i < N; i++) {
      if (!alive[i]) continue; const k = i * 3; vel[k] *= damp; vel[k + 1] *= damp; vel[k + 2] *= damp;
      const sp = Math.hypot(vel[k], vel[k + 1], vel[k + 2]); energy += sp * sp;
      if (sp > 0.02) { ax.set(vel[k + 2], 0, -vel[k]); const al = ax.length(); if (al > 1e-4) { dq.setFromAxisAngle(ax.multiplyScalar(1 / al), al * h / BR * 0.85); quat[i].premultiply(dq); } }
    }
  }
  for (let i = 0; i < 900; i++) step(1 / 180, 0, false);   // les boules sont déjà au fond quand le globe apparaît
  const dum = new THREE.Object3D();
  function writeBalls() {
    for (let i = 0; i < N; i++) { dum.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); dum.quaternion.copy(quat[i]); dum.scale.setScalar(alive[i] ? 1 : 0.0001); dum.updateMatrix(); balls.setMatrixAt(i, dum.matrix); bands.setMatrixAt(i, dum.matrix); }
    balls.instanceMatrix.needsUpdate = bands.instanceMatrix.needsUpdate = true;
  }

  // --- la boule tirée : deux coques, une charnière, un intérieur sombre
  const hero = new THREE.Group(); hero.visible = false; scene.add(hero);
  const mHero = new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 }), mHeroIn = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.BackSide });
  const gLow = new THREE.SphereGeometry(BR, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), gUp = new THREE.SphereGeometry(BR, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  M(gLow, mHero, hero); M(new THREE.SphereGeometry(BR * 0.97, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mHeroIn, hero); M(gBand, mBrass, hero);
  const lid = new THREE.Group(); lid.position.set(0, 0, -BR); hero.add(lid);
  M(gUp, mHero, lid).position.z = BR; M(new THREE.SphereGeometry(BR * 0.97, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mHeroIn, lid).position.z = BR;

  // --- le billet plié en quatre : A (haut gauche) porte B (haut droit) et C (bas gauche) ; B porte D (bas droit)
  const sheetC = document.createElement('canvas'); sheetC.width = 1280; sheetC.height = 1024; drawSheet(sheetC, null);
  const backC = document.createElement('canvas'); backC.width = 640; backC.height = 512; drawSheet(backC, null);
  const tSheet = new THREE.CanvasTexture(sheetC), tBack = new THREE.CanvasTexture(backC); tSheet.colorSpace = tBack.colorSpace = THREE.SRGBColorSpace; tSheet.anisotropy = 8;
  const mFace = new THREE.MeshStandardMaterial({ map: tSheet, emissiveMap: tSheet, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.92, envMapIntensity: 0.5, alphaTest: 0.5 });
  const mBack = new THREE.MeshStandardMaterial({ map: tBack, emissiveMap: tBack, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.92, envMapIntensity: 0.5, alphaTest: 0.5, side: THREE.BackSide });
  const quad = (x0, y0, u0, v0, parent) => {
    const g = new THREE.PlaneGeometry(PW, PH, 6, 6); g.translate(x0 + PW / 2, y0 + PH / 2, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * 0.5, v0 + uv.getY(i) * 0.5);
    const p = new THREE.Group(); parent.add(p); M(g, mFace, p); M(g, mBack, p); return p;
  };
  const paper = new THREE.Group(); paper.visible = false; scene.add(paper);
  const sheet = new THREE.Group(); paper.add(sheet);
  const qA = quad(-PW, 0, 0, 0.5, sheet), qB = quad(0, 0, 0.5, 0.5, qA), qC = quad(-PW, -PH, 0, 0, qA), qD = quad(0, -PH, 0.5, 0, qB);
  const setFold = (bottom, side) => { qC.rotation.x = qD.rotation.x = -FOLD * bottom; qB.rotation.y = FOLD * side; sheet.position.set(PW / 2 * side, -PH / 2 * bottom, 0); };
  setFold(1, 1);
  // le voile qui éteint la machine derrière le billet
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: pageBg(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.position.z = -3.75; veil.renderOrder = 5; veil.visible = false; cam.add(veil);

  // --- la mise en scène
  let phase = 'idle', pt = 0, ang = 0, w = 0, spinT = 0, speed = 1, pending = null, raf = 0, last = 0, chosen = -1, brake = null, alignLeft = 0, dirty = true, host = null, quiet = 0;
  try { document.fonts.load("italic 600 40px 'Cormorant Garamond'"); document.fonts.load("700 40px 'Cinzel Decorative'"); } catch (e) {}   // les deux écritures du billet, prêtes avant le premier tirage
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), qT = new THREE.Quaternion(), qR = new THREE.Quaternion();
  // Distance de lecture : le billet ouvert remplit le cadre (96 % de la hauteur ou de la largeur, selon ce qui limite).
  const readZ = () => -Math.max(PH / (0.96 * TAN), PW / (0.965 * TAN * cam.aspect));
  const camPt = (x, y, z, out) => out.set(x, y, z).applyMatrix4(cam.matrixWorld);
  const go = p => { phase = p; pt = 0; };
  const done = () => { const p = pending; pending = null; speed = 1; if (p) p.ok(); };
  function doorAngle(a) { for (const d of doors) d.hinge.rotation.x = 0; const k = Math.round(ang / Math.PI), d = doors[((k % 2) + 2) % 2]; d.hinge.rotation.x = d.dir * a; }

  function tick(dt) {
    pt += dt; let lively = false;
    if (phase === 'spin' || phase === 'align') {
      w += (W_SPIN - w) * Math.min(1, dt * 4.5); ang += w * dt; spinT += dt; lively = true;
      if (phase === 'spin' && pending && spinT >= (calm ? 0.5 : 1.25) && w > W_SPIN * 0.93) { let d = Math.PI - (((ang % Math.PI) + Math.PI) % Math.PI); if (d < 0.9) d += Math.PI; alignLeft = d - 0.9; go('align'); }
      else if (phase === 'align') { alignLeft -= w * dt; if (alignLeft <= 0) { const a1 = Math.round((ang + alignLeft + 0.9) / Math.PI) * Math.PI; brake = { a0: ang, d: a1 - ang, T: 2 * (a1 - ang) / w }; go('brake'); } }
    } else if (phase === 'brake') {
      const u = sat(pt / brake.T); ang = brake.a0 + brake.d * eout(u); w = 2 * brake.d / brake.T * (1 - u);
      if (u >= 1) { w = 0; if (pending && pending.slip) go('door'); else go('settle'); }
    } else if (phase === 'settle') { if (pt > 0.5) { go('idle'); done(); }
    } else if (phase === 'door') {
      doorAngle(1.45 * ease(sat(pt / 0.26)));
      if (pt >= 0.34) {   // la boule la plus proche de la trappe
        let best = -1, bd = 9; for (let i = 0; i < N; i++) { const d = Math.hypot(pos[i * 3], pos[i * 3 + 1] + RI, pos[i * 3 + 2]); if (d < bd) { bd = d; best = i; } }
        chosen = best; alive[best] = 0; p0.set(pos[best * 3], pos[best * 3 + 1], pos[best * 3 + 2]); q0.copy(quat[best]);
        col.setHex(PAL[best % 4]); mHero.color.copy(col); mHeroIn.color.copy(col).multiplyScalar(0.3);
        hero.position.copy(p0); hero.quaternion.copy(q0); hero.scale.setScalar(1); hero.visible = true; lid.rotation.x = 0; go('drop');
      }
    } else if (phase === 'drop') {
      const u = sat(pt / 0.36);
      if (u < 0.4) hero.position.lerpVectors(p0, v1.set(0, -0.88, 0), ease(u / 0.4));
      else hero.position.set(0, -0.88 + (GUT(0) + 0.88) * ein((u - 0.4) / 0.6), 0);
      if (u >= 1) go('roll');
    } else if (phase === 'roll') {
      const u = sat(pt / 0.62), e = u < 0.82 ? 1.04 * Math.sin(u / 0.82 * Math.PI / 2) : 1.04 - 0.04 * ease((u - 0.82) / 0.18), z = REST.z * e;
      const bounce = u < 0.3 ? Math.abs(Math.sin(u / 0.3 * Math.PI)) * 0.035 * (1 - u / 0.3) : 0;
      const dz = z - hero.position.z; hero.position.set(0, GUT(Math.min(z, REST.z)) + bounce, z); dq.setFromAxisAngle(ax.set(1, 0, 0), dz / BR); hero.quaternion.premultiply(dq);
      doorAngle(1.45 * (1 - ease(seg(u, 0.25, 0.8))));
      if (u >= 1) { doorAngle(0); p0.copy(hero.position); q0.copy(hero.quaternion); go('lift'); }
    } else if (phase === 'lift') {
      const u = sat((pt - 0.06) / 0.56), e = ease(u);
      camPt(0, -0.42, -3.15, v1); v2.lerpVectors(p0, v1, 0.5); v2.y += 0.75;
      hero.position.set((1 - e) * (1 - e) * p0.x + 2 * e * (1 - e) * v2.x + e * e * v1.x, (1 - e) * (1 - e) * p0.y + 2 * e * (1 - e) * v2.y + e * e * v1.y, (1 - e) * (1 - e) * p0.z + 2 * e * (1 - e) * v2.z + e * e * v1.z);
      qT.copy(cam.quaternion).multiply(dq.setFromAxisAngle(ax.set(1, 0, 0), 0.5)); hero.quaternion.slerpQuaternions(q0, qT, e);
      veil.visible = true; veil.material.opacity = 0.82 * ease(seg(u, 0.45, 1));
      if (u >= 1) { p0.copy(hero.position); go('open'); }
    } else if (phase === 'open') {
      const u = sat(pt / 0.42); lid.rotation.x = -2.05 * (u < 0.8 ? eout(u / 0.8) * 1.06 : 1.06 - 0.06 * ease((u - 0.8) / 0.2));
      paper.visible = u > 0.25; setFold(1, 1); paper.scale.setScalar(0.2); paper.quaternion.copy(hero.quaternion);
      paper.position.copy(p0).add(v1.set(0, 0.02 + 0.2 * ease(seg(u, 0.25, 1)), 0).applyQuaternion(hero.quaternion));
      if (u >= 1) { q0.copy(paper.quaternion); v2.copy(paper.position); go('unfold'); }
    } else if (phase === 'unfold') {
      const u = sat(pt / 0.95), e = ease(seg(u, 0, 0.6));
      camPt(0, 0.0, readZ(), v1); paper.position.lerpVectors(v2, v1, e); paper.position.y += Math.sin(e * Math.PI) * 0.1;
      qR.copy(cam.quaternion); paper.quaternion.slerpQuaternions(q0, qR, e); paper.scale.setScalar(0.2 + 0.8 * e);
      const b = seg(u, 0.22, 0.66), s = seg(u, 0.52, 1), over = x => x < 0.8 ? ease(x / 0.8) * 1.035 : 1.035 - 0.035 * ease((x - 0.8) / 0.2);
      setFold(Math.max(0.02, 1 - over(b)) , Math.max(0.03, 1 - over(s)));
      camPt(0, -1.25, -3.15, v1); hero.position.lerpVectors(p0, v1, ein(seg(u, 0.05, 0.6))); if (u > 0.6) hero.visible = false;
      if (u >= 1) { setFold(0.02, 0.03); go('hold'); }
    } else if (phase === 'hold') { if (pt >= 0.12) { go('done'); done(); }
    } else if (phase === 'idle' && Math.abs(w) > 0.02) { ang += w * dt; w *= Math.exp(-dt * 1.3); lively = Math.abs(w) > 1; }
    globe.rotation.x = ang;
    const n = Math.max(1, Math.min(6, Math.round(dt * 180))); for (let i = 0; i < n; i++) step(dt / n, w, lively);
    writeBalls();
  }
  function frame(now) {
    raf = 0; let left = Math.min(0.25, (now - last) / 1000 || 0.016) * speed; last = now;
    while (left > 1e-5) { const h = Math.min(0.022, left); tick(h); left -= h; }   // un téléphone lent saute des images, il ne ralentit pas le tirage
    renderer.render(scene, cam); dirty = false;
    const active = phase !== 'idle' && phase !== 'done', moving = energy > 0.004 || Math.abs(w) > 0.02;
    quiet = active || moving ? 0 : quiet + 1;
    if (active || quiet < 20) wake();   // une fois tout au repos, plus aucune image n'est calculée
  }
  function wake() { if (!raf && (canvas.isConnected || pending)) { if (!last || performance.now() - last > 200) last = performance.now() - 16; raf = requestAnimationFrame(frame); } }
  function resize() {
    if (!canvas.isConnected) return; const wpx = canvas.clientWidth || 320, hpx = canvas.clientHeight || wpx, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(wpx * dpr) || canvas.height !== Math.round(hpx * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(wpx, hpx, false); cam.aspect = wpx / hpx; cam.updateProjectionMatrix(); dirty = true; }
    cam.updateMatrixWorld(true); if (phase === 'done' && paper.visible) camPt(0, 0, readZ(), paper.position);
  }
  function reset() {
    if (chosen >= 0) { const k = chosen * 3; alive[chosen] = 1; pos.set([0, 0.35, 0], k); vel.set([0.3, 0, 0.2], k); chosen = -1; }
    hero.visible = paper.visible = veil.visible = false; veil.material.opacity = 0; lid.rotation.x = 0; setFold(1, 1); doorAngle(0); w = 0; spinT = 0; speed = 1; go('idle'); quiet = 0;
  }
  canvas.addEventListener('pointerdown', () => {
    if (phase === 'idle') { w = Math.max(w, 2.4); quiet = 0; wake(); }                       // un coup de manivelle, pour le plaisir
    else if (phase !== 'done' && phase !== 'spin') speed = 3;                                // un doigt pressé : la suite défile trois fois plus vite
  });
  window.addEventListener('resize', () => { resize(); if (dirty) { quiet = 0; wake(); } });
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { quiet = 0; wake(); });
  cam.updateMatrixWorld(true); writeBalls();

  return {
    el: canvas,
    get phase() { return phase; },
    // Pose le dessin dans la page.
    mount(h) { if (canvas.parentNode !== h) h.appendChild(canvas); host = h; resize(); quiet = 0; wake(); return host; },
    // Retour au repos après un tirage : le billet disparaît, la boule tirée retombe dans le globe.
    rest() { if (phase === 'done' && !pending) { reset(); quiet = 0; wake(); } },
    // Pose d'emblée le billet ouvert, sans tirage (question déjà tirée qui attend sa réponse, ou tirage interrompu).
    show(slip) {
      const p = pending; pending = null; if (p) p.ok(); reset(); drawSheet(sheetC, slip || { t: '' }); tSheet.needsUpdate = true; cam.updateMatrixWorld(true);
      camPt(0, 0, readZ(), paper.position); paper.quaternion.copy(cam.quaternion); paper.scale.setScalar(1); setFold(0.02, 0.03); paper.visible = veil.visible = true; veil.material.opacity = 0.82;
      go('done'); quiet = 0; wake();
    },
    spin() { if (phase !== 'idle' && phase !== 'done') return; reset(); spinT = 0; go('spin'); wake(); },
    // Arrête le globe, sort une boule et déplie le billet. Rend la main quand le billet a pu être lu.
    reveal(slip) { return new Promise(ok => { drawSheet(sheetC, slip || { t: '' }); tSheet.needsUpdate = true; pending = { slip: slip || { t: '' }, ok }; if (phase === 'idle' || phase === 'done') { reset(); go('spin'); } wake(); }); },
    // Arrête le globe sans rien tirer (plus d'écu, plus de question).
    stop() { return new Promise(ok => { pending = { slip: null, ok }; if (phase === 'idle' || phase === 'done') { pending = null; ok(); } wake(); }); },
  };
}
