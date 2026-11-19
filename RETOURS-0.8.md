# Retours intégrés — 0.8.0

Les chiffres suivants constituent une première proposition d’équilibrage. Les tests automatisés vérifient les comportements ; la difficulté et le plaisir de jeu devront être ajustés après des parties humaines.

## Rythme et défense

Vitesses initiales : normal 19 → 30 ; rapide 30 → 46 ; tank 12 → 21 ; boss 10 → 18. La progression existante est conservée, avec un plafond de 65.

Dès la vague 3, une entrée sur cinq du calendrier de vague devient un **sapeur**, sauf les boss. PV : `(90 + 28 × vague) × croissance existante`. Vitesse 28. Il frappe la tourelle la plus proche à moins de 85 unités, toutes les 1,2 s, pour `22 + 4 × vague` dégâts. Il continue d’avancer et peut atteindre le Nexus. Aspect de tank rougeâtre, marqué d’épées.

PV de base : 280 pour Solis, Fougri, Nyx et Brume ; 200 pour les autres. Multiplication par 1,6 par rang supplémentaire. Une fusion conserve le pourcentage de PV de la tourelle receveuse et retire son bouclier, pour éviter une restauration gratuite. À zéro PV, la tourelle disparaît sans revente. Elle peut être remplacée pendant la préparation.

Une équipe entièrement détruite ne bloque pas les vagues suivantes : elles continuent à attaquer le Nexus. La réserve reste invulnérable. Il n’existe aucune restauration complète automatique des tourelles entre les vagues.

## Soutiens déployés

| Gardien | Effet ajouté en Infini |
|---|---|
| Mousse | Toutes les 4 s : soin de 9 % des PV max à la tourelle au plus faible pourcentage de vie ; +1 PV au Nexus. |
| Néma, Fougri | Même ciblage : soin de 6 % ; +1 PV au Nexus. |
| Solis | Toutes les 4 s : bouclier de 10 % des PV max sur la tourelle au plus faible pourcentage de vie. |
| Brume | Même ciblage : bouclier de 8 %. |
| Mira | Fin de vague : +7 or × rang. |
| Élya | +1 niveau effectif de boutique tant qu’elle est déployée. |

Les soutiens agissent uniquement pendant les vagues, ne ressuscitent pas de tourelle et ne produisent rien depuis la réserve. Les boucliers absorbent les dégâts avant les PV et plafonnent à 30 % des PV max. Le Nexus ne dépasse jamais 100 PV.

Les bonus de chance cumulés sont plafonnés à +2 niveaux de boutique ; le niveau effectif ne dépasse pas 6. Ils modifient les probabilités réelles, sans ajouter de gardien verrouillé au tirage. L’étiquette Boutique +1/+2 et la fenêtre de probabilités présentent cet effet.

## Emplacements

Les huit bonus apparaissent chacun une fois, dans une permutation déterminée par le code de partie. Ce flux est indépendant de la boutique. Un bonus reste attaché à son emplacement pendant toute la run.

| Bonus | Effet si occupé |
|---|---|
| Puissance | +10 % aux dégâts des attaques principales et compétences. |
| Cadence | Recharge écoulée 10 % plus vite. |
| Portée | +10 % de portée d’attaque. |
| Vitalité | +15 % de PV max. Quitter cet emplacement peut retirer les PV excédentaires. |
| Revenu | +3 or en fin de vague. |
| Chance | +1 niveau effectif de boutique, sous les plafonds ci-dessus. |
| Régénération | Rend 5 % des PV max toutes les 4 s. |
| Protection | Ajoute 8 % des PV max en bouclier toutes les 4 s, sous le plafond de 30 %. |

Les revenus sont versés une seule fois en fin de vague ; déplacer une tourelle ne génère pas d’or. Les bonus de combat affectent uniquement l’occupant.

## Boutique et départ automatique

La boutique est renouvelée gratuitement après chaque vague. Le cadenas conserve les offres et leur état d’achat, sans avancer le flux aléatoire de boutique. Le rafraîchissement automatique évité n’est pas transformé en relance gratuite à stocker. L’augment Fortune continue de donner ses relances manuelles ; deux relances manuelles gratuites sont disponibles au début.

La préparation dure 8 secondes, à partir du premier achat puis entre les vagues. Le départ est suspendu pendant la pause, une fiche ou un choix d’augment ; après validation du pouvoir, un délai complet commence. Les choix d’augment gardent une description courte et des détails dépliables.

## Présentation et vérification

Orage : nuage bleu et gouttes ; Volt : éclair doré anguleux. Les nouveaux SVG sont dessinés localement et réutilisés dans boutique, collection et terrain. Les halos et étoiles du moteur distinguent les rangs. Les synergies affichent nom et statut ; les doublons n’ajoutent pas de gardien distinct.

41 tests Node et deux suites Edge : parcours complet, navigation à 320/390/430 px, run accélérée jusqu’à la défaite, combos, puis 10 scénarios ciblés sur les retours. Résultats et captures dans `audit/`.

Limites : équilibrage initial, sprites statiques animés par le moteur existant, pas encore d’animation dédiée à la destruction, sauvegarde à la préparation uniquement. Le classique conserve ses règles précédentes pour comparaison. Les règles portent la version `elemental-tower-chaos-0.8.0` ; les reprises 0.7 sont incompatibles, le carnet de résultats 0.7 reste lisible.
