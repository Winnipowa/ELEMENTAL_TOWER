# Elemental Tower — Audit préalable de la régularisation (playtest du 25/11)

Branche de travail : `feature/v033-playtest-regularisation`, créée depuis `feature/v032-ux-meta-rework` @ 2815091. Aucune fusion dans `main`.

## 1. Branche et version de référence

| Élément | État |
|---|---|
| `main` (= `collegue/main`) | 0.29 (02b68ed, 19/11) : pression de fin de partie et élites de siège à partir de la vague 100 |
| V0.30 → V0.32 | Non fusionnées dans `main`, empilées dans cet ordre : `v030-family-identities` → `v030-cartes` → `v030-decor-anime` → `v031-fusion-augments-vfx` → `v032-ux-meta-rework` |
| Site de playtest (`elemental-tower-playtest.winnipowa.chatgpt.site`) | **Inaccessible depuis l'environnement de développement** (nom d'hôte non résolu) |

Version réellement testée : d'après le tableau de suivi (ET-010 : « V0.32 auditée le 25/11, 147/147 tests »), le playtest correspond à la V0.32. Je ne peux pas le vérifier sur le site lui-même. Il faudrait le confirmer, ou me donner accès au site.

**Base choisie** : la V0.32, qui contient tout le travail V0.30 à V0.32 (familles, sentinelles, constellations, clones, fusions, décor, effets peints, lots UX 1 à 3).

## 2. Diagnostic des vagues avancées (§2, §3, §4 du cahier des charges)

### Outils ajoutés

- `scripts/diag33-runtime.inc.js` : diagnostic en jeu, avec `?diag33=1` pour le panneau ou `ElementalDiag33.enable()`. Il mesure :
  - images/s, temps de simulation et de rendu par image, vitesse effective du jeu ;
  - ennemis actifs, nœuds d'effets et du document, mémoire, minuteurs actifs ;
  - attaques et compétences ;
  - dégâts transmis et PV réellement retirés, au total et par gardien (DPS) ;
  - un bilan par vague.
- `tests/perf33-measure-browser.mjs` : campagne sur le moteur réel, en mode Chaos, pour chaque vague :
  - une simulation complète à pas fixe ;
  - une passe en temps réel, avec bridage du processeur en option pour approcher un téléphone.
- Résultats :
  - `audit/perf33-measure.json` : 8 légendaires 5★ et 8 Augments offensifs ;
  - `audit/perf33-measure-typique.json` : équipe de communs, rares et épiques 5★.

### Problèmes reproduits et causes

**A. Mur de difficulté après la vague 100 : les élites de siège détruisent tout le plateau.**

- **Reproduit** sur les vagues 101, 111, 121, 151 et 201 : plateau détruit (0 gardien sur 8 en vie), même avec 8 légendaires 5★. Les ennemis s'accumulent (80 à la fois) et le Nexus perd environ 70 %.
- **Cause** : `chaos-rules.js`, avec `ELITES`, `eliteCount` et `siegeDamage` :
  - les élites apparaissent par paires dès leur première vague (101), puis jusqu'à 8 par vague ;
  - leurs dégâts aux gardiens montent de 11 à 12 % par vague, plus une hausse avec la durée de l'engagement, alors qu'un gardien 5★ a 1 769 PV :

| Vague | PV normal | PV boss | PV Colosse | PV Briseur | Coup du Colosse | Coup du Briseur | Élites |
|---|---|---|---|---|---|---|---|
| 100 | 0,50 M | 8,4 M | 15,0 M | 9,2 M | 1 300 | 1 800 | 2 |
| 101 | 0,54 M | 9,1 M | 17,1 M | 10,6 M | 1 443 | 2 016 | 2 |
| 111 | 1,2 M | 20,1 M | 63,5 M | 42,7 M | 4 097 | 6 261 | 3 |
| 120 | 2,4 M | 40,9 M | 207 M | 150 M | 10 481 | 17 363 | 4 |
| 150 | 25 M | 422 M | 10 500 M | 9 950 M | 239 934 | 520 204 | 7 |

  - Leurs PV croissent de 14 à 15 % par vague, contre environ 7,4 % pour les ennemis normaux. **Les mini-boss sont donc 2 à 25 fois plus résistants que le boss principal.**
- **La vague 100** est une vague de boss invocateur, avec le boss seul. **La vague 101** est la première vague d'élites, avec deux élites simultanées. C'est le « mur de la vague 101 » observé en playtest.

**B. Boss invocateur intuable à partir de la vague 80.**

- **Reproduit** sur les vagues 80, 90, 100, 150 et 200 : le boss atteint le Nexus, qui perd 56 à 97 %. La vague dure environ 92 s, que l'équipe fasse 8 000 ou 38 000 de DPS.
- **Cause** : la formule `b30WaveHp × bossHpFactor`. Le boss parcourt le chemin en 75 s.

| Vague | 20 | 40 | 60 | 70 | 80 | 100 | 150 | 200 |
|---|---|---|---|---|---|---|---|---|
| PV du boss invocateur | 23 k | 200 k | 440 k | 1,8 M | 3,3 M | 3,7 M | 3,7 Md | 3 600 Md |
| DPS pour le tuer en 75 s | 306 | 2,7 k | 5,8 k | 23 k | 44 k | 49 k | 49 M | 48 000 M |

  Les PV font ×4 entre les vagues 60 et 70, puis ×1 000 entre 100 et 150.

**C. Ralentissements à partir de la vague 80 (environ).**

- **Reproduit** : dès les vagues normales 81 et 99, 66 à 80 ennemis sont présents en même temps, même avec l'équipe de légendaires. Une vague compte 80 ennemis qui apparaissent en environ 13 s, et l'équipe met 78 à 228 s à les éliminer.
- **Coût mesuré, sans bridage** : la simulation passe de 1,1–1,6 ms à 3,8–4,5 ms par image, et l'affichage tombe d'environ 58 à 42–45 images/s.
- **Cause n° 1 (profilage)** : environ 40 % du temps de simulation part dans `enemyLayer.querySelector('[data-eid=…]')`.
  - Ce sont 56 000 recherches pour 100 pas avec 80 ennemis : `renderEnemies` et six couches qui l'enveloppent cherchent chacune le nœud de chaque ennemi.
  - Le coût est quadratique : il croît comme le carré du nombre d'ennemis.
- **Cause n° 2** : la boucle d'affichage limite le pas de jeu à 0,06 s par image. Sous environ 16 images/s, le temps de jeu ralentit : moins d'attaques par seconde réelle, et des ennemis qui s'accumulent encore davantage.
- **Ce qui n'est pas en cause** :
  - pas de fuite de minuteurs : 40 à 85 actifs, stables ;
  - pas de fuite de mémoire : 23 à 36 Mo ;
  - pas de tableau de projectiles : les tirs sont instantanés ;
  - les nœuds d'effets restent plafonnés à environ 50 ;
  - le rendu des ennemis coûte moins de 1 ms par image.
- **Dégâts** : aucune perte anormale. Les PV retirés valent 1,35 à 1,82 fois la puissance transmise, à cause des multiplicateurs internes. La baisse du DPS d'équipe sur les vagues d'élites (environ 38 000 → environ 27 000) vient des gardiens détruits, pas d'un défaut de calcul.

**Corrections appliquées (sans changement de règle de jeu)**

1. **Index des nœuds d'ennemis.** Transparent pour toutes les couches.
2. **Projectiles élémentaires** : la taille de la zone est mise en cache. Avant, chaque projectile provoquait un recalcul forcé de la mise en page.
3. **Calque des barres de vie (V0.32)** : la géométrie n'est plus lue qu'au changement de disposition. Chaque image recopie seulement des pourcentages ; avant, environ 12 % du temps partait en recalcul forcé.
4. **`dockSelection28`** : les rectangles sont mis en cache au lieu d'être relus à chaque mise à jour du HUD.
5. **Sous-pas de simulation** quand une image dépasse 0,06 s, avec un rattrapage plafonné à 0,15 s par image. Au-dessus de 16 images/s, le comportement est strictement identique.

`?perf33=off` désactive 1, 2, 4 et 5 pour comparer.

**Mesure avant/après**

Conditions : processeur ×4, rendu sans carte graphique, 390 × 844 à ×2, vagues 81, 99 et 101 (fichiers `audit/perf33-ab-cpu4-avant.json` et `-apres.json`).

| | Vitesse effective du jeu | Simulation par image | HUD par image | Images/s |
|---|---|---|---|---|
| Avant | ×0,48 à 0,51 | 39 à 46 ms | 12 à 13 ms | 8,7 à 9,3 |
| Après | ×0,88 à 0,96 | 22 à 28 ms | 4,4 ms | 7,5 à 9,2 |

- **Le jeu ne ralentit plus artificiellement** : le temps de jeu suit le temps réel, au lieu de tourner à la moitié de sa vitesse.
- **Coût de simulation** : environ 3 fois plus faible par seconde de jeu.
- **Images/s** : elles restent basses sur ce poste bridé. Le coût restant est surtout le dessin par le navigateur de 70 à 80 ennemis en SVG détaillé, plus une simulation encore proportionnelle au nombre d'ennemis. Pistes suivantes :
  - ennemis dessinés sur canevas, ou SVG simplifiés au-delà d'un seuil ;
  - un seul rendu des ennemis par image, même en vitesse ×2.
- **À confirmer sur un vrai téléphone**, dont le rendu passe par la carte graphique.
- Ces gains ne règlent pas la cause première : 66 à 80 ennemis vivants en même temps parce que les gardiens ne suivent plus (§A et §B). Elle relève de l'équilibrage.

## 3. Effets de familles (§5) : premier contrôle

- **Tornade Souffle : non disparue.**
  - Mode Chaos, 5 Souffle 3★ : 2 tornades en 40 s, 74 ennemis touchés, élément visible à l'écran.
  - Elle exige le **palier 4**, donc 4 gardiens Souffle distincts encore vivants sur le plateau. Les gardiens meurent en combat (les élites, cf. A), ce qui fait redescendre le palier à 2 et arrête la tornade. C'est cohérent avec l'impression qu'elle a disparu.
- **Toutes les mécaniques de familles V0.30 sont réservées au mode Chaos** (`MODES=['endless']`). En mode Expédition (histoire), aucune ne se déclenche. Est-ce voulu ? C'est une décision à prendre.
- L'audit complet des 9 familles reste à faire, avec la mesure de chaque déclenchement, comme pour Souffle.

## 4. Autres constats

| Point | État dans le code |
|---|---|
| §7 Calques des ennemis (ET-021) | **Fait en V0.32 (lot 2)** : profondeur par progression sur le chemin, mise à jour au recul. Validation visuelle attendue. |
| §14 Familles, âme, Nexus (ET-023) | **Fait en V0.32 (lot 2)** : zone protégée du Nexus, âme à gauche, familles adaptatives. Validation visuelle attendue. |
| §13 Familles présentes seulement (ET-004) | Les familles à 0 sont masquées (`.is-empty`). Les comptes ne prennent que le plateau (`only_deployed`). À revérifier en jeu (signalé non conforme en V0.30). |
| §17 Surbrillance boutique (ET-013) | **Non conforme** : `owned30` regarde le plateau ET la réserve. À limiter à la réserve. |
| ET-012, ET-015, ET-016 | Faits en V0.32 (lot 1) : achat groupé, barre des boss, fiche d'Augment. |
| ET-020, ET-024, ET-025 | Faits en V0.32 (lots 2 et 3) : PV au-dessus des soins, liste de pause, cartes illustrées. Validation visuelle attendue. |
| §6 Chemin des ennemis | Le tracé logique reste sur la route, mais **hors de son axe** dans plusieurs virages (Clairière, Vallée du crépuscule). Correction prévue : recalculer l'axe central de la route à partir de l'image, puis vérifier par superposition. |
| §8 Recul fluide | Le recul est appliqué instantanément sur la position logique : effet de téléportation. |
| §27 Monnaie premium « Étoiles » | **Conflit de nom** : la monnaie gagnée en jouant s'appelle déjà « étoiles » (★), comme les rangs. Décision nécessaire. |
| ET-003 Classes | Les classes simplifiées sont toujours actives en Chaos (`classes:'v030'`). Leur retrait est demandé (ET-003, §33). |

## 5. Découpage proposé en lots

Ordre : performances et bugs critiques d'abord, puis lisibilité, méta, profondeur.

| Lot | Contenu | Tâches du tableau |
|---|---|---|
| **R1 — Performances et diagnostic** | Outil `diag33`, corrections de performance mesurées (fait). Ensuite : rendu des ennemis allégé, un rendu par image, mesure sur appareil réel. | ET-032, ET-033 |
| **R2 — Équilibrage des vagues avancées** | Courbe de PV continue ; boss invocateur tuable ; élites refaites (jamais deux à la fois, identités distinctes, dégâts plafonnés par rapport aux PV des gardiens) ; probabilités d'Augments selon la vague. Valeurs **proposées**, rendues configurables, mesurées sur 30 graines et deux compositions. | ET-007, ET-034, ET-051 |
| **R3 — Familles et chemin** | Audit chiffré des 9 familles ; chemin recalé sur l'axe de la route ; recul fluide. | ET-035, ET-014, ET-036, ET-037 |
| **R4 — Lisibilité mobile P0** | Surbrillance réserve seule (ET-013) ; familles présentes seulement (ET-004) ; cartes de boutique uniformes ; descriptions « 2/4 — bonus » ; icônes et pause compacte ; hiérarchie de l'information en combat (détails à la sélection). Tests en 320, 360, 375, 390 et 430 px. | ET-013, ET-004, ET-040, ET-039, ET-038, ET-031, ET-003 |
| **R5 — Accueil, navigation, quêtes, pass** | Barre Accueil, Gardiens, JOUER, Boutique, Classement ; accueil avec quêtes et pass accessibles ; « Tout récupérer » ; persistance et réclamation unique. Réutilise le module `meta32`. | ET-041, ET-026, ET-027, MON-004 |
| **R6 — Score et classement** | Score de partie, record personnel, classement mondial (position, voisins, égalités), animation de progression ; structure Global/Amis. | ET-042, ET-043, ET-044, ET-045 |
| **R7 — Monnaie premium et monétisation simulée** | Monnaie premium, packs fictifs, résurrection, publicité simulée, cosmétiques. | ET-028, MON-002, MON-003, ET-046, ET-047 |
| **R8 — Profondeur élémentaire** | Braise (flaques), Givre (aura), Poison (charges), Foudre (chaînes encadrées), Foudre + Poison, cadre de combinaisons ; tanks ; palier 4 renforcé. | ET-052 à ET-057, ET-049, ET-050 |
| **R9 — Finitions** | Design system consolidé, animations d'environnement, classement Amis. | ET-048, ET-058 |

## 6. Décisions nécessitant votre validation

1. **Monnaie premium « Étoiles »** : la monnaie gagnée en jouant s'appelle déjà « étoiles » (★), comme les rangs. Proposition : renommer la monnaie gagnée en jeu (par exemple « Éclats ») et réserver « Étoiles » à la monnaie premium. Il faut aussi convertir les soldes existants.
2. **Mécaniques de familles en mode Expédition** : elles sont aujourd'hui réservées au mode Chaos. Faut-il les activer aussi en Expédition ?
3. **Équilibrage des vagues avancées** : j'ai besoin de vos cibles pour proposer des valeurs. Ma proposition par défaut :
   - une équipe forte bien construite passe la vague 100 et tient jusqu'à environ 150 ;
   - une équipe moyenne cède entre 80 et 110.
4. **Mini-boss** : une seule élite par vague, en alternance ; PV environ ×1,0 à ×1,5 du boss de la même vague ; dégâts plafonnés autour de 35 à 50 % des PV d'un gardien 5★ par coup ; une capacité identifiable chacun (le Colosse ralentit et encaisse, le Briseur cible les boucliers). À valider avant implémentation.
5. **Classes** (ET-003) : confirmez-vous leur retrait complet, bonus compris ?
6. **Formule de score** (§22) et règles des parties assistées (§26, MON-007).
