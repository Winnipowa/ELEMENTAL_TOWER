# V41 — Duel contre l'IA et allègement mobile

Branche `feature/v41`, créée depuis `feature/v40`, la consolidation du collègue.

## 1. Duel contre l'IA (inspiré de Legion TD 2)

### Parcours
- Écran **Jouer**, carte **Duel contre l'IA** sous « Lancer la partie ».
  - Choix de la difficulté : Facile, Normal ou Difficile (mémorisé).
  - Bouton **⚔ Lancer le duel**, puis le bilan local (victoires sur nombre de duels).
- Accroche : « **Un seul sanctuaire peut y échapper, le vôtre peut-être ?** »
- Le duel utilise la carte choisie et le mode Chaos infini habituel, avec le même chargement.
  - L'application dépose une demande `elemental-tower.versus41.next`, valable 5 minutes et lue une seule fois par le moteur.
- Au premier lancement, une aide en 5 points s'affiche. Le duel se reprend après fermeture de l'application (sauvegarde `versus41.run.v1`).
- **Hors classement** : `app.js` ne soumet pas de score pour un duel (`versusRun41`).

### Règles (`meta/engine/versus41.js`, règles pures et testées)

**Les deux terrains**
- **Deux chemins, mêmes vagues.** Votre chemin est le vrai moteur.
- Celui de l'IA est simulé sans rendu : mêmes ennemis que votre vague, plus vos envois.

**Envois de démons (V41.1)**
- **Envoyer** : on achète les **démons du jeu**, teintés de **rouge** pour les reconnaître (plus ils sont chers, plus ils sont rouges), avec l'**or de combat**, la même ressource que les gardiens.
- Ils rejoignent la **prochaine vague** de l'IA.
- Chaque envoi rapporte un **revenu à chaque fin de vague**, jusqu'à la fin du duel.

| Démon | Base | Coût | Revenu / vague | PV | Fuite | Dispo | Particularité |
|---|---|---|---|---|---|---|---|
| Démon fragile | rapide | 20 | +2 | ×3 | 1 | vague 1 | grande vision (80) |
| Démon | normal | 35 | +4 | ×4 | 2 | vague 2 | — |
| Démon résistant | tank | 70 | +7 | ×5 | 3 | vague 4 | en vie : les démons de base de la vague subissent −25 % de dégâts (**non cumulable**) |
| Démon saboteur | assiégeant | 120 | +10 | ×4 | 3 | vague 6 | **attaque les gardiens** (chez l'IA : bloque un gardien 6 s) |
| Boss | boss | 400 | +30 | boss de la vague | comme le boss | vague 10 | boss complet, rouge sang |

- La file contient 8 démons au plus par vague. Retirer un démon de la file le rembourse.
- Le boss envoyé apparaît d'abord comme un démon résistant, puis prend les stats du boss : il ne remplace jamais le boss de la vague.
- Protection du Démon résistant : les démons de base protégés portent un anneau rouge en pointillés.

**Éléments et résistances**
- L'élément choisi pour les démons envoyés suit le cycle Foudre › Marée › Braise › Givre › Souffle › Sylve › Foudre.
- Un monstre **résiste à sa famille** : −50 % de dégâts.
- Il **craint la famille qui bat la sienne** : +50 %.
- Un gardien qui a les deux familles est neutre, tout comme Aurore, Crépuscule et Écho.
- Le coefficient s'applique à tous les coups :
  - attaques de base, via `ETRules.executeAttackPlan` (`beforeHit`) ;
  - sorts, brûlures, échos et tornades, via `dealDamage`.
- Un libellé « Résiste » ou « Efficace ! » s'affiche (une fois par monstre toutes les 1,4 s, 6 à l'écran au plus).

**Brouillard de guerre**
- Le bouton **👁 Terrain IA** ouvre le plateau adverse, recouvert d'un voile.
- Le voile est percé autour de **vos monstres** pendant qu'ils traversent le terrain.
- Les gardiens vus restent affichés avec la mention « vu v.N ». Les emplacements jamais vus affichent « ? ».
- L'IA ne connaît votre plateau que de la même façon, par ses propres monstres sur votre chemin. Elle s'en sert pour choisir ses types.

**Issue du duel**
- Victoire si le Nexus de l'IA tombe à 0, défaite si le vôtre tombe à 0.
- Après 30 vagues, la plus grande vie l'emporte.

### IA
- **Défense d'abord.** L'IA recrute en priorité des gardiens de ses familles, sur l'emplacement qui couvre le plus de chemin. Elle améliore ensuite ses gardiens (coût ×2 par rang).
- **Envois.** Une part de l'or est réservée aux envois si l'IA ne souffre pas. Une fois son plateau au maximum, le surplus au-delà de 150 part en envois.
- **Choix du type.** En Normal et Difficile, 80 % des envois visent la famille qu'elle a le plus vue chez vous.

| Difficulté | Puissance | Part d'or envoyée | Contre vos familles | Premiers envois |
|---|---|---|---|---|
| Facile | ×1,1 | 22 % | non | vague 4 |
| Normal | ×1,45 | 38 % | oui | vague 3 |
| Difficile | ×1,9 | 50 % | oui | vague 2 |

**Étalonnage** (`node scripts/versus41-calibrate.mjs normal 5`) : l'IA seule contre les vraies vagues, carte Clairière.
- Sans envois de votre part, vie restante à la vague 30 :
  - Facile : environ 6 à 19 ;
  - Normal : environ 31 à 38 ;
  - Difficile : environ 66 à 70.
- 4 soldats Braise par vague dès la vague 3 font tomber l'IA Normal, ou la laissent à 15 de vie au plus.
- Les colosses la font tomber à la vague 30.

### Interface (pensée pour le téléphone, 390 px)
- **Bande de 40 px** sous l'en-tête, seulement pendant un duel :
  - vies Vous ⚔ IA et difficulté ;
  - bouton **👁 Terrain IA** ;
  - bouton **➤ Envoyer**, avec le revenu actuel et une pastille du nombre d'envois en file.
- **Feuille d'envoi** en bas d'écran (62 % de la hauteur au plus) :
  - 6 types en 3 colonnes, avec la ligne « Résiste à… · Craint… » ;
  - 3 cartes de monstres (verrouillées tant qu'elles ne sont pas disponibles) ;
  - la file, avec retrait remboursé ;
  - le rappel de ce que l'IA vient d'envoyer.
- **Terrain IA** : posé exactement sur la zone de combat.
  - Il est dessiné dans un canvas 360×500, à 9 images/s au plus, et seulement quand il est ouvert.
  - Le jeu continue derrière.
- Les **monstres reçus** portent un anneau de la couleur de leur type et l'icône du type. Une alerte « ⚠ L'IA vous envoie… » s'affiche à chaque vague.
- Aucun flou (backdrop-filter) ni animation lourde, pour rester fluide sur mobile.

## 2. Allègement mobile (« l'APK lag »)

### Diagnostic
Mesure : `tests/perf41-probe.mjs`, téléphone 412×915 émulé, CPU ×4 à ×6, 9 à 10 gardiens rang 3, vague 24.

Coût par image :
- environ 19 ms de boucle de jeu ;
- environ 8 ms de décor animé (cascades et portail redessinés à chaque image) ;
- environ 17 ms de recalcul de styles (2 par image) ;
- environ 33 ms de peinture et composition.

Sur PC à vitesse normale, le jeu tourne à 60 images/s mais le thread principal est occupé à 60 %.

### Corrections
- **Réglages › Graphismes** : Automatique, Fluide ou Détaillé (`meta/perf41.js`, `scripts/v41-perf.inc.js`, `perf41.css`).
- **Automatique passe en Fluide** dans ces cas :
  - sur l'application Android (Capacitor) ;
  - sur un appareil tactile à 4 cœurs ou 4 Go de mémoire au plus ;
  - si le jeu tombe sous 40 images/s pendant 3 s de vague.
- **Le mode Fluide** :
  - retire les filtres CSS (drop-shadow et autres) des gardiens, ennemis, tirs et étoiles ;
  - retire le flou des voiles ;
  - coupe les animations décoratives (étincelles, poussières, bulles, animations d'environnement) ;
  - limite le décor animé à 8 images/s ;
  - limite la mise à jour du HUD par la boucle à 4 fois par seconde en vague (une action du joueur le met à jour aussitôt) ;
  - réduit les effets des familles.
- Correctifs valables dans tous les modes :
  - taille de la zone de combat mise en cache (ResizeObserver) au lieu de forcer des recalculs de mise en page ;
  - recherche directe des ennemis dans le DOM (Map vérifiée).
- **Résultat (profil à vitesse normale)** : thread principal occupé à 61 % en Détaillé contre 46 % en Fluide, soit −25 % de travail. Mesure reproduite 2 fois.
- **Poids de l'APK** : `mobile/www` passe de 71 à 54,5 Mo. Les atlas et rendus PNG de Mira, Orage et Volt, inutilisés en jeu, ne sont plus copiés. Aucune image manquante (vérifié par la sonde).

## 3. Tests
- `npm test` : règles (`tests/versus41.test.mjs`).
  - cycle des types et multiplicateurs ;
  - envois, file et revenu ;
  - brouillard ;
  - issue du duel ;
  - IA reproductible et qui contre les familles vues ;
  - étalonnage ordonné.
- `npm run test:v41` : `tests/v41-browser.mjs`, version d'essai mobile, 390×844 tactile.
  - réglage Graphismes ;
  - lancement du duel depuis Jouer et passage en Fluide automatique sur Capacitor ;
  - envoi, retrait remboursé, départ des monstres et brouillard dévoilé ;
  - victoire enregistrée, aucun appel au classement, aucune erreur ni image manquante.
  - Il est suivi de la sonde de performance.
- Captures : `audit/v41/`.

## 4. À valider ou à faire ensuite
- **Équilibrage en vraie partie** : coûts et revenus des envois, puissance de l'IA par difficulté, fréquence de ses envois. Les chiffres viennent de simulations, pas de playtests.
- **Test sur un vrai téléphone** (APK) pour confirmer le gain du mode Fluide. Les mesures ont été faites en émulation.
- Pistes :
  - convertir en WebP les images PNG du sanctuaire (environ 4 Mo de plus à gagner) ;
  - une IA qui améliore aussi ses augments ;
  - un vrai duel en ligne (JcJ) sur la même base de règles.

## 5. V41.1 — difficulté après la vague 50 (mode Infini)

**Démons de base**
- À partir de la vague 50 incluse, tous les démons gagnent **+2,5 % de PV par vague** (`late41`, `chaos-rules.js`).
- Cela concerne les démons de base, les boss, les élites et les invocations.
- Facteur : ×1,025 à la vague 50, ×1,275 à 60, ×2,275 à 100, ×4,775 à 200.
- Rien ne change avant la vague 50.

**Boss invocateurs (vagues 50, 60, 70…)**
- **Chaque palier invoque nettement plus que le précédent** (`family-mechanics.js`, `summonPlan`).
- Le plafond est atteint à la vague 130 : 26 démons par invocation et 60 vivants.

| Vague | 40 | 50 | 60 | 70 | 80 | 90 | 100 | 130 |
|---|---|---|---|---|---|---|---|---|
| Démons par invocation | 7 | 9 | 11 | 13 | 15 | 17 | 19 | 25 |
| Vivants en même temps | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 52 |

**Résistance des invocations**
- Les invocations reprennent les PV des démons de la vague, mais ne recevaient pas le supplément de PV donné à l'apparition des démons de base après la vague 40 (couche V34.4).
- À la vague 100, elles étaient donc 2,7 fois moins résistantes.
- Corrigé dans `scripts/v411-late.inc.js` : même supplément pour les invocations.
- Mesuré dans le moteur, rapport invocation / démon de base du même type :
  - vague 80 : ×2,154 dans les deux cas ;
  - vague 100 : ×2,735 dans les deux cas.

**Tests**
- `tests/late411.test.mjs`.
- `tests/pressure29.test.mjs` : la marche de la vague 50 est autorisée (jusqu'à +7 % d'une vague à l'autre entre 50 et 55).

**Mesure : joueur automatique** (`tests/run40-measure.mjs`, `R40_HEAL=1`, Nexus remis à 100 avant chaque vague, graines 11 et 12, avant / après V41.1)
- Les vagues 1 à 49 sont identiques avant et après.
- Graine 11, vagues 53 à 59 :
  - les vagues durent 34 à 61 s au lieu de 23 à 37 s ;
  - les premières fuites apparaissent (5 PV à la vague 55, puis 16 et 48) ;
  - le boss de la vague 60 fait perdre 107 PV.
- Graine 12 :
  - le boss de la vague 50 fait perdre 88 PV au lieu de 81, celui de la vague 60 106 au lieu de 88 ;
  - la partie s'arrête à la vague 60 au lieu de 80.
- Le joueur automatique est faible : ces chiffres montrent l'écart avant / après, pas la difficulté ressentie.
- **À valider en playtest.** Le réglage tient en deux valeurs :
  - `LATE41.perWave` (+2,5 % par vague) ;
  - `latePerTier` / `lateAlivePer10` (invocations).
- Avertissement : avec 26 invocations par cast et jusqu'à 60 vivants, les boss tardifs mettent plus de démons à l'écran. Il faudra vérifier la fluidité sur téléphone.

**Tests ajustés par V41.1**
- `v36-browser` : le plafond d'invocations vivantes passe de 40 à 60.
- `release40-browser` : le filtre « texte de prototype » prenait « démons » pour « démo ».
- `family30-browser` : il échoue déjà sur `feature/v40` (bonus de portée historique de Sylve, 1 au lieu de 1,3). Ce problème est antérieur à V41 et non traité ici.
- Résultats : 255/255 tests unitaires ; tous les tests navigateur V36 à V41 passent.

## 6. V41.2 — vision des démons envoyés corrigée
- **Bug** : le brouillard était percé avec un remplissage pair-impair. Là où deux zones de vision se chevauchaient, le brouillard revenait.
  - Avec des démons groupés, comme une file d'envois, la zone autour d'eux restait sombre.
  - La vision n'était recalculée que toutes les 0,2 s : en ×2 ou ×4, elle traînait derrière les démons.
- **Correctif** :
  - le brouillard est dessiné sur un calque à part, puis effacé autour de chaque démon (bord adouci) ;
  - les zones qui se chevauchent restent dégagées ;
  - la vision suit la position du démon à chaque image ;
  - les démons sont dessinés par-dessus le brouillard ;
  - la découverte des emplacements de l'IA est recalculée toutes les 0,1 s.
- **Test** (`v41-browser`) : brouillard nul sur chaque démon envoyé et entre deux démons voisins, et toujours présent loin d'eux.

## 7. V41.3 — vrais visuels des démons dans « Terrain IA », rouge plus franc

- La vue « Terrain IA » dessinait les démons comme des points de couleur. Elle affiche maintenant leurs **images peintes** (celles du jeu : fragile, démon, résistant, saboteur, boss), à la même taille que sur votre terrain, triées de haut en bas pour la profondeur.
- **Vos démons envoyés sont rouges**, plus foncés quand ils coûtent plus cher (3 niveaux), avec une pastille de leur élément et une barre de vie rouge. Les démons de la vague de l'IA gardent leurs couleurs d'origine et n'apparaissent que là où le brouillard est levé.
- Teinte rouge renforcée aussi sur votre terrain et sur les cartes « Envoyer » (l'ancien réglage tirait sur l'orange) : `sepia + saturate 5 → 10 + hue-rotate −46° → −50°`.
- Technique : chaque visuel est chargé une fois (image `.webp` du jeu, réduite à 128 px), teinté sur un petit canvas puis réutilisé (`vs41Sprite`, `scripts/v41-versus.inc.js`). Si le navigateur ne gère pas les filtres canvas, un voile rouge remplace la teinte.
- Test : `tests/v41-browser.mjs` vérifie que les visuels rouges sont chargés dans la vue (aucun échec de chargement). Capture : `audit/v41/4-terrain-ia.png`.
- Reste : vérification à l'œil sur téléphone.
