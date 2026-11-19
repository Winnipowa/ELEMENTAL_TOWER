# Elemental Tower — 0.10.0 · Galaxie

Prototype jouable du 17 novembre 2026, basé sur la 0.9. Les versions précédentes restent conservées séparément.

## Lancer

1. Décompresser le ZIP et fermer le serveur de l’ancienne version.
2. Double-cliquer sur **LANCER-LE-JEU.cmd**, garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4187/meta/index.html**, puis **Jouer**.

Node.js 24+ requis. Aucune installation npm nécessaire pour jouer. En terminal : `npm start`. Ctrl+C arrête le serveur. Ne pas ouvrir directement le HTML. Le serveur reste local au PC : le livrable est un prototype web portrait, pas une application native Android/iOS.

## Direction artistique

Les **14 gardiens ont cinq illustrations chacun**, soit **70 sprites** en 512 × 512. En 1★, ce sont de petites sphères avec un signe élémentaire discret ; en 2★ elles restent rondes ; en 3★ elles deviennent plus fines ; les 4★ et 5★ prennent une forme épique. **Luma conserve sa forme de petite étoile**, et devient l’égérie de l’accueil et de l’avatar.

Les illustrations sont communes à la boutique, la réserve, le terrain et la collection. Les dernières formes conservent la complexité de la direction précédente, tandis que les gardiens achetés en 1★ sont beaucoup plus simples. La planche de contrôle complète est dans **audit/galaxy-evolutions-70.png**.

Les effets utilisent des projectiles lumineux fins, des impacts courts et des pulsations de compétence limitées. Les rafales d’images et grands effets superposés sont remplacés. Le terrain affiche au plus 32 éléments d’effets après chaque mise à jour ; le mode animations réduites retire cette couche sans modifier les dégâts.

## Trois sanctuaires visuels

- **Jardin stellaire** : jardin bleu, fleurs étoilées et arches anciennes.
- **Lagune cosmique** : eaux turquoise, cascades et cristaux d’azur.
- **Ruines de comète** : ruines célestes, ciel cobalt et accents dorés.

Les décors se choisissent dans **Sanctuaire** ou dans les options de partie. Le choix est conservé. Les trois scènes sont illustrées, avec palettes et lumières propres. Le terrain central conserve exactement son chemin, ses emplacements et ses règles : il ne s’agit pas de trois niveaux de difficulté différents. L’interface prend une dominante bleu galaxie, avec du violet en complément.

## Acheter des gardiens 2★ et 3★

La boutique possède désormais un **palier de rang achetable avec l’or**, distinct des raretés Commun/Rare/Épique/Légendaire et du niveau de sanctuaire existant. Le bouton sous les taux de rareté affiche le prix du prochain palier ; les chances des rangs sont affichées à côté.

| Palier | Coût pour l’atteindre | 1★ | 2★ | 3★ |
|---|---:|---:|---:|---:|
| 1 · départ | — | 100 % | 0 % | 0 % |
| 2 | 180 or | 85 % | 15 % | 0 % |
| 3 | 420 or supplémentaires | 65 % | 35 % | 0 % |
| 4 | 850 or supplémentaires | 55 % | 35 % | 10 % |
| 5 | 1 450 or supplémentaires | 35 % | 45 % | 20 % |

Les nouveaux taux s’appliquent au **prochain tirage**. Acheter un palier ne transforme pas gratuitement les offres déjà affichées. Le cadenas conserve à la fois le gardien et son rang. Les achats de palier sont disponibles entre les vagues, hors pause et hors choix d’augment ; ils repartent de zéro à chaque run.

Une offre 2★ coûte deux fois le prix 1★ ; une 3★ coûte quatre fois ce prix. Exemple : Luma coûte 32 / 64 / 128 or. Le gardien acheté possède réellement le rang indiqué et peut fusionner avec une copie du **même rang**. Deux 3★ peuvent ainsi produire une 4★. La revente reste calculée sur l’or réellement investi. Une réserve pleine ne fusionne pas accidentellement une 1★ avec une 3★.

Le flux aléatoire des rangs est indépendant des types de gardiens, des vagues et des augments. Les paliers améliorent les rangs possibles ; ils ne garantissent pas un gardien ou une rareté particuliers.

## Retours et sauvegardes

Les boutons de retour sont explicites dans les menus, fiches, fenêtres de synergies et probabilités. En combat, **Retour** ouvre la pause et **Retour à l’accueil** sauvegarde puis quitte. Le départ des vagues reste à 15 secondes en Infini, suspendu pendant les décisions. La forge d’augments payante, les revenus de Mira et les statistiques de fin sont conservés.

Les reprises **0.9 et 0.8 restent compatibles**. Les nouveaux paliers commencent à 1 ; aucune dépense n’est prélevée à la migration. Une reprise 0.10 conserve le palier payé, les rangs du stock et leur flux aléatoire. Les reprises se font au point de préparation ; une vague en cours reprend depuis la préparation précédente.

Les sauvegardes restent locales au navigateur et à l’adresse. Changer de port crée un espace distinct. Aucun compte, paiement réel ni classement serveur.

## Développer

`npm run build:catalog` synchronise les extensions et reconstruit le catalogue. `npm test` vérifie les règles et adaptateurs. Après installation des dépendances de développement et de Microsoft Edge, `npm run test:browser` exécute quatre suites navigateur.

Nouvelles règles : `meta/engine/galaxy-rules.js`. Intégration : `scripts/galaxy-runtime.inc.js`. Effets : `scripts/clean-fx.inc.js`. Styles : `meta/galaxy-ui.css` et `meta/engine/galaxy-combat.css`. Modifier ces sources puis reconstruire, plutôt que modifier uniquement le HTML injecté.

Les atlas originaux sont dans `art-sources-0.10/`, les sprites WebP dans `meta/art/galaxy/`. `scripts/export-galaxy-art.mjs` réexporte les atlas locaux ; il demande les dépendances de développement et Edge. Les prompts complets sont dans **ART-PROMPTS-0.10.json**, et la correction de transparence de Fougri dans **ART-CLEANUP-0.10.json**. Outil utilisé : **image_gen intégré**, pas de CLI/API de secours.

Les règles de rangs achetables concernent le mode Infini. Le classique conserve ses règles précédentes comme référence ; nouvelles illustrations, interface, effets et sanctuaires y sont également disponibles. Les chiffres de progression restent un premier équilibrage à tester en parties humaines. Les anciens README et audits décrivent les étapes précédentes ; **RETOURS-0.10.md** et ce README font référence pour cette livraison.
