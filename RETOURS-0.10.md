# Audit — Galaxie 0.10.0

## Choix retenus

L’utilisateur a demandé de retravailler les 14 gardiens, de débloquer les rangs supérieurs avec des niveaux de boutique achetés en or, et de garder le même terrain pour les variantes de sanctuaire. Ces trois choix sont appliqués.

## Art et lisibilité

Les 70 sprites sont de nouvelles illustrations, exportées en WebP haute qualité avec alpha et dimensions 512 × 512. Les formes 1★ sont simples et rondes, sauf Luma qui garde sa silhouette d’étoile ; les silhouettes s’allongent au milieu de la progression. Les dernières formes sont richement travaillées.

Chaque gardien possède une planche source de cinq rangs. L’export repère les séparations entre les personnages, conserve leur proportion et ajoute des marges transparentes pour éviter les fragments d’une cellule voisine. Fougri a fait l’objet d’une passe image_gen dédiée pour retirer le fond blanc/gris. Les sources PNG sont conservées. La planche de contrôle des 70 fichiers a été inspectée sur un fond bleu.

Les trois nouveaux décors sont des scènes cosmétiques utilisées à l’accueil, dans les aperçus et autour du terrain. Le terrain central conserve son image de géométrie, son chemin et ses coordonnées, avec une lumière/palette distincte selon le sanctuaire. Les couleurs des gardiens ne sont pas recolorées par le filtre du terrain.

## Économie et progression

Les paliers de rang ont les coûts supplémentaires 180 / 420 / 850 / 1 450 or. Les 2★ apparaissent à partir du palier 2, les 3★ à partir du palier 4. Au palier maximal, les chances de rang sont 35 / 45 / 20 %. Les chances des raretés restent distinctes et inchangées.

Les offres possèdent un type ET un rang. Le prix vaut la valeur des copies composantes : base × 2^(rang−1). Les achats 2★/3★ appliquent le rang réel, le bon investissement et le rang maximal atteint. Les fusions automatiques exigent un gardien identique du même rang, respectent les contraintes de phase et ne dépensent rien en cas de réserve pleine sans fusion possible.

Un achat de palier n’avance aucun flux aléatoire et ne remplace pas le stock. Une relance tire les rangs avec un flux séparé et sauvegardé. Un stock verrouillé ne tire ni nouveaux types ni nouveaux rangs. Les nouveaux champs de reprise sont validés ; les reprises 0.9 migrent sans modifier l’or, les PV ni les mesures déjà disponibles.

## Effets

Les fonctions de résolution des dégâts, les statistiques d’attaque et les règles des combos sont conservées. Les adaptateurs de présentation remplacent les gros projectiles et gerbes par des comètes fines, traits de rebond brefs et anneaux d’impact. Un regroupement spatial limite les impacts répétés sur la même zone ; les libellés de pouvoirs sont espacés.

Le budget est de 32 éléments d’effets à la fin de chaque mise à jour de combat. Une réduction d’effets supprime des images, pas des impacts de gameplay. Les tirs retardés d’une ancienne session ne créent pas d’effet dans une nouvelle session. Les tests comparent les PV ennemis avec et sans animations.

## Vérification

- **51 tests Node** : règles, flux aléatoires, coûts, limites des rangs, validation des reprises et migration 0.9.
- **56 contrôles navigateur** dans quatre suites : parcours complet, partie accélérée jusqu’à défaite, forge, statistiques, nouveaux achats 2★/3★, réserve pleine, reprise verrouillée, sanctuaires et effets.
- **70 images distinctes** décodées à 512 × 512 et vérifiées dans le catalogue ; aperçu complet dans `audit/galaxy-evolutions-70.png`.
- Comparaison des trois sanctuaires : chemin, emplacements, tirages à même graine et statistiques ennemies identiques.
- Contrôles à 320 / 390 / 430 pixels, captures d’accueil, de boutique 3★ et de combat animé.

Les fixtures contrôlées vérifient les invariants et sont distinctes de la run calculée jusqu’à défaite de la suite générale. Les rapports JSON et captures sont dans `audit/`.

## Limites

Prix des paliers et probabilités constituent un premier équilibrage, à ajuster après des parties humaines. Les nouveaux sprites sont statiques, animés par le moteur ; il ne s’agit pas d’animations dessinées image par image. Les sanctuaires ne sont pas de nouvelles cartes de combat. L’application reste un prototype web local en portrait.
