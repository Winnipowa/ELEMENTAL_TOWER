# Elemental Tower — 0.18 · Poison, feu et vent

Décompresser l’archive, fermer l’ancien serveur, puis lancer **LANCER-LE-JEU.cmd**. Ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis. Les sauvegardes 0.17 sont migrées au chargement.

## Combat et lisibilité

- Fougri : nom recentré sous ses propres barres. Le groupe central conserve ses socles et dispose de davantage d’espace entre portraits et libellés.
- Sapeurs : détection à 85 unités, approche jusqu’à 28 unités avant de frapper. Ils gardent leur première cible vivante, puis cherchent la suivante ; sans cible, ils rejoignent leur trajet.
- Mort des monstres : silhouette qui s’efface, petite poussière et compteur « −N » pour les éliminations superposées. Aucun changement des récompenses. En mouvement réduit, seul le compteur statique subsiste brièvement.
- Pouvoirs : une courte explication et les valeurs chiffrées directement visibles, sans bouton « Détails ». Des raretés différentes peuvent toujours apparaître dans un même choix.

## Trois rôles à chercher

**Fougri — Commun, 35 or, Poison contagieux.** Ses attaques empoisonnent pendant 4 secondes ; après 0,75 seconde, le poison peut contaminer deux ennemis proches à 42 unités. Propagation limitée à deux générations avec puissance réduite. Son rôle est affiché dans la boutique, la réserve, la collection et sur le terrain.

**Solis — Commun, 32 or, Sol brûlant.** Sa compétence laisse une zone de feu pendant 3,5 secondes. Tous les ennemis présents subissent des dégâts continus ; la brûlure persiste brièvement après leur sortie. Le rôle Feu et la zone au sol sont plus faciles à reconnaître.

**Zéphyr — Rare, 34 or, Écho / Chasseur, Vent.** Nouveau gardien distinct d’Aéri, qui reste aquatique. Sa compétence touche jusqu’à trois cibles et les repousse de 38 unités sur le chemin, ou 9,5 pour un boss. Une résistance de 3,5 secondes évite les reculs en boucle. Les cinq évolutions vont de la petite sphère au gardien épique.

Le catalogue contient désormais 21 gardiens et 105 illustrations d’évolution. Les illustrations de Zéphyr ont été générées avec imagegen intégré, puis découpées et normalisées. Planche et prompt conservés dans [ART-PROMPTS-0.18.md](ART-PROMPTS-0.18.md).

## Sauvegarde et validation

Correction d’un plafond de sauvegarde trop bas pour les PV et boucliers légitimes des tanks 5★ : validation selon leurs véritables capacités. Le libellé du revenu de Mira affiche désormais le gain réel de +3 or.

Validation : **70 tests de règles et 100 contrôles navigateur réussis**, dont placement sur trois tailles mobiles, poison contagieux, zone de feu, recul réel, combat au contact, morts superposées et sauvegarde des tanks. Rapports et captures dans `audit/`. Ces contrôles ne remplacent pas des sessions prolongées pour équilibrer le mode infini.

Historique : README-0.17.1.md et versions antérieures conservées. Les scripts de construction et les sources restent inclus.
