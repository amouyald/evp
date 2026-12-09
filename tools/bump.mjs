// Monte le numéro de version.
//   npm run bump              version suivante, partout
//   npm run bump -- 23        version 23, partout
//   npm run bump -- hold      version suivante dans le code seulement : les téléphones déjà ouverts ne bougent pas encore
//   npm run bump -- release   version.json rejoint le code : les téléphones déjà ouverts se mettent à jour (dans les 3 minutes)
import { readAll, writeAll } from './versions.mjs';

const get = () => { const a = readAll(); return { code: Math.max(...a.filter(p => p.kind === 'code').flatMap(p => p.found)), ann: Math.max(...a.filter(p => p.kind === 'annonce').flatMap(p => p.found)) }; };
const cur = get(), arg = process.argv[2];
if (arg === 'release') { writeAll(cur.code, ['annonce']); console.log(`version.json ${cur.ann} → ${cur.code} : les téléphones ouverts vont se mettre à jour`); }
else if (arg === 'hold') { writeAll(cur.code + 1, ['code']); console.log(`Code ${cur.code} → ${cur.code + 1}, version.json reste à ${cur.ann} (sortie en deux temps)`); }
else {
  const next = arg ? parseInt(arg, 10) : cur.code + 1;
  if (!Number.isInteger(next) || next <= 0) { console.error('Numéro de version invalide : ' + arg); process.exit(1); }
  if (next < cur.code) { console.error(`Refusé : la version ${next} est plus ancienne que la version ${cur.code} (les téléphones ne reviennent pas en arrière).`); process.exit(1); }
  writeAll(next); console.log(`Version ${cur.code} → ${next} (app.js, index.html, version.json)`);
}
const after = get();
if (after.ann > after.code) { console.error('ÉCHEC : version.json annonce une version plus récente que le code.'); process.exit(1); }
