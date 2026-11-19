# Elemental Tower 0.22 — Correctifs de combat et d’interface

Jouer : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Retours corrigés

- Achats 1★, 2★ et 3★ et cadeaux : même règle de fusion. Uniquement entre les vagues, plateau plein, même gardien et même rang, jusqu’à 5★. Aucune fusion en combat, y compris manuelle ou dans la réserve. Les achats pendant une vague rejoignent une place libre de la réserve ; sinon ils sont refusés sans débiter l’or.
- Forge des possibles : livraison des copies avant rendu, sans effet différé attaché à une ancienne case. Les cadeaux peuvent fusionner selon la même règle ; une réserve pleine conserve le reliquat dans une liste Cadeaux visible et consultable. Les copies sont livrées dès qu’une place se libère, sans doublon.
- Familles : ordre fixe et nœuds conservés tant que les compteurs ne changent pas. Aucun tri ou remplacement à chaque tir.
- Panneau de sélection placé au-dessus des familles et des augments ; contrôles aux formats 320, 390 et 430 px.
- Nexus 6 : 15 % Commun, 40 % Rare, 30 % Épique et 15 % Légendaire. Valeurs utilisées pour l’affichage et les tirages réels ; les cartes déjà proposées ne sont pas redistribuées.
- Forge renommée Augment. Les achats Augment et Étoiles sont voisins au-dessus de la réserve. Les taux restent regroupés sous la boutique.
- Âme agrandie, avec taille minimale de 28 px même sur petit écran.
- Boss : 2 × 1,12^(numéro du boss − 1), arrondi au supérieur, maximum 20 PV par boss au Nexus ; le boss de la vague 56 retire 9 PV. Les ennemis ordinaires retirent toujours 1 PV.
- La pause donne accès à Gardiens · collection : liste des 22 tourelles, rôles, familles, statistiques de base et compétences, sans quitter ni faire avancer la partie.

## Validation

97 tests de règles/API et 132 contrôles navigateur réussis. Les huit contrôles spécifiques à ces retours sont dans audit/fixes22-results.json. Validation publique : accueil, version corrigée, classement et vraie vague, sans erreur JavaScript ni ressource manquante. Les tests n’ajoutent pas de scores fictifs au classement public.

Source hébergée : commit c9695e4b78e3623d255945a43dd27b1cfbdb2b7a. L’ancienne 0.21 reste conservée séparément. Les reprises, la collection et le classement existants sont conservés.

## Lancer localement

Node.js 24 ou plus récent, puis LANCER-LE-JEU.cmd ou npm start. Ouvrir http://127.0.0.1:4187/meta/index.html. Les scores locaux sont dans server-data/scores.sqlite ; la version publique conserve ses scores dans D1. La progression de collection et les cosmétiques restent liés au navigateur.

Les fonctionnalités précédentes et les sources des visuels sont détaillées dans README-0.21.0.md. Aucun visuel n’a été régénéré pour ce correctif.
