# DA-05 — L’esprit des références, avec moins d’informations

Version 0.7.2-fantasy.1, 15 novembre 2026. Les versions précédentes restent conservées dans leurs dossiers et ZIP séparés.

## Traduction des références

Les six images fournies servent de références d’ambiance et de langage graphique : forêt enchantée, ruines et portail, esprit ailé, violets nocturnes, détails dorés, titres de fantasy et surfaces précieuses.

La livraison conserve le parcours UX simplifié : trois onglets, un bouton Jouer, une reprise prioritaire, les détails repliés et un HUD limité aux informations utiles. Les niveaux, monnaies et valeurs visibles dans les références ne sont pas ajoutés comme de fausses fonctionnalités.

## Système visuel

| Rôle | Choix |
|---|---|
| Fond | Indigo nocturne `#100A29` |
| Surface | Violet profond `#241442` |
| Accent principal | Or doux `#EFC77E` |
| Accent magique | Améthyste `#9A58D3` |
| Texte | Ivoire `#FFF4E6` |
| Texte secondaire | Lilas grisé `#CBBFDF` |
| Titres et commandes principales | Cormorant Garamond, gras ; italique pour le titre du jeu |
| Informations de jeu | Nunito, pour les petites tailles et les chiffres |

Le doré distingue les actions principales. Les halos restent localisés sur les personnages, le logo et la sélection, plutôt que sur chaque panneau. Les contours des cartes sont fins et les détails d’aide restent secondaires.

## Écrans et visuels

- Accueil illustré : portail, cascade, feuillage violet et socle central. Le titre, les contrôles et le personnage restent de vrais éléments indépendants.
- Nouveau sprite transparent d’Élya, raccordé à l’accueil, à sa fiche, à sa carte de collection et au moteur de combat.
- Galerie d’accueil Élya/Luma/Mousse/Raïka, sans effet sur l’équipe de départ ou les tirages.
- Collection réorganisée visuellement pour mettre les gardiens des références en avant. Noms et classes sous les portraits, sur des cartes verticales lisibles.
- Typographie, couleurs et boutons appliqués aux menus, paramètres, carnet, résultats, pouvoirs et combat.
- Icônes SVG sobres : accueil, gardiens, cristal et réglages.

Élya garde son identité de jeu actuelle : classe Chasseur et famille Écho. Son apparence ailée ne lui attribue pas automatiquement les statistiques ou capacités de soin présentes dans les maquettes de référence.

## Code et reconstruction

- `meta/fantasy-ui.css` : palette, polices, surfaces et menus.
- `meta/fantasy-views.js` : accueil illustré et présentation de la collection.
- `meta/engine/fantasy-combat.css` : même langage visuel dans le moteur.
- `scripts/fantasy-runtime.inc.js` : raccordement du sprite d’Élya.
- `scripts/decorate-catalog.mjs` : chemin du portrait dans le catalogue d’interface.
- `meta/art/fantasy/` : fond, sprite et icônes.
- `meta/fonts/` : polices locales et licences.

`npm run build:catalog` reconstruit le raccordement et le catalogue. Les clés de sauvegarde et l’identifiant des règles restent ceux de Chaos 0.7.

## Vérifications

37 tests automatisés des règles et sauvegardes ont réussi. La campagne navigateur couvre les parcours précédents, les polices locales, la galerie, le sprite d’Élya, les cartes de collection, les achats, les fusions et la reprise. Aucune erreur JavaScript ou ressource manquante dans la campagne finale.

Navigation testée dans Edge à 320, 390 et 430 px de large ; accueil et choix des trois pouvoirs également à 320×568. Les noms des gardiens sont vérifiés sur une ligne dans la collection. Les captures ont été relues visuellement.

Les polices et images sont fournies dans le ZIP : aucun appel à Google Fonts ou à un générateur d’images pendant le jeu. Le fond et le sprite PNG représentent environ 3 Mo ; les trois fichiers de polices environ 2,2 Mo. Cette version n’est pas une qualification des performances réseau ou mémoire sur téléphone réel. Leur optimisation de distribution est un chantier distinct.

Les règles pures et le runtime de combat du Chaos sont conservés. La surcouche ajoute des changements de présentation et une nouvelle illustration, sans modifier coûts, dégâts, synergies, augments ou résultats.
