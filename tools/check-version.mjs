// Vérifie que le numéro de version est cohérent. Sinon les téléphones déjà ouverts restent sur l'ancienne version, ou se rechargent en boucle.
import { readAll } from './versions.mjs';

const all = readAll();
for (const p of all) console.log(`  ${p.name.padEnd(24)} ${p.found.join(', ') || 'introuvable'}`);
const bad = all.filter(p => p.found.length !== 1);
if (bad.length) { console.error('ÉCHEC : numéro introuvable ou en double dans ' + bad.map(p => p.name).join(', ')); process.exit(1); }
const code = new Set(all.filter(p => p.kind === 'code').map(p => p.found[0])), ann = all.find(p => p.kind === 'annonce').found[0];
if (code.size !== 1) { console.error('ÉCHEC : app.js et index.html ne portent pas le même numéro. Lance « npm run bump ».'); process.exit(1); }
const v = [...code][0];
if (ann === v) console.log(`OK   version ${v} partout`);
else if (ann === v - 1) console.log(`OK   version ${v} dans le code, version.json encore à ${ann} : sortie en deux temps (« npm run bump -- release » pour l'annoncer aux téléphones)`);
else { console.error(`ÉCHEC : le code est en version ${v} et version.json annonce ${ann}.`); process.exit(1); }
