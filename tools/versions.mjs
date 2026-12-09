// Le numéro de version vit à trois endroits. Ce fichier sait les lire et les écrire, pour qu'on ne le fasse plus à la main.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = f => path.join(ROOT, f);
const read = f => fs.readFileSync(file(f), 'utf8');

// « code » : la version que le jeu exécute. « annonce » : celle que version.json annonce aux téléphones déjà ouverts.
export const PLACES = [
  { name: 'app.js (const V)', kind: 'code', f: 'app.js', re: /const V = '(\d+)';/g, put: v => `const V = '${v}';` },
  { name: 'index.html (app.js?v=)', kind: 'code', f: 'index.html', re: /app\.js\?v=(\d+)"/g, put: v => `app.js?v=${v}"` },
  { name: 'version.json', kind: 'annonce', f: 'version.json', re: /"v":\s*(\d+)/g, put: v => `"v": ${v}` },
];

export function readAll() {
  return PLACES.map(p => ({ ...p, found: [...read(p.f).matchAll(p.re)].map(x => +x[1]) }));
}

export function writeAll(v, kinds = ['code', 'annonce']) {
  for (const p of PLACES.filter(x => kinds.includes(x.kind))) fs.writeFileSync(file(p.f), read(p.f).replace(p.re, () => p.put(v)));
}
