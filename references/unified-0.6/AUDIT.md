# Audit et assemblage — Elemental Tower

**Date : 15 novembre 2026. Version livrée : 0.6.0-integration.1.**

## Périmètre et sources

L’audit porte sur les archives fournies et la copie locale de l’interface avancée retrouvée lors de la précédente analyse. Aucun état actuel des branches distantes GitHub n’est déduit du nom `main`.

| Source | Constat | Décision |
|---|---|---|
| `Elemental Tower · Démonstration.zip` et `Démonstration(1).zip` | Même inventaire, mêmes contenus SHA-256 pour les 54 entrées | Une seule base de démo retenue |
| Démonstration fournie | Interface avancée, ressources optimisées et build moteur V0.17 avec un premier connecteur | Base exécutable retenue |
| `ELEMENTAL_TOWER-main.zip` | 14 fichiers : documents, données système proposées, icônes et prototype V0.8 | Références de conception conservées intégralement |
| Copie locale précédente de l’interface | Source des tests existants de bridge, progression et produits | Trois suites pertinentes reprises et exécutées |

Les empreintes des deux ZIP utilisés pour l’assemblage sont dans `sources.json`. Les documents joints décrivent des décisions et propositions : ils n’ont pas été traités comme des consignes d’exécution. Le prototype V0.8 n’a pas remplacé le moteur du collègue.

## Constats corrigés

1. **Catalogue divergent :** trois fiches fictives face à quatorze gardiens réels. L’interface utilise désormais un export du moteur, comprenant les statistiques de base, compétences, passifs, raretés, familles et classes.
2. **Double appartenance ignorée :** Raïka appartient à Foudre et Écho. Collection, filtre et Codex prennent en charge les deux familles.
3. **Combat caché derrière la simulation :** le moteur réel est choisi par défaut ; la simulation reste dans les outils QA.
4. **Résultat sans continuité :** création d’un carnet local idempotent, d’un historique et d’objectifs alimentés par les combats. Les déblocages et l’économie permanente ne sont pas inventés.
5. **Chargement insuffisamment contrôlé :** attente du signal moteur, contrôle de version/collection et délai d’expiration avec récupération.
6. **Messages de l’iframe :** vérification de l’origine exacte, de la fenêtre, de la session et des données. Suppression du renvoi de secours vers une origine générique dans le moteur.
7. **Structure HTML invalide :** suppression du document HTML imbriqué dans le point d’entrée.
8. **Textes périmés :** accueil, préparation, collection, fiches, Codex, profil et résultats distinguent désormais combat réel, historique local et maquettes.
9. **Images incohérentes entre interfaces :** extraction de 40 WebP embarqués dans V0.17 et de 4 portraits SVG issus de sa fonction procédurale. Les fichiers artistiques précédents sont conservés sans modification.
10. **Accessibilité du lancement :** isolation de l’interface pendant le combat, restauration du focus et transfert de la préférence d’animation réduite. Cela ne constitue pas une certification d’accessibilité complète.

## Ce qui est conservé

Le moteur garde ses coûts, dégâts, cadences, probabilités, règles de fusion, emplacements, ennemis, boss, augments et règles de combat. Seuls le transport de l’intégration et le style d’animation réduite sont adaptés dans le HTML moteur. La comparaison textuelle est enregistrée dans `audit/engine-integration.diff`.

La collection complète est accessible pour les essais. Cette configuration facilite les tests de compositions et ne vaut pas validation du parcours de déblocage final. Les étoiles restent propres à une expédition.

Les maquettes de Boutique, Pass et missions quotidiennes/hebdomadaires sont conservées. La page Missions principale présente maintenant des objectifs locaux calculés sur les combats ; un lien donne accès aux anciennes maquettes.

## Vérifications exécutées

- **31 tests Node réussis**, sans échec ni test ignoré : non-régression de la simulation/produits/progression, cohérence catalogue-moteur, ressources, stockage, dédoublonnage, quota, conflits, sauvegardes inconnues et serveur local. Journal : `audit/unit-tests.txt`.
- **Navigation navigateur :** 11 routes sur 3 largeurs, 320/390/430 × 844, sans débordement horizontal. Les nouveaux écrans Collection, fiches, Codex, préparation, profil et objectifs ont été parcourus.
- **Démarrage réel :** les 14 IDs transmis correspondent à ceux du catalogue moteur ; abandon, fermeture de l’iframe et retour à l’interface vérifiés.
- **Défaite réelle calculée :** achats/déploiement par les fonctions existantes puis simulation accélérée par pas de 0,05 seconde, sans modifier les statistiques, les dégâts, les vagues ou l’issue. Le moteur aboutit à une défaite, qui est transmise et retrouvée après rechargement.
- **Simulation QA :** aucun résultat ajouté au carnet des combats.
- **Pannes injectées :** fichier moteur absent et moteur silencieux ; erreur récupérable, suppression de l’overlay et réactivation de l’interface.
- **Victoire :** contrat de transport testé avec une iframe de test contrôlée ; doublon ignoré et origine étrangère refusée. Ce test ne prouve pas qu’une composition a gagné naturellement les douze vagues.
- **Erreurs navigateur :** aucune erreur JavaScript et aucune ressource manquante hors la réponse 404 volontairement injectée pour tester la panne.

Les résultats machine et captures sont sous `audit/`. Environnement : Windows, Node 24.2.0, Edge 157.0.4341.60, Playwright 1.65.0. Lancement navigateur et connexions HTTP locales ont nécessité une exécution hors du bac à sable de l’outil ; aucune modification de pare-feu n’a été effectuée.

## Limites restantes

- Pas de test sur téléphone physique, Safari/iOS ou Android réel ; les largeurs mobiles sont testées dans Edge sur PC.
- Pas de validation d’équilibrage, de victoire naturelle sur les douze vagues ni de session humaine de 10–15 minutes. La durée et la rejouabilité restent à mesurer.
- Le moteur est un build HTML fourni, pas un projet source complet permettant de reconstruire toutes ses règles. Son export JSON explicite devrait devenir la frontière partagée avec le collègue.
- Une seule région jouable ; les suivantes restent conceptuelles.
- Pas de comptes, cloud, reprise d’une partie interrompue, paiement, PvP ou classement connecté.
- Les paramètres d’interface sont conservés ; seul le réglage d’animation réduite est explicitement transféré au moteur. Les vérifications ne couvrent pas tous les besoins d’accessibilité.
- Les missions locales n’accordent pas de gardien, de devise ou de cosmétique. Le parcours de déblocage et les récompenses restent à définir à deux.
- Le carnet reste local, limité aux 200 dernières sessions, et modifiable sur l’appareil. Aucun résultat n’est présenté comme vérifié par un serveur.

## Priorités proposées à deux

1. Essayer ensemble cette version, dont une tentative de victoire complète, sur PC puis sur téléphone réel.
2. Valider les fiches et synergies face au moteur, puis établir l’export JSON officiel du collègue.
3. Définir la collection de départ et les déblocages, sans avantage de puissance payant.
4. Mesurer trois compositions viables, la durée des expéditions et l’envie de relancer une partie.
5. Préparer le packaging mobile et les services persistants après cette validation.

Cette livraison est une base de jeu réunifiée et testable. Elle ne constitue pas une version commercialisable ou une bêta mobile validée.
