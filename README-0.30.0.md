# Elemental Tower 0.30 (prototype) — Identités des familles

Branche `feature/v030-family-identities`, **non fusionnée dans `main`**. Expérimental, mode Chaos uniquement.

Documentation : [conception, architecture, assets](docs/V030-FAMILLES.md) · [mesures et performances](docs/V030-MESURES.md) · [avant / après](docs/v030-avant-apres.png) · démonstration jouable : `/meta/family30-demo.html`

## Changelog

### V0.31 (branche `feature/v031-fusion-augments-vfx`) — Augments de fusion et VFX

- **Registre des fusions** : six fusions définies, deux familles chacune. Une fusion est éligible avec 2 gardiens distincts par famille. Elle est proposée dans 50 % des offres quand elle est éligible, et jamais deux fois. Acquise mais sans ses familles, elle reste inactive, ce qui est affiché.
- **Trois fusions jouables** :
  - Foudre noire : les rebonds Foudre explosent en ombre ;
  - Choc thermique : la vapeur explose sur les ennemis brûlés frappés par la glace ;
  - Constellation miroir : clones astraux et étoile de soutien.
- Démonstration : `meta/fusion31-demo.html`.
- **Laboratoire VFX Painted Spells** (`?vfx31lab=1`) : rendus ancien, impact, complet ou calques, déclenchés par les vraies compétences. Le rendu par défaut reste l'ancien.
- **Correctif** : la reprise d'une partie interrompue pendant le choix de l'Emblème des familles.
- Détails, mesures et assets à produire : [docs/V031-FUSIONS.md](docs/V031-FUSIONS.md).

### Corrections d'interface

- **Pendant une vague**, un clic sur un gardien (et pas seulement sur son socle) le sélectionne et donne accès à sa fiche.
- **Boutique** :
  - une carte à laquelle il manque de l'or est atténuée, avec seulement la pastille « −N » lisible ;
  - une carte dont le gardien est déjà sur le terrain ou en réserve reste allumée, quel que soit son nombre d'étoiles, même terrain et réserve pleins ;
  - Mira n'affiche plus de texte de revenu.
- **Socle en haut à gauche** : la pastille d'emplacement ne cache plus les étoiles.
- **Mort d'un ennemi** : « +N ✦ » (or gagné) au lieu de « −N ».
- **Familles** : seules celles présentes sur le terrain sont affichées, comme dans TFT.
### Itération 7 — nouvelles cartes de base

- **Clairière des gardiens**, carte de base par défaut, et **Vallée du crépuscule**, seconde carte de base offerte : illustrations sobres, sans filtre ni décor animé ajouté.
- Chemin et socles mesurés sur chaque illustration ; les ennemis suivent la chaussée.
- **Gardiens** au-dessus de leur socle, alignés sur son centre (socles mesurés au centre du réticule).
- **Décor animé** sans nouvel asset (CSS) : chutes d'eau, écume, scintillements des ruisseaux, portail tournant.
- L'ancien Jardin stellaire reste disponible pour les apparences Lagune cosmique et Ruines de comète.
- Captures : `docs/v030-carte-foret.png`, `docs/v030-carte-crepuscule.png`.

### Itération 6 — boss toutes les 10 vagues, Emblème des familles

- **Vagues spéciales toutes les 10 vagues** : boss plus résistants (environ ×1,5 PV) et plus d'invocations (5 Ombres toutes les 6 s, 18 vivantes au plus). Les compositions offensives les tuent dans 55 cas sur 60, souvent de justesse ; voir [mesures §4 bis](docs/V030-MESURES.md).
- **Puces de bonus en haut à gauche** : retirées.
- **Nouvel augment prismatique « Emblème des familles »** :
  - une seule fois par partie, jamais au premier choix ;
  - choix parmi les 9 familles ; la famille choisie compte un gardien distinct de plus pour ses paliers, dès qu'un de ses gardiens est déployé ;
  - sauvegardé dans la reprise.
- **Tests** : 137 tests unitaires, 29 contrôles V0.30.

### Itération 5 — sentinelles renforcées, tornade selon le rang, vagues spéciales

- **Fenêtres de famille et de classe** : même présentation aérée et colorée que les compétences.
- **Sentinelles du Crépuscule** :
  - elles apparaissent toujours à portée des démons (point d'urgence près de l'ennemi le plus avancé) et réapparaissent près d'eux après 0,75 s sans cible ;
  - leurs dégâts augmentent avec les étoiles des gardiens Crépuscule (+25 % par étoile moyenne, base 80 %) ;
  - elles reçoivent les augments comme les gardiens : dégâts, cadence, portée, cibles supplémentaires, rebonds, ralentissement.
- **Tornade Souffle** : dégâts, ralentissement, durée et largeur augmentent avec les étoiles des gardiens Souffle.
- **Vagues spéciales 20, 40, 60, 80, 100…** (mode Chaos ; `?family30boss=off` pour les désactiver) :
  - « ALERTE » rouge pendant 3 s, puis un seul boss invocateur, lent et très solide ;
  - toutes les 8 s, il s'arrête un instant pour invoquer des Ombres (illustrations de l'ancienne Moisson des âmes) qui marchent vers le sanctuaire : Naissante rapide, Éveillée, Exaltée lente et résistante, de plus en plus fortes à mesure qu'il perd ses PV ;
  - les gardiens visent les Ombres en priorité ;
  - mesuré tuable par les compositions offensives jusqu'à la vague 100 ; une composition purement défensive n'y arrive pas.
- **Tests** : 137 tests unitaires, 28 contrôles V0.30, les 22 suites navigateur existantes (une adaptée : vague 100 devenue spéciale).

### Itération 4 — sentinelles mobiles, boss costauds, tornade du Nexus, fiche colorée

- **Crépuscule** : 10 points d'apparition possibles. À chaque apparition, une sentinelle choisit le point libre qui a le plus d'ennemis à portée. Valeur : de 15 % à 20 %.
- **Boss et élites** (Chaos) :
  - insensibles au gel, au ralentissement et au recul ;
  - PV ×1,5 ;
  - un coup ne retire jamais plus de 34 % des PV max d'une tourelle. Après 20 s de siège sur la même cible, la rage d'une élite lève ce plafond.
- **Souffle** :
  - la tornade part du Nexus et remonte tout le chemin ;
  - le recul n'est plus continu : une fois toutes les 2,5 s par ennemi, au plus 90 par vague, et 120 au maximum pour toutes les compétences de vent ;
  - valeur : de 16 % à 6 % (voir mesures).
- **Un légendaire par famille** : Ronce devient Épique.
- **Interface** :
  - minuteur « Fin de vague » retiré ;
  - fiche gardien aérée, avec une phrase par ligne et les mots-clés colorés (mana, critiques, feu, poison, gel, foudre, ombre, soins, boucliers…), y compris les logos et les libellés.
- **Gardien** : l'ancien bonus contre les boss est conservé, en plus de la résistance.
- **Fin de partie** : deux compositions 5★ sur quatre franchissent les vagues 100 et 110, contre une sur quatre à l'itération 3, car les tourelles ne sont plus détruites d'un seul coup. Réglages proposés dans [mesures §4](docs/V030-MESURES.md).
- **Tests** : 137 tests unitaires, 24 contrôles V0.30 et les 22 suites navigateur existantes passent (avec Chromium).

### Itération 3 — Sentinelles du Crépuscule, classes, difficulté

- **Crépuscule — Sentinelles du Crépuscule** (remplace la Moisson des âmes, conservée en comparaison avec `?family30crep=ames`) :
  - 2 sentinelles au palier 2, 4 au palier 4, entre les gardiens et près du chemin ;
  - cycle de 3,5 s de présence et 3,5 s d'absence, cycles décalés, un tir toutes les 0,5 s ;
  - animations d'apparition, de tir et de disparition ;
  - jamais de chevauchement avec un gardien, un socle ou une étiquette ; aucune capture des clics ;
  - valeur de 15 %, contre 10 % pour l'ancien bonus et 26 % pour la Moisson des âmes.

  Vidéo : `docs/v030-sentinelles.webm`.
- **Givre** : palier figé au début de la vague. Sa valeur passe de 6 % à 19 %.
- **Relances gratuites** : plus de plafond à 9.
- **Classes simplifiées** (mode Chaos, réglage `classes`) :
  - Arcaniste : chance d'infliger plus de dégâts ;
  - Gardien : dégâts subis réduits ;
  - Soutien : soins, boucliers et mana renforcés ;
  - Contrôleur : contrôles plus longs ;
  - Dévastateur : tous ses dégâts augmentés ;
  - Chasseur : inchangé.

  Parité avec les anciens bonus de classe à ±5 % dans sept compositions sur huit.
- **Difficulté** : PV après la vague 40 en croissance de 2,2 % au lieu de 1,5 % par vague. La vague 100 a environ 1,5 fois plus de PV, et une seule composition 5★ testée sur quatre la termine.
- **Braise** : paliers 2/3 conservés.

### Lots C et D — cinq nouvelles mécaniques

- **Foudre — Chaînes et surcharge.** La chaîne 0.28 est conservée, sans second système de rebonds. Chaque rebond charge une jauge commune. Au palier 2, une jauge pleine produit un arc surchargé ; au palier 4, des chaînes renforcées et une décharge de zone, limitée contre les boss et les élites.
- **Braise — Combustion.** Charges de brûlure (5 au maximum) et zone de chaleur autour de chaque Braise, dont les dégâts augmentent avec les charges. Au palier 3, pulsations de flammes. Les zones qui se chevauchent ne se cumulent pas, et la zone s'étend jusqu'au chemin depuis n'importe quel socle.
- **Givre — Fracture cristalline.** Chaque compétence projette des éclats autour de la cible. Au palier 4, fracture sur les ennemis gelés ou ralentis. Aucune réaction en chaîne, et jamais de fracture sur un clone Écho.
- **Marée — Protection et mana.** Bouclier aqueux à chaque vague, résistance aux attaques de siège et mana supplémentaire. Au palier 4, les alliés proches sont aussi protégés et une vague protectrice restaure les boucliers.
- **Souffle — Répulsion et tornade.** Les attaques repoussent légèrement les ennemis. Au palier 4, une tornade remonte le chemin pendant 2,5 s. Recul cumulé plafonné par ennemi et par vague ; les boss et élites résistent.

### Ajustements des familles pilotes

- **Aurore** : variante mixte conservée. Nouveau rendu :
  - étoiles plus grandes au-dessus de la tête des gardiens, dans une couche qui ne capte jamais le toucher ;
  - liens dorés avec halo ;
  - palier 4 orné (rayons tournants, étoiles intermédiaires, poussière d'étoiles) ;
  - pulsation à chaque bénédiction.
- **Crépuscule** :
  - Le palier et la puissance de base sont figés au début de la vague : les ombres restent jusqu'à la fin de la vague même si un membre est détruit.
  - Coefficient de puissance mesuré à 60, 75 et 90 % : 75 % retenu.
  - Illustrations définitives des trois stades (Naissante, Éveillée, Exaltée), avec pose de repos et pose de frappe pour chacun, et un éclair à chaque changement de stade.
- **Écho** :
  - Copies offensives à 75 %. Au palier 4 : 60 % pour un lanceur Écho, 35 % pour un allié proche, 2e clone 35 %.
  - Coefficients propres à chaque catégorie d'effet : contrôle, poison, soins, boucliers, cadence, éclats.
  - Résonance des membres Écho, ajoutée après les mesures : +6/+12 mana par cycle d'attaque, et une chance qu'une attaque résonne sur un autre ennemi. Sans elle, les clones seuls ne valaient que 4 % ; avec elle, Écho vaut 17 %.
  - Nouvelle silhouette spectrale : l'illustration du lanceur à côté de lui, pose de lancement, réplication vers les cibles, étiquette « ÉCHO », dissolution en particules violettes. Présence de 0,85 s sans retarder les effets.

### Réglages issus des mesures

- Foudre : jauge 24/30, décharge à 250 % des dégâts moyens des membres (boss et élites : 35 %).
- Braise : (10 % + 8 % par charge) au palier 2, (18 % + 14 %) au palier 3 ; pulsation à 4 charges, 100 %.
- Givre : 5 puis 8 éclats, 60 puis 90 % des dégâts du sort ; fracture à 100 %.
- Fin de partie : les compositions fortes plafonnent entre les vagues 100 et 130, comme avec les anciens bonus.

### Reproductibilité

- Les bonus d'emplacement sont dérivés de la graine de la run, au lieu d'un tirage indépendant.
- Même graine, mêmes décisions, même catalogue et même configuration : mêmes emplacements et même combat.
- Les sauvegardes existantes gardent leurs emplacements enregistrés.

### Performances et lisibilité

- Niveau d'effets `?family30fx=full|reduced|off`, sans effet sur les calculs (vérifié).
- Durée de vie des effets en temps de jeu : la pause fige tout.
- Plafonds sur les clones, ombres, tornades, éclats, décharges et pulsations.
- Profilage et optimisations : taille du terrain en cache, animations relancées sans recalcul de mise en page, calculs mis en cache par composition, affichage limité à 10 mises à jour par seconde de jeu. Résultats identiques (vérifié).
- Coût de calcul : celui des anciens bonus avec les effets coupés, de 0 à +30 % avec tous les effets ; 60 images par seconde en temps réel.

### Inchangé

- Sylve (bonus historique et tests de non-régression), les six classes, le mode Aventure (bonus historiques), les augments.

## Tester

```sh
npm ci --ignore-scripts
npm start
```

Ouvrir http://127.0.0.1:4187/meta/family30-demo.html. Chaque famille propose un bouton par palier, plus « Avant » avec les bonus 0.29.

```sh
npm run build:catalog
npm test
npm run test:browser
npm run measure:families
node tests/family30-perf-browser.mjs
```

Sans Microsoft Edge, les scripts V0.30 acceptent `PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium`.

## Vérification

- `npm test` : 137 tests unitaires et API, dont 17 tests V0.30.
- `tests/family30-browser.mjs` : 29 contrôles V0.30 dans le moteur réel, dont la reproductibilité, l'absence de récursion, les plafonds, la pause, les effets coupés à calculs identiques et l'état sérialisable.
- Les 22 suites navigateur existantes passent avec la couche 0.30. Elles ont été exécutées avec Chromium, sans Edge. La suite `journey` a été adaptée : elle vérifiait l'ancien tirage d'emplacements indépendant de la graine, désormais remplacé.
- Mesures : 6 060 vagues en campagne principale, 1 200 en familles isolées, 1 200 sans bonus, plus les essais de réglage, la fin de partie (vagues 80 à 130) et les performances. Voir [docs/V030-MESURES.md](docs/V030-MESURES.md).
