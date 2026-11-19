# DA-05 — Fantasy violet et or

La livraison 0.7.2 applique la direction visuelle des références, en conservant la simplification UX et les règles du Chaos. Consulter **DIRECTION-ARTISTIQUE.md** pour le périmètre et **ASSETS-ET-PROMPTS.md** pour la provenance des visuels et polices. Les journaux sous audit/ correspondent à cette livraison.

# Interface simplifiée — UX-02

La version 0.7.1 ajoute une interface remaniée, sans changer les statistiques, les tirages ou les augments du Chaos. Voir **UX-CHANGES.md** pour les changements et contrôles de cette livraison. Le rapport de conception du Chaos 0.7 est conservé ci-dessous comme référence de gameplay. Les journaux sous audit/ sont ceux de la nouvelle version.

# Audit — Elemental Tower Chaos 0.7

Version 0.7.0-chaos.1, 15 novembre 2026. Cette livraison est une nouvelle proposition jouable, dérivée de la version unifiée 0.6 et du moteur V0.17 fourni. Les versions précédentes sont conservées séparément.

## Intention

Tester l’hypothèse d’un jeu centré sur une arène permanente et des compositions renouvelées par les tirages. Le Chaos infini devient le mode principal ; l’expédition classique reste disponible pour comparaison. Ce choix est expérimental, pas une preuve de meilleure rétention ou de rentabilité.

## Changements de gameplay

- Boutique aléatoire dès le départ en mode infini, au lieu de deux Luma et un Mousse imposés.
- Graine saisissable ou générée ; flux indépendants pour boutique, augments et vagues.
- 13 nouveaux augments avec de véritables hooks : modification du plan d’attaque, contrôle, dégâts conditionnels, explosions, mana, échos, forge, économie et soin.
- Choix initial parmi trois augments distincts ; nouveaux choix après chaque boss, toutes les quatre vagues. Les niveaux augmentent les effets et les options plafonnées sortent du tirage.
- Préparation libre et lancement manuel des vagues infinies ; annonce du prochain type de menace et relances gratuites pour faciliter l’adaptation.
- Vagues variables, boss récurrents au-delà de la vague 12 et croissance de difficulté propre au mode infini.
- Nombre de monstres par vague plafonné à 81, boss compris ; vitesses et statistiques bornées pour éviter les valeurs non finies.

Ces règles modifient le jeu en mode Chaos. Les coûts, identifiants, familles, classes et statistiques de base des 14 gardiens restent ceux du moteur fourni. Le mode classique conserve son système de vagues et ses anciens augments. Les adaptations d’affichage et de sauvegarde sont partagées.

## Combos exécutés

- Prisme fractal + Orage ricochet : plusieurs projectiles peuvent chacun rebondir.
- Hiver éternel + Brise-glace : les ennemis ralentis subissent des dégâts amplifiés.
- Supernova : une cible tuée explose et inflige des dégâts aux voisins. Une victime secondaire ne crée pas une cascade récursive.
- Source arcanique + Hypercadence : davantage d’attaques et de mana, donc des compétences plus fréquentes.
- Résonance ultime : une seconde frappe de compétence, sans déclenchement récursif.
- Forge des possibles : copies offertes après un nombre défini de fusions, avec attente si la réserve est pleine.

Les plafonds de projectiles/rebonds et les compromis sont décrits dans la bibliothèque. L’équilibrage de ces combinaisons reste à mesurer avec des joueurs ; aucun taux de victoire n’est présenté comme validé.

## Présentation

Nouvel accueil centré sur l’arène, cartes d’augments lisibles, bibliothèque de pouvoirs, préparation remaniée et résultats montrant la graine et la combinaison choisie. Les fiches en combat tiennent compte des modifications de portée, projectiles, cadence, mana et dégâts de base des pouvoirs.

Les effets existants sont réutilisés pour donner du feedback aux compétences, explosions, fusions et choix. Les effets décoratifs sont limités sans modifier la résolution des dégâts ; la couche FX est ramenée à 96 enfants au maximum après chaque pas de combat en mode Chaos. Cela ne représente pas une mesure de FPS sur téléphone.

L’onglet Sanctuaire propose trois ambiances gratuites, appliquées au décor uniquement. Ce sont des variations colorimétriques de la même illustration, pas trois nouvelles cartes illustrées prêtes à vendre. Même chemin, mêmes emplacements et mêmes règles.

## Reprise et résultats

Point de reprise après les actions de préparation et juste avant une vague. La fermeture pendant une vague ramène au début de cette vague, avec l’équipe, l’or, la vie, les offres et les générateurs aléatoires du point enregistré. La reprise n’est pas un instantané exact du milieu d’un combat.

Une run suspendue n’est pas comptée comme terminée. Un résultat réel ferme le point de reprise et alimente le carnet local. Les sessions classiques et infinies sont distinguées. Les nouvelles clés Chaos n’écrasent pas le carnet de la version 0.6. Les statistiques portent sur les 200 dernières sessions conservées.

Les données restent locales et modifiables sur l’appareil. Aucun classement vérifié, paiement ou backend n’est ajouté.

## Vérification

- 37 tests Node : tests hérités et tests des règles Chaos, tirages reproductibles, états RNG, offre distincte, épuisement des options plafonnées, statistiques des vagues lointaines, combinaisons structurelles, validation des reprises et résultats au-delà de 12 vagues.
- Navigation dans Edge à 320, 390 et 430 px de large, sans débordement horizontal sur les routes testées.
- Achats et placements par les contrôles du jeu ; trois choix d’augments au démarrage.
- Sauver/quitter/reprendre : égalité de l’équipe, réserve, or, vie, boutique, augments, états RNG, ambiance et identité de run.
- Même graine : mêmes offres et augments initiaux. Autre graine : tirages différents.
- Fixtures contrôlées dans le moteur : multi-projectiles/rebonds/mana, dégâts d’explosion, écho de compétence, copie de forge et frontière des vagues 13/16.
- Même fixture avec ou sans animations réduites : mêmes dégâts.
- Une run réellement calculée par le moteur avec un seul gardien, sans modifier ses dégâts ou sa vie, aboutit à une défaite après 9 vagues franchies et environ 493 secondes simulées. La simulation est accélérée par pas de 0,05 seconde. Ce parcours ne valide pas l’équilibrage d’une composition complète.
- Résultats et record persistants après rechargement ; suppression du point de reprise à la défaite ; mode classique accessible.
- Aucune erreur JavaScript ni ressource manquante dans la campagne finale.

Les journaux et captures sont dans audit/. Une première simulation synchrone trop longue a été interrompue : le harnais a été remplacé par une simulation par lots et le budget FX renforcé. La campagne finale a ensuite réussi. Les fixtures qui donnent volontairement des pouvoirs ou avancent à une frontière de vague sont distinctes de la run calculée ; elles ne prouvent pas une victoire naturelle.

## Sources et reconstruction

Les empreintes des archives d’origine sont dans sources.json. Les documents et le prototype V0.8 du snapshot GitHub restent dans references/github-main/. La documentation de la livraison précédente est archivée sous references/unified-0.6/.

Le nouveau code pur est meta/engine/chaos-rules.js. Le raccordement au build fourni est scripts/chaos-runtime.inc.js, synchronisé dans le HTML par scripts/sync-chaos.mjs. Les branchements directs aux impacts, au mana, à la cadence, aux fiches et au GameBridge se trouvent dans le HTML moteur. Le diff par rapport à 0.6 est enregistré dans audit/engine-chaos.diff.

Le build fourni n’est toujours pas le dépôt source complet du collègue. Reporter cette expérimentation dans son projet source et remplacer l’extraction de données par un export officiel restent les prochaines étapes d’architecture.

## À valider ensuite

1. Tester sur un vrai Android et un vrai iPhone : contrôles, interruptions, mémoire, chauffe et batterie.
2. Faire jouer des personnes extérieures et comparer infini/classique : compréhension, durée, changements de stratégie et envie de relancer.
3. Équilibrer une équipe complète, les augments successifs et les vagues lointaines. Les bornes techniques testées jusqu’à la vague 1000 ne signifient pas qu’une run humaine peut y arriver.
4. Mesurer les choix trop dominants, les combinaisons inutiles et la frustration des tirages.
5. Produire de véritables décors cosmétiques après validation de l’envie de personnaliser l’arène.
6. Préparer les builds mobiles, les services persistants et la commercialisation après ces preuves.

Cette livraison est un prototype jouable de conception. Elle n’est ni une application publiée sur les stores ni une promesse de revenus.
