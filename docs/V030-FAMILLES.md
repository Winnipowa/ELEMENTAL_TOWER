# Elemental Tower 0.30 — Identités de familles

Document de référence technique du chantier `feature/v030-family-identities` (non fusionné dans `main`).

**Statut : les huit familles retravaillées sont jouables en prototype, en mode Chaos uniquement.** Sylve reste inchangée. Les effets visuels sont provisoires et dessinés en code : ce n'est pas une direction artistique définitive.

Sommaire : [1. Audit 0.29](#1-audit-des-familles-au-main-029) · [2. Architecture](#2-architecture) · [3. Les huit mécaniques](#3-les-huit-mécaniques) · [4. Écho et les autres familles](#4-règles-des-clones-écho-par-catégorie-deffet) · [5. Augments, classes, modes](#5-augments-classes-et-modes) · [6. Reproductibilité](#6-reproductibilité-et-sauvegardes) · [7. Performances et lisibilité](#7-performances-et-lisibilité) · [8. Démonstration](#8-démonstration) · [9. Sylve](#9-sylve--trois-pistes-non-implémentées) · [10. Tests](#10-tests) · [11. Assets à produire](#11-assets-encore-nécessaires)

Mesures d'équilibrage : [V030-MESURES.md](V030-MESURES.md). Comparaison visuelle : [v030-avant-apres.png](v030-avant-apres.png).

---

## 1. Audit des familles au `main` 0.29

| Donnée | Source canonique | Génération |
|---|---|---|
| Paliers et effets des 9 familles | `meta/data/taxonomy-0.23.json` | `scripts/sync-balance-data.mjs` → JSON embarqué du moteur → `scripts/build-catalog.mjs` → `meta/data/catalog.integrated.json` (généré : ne jamais l'éditer à la main) |
| Appartenances (2 familles par gardien) | `meta/data/dual-families.json` | idem |
| Profils de compétences 1★–5★ | `meta/engine/guardian-profiles.js` | `scripts/experience28-runtime.inc.js` |

Bonus historiques, conservés intacts dans la taxonomie (le drapeau `legacy` les réactive) :

| Famille | Palier bas | Palier haut |
|---|---|---|
| Aurore | cadence ×1,15 | cadence ×1,30 |
| Sylve | portée ×1,15 | portée ×1,30 |
| Crépuscule | dégâts ×1,20 | dégâts ×1,40 |
| Foudre | chaîne 3 cibles, 75 % | chaîne 5 cibles, 85 % (en Chaos, chaîne par gardien du profil 0.28) |
| Écho | 2 projectiles | 3 projectiles |
| Braise | dégâts ×1,20 (2) | dégâts ×1,40 (3) |
| Marée | portée ×1,15 | portée ×1,30 |
| Givre | ralentissement 15 % 1 s | 30 % 1,5 s |
| Souffle | cadence ×1,15 | cadence ×1,30 |

## 2. Architecture

```
meta/engine/family-mechanics.js     registre pur : valeurs, drapeaux, géométrie, tirages, textes, compositions de démo
scripts/family30-runtime.inc.js     couche moteur FAMILY30 (dernière couche, avant GameBridge)
scripts/sync-family30.mjs           injection idempotente (appelée par npm run build:catalog)
meta/engine/family30-combat.css     effets visuels provisoires
meta/family30-demo.html             page de démonstration (8 familles × 2 paliers, avant/après)
tests/family30.test.mjs             tests unitaires du registre
tests/family30-browser.mjs          20 contrôles du moteur réel
tests/family30-measure-browser.mjs  campagne d'équilibrage → audit/family30-measures.json et audit/family30-runs.csv
tests/family30-perf-browser.mjs     analyse de performance → audit/family30-perf.json
tests/family30-endgame-browser.mjs  fin de partie, vagues 80 à 130 → audit/family30-endgame.json
tests/family30-analyze.mjs          analyse « famille isolée » → audit/family30-isolated.json
tests/family30-value.mjs            valeur de chaque famille → audit/family30-value.json
```

- **Un seul système configurable.** Toutes les valeurs sont dans `ElementalFamilies30.CONFIG`. Chaque famille a un drapeau `v030` ou `legacy`. En `v030`, le bonus historique de la taxonomie est retiré pour cette famille, ce qui interdit tout cumul silencieux. Aucune famille n'a deux implémentations concurrentes. Foudre, par exemple, réutilise la chaîne du profil 0.28 au lieu d'un second système de rebonds.
- **Drapeaux.** Par défaut, les huit familles sont en `v030` et Sylve en `legacy`. Priorité croissante : défaut → `localStorage['elemental-tower.family30.flags']` → paramètre d'URL `?family30=…` → option `newGame(…, {family30})`. Les drapeaux sont figés au début de la run et sérialisés dans la sauvegarde.
- **Effets visuels.** `?family30fx=full|reduced|off` (ou `localStorage['elemental-tower.family30.fx']`). La simulation ne lit jamais le DOM, donc changer ce niveau ne modifie aucun calcul ; un contrôle navigateur le vérifie.
- **Événements utilisés** : `shoot` (cycle d'attaque, mana), `chaosAfterHit` (chaque impact et rebond), `dealDamage` (attribution des sources), `castSkill` (compétence originale), `siegeHit29` (dégâts subis par les tourelles), fin de `updateBattle` (éliminations), `startWave`, `completeWave`.

## 3. Les huit mécaniques

Valeurs retenues après la campagne de mesures, toutes modifiables dans `CONFIG`. Les paliers comptent des gardiens **distincts**, et le palier supérieur **remplace** le précédent.

### Aurore — Constellation céleste (variante mixte validée)

| | Palier 2 | Palier 4 |
|---|---|---|
| Cadence des gardiens couverts (toutes familles) | +10 % | +15 % |
| Dégâts de compétence des gardiens couverts | +15 % | +25 % |
| Rayon de couverture par étoile | 85 | 115 (étoiles intermédiaires : 92) |
| Bénédiction | — | toutes les 6 s : prochaine attaque +60 %, compétence déclenchée +30 % |

Rendu :
- Une étoile flotte au-dessus de la tête de chaque Aurore. Les étoiles sont dans une couche au-dessus des gardiens et ne captent jamais le toucher.
- Elles sont reliées par un arbre couvrant minimal, avec des traits dorés doublés d'un halo.
- Palier 4 : étoiles plus grandes avec rayons tournants, étoiles intermédiaires et poussière d'étoiles sur les liens.
- Scintillements au-dessus des gardiens couverts, halo sur un gardien béni, pulsation de la constellation à chaque bénédiction.
- Cercles de zone visibles en préparation, estompés pendant la vague.
- La constellation n'attaque jamais.

### Crépuscule — Sentinelles du Crépuscule (variante retenue)

De petites sentinelles spectrales surgissent entre les gardiens, mitraillent les démons de projectiles violets, disparaissent puis reviennent.

| Paramètre (`CONFIG.crepuscule.sentinels`) | Palier 2 | Palier 4 |
|---|---|---|
| Sentinelles simultanées | 2 | 4 |
| Présence puis absence | 3,5 s puis 3,5 s | 3,5 s puis 3,5 s |
| Décalage de cycle entre sentinelles | 0,6 s | 0,6 s |
| Tir | toutes les 0,5 s, sur l'ennemi le plus avancé à moins de 130 | idem |
| Dégâts par tir | 60 % des dégâts d'attaque moyens des membres (valeur figée en début de vague) | idem |

- **Cycle déterministe** : la sentinelle k apparaît à 0,6 × k s, puis alterne 3,5 s de présence et 3,5 s d'absence ; 7 tirs par présence. Le calcul ne dépend jamais des animations. Les cycles repartent de zéro à chaque vague. Jamais plus de 2 ou 4 sentinelles actives (test unitaire sur 60 s, contrôle navigateur).
- **Placement — plusieurs points d'apparition** (itération 4) : au début de la vague, un réservoir de 10 points (`pool`) est calculé à partir des socles occupés, sur une plus grande partie du chemin (à moins de 320 d'un gardien, `poolNearGuardian`).
  - **À chaque apparition**, la sentinelle choisit le point libre (non occupé par une autre sentinelle présente) qui a le plus d'ennemis à portée de tir ; à égalité, le plus proche de l'ennemi le plus avancé (`pickSentinelSpot`, déterministe). Sans ennemi, elle reprend son point de départ. Elle ne se déplace jamais pendant sa présence.
  - Contrôle navigateur : au moins 6 points, déplacements effectifs, et au moins 80 % des apparitions ont un ennemi à portée.
  - Zone de recherche : près du chemin sans être dessus (16 à 70 du chemin), à moins de 150 d'un gardien pour les points de départ, au plus près des membres Crépuscule.
  - Exclusions : à plus de 54 de tout socle, en dehors de la silhouette et de l'étiquette de nom des gardiens. Deux sentinelles sont espacées d'au moins 40.
  - Si le terrain est trop encombré, des positions de secours prédéfinies et testées prennent le relais.
  - Contrôle navigateur : aucun chevauchement avec les socles, les gardiens et leurs étiquettes, dans quatre dispositions.
- **Hors système** : les sentinelles n'occupent aucun socle, ne sont ni achetables, ni fusionnables, ni déplaçables, ne comptent dans aucune synergie et ne captent ni clic ni toucher.
- **Palier figé au début de la vague** : si un membre est détruit, les sentinelles restent jusqu'à la fin de la vague, puis disparaissent proprement.
- **Augments, règle explicite** :
  - Puissance instable s'applique aux tirs ; Hypercadence, Ricochets et Prisme ne s'y appliquent pas.
  - Les tirs n'invoquent rien et ne déclenchent aucun clone ni aucune réaction.
  - Supernova peut faire exploser une cible tuée, sans récursion, comme pour toute autre source.
- **Animations**, sans effet sur le calcul ni recréation d'objets (les nœuds sont réutilisés d'un cycle à l'autre) :
  - apparition en 0,3 s : cercle runique, particules qui convergent, petit rebond ;
  - repos : flottement, aura ;
  - tir : pose de frappe 0,22 s avec impulsion, trait violet ;
  - disparition en 0,35 s : translucide, particules, le cercle se referme.

  Taille affichée 34 px, environ 28 px de créature visible. Elles utilisent provisoirement l'illustration Naissante, dont le design est celui de la planche (capuche, cornes, yeux magenta, lune). Vidéo : [v030-sentinelles.webm](v030-sentinelles.webm).

### Crépuscule — Moisson des âmes (variante de comparaison, `CONFIG.crepuscule.variant='ames'` ou `?family30crep=ames`)

Conservée jusqu'à validation des Sentinelles ; les deux systèmes ne se cumulent jamais (contrôle navigateur). Les illustrations Naissante, Éveillée et Exaltée restent dans `meta/art/crepuscule/`.

- **Âmes**, comptées sur la vague en cours seulement :
  - 1 par élimination alliée ;
  - 2 si l'élimination vient d'un membre ou d'une ombre ;
  - 8 par boss ou élite ;
  - plus 1 âme par tranche de 5 % des PV d'un boss ou d'une élite (20 au maximum par boss).
- **Invocations** : 1 au palier 2, 2 au palier 4. La première apparaît à 4 âmes, la seconde à 12.
- **Palier figé au début de la vague** : les ombres restent jusqu'à la fin de la vague même si un membre est détruit. Leur puissance de base garde aussi la valeur de début de vague.
- **Puissance** : coefficient × dégâts d'attaque moyens des membres distincts × (1 + 1,5 % par âme, plafonné à 60 âmes) × multiplicateur de stade. Le coefficient est configurable : 60, 75 et 90 % ont été mesurés, 75 % est retenu (voir les mesures).
- **Stades** :
  - Naissante (0 âme, ×1), Éveillée (15 âmes, ×1,15), Exaltée (35 âmes, ×1,3) : illustrations définitives de la planche « Familiers de l'Entre-jour » (`meta/art/crepuscule/`), affichées à 44, 54 et 68 px. Pose de frappe dédiée pour chaque stade. Les frappes de l'Exaltée laissent une entaille spectrale et touchent aussi 2 voisins à 40 %.
  - Chaque changement de stade déclenche un éclair et une étiquette en combat.
- Les ombres n'occupent pas de socle, ne comptent pas comme membres et ne peuvent pas être ciblées.

### Écho — Clones de compétences

| | Palier 2 | Palier 4 |
|---|---|---|
| Lanceur Écho | 30 % | **60 %** |
| Allié à moins de 150 d'un Écho | 15 % | **35 %** |
| 2e clone (tirage distinct, si le 1er apparaît) | — | 35 % |

- **Résonance des membres Écho** (ajoutée après la campagne de mesures) :
  - +6 mana au palier 2, +12 au palier 4, par cycle d'attaque réel, dans le plafond global de 18 par cycle.
  - Une attaque a 35 % (palier 2) puis 60 % (palier 4) de chance de résonner sur un **autre** ennemi à portée, le plus avancé, à 80 % puis 100 % des dégâts d'attaque.
  - Cette résonance ne donne ni mana, ni critique, ni rebond, ni effet secondaire.
  - Raison : les clones ne copient que les compétences (15 à 20 % des dégâts). L'ancien bonus triplait les projectiles et, par effet de bord, doublait le mana, donc la fréquence des compétences. Sans résonance, Écho ne valait que 4 à 8 % ; avec elle, 17 %. Détails dans les mesures.
- Un seul tirage par compétence, quel que soit le nombre d'Écho proches.
- Silhouette spectrale : l'illustration du lanceur, teintée de violet (2e clone en rose), apparaît à côté du personnage, gauche puis droite.
- Pose de lancement : élan et éclat. Les rayons et impacts violets reproduisent la compétence vers ses cibles.
- Étiquette « ÉCHO » ou « ÉCHO ×2 » attachée à la silhouette, donc lisible même quand plusieurs compétences partent en même temps.
- Dissolution en sept particules violettes. Présence visuelle 0,85 s, effets résolus 0,12 et 0,24 s après le lancement original, qui n'est jamais retardé.
- Au plus 4 silhouettes visibles en même temps ; au-delà, l'effet est résolu sans silhouette.

### Foudre — Chaînes et surcharge

- **Chaînes conservées** : chaîne du profil 0.28 de chaque gardien Foudre (rareté + 1 cibles, +2 à 5★, 78 % par rebond).
- **Jauge commune** : chaque rebond réussi d'une attaque Foudre ajoute 1 charge (24 au palier 2, 30 au palier 4).
- **Palier 2** : jauge pleine → la prochaine attaque Foudre devient un arc surchargé (+2 cibles, 90 % par rebond) et vide la jauge.
- **Palier 4** :
  - Chaînes des membres : +1 cible, 85 % par rebond.
  - Jauge pleine → décharge électrique centrée sur le groupe le plus dense : rayon 70, 250 % des dégâts moyens des membres, 10 cibles au maximum.
  - Contre les boss et les élites : 35 % seulement. Au plus une décharge toutes les 3 s.
  - La décharge ne recharge pas la jauge.
- Rendu : crépitements sur les membres au-delà de 60 % de jauge, jauge discrète dans l'indicateur, anneau de décharge avec éclairs.

### Braise — Combustion (paliers 2/3 conservés)

- **Charges de brûlure** : +1 par attaque d'un membre (+2 par compétence), 5 au maximum, durée 4 s.
- **Zone de chaleur** autour de chaque Braise : rayon 55 (palier 2) ou 65 (palier 3), étendu si nécessaire jusqu'au chemin + 24.
  - Constat de l'audit : depuis le socle en bas à droite (S8), une zone de 65 ne touchait jamais le chemin. Avec le rayon étendu, chaque socle couvre au moins 4 % du chemin (test unitaire).
- **Dégâts** :
  - Palier 2 : (10 % + 8 % par charge) des dégâts moyens des membres, par seconde.
  - Palier 3 : (18 % + 14 % par charge).
  - La croissance est linéaire, jamais exponentielle.
- **Zones qui se chevauchent** : un ennemi ne subit qu'une zone par pas de calcul (contrôle navigateur).
- **Palier 3** : un ennemi portant 4 charges dans une zone déclenche une pulsation de flammes (rayon 40, 100 %, 6 cibles), qui consomme 3 charges. Au plus une pulsation toutes les 1,5 s par zone.
- Rendu : halo de chaleur au sol avec bord pointillé et braises, pastilles de charges au-dessus des ennemis, anneau de pulsation.
- Comparaison 2/4 : à faire séparément, comme demandé.

### Givre — Fracture cristalline

- **Compétence d'un membre Givre** : des éclats touchent les ennemis autour de la cible principale.
  - Palier 2 : 5 éclats, rayon 50, 60 % des dégâts du sort.
  - Palier 4 : 8 éclats, rayon 60, 90 %.
- **Palier 4** : un ennemi gelé ou ralenti subit en plus une fracture de 100 %, une seule fois par cible et par sort.
- **Règles anti-réaction** :
  - Les éclats ne déclenchent ni éclats, ni clones, ni charges Foudre.
  - Un clone Écho d'un sort Givre produit des éclats à 75 % (2e clone : 50 %), mais **jamais de fracture**.
  - Les gels gardent le verrou de résistance existant (2,5 s ; élites 4 s ; boss 0,35 s au maximum).
- Rendu : cristaux qui apparaissent puis se brisent, onde de choc, fracture en étoile.

### Marée — Protection et mana

| | Palier 2 | Palier 4 |
|---|---|---|
| Bouclier aqueux des membres, à chaque vague | 10 % des PV max | 16 % |
| Résistance aux dégâts de siège (membres) | −10 % | −15 % |
| Mana par cycle d'attaque réel (membres) | +2 | +3 |
| Alliés à moins de 150 d'un membre | — | bouclier de 8 % |
| Vague protectrice | — | toutes les 8 s, restaure 25 % des boucliers aqueux |

- Les boucliers passent par `DEFENSE.shield`, donc par le plafond existant de 100 % des PV.
- Le mana Marée reste sous le plafond de 18 par cycle et ne s'applique qu'à un vrai cycle d'attaque. Les clones Écho ne génèrent jamais de mana : la boucle Écho + Marée est donc bornée (contrôle navigateur).
- Rendu : bulle d'eau sur les gardiens protégés, onde bleue à chaque vague protectrice.

### Souffle — Répulsion et tornade

- **Attaques des membres** : recul de 6 (palier 2) ou 8 (palier 4) le long du chemin, une fois toutes les 2,5 s par ennemi (1,2 s avant l'itération 4). Boss et élites : insensibles.
- La résistance au vent des compétences (Zéphyr, etc.) n'est ni consommée ni contournée.
- **Palier 4 : tornade.** Toutes les 12 s, une tornade **part du Nexus et remonte tout le chemin** jusqu'à l'entrée, à 320 unités par seconde, sur les coordonnées réelles du chemin (contrôle navigateur).
  - Chaque ennemi traversé est touché une seule fois : ralenti de 30 % pendant 1,2 s et repoussé de 20.
- **Recul non continu** (itération 4) : un ennemi ne peut pas rester bloqué en haut de la carte.
  - Plafond Souffle : recul cumulé de 90 par ennemi et par vague (160 avant), attaques et tornade confondues.
  - Plafond global des compétences de vent : 120 par ennemi (`ELEMENTS.WIND_CAP`), en plus de la résistance au vent existante.
- Rendu : rafales, tornade tourbillonnante avec feuilles.

## 4. Règles des clones Écho par catégorie d'effet

| Catégorie | 1er clone | 2e clone | Règle |
|---|---|---|---|
| Dégâts des compétences offensives | 75 % | 50 % | ciblage recalculé depuis le socle du lanceur |
| Gel, ralentissement (durée), recul (distance) | 50 % | 35 % | verrous et résistances existants respectés ; recul compté dans le plafond Souffle |
| Poison | 60 % | 40 % | |
| Soins aux tourelles | 40 % | 30 % | jamais de soin du Nexus |
| Boucliers | 35 % | 25 % | plafond de 100 % des PV |
| Cadence inspirée (Luma) | durée 50 % | durée 35 % | pas de cumul de la valeur |
| Éclats de Givre | 75 % | 50 % | jamais de fracture |
| Charges de brûlure | +1 par cible | +1 | |
| Mana (lanceur ou alliés), écho de Lyra, « Résonance ultime », exécution | jamais | jamais | |
| Invocations | jamais | jamais | aucune compétence actuelle n'invoque ; une ombre Crépuscule n'est pas une compétence |
| Charges Foudre | jamais | jamais | les compétences ne rebondissent pas |

Le clone n'appelle jamais `castSkill`. Il ne peut donc ni relancer de tirage (pas de clone de clone), ni consommer ou gagner du mana, ni déclencher les autres enveloppes de compétence. Le plafond est de 60 clones par vague, toutes sources confondues.

## 4 bis. Classes simplifiées (réglage `classes`, mode Chaos)

Chaque classe a un seul bonus, lisible et conforme à son rôle, réservé aux membres de la classe, avec les paliers du catalogue. L'ancien bonus de la taxonomie est retiré pour les classes concernées.

| Classe | Ancien bonus (0.29) | Bonus 0.30 (palier bas / palier haut) |
|---|---|---|
| Arcaniste | dégâts des attaques +20 / +40 % | 25 % / 40 % de chance qu'une attaque ou une compétence inflige +50 % / +60 % |
| Gardien | dégâts contre les boss +25 / +50 % | **ancien bonus contre les boss conservé** (itération 4) **et** dégâts de siège subis réduits (cumul multiplicatif avec Marée) |
| Soutien | cadence +20 / +40 % | soins et boucliers accordés +25 % / +50 % |
| Contrôleur | portée +20 / +40 % | ralentissements et gels +25 % / +50 % de durée (gels des boss et élites non prolongés) |
| Dévastateur | dégâts des attaques +25 / +50 % | poisons et zones brûlantes +30 % / +60 % |
| Chasseur | cadence +15 / +30 % | inchangé (déjà simple) |

- **Passifs inchangés** : les passifs propres aux classes (tir supplémentaire de l'Arcaniste, critique un cycle sur trois du Chasseur, ralentissement du Gardien) ne changent pas.
- **Tirage Arcaniste** : générateur dédié par vague, reproductible.
- **Aventure** : bonus historiques conservés.
- **Comparaison** : `?family30=classes:legacy` rétablit les anciens bonus de classe.

## 4 ter. Autres changements de cette itération

- **Givre** : palier figé au début de la vague, comme Crépuscule (`lockTierAtWaveStart`).
- **Relances gratuites** : plus de plafond à 9, ni en jeu ni dans la validation des sauvegardes. En fin de vague, la boutique est renouvelée gratuitement ; seul l'augment Fortune insolente ajoute des relances, désormais sans limite.
- **Difficulté** : croissance supplémentaire des PV après la vague 40 portée de 1,5 % à 2,2 % par vague (`PRESSURE_GROWTH`). Les vagues 1 à 40 sont inchangées, et la vague 100 a environ 1,5 fois plus de PV. Le garde-fou de continuité (moins de ×1,10 d'une vague à l'autre) est respecté.
- **Braise** : paliers 2/3 conservés.

## 4 quater. Itération 4 — boss, légendaires, interface

- **Boss et élites** (mode Chaos) :
  - **insensibles aux contrôles** : gel, ralentissement, recul (compétences, Souffle, tornade, clones Écho), via `ELEMENTS.immune` et une enveloppe de `applySlow` ;
  - **PV ×1,5** (`CHAOS.BOSS_TOUGHNESS`) ;
  - **plus de destruction en un coup** : un coup retire au plus 34 % des PV max d'une tourelle (`CONFIG.bosses.maxHitFraction`), bouclier compris. Exception : la rage de siège — après 20 s sur la même cible, une élite n'est plus plafonnée, pour qu'un mur soigné en continu finisse par tomber (comportement 0.29 conservé).
- **Un légendaire par famille** : Ronce (Sylve, comme Sylvar) devient **Épique** (coût 58). Chaque famille principale a désormais exactement un légendaire (contrôle navigateur).
- **Minuteur « Fin de vague »** en haut à droite : retiré.
- **Fiche gardien aérée** : une phrase par ligne, puce colorée selon le sujet de la ligne, mots-clés colorés (mana, coups critiques, feu, poison, gel, foudre, ombre, soins, boucliers, recul, boss, dégâts), nombres en gras, libellés de statistiques et logos de famille colorés (`F30.richText`).

## 4 quinquies. Itération 5 — sentinelles, tornade, vagues spéciales

- **Fenêtre d'une famille ou d'une classe** : même présentation que les compétences (une phrase par ligne, puces et mots-clés colorés), via un observateur sur `#clarity-body`.
- **Sentinelles du Crépuscule** :
  - **jamais trop loin** : si aucun point du réservoir n'a de démon à portée, la sentinelle apparaît sur un point d'urgence à moins de 75 % de sa portée de l'ennemi le plus avancé (`nearEnemySpot`, hors chemin et hors socles) ; si elle reste 0,75 s sans cible pendant sa présence, elle réapparaît près des démons ;
  - **puissance selon le rang** : 80 % (60 % avant) des dégâts d'attaque moyens des membres, +25 % par étoile moyenne des membres Crépuscule au-delà de 1★ (`sentinelDamage`) — en plus des dégâts d'attaque, qui progressent déjà avec les étoiles ;
  - **augments, comme les gardiens** : Puissance et Prisme (dégâts), Hypercadence (cadence de tir), Portée, Prisme (+1 cible par niveau, 3 au plus), Relais (rebonds à 78 %), Givre (ralentissement). Les augments déclenchés à l'impact ou à la mort (Détonation…) s'appliquent déjà via `dealDamage`.
- **Tornade Souffle selon le rang** (`tornadoStats`) : 120 % des dégâts d'attaque moyens des membres à chaque ennemi touché, ralentissement de 30 % pendant 1,2 s, largeur 30 ; par étoile moyenne au-delà de 1★ : dégâts +30 %, ralentissement +5 points (55 % au plus), durée +0,25 s, largeur +3. Le recul (20) reste plafonné.
- **Vagues spéciales** (mode Chaos, `CONFIG.bossWaves`, désactivables avec `?family30boss=off`) : vagues 20, 40, 60, 80, 100…
  - « ALERTE » rouge pendant 3 s (temps de jeu), puis **un seul boss**, lent (vitesse 16), insensible aux contrôles ;
  - PV : une part des PV totaux de la vague normale qu'il remplace (20 : 55 %, 40 : 45 %, 60 et 80 : 25 %, 100 et au-delà : 10 %), réglée pour qu'il reste tuable (`tests/family30-bosswave-browser.mjs`) ;
  - **invocation** : après 4 s, puis toutes les 8 s, le boss s'arrête 1,2 s et invoque des **Ombres** qui marchent vers le sanctuaire. Elles reprennent les illustrations de l'ancienne Moisson des âmes, teintées de rouge :
    - Naissante : rapide (×1,3), fragile ;
    - Éveillée : vitesse normale ;
    - Exaltée : lente (×0,7) et résistante (×3,5 PV d'un blindé) ;
  - composition selon les PV restants du boss : trois Naissantes, puis deux Éveillées et une Naissante sous 2/3, puis une Exaltée et deux Éveillées sous 1/3 ; une créature de plus toutes les 40 vagues, 10 Ombres vivantes au plus ;
  - **priorité** : tant qu'une Ombre vit, les attaques des gardiens la visent en priorité (`priority_kind`) ;
  - fuite : 30 PV du Nexus pour le boss, 1 / 2 / 3 pour les Ombres.

## 4 sexies. Itération 6 — boss toutes les 10 vagues, Emblème des familles

- **Vagues spéciales toutes les 10 vagues** (10, 20, 30…), boss plus résistants : environ ×1,5 PV par rapport à l'itération 5. Le boss reçoit une part des PV de la vague normale qu'il remplace : 70 % (vague 10), 65, 50, 55, 22, 20, 45, 40, 18 %, puis 5 % à partir de la vague 100 (où les élites gonflent le total). Les creux aux vagues 50, 60 et 90 compensent la pression des Ombres, plus forte là. Voir les mesures.
- **Plus d'invocations** :
  - 5 Ombres par invocation (3 avant), une invocation toutes les 6 s (8 avant), la première à 3 s ;
  - une Ombre de plus toutes les 30 vagues, 18 Ombres vivantes au plus ;
  - composition : 5 Naissantes ; sous 2/3 des PV, 3 Éveillées et 2 Naissantes ; sous 1/3, 2 Exaltées, 2 Éveillées et 1 Naissante.
- **Puces de bonus en haut à gauche** : retirées (`CONFIG.hud=false`).
- **Nouvel augment prismatique « Emblème des familles »** (`emblem`, mode Chaos) :
  - une seule fois par partie (`CAPS.emblem=1`), jamais proposé au premier choix ;
  - à la sélection, une fenêtre propose les 9 familles, avec le compte actuel, le compte après l'emblème et le palier débloqué. Le choix est obligatoire (pas de bouton Retour) ;
  - la famille choisie compte **un gardien distinct de plus** pour ses paliers, dès qu'au moins un gardien de cette famille est déployé (`currentSynergies`). Cela vaut pour les mécaniques 0.30 comme pour les bonus historiques ;
  - le choix est sauvegardé dans la reprise (`emblem30`), y compris si la partie est quittée pendant le choix.

## 4 septies. Cartes de base 0.30 : Clairière des gardiens et Vallée du crépuscule

- Deux nouveaux terrains (`meta/data/boards.json`), à partir des illustrations fournies (`meta/art/engine/arena-forest.webp`, `arena-dusk.webp`) :
  - `foret-v1` « Clairière des gardiens » : **carte de base**, apparence `night` ; c'est aussi le terrain par défaut du moteur ;
  - `crepuscule-v1` « Vallée du crépuscule » : **seconde carte de base, offerte**, apparence `dusk`.
- L'ancien terrain `starlit-v1` reste disponible pour les apparences payantes Lagune cosmique et Ruines de comète, ainsi que pour les reprises et classements existants.
- **Chemin et socles mesurés sur l'illustration** :
  - socles : centre du réticule lumineux de chaque socle ;
  - chemin : points posés sur une grille puis recalés au milieu de la chaussée (contraste chaussée / herbe ou roche), lissés et rééchantillonnés tous les 9 unités environ ;
  - le Nexus est le dernier point du chemin.
- **Cadrage** : l'illustration garde ses proportions (941×1672), et `imageTop: -0.16` décale son cadrage pour placer le portail en haut et le Nexus en bas du terrain.
- **Sobre** : sur ces cartes, ni filtre de teinte ni décor animé de l'ancienne carte (portail, lanternes, eau, socle supplémentaire), qui étaient positionnés pour l'ancienne illustration.
- **Gardiens alignés sur les socles** : chaque socle est placé au centre de son réticule ; le gardien se tient au-dessus, aligné sur ce centre (pieds au centre du socle). Contrôle navigateur (`tactics`) à 320, 390 et 430 px de large.
- **Décor animé, sans nouvel asset** : CSS uniquement, au-dessus de l'illustration et sous les gardiens. Les positions sont propres à chaque terrain (`boards.json` → `ambient30`, mesurées sur l'illustration) :
  - chutes d'eau : filets clairs qui descendent, en deux couches à vitesses différentes ;
  - écume au pied des chutes ;
  - scintillements sur les ruisseaux de la Vallée du crépuscule ;
  - portail : deux anneaux qui tournent en sens opposés et un cœur lumineux qui pulse (bleu en forêt, violet au crépuscule).

  Le décor se fige en pause, s'arrête avec la réduction des mouvements et disparaît avec `?family30fx=off`. Aucun effet sur le jeu.
- Captures : `docs/v030-carte-foret.png`, `docs/v030-carte-crepuscule.png`.
- Les mesures d'équilibrage antérieures ont été faites sur `starlit-v1`. Le placement des socles et la longueur du chemin changent un peu les valeurs (portée, zones Braise, sentinelles) ; une nouvelle campagne sur `foret-v1` est conseillée.

## 5. Augments, classes et modes

| Augment | Interaction 0.30 | Garde-fou |
|---|---|---|
| Puissance instable | compétences, clones, éclats, zones Braise, décharge Foudre | additif, inchangé |
| Résonance ultime | compétence originale seulement | pas d'écho sur un clone |
| Source arcanique, Hypercadence | plus de compétences, donc plus de tirages Écho et d'éclats | 60 clones par vague ; aucun mana sur les clones |
| Ricochets | toutes les attaques rebondissent, mais seules celles des membres Foudre chargent la jauge | jauge plafonnée, décharge toutes les 3 s au plus |
| Supernova | les éliminations par les ombres, clones, zones et décharges peuvent exploser et donner des âmes | plafond de 60 âmes ; explosions non récursives (inchangé) |
| Brise-glace, Hiver éternel | les cibles ralenties déclenchent la fracture Givre | une fracture par cible et par sort |
| Vent porteur | reculs des compétences Souffle seulement | le plafond Souffle s'applique aux reculs de famille |
| Sève ardente | poisons, dont ceux des clones | durée inchangée |

- **Classes** : inchangées. Le passif Arcaniste et le critique Chasseur profitent de la bénédiction Aurore.
- **Modes** : les huit mécaniques restent expérimentales en **mode Chaos**. Le **mode Aventure** conserve les bonus historiques, et un contrôle navigateur le vérifie. Une comparaison spécifique sera nécessaire avant de les intégrer à l'Aventure.

## 6. Reproductibilité et sauvegardes

- **Correction** : les bonus d'emplacement étaient tirés avec `crypto.getRandomValues` à chaque nouvelle run. Ils sont maintenant dérivés de la graine (`journeySlotSeed(shopSeed)` dans `scripts/journey-runtime.inc.js`).
  - À graine, décisions, catalogue et configuration identiques, les emplacements et le combat sont identiques (contrôle navigateur).
  - Une graine différente donne des emplacements différents ; l'application tire toujours une graine aléatoire quand le joueur n'en saisit pas, donc la variété est préservée.
- **Compatibilité** : les sauvegardes existantes contiennent leurs `slotBonuses` et `slotSeed`, restaurés tels quels. La reprise valide aussi les emplacements dérivés.
- **État par vague** : âmes, ombres, clones en attente, jauge Foudre, horloges Marée et Souffle. Il est recréé à chaque `startWave` et vidé à `completeWave`. Les sauvegardes Chaos étant prises entre les vagues, il n'a rien à sérialiser. Les drapeaux sont sérialisés (`family30Flags`).
- **Hasard** : seuls les tirages Écho sont aléatoires. Ils utilisent un générateur dédié, initialisé par graine ⊕ numéro de vague, sans jamais consommer ceux de la boutique ou des augments.

## 7. Performances et lisibilité

Voir [V030-MESURES.md](V030-MESURES.md#6-performances) et `audit/family30-perf.json`. Après profilage et optimisation, le coût de calcul est celui des anciens bonus avec les effets coupés, et de 0 à +30 % avec tous les effets ; le jeu reste à 60 images par seconde.

- Plafonds :
  - 40 effets V0.30 simultanés, en plus des 32 de `#fx` ;
  - 4 silhouettes Écho visibles ;
  - 2 ombres ;
  - 1 tornade active ;
  - 6 éclats par sort ;
  - 1 décharge toutes les 3 s ;
  - 1 pulsation par zone toutes les 1,5 s ;
  - 60 clones par vague.
- Durée de vie des effets mesurée en temps de jeu : la pause fige tout, aucun effet ne disparaît pendant la pause.
- `reduce-motion` coupe les animations ; `?family30fx=reduced` garde seulement les effets essentiels (silhouettes, ombres, tornade, décharges, pulsations) ; `off` coupe tout. Les calculs sont identiques dans les trois cas (contrôle navigateur).
- Indicateurs compacts en haut à gauche du terrain, au plus 46 % de sa largeur. Un contrôle navigateur vérifie qu'aucun ne recouvre un gardien. Toutes les couches V0.30 ont `pointer-events:none`, y compris la copie de l'illustration dans les silhouettes.

## 8. Démonstration

- Page **`/meta/family30-demo.html`** : pour chaque famille, un bouton par palier, plus « Avant », la même composition avec les bonus 0.29.
- Accès direct : `/meta/engine/elemental-tower.html?family30demo=<famille>:<palier>`, par exemple `braise:3` ou `souffle:4`. La démo démarre vague 6, gardiens 3★, 3 000 or, collection complète, sans augment.
- Ajouter `&family30=all:legacy` pour la version « avant ».

## 9. Sylve — trois pistes (non implémentées)

Sylve garde portée ×1,15 / ×1,30 ; ses tests de non-régression sont dans `tests/family30.test.mjs` et `tests/family30-browser.mjs`.

1. **Croissance temporaire** : +1 croissance toutes les 4 s en vague (6 au maximum), +4 % de PV et +3 % de dégâts par croissance ; au palier 4, les alliés proches gagnent la moitié.
2. **Plantes sur le terrain** : toutes les 8 s, puis 5 s au palier 4, une ronce pousse sur le chemin près d'un membre. Elle enracine 0,8 s le premier ennemi qui la traverse puis l'empoisonne ; 3 ronces au maximum.
3. **Symbiose** : les membres se lient par paires, au plus proche. Une paire partage 30 % des dégâts subis et 20 % des soins ; au palier 4, +15 % de cadence par paire intacte.

## 10. Tests

| Suite | Contenu |
|---|---|
| `npm test` (`tests/family30.test.mjs`, 17 tests) | drapeaux, Sylve, paliers distincts, compositions de démo, géométrie Aurore, âmes et plafonds Crépuscule, tirages et coefficients Écho, chaînes et décharge Foudre, charges, linéarité et couverture de chaque socle Braise, éclats et fracture Givre, plafond de recul et chemin Souffle, bornes Marée, emplacements dérivés de la graine, injection et syntaxe de la couche |
| `tests/family30-browser.mjs` (29 contrôles, dont l'Emblème des familles ; dont sentinelles plus fortes avec le rang et les augments, tornade selon le rang, vague spéciale complète (ALERTE, boss unique, arrêt pendant l'invocation, stades, boss tué), fenêtre de famille aérée ; dont tornade depuis le Nexus, boss insensibles et coups plafonnés, un légendaire par famille, fiche colorée, points d'apparition des sentinelles ; inclus dans `npm run test:browser`) | voir `audit/family30-browser.json` |
| `npm run measure:families` | campagne principale : 30 graines, 6 060 vagues ; variantes `F30_ISOLATED=1`, `F30_OFF=1`, `F30_LEGACY_REF=1`, `F30_CONFIG`, `F30_TAG` |
| `node tests/family30-endgame-browser.mjs` | fin de partie, vagues 80 à 130 |
| `node tests/family30-perf-browser.mjs` | coûts de calcul, effets simultanés, images par seconde |

## 11. Assets encore nécessaires

Le prototype n'utilise que du CSS et du SVG procédural, plus l'illustration existante du lanceur pour les clones Écho. Liste à valider avec la direction artistique commune :

| Famille | Asset | Format conseillé | Remplace |
|---|---|---|---|
| Aurore | Étoile de constellation (membre, intermédiaire), halo séparé, 2 états (normal, béni) | WebP 96×96 alpha, ou SVG | étoiles procédurales |
| Aurore | Trait doré animé (texture de lien), poussière d'étoiles | WebP 256×16 répétable, sprite 6×24×24 | lignes SVG pointillées |
| Aurore | Scintillement de gardien couvert, aura de bénédiction | sprite 8×48×48 | points CSS |
| Crépuscule — Sentinelles | **Sentinelle dédiée, fond transparent, même cadrage carré (512×512)** : repos (2 poses de flottement), tir (pose bras tendu, la planche « Attaque rapide »), apparition (3 images : cercle runique, matérialisation, rebond), disparition (3 images de dispersion) ; projectile violet avec traînée (96×24) ; étincelle d'impact (32×32) ; cercle runique au sol (64×24). Variantes cristallines et lanternes en option, après validation de la silhouette principale | WebP alpha | illustration Naissante + CSS |
| Crépuscule | ~~Créature d'ombre, 3 stades~~ **fournie et intégrée** (`meta/art/crepuscule/`, 320×320) : repos et frappe pour les trois stades | — | — |
| Crépuscule | Optionnel : poses d'apparition et de dissipation | WebP 512×512 alpha, même cadrage | animation CSS |
| Crépuscule | Fragment d'âme avec traînée, réceptacle d'âmes | WebP 32×32 et 64×64 | points CSS |
| Crépuscule | Entaille spectrale de l'Exaltée | sprite 6×64×64 | arc CSS |
| Écho | Shader ou filtre de silhouette spectrale, à partir des 185 portraits existants | filtre SVG commun, ou teinte précalculée par gardien | filtre CSS |
| Écho | Particules de dissolution, anneau de résonance | sprite 8×32×32, SVG | points et anneau CSS |
| Foudre | Jauge de surcharge, crépitements, décharge circulaire avec arcs | SVG + sprite 6×128×128 | anneau CSS |
| Braise | Halo de chaleur au sol (2 intensités), braises montantes, 5 pastilles de charge, pulsation | WebP 192×128 et sprites 32×32 | dégradés CSS |
| Givre | Cristaux (apparition, fissure, explosion), fracture en étoile | sprite 3×64×64 | losanges CSS |
| Marée | Bulle aqueuse, onde circulaire, impulsion de restauration | SVG ou WebP 96×96 | bordures CSS |
| Souffle | Rafale, tornade mobile (8 images en boucle), feuilles | WebP 8×96×128 | anneaux CSS |
| UI | 8 icônes de mécanique (✧ ☾ ◎ ϟ ♨ ⬡ ❄ ≈) cohérentes avec le sprite d'icônes existant | sprite SVG | caractères Unicode |
