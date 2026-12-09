# EVP

Le jeu du week-end. Site statique (GitHub Pages) et base Supabase.

## À chaque mise en ligne

Une fois par poste de travail : `npm install`. Ce sont des outils de vérification, le site lui-même ne dépend de rien.

1. `npm run bump` monte le numéro de version partout (`app.js`, `index.html`, `version.json`). Sans cela, les téléphones déjà ouverts gardent l'ancienne version : `version.json` est le fichier qu'ils consultent toutes les 3 minutes pour se mettre à jour tout seuls.
2. `npm run check` enchaîne trois contrôles, en une trentaine de secondes : le code mort ou inconnu (ESLint), la cohérence des numéros de version, puis une vingtaine de vérifications dans un vrai navigateur face à un faux château (accueil, chaque onglet, blind test, cour 3D). Si une ligne dit ÉCHEC, on ne pousse pas.
3. Pousser sur `main`.

Sortie en deux temps, pour ne pas toucher tous les téléphones d'un coup : `npm run bump -- hold`, pousser, vérifier sur un téléphone rechargé à la main, puis `npm run bump -- release` et pousser de nouveau.

Un seul fil de discussion publie à la fois. Avant de commencer : `git pull`.

## Crédits

Les positions, magnitudes et couleurs des étoiles du ciel de la cour viennent du catalogue Hipparcos, repris du fichier `data/stars.8.json` du projet [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn (licence BSD 3 clauses). Elles sont recalculées pour le ciel de Tharoiseau et réduites aux étoiles de magnitude 6,5 ou plus brillantes.
