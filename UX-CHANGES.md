# UX-02 — Moins d’informations, une action évidente

Livraison 0.7.1-ux.1, 15 novembre 2026. Les versions précédentes restent disponibles séparément.

## Accueil et navigation

- Trois onglets : Jouer, Gardiens, Sanctuaire.
- Un bouton Jouer lance directement le mode infini ; une reprise existante devient l’action principale.
- Mode classique, code de partie et décor sont dans les options facultatives.
- Carnet et paramètres restent accessibles dans l’en-tête ; les objectifs sont dans le carnet.
- Suppression du bandeau technique permanent, des informations répétées et des fonctionnalités commerciales inactives dans le parcours principal.

## Combat

- Informations permanentes limitées à la vague, la vie, l’or et la pause.
- Retrait des bonus détaillés et des probabilités de l’affichage permanent. Le bouton Équipe ouvre les synergies ; Boutique ouvre les probabilités.
- La réserve vide est repliée, mais peut être ouverte manuellement. Elle s’ouvre dès qu’un gardien y attend.
- Le premier achat est placé automatiquement sur le premier emplacement. Le coût et le gardien restent ceux du tirage ; le joueur peut le déplacer avant la vague.
- Les achats suivants sont sélectionnés en réserve. Les cercles libres et copies compatibles sont signalés ; une indication courte explique la prochaine action.
- Quand un gardien est sélectionné, ses actions Détails, Vendre et retour en réserve restent disponibles.
- Pendant la vague, le bouton de lancement disparaît et le terrain reste verrouillé conformément aux règles.
- Le menu de pause regroupe Continuer, son, aide et Sauver/quitter. Le son choisi est conservé localement.
- L’écran de fin propose une seule action principale vers le résultat. Le bandeau extérieur ne reste plus au-dessus du jeu.

## Pouvoirs et fiches

Chaque pouvoir affiche son nom et un bénéfice bref. Les chiffres, contreparties et plafonds restent accessibles par « Chiffres et limites ». La contrepartie de dégâts du Prisme est également visible dans la phrase principale.

La collection affiche portrait, nom et classe. Recherche visible ; filtres repliés. Les fiches séparent rôle/compétence des statistiques et évolutions détaillées.

Résultats et carnet présentent d’abord le score. Composition, pouvoirs, code de partie, export et réinitialisation sont secondaires et dépliables.

## Contrôles exécutés

- 37 tests automatisés des règles, catalogues, sauvegardes et résultats.
- Navigation dans Edge aux largeurs 320, 390 et 430 px.
- Accueil et trois choix de pouvoirs testés à 320 × 568 : bouton Jouer dans la fenêtre et boutons de choix d’au moins 44 px de haut visibles sans défilement.
- Ouverture directe à froid des missions et du sanctuaire.
- Lancement direct depuis l’accueil, premier placement automatique et placement du deuxième gardien par une touche sur le terrain.
- Fusion contrôlée par achat d’une copie, indication de fusion, sélection visuelle et touche sur la copie compatible. Cette fixture garantit seulement la présence d’une copie pour tester le geste ; elle ne modifie pas les tirages du jeu.
- Vie visible en permanence, réserve vide repliée et absence du bouton Synergies dupliqué en haut.
- Sauver et reprendre depuis le menu de pause : conservation de l’équipe, de la boutique, des ressources, des pouvoirs et des états RNG. Vérification du son coupé après reprise.
- Réexécution des contrôles de combos, des frontières infinies et d’une défaite réellement calculée, puis persistance du record.
- Aucune erreur JavaScript ou ressource manquante dans la campagne finale.

Ces vérifications ne remplacent pas des essais avec des nouveaux joueurs sur téléphone physique. La compréhension sans aide, les gestes de glisser-déposer et toutes les technologies d’assistance restent à éprouver.

## Code et compatibilité

`simple-views.js` et `simple-ui.css` définissent les menus. `simple-runtime.inc.js` et `simple-combat.css` définissent la couche de combat. `sync-ux.mjs` insère cette couche dans le build HTML après le runtime Chaos.

L’identifiant des règles et les clés de progression restent ceux de Chaos 0.7. Utiliser la même adresse et le même navigateur pour retrouver les sauvegardes. Fermer l’ancien serveur avant de démarrer cette version sur son port habituel.

La simplification ne change ni les probabilités, ni les statistiques, ni les effets des pouvoirs. Elle change le déroulement des premiers achats et la présentation des informations ; ce parcours doit maintenant être évalué avec de vrais joueurs.
