// La Tapisserie de Tharoiseau : la frise du souvenir. Une scène brodée par moment du week-end, des arbres entrelacés entre elles,
// des bordures aux emblèmes des corporations. La scène en cours se brode sous nos yeux ; celles à venir ne sont encore que tracées à la craie.
import * as B from './broderie.js?v=5';
const W0 = B.WOOL, H0 = 440, BH = 48, GY = H0 - BH - 26, CAP = 84, TREE = 46, FIG = 1.25;   // FIG : les personnages remplissent le registre, comme à Bayeux

// ------------------------------------------------------------------ les dessins de chaque scène (coordonnées de la tapisserie, hauteur 440)
const hood = (g, x, gy, s) => {
  const p = new Path2D(); p.moveTo(x - 16 * s, gy); p.quadraticCurveTo(x - 14 * s, gy - 60 * s, x - 2 * s, gy - 88 * s); p.quadraticCurveTo(x + 10 * s, gy - 98 * s, x + 14 * s, gy - 80 * s); p.quadraticCurveTo(x + 18 * s, gy - 40 * s, x + 16 * s, gy); p.closePath();
  B.laid(g, p, W0.brown, { bb: [x - 20 * s, gy - 100 * s, x + 20 * s, gy], angle: 1.4 }); B.stem(g, p, W0.black, 1.6);
  const f = new Path2D(); f.ellipse(x + 6 * s, gy - 78 * s, 5 * s, 7 * s, 0, 0, 7); B.laid(g, f, W0.black, { bb: [x - 2 * s, gy - 88 * s, x + 14 * s, gy - 68 * s], couch: false });
  const a = new Path2D(); a.moveTo(x + 10 * s, gy - 62 * s); a.lineTo(x + 26 * s, gy - 82 * s); g.save(); g.strokeStyle = W0.brown; g.lineWidth = 5 * s; g.lineCap = 'round'; g.stroke(a); g.restore();
};
const flash = (g, x, y) => { g.save(); g.strokeStyle = W0.gold; g.lineWidth = 2.2; g.setLineDash([3, 1.5]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); g.stroke(); } g.restore(); };
const tun = h => B.CORPO[h] || W0.green;
export const DESSINS = {
  invitation: (g, w, F) => {   // David tend le lien : un parchemin scellé ; trois amis le reçoivent
    const D = F.cast.host; B.figure(g, 70, GY + 6, 1.3, { img: F.img.get(D.id), tunic: tun(D.h), legs: W0.blue, pose: 'point', dir: 1, crown: true, cape: W0.red });
    B.scroll(g, 140, GY - 120, 1.15, true);
    g.save(); g.strokeStyle = W0.gold; g.lineWidth = 1.4; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(160, GY - 120); g.quadraticCurveTo(220, GY - 175, 268, GY - 120); g.stroke(); g.restore();
    F.cast.reg.slice(1, 4).map((p, i) => [p, [205, 250, 292][i], [1.02, 0.96, 0.94][i]]).forEach(([p, x, s]) => { if (p) B.figure(g, x, GY + 8, s, { img: F.img.get(p.id), tunic: tun(p.h), legs: [W0.green, W0.ochre, W0.blue][Math.round(x) % 3], pose: 'cheer', dir: -1 }); });
  },
  pont: (g, w, F) => {
    B.castleMotif(g, 220, GY - 8, 1.12);
    const [D, M] = F.cast.ins;
    B.figure(g, 60, GY + 6, 1.3, { img: F.img.get(D.id), tunic: tun(D.h), legs: W0.blue, pose: 'walk', dir: 1, crown: true, cape: W0.red });
    B.figure(g, 112, GY + 8, 1.24, { img: F.img.get(M.id), tunic: tun(M.h), legs: W0.green, pose: 'walk', dir: 1 });
  },
  photo: (g, w, F) => {
    const [a, b] = (F.cast.p1.m || []).map(k => F.by.get(k.p));
    B.figure(g, w / 2 - 34, GY + 8, 1.32, { img: F.img.get(a.id), tunic: tun(a.h), legs: W0.green, pose: 'photo', dir: 1 });
    if (b) B.figure(g, w / 2 + 38, GY + 8, 1.32, { img: F.img.get(b.id), tunic: tun(b.h), legs: W0.ochre, pose: 'hug', dir: -1 });
    flash(g, w / 2 - 4, GY - 214);
    B.star(g, w / 2 + 120, GY - 150, 8, W0.gold); B.star(g, w / 2 - 120, GY - 120, 7, W0.cream);
  },
  orion: (g, w, F) => {
    const OR = [[-46, -8], [42, -16], [-17, 58], [0, 52], [17, 46], [-36, 120], [46, 126]], ox = w / 2 + 50, oy = 200;
    g.save(); g.strokeStyle = W0.cream; g.lineWidth = 1.3; g.setLineDash([3, 2]); g.beginPath(); for (const [a, b] of [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]]) { g.moveTo(ox + OR[a][0], oy + OR[a][1]); g.lineTo(ox + OR[b][0], oy + OR[b][1]); } g.stroke(); g.restore();
    for (let i = 2; i <= 4; i++) { const rg = g.createRadialGradient(ox + OR[i][0], oy + OR[i][1], 0, ox + OR[i][0], oy + OR[i][1], 24); rg.addColorStop(0, 'rgba(255,225,140,.5)'); rg.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = rg; g.fillRect(ox + OR[i][0] - 24, oy + OR[i][1] - 24, 48, 48); }
    OR.forEach(([a, b], i) => B.star(g, ox + a, oy + b, i >= 2 && i <= 4 ? 13 : 9, i >= 2 && i <= 4 ? W0.gold : W0.cream));
    const m = F.by.get(F.cast.ori.p); B.figure(g, 72, GY + 6, 1.36, { img: F.img.get(m.id), tunic: tun(m.h), legs: W0.ochre, pose: 'point', dir: 1 });
  },
  triche: (g, w, F) => {
    const X = w / 2 + 6, v = F.cast.tri;
    B.pilori(g, X, GY + 8, 1.4); B.figure(g, X - 2, GY + 8, 1.28, { img: F.img.get(v.id), tunic: tun(v.h), legs: W0.red, pose: 'bent', dir: 1 }); B.pilori(g, X, GY + 8, 1.4);
    hood(g, X - 120, GY + 8, 1.2); hood(g, X + 124, GY + 8, 1.15);
    B.tomato(g, X - 76, GY - 132, 8); B.tomato(g, X + 82, GY - 114, 7.5); B.splat(g, X - 18, GY - 60, 9); B.splat(g, X + 18, GY - 52, 7); B.splat(g, X + 2, GY + 14, 10);
    g.save(); g.strokeStyle = W0.red; g.lineWidth = 1.2; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(X - 94, GY - 92); g.quadraticCurveTo(X - 90, GY - 154, X - 76, GY - 132); g.moveTo(X + 100, GY - 92); g.quadraticCurveTo(X + 96, GY - 134, X + 82, GY - 114); g.stroke(); g.restore();
  },
  // scènes des prochains chapitres : esquisses à la craie
  defi: (g, w) => { B.figure(g, w / 2 - 50, GY + 8, 1.2, { tunic: W0.blue, legs: W0.ochre, pose: 'point', dir: 1 }); B.figure(g, w / 2 + 50, GY + 8, 1.2, { tunic: W0.red, legs: W0.green, pose: 'cheer', dir: -1 }); B.star(g, w / 2, GY - 160, 12, W0.gold); },
  cornichons: (g, w) => { B.jar(g, w / 2, GY + 4, 1.5); B.figure(g, w / 2 - 92, GY + 8, 1.1, { tunic: W0.violet, legs: W0.blue, pose: 'photo', dir: 1 }); B.figure(g, w / 2 + 92, GY + 8, 1.1, { tunic: W0.ochre, legs: W0.red, pose: 'cheer', dir: -1 }); },
  parchemins: (g, w) => { B.scroll(g, w / 2 + 40, GY - 50, 1.4, true); B.falconMotif(g, w / 2 + 20, GY - 170, 1.2, 0.6); B.figure(g, w / 2 - 70, GY + 8, 1.2, { tunic: W0.violet, legs: W0.ochre, pose: 'point', dir: 1 }); },
};

// ------------------------------------------------------------------ l'aiguille : acier poli, chas ouvert, dessinée une fois
const NEEDLE = (() => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 80; const g = c.getContext('2d'); g.scale(4, 4);   // 150 × 20, pointe en (146, 10), chas en (14, 10)
  const body = new Path2D(); body.moveTo(146, 10); body.bezierCurveTo(110, 8.6, 60, 7.4, 30, 7.3); body.quadraticCurveTo(5, 7, 5, 10); body.quadraticCurveTo(5, 13, 30, 12.7); body.bezierCurveTo(60, 12.6, 110, 11.4, 146, 10); body.closePath();
  const gr = g.createLinearGradient(0, 7, 0, 13); gr.addColorStop(0, '#5f646c'); gr.addColorStop(0.3, '#f7f9fb'); gr.addColorStop(0.55, '#aeb4bc'); gr.addColorStop(1, '#4b5058');
  g.fillStyle = gr; g.fill(body); g.strokeStyle = 'rgba(30,30,36,.6)'; g.lineWidth = 0.45; g.stroke(body);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(15, 10, 6.5, 1.05, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(26, 8.5); g.bezierCurveTo(60, 8.4, 100, 9.1, 138, 9.8); g.stroke();
  return c;
})();
const NSH = (() => { const c = document.createElement('canvas'); c.width = 600; c.height = 80; const g = c.getContext('2d'); try { g.filter = 'blur(3px)'; } catch (e) { /* tant pis */ } g.globalAlpha = 0.35; g.drawImage(NEEDLE, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b120a'; g.fillRect(0, 0, 600, 80); return c; })();

// ------------------------------------------------------------------ la tapisserie
export function createTapisserie(canvas, F, list, o = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const items = list.map((s, i) => ({ ...s, w: s.w || 340, i, p: 0, cv: null, chalk: null }));
  let x = 0; for (const it of items) { it.x = x + TREE; x = it.x + it.w; }
  const motifTop = (g, i, mx, my) => { if (i % 2 === 0) B.emblem(g, ((i / 2) | 0) % 4, mx, my, 1.05); else B.star(g, mx, my, 9, i % 4 === 1 ? W0.gold : W0.cream); };
  const motifBot = (g, i, mx, my) => { const k = ((i % 6) + 6) % 6; if (k === 0) B.tomato(g, mx, my + 2, 9); else if (k === 1) B.jar(g, mx, my + 14, 0.42); else if (k === 2) B.scroll(g, mx, my, 0.62); else if (k === 3) B.star(g, mx, my, 10, W0.gold, 4); else if (k === 4) B.falconMotif(g, mx - 2, my + 6, 0.45, 0.2); else B.emblem(g, ((i >> 1) % 4 + 4) % 4, mx, my, 0.95); };
  // une scène, peinte une fois : la toile, les bordures, l'arbre qui la suit, le dessin, la légende
  function paint(it, chalk) {
    const W = it.w + TREE, c = document.createElement('canvas'); c.width = Math.round(W * 2); c.height = H0 * 2; const g = c.getContext('2d'); g.scale(2, 2);
    B.reseed(11 + it.i * 7); B.linen(g, W, H0);
    B.border(g, 0, W, 6, BH, motifTop, it.x); B.border(g, 0, W, H0 - BH - 6, BH, motifBot, it.x);
    B.reseed(101 + it.i * 13);
    if (!chalk) {
      g.save(); g.translate(it.w / 2, GY); g.scale(FIG, FIG); g.translate(-it.w / 2, -GY); if (DESSINS[it.draw]) DESSINS[it.draw](g, it.w, F); g.restore();
      if (it.cap) B.stitchText(g, it.cap[0], it.w / 2, CAP, { size: 17, align: 'center', color: W0.blue, ls: 0.8 });
      if (it.cap && it.cap[1]) B.stitchText(g, it.cap[1], it.w / 2, CAP + 22, { size: 17, align: 'center', color: W0.blue, ls: 0.8 });
      if (it.time) B.stitchText(g, it.time, it.w / 2, CAP + (it.cap && it.cap[1] ? 46 : 24), { size: 15, align: 'center', color: W0.red, font: 'Fondamento, serif', weight: 400, ls: 1.4 });
    } else {   // le tracé à la craie : le même dessin, très pâle, sans couleur
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tg = t.getContext('2d'); tg.scale(2, 2); tg.translate(it.w / 2, GY); tg.scale(FIG, FIG); tg.translate(-it.w / 2, -GY); if (DESSINS[it.draw]) DESSINS[it.draw](tg, it.w, F);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.13; try { g.filter = 'grayscale(1) contrast(.7)'; } catch (e) { /* tant pis */ } g.drawImage(t, 0, 0); g.restore();
    }
    B.tree(g, it.w + TREE / 2, GY + 10, 160, { c1: [W0.green, W0.ochre, W0.rust][it.i % 3], c2: [W0.rust, W0.blue, W0.green][it.i % 3] });
    return c;
  }
  const ensure = it => { if (!it.cv) it.cv = paint(it, false); if (!it.chalk) it.chalk = paint(it, true); };
  // la toile nue, de part et d'autre des scènes : un coupon de lin bordé, répété autant qu'il faut
  const BL = 592, blank = document.createElement('canvas'); blank.width = BL * 2; blank.height = H0 * 2; { const g = blank.getContext('2d'); g.scale(2, 2); B.reseed(3); B.linen(g, BL, H0); B.border(g, 0, BL, 6, BH, motifTop, 0); B.border(g, 0, BL, H0 - BH - 6, BH, motifBot, 0); }
  const XS = items[0].x, XE = items[items.length - 1].x + items[items.length - 1].w + TREE;
  const st = { x: 0, xTo: 0, focus: -1, t0: 0, dur: 2600, raf: 0, grand: false, light: 0 };
  const g = canvas.getContext('2d');
  function size() { const r = canvas.getBoundingClientRect(); const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return { w: r.width, h: r.height }; }
  function draw(now) {
    const { w, h } = size(); if (!w || !h) return; const k = h / H0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const dts = Math.min(0.25, st.last ? (now - st.last) / 1000 : 0.016); st.last = now; st.x += (st.xTo - st.x) * (1 - Math.exp(-dts * 4.2)); const ox = w / 2 - st.x * k, vx0 = -ox / k, vx1 = (w - ox) / k;
    g.save(); g.translate(ox, 0); g.scale(k, k);
    for (let bx = XS - BL; bx + BL > vx0; bx -= BL) g.drawImage(blank, bx, 0, BL, H0);
    for (let bx = XE; bx < vx1; bx += BL) g.drawImage(blank, bx, 0, BL, H0);
    for (const it of items) {
      const sx = it.x * k + ox; if (sx > w + 20 || sx + (it.w + TREE) * k < -20) continue;
      ensure(it);
      if (it.p >= 1) g.drawImage(it.cv, it.x, 0, it.w + TREE, H0);
      else { g.drawImage(it.chalk, it.x, 0, it.w + TREE, H0);
        if (it.p > 0) {   // la broderie gagne la toile par un front doux, légèrement penché ; l'aiguille pique devant, son fil de laine la suit
          const fx = it.x + (it.w + TREE) * it.p, c = it.cv, lx = (fx - it.x) * 2;
          if (!st.fr) st.fr = document.createElement('canvas'); const fr = st.fr; if (fr.width !== c.width || fr.height !== c.height) { fr.width = c.width; fr.height = c.height; }
          const fg = fr.getContext('2d'); fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, fr.width, fr.height); fg.drawImage(c, 0, 0);
          const gm = fg.createLinearGradient(lx - 90, 0, lx + 8, 16); gm.addColorStop(0, 'rgba(0,0,0,1)'); gm.addColorStop(1, 'rgba(0,0,0,0)');
          fg.globalCompositeOperation = 'destination-in'; fg.fillStyle = gm; fg.fillRect(0, 0, fr.width, fr.height);
          g.drawImage(fr, it.x, 0, it.w + TREE, H0);
          const tt = (now - it.t0) / 1000, ny = 112 + 200 * (0.5 + 0.5 * Math.sin(tt * 1.9)), push = 7 * Math.sin(tt * 11), s = 0.62, th = 2.35, ca = Math.cos(th), sa = Math.sin(th);
          const tx = fx - 18 + ca * push, ty = ny + sa * push, ex = tx - ca * 132 * s, ey = ty - sa * 132 * s;
          g.save(); g.lineCap = 'round';   // le fil : du chas, il retombe vers la partie déjà brodée
          const bx = fx - 70 - 30 * Math.sin(tt * 0.9), by = ny + 70;
          g.strokeStyle = 'rgba(60,35,10,.35)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(ex + 1, ey + 2); g.bezierCurveTo(ex + 26, ey - 30, bx + 40, by - 90, bx + 1, by + 2); g.stroke();
          g.strokeStyle = W0.gold; g.lineWidth = 1.8; g.beginPath(); g.moveTo(ex, ey); g.bezierCurveTo(ex + 26, ey - 32, bx + 40, by - 92, bx, by); g.stroke();
          g.translate(tx, ty); g.rotate(th);
          g.drawImage(NSH, -146 * s + 4, -10 * s + 6, 150 * s, 20 * s); g.drawImage(NEEDLE, -146 * s, -10 * s, 150 * s, 20 * s);
          g.restore();
        } }
      if (it.i === st.focus && it.p >= 1) {   // la scène en cours, éclairée
        const rg = g.createRadialGradient(it.x + it.w / 2, H0 * 0.55, 30, it.x + it.w / 2, H0 * 0.55, it.w * 0.9); rg.addColorStop(0, 'rgba(255,200,120,.16)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(it.x - 40, 0, it.w + 80, H0);
      }
    }
    g.restore();
    // ombre douce sur les bords, comme une étoffe qui file hors du cadre
    const ed = g.createLinearGradient(0, 0, w, 0); ed.addColorStop(0, 'rgba(10,6,3,.75)'); ed.addColorStop(0.08, 'rgba(10,6,3,0)'); ed.addColorStop(0.92, 'rgba(10,6,3,0)'); ed.addColorStop(1, 'rgba(10,6,3,.75)'); g.fillStyle = ed; g.fillRect(0, 0, w, h);
    const tp = g.createLinearGradient(0, 0, 0, h); tp.addColorStop(0, 'rgba(0,0,0,.35)'); tp.addColorStop(0.04, 'rgba(0,0,0,0)'); g.fillStyle = tp; g.fillRect(0, 0, w, h);
  }
  function loop(now) { st.raf = 0; let busy = Math.abs(st.xTo - st.x) > 0.5; const gap = st.ll ? now - st.ll : 0; st.ll = now;
    for (const it of items) if (it.p > 0 && it.p < 1) { busy = true; if (st.paused) { it.t0 += gap; continue; }
      if (it.hold) { if (Math.abs(st.xTo - st.x) < 12 && now >= (it.wait || 0)) { it.hold = false; it.t0 = now + 150; } continue; }   // l'aiguille attend que la scène soit devant nous
      it.p = Math.max(0.0001, Math.min(1, (now - it.t0) / st.dur)); if (it.p >= 1 && it.ok) { const f = it.ok; it.ok = null; setTimeout(f, 300); } }
    if (!busy) { st.last = 0; st.ll = 0; }
    draw(now); if (busy) st.raf = requestAnimationFrame(loop); }
  const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(loop); };
  canvas.addEventListener('click', e => { if (!o.onPick) return; const r = canvas.getBoundingClientRect(), k = r.height / H0, xx = (e.clientX - r.left - r.width / 2) / k + st.x; const it = items.find(t => xx >= t.x && xx <= t.x + t.w); if (it && it.p >= 1) o.onPick(it.i, it.key); });
  new ResizeObserver(kick).observe(canvas); window.addEventListener('resize', kick);
  return {
    items,
    // aller à une scène ; la broder si elle ne l'est pas encore. La promesse se tient quand la broderie est finie.
    // o.jump : la toile se place d'un coup sur la scène (avant de monter en grand) ; o.delay : l'aiguille attend que la toile ait fini de grandir
    focus(i, stitch = true, o = {}) { const it = items[i]; if (!it) return Promise.resolve(); st.focus = i; st.xTo = it.x + it.w / 2; if (o.jump) st.x = st.xTo;
      if (stitch && it.p < 1) { ensure(it); it.hold = true; it.p = 0.0001; it.wait = performance.now() + (o.delay || 0); kick(); return new Promise(ok => { it.ok = ok; setTimeout(ok, st.dur + 9000 + (o.delay || 0)); }); }
      it.p = 1; kick(); return new Promise(ok => setTimeout(ok, 700)); },
    done(i) { const it = items[i]; if (it) { it.p = 1; it.hold = false; if (it.ok) { const f = it.ok; it.ok = null; f(); } kick(); } },
    redraw: kick,
    pause(b) { st.paused = !!b; kick(); },
    refaces() { for (const it of items) { it.cv = null; it.chalk = null; } kick(); },   // les visages sont arrivés : les scènes se repeignent avec eux
  };
}
