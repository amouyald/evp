# EVP

Le jeu du week-end. Site statique (GitHub Pages) et base Supabase.

## À chaque mise en ligne

Monter le numéro de version aux trois endroits, sinon les téléphones déjà ouverts gardent l'ancienne version :

1. `const V = '14'` dans `app.js`
2. `app.js?v=14` dans `index.html`
3. `{ "v": 14 }` dans `version.json` (c'est ce fichier que les téléphones consultent toutes les 3 minutes pour se mettre à jour tout seuls)
