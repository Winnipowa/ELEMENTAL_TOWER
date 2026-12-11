# Elemental Tower V34.9

Base V34.8 intacte, port 4197 et base de scores locale distincte `scores-v349.sqlite`.

## Interface
- Collection Gardiens : 9 filtres, maximum 2 familles ; les correspondances exactes figurent avant les gardiens correspondant à une seule des deux. Rareté, rôle, conditions de déblocage conservés. Les gardiens apparaissent dans toutes leurs familles dans l'onglet Familles, y compris les affiliations secondaires. Réinitialisation du filtre. En combat, les détails d'une famille proposent aussi un comparateur des membres, avec état plateau, réserve, disponible ou à débloquer. Les correspondances ne prétendent pas classer les DPS.
- Quêtes existantes : intitulés explicites et objectifs chiffrés. Trois nouvelles quêtes : vaincre 20 boss (quotidienne), posséder 10 000 or en une partie (quotidienne), gagner 100 000 or en combat au cours de la semaine. Trois quêtes sur l'accueil pour le conserver compact, les cinq quotidiennes sont dans Quêtes. L'or est la monnaie de combat ; les étoiles de jeu et premium restent distinctes. Les compteurs boss et or de combat sont enregistrés aux éliminations et fins de vague, et le pic de solde est suivi dans le HUD. Les objectifs sont consolidés à la fin/suspension d'une partie ; pas d'achat de progression via les packs. Les anciennes sauvegardes initialisent les nouveaux compteurs à zéro, sans rétroactivité. Les doublons de résultats sont ignorés, et les compteurs cumulés sont calculés par différence lors de la reprise. Les prix et objectifs demeurent des hypothèses de test.

## Combat
- Renforcement progressif des PV des ennemis après la vague 40, supplémentaire à celui de V34.8 : multiplicateur 1 + min(1,2 ; 0,008 × (vague−40)) + min(2 ; 0,012 × max(0,vague−100)), sans modifier les 40 premières vagues. À 65 : ×1,20 ; à 99 : ×1,472 ; à 125 : ×1,98. Ce multiplicateur concerne les boss et les ennemis ordinaires ; les dégâts des sapeurs augmentent progressivement jusqu'à +65 % (fonction partagée). La limite de relances gratuites stockées est de 8 en fin de vague. Pas de changement des revenus de base ou de la courbe de bouclier anti-spawn-kill, pour éviter de cumuler des modifications non mesurées. Les élites restent soumises aux règles de siège existantes.
- Notification « Ennemi −1 PV » supprimée ; accélération plateau vide conservée.
- Profondeur : suppression de déclencheurs de contexte d'empilement des trois calques et correction de l'ancre verticale des ennemis (boss +20 unités, élite +13, ordinaire +7). Test de profondeur calculée positif, mais validation visuelle réelle nécessaire. Les sprites des sentinelles de V34.7 sont conservés, pas de nouvelle refonte artistique.
- Aqua : aucun bug d'immortalité reproduit à rang 1 sans soutien. Deux sapeurs retirent chacun 58 PV (200 → 142 → 84), puis la tourelle meurt. Aucun changement artificiel de ses PV. La situation du joueur avec sa composition exacte reste à reproduire.

## Tests
- `npm test` : 192/192 (188 existants + 4 nouveaux : filtre, quêtes, migration, Aqua).
- `python tests/v349-browser.py` : 13/13 contrôles sur fixture Chromium avec données et API simulées ; sélection, liste des 37, quêtes, deux sapeurs, destruction, profondeur, absence de notification, comparateur en combat. Le serveur Node local a répondu HTTP 200 via curl, mais la navigation Chromium réelle est bloquée par l'environnement (`ERR_BLOCKED_BY_ADMINISTRATOR`). Assets externes non chargés dans la fixture, sauf les sentinelles intégrées par la fixture. Le test ne constitue pas une recette artistique complète.
- `python tests/v349-balance.py --baseline <ZIP V34.8>` : campagne interrompue par le délai de l'environnement après 17/20 simulations ; 10 scénarios V34.9 et 7 scénarios V34.8 disponibles dans `balance-partial.log`. Toutes les vagues simulées ont été franchies. Exemples comparables (mêmes graines, compositions 5 étoiles) :

| Composition | Vague | Durée V34.8 → V34.9 | Nexus V34.8 → V34.9 | Gardiens survivants |
|---|---:|---:|---:|---:|
| Légendaire | 40 | 20,75 → 20,75 s | 100 → 100 | 8 → 8 |
| Légendaire | 65 | 30,35 → 37,25 s | 100 → 100 | 8 → 7 |
| Légendaire | 99 | 38,40 → 55,85 s | 100 → 100 | 7 → 5 |
| Légendaire | 125 | 52,65 → 99,80 s | 83 → 33 | 5 → 2 |
| Légendaire | 150 | 85,15 → 85,15 s | 36 → 56 | 8 → 8 |
| Mixte | 65 | 35,45 → 45,80 s | 100 → 75 | 8 → 7 |

Ces scénarios ne sont pas des parties complètes. Difficulté non uniforme, notamment à 150. L'augmentation du nombre d'ennemis simultanés peut dégrader les performances. Pas de test smartphone physique. Aucun changement GitHub, Google Sheet ou hébergement public.
