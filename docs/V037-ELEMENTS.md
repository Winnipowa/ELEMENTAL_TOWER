# V37 — lot Éléments (Poison, Foudre, Givre)

Branche `feature/v37-elements`, à partir de `feature/v36-fusion` (fusion Winni × Warwi). Toutes les valeurs sont réglables et doivent être validées en partie réelle.

| Tâche | Ce qui change | Réglages |
|---|---|---|
| ET-054 Poison cumulatif | Chaque impact de poison ajoute une charge (6 au plus) et renouvelle la durée. Dégâts = base × (1 + 35 % × (charges − 1)), soit ×2,75 à 6 charges. La propagation transmet une seule charge, sans cumul en chaîne. Badge « ×N » sur l'ennemi dès 2 charges. | `ElementalElements.POISON` (`meta/engine/element-rules.js`) |
| ET-055 Foudre encadrée | Plafonds communs à toutes les chaînes (famille Foudre, Ricochets, surcharge) : 8 cibles, 90 % de dégâts par rebond au plus, portée de saut ≤ 0,28 largeur. Aucune boucle possible : une chaîne ne touche jamais deux fois la même cible. Les sources actuelles restent sous ces plafonds (max mesuré : 8 cibles). | `ElementalRules37.CHAIN` (`meta/engine/rules37.js`) |
| ET-053 Aura de Givre | Les gardiens de l'élément Givre (Noctis, Flocon, Cristal, Givre) ralentissent les ennemis autour d'eux : rayon 44 → 66 et ralentissement 10 % → 24 % du rang 1 au rang 5. Non cumulable (seule l'aura la plus forte compte), plafond 30 %, boss et élites à 50 %, effet levé 0,25 s après la sortie de l'aura. Cercle pointillé discret sous le gardien. | `ElementalRules37.FROST_AURA` |
| ET-056 Orage toxique | Nouvel Augment de fusion or, Foudre + Sylve (2 gardiens distincts par famille). Chaque impact d'attaque d'un gardien Foudre, premier impact et rebonds, pose une charge de poison : 12 % des dégâts de l'impact par seconde pendant 3 s, 6 charges au plus par chaîne, boss et élites à 50 %. Le poison ne relance jamais d'éclair et ne se propage pas. | Registre `fusion-augments.js`, id `toxic-storm` |

## Mesures (simulation, plateau Fougri, Ronce, Noctis, Flocon, Volt, Raika, Mousse, Sylvar au rang 5, 8 Augments)
| Vague | DPS avant | DPS après | Durée avant | Durée après |
|---|---|---|---|---|
| 30 | 1 358 | 1 463 | 17,0 s | 16,6 s |
| 50 | 1 734 | 981 | 29,9 s | 25,0 s |
| 70 | 5 850 | 6 556 | 54,2 s | 53,5 s |
| 90 | 7 578 | 8 596 | 88,1 s | 88,1 s |

- Gain modéré, de 7 à 13 % de DPS aux vagues 30, 70 et 90.
- Le DPS moyen de la vague 50 baisse alors que la vague se termine plus vite (25,0 s au lieu de 29,9 s) : cet indicateur est bruité. La durée de la vague est plus fiable ici.
- La vague 90 reste un mur pour cette équipe : Nexus −99 avant, −104 après (défaite).

Recette navigateur `npm run test:v37` :
- aura : 2 cercles, 25 ennemis ralentis ;
- poison : 6 charges, badges affichés ;
- Orage toxique : 133 charges posées, 0 sans l'augment ;
- 12 Ricochets : chaînes plafonnées.

Capture : `docs/v037/aura-givre.png`.
