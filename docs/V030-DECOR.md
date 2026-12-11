# Décor animé 2.5D — portail et cascades

Branche `feature/v030-decor-anime` (issue de `feature/v030-cartes`), **non fusionnée dans `main`**. Visuel uniquement : chemin, socles, Nexus, coordonnées et gameplay inchangés.

Étapes de validation : 1. portail (**validé**) → 2. cascade pilote (**validée**) → **3. autres cascades** (cette livraison).

## Audit

| Élément | Avant | Maintenant |
|---|---|---|
| Portail, cascades, ruisseaux | Dessinés dans l'illustration `meta/art/engine/arena-forest.webp` (941×1672). Effet CSS provisoire `.ambient30` (anneaux tournants, bandes qui défilent) superposé à la version peinte, ce qui créait une doublure. | Mode `nouveau` (par défaut) : l'ancien effet CSS est désactivé partout. Le portail est remplacé par le rendu Canvas ci-dessous. Les cascades restent l'illustration fixe en attendant l'étape 2. |
| Ancien décor de la carte d'origine (`#ambient`) | Masqué sur les cartes 0.30. | Inchangé. |

Comparaison rapide : `?decor=off` (illustration seule), `?decor=ancien` (effet CSS provisoire), `?decor=nouveau`. Avec `?dev=1`, un bouton « Décor : … » fait passer d'un mode à l'autre.

## Portail : méthode

- **Masque exact de l'ouverture**, mesuré sur l'image native :
  - arche en demi-cercle (centre `x 798`, haut `y 133`, rayon 80), côtés droits jusqu'à `y 282`, fond arrondi jusqu'à `y 298` ;
  - bords adoucis, fondu sur les 12 derniers pixels vers le chemin.

  Le cadre de pierre n'est jamais redessiné.
- **Fond nettoyé** : c'est l'intérieur peint, flouté par un flou normalisé qui n'aspire pas la couleur des pierres. La spirale figée disparaît, mais la lumière et les couleurs d'origine restent. Pas de doublure.
- **Couches animées**, en mélange additif :
  1. volutes lointaines, larges et douces ;
  2. volutes proches, plus fines et brisées, deux fois plus rapides, avec une légère rotation ;
  3. 10 filaments et 16 particules qui suivent des trajectoires en spirale vers le centre ;
  4. l'anneau d'énergie de l'illustration, parcouru par deux lueurs ;
  5. un cœur lumineux stable (respiration de ±3 %) ;
  6. une ombre douce vers les parois, qui donne l'épaisseur.

  Une lueur secondaire très faible n'apparaît que juste autour de l'ouverture.
- **Aspiration sans raccord** : les textures de volutes sont auto-similaires. Leur valeur ne dépend que de l'angle et de `ln(r)`, et elle est périodique en `ln(r)`. Les réduire d'un facteur 1,7 les laisse identiques, donc un zoom continu vers le centre boucle exactement.
  - Boucle : **4 s**. Vérifié au pixel près : les images à 0 s, 4 s et 8 s sont identiques, et l'écart entre 3,96 s et 4 s est celui d'un pas d'image ordinaire.
- **Temps** : l'animation avance avec l'horloge du jeu, ce qui vérifie le comportement suivant (mesures navigateur) :
  - pause : figée ;
  - vitesse ×2 : 2× plus rapide ;
  - onglet masqué : arrêt du rendu.
- **Mouvement réduit** et effets coupés (`?family30fx=off`) : image fixe propre, aucun redessin.
- **Performances** :
  - 30 images par seconde au plus ;
  - textures générées une fois au chargement (25 ms) ;
  - environ 1,6 ms par dessin dans Chromium sans carte graphique ;
  - 59 images par seconde avec ou sans le décor, en vague avec 8 gardiens.

  Aucun recalcul de mise en page par image : la taille n'est recalculée que sur redimensionnement.

## Cascade pilote : méthode

- **Rideau d'eau**, masque exact entre les rochers : lèvre en `y 905` (`x 831–869`), bas en `y 986`. Le bord gauche s'évase de `x 826` à `x 818`.
  - Fond nettoyé : le rideau peint, adouci par un flou normalisé. Les filets figés disparaissent ; le dégradé et la couleur restent.
  - Deux couches de filets continus qui descendent, générées avec une graine fixe et périodiques verticalement, donc sans bande ni raccord :
    - filets fins, rapides : une période de 36 px parcourue 8 fois par boucle ;
    - nappes larges, plus lentes : une période de 58 px parcourue 4 fois par boucle.
  - Lèvre lumineuse avec de petits reflets qui glissent, brume au pied, bords légèrement assombris pour le volume.
- **Bassin**, masque elliptique centré en `(833, 998)`, rayons 54 × 18 :
  - fond nettoyé : rides et écume peintes adoucies ;
  - rides : 3 à la fois, fragmentées et irrégulières. Elles partent du bord de la mousse et s'atténuent en s'éloignant, avec un mouvement plus faible que la chute ;
  - mousse : 9 petites taches qui ondulent au point d'impact ;
  - éclaboussures : 12 gouttes en arc, de courte durée.
- **Rochers jamais redessinés.** Boucle commune de **4,8 s**, vérifiée : seul un autre élément animé de la page, hors de la cascade, diffère entre 0 s et 4,8 s. Chaque cascade aura sa propre graine et son propre déphasage (`seed`, `phase`), pour qu'elles ne pulsent pas en même temps.
- **Performances** : 60 images par seconde avec ou sans le décor ; environ 1 ms par dessin pour le portail et la cascade réunis.

## Ancrages (coordonnées natives de `arena-forest.webp`)

`meta/data/boards.json` → `foret-v1.decor30.portal` :

| Clé | Valeur | Rôle |
|---|---|---|
| `cx`, `top`, `r`, `sideBottom`, `bottom` | 798, 133, 80, 282, 298 | arche de l'ouverture |
| `core` | (800, 236) | centre du tourbillon |
| `ring` | (805, 226), rayon 60, aplatissement 1,03 | anneau d'énergie |
| `margin` | 16 | marge du calque pour la lueur |

`foret-v1.decor30.falls[0]` (cascade de droite) : `box` (776, 896, 116, 126), rideau `left 817 / right 870 / top 905 / bottom 986`, bassin `impact (842, 990)`, rayon 50, aplatissement 0,32.

La position à l'écran se déduit de `imageSize`, de `imageTop` et du terrain 360×500 : elle ne dépend ni de la taille d'écran ni de la résolution.

## Fichiers

- `meta/art/engine/decor/portal-forest-base.webp` : fond nettoyé, RVBA.
- `meta/art/engine/decor/portal-forest-mask.png` : masque de l'ouverture (alpha, bords adoucis).
- `meta/art/engine/decor/fall-forest-right-curtain.webp`, `fall-forest-right-pool.webp` : fonds nettoyés de la cascade.
- `meta/art/engine/decor/fall-forest-right-curtain-mask.png`, `fall-forest-right-pool-mask.png` : masques de la cascade.
- Rendu : `scripts/family30-runtime.inc.js`, sections « DÉCOR 2.5D — PORTAIL » et « DÉCOR 2.5D — CASCADES », pilotées par une boucle unique.
- Styles : `meta/engine/family30-combat.css`, calque `.decor30`.

## Placeholders et assets

- **Aucun placeholder** pour le portail et la cascade pilote : les fonds nettoyés et les masques sont tirés de l'illustration, et les volutes, filets et gouttes sont générés.
- **Cascades restantes**, après validation : les deux autres cascades de la Clairière (en haut à gauche et à gauche au milieu), avec la même méthode, leurs propres masques et un déphasage ; puis la cascade et les ruisseaux de la Vallée du crépuscule.
- **Vallée du crépuscule** : le portail n'est pas encore traité. Même méthode à appliquer après validation (mesure de l'arche, fond nettoyé, palette violette).
- **Cadrage mobile** : le haut du portail est caché sous la barre du haut. C'est dû au cadrage actuel de la carte (`imageTop: -0.16`), pas à l'animation. Un recadrage est possible, mais il déplacerait toute la carte à l'écran (sans toucher aux coordonnées de jeu).
- Optionnel, pour aller plus loin : une planche dessinée par un artiste (spritesheet RGBA, 24 à 32 images, environ 256×256, boucle de 4 s) remplacerait les volutes générées si l'on veut un trait plus « peint ».

## Étape 3 : toutes les cascades

Même rendu que la cascade pilote : une entrée par cascade dans `boards.json` → `decor30.falls`, avec ses propres masques, fonds nettoyés, graine et déphasage. Les densités (filets, mousse, gouttes) s'adaptent à la largeur de la chute.

| Carte | Cascade | Rideau (x gauche–droite, y haut–bas) | Bassin (centre, rayons) | Déphasage |
|---|---|---|---|---|
| Clairière | droite (pilote) | 817–870, 905–986 | (833, 998), 54 × 18 | 0 s |
| Clairière | haut gauche | 151–195, 308–375 | (176, 383), 38 × 12 | 1,3 s |
| Clairière | arche gauche (filet étroit) | 49–62, 612–662 | (57, 667), 13 × 5 | 2,9 s |
| Clairière | marche gauche (bassin seul : rides et mousse, la marche peinte reste) | — | (108, 716), 27 × 9 | 0,7 s |
| Vallée du crépuscule | gauche (teinte lavande) | 136–180, 260–345 | (160, 352), 40 × 12 | 0 s |

- Boucles vérifiées : chaque cascade est identique au pixel près entre 0 s et 4,8 s.
- Performances, tout le décor de la Clairière réuni (portail et 4 cascades) : 60 images par seconde, environ 0,6 ms par dessin et par calque.
- Pause, vitesse ×2, mouvement réduit et effets coupés : vérifiés.
- Encore non traités : le portail violet et les ruisseaux de la Vallée du crépuscule. Le portail violet reprendra la méthode du portail validé.

## Étape 4 : Vallée du crépuscule (portail violet et ruisseaux)

### Portail violet (`crepuscule-v1.decor30.portal`)

- **Même méthode que le portail validé**, adaptée à l'ambiance :
  - masque elliptique à l'intérieur de l'anneau lumineux peint (centre `(808, 210)`, rayons 53 × 60). L'anneau lumineux, l'anneau de pierre à encoches et l'arche restent l'illustration, parfaitement immobiles ;
  - fond nettoyé tiré de l'illustration ;
  - volutes aspirées vers le centre, plus lentes (boucle de **6 s**, sans rotation supplémentaire) et plus discrètes ;
  - un **puits sombre** au centre conserve la profondeur du vortex peint ;
  - quelques particules (10) ;
  - une **brume lumineuse basse** respire lentement (±25 % sur 6 s), seule variation de lumière ;
  - aucun disque tournant ni halo extérieur.
- Nouveaux paramètres du rendu, avec des valeurs par défaut qui laissent le portail de la forêt inchangé : `loop`, `spin`, `squash`, `layers`, `particles`, `particleAlpha`, `coreAlpha`, `breath`, `shadeAlpha`, `hole`, `mist`.
- Boucle vérifiée au pixel près : 0 s et 6 s identiques.
- En jeu, le cadrage actuel de la carte (`imageTop`) ne montre que le bas du portail. Le gros plan est filmé avec la vue décalée pour montrer le portail entier.

### Ruisseaux (`crepuscule-v1.decor30.streams`)

| Ruisseau | Tracé | Largeur animée | Déphasage |
|---|---|---|---|
| gauche, haut | du bassin de la cascade, environ (100, 398), jusque sous les rochers, environ (126, 570) | 16 | 0 s |
| gauche, bas | de (108, 708) au bord gauche de la carte, (2, 876) | 20 | 2,1 s |
| droite | du bassin source, (816, 966), 32 × 14, au bord droit de la carte, (940, 1100) | 20 | 3,7 s |

- **Tracés** posés à la main, puis recalés au milieu de l'eau d'après sa couleur (même procédé que le chemin), lissés et rééchantillonnés tous les 6 px environ.
- **Masque en ruban** le long de l'eau, plus étroit que l'eau peinte : les berges, les rochers, l'herbe et le chemin ne sont jamais touchés.
- **Animation, volontairement plus discrète que les cascades** :
  - trois couloirs de tirets clairs qui glissent dans le sens du courant, à des vitesses différentes ;
  - de petits reflets qui naissent, dérivent de 10 unités vers l'aval et s'éteignent ;
  - deux rides très faibles au bassin source.

  Pas de mousse ni de grosses particules.
- **Boucle de 6 s** : décalages en multiples entiers du motif. Écart nul dans le masque entre 0 s et 6 s.

### Optimisations (toutes cartes)

- **Cadence du décor** : 20 images par seconde, adaptative selon le coût mesuré sur l'appareil (moyenne glissante). Au-delà de 4 ms par passe, 12 images par seconde ; au-delà de 8 ms, 8. Le jeu lui-même garde sa cadence.
- **Résolution des calques** plafonnée à 1,5× la densité d'écran.
- **Lueurs** : la lueur ronde est pré-rendue une fois, au lieu d'un dégradé recréé par particule et par image.

### Mesures (partie chargée)

Vague 24, 8 gardiens 3★, 6 augments (Puissance, Prisme, Relais, Hypercadence, Résonance, Hiver), Chromium sans carte graphique, 390×844 à 2× ; images par seconde mesurées sur 8 s.

| Carte | Décor | Images/s | Coût du décor |
|---|---|---|---|
| Clairière | coupé | 59,9 | — |
| Clairière | nouveau | 59,4 | 46 ms par seconde (environ 4,6 % d'un cœur) |
| Crépuscule | coupé | 58,5 | — |
| Crépuscule | nouveau | 57,3 | 42 ms par seconde |
| Crépuscule, processeur ralenti ×4 (moyenne de 3 essais) | coupé / nouveau | 17,0 / 15,7 | cadence du décor abaissée automatiquement à 8 images/s |

Avant ces optimisations, le décor coûtait 70 à 80 ms par seconde, et le double sur processeur ralenti. Sur un vrai téléphone, le dessin Canvas passe par la carte graphique et devrait coûter moins que dans ce navigateur logiciel. Une mesure sur un appareil réel reste à faire.

### Vidéos

- `docs/v030-portail-crepuscule.mp4` : gros plan, illustration fixe et portail animé.
- `docs/v030-ruisseaux-crepuscule.mp4` : les trois ruisseaux.
- `docs/v030-decor-mobile.mp4` : les deux cartes à l'échelle mobile, en vague 24 chargée.
