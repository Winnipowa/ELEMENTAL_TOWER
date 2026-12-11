# V0.30 — Mesures d'équilibrage et de performance

Toutes les mesures portent sur le moteur réel (navigateur), en mode Chaos, avec un pas de 0,05 s. Les emplacements sont dérivés de la graine, donc reproductibles. Les effets visuels sont coupés pendant les mesures ; ce réglage ne change aucun calcul, un contrôle navigateur le vérifie. Ce sont des mesures de réglage, pas des taux de réussite de joueurs.

| Fichier | Contenu | Commande |
|---|---|---|
| `audit/family30-isolated.json` | chaque famille seule en 0.30 contre la même partie en anciens bonus | `F30_ISOLATED=1 node tests/family30-measure-browser.mjs` puis `node tests/family30-analyze.mjs` |
| `audit/family30-value.json` | valeur de chaque famille : gain par rapport à la même partie sans aucun bonus de cette famille | `F30_OFF=1 …` puis `node tests/family30-value.mjs` |
| `audit/family30-measures.json`, `audit/family30-runs.csv` | campagne principale : 13 compositions, toutes familles en 0.30 contre toutes en anciens bonus, avec ou sans augments | `npm run measure:families` |
| `audit/family30-endgame.json` | fin de partie : vagues 80 à 130, gardiens 5★, 36 augments | `node tests/family30-endgame-browser.mjs` |
| `audit/family30-perf.json` | coût de calcul et nombre d'effets | `node tests/family30-perf-browser.mjs` |
| `audit/family30-isolated-*.json` | essais de réglage (variantes) | `F30_CONFIG='{…}' F30_TAG=… …` |

**Protocole commun.** 30 graines communes, de 3001 à 3001 + 29 × 7919. Vagues 12 et 14 avec gardiens 2★, vagues 15, 17 et 20 avec gardiens 3★ ; les vagues 15 et 20 ont un boss. Huit tourelles de coût voisin (≈ 400 or), sans achat ni déplacement, 90 s simulées au plus par vague. Les comparaisons sont **appariées** : même composition, même vague, même graine. Les marges indiquées sont des intervalles de confiance à 95 %.

## 1. Chaque famille isolée (méthode principale)

Chaque gardien appartient à deux familles : une composition « Aurore » active aussi d'autres familles. Pour attribuer proprement chaque écart, **seule la famille testée passe en 0.30**, toutes les autres gardent leurs anciens bonus. On compare ensuite à la même partie entièrement en anciens bonus (150 paires par famille).

| Famille | Vagues réussies 0.30 / anciens | Temps de vague | Tourelles perdues | Dégâts subis par les tourelles | Lecture |
|---|---|---|---|---|---|
| Aurore | 100 / 100 % | −0,6 % ± 0,6 | = | −1 % | parité avec l'ancien +30 % de cadence |
| Crépuscule (Sentinelles, palier 4) | 100 / 100 % | **−5 %** ± 0,9 | −0,09 | −2 % | boss abattu en 31 s au lieu de 34 s ; trois versions comparées en section 2 bis |
| Écho | 100 / 100 % | **+32 %** ± 2,4 | +1,64 | +76 % | reste sous l'ancien bonus, qui était hors norme (section 2) |
| Foudre | 100 / 100 % | ≈ 0 | = | −2 % | composition saturée : voir le détail ci-dessous |
| Braise | 100 / 100 % | +0,8 % ± 1 | = | +1 % | parité avec l'ancien +40 % de dégâts |
| Marée | **100 / 81 %** | **−41 %** ± 2,3 | **−2,65** | **−38 %** | famille défensive, désormais réellement protectrice |
| Givre (palier figé) | **69 / 59 %** | **−20 %** ± 2,9 | −0,59 | −10 % | le palier ne chute plus quand un membre tombe ; boss en 26 s au lieu de 40 s |
| Souffle | 100 / 99 % | **−13 %** ± 2 | **−2,61** | **−24 %** | contrôle : ennemis repoussés à 31 % du chemin au lieu de 43 % |

**Foudre.** Dans la composition de la campagne, six gardiens Écho gardent leurs anciens projectiles multiples, et les ennemis meurent à 3 % du chemin : aucune mécanique Foudre ne peut y faire de différence. La mesure a donc été refaite avec une composition sans Écho (Orage, Raïka, Tempest, Pyra et quatre Sylve/Crépuscule, 426 or), dans `audit/family30-isolated-fb*.json` :

| Réglage Foudre | Temps de vague | Temps pour abattre le boss |
|---|---|---|
| Jauge 30/40, décharge 120 % (premier réglage) | +3,8 % ± 1 | 21,4 s contre 20,1 s |
| **Jauge 24/30, décharge 250 % (retenu)** | **−2,2 % ± 1** | 19,4 s contre 20,1 s |

La décharge reste limitée contre les boss (35 %).

## 2. Valeur de chaque famille

La valeur d'une famille est le temps de vague gagné par rapport à la même partie **sans aucun bonus de cette famille** (mécanique neutralisée par configuration). Cette mesure montre ce que chaque famille apporte réellement, avec les anciens bonus et avec la 0.30.

| Famille | Sans bonus | Anciens bonus | 0.30 | Valeur ancienne | **Valeur 0.30** |
|---|---|---|---|---|---|
| Aurore | 27,0 s | 25,9 s | 25,7 s | 4 % | **5 %** |
| Crépuscule (Sentinelles) | 54,4 s | 48,7 s | 46,2 s | 10 % | **15 %** (Moisson des âmes : 26 %) |
| Écho | 48,4 s | 30,4 s | 40,1 s | **37 %** | **17 %** |
| Foudre (composition saturée) | 19,9 s | 19,9 s | 19,9 s | 0 % | 0 % |
| Braise | 36,5 s | 33,4 s | 33,7 s | 8 % | **8 %** |
| Marée | 74,2 s | 73,6 s | 43,1 s | 1 % | **42 %** |
| Givre (palier figé) | 77,8 s | 78,4 s | 62,9 s | −1 % | **19 %** (sans palier figé : 6 %) |
| Souffle | 63,9 s | 61,9 s | 53,6 s | 3 % | **16 %** |

- **Ancien Écho.** Il valait 37 %, soit trois à dix fois plus que les autres familles : en triplant les projectiles, il triplait les dégâts d'attaque et doublait le mana des membres, donc la fréquence des compétences.
- **Écho 0.30.** Les clones seuls ne valaient que 4 % (variantes `echo-ae*`), même à 80 % de chance et 100 % de puissance (`echo-a`), car ils ne copient que les compétences. La **résonance des membres** (mana et écho d'attaque) le porte à 17 %, au niveau des autres familles fortes, sans revenir aux projectiles multiples.
- **Marée, Souffle, Crépuscule** passent de bonus quasi nuls (portée, cadence) à des familles qui comptent, surtout en survie : 38 % de dégâts en moins sur les tourelles pour Marée, 24 % pour Souffle.

### Réglages testés (150 paires chacun)

| Essai | Réglage | Écart avec les anciens bonus | Retenu |
|---|---|---|---|
| Écho, clones seuls | 30/60 %, 75 % | +57 % | non |
| Écho, clones généreux | 45/80 %, 100 % | +55 % | non |
| Écho + écho d'attaque | 25/40 %, 60/80 % (même cible, puis autre cible) | +52 % / +53 % | non |
| Écho + écho d'attaque fort | 35/60 %, 80/100 % | +47 % / +48 % | non |
| Écho + résonance de mana | +3/+6 mana | +44 % | non |
| **Écho + mana + écho d'attaque** | **+6/+12 mana ; 35/60 %, 80/100 %** | **+32 %** | **oui** |
| Braise A, B, C | dégâts par charge ×1,2 à ×2,3 ; pulsation à 4 charges, 100 % | +4,6 % / +2,6 % / **+0,8 %** | **C** |
| Givre B | éclats 5/8, rayon 50/60, 60/90 % ; fracture 100 % | −6,3 % (contre −3 %) | **oui** |

### Itération 4 — Crépuscule et Souffle remesurés (`audit/family30-*-it4.csv`, `audit/family30-value-it4.json`)

Mêmes compositions, vagues 12 à 20, 30 graines, 150 paires par famille, avec les nouvelles règles des boss (PV ×1,5, insensibles aux contrôles, coups plafonnés). Le temps « sans bonus » est donc remesuré.

| Famille | Sans bonus | Anciens bonus | 0.30 | Valeur ancienne | **Valeur 0.30** | Avant l'itération 4 |
|---|---|---|---|---|---|---|
| Crépuscule (Sentinelles, points d'apparition mobiles) | 56,2 s | 50,4 s | 44,9 s | 10 % | **20 %** | 15 % |
| Souffle (tornade du Nexus, recul limité) | 64,9 s | 62,9 s | 61,0 s | 3 % | **6 %** | 16 % |

- **Crépuscule** : apparaître près des ennemis fait passer les Sentinelles de 15 à 20 %, au-dessus de l'ancien bonus et sous la Moisson des âmes (26 %).
- **Souffle** perd l'essentiel de sa valeur de contrôle : le recul est désormais plafonné et ne touche plus les boss ni les élites. Il reste au-dessus de l'ancien bonus (3 %) et réduit de 12 % les dégâts subis par les tourelles. Si on veut le remonter sans recul continu, deux pistes : des dégâts de tornade, ou un ralentissement de tornade plus fort (réglages `CONFIG.souffle.tornado`).
- Aucune défaite en 0.30 sur ces 300 parties ; 764 tourelles perdues contre 978 avec les anciens bonus et 1 052 sans bonus.

## 2 bis. Crépuscule : trois versions comparées

Mêmes graines, compositions, rangs et augments, famille isolée (150 paires par case). Palier 4 : Ombre, Nyma, Nyx, Nocturne et quatre gardiens Sylve. Palier 2 : Ombre et Nyx avec six gardiens d'autres familles (`audit/family30-isolated-crep*.json`).

| | Palier 2 : temps de vague | Palier 2 : boss | Palier 4 : temps de vague | Palier 4 : boss | Palier 4 : dégâts subis | Valeur (palier 4) |
|---|---|---|---|---|---|---|
| Ancien bonus 0.29 (+20 / +40 % de dégâts) | 34,5 s | 21,3 s | 48,7 s | 34,1 s | 4 925 | 10 % |
| Moisson des âmes 0.30 | 30,4 s (−12 %) | 15,4 s | 40,4 s (−17 %) | 25,9 s | 4 388 (−11 %) | 26 % |
| **Sentinelles (retenue)** | **32,7 s (−5 %)** | **18,5 s** | **46,2 s (−5 %)** | **30,7 s** | 4 830 (−2 %) | **15 %** |

- **Activité des Sentinelles au palier 4**, par vague :
  - 28 apparitions, 94 s cumulées de présence (≈ 4 × 50 % du temps de vague) ;
  - 199 tirs, dont 133 touchent une cible (67 %) ;
  - environ 4 150 dégâts, soit 13 % des dégâts de la composition.
- **Palier 2** : 10 apparitions, 73 tirs, 46 touches.
- **Jamais plus de 2 ou 4 Sentinelles actives** : 0 dépassement sur 600 vagues (`maxSentinels`).
- **Réglage** : la première version (portée 100, 45 % par tir) ne touchait qu'un tir sur deux et donnait −2 à −3 %. Avec une portée de 130 et 60 % par tir, les Sentinelles sont utiles contre les hordes comme contre les boss, au-dessus de l'ancien bonus, mais en dessous de la Moisson des âmes et des familles les plus fortes (Marée, Givre, Écho, Souffle).

| Essai Sentinelles | Palier 2 | Palier 4 |
|---|---|---|
| Portée 100, 45 % | −2,6 % | (non mesuré séparément) |
| Portée 130, 45 % | −3,4 % | −2,0 % |
| **Portée 130, 60 % (retenu)** | **−5,2 %** | **−5,1 %** |

### Crépuscule « âmes » : coefficient de puissance des ombres (variante de comparaison)

Mesuré dans la campagne principale sur la composition Crépuscule (150 parties par coefficient) :

| Coefficient | Temps de vague | Comparaison |
|---|---|---|
| Anciens bonus | 48,7 s | référence |
| 60 % | 42,3 s | −13 % |
| **75 % (retenu)** | **40,4 s** | **−17 %** |
| 90 % | 38,7 s | −21 % |

Les trois coefficients sont viables (100 % de vagues réussies). 75 % est conservé pour la variante « âmes ».

## 2 ter. Classes simplifiées

Réglage `classes` seul en 0.30 (toutes les familles en anciens bonus), comparé aux anciens bonus de classe, sur les 8 compositions (150 paires chacune, `audit/family30-isolated-classes*.json`).

| Composition | Premier réglage | **Réglage retenu** |
|---|---|---|
| Aurore | +2,3 % | **−0,5 %** |
| Crépuscule | +12,4 % | **+4,4 %** |
| Écho | +8,8 % | **+1,6 %** |
| Foudre | +1,1 % | **−0,1 %** |
| Braise | +21,4 % | **+1,0 %** |
| Marée | +14,7 % ; vagues réussies 41 % contre 81 % | **+14,7 % ; 41 % contre 81 %** |
| Givre | +0,7 % | **+0,7 %** |
| Souffle | +0,5 % | **+0,5 %** |

- **Premier réglage** : Arcaniste 25/40 % de chance de +50/+60 % ; Dévastateur limité aux poisons et brûlures. Il était trop faible.
- **Réglage retenu** : Arcaniste 35/50 % de chance de +60/+80 % ; Dévastateur +25/+50 % à tous ses dégâts ; Soutien +30/+60 % de soins, de boucliers et de mana gagné ; Gardien −20/−35 % de dégâts subis.
- **Résultat** : parité à ±5 % dans sept compositions sur huit.
- **Exception, la composition Marée** (Corail et Bastion, deux Gardiens, contre des boss aux vagues 15 et 20) : elle comptait sur l'ancien bonus Gardien de +25 % de dégâts contre les boss. Une résistance ne l'aide pas à abattre le boss dans les 90 s du protocole. Point à décider (section 7).

## 3. Hordes, boss et sapeurs

Familles isolées, moyennes sur 150 parties :

| Famille | DPS sur les hordes | DPS sur les boss | Temps pour abattre le boss | Progression des ennemis à leur mort | Sapeurs éliminés |
|---|---|---|---|---|---|
| Aurore | +1 % | = | 12,3 s contre 12,4 s | 12 % contre 12 % du chemin | 100 % |
| Crépuscule (Sentinelles) | +5 % | +5 % | 31 s contre 34 s | 31 % contre 33 % | 100 % |
| Écho | −25 % | −19 % | 21 s contre 13 s | 22 % contre 13 % | 99 % contre 100 % |
| Foudre (composition saturée) | = | = | 5,6 s contre 5,7 s | 3 % contre 3 % | 100 % |
| Braise | −1 % | −2 % | 23 s contre 23 s | 19 % contre 19 % | 100 % |
| Marée | +70 % (la défense survit et continue de tirer) | +62 % | **28 s contre 36 s** | **34 % contre 47 %** | **100 % contre 94 %** |
| Givre (palier figé) | +30 % | +16 % | **26 s contre 40 s** | 34 % contre 40 % | 86 % contre 77 % |
| Souffle | +18 % | +14 % | 32 s contre 39 s | **31 % contre 43 %** | 100 % |

Les compositions défensives (Marée, Souffle) gagnent surtout en survie et en contrôle : les ennemis meurent bien plus tôt sur le chemin et les sapeurs n'atteignent plus les tourelles. Elles ne doivent pas être jugées sur leurs seuls dégâts directs.

## 4. Fin de partie et difficulté

**Changement de difficulté.** La croissance supplémentaire des PV après la vague 40 passe de 1,5 % à 2,2 % par vague. Les vagues 1 à 40 sont inchangées ; la vague 100 a environ 1,5 fois plus de PV que dans la 0.29. Le garde-fou de continuité (moins de ×1,10 d'une vague à l'autre) est respecté.

Même protocole que la calibration 0.29 : huit gardiens 5★, 36 augments fixes, aucune action du joueur, 120 s simulées par vague, 2 graines (✓ vague franchie, ✗ défaite, … combat encore en cours à 120 s). Fichiers : `audit/family30-endgame-legacy.json` et `audit/family30-endgame-v030.json`.

| Composition | Version | 70 | 80 | 90 | 100 | 110 |
|---|---|---|---|---|---|---|
| Équilibre 0.29 | anciens bonus | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | …… | …… |
| Remparts 0.29 | anciens bonus | ✓✓ | ✓✓ | ✓✓ | …… | …… |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | …… | …… |
| Pilotes | anciens bonus | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | …… | ✓✓ |
| Huit familles | anciens bonus | ✓✓ | ✓✓ | ✓✓ | …… | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | ✓✓ | …… |

- **Avec la 0.30 et la nouvelle difficulté**, une seule composition 5★ sur quatre termine la vague 100, contre deux avec les anciens bonus. La vague 100 (arrivée des élites et boss) devient un vrai palier.
- **Avant ce changement**, les compositions fortes franchissaient les vagues 100 à 120 et cédaient vers 130, en 0.29 comme en 0.30.
- « … » signifie que la défense ne gagne ni ne perd en 120 s ; la rage des élites finit par faire céder une défense qui ne tue plus.
- Ces vagues sont testées isolément, sans la progression d'une vraie partie (boutique, fusions, augments choisis). Elles indiquent un plafond de puissance, pas un record atteignable tel quel.

### Itération 4 — boss costauds, insensibles aux contrôles, coups plafonnés (`audit/family30-endgame.json`)

Même protocole, après les changements de l'itération 4 (boss et élites ×1,5 PV, insensibles aux contrôles, un coup ≤ 34 % des PV max d'une tourelle sauf rage de siège après 20 s, Ronce Épique).

| Composition | Version | 70 | 80 | 90 | 100 | 110 |
|---|---|---|---|---|---|---|
| Équilibre 0.29 | anciens bonus | ✓✓ | ✓✓ | ✓✓ | …… | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | …… | ✓✓ |
| Remparts 0.29 | anciens bonus | ✓✓ | ✓✓ | ✓✓ | …… | …… |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | …… | …… |
| Pilotes | anciens bonus | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |
| Huit familles | anciens bonus | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |
| | **0.30** | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✓✓ |

- **Effet net : la fin de partie est un peu plus facile.** Les tourelles ne sont plus détruites d'un seul coup, et ce gain de survie pèse plus que les PV ×1,5 et la perte des contrôles sur les boss. Deux compositions 5★ sur quatre franchissent maintenant les vagues 100 et 110, contre une sur quatre à l'itération 3.
- Aucune défaite (✗) : les compositions qui ne franchissent pas une vague tiennent encore à 120 s.
- **À décider** pour que la vague 100 reste un palier : relever `CHAOS.BOSS_TOUGHNESS` (1,5 → 2), baisser le plafond par coup (`CONFIG.bosses.maxHitFraction`, 0,34 → 0,25 rend les tourelles encore plus solides, 0,5 les rend plus fragiles), ou relever `PRESSURE_GROWTH`.

## 4 bis. Vagues spéciales : boss invocateur (`audit/family30-bosswave.json`, `node tests/family30-bosswave-browser.mjs`)

Vague spéciale contre la vague normale qu'elle remplace (`?family30boss=off`), mêmes graines (3001, 3002), mêmes compositions. Rang et augments croissants (20 : 3★ sans augment ; 40 : 4★, 10 augments ; 60 : 4★, 18 ; 80 : 5★, 26 ; 100 : 5★, 36). Aucune action du joueur, 180 s au plus. Cellule : issues (✓ boss tué, ↯ boss arrivé au Nexus), temps moyen, PV du Nexus perdus.

| Composition | Vague | 20 | 40 | 60 | 80 | 100 |
|---|---|---|---|---|---|---|
| Équilibre | spéciale | ✓✓ 28 s −0 | ✓✓ 33 s −0 | ✓✓ 56 s −0 | ✓✓ 46 s −0 | ✓✓ 76 s −0 |
| | normale | ✓✓ 32 s −0 | ✓✓ 33 s −0 | ✓✓ 45 s −25 | ✓✓ 40 s −25 | ✓✓ 154 s −0 |
| Pilotes | spéciale | ✓✓ 25 s −0 | ✓✓ 29 s −0 | ✓✓ 53 s −0 | ✓✓ 40 s −0 | ✓✓ 71 s −14 |
| | normale | ✓✓ 45 s −0 | ✓✓ 50 s −0 | ✓✓ 45 s −25 | ✓✓ 38 s −13 | ✓✓ 95 s −17 |
| Huit familles | spéciale | ✓✓ 25 s −0 | ✓✓ 29 s −0 | ✓✓ 64 s −4 | ✓✓ 40 s −0 | ↯↯ 83 s −27 (boss à 7-8 %) |
| | normale | ✓✓ 34 s −0 | ✓✓ 52 s −13 | ✓✓ 45 s −25 | ✓✓ 40 s −25 | ✓✓ 107 s −17 |
| Remparts (défensive) | spéciale | ↯↯ 75 s −43 | ↯↯ 75 s −39 | ↯↯ 75 s −39 | ↯↯ 75 s −31 | ↯↯ 75 s −20 |
| | normale | ✓✓ 63 s −0 | ✓✓ 71 s −35 | ✓✓ 47 s −46 | ✓✓ 40 s −25 | …… 180 s −0 |

- **Réglage des PV** : 80 % des PV de la vague rendait le boss intuable dès la vague 40 (il atteignait le Nexus avec 60 à 99 % de ses PV). Les dégâts sur une seule cible progressent moins vite que les PV des vagues, d'où une part décroissante : 45 %, 38 %, 20 %, 25 %, puis 6,5 % à partir de la vague 100 (où les PV des élites gonflent le total). Le boss avance lentement (vitesse 16, environ 75 s de parcours).
- **Résultat** : les compositions offensives tuent le boss à chaque vague spéciale jusqu'à 80, et deux sur trois à la vague 100 (la troisième le laisse à 7-8 %).
- **Remparts**, composition purement défensive, ne tue jamais le boss : elle tient les vagues normales, mais n'a pas les dégâts pour un boss unique. C'est voulu (le boss demande des dégâts), mais c'est à valider.
- À noter : la vague 20 fait partie des scénarios de la campagne principale (`family30-measure-browser.mjs`) ; ses prochains résultats incluront donc la vague spéciale.

### Itération 6 — boss toutes les 10 vagues, plus résistants, plus d'invocations

Même protocole, vagues 10 à 100 (10 : 2★ sans augment ; 20 : 3★ ; 30 : 3★, 5 augments ; 40 : 4★, 10 ; 50 : 4★, 14 ; 60 : 4★, 18 ; 70 : 5★, 22 ; 80 : 5★, 26 ; 90 : 5★, 30 ; 100 : 5★, 36).

| Composition | Vague | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Équilibre | spéciale | ✓✓ 26 s −0 | ✓✓ 42 s −0 | ✓✓ 57 s −0 | ✓✓ 56 s −0 | ✓✓ 70 s −9 | ✓✓ 73 s −34 | ✓✓ 41 s −0 | ✓✓ 70 s −2 | ✓✓ 74 s −7 | ✓✓ 82 s −3 |
| | normale | ✓✓ 24 s −0 | ✓✓ 32 s −0 | ✓✓ 38 s −0 | ✓✓ 33 s −0 | ✓✓ 50 s −44 | ✓✓ 45 s −25 | ✓✓ 28 s −0 | ✓✓ 40 s −25 | ✓✓ 38 s −20 | ✓✓ 154 s −0 |
| Pilotes | spéciale | ✓✓ 23 s −0 | ✓✓ 37 s −0 | ✓✓ 48 s −0 | ✓✓ 47 s −0 | ✓✓ 59 s −0 | ✓✓ 55 s −0 | ✓✓ 38 s −0 | ✓✓ 67 s −4 | ✓✓ 75 s −33 | ↯↯ 78 s −76 (boss à 10 %) |
| | normale | ✓✓ 25 s −0 | ✓✓ 45 s −0 | ✓✓ 64 s −25 | ✓✓ 50 s −0 | ✓✓ 67 s −69 | ✓✓ 45 s −25 | ✓✓ 25 s −0 | ✓✓ 38 s −13 | ✓✓ 38 s −20 | ✓✓ 95 s −17 |
| Huit familles | spéciale | ✓✓ 23 s −0 | ✓✓ 37 s −0 | ✓✓ 51 s −0 | ✓✓ 55 s −0 | ✓↯ 83 s −73 | ↯↯ 84 s −93 (boss à 6-7 %) | ✓✓ 37 s −0 | ✓✓ 66 s −0 | ✓✓ 71 s −0 | ✓✓ 88 s −16 |
| | normale | ✓✓ 23 s −0 | ✓✓ 34 s −0 | ✓✓ 69 s −27 | ✓✓ 52 s −13 | ✓✓ 96 s −68 | ✓✓ 45 s −25 | ✓✓ 24 s −0 | ✓✓ 40 s −25 | ✓✓ 38 s −20 | ✓✓ 107 s −17 |
| Remparts | spéciale | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ | ↯↯ |

- Les boss spéciaux durent nettement plus longtemps que les vagues normales à partir de la vague 30 (50 à 90 s) ; les compositions offensives les tuent dans 55 cas sur 60, et les échecs s'arrêtent entre 6 et 10 % des PV du boss.
- Le premier réglage ×1,5 uniforme (70, 65, 60, 55, 40, 30, 35, 35, 30, 10 %) laissait les boss des vagues 50, 60, 90 et 100 hors de portée (jusqu'à 43 % de PV restants) avec des pertes de 40 à 70 PV du Nexus : les PV ont été baissés à ces vagues, où les Ombres pèsent le plus.
- La pression vient surtout des Ombres (jusqu'à 18 en même temps) : les pertes du Nexus aux vagues 50 et 60 en viennent.

## 5. Campagne principale (toutes familles et classes en 0.30)

Toutes les familles **et les classes simplifiées** en 0.30, contre tous les anciens bonus : 13 compositions, 30 graines, 5 vagues, soit 150 paires par composition. La dernière colonne reprend 4 augments identiques (Puissance instable, Hypercadence, Source arcanique, Horizon astral) aux vagues 15 et 20. Ce tableau mélange plusieurs familles et les classes ; les sections 1 à 2 ter isolent chaque effet.

| Composition | Vagues réussies (0.30 / anciens) | Temps de vague | Écart apparié | Tourelles perdues | Avec 4 augments |
|---|---|---|---|---|---|
| Aurore | 100 / 100 % | 37,8 / 25,9 s | +11,9 ± 2,04 s | 2,33 / 1,13 | 24,87 / 22,51 s |
| Crépuscule | 100 / 100 % | 47,62 / 48,71 s | −1,1 ± 0,47 s | 2,49 / 2,61 | 35,26 / 34,86 s |
| Écho | 100 / 100 % | 40,06 / 30,43 s | +9,63 ± 0,62 s | 3,27 / 1,5 | 26,63 / 21,88 s |
| Foudre | 100 / 100 % | 20,79 / 19,91 s | +0,88 ± 0,15 s | 0,06 / 0 | 22,4 / 21,46 s |
| Braise | 100 / 100 % | 37,87 / 33,45 s | +4,43 ± 0,59 s | 3,05 / 2,2 | 27,24 / 24,46 s |
| Marée | 100 / 80,67 % | 43,73 / 73,64 s | −29,9 ± 1,66 s | 0 / 2,65 | 37,12 / 46,85 s |
| Givre | 100 / 58,67 % | 36,34 / 78,39 s | −42,05 ± 1,86 s | 0 / 4,79 | 27,91 / 46,01 s |
| Souffle | 100 / 99,33 % | 55,18 / 61,86 s | −6,68 ± 1,31 s | 1,39 / 3,85 | 44,83 / 43,22 s |
| Pilotes (Aurore 4, Crépuscule 3, Écho 4) | 100 / 100 % | 30,15 / 23,46 s | +6,69 ± 0,7 s | 1,35 / 0,63 | 23,46 / 21,51 s |
| Écho + Marée | 100 / 100 % | 28,65 / 37,65 s | −9 ± 1,49 s | 0 / 2,65 | 25,21 / 24,5 s |
| Écho + Givre | 100 / 100 % | 34,61 / 37,23 s | −2,62 ± 0,77 s | 1,85 / 2,88 | 27,41 / 26,88 s |
| Crépuscule + Foudre | 100 / 100 % | 26,54 / 24,22 s | +2,32 ± 0,3 s | 1,37 / 1,01 | 24,76 / 22,47 s |
| Souffle + Braise | 90,67 / 99,33 % | 68,51 / 55,14 s | +13,37 ± 1,23 s | 0 / 5,03 | 44,84 / 36,72 s |

- **Combinaisons à surveiller** :
  - Écho + Marée (−9 s), Écho + Givre (−3 s) et Crépuscule + Foudre (+2 s) restent proches des anciens bonus. Aucune boucle de mana ni de clones n'apparaît : le plafond de 60 clones par vague n'est jamais atteint, et les clones ne génèrent aucun mana.
  - **Souffle + Braise** est la seule composition en recul net : 91 % de vagues réussies contre 99 %, +13 s. Elle compte quatre Contrôleurs et trois Dévastateurs, qui perdent leurs anciens bonus de classe (portée +40 % et dégâts +25 %), alors que ses deux familles sont déjà à parité. Point à décider.
- **Composition « Aurore »** : elle contient cinq gardiens Écho, qui perdent leurs anciens projectiles multiples ; la constellation est à parité (section 1).
- **Givre et Marée** passent de 59 % et 81 % de vagues réussies à 100 %.
- La ligne « coefficient » de `crepusculeBases` ne concerne que la variante « âmes » : elle est sans effet avec les Sentinelles.

## 6. Performances

Huit gardiens 5★, 8 augments (Puissance ×2, Hypercadence ×2, Source arcanique, Ricochets, Résonance ultime, Supernova), 3 graines, Chromium sans GPU. Les valeurs sont relatives et restent à confirmer sur téléphone. « Invocations » compte les Sentinelles actives (ou les ombres de la variante « âmes »).

| Composition | Situation | Variante | Calcul (ms par seconde de jeu) | Effets simultanés (dont V0.30) | Invocations |
|---|---|---|---|---|---|
| Crépuscule ×4 (4 Sentinelles) | boss 15 | anciens bonus | 7,11 | 32 (0 V0.30) | 0 |
| Crépuscule ×4 (4 Sentinelles) | boss 15 | 0.30 Crépuscule « âmes », effets complets | 7,23 | 39 (7 V0.30) | 2 |
| Crépuscule ×4 (4 Sentinelles) | boss 15 | 0.30 effets complets | 7,38 | 38 (6 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | boss 15 | 0.30 effets réduits | 7,76 | 36 (4 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | boss 15 | 0.30 effets coupés | 6,42 | 32 (0 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 40 | anciens bonus | 8,49 | 32 (0 V0.30) | 0 |
| Crépuscule ×4 (4 Sentinelles) | horde 40 | 0.30 Crépuscule « âmes », effets complets | 10,84 | 56 (24 V0.30) | 2 |
| Crépuscule ×4 (4 Sentinelles) | horde 40 | 0.30 effets complets | 10,6 | 60 (28 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 40 | 0.30 effets réduits | 10,06 | 48 (16 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 40 | 0.30 effets coupés | 9,74 | 32 (0 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 60 | anciens bonus | 13,1 | 32 (0 V0.30) | 0 |
| Crépuscule ×4 (4 Sentinelles) | horde 60 | 0.30 Crépuscule « âmes », effets complets | 14,98 | 73 (41 V0.30) | 2 |
| Crépuscule ×4 (4 Sentinelles) | horde 60 | 0.30 effets complets | 14,79 | 72 (40 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 60 | 0.30 effets réduits | 12,38 | 66 (34 V0.30) | 4 |
| Crépuscule ×4 (4 Sentinelles) | horde 60 | 0.30 effets coupés | 11,56 | 32 (0 V0.30) | 4 |
| Pilotes | boss 15 | anciens bonus | 5,58 | 32 (0 V0.30) | 0 |
| Pilotes | boss 15 | 0.30 Crépuscule « âmes », effets complets | 6,85 | 46 (14 V0.30) | 0 |
| Pilotes | boss 15 | 0.30 effets complets | 6,33 | 47 (15 V0.30) | 2 |
| Pilotes | boss 15 | 0.30 effets réduits | 6,91 | 42 (10 V0.30) | 2 |
| Pilotes | boss 15 | 0.30 effets coupés | 5,9 | 32 (0 V0.30) | 2 |
| Pilotes | horde 40 | anciens bonus | 9,07 | 32 (0 V0.30) | 0 |
| Pilotes | horde 40 | 0.30 Crépuscule « âmes », effets complets | 10,54 | 65 (33 V0.30) | 1 |
| Pilotes | horde 40 | 0.30 effets complets | 11,22 | 57 (25 V0.30) | 2 |
| Pilotes | horde 40 | 0.30 effets réduits | 9,91 | 50 (18 V0.30) | 2 |
| Pilotes | horde 40 | 0.30 effets coupés | 9,02 | 32 (0 V0.30) | 2 |
| Pilotes | horde 60 | anciens bonus | 12,71 | 32 (0 V0.30) | 0 |
| Pilotes | horde 60 | 0.30 Crépuscule « âmes », effets complets | 12,22 | 72 (40 V0.30) | 1 |
| Pilotes | horde 60 | 0.30 effets complets | 14,29 | 72 (40 V0.30) | 2 |
| Pilotes | horde 60 | 0.30 effets réduits | 13,33 | 72 (40 V0.30) | 2 |
| Pilotes | horde 60 | 0.30 effets coupés | 11,74 | 32 (0 V0.30) | 2 |
| Huit familles | boss 15 | anciens bonus | 6,9 | 32 (0 V0.30) | 0 |
| Huit familles | boss 15 | 0.30 Crépuscule « âmes », effets complets | 5,69 | 39 (7 V0.30) | 1 |
| Huit familles | boss 15 | 0.30 effets complets | 6,2 | 41 (9 V0.30) | 2 |
| Huit familles | boss 15 | 0.30 effets réduits | 6,21 | 37 (5 V0.30) | 2 |
| Huit familles | boss 15 | 0.30 effets coupés | 6,11 | 32 (0 V0.30) | 2 |
| Huit familles | horde 40 | anciens bonus | 9,55 | 32 (0 V0.30) | 0 |
| Huit familles | horde 40 | 0.30 Crépuscule « âmes », effets complets | 9,6 | 46 (14 V0.30) | 1 |
| Huit familles | horde 40 | 0.30 effets complets | 7,49 | 45 (13 V0.30) | 2 |
| Huit familles | horde 40 | 0.30 effets réduits | 8,01 | 38 (6 V0.30) | 2 |
| Huit familles | horde 40 | 0.30 effets coupés | 7,74 | 32 (0 V0.30) | 2 |
| Huit familles | horde 60 | anciens bonus | 10,83 | 32 (0 V0.30) | 0 |
| Huit familles | horde 60 | 0.30 Crépuscule « âmes », effets complets | 12,24 | 62 (30 V0.30) | 1 |
| Huit familles | horde 60 | 0.30 effets complets | 10,82 | 58 (26 V0.30) | 2 |
| Huit familles | horde 60 | 0.30 effets réduits | 9,85 | 44 (12 V0.30) | 2 |
| Huit familles | horde 60 | 0.30 effets coupés | 10,06 | 32 (0 V0.30) | 2 |

**Temps réel** (vraie boucle du jeu, horde de la vague 40, 12 s) : anciens bonus : 59,8 i/s · 0.30 Crépuscule « âmes », effets complets : 60,1 i/s · 0.30 effets complets : 60,1 i/s · 0.30 effets réduits : 59,8 i/s · 0.30 effets coupés : 60,1 i/s, 95e centile 16,8 ms.

- **Sentinelles contre Moisson des âmes** : coût équivalent. Avec 4 Sentinelles et une horde de la vague 60, le calcul coûte 14,8 ms par seconde de jeu, contre 15,0 pour les âmes et 13,1 pour les anciens bonus. Avec les effets coupés : 11,6 ms.
- **Sentinelles sans création d'objets** : les nœuds sont créés une fois par vague puis réutilisés à chaque cycle ; animations relancées sans recalcul de mise en page ; tirs bornés à 2 par seconde et par sentinelle ; plafonds respectés (au plus 4 Sentinelles, 40 effets V0.30).
- **Historique** : avant l'optimisation de la deuxième itération, la 0.30 coûtait jusqu'à 3,5 fois les anciens bonus. Le profilage avait montré des recalculs de mise en page forcés à chaque trait ; c'est corrigé.
- La colonne `cpu` de `audit/family30-runs.csv` est mesurée avec trois navigateurs en parallèle : elle ne sert pas d'indicateur de performance.

## 7. Points à décider

1. **Gardien** : la résistance seule fait chuter les compositions qui comptaient sur l'ancien bonus contre les boss (Marée : 41 % de vagues réussies contre 81 %, section 2 ter). Garder la résistance seule, ou y ajouter un petit bonus contre les boss ?
2. **Souffle + Braise** recule (91 % contre 99 %) avec les classes simplifiées : faut-il renforcer Contrôleur et Dévastateur ?
3. **Écho** vaut 17 %, au niveau des familles fortes mais sous l'ancien Écho (37 %, hors norme). Faut-il viser plus haut ?
4. **Marée** (42 %) et **Givre** (19 %, palier figé) sont les familles les plus fortes : à surveiller.
5. **Crépuscule** : les Sentinelles (15 %) sont plus modestes que la Moisson des âmes (26 %). Si vous voulez une escouade plus marquante, le levier est `sentinels.damage` (60 % par tir).
6. **Sentinelles, assets** : elles utilisent l'illustration Naissante en attendant les fichiers dédiés (liste dans `V030-FAMILLES.md`, section 11).
7. **Mode Aventure** : comparaison spécifique à prévoir avant d'y intégrer familles et classes.
