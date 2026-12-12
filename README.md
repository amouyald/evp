# EVP

Le jeu du week-end. Site statique (GitHub Pages) et base Supabase.

## À chaque mise en ligne

Une fois par poste de travail : `npm install`. Ce sont des outils de vérification, le site lui-même ne dépend de rien.

1. `npm run bump` monte le numéro de version partout (`app.js`, `index.html`, `version.json`). Sans cela, les téléphones déjà ouverts gardent l'ancienne version : `version.json` est le fichier qu'ils consultent toutes les 3 minutes pour se mettre à jour tout seuls.
2. `npm run check` enchaîne trois contrôles, en une trentaine de secondes : le code mort ou inconnu (ESLint), la cohérence des numéros de version, puis une vingtaine de vérifications dans un vrai navigateur face à un faux château (accueil, chaque onglet, blind test, cour 3D et son budget de passes de dessin). Si une ligne dit ÉCHEC, on ne pousse pas. `npm run audit` rejoue en plus les scénarios de blocage (porte sans réseau, confessionnal de l'accueil, compte hors les murs, pont-levis, page à gratter, libellés) : une quarantaine de vérifications, environ deux minutes.
3. Pousser sur `main`.

Sortie en deux temps, pour ne pas toucher tous les téléphones d'un coup : `npm run bump -- hold`, pousser, vérifier sur un téléphone rechargé à la main, puis `npm run bump -- release` et pousser de nouveau.

Un seul fil de discussion publie à la fois. Avant de commencer : `git pull`.

## La première visite : la page à gratter

Un visiteur qui n'est jamais venu arrive sur une page d'allure banale, qui semble défiler. Dès qu'il essaie, elle se gratte comme un ticket et laisse voir le château, déjà chargé derrière, avec un seul bouton : « Entrer au château ». Le film de l'entrée part de ce clic. Sans geste pendant 7 secondes, trois traits fins apparaissent sur le bouton, un toutes les 4 secondes, puis la page s'efface (vers 19 secondes). Pour la revoir sur un téléphone déjà inscrit : ajouter `?gratter` à la fin de l'adresse. Le texte de la page est dans `SC_PAGE` (`app.js`).

## La cour 3D

Les corps des pantins sont dessinés par lots (une passe de dessin par pièce pour toute la cour, et non une par pantin) : c'est ce qui garde l'image fluide quand tout le monde est là. `npm run check` refuse une mise en ligne qui dépasse le budget de passes de dessin.

- Répétition générale sur un vrai téléphone : ouvrir le jeu avec `?foule=29` à la fin de l'adresse. La cour se complète de pantins inventés, sur ce téléphone seulement, et un bandeau donne la mesure : le temps entre deux images (33 ms au repos et 17 ms quand on fait tourner la cour, c'est fluide), la part d'images lentes (plus de 70 ms), et le mode économe s'il s'est déclenché.
- Avant de toucher à `scenes.js` : `node tools/cour-shots.mjs . tools/shots/apres` prend neuf images de la cour dans des états fixés (vue large, de près, disco, pilori, changements de classement), avec le nombre de passes et le temps de calcul. Les mêmes images prises sur la version en ligne servent de référence : un changement de performance ne doit pas changer l'image. `PLAYERS=60` change l'effectif, `CPU=4` ralentit le processeur, `WEBGL1=1` imite un téléphone ancien.

## Le miracle (événement temporaire)

Une image géante se lève derrière le château, le village se met à genoux sous un rayon de soleil, le coupable porte béret et pinceau, et la gazette placarde un avis de recherche qui s'appuie sur le tribunal. Tout se règle dans la base, sans nouvelle version : la clé `miracle` de `evp.config` (image, coupable, heure de début et de fin) et la fonction `public.miracle`. Sans cette clé, le jeu ne montre rien. `node tools/miracle-shots.mjs` prend les images de l'événement ; l'image elle-même ne doit jamais entrer dans ce dépôt, qui est public.

## Le rapt (événement temporaire)

Un joueur est introuvable : son pantin quitte son socle (il n'y reste que son prénom, « introuvable »), les autres s'affolent sur le leur, le village court en tous sens et crie « Où est … ? », la gazette placarde un avis de disparition. Tout se règle dans la base, sans nouvelle version : la clé `rapt` de `evp.config` (joueur, surnom crié, heure de début et de fin) et la fonction `public.rapt`, que l'écran de télé lit aussi. Sans cette clé, le jeu ne montre rien. Aucune passe de dessin en plus. Une annonce dont le texte contient U+2062 s'ouvre sur l'avis de disparition dessiné. La même fonction porte le « pli privé » (clé `pli`) : une missive du faucon pour un seul joueur. `node tools/rapt-shots.mjs` prend les images de l'événement.

## Crédits

Les positions, magnitudes et couleurs des étoiles du ciel de la cour viennent du catalogue Hipparcos, repris du fichier `data/stars.8.json` du projet [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn (licence BSD 3 clauses). Elles sont recalculées pour le ciel de Tharoiseau et réduites aux étoiles de magnitude 6,5 ou plus brillantes.
