# Elemental Tower V0.31 — Augments de fusion et pipeline VFX

Branche `feature/v031-fusion-augments-vfx`, **non fusionnée dans `main`**.

## 0. Base et branches

- `feature/v030-decor-anime` contient toutes les autres branches : familles V0.30, corrections d'interface, cartes, décor. Aucun commit des autres branches n'y manque (vérifié avec `git log`). La V0.31 part donc de cette branche.
- Aucune mécanique V0.30 n'est remplacée. Les fusions s'ajoutent par-dessus, dans une couche dédiée.

## 1. Système d'augments (audit)

- Les augments du Chaos sont définis dans `meta/engine/chaos-rules.js` : identifiant, rareté (Argent, Or, Prismatique), thème et plafond de niveau.
  - Le tirage (`offers`) choisit d'abord une rareté (poids 55, 35, 10), puis un augment pondéré : ×1,65 si son thème correspond à une famille ou une classe déployée, poids réduit à chaque niveau déjà pris.
  - La validation de reprise (`checkpoint`) vérifie les identifiants, les plafonds et le choix en cours.
- **Correctif** : la reprise refusait un choix d'**Emblème des familles** en cours (itération 6). Ce type de choix est désormais accepté.

## 2. Registre des fusions (`meta/engine/fusion-augments.js`)

Données pures, chargées avant `chaos-rules.js` dans le moteur et dans le menu. Chaque fusion déclare :
- identifiant stable, nom, icône, couleur ;
- deux familles et une rareté ;
- un texte court et une description ;
- `config` : dégâts, durées, déclencheurs, plafonds ;
- `vfx` : type d'effet visuel ;
- `compat` : interactions avec les autres augments ;
- `caps` : limites affichées ;
- `enabled` : proposée ou non.

| Fusion | Familles | Rareté | État |
|---|---|---|---|
| **Foudre noire** (`black-lightning`) | Foudre + Crépuscule | Prismatique | jouable (lot B) |
| **Choc thermique** (`thermal-shock`) | Braise + Givre | Or | jouable (lot B) |
| **Constellation miroir** (`mirror-constellation`) | Aurore + Écho | Or | jouable (lot B) |
| Orage conducteur (`conductive-storm`) | Foudre + Marée | Or | définie, lot D |
| Cyclone infernal (`inferno-cyclone`) | Souffle + Braise | Prismatique | définie, lot D |
| Armure de givre (`frost-armor`) | Marée + Givre | Or | définie, lot D |

## 3. Éligibilité, tirage, perte de synergie

- **Éligible** si au moins 2 gardiens **distincts** de chaque famille sont déployés (`RULES.minPerFamily`).
  - Un gardien à double famille compte pour ses deux familles.
  - Les copies d'un même gardien ne comptent qu'une fois.
  - L'Emblème des familles ne suffit pas (`RULES.countEmblem: false`).
- **Tirage** :
  - les fusions sont **hors du tirage normal** ;
  - si au moins une fusion éligible n'est pas encore acquise, elle remplace le dernier des trois choix avec une probabilité de **50 %** (`RULES.offerChance`, configurable) ;
  - une seule fusion par offre, jamais une fusion impossible, jamais une fusion déjà acquise (plafond 1) ;
  - sans fusion éligible, aucun tirage aléatoire supplémentaire : les graines et les offres sont identiques à la V0.30.
  - Mesuré sur 4 000 tirages : 50 ± 3 % d'offres contiennent la fusion éligible.
- **Perte d'une synergie** :
  - l'augment reste acquis mais devient **inactif** : icône grisée dans la liste des pouvoirs, mention « inactive » et conditions manquantes dans sa fenêtre ;
  - il se réactive dès que les deux familles sont de nouveau réunies ;
  - rien d'autre à sauvegarder : l'état actif se recalcule depuis le terrain.
- **Interface** :
  - la carte d'offre affiche la rareté, « Fusion X + Y », l'état et les comptes (« Active · Foudre 2/2 · Crépuscule 2/2 »), le texte court et les limites ;
  - la fenêtre d'un pouvoir acquis donne la description, les conditions, les interactions et les limites.

## 4. Les trois fusions pilotes

Tous les effets passent par la couche `FUSION31` (`scripts/fusion31-runtime.inc.js`). Ils sont étiquetés « fusion » : ils ne relancent jamais de chaîne, d'éclat, de clone ni d'autre fusion.

### Foudre noire (Foudre + Crépuscule)
- Chaque **rebond** d'une chaîne d'attaque d'un gardien Foudre libère une explosion d'ombre autour de la cible touchée.
- Dégâts : 35 % des dégâts du rebond, +12 % par rebond supplémentaire, 80 % au plus.
- Rayon 34, 4 cibles au plus par explosion (la cible du rebond est exclue), 4 explosions au plus par chaîne.
- Boss et élites : 50 %.
- Rendu : arc violet sombre entre les cibles et détonation d'ombre.

### Choc thermique (Braise + Givre)
- Une **compétence, un éclat ou une fracture** de Givre qui frappe un ennemi portant au moins **2 charges** de brûlure déclenche une explosion de vapeur.
- Elle consomme 2 charges.
- Dégâts : (160 % + 20 % par charge) des dégâts moyens des membres Braise, sur 6 cibles dans un rayon de 40.
- Une explosion par ennemi toutes les 2,5 s. Boss et élites : 50 %.
- Deux ajustements après mesure :
  - seuil passé de 3 à 2 charges : à 3 charges, la vapeur se déclenchait environ une fois par vague ;
  - déclencheur élargi à la frappe principale de la compétence Givre : en temps réel, les éclats visent l'ennemi le plus avancé, souvent pas encore brûlé, et la vapeur ne se déclenchait presque jamais en début de vague.
- Rendu : cœur blanc, halo orange, onde bleutée, nuage qui monte.

### Constellation miroir (Aurore + Écho)
- Un clone Écho né de la compétence d'un gardien **couvert par la constellation Aurore** devient astral : +30 % de dégâts.
- Il dépose une **étoile de soutien** sur l'allié le plus proche : +20 % de cadence pendant 3 s, en réutilisant l'inspiration existante (pas de cumul de valeur). Une étoile toutes les 1,5 s.
- Les règles Écho restent intactes : pas de clone de clone, pas de mana gagné.

## 5. Interactions entre augments

| Combinaison | Règle |
|---|---|
| Foudre noire + Ricochets | Les chaînes plus longues donnent plus de rebonds. Le plafond de 4 explosions par chaîne reste en vigueur. |
| Foudre noire + Prisme | Chaque projectile a sa propre chaîne et son propre plafond. |
| Toute fusion + Supernova | Une cible tuée par une fusion peut exploser ; l'explosion de Supernova ne déclenche pas de fusion. |
| Choc thermique + clones Écho de Givre | Les éclats des clones peuvent déclencher la vapeur, avec le même délai par ennemi. |
| Foudre noire + Choc thermique | Indépendants : les explosions d'ombre ne sont ni des éclats ni des chaînes. Contrôle navigateur sans boucle. |
| Constellation miroir + Résonance ultime | La Résonance n'agit que sur la compétence d'origine, jamais sur un clone. |

## 6. Démonstration

- Page `meta/fusion31-demo.html` : une carte par fusion, avec trois liens :
  - « Avec » : l'augment est acquis ;
  - « Sans » : même partie sans l'augment ;
  - « Inactif » : l'augment est acquis mais une famille manque.
- Paramètre moteur : `?fusion31demo=<id>[&avant=1|&inactive=1]`. Partie Chaos, vague 16, composition dédiée 3★.
- `?fusion31=off` désactive tous les effets de fusion (comparaison).

## 7. Mesures d'équilibrage (`audit/fusion31-measure.json`)

Protocole :
- même graine, même composition, mêmes rangs (3★), avec et sans l'augment de fusion ;
- augments de base communs : Puissance + Hypercadence ;
- **30 graines** × 3 fusions × vagues 16 (horde), 20 (boss invocateur) et 25 (horde) × 2 placements (ordre normal et inversé), soit 1 080 parties, 120 s simulées au plus, aucune action.

| Fusion | Vague | Gain de temps | Placement A / B | Tourelles perdues sans → avec | Déclenchements/s | Dégâts de fusion (dont boss) |
|---|---|---|---|---|---|---|
| Foudre noire | 16 | 0,3 % | 0,6 / 0 % | 0,2 → 0,2 | 1,0 | 1 181 |
| | 20 | 4,1 % | 7,0 / 0,9 % | 0 → 0 | 1,6 | 4 345 (468) |
| | 25 | **12,9 %** | **20,7 / 5,7 %** | 2,9 → 2,0 | 3,1 | 14 209 |
| Choc thermique (règle finale, `audit/fusion31-measure-thermal-v2.json`) | 16 | −0,2 % | 0 / −0,4 % | 0,5 → 0,5 | 0,0 | — |
| | 20 | 7,8 % | 3,6 / 10,5 % | 0 → 0 | 0,2 | (707) |
| | 25 | 4,7 % | 4,3 / 5,0 % | 4,9 → 4,5 ; PV du Nexus 5,4 → 2,9 | 0,1 | — |
| Constellation miroir | 16 | 1,1 % | −0,2 / 2,3 % | 0,4 → 0,3 | 0,4 | 421 |
| | 20 | 9,2 % | 9,1 / 9,2 % | 0 → 0 | 0,6 | 1 064 |
| | 25 | 7,5 % | 12,1 / 4,1 % | 3,6 → 3,3 | 0,5 | 1 721 |

- **Aucune défaite**, avec ou sans fusion. Les fusions accélèrent les vagues de 4 à 13 %, sans être nécessaires pour les franchir.
- Vague 16 : la durée est fixée par l'arrivée des ennemis, d'où des écarts nuls.
- **Foudre noire** est la plus forte contre les hordes denses (vague 25) et **très sensible au placement** : entre 5,7 et 20,7 %. Les explosions ont besoin d'ennemis groupés autour des cibles de chaîne.
- **Choc thermique** est la plus efficace contre le boss invocateur (vague 20) : la vapeur frappe le boss et ses Ombres groupées.
- **Constellation miroir** est stable quel que soit le placement à la vague 20. Son bonus ne compte pas les dégâts sur le boss séparément.
- Proposition de réglage : aucun changement urgent. Si Foudre noire devait être moins dépendante du placement, porter `radius` de 34 à 40. Pour Choc thermique, `minCharges` 2 est conservé.

## 8. VFX Painted Spells (laboratoire)

- **Pack** : récupéré depuis Google Drive avec le connecteur (le téléchargement direct est bloqué par le réseau de la session). `LICENSE.txt` a été lu.
- **Intégré** (`meta/art/vfx/painted-spells/`, 7,1 Mo) : seulement les spritesheets WebP et les atlas lus par le moteur (`full`, `back`, `front`, `hit`), `source_info.json`, `manifest.json`, `LICENSE.txt` et une `NOTICE.md`.
  - Le pack brut (guides, aperçu, archive) n'est pas versionné.
  - Le dépôt GitHub est **privé**. L'usage en jeu est autorisé par la licence. Le dossier ne doit pas être publié comme pack indépendant, et les fichiers ne doivent servir à aucun entraînement ni aucune évaluation d'IA.
- **Moteur** (`scripts/vfx31-runtime.inc.js`) :
  - deux canevas : arrière (sous gardiens et démons) et avant (au-dessus) ;
  - lecture des atlas recalculés, dimensions des canevas d'origine du manifeste, placement par `target_feet_normalized` ;
  - 30 images/s avec durée préservée, temps du jeu (pause et vitesse ×2 respectées) ;
  - 6 effets simultanés au plus ;
  - aucune animation en mouvement réduit ou avec les effets coupés ;
  - préchargement au début de la partie ;
  - aucune incidence sur les calculs.
- **Déclencheurs réels** : lancement de compétence (`castSkill`), selon la famille du lanceur :
  - Givre → Frost Burst sur la cible ;
  - Braise → Ember Crescent sur la cible ;
  - soin Sylve → Verdant Mend aux pieds du soigneur ;
  - bouclier Marée → Gilded Deflection sur le gardien ;
  - boucliers Marée de début de vague → Gilded Deflection (3 au plus).
- **Modes** (`?vfx31=`) :
  - `ancien` (par défaut, rien ne change sans validation) ;
  - `impact` : clip d'impact de 16 images sur la cible ;
  - `complet` : animation entière, retournée si le lanceur est à droite ;
  - `calques` : calque arrière derrière la cible et calque avant devant.
- **Laboratoire** `?vfx31lab=1` : gardiens réels, démons immobiles sur le chemin, boutons pour chaque sort, rendu et vitesse (×1, ×0,5, ×0,25).
- **Constats de direction artistique** :
  - Frost Burst et Verdant Mend s'intègrent bien ;
  - Ember Crescent se termine par des cristaux **violets**, plus proches du Crépuscule que de Braise ;
  - Gilded Deflection est **doré** : je l'ai teinté vers le bleu pour Marée, mais c'est une parade, pas une protection d'eau. Il conviendrait mieux à Aurore, ou à une parade.

## 8 bis. Performances (partie chargée)

Vague 24, 8 gardiens 3★ (Foudre, Givre, Braise, Crépuscule, Aurore, Écho, Sylve), augments Puissance, Prisme, Ricochets, Hypercadence et Résonance, plus les 3 fusions. Chromium sans carte graphique, 390×844 à 2×, 8 s mesurées, 2 essais.

| Configuration | Processeur normal (images/s, pire image) | Processeur ralenti ×4 |
|---|---|---|
| Référence V0.30 | 56–57, 33–50 ms | 14,5–15,3, 283–333 ms |
| 3 fusions, rendu ancien | 57, 50 ms | 13,5–16, 333–350 ms |
| 3 fusions + VFX Painted Spells (calques) | 55,5–56,4, 50–67 ms | 17,5–19,5, 233–300 ms |

Corrections apportées par cette mesure :
- **Effets visuels de fusion plafonnés** à 10 par seconde de jeu (les dégâts restent appliqués). Avec Prisme et Ricochets, les explosions de Foudre noire faisaient tomber le mobile modeste de 19 à 13 images/s.
- **À-coups au premier affichage d'une planche Painted Spells** : 217 ms sur processeur normal, jusqu'à 1,3 s sur processeur ralenti. Corrigé par un décodage et un préchauffage hors écran entre les vagues. Seules les planches des familles présentes sont chargées : une planche décodée pèse environ 16 Mo en mémoire.
- Le coût du dessin des VFX est de 1 à 2 ms par seconde.
- **Recommandation mobile** : préférer le mode `complet` (une planche par sort) au mode `calques` (deux planches), et réserver les animations peintes aux compétences, pas aux attaques de base.

## 9. Assets définitifs à produire

| Effet | Pour | Format conseillé |
|---|---|---|
| Arc de foudre noire (texture de chaîne animée), détonation d'ombre | Foudre noire | spritesheet RGBA, 12 à 16 images, environ 128×128 ; traînée répétable 256×32 |
| Nuage de vapeur et onde thermique (orange vers bleu) | Choc thermique | spritesheet RGBA, 16 à 20 images, environ 192×192, arrière et avant |
| Clone astral (filtre doré, étincelles), étoile de soutien | Constellation miroir | spritesheet 12 images, 96×96 ; étoile 8 images, 48×48 |
| Tornade enflammée | Cyclone infernal (lot D) | boucle de 16 images, 128×192, arrière et avant |
| Réseau électrique aqueux | Orage conducteur (lot D) | traînée de 256×32, impulsion de 12 images |
| Bouclier cristallin et éclats | Armure de givre (lot D) | 2 spritesheets : bouclier 96×96, bris de 14 images 160×160 |
| Impact de feu sans cristaux violets | Braise (remplace Ember Crescent) | même gabarit qu'Ember Crescent |
| Bouclier aqueux | Marée (remplace Gilded Deflection) | même gabarit que Gilded Deflection |

## 10. Tests

- `tests/fusion31.test.mjs` (5 tests unitaires) : registre, éligibilité, proportion du tirage, jamais deux fois, reproductibilité, résumés et plafonds.
- `tests/fusion31-browser.mjs` (6 contrôles navigateur) :
  - déclenchements bornés ;
  - inactif puis réactivé ;
  - reproductible, mêmes calculs avec les effets coupés, identique à la V0.30 quand la fusion est désactivée ;
  - reprise avec fusion et avec un Emblème en cours ;
  - carte d'offre ;
  - pause ;
  - combinaisons sans boucle.
- `tests/fusion31-measure-browser.mjs` : campagne d'équilibrage.

## Mise à jour : effets peints par défaut et carte dézoomée

- **Effets peints dans la partie normale.** Le mode `complet` est maintenant celui par défaut : les animations Painted Spells se jouent sans paramètre d'adresse.
  - Sorts concernés : FrostBurst pour Givre, EmberCrescent pour Braise, VerdantMend pour le soin Sylve, GildedDeflection pour les boucliers Marée.
  - `?vfx31=ancien` rétablit le rendu précédent, `?vfx31=calques` donne la version séparée en plans arrière et avant.
  - Rien ne se lance en mouvement réduit ou quand les effets sont coupés.
- **Les fusions restent un augment du mode Chaos (partie infinie).** C'est le seul mode qui propose des augments.
- **Carte dézoomée.** Le terrain est affiché à 88 % de la place disponible, réglé par `STAGE_ZOOM` dans `layoutStage`.
  - La marge libérée va surtout en haut (`STAGE_TOP` = 0,72), pour voir le portail et les barres de vie des boss qui apparaissent au bord supérieur.
  - Les positions de jeu sont inchangées, seul l'affichage change.

## Mise à jour : lisibilité des effets peints et découpes

### Lisibilité

Chaque sort est découpé en phases mesurées image par image dans les planches.

- **Charge** sur le lanceur : un anneau au sol et un halo à la couleur du sort, sous le gardien qui lance. On voit qui agit.
- **Vol** : le projectile part du gardien, réorienté vers sa vraie cible. La trajectoire suit celle mesurée dans la planche, et le dessin ne passe jamais à l'envers.
- **Impact** sur la cible.

Les images vides du début des planches (0,3 s) sont sautées : l'effet suit le lancement de la compétence.

Application à chaque sort :

| Sort | Comportement |
|---|---|
| Givre (FrostBurst) | L'éclat de glace part du gardien Givre et explose sur l'ennemi visé. |
| Braise (EmberCrescent) | Le croissant part du gardien Braise. Le projectile en vol est réduit (55 %). La fin de planche, des cristaux violets, est recolorée en braises orangées par un fondu, sans couper l'animation. |
| Bouclier Marée (GildedDeflection, teinté eau) | L'orbe se forme sur le gardien Marée, puis un orbe vole vers chaque allié protégé (4 au plus) et éclate sur lui. Les boucliers de début de vague partent du gardien Marée le plus proche. |
| Soin Sylve (VerdantMend) | Grand soin sous le soigneur, fil vert lumineux vers chaque allié soigné, petit soin sur les 3 plus blessés. |

### Découpes corrigées

- Les deux canevas d'effets couvrent toute la zone de combat, plus seulement le terrain. Depuis le dézoom, les effets près des bords étaient coupés.
- Un effet dont la planche n'est pas encore prête attend au lieu de démarrer amputé de son début. Il est abandonné après 0,6 s.
- Plafond porté de 6 à 16 animations simultanées : il évite de sauter des boucliers ou des soins en combat chargé.

### Autres corrections

- Les effets se jouent dans **tous les modes** : histoire, bac à sable, infini et Chaos. Avant, ils ne se jouaient qu'en Chaos.
- La teinte Marée et la recoloration Braise sont appliquées une seule fois aux pixels au chargement, au lieu d'un filtre à chaque image. Cela marche aussi sur Safari iOS, qui ne gère pas ce filtre.
  - Coût de dessin : environ 5,6 ms par image avant, moins de 0,2 ms après.
