// Quatre règles seulement, toutes bloquantes : elles attrapent le code mort ou inconnu qu'aucun test ne voit
// (exemple vécu : une instruction avalée par un commentaire, restée en ligne de la version 7 à la version 19).
import globals from 'globals';

const rules = {
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
  'no-undef': 'error',
  'no-dupe-keys': 'error',
  'no-unreachable': 'error',
};

export default [
  { ignores: ['vendor/**', 'node_modules/**'] },
  { files: ['app.js', 'scenes.js', 'boulier.js'], languageOptions: { ecmaVersion: 2020, sourceType: 'module', globals: { ...globals.browser } }, rules },
  { files: ['tools/**/*.mjs', '*.mjs'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node, ...globals.browser } }, rules },
];
