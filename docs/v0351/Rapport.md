# Elemental Tower — V35.1

Base : V35.0. Lancer `LANCER-LE-JEU.cmd`, puis http://127.0.0.1:4199/meta/index.html.

## Emplacements individuels
- Trois cases centrales gratuites au départ (S3, S4, S5), cinq cases verrouillées avec cadenas et prix directement sur le terrain, sur les trois géométries de carte.
- Toucher une case verrouillée entre deux vagues pour acheter précisément cette case. Prix progressifs (identiques pour toutes les cases encore verrouillées) : 40, 80, 150, 280, 500 or ; total 1050 or pour huit cases. L'achat ne place pas automatiquement de gardien. Glisser sur une case verrouillée refuse le déplacement sans facturer. Aucun double achat, achat en combat, pendant une pause, pendant un choix d'augment ou sans fonds.
- Une case achetée reste ouverte jusqu'à la fin de la partie, même si le gardien est retiré, vendu ou détruit. Le bonus propre à cette case est conservé. Le bouton Nexus continue d'afficher les probabilités de boutique ; son indicateur affiche le nombre de cases ouvertes et le prochain prix. Le bonus initial de 35 or de la V35.0, les tanks et Sylve sont conservés.
- Sauvegarde des indices de cases (et non seulement du nombre). Migration V35.0 : conserve la capacité déjà payée et tous les gardiens déployés, puis complète les cases libres centrales. Checkpoints plus anciens : huit cases ouvertes et partie assistée.

## Validation
- 200/200 tests Node (197 précédents + 3 nouveaux). Les trois anciens tests de quota restent des tests de compatibilité des fonctions historiques, non des tests de comportement V35.1.
- 20/20 contrôles Chromium ciblés : achat réel au clic, prix, blocage des déplacements, fonds insuffisants, sauvegarde, achat doublon, combat/pause, case vide ouverte. Transport hors réseau avec assets non chargés.
- Test de reprise : la case S1 achetée reste ouverte, les cases S2 et S6–8 restent verrouillées ; solde 960 or après achat de 40. Sylve +20 % confirmé.
- Trois simulations de départ avec 3 gardiens placés sur les cases centrales : vague 1 franchie, Nexus 100/100, 10,4–11,3 s. Les prix et la difficulté sur la durée restent à tester.
- Les assets complets et le rendu sur téléphone réel n'ont pas été validés. Pas de nouveau tutoriel, son ou autre fonctionnalité dans cette correction ciblée. Pas de push GitHub ni de déploiement public. V35.0 intacte.
