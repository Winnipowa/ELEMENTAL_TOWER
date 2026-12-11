# Elemental Tower — V34.8

Base : archive `Elemental_Tower_V34.7.zip` conservée intacte. Copie indépendante, port local 4196, base de scores `scores-v348.sqlite`. Aucune publication ni modification GitHub / Google Sheet.

## Modifications

- Emblème des familles : un point virtuel compte même en l'absence de gardien de la famille. Deux points à répartir (+2 ou +1/+1), une seule acquisition par partie. La grille affiche les compteurs avant/après et la sélection, propose la réinitialisation et exige exactement deux points avant confirmation. Le palier actif est recalculé par le moteur et l'interface affiche les familles à 1/4. Un bonus qui cible un gardien de la famille ne crée pas de gardien réel et nécessite toujours une cible valide. Les fusions de familles exigent toujours des gardiens réels. Les anciennes sauvegardes d'emblème à un point sont lisibles sans attribuer un bonus supplémentaire ; la nouvelle sélection est stockée dans `emblem30` sous forme de tableau. Les sélections invalides sont refusées.
- Difficulté : protection au portail de 0 à 94 % entre les vagues 19 et 45 (anciennement 19 à 79). Protection maximale conservée jusqu'à 8 % du parcours à partir de la vague 40, puis réduction dégressive jusqu'à zéro à mi-parcours. Le recul ne recharge pas le bouclier. PV supplémentaires des ennemis non boss / non élites : +0 % à la vague 40, +8 % à 50, +20 % à 65, plafonnés ensuite ; multiplicateur appliqué sur les PV V34.7. Pas de changement direct des PV des boss/élites, du nombre d'ennemis prévu, des dégâts des gardiens ni des gains d'or.
- Gains d'or : fond transparent et aucune bordure, texte doré avec ombre discrète, animation de 0,9 s préservée, marge inférieure augmentée pour éviter le chevauchement avec les boutons de panneaux. Montants inchangés.

## Tests

- `npm test` : 188/188, dont 5 nouveaux tests unitaires (points virtuels, activation et remplacement des paliers, compatibilité, protection). Node v22.16 dans l'environnement de recette ; le lanceur demande Node >=24.
- `python tests/v348-browser.py` : 10/10 contrôles Chromium à 320×568, 390×844, 430×932, avec clics réels et moteur intégré. Acquisition d'emblème, répartition, confirmation, compteur HUD, snapshot, retrait des gardiens, notifications d'or transparentes, 170 or crédités. Pas d'exception JavaScript.
- `python tests/v348-combat-regression.py` : régression fusion en chaîne, modales, gains d'or aux 4 bords, classes. Voir `regression-final.log`.
- `python tests/v348-balance.py --baseline <archive V34.7> --out docs/v0348/balance.json` : 16 simulations de vagues isolées, deux compositions 5★, mêmes graines et augments. Les boss invoquent selon la simulation ; le nombre observé peut donc varier même à graine identique. Toutes les vagues testées sont franchies dans les deux versions.

### Mesures (temps de simulation, non durée réelle d'un playtest)

| Composition | Vague | Durée V34.7 → V34.8 (s) | Ennemis arrivés à mi-parcours V34.7 → V34.8 | Pic simultané V34.7 → V34.8 |
|---|---:|---:|---:|---:|
| 8 légendaires | 40 | 16,05 → 20,75 | 0 → 0 | 7 → 7 |
| 8 légendaires | 50 | 12,65 → 14,80 | 0 → 0 | 7 → 7 |
| 8 légendaires | 65 | 28,00 → 30,35 | 1 → 1 | 38 → 45 |
| 8 légendaires | 99 | 32,05 → 38,40 | 0 → 8 | 52 → 55 |
| Mixte | 40 | 25,05 → 26,05 | 0 → 0 | 7 → 7 |
| Mixte | 50 | 21,95 → 21,95 | 0 → 0 | 7 → 7 |
| Mixte | 65 | 36,50 → 35,45 | 1 → 7 | 43 → 48 |
| Mixte | 99 | 39,85 → 44,85 | 37 → 39 | 53 → 57 |

Le Nexus reste à 100 PV dans tous les scénarios V34.8 sauf le mixte vague 99 (98 PV). Les résultats montrent un renforcement mesurable mais non uniforme ; les compositions fortes restent capables d'éliminer rapidement les ennemis. Aucun objectif de difficulté définitif n'est fixé.

## Limites

Tests navigateur hors réseau avec JS/CSS locaux intégrés, assets externes non chargés ; rendu avec tous les assets, restauration en conditions réelles, partie complète et smartphone physique non validés. Les mesures sont des simulations isolées, pas un profil de FPS mobile. Surveiller les pics d'ennemis simultanés et la difficulté avec les compositions du joueur. Nouvelle version sur un port distinct : sauvegardes locales non migrées automatiquement ; classements à isoler en déploiement.
