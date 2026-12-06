# Atelier porte-clés

Application statique de personnalisation de porte-clés pour Digital Factory.

Texte vectorisé localement avec OpenType.js, huit polices embarquées, un motif configurable, union et décalage des contours avec Clipper. La silhouette finale forme une seule pièce, avec un seul trou d’anneau. Les contreformes des lettres ne sont pas découpées. Le tracé du contour de découpe est nettoyé sans changer sa forme. Les décalages et unions laissaient des micro-zigzags et de petites marches, qui dessinaient des pointes avec un trait épais. Une fermeture puis une ouverture de 0,05 mm les efface, puis le tracé est simplifié à 0,02 mm près. Les creux du nuage gardent leur pointe ; seuls les creux plus étroits que 0,1 mm, trop fins pour le faisceau, sont comblés au fond. Les dimensions, bordure et diamètre du trou sont exprimés en millimètres.

Deux parcours d’export. « Découper + imprimer » enregistre en un geste le PDF laser et le PDF UV ; PDF laser, PDF UV et PNG restent disponibles un par un. « Découper + graver » enregistre le PDF complet. Sur ordinateur, les fichiers sont téléchargés (une seconde d’écart entre deux fichiers ; le navigateur peut demander d’autoriser les téléchargements multiples). Sur tablette et téléphone, la feuille de partage reçoit tous les fichiers d’un coup (« Enregistrer dans Fichiers ») sans quitter la page ; si Safari refuse le partage parce que la préparation a pris trop de temps, un bouton « Enregistrer les fichiers prêts » le relance au toucher suivant. La composition est gardée dans le navigateur (localStorage) et revient après un rechargement ; « Réinitialiser » rétablit le modèle de départ.

Exports laser PDF vectoriel avec tracé noir de 0,6 mm ; UV PDF vectoriel avec chemins colorés ; UV PNG transparent à 600 ppp avec métadonnées pHYs. Le PDF complet sert à découper et graver au laser sans impression UV : une seule page où le contour de découpe (trait rouge #ff0000 de 0,6 mm, trou de l’anneau compris) se superpose aux lettres et au motif à graver (noir plein). Les détails intérieurs d’un motif restent blancs, donc non gravés ; les contreformes du crâne restent vides. Tous les exports (PDF laser, PDF UV, PNG, PDF complet) ont le même format : la pièce plus 2 mm de marge de chaque côté, pour que le trait de découpe, centré sur le contour, ne soit pas rogné par le bord de la page. Les PDF partagent donc la même origine et le même format. Le PNG conserve ce format à l’arrondi d’un pixel près. Ne pas recadrer les exports avant le positionnement dans le logiciel d’impression. Le support choisi (plexi noir, plexi blanc ou bois clair) apparaît dans l’aperçu uniquement. Les yeux et le nez du crâne sont des contreformes transparentes dans les exports UV PDF et PNG ; ils ne créent aucune découpe laser supplémentaire. Le veinage du bois est une représentation indicative. La sous-couche de blanc doit conserver ces transparences. La sous-couche de blanc, les paramètres machine et le gabarit physique sont à préparer dans le logiciel machine.

L’anneau et le motif se calent contre le contour réel des lettres, pas contre leur boîte : ils restent soudés à la silhouette même quand la première ou la dernière lettre est penchée ou creuse (D de Sedgwick, y de Knewave, T ou J seul). L’écart réglé sépare réellement le motif de la lettre la plus proche, et le trou garde une bordure pleine. Les ponts restent un dernier recours, pour un signe isolé comme une apostrophe. Les réglages ne constituent pas une validation de résistance pour un matériau donné. Une découpe et une impression d’essai permettent de valider le réglage choisi.

## Polices

Chaque carte de police affiche le texte saisi, tracé avec les mêmes contours que la découpe.

| Police | Style | Licence |
|---|---|---|
| Bagel Fat One | bulle | OFL |
| Russo One | sport, techno | OFL |
| Knewave | pinceau | OFL |
| Sedgwick Ave Display | graffiti | OFL |
| Shrikhand | rétro années 70 | OFL |
| Bungee | signalétique, majuscules | OFL |
| Chewy | cartoon | Apache 2.0 |
| Luckiest Guy | BD, jeu vidéo | Apache 2.0 |

Toutes proviennent de Google Fonts, contiennent les accents français et autorisent l’usage commercial et la redistribution. Les licences sont dans `assets/<police>-OFL.txt` ou `assets/<police>-LICENSE.txt`.

Pour ajouter une police : déposer le fichier `.ttf` et sa licence dans `assets/`, ajouter une entrée dans `FONTS` (`src/geometry.js`), puis reconstruire. Éviter les polices « usage personnel uniquement » : le dépôt est public, donc les fichiers sont redistribués.

## Développement

`npm ci`, `npm run build`, `npm test`.

Sources dans `src/`, sortie statique à la racine. `npm test` lance les huit scripts de vérification (géométrie, multiligne, attache de l’anneau et du motif, supports, interface, PDF, PNG, enregistrement et mémorisation).

## GitHub Pages

Dans Settings → Pages, sélectionner Deploy from a branch, puis main et / (root).

Le site fonctionne aussi depuis un serveur statique local. Les retours à la ligne, l’interligne, la bordure et la distance du motif sont réglables.

Les PDF sont générés localement via jsPDF et svg2pdf.js. Chaque page mesure les dimensions du porte-clés en mm plus 2 mm de marge de chaque côté, sans fond de matériau. L’aperçu à l’écran reste sans marge. Le laser contient uniquement des traits vectoriels noirs ; le PDF complet, la découpe en rouge et la gravure en noir ; l’UV conserve les contreformes et les couleurs, y compris le blanc. Les couches spéciales VersaWorks (blanc/vernis/découpe) restent à configurer dans le logiciel de production.
