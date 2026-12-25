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

## Retours du premier essai sur téléphone (V44.1)

- **Tirs** : la zone de jeu gardait en mémoire son ancienne taille quand elle changeait. Les tirs s'arrêtaient avant la cible (16 px d'écart en moyenne, 0,06 px maintenant). Corrigé dans `diag33`, `family30` et `balance`.
- **Fluidité** : chaque éclair occupait une surface de la taille du terrain ; il est recadré sur son tracé, et six au plus sont affichés en qualité Fluide. Charge graphique mesurée : 12 écrans composés par image avant, 5 après (`tests/gpu44-probe.mjs`). La charge du processeur est inchangée.
- **Boutique ou sorts** : seul le joueur bascule, jamais le début ou la fin d'une vague. « Sorts » affiche le nombre de sorts prêts.
- **En-tête** : or au centre, pause en bas à droite, portail dégagé. « Vague N » reprend la police de l'application.
- **Cartes** : éléments et rôle en toutes lettres. Liseré d'or et étiquette « Possédé » pour un gardien déjà sur le terrain ou en réserve ; étiquette verte si l'achat fusionne.
- **Éléments** : pictogramme et nom ensemble partout (`fam1`, `tag44`). Seule exception : écrans de moins de 680 px de haut, où la pastille du terrain garde le pictogramme et le nombre.
- **Bonus** : dix médaillons peints (`scripts/build-bonus44.mjs`). La Forge annonce « Gardez 1 augment sur les 3 proposés » : règle et prix inchangés.

## V44.2 — deuxième série de retours téléphone

- **Fluidité.** Deux causes mesurées dans l'APK. (1) Le cache des dimensions du terrain s'éteignait au premier `resize` sans changement de taille (barres système d'Android) : chaque ennemi relançait la mise en page à chaque image. (2) Les canevas animés du décor et du portail étaient relus depuis la carte graphique (≈ 7 ms par passe). Le cache est désormais relu une seule fois ; ces canevas restent côté processeur et sont figés en Fluide. Paramètres › Graphismes › « Afficher les images par seconde » donne la mesure réelle du téléphone.
- **Affichage complet ou simplifié** (`meta/detail44.js`, clé `elemental-tower.detail44.v1`) : proposé une fois après la première partie terminée, modifiable dans les Paramètres. Aperçus : `scripts/build-modes44.mjs`.
- **Cartes** : rôle en haut à gauche ; gardien possédé = grand cadre d'or, sans texte ; « Fusion » reste écrit.
- **Synergies** : une ligne par palier (`ET43Syn`, chiffres vérifiés par `tests/v44.test.mjs`).
- **Augments** : une illustration par pouvoir (`scripts/build-augments44.mjs`) ; toucher sélectionne, « Choisir » valide ; aucun appui pris en compte pendant les 450 premières ms ; un choix en attente revient toujours à l'écran.
- **Filtres cumulables** par élément et rôle, dans la collection et en pause ; une combinaison sans gardien est grisée.
- **Pause** : le repère de classement est retiré. **Portail** : anneau et halo lumineux.

## V44.3 — Retour à la disposition épurée, fin de partie

- L'or et la pause reviennent en haut à droite ; la boutique et le panneau des éléments retrouvent leur taille d'origine. Déplacer ces commandes était une question de Robin, pas une demande. Le portail est dégagé par un décalage du terrain, pas par un déplacement des boutons.
- L'affichage simplifié devient celui par défaut ; le complet reste dans Paramètres › Affichage. Les textes nécessaires à un choix (bonus, chiffres d'un augment) restent visibles dans les deux modes.
- Fin de partie : scène plein écran (éclats du Nexus, vague atteinte en grand, record, équipe, bilan). Un appui passe l'animation.
