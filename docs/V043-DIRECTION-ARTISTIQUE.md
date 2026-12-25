# V43 — direction artistique « Nuit et or »

## Principes
- **Matières** : encre bleu nuit pour les surfaces, or pour agir, violet réservé aux Cristaux. Jetons dans `meta/v43.css`, partagés par l'application et le combat.
- **Une seule fenêtre** : feuille ancrée en bas, coiffée du cristal du Nexus, contenu défilant, pied fixe. Elle se ferme par « Fermer » (ou « Reprendre », « Annuler ») en bas ; les croix ont disparu. Échap et l'appui sur le fond restent actifs.
- **Texte** : un titre, une ligne d'effet, un prix. Pas de phrase d'ambiance, pas de chevron décoratif. Une confirmation tient en une question et deux boutons.

## Où intervenir
| Besoin | Fichier |
| --- | --- |
| Couleurs, matières, cristal | `meta/v43.css` |
| Menus hors combat | `meta/v43-app.css` |
| Fenêtres de combat et effets | `meta/engine/v43.css` |
| Ligne d'achat `row43`, sorts | `scripts/v43-ui.inc.js` (puis `node scripts/sync-v34.mjs`) |
| Confirmation `ask43`, pictogrammes `pic43` | `meta/ui43.js` |
| Textures des sorts | `node scripts/build-vfx43.mjs`, sortie dans `meta/art/engine/spells/` |

Dans une fenêtre de combat, l'attribut `data-foot` sur un bouton l'envoie dans le pied fixe.

## Sorts
- **Coulée de lave** : trois états peints de la même coulée, fondus l'un dans l'autre, du portail au Nexus ; braises.
- **Grand gel** : le chemin gèle depuis le Nexus, un cristal éclate sur les ennemis, le givre gagne les bords.
- **Souffle du Nexus** : pilier de lumière, onde, puis soin visible sur chaque gardien.

Les textures existent pour les trois plateaux et ne se chargent que lorsqu'un sort est possédé ou lancé. Aucune règle de jeu ni aucun prix n'a changé. « Réduire les animations » et la pause sont respectés.

## Vérifier
`npm run test:v43`. Captures : `node tests/v43-gallery.mjs <dossier> [app|jeu]` ; avant et après dans `audit/v43/`.

## Accueil et combat recomposés (V44)
Maquettes dans `audit/v43/maquettes/`, rendu réel dans `audit/v43/ecrans/`. Règles et prix inchangés.
- **Forme** : coins taillés comme le cristal (polygone CSS, `--c` = taille de la coupe). Titres en Cormorant Garamond.
- **Accueil** (`meta/home44.js`, `meta/v44-app.css`) : la carte choisie est le décor. Flèches pour changer de carte, un seul bouton d'or (Jouer, Reprendre ou prix de la carte). La page « Jouer » n'existe plus ; `#/play` mène à l'accueil, sauf avec `?versus=1`. Décors : `node scripts/build-scenes44.mjs`.
- **Combat** (`scripts/v44-ui.inc.js`, `meta/engine/v44.css`) : boutique ouverte entre deux vagues, repliée pendant la vague. « Recruter » la rouvre, « Terrain » la replie. Avec Auto, elle reste comme on l'a laissée.
- **Déplacés** : étoiles, chances, revenus et augments dans « Bonus » ; position au classement dans la pause ; achat d'une case sur le terrain ; nom du gardien en le touchant.
- **Vérifier** : `npm run test:v44`.
