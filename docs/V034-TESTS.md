# Elemental Tower — V34 : rapport de livraison et de tests

**29 novembre 2026 • Version 0.34.0 • Copie indépendante de la V33**

## Résultat

- 9 changements demandés intégrés, sans modification du ZIP d'origine, du dépôt GitHub ou du Google Sheet.
- Reconstruction du catalogue réussie ; 152/152 tests Node réussis (5 nouveaux tests, 6 assertions V33 mises à jour pour les nouvelles règles). Node 22.16.0 utilisé pour les tests ; Node 24+ recommandé par le projet.
- 36 simulations de vagues isolées en Chromium (18 par version), mêmes compositions, graines et augments. Contrôles DOM ciblés V34 réussis, aucune exception JavaScript remontée dans la fixture. Aucun test complet sur téléphone physique.
- Test de rendu à vitesse ×3 : 40 callbacks de frame, 40 rendus d'ennemis, 2.15 s simulées. Ce n'est pas un benchmark FPS réel sur mobile.

## Changements et validation

| ID Sheet / demande | Intervention | Vérification |
|---|---|---|
| ET-007 / ET-034 : boss et mini-boss | Croissance PV inchangée jusqu'à 40, facteur 1,018 jusqu'à 65 puis facteur tardif linéaire. Un seul mini-boss à partir de 101, aucun sur vague de boss, alternance des types par décennie. PV respectivement 58 % et 38 % du boss de référence, dégâts de siège plafonnés à 950 avant modificateurs. Invocateur : invocations toutes les 9 s, 10 simultanées maximum, 7 par cast. | Tests règles + vagues 60–200. |
| Durée | Nombre d'ennemis ordinaires/élites inchangé jusqu'à 40 ; diminution progressive jusqu'à 58 dès 60 (boss supplémentaire si applicable). Pas de suppression des ennemis déjà présents. | Comparaison 36 simulations. |
| ET-032 : performances | Conservation du diagnostic V33 ; un rendu des ennemis maximum par frame au lieu de chaque sous-pas en jeu, même accéléré. Pas de retrait des effets graphiques. | Test RAF ×3 ; charge maximale d'ennemis mesurée. |
| Bastion | Le miroir de la barre de bouclier suit également la position horizontale de la barre de vie source. Aucun changement aux règles de PV/bouclier. | Deux états de PV : source/miroir 54,1667 % puis 25 %. |
| ET-006 : augments | Données numériques de Choc thermique, Foudre noire et Constellation miroir issues du registre d'effets ; estimation des dégâts bruts du Choc thermique selon les gardiens de Braise présents. | Registre + fiche/valeur DOM ; exemple 200–260 % des dégâts moyens de Braise (avant résistances et autres multiplicateurs). |
| ET-039 : familles | Deux paliers chiffrés sur les neuf cartes d'emblème et les fiches de familles ; palier atteint signalé ; détail conservé. Braise a des paliers 2/3 et 3/3, conformément à la règle actuelle, les autres 2/4 et 4/4. | 9 cartes, 2 lignes par carte ; fiche Braise vérifiée. |
| ET-013 : boutique | Surbrillance de possession uniquement pour les unités présentes en réserve, quel que soit leur rang. | Unité sur plateau seule : non ; unité en réserve : oui. |
| ET-036 : route | Recentrage manuel des deux routes problématiques (Clairière, Vallée du crépuscule), interpolation de 169 points par carte ; mêmes extrémités et emplacements. Jardin stellaire inchangé. | Validation des trois routes, continuité, extrémité Nexus ; superposition avant/après dans docs/v034/chemins-avant-apres.png. |
| ET-037 : recul | Animation de recul le long du tracé sur 0,22 s simulée ; recul logique immédiat conservé (aucun changement de dégâts ou d'immunité). | Test de mouvement logique, début/milieu/fin visuels, immunité boss. |

## Mesures comparatives

Fixture Chromium, viewport 390×844, sans réseau ni chargement des images : scripts et styles réels intégrés dans la page. Simulation déterministe par pas de 0,05 s. Chaque vague démarre avec Nexus 100 PV, huit gardiens 5★, huit augments identiques, aucun achat pendant le test. Les durées sont des secondes simulées, non des minutes chronométrées sur smartphone. « Vague terminée » peut inclure des ennemis échappés au Nexus ; cela ne prouve pas que le boss a été tué. Les gardiens et le Nexus sont réinitialisés entre les vagues : ce n'est pas une partie complète. Une graine par vague et composition, pas d'intervalle statistique.

Compositions : legendary = noctis, elya, sylvar, tempest, lyra, cendre, corail, nocturne ; typical = volt, pyra, flocon, aqua, luma, mousse, ombre, raika. Augments = power, overdrive, mana, prism, relay, reach, frost, shatter.

| Composition | Vague | Durée V33 → V34 (s) | Ennemis simultanés max | PV Nexus | Gardiens vivants |
|---|---:|---:|---:|---:|---:|
| legendary | 60 | 35.05 → 12.95 | 7 → 7 | 100 → 100 | 8 → 8 |
| legendary | 80 | 94.05 → 24.15 | 11 → 8 | 44 → 100 | 8 → 8 |
| legendary | 81 | 78.40 → 11.05 | 79 → 17 | 100 → 100 | 7 → 8 |
| legendary | 99 | 228.45 → 15.50 | 80 → 28 | 100 → 100 | 3 → 8 |
| legendary | 100 | 91.65 → 26.20 | 19 → 8 | 32 → 100 | 8 → 8 |
| legendary | 101 | 115.85 → 24.15 | 80 → 28 | 29 → 100 | 0 → 7 |
| legendary | 111 | 109.60 → 23.15 | 80 → 30 | 29 → 100 | 0 → 7 |
| legendary | 150 | 90.45 → 48.55 | 19 → 8 | 25 → 100 | 8 → 8 |
| legendary | 200 | 90.45 → 79.40 | 19 → 11 | 17 → 74 | 8 → 8 |
| typical | 60 | 59.30 → 16.10 | 10 → 7 | 100 → 100 | 8 → 8 |
| typical | 80 | 94.05 → 26.95 | 19 → 8 | 38 → 100 | 8 → 8 |
| typical | 81 | 115.00 → 17.65 | 80 → 31 | 59 → 100 | 0 → 6 |
| typical | 99 | 85.10 → 31.50 | 80 → 47 | 34 → 100 | 0 → 5 |
| typical | 100 | 92.85 → 46.95 | 19 → 10 | 24 → 100 | 8 → 8 |
| typical | 101 | 96.30 → 50.40 | 80 → 47 | 34 → 100 | 0 → 5 |
| typical | 111 | 95.60 → 66.10 | 80 → 47 | 36 → 100 | 0 → 3 |
| typical | 150 | 91.65 → 85.15 | 19 → 11 | 19 → 39 | 8 → 8 |
| typical | 200 | 91.65 → 85.15 | 19 → 11 | 3 → 49 | 8 → 8 |

La vague 99 légendaire passe de 228,45 à 15,50 s, mais il faut vérifier qu'elle n'est pas devenue trop facile avec des augmentations fortes. En composition mixte, la vague 200 reste exigeante (49 PV Nexus). Pas de conclusion sur l'équilibrage général à partir de deux compositions seulement.

## Reproduction et lancement

1. Extraire le ZIP V34 dans un dossier distinct. Installer Node.js 24+.
2. Sous Windows double-cliquer LANCER-LE-JEU.cmd ; sinon `npm start` et ouvrir http://127.0.0.1:4188/meta/index.html. Le port distinct évite de partager les sauvegardes du navigateur avec le serveur V33 local sur 4187. Le stockage de score local est dans ce dossier.
3. `npm run build:catalog` reconstruit les fichiers intégrés ; `npm test` lance les 152 tests.
4. Avec Python, Playwright et Chromium : `python tests/v34-inline-browser.py --baseline chemin/vers/V33.zip` (variable CHROMIUM_EXECUTABLE pour chemin personnalisé). Le résultat est écrit dans audit/v34-browser.json. Les journaux de compilation et tests sont dans audit/.

## Limites / reste à valider

- Les contrôles historiques de navigation via serveur HTTP local n'ont pas été exécutés : accès navigateur localhost et file:// bloqués dans cet environnement. Les tests en mémoire Chromium sont un complément, pas un remplacement de la recette complète avec les assets. Aucun FPS réel, aucune mesure de température/mémoire de smartphone, aucune validation sur iOS/Android.
- Équilibrage proposé : les nouveaux coefficients, plafond et densité sont des choix de conception à confirmer en playtest réel, en particulier vagues 40–100 et 150–200, variété des compositions et difficulté entre deux boss. La réduction des ennemis est une décision d'équilibrage, distincte de l'optimisation du rendu.
- Le tracé a été recalé sur les images, pas mesuré via segmentation automatique ni validé sur tous les appareils. Le recul est visuel ; la position de simulation reste immédiatement correcte.
- L'affichage dynamique couvre les trois augments de fusion implémentés. Les augments standards conservent leurs descriptions existantes ; les valeurs finales dépendent toujours du contexte. Pas d'implémentation des fusions encore prévues ni d'audit exhaustif de tous les effets de famille.
- Le numéro de protocole Chaos 0.21.0 a été conservé pour compatibilité avec le moteur existant, distinct du numéro de prototype 0.34.0. Ne pas mélanger les scores V33/V34 sur un même classement public avant d'avoir séparé les rulesets. Aucun déploiement public ni modification du Sheet.
- ET-001/002 attaques simultanées et ET-011 tourelle immortelle ne font pas partie des neuf demandes : non traités. Les classes, la refonte globale mobile et la monétisation restent hors périmètre.

## Traçabilité

Archive source : ELEMENTAL-TOWER-feature-v033-playtest-regularisation(1).zip
SHA-256 : `241654b608604e4942d5953bea763c57ec7f1142ecd5816306e19a662a917c9a`.

Fichiers modifiés (hors rapport de livraison) :
- `LANCER-LE-JEU.cmd`
- `README.md`
- `meta/data/boards.json`
- `meta/data/catalog.integrated.json`
- `meta/difficulty29.html`
- `meta/difficulty29.js`
- `meta/engine/board-registry.js`
- `meta/engine/chaos-rules.js`
- `meta/engine/element-rules.js`
- `meta/engine/elemental-tower.html`
- `meta/engine/family-mechanics.js`
- `meta/engine/fusion-augments.js`
- `meta/version.js`
- `package-lock.json`
- `package.json`
- `scripts/family30-runtime.inc.js`
- `scripts/pressure29-runtime.inc.js`
- `scripts/serve.mjs`
- `scripts/ux32-runtime.inc.js`
- `tests/family30.test.mjs`
- `tests/pressure29.test.mjs`

Fichiers ajoutés (hors rapport de livraison) :
- `audit/v34-browser.json`
- `audit/v34-browser.log`
- `audit/v34-build.log`
- `audit/v34-render-batch.json`
- `audit/v34-unit-tests.log`
- `docs/v034/chemins-avant-apres.png`
- `meta/engine/v34.css`
- `scripts/sync-v34.mjs`
- `scripts/v34-runtime.inc.js`
- `tests/v34-inline-browser.py`
- `tests/v34.test.mjs`

Fichiers source supprimés : aucun.
