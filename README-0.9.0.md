# Elemental Tower — 0.9.0

Prototype jouable, 15 novembre 2026. Cette livraison reprend la 0.8 et intègre les nouveaux retours d’interface, d’économie et de direction artistique. Les versions précédentes restent séparées.

## Jouer

1. Décompresser le ZIP et fermer le serveur de l’ancienne version.
2. Double-cliquer sur **LANCER-LE-JEU.cmd** et garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4187/meta/index.html**, puis **Jouer**.

Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`. Ctrl+C arrête le serveur. Ne pas ouvrir directement le HTML. Le serveur est local au PC ; le livrable reste un prototype web portrait, pas une application Android/iOS distribuable.

## Nouveautés

- Réserve toujours visible, même vide, avec ses huit cases.
- Familles sous les noms sur le terrain, en réserve, dans la boutique et la collection.
- Mira, Orage et Volt redessinés en sprites peints : cinq illustrations distinctes par gardien, réellement utilisées à chaque rang. Voir **ASSETS-0.9.md**.
- Probabilités des quatre raretés affichées directement dans la boutique, y compris les taux à 0 %. Elles correspondent au tirage effectif, bonus de chance inclus.
- Préparation de **15 secondes** dans le mode Infini. Le bouton permet toujours de lancer immédiatement. Pause et choix d’augment suspendent le départ.
- Barre de vie du Nexus en bas, avec valeur sur 100.
- Résumés d’augments chiffrés, par exemple « Vitesse d’attaque des tourelles +30 % ». À plusieurs niveaux, le résumé indique le total obtenu après le choix. Les détails complets restent dépliables.
- Bilan enrichi : ennemis vaincus, dégâts réellement infligés, compétences, fusions, rang maximal, tourelles perdues, or obtenu/dépensé/restant, revenus de soutien, augments achetés, soins, boucliers, explosions et rebonds.

## Revenus et forge

**Mira** est la tourelle économique : **+7 or × rang à chaque fin de vague**, lorsqu’elle est sur le terrain. Elle appartient à la famille Écho et à la rareté Rare ; elle peut apparaître dès le niveau effectif 2 de boutique. Le bouton d’information sur les revenus explique son obtention ; ses cartes et sa fiche montrent son revenu. Un emplacement Revenu occupé ajoute aussi +3 or par vague. Les revenus sont indiqués sous la boutique.

Le bouton **Forge** permet d’acheter un augment entre les vagues, avec l’or de la partie. Trois choix sont proposés. L’or est débité seulement au choix d’un pouvoir. Annuler ne coûte rien et conserve les mêmes propositions ; cela ne permet pas de les relancer gratuitement. La forge est désactivée pendant les vagues, en pause, sans tourelle déployée ou si l’or manque.

Prix successifs : **120, 220, 360, 540, 760 or**, puis progression selon `120 + 80 × n + 20 × n²`, où `n` est le nombre d’augments déjà achetés. Le prix et les achats repartent de zéro à chaque run. L’augment acheté se combine immédiatement aux pouvoirs gratuits. Aucun argent réel n’est utilisé.

Ces prix et l’équilibrage des pouvoirs restent une proposition à tester en jouant.

## Sauvegardes

Les reprises **0.8 sont compatibles** : composition, PV, boucliers, cadenas, or, bonus d’emplacement et flux aléatoires sont conservés. La préparation repart à 15 secondes. Les nouvelles mesures de dégâts et d’or commencent à la reprise ; le bilan l’indique, sans inventer de statistiques historiques.

La reprise 0.9 conserve aussi les achats de forge, les choix proposés et les nouvelles mesures. Quitter pendant une vague reprend depuis la préparation précédente. Le carnet conserve les résultats des versions 0.7 et 0.8. Les reprises 0.7 restent incompatibles.

Les sauvegardes sont locales au navigateur et à l’adresse utilisée. Changer de port crée un espace distinct. Aucun compte ni classement serveur.

## Vérifier et modifier

`npm run build:catalog` synchronise les extensions et reconstruit le catalogue. `npm test` exécute les tests de règles et d’adaptateurs. Après installation des dépendances de développement et de Microsoft Edge, `npm run test:browser` exécute trois suites navigateur.

Nouveaux fichiers principaux : `scripts/economy-runtime.inc.js`, `scripts/sync-economy.mjs`, `meta/engine/economy-combat.css`. Les règles pures communes, prix et résumés chiffrés sont dans `meta/engine/defense-rules.js`. Ne pas modifier uniquement la copie injectée dans le HTML du moteur.

Les règles de défense, soutiens, forge et préparation de 15 secondes concernent le mode **Infini**. L’Expédition classique conserve ses règles de combat antérieures comme référence ; réserve visible, familles, probabilités et nouveaux visuels sont également disponibles en classique.

Les anciens README et audits décrivent les étapes précédentes. Ce README, **RETOURS-0.9.md** et **ASSETS-0.9.md** font référence pour cette livraison.
