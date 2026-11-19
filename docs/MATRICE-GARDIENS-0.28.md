# Matrice des gardiens — 0.28

[Atelier interactif](https://elemental-tower-playtest.winnipowa.chatgpt.site/meta/balance.html) · 37 gardiens · 9 familles · 6 classes.

Générée avec `npm run export:balance`. Les profils sont ceux du combat et des fiches. Les valeurs sont sans augment ni bonus d’équipe.

## Famille visuelle principale × rareté

| Famille | Commun | Rare | Épique | Légendaire |
|---|---|---|---|---|
| Aurore | Luma | Vigie | Égide | Élya |
| Sylve | Mousse | Bastion | Fougri | Sylvar, Ronce |
| Crépuscule | Ombre | Nyma | Nyx | Nocturne |
| Foudre | Orage | Volt | Raïka | Tempest |
| Écho | Néma | Mira | Rune | Lyra |
| Braise | Solis | Pyra | Hélia | Cendre |
| Marée | Aqua | Aéri | Ondine | Corail |
| Givre | Flocon | Cristal | Givre | Noctis |
| Souffle | Brume | Zéphyr | Cirrus | Alizé |

## Familles × classes

Ces comptes incluent les deux familles de chaque gardien. Une case vide signale une combinaison absente, pas une obligation d’ajouter une tour.

| Famille | Rempart | Arcaniste | Tireur | Soutien | Contrôleur | Fléau |
|---|---:|---:|---:|---:|---:|---:|
| Aurore | 1 | 3 | 2 | 2 | 1 | 1 |
| Sylve | 2 | — | — | 3 | — | 2 |
| Crépuscule | 1 | 2 | 3 | — | 1 | 3 |
| Foudre | — | 3 | 2 | — | — | 1 |
| Écho | — | 7 | 3 | 1 | — | — |
| Braise | — | 1 | 1 | — | — | 3 |
| Marée | 2 | 1 | 3 | — | 3 | — |
| Givre | — | 1 | 1 | — | 4 | — |
| Souffle | — | 2 | 1 | 2 | 5 | — |

## Compétences et progression

| Gardien | Rareté | Familles | Classe | Sort | 1★ | 5★ |
|---|---|---|---|---|---|---|
| Luma | Commun | Aurore · Écho | Arcaniste | Explosion de lumière | Cadence des alliés proches. Jusqu’à 1 cible(s). Alliés proches : cadence +10 % pendant 2 s. | Cadence des alliés proches. Jusqu’à 4 cible(s). Alliés proches : cadence +20 % pendant 4 s. |
| Solis | Commun | Braise · Aurore | Fléau | Brasier au sol | Sol brûlant. Jusqu’à 1 cible(s). Sol brûlant : 22 % des dégâts de base/s pendant 3,5 s ; rayon 34. Brûlure 1,5 s après la sortie. | Sol brûlant. Jusqu’à 4 cible(s). Sol brûlant : 22 % des dégâts de base/s pendant 5,5 s ; rayon 46. Brûlure 1,5 s après la sortie. |
| Aéri | Rare | Marée · Givre | Tireur | Rafale perçante | Seconde vague et humidité. Jusqu’à 2 cible(s). Humidité : dégâts de foudre reçus +20 % pendant 4 s. Deuxième frappe : 25 % des dégâts du sort. | Seconde vague et humidité. Jusqu’à 5 cible(s). Humidité : dégâts de foudre reçus +30 % pendant 4 s. Deuxième frappe : 45 % des dégâts du sort. |
| Mousse | Commun | Sylve · Aurore | Soutien | Ronces ralentissantes | Soins de proximité. Jusqu’à 1 cible(s). | Soins de proximité. Jusqu’à 4 cible(s). |
| Néma | Commun | Écho · Sylve | Soutien | Explosion de spores | Soins et petite recharge de mana. Jusqu’à 1 cible(s). Alliés proches : +3 mana, une fois par compétence ; aucun relancement en chaîne. | Soins et petite recharge de mana. Jusqu’à 4 cible(s). Alliés proches : +7 mana, une fois par compétence ; aucun relancement en chaîne. |
| Fougri | Épique | Sylve · Crépuscule | Fléau | Épines traqueuses | Poison contagieux. Jusqu’à 3 cible(s). Poison : 18 % des dégâts de base/s pendant 4 s, propagation à 2 voisins. | Poison contagieux. Jusqu’à 6 cible(s). Poison : 18 % des dégâts de base/s pendant 6 s, propagation à 2 voisins. |
| Nyx | Épique | Crépuscule · Écho | Tireur | Flèches d’ombre | Éclats d’ombre autour de la cible. Jusqu’à 3 cible(s). Éclats : 35 % des dégâts du sort sur 2 voisins à moins de 45. | Éclats d’ombre autour de la cible. Jusqu’à 6 cible(s). Éclats : 55 % des dégâts du sort sur 2 voisins à moins de 45. |
| Brume | Commun | Souffle · Givre | Contrôleur | Brume ralentissante | Nappe de ralentissement. Jusqu’à 1 cible(s). ralentit de 35 % pendant 3 s. | Nappe de ralentissement. Jusqu’à 4 cible(s). ralentit de 35 % pendant 5 s. |
| Noctis | Légendaire | Givre · Crépuscule | Contrôleur | Éclipse achevante | Gel, ralentissement et fragilité aux autres éléments. Jusqu’à 4 cible(s). Gèle 1,3 s (boss : 0,35 s maximum). Après le gel : ralentit de 35 % pendant 2 s. Fragilité : +25 % de dégâts des autres éléments pendant 3 s. | Gel, ralentissement et fragilité aux autres éléments. Jusqu’à 8 cible(s). Gèle 2,73 s (boss : 0,35 s maximum). Après le gel : ralentit de 35 % pendant 4 s. Fragilité : +35 % de dégâts des autres éléments pendant 5 s. |
| Volt | Rare | Foudre · Écho | Arcaniste | Décharge électrique | Arc électrique prolongé. Jusqu’à 2 cible(s). Attaques : chaîne jusqu’à 3 cibles, 78 % des dégâts par rebond. | Arc électrique prolongé. Jusqu’à 5 cible(s). Attaques : chaîne jusqu’à 4 cibles, 78 % des dégâts par rebond. |
| Orage | Commun | Foudre · Marée | Tireur | Pluie d’éclairs | Étincelle et premier rebond. Jusqu’à 1 cible(s). Attaques : chaîne jusqu’à 2 cibles, 78 % des dégâts par rebond. | Étincelle et premier rebond. Jusqu’à 4 cible(s). Attaques : chaîne jusqu’à 3 cibles, 78 % des dégâts par rebond. |
| Mira | Rare | Écho · Crépuscule | Arcaniste | Double reflet | Revenus et recharge arcanique. Jusqu’à 2 cible(s). Alliés proches : +4 mana, une fois par compétence ; aucun relancement en chaîne. | Revenus et recharge arcanique. Jusqu’à 5 cible(s). Alliés proches : +12 mana, une fois par compétence ; aucun relancement en chaîne. |
| Élya | Légendaire | Aurore · Souffle | Soutien | Double écho | Chance et impulsion de mana. Jusqu’à 4 cible(s). Alliés proches : +6 mana, une fois par compétence ; aucun relancement en chaîne. | Chance et impulsion de mana. Jusqu’à 8 cible(s). Alliés proches : +14 mana, une fois par compétence ; aucun relancement en chaîne. |
| Raïka | Épique | Foudre · Souffle | Tireur | Double éclair | Chaîne sur les groupes. Jusqu’à 3 cible(s). Attaques : chaîne jusqu’à 4 cibles, 78 % des dégâts par rebond. | Chaîne sur les groupes. Jusqu’à 6 cible(s). Attaques : chaîne jusqu’à 5 cibles, 78 % des dégâts par rebond. |
| Hélia | Épique | Braise · Aurore | Arcaniste | Couronne solaire | Brasier et fragilité élémentaire. Jusqu’à 3 cible(s). Fragilité : +10 % de dégâts des autres éléments pendant 3 s. Sol brûlant : 30 % des dégâts de base/s pendant 3,5 s ; rayon 38. Brûlure 1,5 s après la sortie. | Brasier et fragilité élémentaire. Jusqu’à 6 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 5 s. Sol brûlant : 30 % des dégâts de base/s pendant 5,5 s ; rayon 50. Brûlure 1,5 s après la sortie. |
| Sylvar | Légendaire | Sylve · Souffle | Soutien | Éveil du bosquet | Soins et bouclier végétal. Jusqu’à 4 cible(s). Alliés proches : bouclier cumulable de 10 % des PV max. | Soins et bouclier végétal. Jusqu’à 8 cible(s). Alliés proches : bouclier cumulable de 20 % des PV max. |
| Tempest | Légendaire | Foudre · Souffle | Arcaniste | Cœur de la tempête | Tempête électrique et surcharge. Jusqu’à 4 cible(s). Attaques : chaîne jusqu’à 5 cibles, 78 % des dégâts par rebond. | Tempête électrique et surcharge. Jusqu’à 8 cible(s). Attaques : chaîne jusqu’à 6 cibles, 78 % des dégâts par rebond. |
| Lyra | Légendaire | Écho · Aurore | Arcaniste | Symphonie astrale | Écho de compétence. Jusqu’à 4 cible(s). Deuxième frappe : 40 % des dégâts du sort. | Écho de compétence. Jusqu’à 8 cible(s). Deuxième frappe : 80 % des dégâts du sort. |
| Bastion | Rare | Sylve · Crépuscule | Rempart | Rempart du bosquet | Rempart végétal cumulable. Jusqu’à 2 cible(s). | Rempart végétal cumulable. Jusqu’à 5 cible(s). |
| Égide | Épique | Aurore · Marée | Rempart | Dôme astral | Bouclier astral cumulable. Jusqu’à 3 cible(s). | Bouclier astral cumulable. Jusqu’à 6 cible(s). |
| Zéphyr | Rare | Souffle · Marée | Contrôleur | Bourrasque | Recul sur le chemin. Jusqu’à 2 cible(s). Repousse de 38 unités (boss : un quart). | Recul sur le chemin. Jusqu’à 5 cible(s). Repousse de 84 unités (boss : un quart). |
| Vigie | Rare | Aurore · Écho | Tireur | Marque du rempart | Traque les sapeurs et les marque. Jusqu’à 2 cible(s). Fragilité : +10 % de dégâts des autres éléments pendant 3 s. | Traque les sapeurs et les marque. Jusqu’à 5 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 5 s. |
| Cendre | Légendaire | Braise · Crépuscule | Fléau | Fournaise persistante | Fournaise qui freine et fragilise. Jusqu’à 4 cible(s). ralentit de 20 % pendant 1,5 s. Fragilité : +10 % de dégâts des autres éléments pendant 3 s. Sol brûlant : 34 % des dégâts de base/s pendant 3,5 s ; rayon 40. Brûlure 1,5 s après la sortie. | Fournaise qui freine et fragilise. Jusqu’à 8 cible(s). ralentit de 20 % pendant 2,5 s. Fragilité : +20 % de dégâts des autres éléments pendant 5 s. Sol brûlant : 34 % des dégâts de base/s pendant 5,5 s ; rayon 52. Brûlure 1,5 s après la sortie. |
| Corail | Légendaire | Marée · Sylve | Rempart | Récif protecteur | Bouclier, soins et marée. Jusqu’à 4 cible(s). Humidité : dégâts de foudre reçus +30 % pendant 4 s. Alliés proches : soigne 6 % des PV max. | Bouclier, soins et marée. Jusqu’à 8 cible(s). Humidité : dégâts de foudre reçus +40 % pendant 4 s. Alliés proches : soigne 10 % des PV max. |
| Givre | Épique | Givre · Marée | Contrôleur | Prison de cristal | Gel suivi d’un ralentissement. Jusqu’à 3 cible(s). Gèle 1,2 s (boss : 0,35 s maximum). Après le gel : ralentit de 35 % pendant 2 s. Fragilité : +20 % de dégâts des autres éléments pendant 3 s. | Gel suivi d’un ralentissement. Jusqu’à 6 cible(s). Gèle 2,59 s (boss : 0,35 s maximum). Après le gel : ralentit de 35 % pendant 4 s. Fragilité : +30 % de dégâts des autres éléments pendant 5 s. |
| Alizé | Légendaire | Souffle · Aurore | Contrôleur | Souffle du firmament | Recul et ouverture élémentaire. Jusqu’à 4 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 3 s. Repousse de 52 unités (boss : un quart). | Recul et ouverture élémentaire. Jusqu’à 8 cible(s). Fragilité : +30 % de dégâts des autres éléments pendant 5 s. Repousse de 103 unités (boss : un quart). |
| Ronce | Légendaire | Sylve · Crépuscule | Fléau | Floraison toxique | Épidémie de spores. Jusqu’à 4 cible(s). Fragilité : +10 % de dégâts des autres éléments pendant 3 s. Poison : 24 % des dégâts de base/s pendant 4 s, propagation à 3 voisins. | Épidémie de spores. Jusqu’à 8 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 5 s. Poison : 24 % des dégâts de base/s pendant 6 s, propagation à 3 voisins. |
| Pyra | Rare | Braise · Foudre | Fléau | Gerbe de braises | Brûlure directe et sol brûlant. Jusqu’à 2 cible(s). Sol brûlant : 26 % des dégâts de base/s pendant 3,5 s ; rayon 36. Brûlure 1,5 s après la sortie. | Brûlure directe et sol brûlant. Jusqu’à 5 cible(s). Sol brûlant : 26 % des dégâts de base/s pendant 5,5 s ; rayon 48. Brûlure 1,5 s après la sortie. |
| Aqua | Commun | Marée · Aurore | Tireur | Perle de marée | Humidité sensible à la foudre. Jusqu’à 1 cible(s). Humidité : dégâts de foudre reçus +15 % pendant 4 s. | Humidité sensible à la foudre. Jusqu’à 4 cible(s). Humidité : dégâts de foudre reçus +25 % pendant 4 s. |
| Ondine | Épique | Marée · Écho | Arcaniste | Ressac de perles | Torrent ralentissant. Jusqu’à 3 cible(s). ralentit de 25 % pendant 2 s. Humidité : dégâts de foudre reçus +25 % pendant 4 s. | Torrent ralentissant. Jusqu’à 6 cible(s). ralentit de 25 % pendant 3,6 s. Humidité : dégâts de foudre reçus +35 % pendant 4 s. |
| Flocon | Commun | Givre · Souffle | Contrôleur | Souffle givré | Gel ciblé puis gel de groupe. Jusqu’à 1 cible(s). Gèle 0,7 s (boss : 0,35 s maximum). | Gel ciblé puis gel de groupe. Jusqu’à 4 cible(s). Gèle 1,92 s (boss : 0,35 s maximum). |
| Cristal | Rare | Givre · Écho | Arcaniste | Éclats de givre | Gel et fragilité élémentaire. Jusqu’à 2 cible(s). Gèle 1 s (boss : 0,35 s maximum). Fragilité : +15 % de dégâts des autres éléments pendant 3 s. | Gel et fragilité élémentaire. Jusqu’à 5 cible(s). Gèle 2,32 s (boss : 0,35 s maximum). Fragilité : +25 % de dégâts des autres éléments pendant 5 s. |
| Rune | Épique | Écho · Foudre | Arcaniste | Sceau résonnant | Marque de vulnérabilité élémentaire. Jusqu’à 3 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 3 s. | Marque de vulnérabilité élémentaire. Jusqu’à 6 cible(s). Fragilité : +30 % de dégâts des autres éléments pendant 5 s. |
| Ombre | Commun | Crépuscule · Braise | Tireur | Éclat nocturne | Frappe les ennemis affaiblis. Jusqu’à 1 cible(s). Contre les ennemis sous 40 % de PV : frappe supplémentaire de 20 % des dégâts du sort. | Frappe les ennemis affaiblis. Jusqu’à 4 cible(s). Contre les ennemis sous 40 % de PV : frappe supplémentaire de 40 % des dégâts du sort. |
| Nyma | Rare | Crépuscule · Écho | Tireur | Croissant obscur | Marque obscure. Jusqu’à 2 cible(s). Fragilité : +15 % de dégâts des autres éléments pendant 3 s. | Marque obscure. Jusqu’à 5 cible(s). Fragilité : +25 % de dégâts des autres éléments pendant 5 s. |
| Nocturne | Légendaire | Crépuscule · Souffle | Arcaniste | Couronne de la nuit | Détonation sur les ennemis affaiblis. Jusqu’à 4 cible(s). Fragilité : +20 % de dégâts des autres éléments pendant 3 s. Contre les ennemis sous 40 % de PV : frappe supplémentaire de 50 % des dégâts du sort. | Détonation sur les ennemis affaiblis. Jusqu’à 8 cible(s). Fragilité : +30 % de dégâts des autres éléments pendant 5 s. Contre les ennemis sous 40 % de PV : frappe supplémentaire de 110 % des dégâts du sort. |
| Cirrus | Épique | Souffle · Marée | Contrôleur | Front des nuages | Recul et vents contraires. Jusqu’à 3 cible(s). ralentit de 25 % pendant 2 s. Repousse de 44 unités (boss : un quart). | Recul et vents contraires. Jusqu’à 6 cible(s). ralentit de 25 % pendant 3,6 s. Repousse de 92 unités (boss : un quart). |

## Points ouverts pour les prochains essais

- Aurore et Souffle partagent un bonus de cadence ; Sylve et Marée partagent un bonus de portée. Les sorts diffèrent, mais les bonus de famille pourraient être davantage spécialisés.
- Vérifier la fréquence de gel réelle avec plusieurs gardiens et les résistances des boss.
- Tester Humidité + Foudre et Fragilité + autre élément pour éviter une composition dominante.
- Mesurer la survie des remparts avec les boucliers cumulables (plafond : 100 % des PV max).
- Mesurer les achats possibles avec les gains d’ennemis progressifs (bonus tous les 15 niveaux, plafonné).
- Les 37 sorts ont des cibles et effets progressifs ; aucune nouvelle tour n’est ajoutée dans ce lot.
- Les données structurées sont dans `game-data/balance-0.28.json`. Les tests automatiques ne remplacent pas les essais d’équilibrage de vraies parties.
