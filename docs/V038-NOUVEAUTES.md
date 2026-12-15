# V38 — Augments selon la vague, Sylve palier 4, combinaisons élémentaires, décor animé, menu pause

Branche : `feature/v38` (depuis `feature/v37-elements`). Rien n'est fusionné dans `main`.

| Fiche | Contenu | Où |
|---|---|---|
| ET-051 | Les Augments Or et Prismatiques sont plus fréquents au fil des vagues | `chaos-rules.js` (`AUGMENT_CURVE`, `augmentWeights`), appels `CHAOS.offers(…, game.wave)` |
| ET-050 | Sylve palier 4 « Floraison » | `rules38.js` (`FLORAISON`), `v38-runtime.inc.js`, texte dans `family-mechanics.js` |
| ET-057 | Cadre de combinaisons élémentaires + 2 combinaisons | `rules38.js` (`COMBOS`, `STATUS`), `v38-runtime.inc.js` |
| ET-058 | Décor animé discret (Nexus, lanternes, cristaux, lucioles) | `rules38.js` (`ENV`), `v38-runtime.inc.js`, `v38.css` |
| ET-038 | Menu pause compact avec icônes et confirmations | `v38-runtime.inc.js`, `v38.css` |

## ET-051 — Rareté des Augments selon la vague

Les poids restent à 55 / 35 / 10 (Argent / Or / Prismatique) jusqu'à la vague 10. Ils glissent ensuite de façon linéaire jusqu'à 25 / 45 / 30 à la vague 90, puis ne bougent plus.

| Vague | Argent | Or | Prismatique |
|---|---|---|---|
| ≤ 10 | 55 | 35 | 10 |
| 30 | 47,5 | 37,5 | 15 |
| 50 | 40 | 40 | 20 |
| 70 | 32,5 | 42,5 | 25 |
| ≥ 90 | 25 | 45 | 30 |

- Le tirage reste déterministe pour une graine donnée.
- Les plafonds d'Augments et le repli vers un palier disponible ne changent pas.
- Le réglage se fait dans `AUGMENT_CURVE` (`from`, `to`, `end`).
- Pas encore fait : afficher les taux dans la fenêtre d'Augments.

## ET-050 — Sylve palier 4 « Floraison »

Avant V38, le palier 4 de Sylve ne faisait que doubler le palier 2 (+20 % → +40 % soins et poison). En V38, le +40 % reste, et Floraison s'y ajoute :

- chaque impact d'attaque d'un gardien poison pose **une charge de plus** ;
- le poison se propage à **un ennemi de plus**.

Le plafond de 6 charges est inchangé. Le réglage se fait dans `FLORAISON` (`enabled`, `minCount`, `extraStacks`, `extraSpread`). Le texte du palier et la fiche de famille sont mis à jour.

## ET-057 — Combinaisons élémentaires

Il y a un registre déclaratif `COMBOS`. Une entrée décrit :

- la famille qui frappe ;
- l'état de la cible : `slowed`, `frozen`, `chilled`, `poisoned` ou `wet` ;
- les familles qui doivent être présentes sur le plateau ;
- le bonus : une fraction de l'impact, éventuellement par charge de poison, avec un plafond ;
- le facteur boss/élite ;
- le délai par cible.

Ajouter une combinaison revient à ajouter une entrée, sans code moteur.

- **Garde anti-récursion.** Le bonus passe directement par `dealDamage`. Il ne relance ni chaîne, ni poison, ni autre combinaison. Un impact déclenché pendant un bonus est ignoré, et la recette vérifie `maxComboDepth = 1`.
- **Conduction glacée** (Foudre + Givre) : un éclair qui touche un ennemi ralenti ou gelé inflige +12 % (6 % sur boss et élites). Délai : 1,2 s par ennemi.
- **Sève ardente** (Braise + Sylve) : une flamme qui touche un ennemi empoisonné inflige +3 % par charge, 18 % au plus (moitié sur boss et élites). Délai : 1 s par ennemi.

## ET-058 — Décor animé discret

Le décor est fait en CSS seulement (opacité et transform), avec 12 à 18 éléments par carte, placé au-dessus de l'illustration et sous le plateau.

- **Nexus** : halo qui respire.
- **Lanternes** (forêt, jardin) et **cristaux** (crépuscule) : lueur qui vacille.
- **Lucioles** : quelques points qui flottent.

Les positions ont été mesurées sur les illustrations, en pixels de l'image native 941×1672. Elles sont converties avec le même cadrage que la carte (`imageTop`).

Comportement selon les réglages :

- **Pause** : tout est figé.
- **Effets réduits** (mode économie) : sans lucioles.
- **Effets coupés** ou **mouvement réduit** : rien d'animé.

![Forêt](v038/decor-foret.png) ![Crépuscule](v038/decor-crepuscule.png) ![Jardin](v038/decor-jardin.png)

## ET-038 — Menu pause compact

L'ancien menu empilait cinq boutons pleine largeur. Le nouveau garde la grande touche « Retour au jeu », puis une ligne de cinq icônes avec un libellé court : Son / Muet, Aide, Collection, Rejouer, Accueil.

- **Confirmation dans la carte** avant Rejouer et Accueil. Le focus va sur « Annuler ».
- **Aide** : le texte s'affiche dans la carte.
- **Boutons d'origine** : ils restent dans le DOM, masqués, et gardent leur logique. Les tuiles ne font que les déclencher.

| Avant | Après | Confirmation |
|---|---|---|
| ![](v038/pause-avant.png) | ![](v038/pause-apres.png) | ![](v038/pause-confirmation.png) |

## Mesures

Conditions :

- moteur réel, mode Infini, pas fixe de 0,05 s ;
- 3 graines par cas ;
- plateaux de rang 3, sans Augment ;
- « avant » = Floraison et combinaisons désactivées par configuration.

| Plateau | Vague | Nexus avant | Nexus V38 | Floraison / vague | Combos / vague |
|---|---|---|---|---|---|
| Sylve ×4 + Foudre + Givre | 20 | −3,7 | −3,7 | 92 | 38 |
| | 30 | −42,3 | −42,3 | 99 | 43 |
| | 40 | −83,0 | −81,3 | 108 | 86 |
| Braise ×3 + Sylve ×2 + Foudre + Givre | 20 | −28,3 | −11,0 | 0 | 67 |
| | 30 | −48,0 | −47,7 | 0 | 83 |
| | 40 | −83,3 | −82,7 | 0 | 87 |

**Lecture.**

- Les combinaisons aident nettement le plateau Braise en vague 20, puis faiblement.
- Floraison change surtout le rythme des charges : le plateau Sylve atteignait déjà les 6 charges.
- Sur ces plateaux, les pertes du Nexus viennent surtout des boss et des sièges.
- Aucun déséquilibre constaté. Un renfort de Floraison reste possible après playtest, via `extraStacks` ou `extraSpread`.

## Tests

- `npm test` : 210 / 210. Nouveau fichier `tests/v38.test.mjs` : courbe monotone et plafonnée, fréquences par vague, Floraison, registre de combinaisons, positions du décor.
- `npm run test:v38` (`tests/v38-browser.mjs`) :
  - Floraison au palier 4, pas au palier 2 ;
  - Conduction et Sève ardente déclenchées, témoins à 0, profondeur 1 ;
  - décor : niveaux réduit et coupé, figé en pause ;
  - menu : 5 tuiles, son, aide, confirmation, annulation, relance.
- Non-régression : `test:v36`, `test:v37` et `siege35-browser` passent.

À valider en playtest : la lisibilité des icônes, l'intensité des lueurs, et le ressenti de Floraison et des combinaisons.
