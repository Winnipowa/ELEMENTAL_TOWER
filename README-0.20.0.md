# Elemental Tower — 0.20 · Nexus et doubles familles

Fermer l’ancien serveur, décompresser puis lancer **LANCER-LE-JEU.cmd**. Ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis. Les reprises 0.19 restent compatibles.

## Nexus : XP et probabilités

Une barre d’expérience apparaît sous le Nexus. **Chaque vague franchie donne 1 XP ; 4 XP font gagner un niveau.** Le niveau maximal est 6, après vingt vagues. Ce niveau améliore les probabilités de rareté et les étoiles des prochains tirages, sans modifier les PV du Nexus.

| Niveau | Vagues franchies | Commun | Rare | Épique | Légendaire | 1★ | 2★ | 3★ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0–3 | 100 % | 0 % | 0 % | 0 % | 100 % | 0 % | 0 % |
| 2 | 4–7 | 80 % | 20 % | 0 % | 0 % | 95 % | 5 % | 0 % |
| 3 | 8–11 | 65 % | 30 % | 5 % | 0 % | 85 % | 15 % | 0 % |
| 4 | 12–15 | 48 % | 40 % | 12 % | 0 % | 75 % | 25 % | 0 % |
| 5 | 16–19 | 35 % | 43 % | 20 % | 2 % | 65 % | 35 % | 0 % |
| 6 | 20+ | 25 % | 45 % | 25 % | 5 % | 55 % | 35 % | 10 % |

Ce tableau donne les taux de base, sans Chance ni palier étoilé acheté. Les bonus Chance des emplacements/gardiens améliorent les raretés, avec le même plafond de niveau 6. Les légendaires restent interdits avant douze vagues franchies.

Les paliers payés avec l’or restent disponibles pour améliorer les étoiles plus vite et atteindre 20 % de 3★ au palier acheté maximal. Les probabilités appliquées prennent toujours le meilleur de la progression acquise et du palier acheté. Le prochain achat commence au palier déjà atteint : aucun achat intermédiaire inutile. Une montée de niveau ne remplace pas les cartes déjà proposées ; les nouveaux taux s’appliquent au prochain tirage. Le cadenas conserve le stock.

Toucher la barre du Nexus ouvre les valeurs exactes de rareté et d’étoiles. La reprise retrouve le niveau à partir des vagues franchies, avec les rangs du stock et les flux de tirage conservés. Cette XP de partie est distincte de celle du pass de carrière.

## Deux familles pour chaque gardien

Les **21 gardiens ont désormais exactement deux familles distinctes**. Les deux contribuent réellement au calcul des synergies. Deux copies du même gardien ne donnent toujours qu’un point par famille. La classe reste une propriété séparée.

Exemple : **Luma et Élya**, toutes deux Aurore / Écho, activent les bonus d’Aurore et le premier seuil d’Écho. Une troisième gardienne Écho distincte permet d’atteindre le dernier seuil d’Écho.

Les familles sont affichées dans le moteur et la collection. La table complète est conservée dans `meta/data/dual-families.json`. L’élément des attaques n’est pas changé : les projectiles, ricochets et compétences gardent leurs effets de feu, poison, vent, eau, etc.

## Écran de combat

- **Augments en bas à gauche**, au-dessus de Réserve, toujours consultables au toucher.
- **Synergies en bas à droite**, au-dessus du bouton de vague. Les familles complètes apparaissent en premier avec leur seuil plafonné, par exemple `Aurore 2/2 · max`. Les autres compteurs et classes restent accessibles dans la même liste défilante ; toucher une ligne montre ses bonus.
- Suppression du bouton **Retour** près de Réserve. Le menu de pause reste disponible en haut.
- Suppression des petits **i** des emplacements. Le symbole du bonus reste cliquable et accessible au clavier pour afficher son explication.
- Carte et boutique gardent leurs dimensions. Barre de vie et XP du Nexus restent séparées des panneaux latéraux sur les petits écrans.

Quêtes, boutique de carrière, pass gratuit, mana plafonné et autres améliorations de la 0.19 sont conservés. Voir README-0.19.0.md pour leur fonctionnement.

## Validation

**87 tests de règles et 117 contrôles navigateur réussis.** Vérifications : XP aux seuils, évolution des probabilités, vrais tirages 2★ / 3★ sans achat, achats utiles, sauvegarde/reprise, deux familles et bonus actifs, absence de double comptage des copies, informations au toucher, et HUD sans chevaucher les portraits, noms ou PV du Nexus sur 320, 390 et 430 px.

Rapports et captures dans `audit/`. Les compositions et ressources de certaines captures sont imposées pour éprouver l’interface. L’équilibrage du mode infini et des doubles familles reste à affiner par des parties prolongées. Prototype local, sans paiement ni synchronisation entre appareils.
