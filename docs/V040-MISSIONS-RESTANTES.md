# V40 — Missions restantes avant le MVP

État au 16 décembre 2026 : 51 missions faites, 20 ouvertes, plus la mission de stabilité **ET-063** isolée ci-dessous, soit 51 sur 72 (71 %).

**Aucune nouvelle fonctionnalité avant les retours de playtest.** Les valeurs économiques restent provisoires. Une mission se ferme quand son critère est vérifié, pas quand le code existe.

## À valider par le playtest (code présent)

| Mission | Se ferme quand | Validation |
|---|---|---|
| ET-010 Partie complète | Combats, fusions, boss, économie et reprise sans anomalie sur une partie de 50 vagues ou plus | Robin et Warwi, chacun une partie |
| ET-026 Accueil | Jouer, quêtes, Pass et boutique trouvés sans aide | Warwi |
| ET-027 Quêtes et Pass | Récompenses réclamées une seule fois ; états compris ; seuils acceptés | Warwi, puis accord de Robin sur les seuils |
| ET-025 Visuels des cartes | L'aperçu correspond au terrain joué | Warwi |
| ET-047 Cosmétiques | Bannière achetée, équipée et vue dans le classement ; prix acceptés | Warwi, sur le Web |
| ET-031 Lisibilité du combat | Or, vague, Nexus et vies lisibles en combat chargé sur téléphone | Warwi, vague 60 ou plus |
| ET-048 Cohérence visuelle | Aucun écran jugé hors style ; migration technique complète reportée | Robin |
| ET-054 Poison | Utile contre les boss sans dominer les autres équipes | Parties comparées au-delà de la vague 100 |
| ET-062 Recette sur téléphone | Vague 150 atteinte ; images par seconde, chaleur et mémoire relevées | Téléphone Android, puis iPhone |

## À mesurer sur téléphone réel

| Mission | Se ferme quand | Validation |
|---|---|---|
| ET-032 Fluidité | 30 images par seconde ou plus pendant 30 minutes au-delà de la vague 80 | Mesure sur Android et iPhone |

## En attente d'une décision de Robin et Warwi

| Mission | Décision attendue |
|---|---|
| MON-001 Classement et assistance | Classer ou non les parties avec résurrection ou bonus ; nombre maximal de résurrections |
| MON-006 Gardiens et packs | Contenu et prix |
| ET-019 Déblocage des gardiens | Catalogue de départ et taux de monnaie. Reste aussi à suivre les achats en Cristaux côté serveur |
| ET-028 Monnaies | Noms, prix et taux |
| ET-023 Retrait des âmes | Compensation, ou absence de compensation |
| ET-038 Musique | Univers sonore et morceaux définitifs |

## Dépend du serveur en ligne

| Mission | Se ferme quand |
|---|---|
| ET-059 Compte joueur | Créé, retrouvé sur un second appareil, puis supprimé, avec le serveur en ligne. Mise en ligne non autorisée à ce jour |

## Reportées après le lancement

| Mission | Raison |
|---|---|
| MON-008 Tirelire et pass quotidien | Nouvelle fonctionnalité, suspendue |
| ET-018 Doubles familles des légendaires | Aucun blocage constaté |
| ET-061 Nouveaux gardiens résistants | Nouveau contenu, suspendu |

## ET-063 — Stabilité sur très longue durée

**Priorité P1. Bloque la sortie commerciale, pas le playtest.**

- **Constat :** Edge et Chrome 159 ferment l'onglet (`0xc0000005`) après environ 6 heures de combat simulé cumulées. Présent avant la consolidation. Jamais observé en partie réelle.
- **Écarté :** manque de mémoire, compilation JavaScript, animations, mise en page, masques et filtres, sélecteurs `:has()`.
- **Inconnu :** la cause exacte, l'effet d'un rechargement, le comportement dans les applications Android et iOS.
- **Protection actuelle :** la partie est sauvegardée entre les vagues.

Se ferme quand :

1. la cause est trouvée ou un contournement sûr est mesuré ;
2. 30 tours du test de reproduction passent sans plantage, contre 5 à 11 aujourd'hui ;
3. `npm test` et `npm run test:v40` passent ;
4. une session de 2 heures à ×4 passe sur un téléphone Android et un iPhone.
