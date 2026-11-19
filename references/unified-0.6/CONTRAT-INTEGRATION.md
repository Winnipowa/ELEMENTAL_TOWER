# Contrat d’intégration — UNIFIED-01

## Responsabilités

**Moteur du collègue :** achats, offres, économie temporaire, unités, fusions, réserve, placement, combat, compétences, synergies, augments et issue de la partie. Les règles de combat du fichier V0.17 fourni sont conservées.

**Interface :** présentation du catalogue, navigation, lancement de l’expédition, paramètres, affichage des résultats, carnet et objectifs locaux. Elle n’accorde pas de récompense de puissance ou de droit commercial.

## Catalogue

`scripts/build-catalog.mjs` extrait les JSON et images embarqués dans le build moteur. Les identifiants sont directement ceux du moteur, sans préfixe `demo-` dans le parcours réel. Le catalogue d’origine à trois personnages reste disponible pour les tests hérités, mais n’alimente plus le jeu réel.

Les familles sont des identités de composition, pas des traductions automatiques des couleurs : Aéri conserve par exemple sa famille Aurore, et Raïka appartient à Foudre **et** Écho. Les filtres et le Codex prennent en charge cette double appartenance.

## Démarrage

L’interface transmet `gamebridge=1`, l’identifiant unique de session, les gardiens admissibles, l’origine du parent et le réglage d’animation réduite. Elle attend `elemental-tower:ready` et vérifie la version de règles et la collection effectivement chargée.

Le build courant n’accepte qu’Aurore comme destination jouable. Les autres régions ne sont pas présentées comme des combats implémentés.

Le délai maximal de réponse initiale est de 12 secondes. Absence du fichier, incompatibilité et absence de réponse produisent une erreur récupérable. La fermeture restaure l’accès à l’interface.

## Résultat

Le moteur émet `elemental-tower:run-completed` avec l’identifiant de session, la version de règles, l’issue, le nombre de vagues, la durée et la composition finale. Le connecteur contrôle la fenêtre émettrice, l’origine exacte, la session et les bornes des données.

Le joueur voit d’abord l’écran de fin du moteur, puis choisit « Voir les résultats ». Le même résultat ne peut pas être délivré deux fois. Quitter avant la fin produit un abandon ; quitter une session déjà terminée conserve son résultat.

## Stockage local

- Carnet : `elemental-tower.integrated.career.v1`.
- État auxiliaire de l’interface intégrée : `elemental-tower.integrated.meta.v1`.
- Préférences : clé existante dédiée `elemental-tower.meta-preferences.v1`.
- Les anciennes sauvegardes de démonstration et V0.9 ne sont ni migrées ni remplacées.

Le carnet retient les 200 dernières sessions. Ses statistiques et objectifs portent sur cette fenêtre. Les résultats simulés, les erreurs de chargement et les doublons ne sont pas comptabilisés. Une sauvegarde inconnue/corrompue ou un conflit entre onglets bloque l’écriture ; une erreur de quota conserve le dernier état enregistré.

Ces résultats restent modifiables sur l’appareil : ils ne constituent pas une preuve serveur. Un futur classement ou achat demandera un contrat distinct et une vérification côté serveur.
