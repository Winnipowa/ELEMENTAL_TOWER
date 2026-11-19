# Elemental Tower — 0.12.0

## Lancer

Décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Fermer le serveur de la version précédente auparavant. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

Prototype web mobile portrait local. Les versions précédentes sont conservées séparément.

## Interface stable

- Boutique et réserve toujours ouvertes pendant la préparation et les combats. Aucun bouton de repli.
- Hauteur du panneau fixe : la carte ne change plus de taille quand une vague commence.
- Réserve conservée en deux lignes de quatre, noms, familles et étoiles visibles.
- Synergies compactes sur le terrain : nom et progression. Défilement horizontal si nécessaire, détail au toucher.
- Vie du Nexus directement sur son cristal. Lancement immédiat regroupé avec les commandes ; départ automatique toujours à 15 secondes.
- Taux de rareté, cadenas, relance et paliers de boutique conservés. Le résumé des revenus est accessible par le bouton d’information de la boutique.

## Éléments et combats

Les projectiles normaux ont une silhouette et une couleur propres : étoiles célestes, feuilles, gouttes, flammes, brume, cristaux, croissants. Seuls Raïka, Volt et Orage produisent des arcs électriques. L’augment **Ricochets élémentaires** conserve l’élément du tireur à chaque rebond.

| Gardien | Effet ajouté au mode infini |
|---|---|
| Noctis | Attaques : ralentissement 20 % / 0,7 s. Compétence : gel 1,1 s, boss 0,35 s ; résistance 2,5 s après dégel. |
| Brume | Attaques : ralentissement 35 % / 1,2 s. Compétence : nappe de rayon 44, 3 secondes. |
| Fougri | Poison végétal : 18 % des dégâts de base par seconde, 4 secondes ; propagation à deux voisins dans un rayon de 42, puissance 75 %, deux générations au maximum. |
| Solis | Compétence : sol brûlant de rayon 34, 3,5 secondes. Brûlure : 22 % des dégâts de base par seconde, persiste 1,5 seconde après sortie. |

Les zones sont limitées à une de chaque type par lanceur, huit au maximum. Les poisons et brûlures retiennent la puissance la plus forte ; ils ne s’empilent pas sans limite. Les effets mécaniques fonctionnent aussi en animations réduites. Les descriptions figurent dans les fiches de combat. Ces ajouts demandent encore des essais d’équilibrage sur de longues parties.

Les PV des tourelles survivantes et de la réserve sont restaurés au début de chaque vague. Les soins et boucliers restent déclenchés par les compétences et limités aux alliés proches. Les sanctuaires, évolutions 1★–5★, achats 2★/3★ et forge sont conservés.

## Vérification et sources

`npm test` : 58 contrôles. `npm run test:browser` : 68 contrôles dans Edge, dont dimensions stables à 320, 390 et 430 px, cohérence élémentaire, gel, poison et zones. Les rapports et captures sont dans `audit/`. Playwright doit être installé pour relancer les contrôles navigateur.

`npm run build:catalog` synchronise les sources de moteur et régénère le catalogue. Les nouvelles règles sont dans `meta/engine/element-rules.js`, l’intégration dans `scripts/element-runtime.inc.js`, l’interface dans `scripts/persistent-ui.inc.js` et `meta/engine/persistent-combat.css`.

Les sauvegardes de préparation 0.10 et 0.11 sont compatibles et migrées sans modifier le fichier source. Les anciennes versions restent dans les ZIP précédents. Les références et documents fournis servent de contexte de conception ; les demandes du chat déterminent les modifications.
