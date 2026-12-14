// Le téléphone du souvenir : le vrai jeu (index.html et app.js, tels qu'en ligne), dans un cadre de téléphone,
// branché sur le château figé au lieu de Supabase, à l'heure que choisit le film. Rien n'est écrit nulle part.
import { SB } from './fige.js?v=7';

// Ce code tourne DANS le téléphone, avant le jeu : stockage à part (le vrai jeu du même site n'est pas touché),
// horloge du souvenir, appels au château servis par le film, pas de 3D (la cour en 3D est celle de la scène).
function shim() {
  const C = window.parent.__phone; if (!C) return;
  const mem = new Map(Object.entries(C.seed || {}));
  const ls = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: k => { mem.delete(k); }, clear: () => mem.clear(), key: i => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  try { Object.defineProperty(window, 'localStorage', { value: ls, configurable: true }); Object.defineProperty(window, 'sessionStorage', { value: ls, configurable: true }); } catch (e) { /* tant pis */ }
  const RD = Date, off = () => C.now() - RD.now();
  class SD extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off()); } static now() { return RD.now() + off(); } }
  window.Date = SD;
  const of = window.fetch.bind(window);
  window.fetch = async (url, o) => {
    const u = String(url && url.url || url);
    if (u.startsWith(C.SB + '/rest/v1/rpc/')) { const fn = u.split('/rpc/')[1].split('?')[0]; let a = {}; try { a = JSON.parse((o && o.body) || '{}'); } catch (e) { a = {}; }
      const r = await C.rpc(fn, a); await new Promise(ok => setTimeout(ok, 60)); return new Response(JSON.stringify(r == null ? null : r), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
    if (/version\.json/.test(u)) return new Response(JSON.stringify({ v: C.V }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    return of(url, o);
  };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (k, ...r) { if (/webgl/i.test(k) && C.no3d) return null; return gc.call(this, k, ...r); };
  try { Object.defineProperty(Navigator.prototype, 'vibrate', { value: () => true, configurable: true }); } catch (e) { /* rien */ }
}

export async function makePhone(host, o) {
  const base = o.base;   // adresse du jeu (le dossier qui contient index.html et app.js)
  const [html, app] = await Promise.all([fetch(base + 'index.html', { cache: 'no-store' }).then(r => r.text()), fetch(base + 'app.js', { cache: 'no-store' }).then(r => r.text())]);
  const V = (/const V = '(\d+)'/.exec(app) || [])[1] || '0';
  // retouches du souvenir, dans cette copie seulement : le pont-levis tombe plus lentement, pour qu'on le voie
  // et window.__vite (le visiteur passe l'animation) le pose d'un coup
  const slow = s => s.replace('const t0 = performance.now(), D = 1600;', 'const t0 = performance.now(), D = 3000;').replace('setTimeout(end, 4200);', 'setTimeout(end, 7000);')
    .replace('navigator.vibrate(40); setTimeout(end, 750);', 'navigator.vibrate(40); setTimeout(end, window.__vite ? 60 : 1500);')
    .replace('const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / D))', 'const step = now => { const k = window.__vite ? 1 : Math.max(0, Math.min(1, (now - t0) / D))');
  const code = slow(app).replace(/import\('\.\/(scenes|faucon|boulier)\.js/g, (m, n) => `import('${base}${n}.js`)
    + '\n;window.__evp = { S, refresh, render, paintChrome, arrival, roomShow, rulesShow, pontLower, annShow, playerCard, ACT, shell, reveal, toast, reset: () => { ARRIVING = false; ROOM_DONE = null; } };\n';
  const blob = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  const doc = html.replace('<head>', `<head><base href="${base}"><script>(${shim.toString()})()<\/script>`)
    .replace(/<script type="module" src="app\.js[^"]*"><\/script>/, `<script type="module" src="${blob}"><\/script>`);
  window.__phone = { SB, V, seed: o.seed || {}, now: o.now, rpc: o.rpc, no3d: o.no3d !== false };
  const wrap = document.createElement('div'); wrap.className = 'phone'; wrap.innerHTML = '<div class="phone-in"><iframe title="Le jeu, sur le téléphone d\'un invité" scrolling="no"></iframe></div>';
  host.appendChild(wrap);
  const ifr = wrap.querySelector('iframe');
  await new Promise(ok => { ifr.addEventListener('load', ok, { once: true }); ifr.srcdoc = doc; });
  const W = () => ifr.contentWindow, D = () => ifr.contentDocument, inner = wrap.querySelector('.phone-in');
  // le jeu est dessiné pour un écran de téléphone : 390 px de large, mis à l'échelle du cadre ; en plein écran sur un vrai téléphone, à sa taille réelle
  const fit = () => { const w = inner.clientWidth, h = inner.clientHeight; if (!w) return;
    if (o.full && o.full()) { ifr.style.width = w + 'px'; ifr.style.height = h + 'px'; ifr.style.transform = ''; inner.style.height = ''; return; }
    const k = w / 390; ifr.style.width = '390px'; ifr.style.height = '844px'; ifr.style.transform = `scale(${k})`; inner.style.height = Math.round(844 * k) + 'px'; };
  const ro = new ResizeObserver(fit); ro.observe(wrap); fit();
  await new Promise((ok, ko) => { const t0 = performance.now(); const tick = () => { const w = W(); if (w && w.__evp && w.__evp.S && w.__evp.S.st) return ok(); if (performance.now() - t0 > 20000) return ko(new Error('le jeu ne démarre pas')); setTimeout(tick, 80); }; tick(); });
  const api = {
    el: wrap, ifr, win: W, doc: D, fit,
    game: () => W().__evp,
    $: s => D().querySelector(s),
    async refresh() { try { await W().__evp.refresh(true); W().__evp.render(); } catch (e) { /* le souvenir continue */ } },
    // où se trouve un élément du jeu, en coordonnées de la page du film (pour le doigt fantôme)
    rectOf(sel) { const e = typeof sel === 'string' ? D().querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(), f = ifr.getBoundingClientRect(), k = f.width / ifr.offsetWidth;
      return { x: f.left + r.left * k, y: f.top + r.top * k, w: r.width * k, h: r.height * k }; },
    tap(sel) { const e = typeof sel === 'string' ? D().querySelector(sel) : sel; if (!e) return false; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, w = W();
      const opt = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, view: w };
      e.dispatchEvent(new w.PointerEvent('pointerdown', opt)); e.dispatchEvent(new w.PointerEvent('pointerup', opt)); e.dispatchEvent(new w.MouseEvent('click', opt)); return true; },
    waitFor(sel, ms = 8000) { return new Promise(ok => { const t0 = performance.now(); const tick = () => { const e = D() && D().querySelector(sel); if (e) return ok(e); if (performance.now() - t0 > ms) return ok(null); setTimeout(tick, 60); }; tick(); }); },
    dispose() { ro.disconnect(); wrap.remove(); URL.revokeObjectURL(blob); delete window.__phone; },
  };
  return api;
}
