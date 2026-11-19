# Audit des retours — 0.9.0

## Réalisation

| Retour | Réponse dans le jeu |
|---|---|
| Réserve toujours visible | Huit cases affichées en permanence, compteur sans bouton de repli. |
| Familles sous les noms | Terrain, réserve, boutique et collection. |
| Volt, Orage et Mira trop simples | Quinze sprites peints transparents : cinq vrais rangs par gardien. Les anciennes icônes SVG ne sont plus utilisées pour ces gardiens. |
| Tourelles économiques introuvables | Mira marquée par son revenu dans la boutique, sur le terrain, en réserve et en collection ; fiche de soutien et bouton d’information permanent sur les revenus. |
| Taux de rareté visibles | Commun, Rare, Épique, Légendaire : taux effectifs directement dans la boutique. |
| 15 secondes entre les vagues | Compteur, lancement automatique, barre de préparation et reprise alignés sur 15 secondes en Infini. |
| Vie du Nexus en bas | Barre permanente et PV sur 100 au-dessus du panneau inférieur. |
| Descriptions d’augments explicites | Résumés chiffrés calculés depuis les mêmes règles que les effets, avec cumul et plafonds réels. |
| Plus de statistiques finales | Huit mesures immédiatement à la fin du combat, puis seize dans le bilan ; conservation dans le carnet. |
| Dépenser l’or accumulé | Forge payante proposant trois augments et prix progressif. |

## Économie de la forge

Un augment coûte `120 + 80n + 20n²` or. Paiement uniquement à la validation ; aucune déduction pour afficher les propositions. Une annulation conserve ces propositions. Les caps existants restent appliqués, les trois choix sont distincts. Un choix gratuit de vague invalide les propositions payantes mises de côté afin de ne pas conserver de pouvoir devenu plafonné.

La forge fonctionne en préparation, avec une tourelle déployée, à condition que la partie soit active et non en pause. Pendant un choix, le départ automatique est suspendu. Après achat, un délai de préparation complet de 15 secondes commence. Limite technique : 1 000 achats par run ; le prix, les augments et l’or sont locaux à la run.

Mira reste Rare : aucune apparition forcée ni faux taux n’a été ajouté. Son bonus vaut 7 or × rang par vague, depuis le terrain uniquement. Les emplacements Revenu donnent 3 or s’ils sont occupés. Le total affiché est celui de la composition déployée.

## Mesures du bilan

Les dégâts comptent les PV effectivement retirés, sans surdommages et sans double comptage des compétences ou explosions imbriquées. L’or obtenu inclut récompenses de vague, éliminations, soutiens et reventes ; l’or dépensé inclut achats de gardiens, relances payantes et forge. Le capital initial n’est pas présenté comme de l’or gagné.

Les soins comptent les PV réellement restaurés ; les boucliers comptent les points effectivement ajoutés, sous le plafond. Les valeurs traversent le pont moteur/interface avec validation numérique et une liste de champs autorisés, puis sont conservées dans le carnet.

Les reprises 0.8 sont migrées en mémoire avant sauvegarde 0.9. Aucun coût d’augment ni historique de dégâts n’est inventé. Le bilan distingue les mesures partielles après cette migration. Les métriques des versions 0.9 persistent à la reprise.

## Contrôles

- 46 tests Node : règles existantes, prix progressifs, résumés chiffrés et plafonds, validation/migration des reprises, conservation des statistiques.
- 43 contrôles navigateur dans trois suites : parcours complet, partie accélérée jusqu’à défaite avec statistiques réelles, défense, soutiens, forge, annulation/reprise, dépenses, quinze sprites distincts et bilan.
- Contrôle des formats portrait de 320, 390 et 430 pixels ; familles séparées des prix, réserve et Nexus visibles.
- Captures et rapports JSON dans `audit/`. Les scénarios contrôlés de forge et de bilan sont explicitement des fixtures ; la suite générale vérifie également une run calculée jusqu’à la défaite.

## Limites

L’équilibrage des prix, des soins et des combos demande encore des parties humaines. Les quinze nouveaux sprites sont statiques, animés par le flottement et les effets du moteur ; il ne s’agit pas encore d’animations dessinées image par image. Sur les petits écrans très courts, afficher simultanément réserve, boutique et probabilités réduit la hauteur du terrain. Aucun compte, paiement réel ou application native n’a été ajouté.
