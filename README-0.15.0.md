# Elemental Tower — 0.15.0 · Socles et boucliers

## Lancer

Fermer le serveur de l’ancienne version, décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

## Retour au placement tactique

Les huit emplacements reprennent les coordonnées des socles peints de la version 0.13 : virages, zones centrales et derniers remparts autour du chemin. La disposition en deux colonnes et les socles artificiels de la 0.14 sont retirés.

Le centre de chaque emplacement correspond au centre du socle. Le bas du sprite flotte légèrement au-dessus de ce point ; les barres et le nom sont placés en dessous. Les dimensions sont calculées dans les unités du terrain, ce qui évite que les gardiens grossissent hors de proportion lorsque la carte devient petite. Le contour visuel est borné pour préserver les voisins. La réserve et la boutique conservent leurs grands portraits.

Le chemin des ennemis, la réserve 2×4, la boutique toujours ouverte, les augments visibles et les informations de famille au toucher sont conservés. Les effets de placement et les portées de soutien retrouvent les relations de proximité des socles historiques.

## Deux nouveaux gardiens boucliers

| Gardien | Famille / rareté | Prix 1★ | PV de base 1★ | Attaque de base | Compétence |
|---|---|---:|---:|---:|---|
| Bastion | Sylve / Rare | 36 | 620 | 6 toutes les 1,3 s | Bouclier de 22 % des PV max sur soi et les tourelles proches |
| Égide | Aurore / Épique | 58 | 700 | 7 toutes les 1,35 s | Bouclier de 26 % des PV max sur soi et les tourelles proches |

Les PV augmentent avec les étoiles et le bonus Vitalité. Une tourelle standard possède 200 PV de base en 1★. Les deux boucliers ont un **rayon de 150 unités**, s’appliquent au lancement de la compétence à **100 mana**, et respectent un plafond de bouclier à **30 % des PV max** par cible. Les charges ne se cumulent donc pas sans limite. Les boucliers absorbent les dégâts avant les PV ; ils repartent de zéro au début de chaque vague.

Les deux tanks gagnent aussi **9 mana par seconde** pendant une vague, même sans ennemi à portée, afin de préparer leur protection. Aucun gain pendant une pause ou la consultation d’une fenêtre. La compétence peut alors se lancer pour protéger les alliés, sans cible offensive.

Les sapeurs situés à moins de **85 unités** d’un tank le ciblent en priorité parmi les tourelles à portée. Cette règle permet de protéger une zone grâce au placement ; elle ne détourne pas les monstres éloignés. Un dôme discret indique une tourelle protégée. Le rôle Bouclier est décrit dans la collection et la fiche de combat.

Le jeu compte désormais **20 gardiens et 100 sprites d’évolution**. Les revenus réduits, le verrouillage des légendaires avant douze vagues terminées, leur plafond de 5 % et les dix-huit secondes de préparation de la 0.14 sont conservés.

## Vérification

**63 tests Node et 83 contrôles navigateur** passent dans Edge. Essais ciblés : huit gardiens 5★ à 320 × 568, 390 × 844 et 430 × 844 ; centres des emplacements égaux aux socles historiques ; absence de superposition des portraits entre eux et avec les noms voisins ; mana, portée de bouclier, absorption et priorité des sapeurs.

Rapports et captures dans `audit/`. `npm test` lance les règles ; `npm run test:browser` nécessite Playwright ; `npm run build:catalog` synchronise le moteur et le catalogue. Sources principales : `scripts/tactics-runtime.inc.js`, `meta/engine/tactics-combat.css`, `meta/engine/defense-rules.js` et la configuration historique `meta/data/balance-0.14.json`, mise à jour pour la 0.15.

Les sauvegardes 0.14 restent compatibles : chaque indice d’emplacement retrouve son socle historique, avec ses occupants et bonus conservés. Bastion et Égide sont ajoutés au tirage si autorisés par la collection. Les anciens ZIP restent inchangés. Le positionnement et la protection demandent encore des essais d’équilibrage sur des parties longues.

Illustrations produites avec l’outil intégré imagegen, cinq évolutions par nouveau gardien : sources dans `art-sources-0.15/`, dix sprites dans `meta/art/galaxy/`, consignes dans `ART-PROMPTS-0.15.md`. L’export découpe et redimensionne les planches transparentes sans modifier leur dessin.
