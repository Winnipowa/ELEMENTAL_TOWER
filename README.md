# Elemental Tower V43 — direction artistique « Nuit et or »

Fenêtres unifiées fermées par un bouton en bas, textes raccourcis, sorts repeints : [détails](docs/V043-DIRECTION-ARTISTIQUE.md). Recette : `npm test`, puis `npm run test:v43` et `npm run test:v44` (accueil et combat recomposés).

## V42 — version mobile

Fluidité, tous formats d'écran, combat plus lisible et trois sorts achetables pendant la vague : [détails et mesures](docs/V042-MOBILE.md). Recette : `npm test`, puis `npm run test:v42`.

# Elemental Tower V40 — playtest

La V40 réunit le travail de Robin (V36.1) et de Warwi (V37 à V39). Elle raccourcit les vagues avancées, installe un mini-boss aux vagues 5, 15, 25… et un boss majeur aux vagues 10, 20, 30…, corrige les remparts indestructibles et prépare le serveur en ligne et les applications mobiles.

- [Changements et mesures](docs/V040-FINALISATION.md)
- [Préparer la publication](docs/V040-PUBLICATION.md)
- [Décisions à prendre](docs/V040-DECISIONS.md)

Recette : `npm test`, puis `npm run test:v40`. Version mobile : `npm run build:mobile`.

## Historique V36.1

Le siège passe de deux à cinq assaillants par tour. Les dégâts par coup progressent linéairement entre 50 % à la vague 1, 60 % à la vague 40, 70 % à la vague 50, 80 % à la vague 60, 90 % à la vague 70 et 100 % à partir de la vague 80. Ces réglages restent à tester en partie.

La case supérieure gauche retrouve un libellé et une pastille alignés avec les autres cases. Une grande étoile et un halo dorés identifient les gardiens de rang 5 sur le terrain, sans bonus supplémentaire.

Avec Node.js 24+, lancer `npm start` puis ouvrir [le jeu](http://127.0.0.1:4199/meta/index.html). Sous Windows, `LANCER-LE-JEU.cmd` démarre le même serveur.

La fusion P0 reprend les cases achetables et leur sauvegarde, Givre, Ronce, Sylve et l’accueil de Winni. Elle conserve le siège, la difficulté, les boss évolutifs, la boutique, la collection et l’animation du classement de Warwi. En Infini, le joueur démarre avec S3, S4 et S5 et 110 or de base. L’âme Étincelle conserve son bonus de 20 or.

Installer les dépendances avec `npm ci`. Lancer `npm test` pour les règles et `npm run test:v36` pour la recette Chromium ciblée, avec Microsoft Edge installé ou `PLAYWRIGHT_EXECUTABLE` défini.

Rapports sources de [Warwi](docs/V035-NETTOYAGE.md) et de [Winni](README-V35.1.md). La documentation V29/V30 est conservée ci-dessous pour l’historique.

---

# Elemental Tower 0.29 — Pression infinie et élites de siège

[Jouer](https://elemental-tower-playtest.winnipowa.chatgpt.site) · [Courbe interactive](https://elemental-tower-playtest.winnipowa.chatgpt.site/meta/difficulty29.html) · [Tableau des gardiens](https://elemental-tower-playtest.winnipowa.chatgpt.site/meta/balance.html)

> Branche `feature/v030-family-identities` : prototype 0.30 des identités de familles, en mode Chaos uniquement. Voir [README-0.30.0.md](README-0.30.0.md), [conception](docs/V030-FAMILLES.md) et [mesures](docs/V030-MESURES.md).

## Courbe mathématique

Pour une vague `w`, les PV ordinaires valent :

`(base + progression × w) × 1.05^max(0,w−12) × 1.022^max(0,w−40)` (0.30 ; 1.015 en 0.29).

Les vagues 1–40 restent identiques. Au-delà de 40, le facteur exponentiel effectif est 1,0731 par vague (0.29 : 1,06575), en plus de la composante linéaire. À 100, les PV sont multipliés par environ 1,5 par rapport à la 0.29 : la vague 100 devient un vrai palier. La progression reste continue.

À partir de 100 : deux élites remplacent des monstres ordinaires, puis une de plus tous les dix niveaux, huit maximum. Le plafond reste de 81 ennemis avec le boss. Les boss restent présents toutes les cinq vagues, avec 5 à 25 PV de dégâts au Nexus.

| Unité | PV à 100 | Croissance PV après 100 | Vitesse | Attaque à 100 | Croissance attaque | Intervalle |
|---|---|---|---|---|---|---|
| Colosse astral | 1,8 × les PV du boss 100 | ×1,14 par vague | 16 | 1 300 | ×1,11 par vague | 2,2 s |
| Briseur de remparts | 1,1 × les PV du boss 100 | ×1,15 par vague | 19 | 1 800 | ×1,12 par vague | 1,9 s |

Le Briseur fait passer 45 % de sa frappe directement dans les PV, même avec un bouclier. Les deux unités partagent le ciblage de siège : première tourelle rencontrée, puis la suivante après destruction. Elles ont la priorité aux deux places de contact pour ne pas rester bloquées derrière des sapeurs faibles. Vigie les considère bien comme des attaquants.

## Rage et résistances

Après 20 secondes depuis la première frappe, les dégâts des élites sont encore multipliés par `1.025^(secondesDeSiège−20)`. Ce compteur n’est pas réinitialisé lors d’un changement de cible. Les pauses et choix d’augments suspendent le temps du jeu. Une défense qui ne tue plus ses attaquants ne peut donc pas maintenir un équilibre permanent par ses seuls soins et boucliers.

Les soins et boucliers des gardiens sont conservés. Les élites peuvent être contrôlées, mais le gel dure au maximum 0,4 s, la résistance au gel dure 4 s supplémentaires, le recul vaut 15 % de sa valeur normale avec un délai de 5 s, et le ralentissement est plafonné à 35 %. Elles continuent à avancer sous des contrôles répétés.

Supernova : une explosion inflige au maximum 3 % des PV max **de la cible** si celle-ci est une élite ou un boss. Le plafond ne dépend plus uniquement du type du monstre qui explose, ce qui empêchait un groupe d’élites de conserver sa résistance.

Les PV sont protégés contre les débordements numériques à 10^15 et les frappes à 10^12. Ce sont des garde-fous techniques ; la rage dépasse les PV + bouclier possibles d’une tourelle 5★ bien avant ces plafonds. Aucune vague de défaite obligatoire n’est fixée : les défenses capables de tuer peuvent continuer, celles qui stagnent cèdent.

## Essais contrôlés

`audit/calibration29.json` contient deux compositions de huit tours 5★, avec 36 augments fixes et un seed fixe. À 80, les deux franchissent la vague. La composition équilibrée franchit 100 mais est défaite à 125 et 150. Le mur de remparts perd toutes ses tourelles à 125 et 150 ; selon les soins reçus auparavant, le Nexus peut encore survivre à cette vague, ce qui laisse une reconstruction à préparer. Aucun achat ni déplacement n’a été simulé pendant ces essais.

Ces mesures servent au réglage, pas à annoncer un taux de réussite de joueurs ni une limite universelle de vague. Les essais sont limités à 120 secondes simulées par cas. La composition de remparts est encore en combat à 100 à cette limite ; la rage est vérifiée séparément sur un rempart continuellement restauré et protégé.

## Développement

Node 24+, `npm start`, puis http://127.0.0.1:4187/meta/index.html. Le nouveau workspace est la racine du dépôt.

Formules et composition des vagues : `meta/engine/chaos-rules.js`. Siège : `scripts/defense-runtime.inc.js`. Briseur, présentation et avertissement de vague : `scripts/pressure29-runtime.inc.js`. Résistances : `meta/engine/element-rules.js`. Après modification : `npm run build:catalog`.

Tests : `npm test`, `npm run test:browser`, et diagnostic facultatif `node tests/calibrate29-browser.mjs`. Playwright + Edge sont utilisés ; PLAYWRIGHT_PATH pointe sur `node_modules/playwright/index.mjs`. Les tests sont des simulations desktop et ne remplacent pas une validation sur téléphone physique.

120 tests unitaires/API et 180 contrôles navigateur (22 suites) validés. Les contrôles navigateur couvrent les apparitions à 100, l’accès au front, la traversée des boucliers, les contrôles, les explosions, la rage et la courbe interactive, ainsi que les règles 0.28. Rapports dans `audit/`.

Les profils des 37 gardiens et leurs compétences 0.28 sont conservés. La boutique, les achats/fusions en réserve, les morts définitives et le terrain immuable pendant les vagues ne changent pas. Le classement public utilise D1 ; les sauvegardes et cosmétiques restent locaux au navigateur. Les reprises existantes sont conservées, et utilisent la nouvelle difficulté à la prochaine vague après rechargement.
