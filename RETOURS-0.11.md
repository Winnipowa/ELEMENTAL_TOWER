# Audit des retours — 0.11

L’utilisateur a confirmé que la restauration des PV à 100 % au début de chaque vague était souhaitée. La version applique cette règle aux tourelles survivantes, sans recréer les unités détruites, et remet leurs boucliers à zéro. Les PV ne sont pas restaurés à chaque rafraîchissement d’interface.

## Lisibilité

La réserve utilise une grille 2 × 4 permanente. Chaque case conserve ses interactions de sélection, déplacement et fusion, avec les noms, familles et étoiles séparés. Les libellés de terrain regroupent noms et étoiles ; les anciennes étoiles et icônes superposées sont masquées.

La boutique se replie pendant le combat et se rouvre par un bouton explicite, sans pause. La réserve et la vie du Nexus restent visibles. Le menu de pause couvre le viewport au lieu d’être limité à la hauteur du terrain. L’annonce de vague est plus petite et placée en haut.

## Effets et monstres

Les ricochets utilisent les positions réelles de chaque saut. Le numéro du saut pilote un délai visuel, sans décaler la résolution des dégâts. Les arcs comportent une ligne de couleur, un cœur blanc, un halo et une ramification ; les segments répétés sont regroupés pour limiter le bruit visuel. Le budget de 32 éléments et le mode animations réduites sont conservés.

Les quatre adversaires réguliers et deux silhouettes de boss utilisent six nouvelles illustrations transparentes. Leurs statistiques, coordonnées de déplacement, portée et fréquence d’attaque ne changent pas. L’export retire les fragments éventuels de l’image voisine par le cadrage des cellules. Les originaux et le prompt sont inclus.

## Compétences de soutien

La boucle périodique de soin/bouclier des gardiens est supprimée. Les effets sont appliqués une seule fois par compétence, aux unités présentes dans un rayon de 150 autour du lanceur. Le lanceur est inclus ; les unités détruites et emplacements vides sont exclus. Le Nexus est soigné uniquement lorsqu’il est aussi à portée.

Le soin réel et le bouclier réel sont mesurés après plafonnement et ajoutés au bilan. Le déclenchement sans ennemi à portée exige 100 mana et au moins une cible de soutien qui en a besoin. Les compétences ne se déclenchent pas pendant la pause ou la préparation. Une seconde demande avec la mana dépensée ne soigne pas gratuitement.

Les bonus d’emplacement périodiques restent distincts. Les effets offensifs des compétences sont conservés ; l’écho ne crée pas de nouveau soin. La restauration en début de vague ne gonfle pas le compteur de soins.

## Validation

**54 tests Node et 65 contrôles navigateur**, incluant les suites précédentes et neuf scénarios ciblés : réserve pleine en 2 × 4 ; restauration de PV ; absence de soin périodique ; mana et rayon ; proximité du Nexus ; six monstres distincts ; ricochets et dégâts inchangés en animations réduites ; boutique repliable et pause ; mise en page 320/390/430.

Les captures et rapports sont dans `audit/`. Les nouvelles fixtures de soutien sont contrôlées et distinctes de la run calculée jusqu’à la défaite de la suite générale. L’équilibrage des soins et des vagues demande encore des parties humaines.
