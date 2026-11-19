# Elemental Tower — 0.17.0 · Cartes, augments et assauts

## Lancer

Fermer le serveur de l’ancienne version, décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

## Cartes et probabilités

- Boutique : **prix en haut à gauche**, **étoiles sans fond en haut à droite**, portrait plus grand au centre, nom et famille dessous, rareté en bas. Une fusion disponible est signalée par un contour doré et un nom accessible, sans couvrir la rareté par une étiquette.
- Réserve : portrait agrandi à gauche, nom et famille à droite, rareté en haut à gauche et étoiles sans fond en haut à droite. Les huit cases en deux lignes de quatre sont conservées.
- Le cadrage de chaque sprite tient compte de ses marges transparentes. Les cent illustrations gardent leur fichier et leur dessin ; seul le cadrage SVG des cartes est resserré. Les gardiens du terrain gardent leur taille et leurs socles.
- Les noms **Commun, Rare, Épique, Légendaire** et leurs taux se suivent à gauche. Les chances **1★ / 2★ / 3★** sont alignées à droite, sur la même ligne. Les petits écrans utilisent une taille de texte adaptée, sans abréger les noms.

## Augments de raretés mélangées

Le choix final de l’utilisateur est appliqué : les trois propositions peuvent avoir des raretés différentes. Tirage par proposition : **55 % Argent, 35 % Or, 10 % Prismatique**, parmi les raretés encore admissibles. Un même augment ne peut pas apparaître deux fois dans un choix. Plusieurs propositions peuvent appartenir à la même rareté : il n’est pas garanti d’avoir une de chaque.

La rareté est affichée en clair, avec bordure et fond distincts. La fiche de choix présente seulement un **résumé court chiffré**. La description complète est repliée dans **Détails**, y compris dans la bibliothèque. Les probabilités s’appliquent aussi à la forge payante. Les plafonds de niveaux et les préférences liées à l’équipe restent respectés ; les poids sont renormalisés si une rareté n’a plus de candidat admissible.

Les augments possédaient déjà un classement Argent/Or/Prismatique dans leurs données ; la 0.17 rend ce classement visible et l’utilise réellement pour pondérer les propositions. Leurs effets de base ne sont pas modifiés.

## Mana ralentie

Gain de base réduit de **25 à 8 mana par impact réussi**. Un tir simple donne 8, deux impacts donnent 16, trois impacts donnent 24. Les bonus de cycle de Source arcanique et des passifs personnels restent distincts. Les compétences et dégâts périodiques ne génèrent pas de mana de tir. Maximum 100, une compétence automatique au plus par cycle, sans conservation du surplus. Les tanks gardent leur charge passive de 9 mana/s en combat.

## Sapeurs qui assiègent une tourelle

Un sapeur avance jusqu’à rencontrer une tourelle vivante à portée d’attaque (85 unités), puis **s’arrête et garde cette cible jusqu’à sa destruction**. S’il y a plusieurs cibles lors du premier contact, il choisit la plus proche. Il ne change pas de cible pour un tank ou une nouvelle tourelle plus proche.

Après destruction, il choisit une autre tourelle à portée ; sinon il reprend le chemin. Le temps entre deux attaques reste de 1,2 s. Si sa cible est retirée, il peut reprendre la marche. Le gel et la pause continuent de suspendre ses actions. Les monstres ordinaires conservent leur déplacement vers le Nexus.

Cette règle remplace la priorité des sapeurs aux tanks de la 0.15 : Bastion et Égide restent très résistants et protègent leurs voisins, mais doivent être placés de façon à devenir le premier obstacle sur la route.

## Validation

**66 tests Node et 92 contrôles navigateur** passent dans Edge. Contrôles sur 320 × 568, 390 × 844 et 430 × 844 : portrait contenu, prix/étoiles aux coins, étoiles transparentes, libellés complets, ligne de taux sans débordement, augments courts de raretés mélangées, sapeur immobile jusqu’à destruction puis reprise de route. La distribution 55/35/10 est contrôlée sur dix mille choix déterministes, avec plafonds et absence de doublons.

Captures et rapports dans `audit/`. `npm test` lance les règles ; `npm run test:browser` nécessite Playwright ; `npm run build:catalog` synchronise le moteur. Les limites de cadrage sont dans `meta/data/portrait-bounds.json`, mesurées par `scripts/inspect-portrait-bounds.mjs`. La présentation est dans `scripts/cards-runtime.inc.js` et `meta/engine/cards-combat.css` ; les raretés sont configurées dans `meta/engine/chaos-rules.js`.

Les sauvegardes 0.16 sont compatibles. Les versions précédentes sont conservées séparément. Les vingt gardiens, cent évolutions, boucliers blancs, cadenas explicite, économie réduite et dix-huit secondes de préparation restent disponibles. Les nouvelles cadences de mana et la résistance face aux assauts demandent encore des essais sur des parties longues.
