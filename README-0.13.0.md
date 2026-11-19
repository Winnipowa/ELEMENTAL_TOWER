# Elemental Tower — 0.13.0 · Lisibilité mobile

## Lancer

Fermer le serveur de l’ancienne version, décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

## Retours intégrés

- Monstres agrandis selon leur rôle : 48 px pour les normaux, 42 pour les rapides, 59 pour les colosses, 53 pour les sapeurs et 88 pour les boss, avant mise à l’échelle du terrain. Leurs déplacements et zones de dégâts sont conservés.
- Illustrations de boutique et de réserve agrandies. La réserve garde ses huit cases en deux lignes de quatre. Seuls les portraits grossissent dans la réserve.
- Chaque offre de boutique porte son libellé de rareté, une bordure et un fond distincts. Les probabilités sont présentées sur deux lignes, avec des caractères plus grands.
- Cadenas dessiné en SVG dans les couleurs du jeu : or pâle, bleu galaxie et violet. Le verrouillage conserve son comportement.
- Tous les augments acquis sont affichés sous les synergies, sur le terrain. Un même augment porte son niveau cumulé ; les treize types tiennent sur une ou deux lignes selon la largeur. Toucher une icône ouvre le détail chiffré actuel.
- Pause et Sanctuaire vérifiés par de vrais clics tactiles pendant une vague. Fenêtres au premier plan. Consulter les raretés du Sanctuaire suspend les actions de combat le temps de la lecture.
- Chaque bonus d’emplacement porte un petit **i** : toucher sa pastille ouvre son nom et son effet sans sélectionner ou déplacer la tourelle. La lecture suspend les actions de combat.
- Barres de PV et de compétence regroupées immédiatement sous la tourelle, au-dessus de son nom, avec une largeur commune.

La boutique reste toujours ouverte. Le panneau inférieur est de hauteur fixe dans chaque format et la carte conserve ses dimensions entre préparation et combat. Le panneau a été légèrement rehaussé pour les portraits et les libellés de rareté.

## Validation

58 tests Node et 73 contrôles navigateur passent dans Edge. Les essais couvrent les portraits 320 × 568, 390 × 844 et 430 × 844, les treize augments, les clics tactiles Pause/Sanctuaire, les informations d’emplacement, les libellés de rareté sans chevauchement et l’ordre PV → mana → nom.

Rapports et captures dans `audit/`. `npm test` lance les règles ; `npm run test:browser` lance les parcours, avec Playwright installé ; `npm run build:catalog` synchronise le moteur.

Cette livraison est une mise à jour d’interface : elle garde les règles et sauvegardes de combat 0.12. Les anciennes versions sont conservées séparément. Le livrable reste un prototype web local ; les notes de mécanique de la 0.12 figurent dans `README-0.12.0.md`.
