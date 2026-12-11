# Audit après intégration de la V34.9 dans la V33 — 4 décembre 2026

## Intégration

- Archive appliquée : `Elemental_Tower_V34.9_Mise_a_jour_depuis_V33.zip` (Drive), par-dessus la branche V33 (96af594).
  - 112 fichiers nouveaux ou modifiés, aucun supprimé, comme le prévoit le LIRE-MOI.
- Branches : `feature/v034-9` et `feature/v033-playtest-regularisation` @ 74968ac.
- **Moteur reproductible** : trois modifications avaient été faites directement dans le moteur compilé, sans leurs sources. Elles sont maintenant reportées dans `defense-runtime`, `economy-runtime` et `v344-runtime` :
  - le plafond de 8 relances gratuites ;
  - les compteurs d'or des quêtes ;
  - un renfort V34.4.

  `npm run build:catalog` redonne le moteur livré à l'octet près, ainsi que le catalogue et les terrains livrés.
- Le dossier Drive contient aussi un dossier `Elemental_Tower_V35.1`, encore partiel. Il n'est pas intégré.

## Tests relancés

- `npm test` : **192/192**.
- Tests Python du collègue (Chromium local, module Playwright Python installé) :

| Résultat | Tests |
|---|---|
| Verts | V34.9, V34.8 (navigateur et régression combat), V34.7, V34.5, V34.3 (régression combat), V34.2, V34.1 (visuel) |
| Périmés | V34.1, V34.3 et V34.4 (navigateur) : ils cherchent le mode Expédition, retiré en V34.5, et le bouton de crédit test, déplacé en V34.6 |
| À vérifier | V34.6 : un seul contrôle échoue, « boss de la vague 5 : 5 PV », peut-être à cause de la protection au portail de la V34.8 |

- Suites navigateur Node historiques : **25 sur 29 à adapter**.
  - 19 bloquent au lancement d'une partie : depuis la V34.5, Jouer ouvre d'abord le choix de la carte et de l'âme.
  - 3 dépassent leur délai sur l'accueil, refait en V34.1.
  - ux32 et meta32 vérifient des textes et des cartes modifiés depuis par la V34.x.
  - family30 : erreur de syntaxe dans la suite elle-même, après 17 contrôles réussis.
  - Aucune exception JavaScript du jeu n'a été relevée.
- Les rapports V34.x reposent sur des pages de test hors réseau, sans ressources graphiques. Il n'y a eu ni navigation HTTP réelle, ni test sur téléphone.

## Google Sheet

- 40 statuts mis à jour avec la version et la preuve (colonne H).
- 4 tâches ajoutées : ET-059 (compte), ET-060 (écran de chargement), ET-061 (1 ou 2 gardiens résistants), ET-062 (recette V34.9).
- Bilan : 36 tâches faites sur 71, 14 en cours, 21 à faire.
