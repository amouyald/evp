# EVP

Le jeu du week-end. Site statique (GitHub Pages) et base Supabase.

## À chaque mise en ligne

Monter le numéro de version aux trois endroits, sinon les téléphones déjà ouverts gardent l'ancienne version :

1. `const V = '19'` dans `app.js`
2. `app.js?v=19` dans `index.html`
3. `{ "v": 19 }` dans `version.json` (c'est ce fichier que les téléphones consultent toutes les 3 minutes pour se mettre à jour tout seuls)

## Crédits

Les positions, magnitudes et couleurs des étoiles du ciel de la cour viennent du catalogue Hipparcos, repris du fichier `data/stars.8.json` du projet [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn (licence BSD 3 clauses). Elles sont recalculées pour le ciel de Tharoiseau et réduites aux étoiles de magnitude 6,5 ou plus brillantes.
