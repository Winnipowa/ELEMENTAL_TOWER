# Elemental Tower — 0.11.0 · Combat et lisibilité

Prototype jouable basé sur la version 0.10. Les versions précédentes sont conservées séparément.

## Lancer

1. Décompresser le ZIP et fermer le serveur de l’ancienne version.
2. Double-cliquer sur **LANCER-LE-JEU.cmd**, garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4187/meta/index.html**, puis **Jouer**.

Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`. Ne pas ouvrir directement le HTML. Le livrable reste un prototype web portrait local, pas une application native Android/iOS.

## Nouveautés

- **Réserve permanente en deux lignes de quatre** : portrait, nom, famille et étoiles séparés, cases plus grandes et adaptées au toucher.
- **Ricochets électriques** : arcs brisés avec cœur clair, halo, ramifications et décalage entre les sauts. Les effets suivent les cibles réellement touchées.
- **Six monstres peints** dans la direction artistique des gardiens : diablotin, rapide, colosse, sapeur et deux silhouettes de boss. Les chiffres de combat et chemins restent inchangés par les nouveaux dessins.
- **PV des tourelles survivantes restaurés à 100 % au début de chaque vague**, conformément au choix de l’utilisateur. Cela concerne aussi la réserve. Aucune tourelle détruite ne revient. Les boucliers repartent de zéro.
- **Soins et boucliers au déclenchement des compétences**, dans une zone autour du lanceur ; plus de soins automatiques des plantes toutes les quatre secondes sur une cible quelconque de la carte.
- Boutique repliée pendant les vagues pour laisser de la place au terrain ; **Ouvrir la boutique** permet de la consulter et d’acheter en réserve sans arrêter le combat. Elle est ouverte pendant la préparation.
- Noms et étoiles regroupés sur le terrain, icônes redondantes retirées, annonce de vague déplacée en haut et menu de pause couvrant correctement l’écran.

La préparation reste à 15 secondes. Luma reste l’égérie. Les 70 évolutions, les sanctuaires, la forge d’augments et les paliers payants 2★/3★ sont conservés.

## Comprendre les soutiens

La mana se charge en attaquant. À **100 mana**, la compétence peut se lancer. Une fois la compétence exécutée, le soutien affecte les tourelles dans un **rayon de 150 unités**, y compris le lanceur. Sélectionner un soutien sur le terrain affiche son cercle vert de portée ; la fiche décrit les valeurs.

| Gardien | Effet à chaque compétence |
|---|---|
| Mousse | Rend 9 % des PV max à chaque tourelle à portée. |
| Néma, Fougri | Rendent 6 % des PV max à chaque tourelle à portée. |
| Solis | Ajoute un bouclier de 10 % des PV max à chaque tourelle à portée. |
| Brume | Ajoute un bouclier de 8 % des PV max à chaque tourelle à portée. |

Le Nexus récupère **1 PV** lors d’une compétence de Mousse, Néma ou Fougri **seulement s’il est dans cette même zone**. Les emplacements proches du Nexus sont donc utiles aux soigneurs. Les soins plafonnent aux PV max ; les boucliers plafonnent à 30 % des PV max. Les cibles hors portée ne reçoivent rien.

Une compétence de soutien peut se déclencher à mana pleine même sans cible ennemie, si un allié proche a besoin du soin ou du bouclier. Elle ne consomme sa mana qu’en se lançant. Les effets offensifs existants de la compétence sont conservés lorsqu’une cible ennemie est disponible. L’écho de compétence continue de dupliquer les dégâts ; il ne duplique pas le soin.

Les bonus d’emplacement **Régénération** et **Protection** conservent leur fonctionnement périodique propre. Ils sont distincts des compétences des gardiens. Mira conserve son revenu de fin de vague et Élya son bonus de boutique.

La restauration gratuite en début de vague n’est pas comptée comme un soin dans le bilan. Les statistiques de soins, boucliers et mana comptent les effets réellement appliqués.

## Sauvegardes

Les reprises 0.10, 0.9 et 0.8 restent compatibles. Or, stock, rangs, paliers, augments et résultats sont préservés. Une blessure peut encore être visible pendant la préparation reprise ; les survivants récupèrent tous leurs PV au lancement de la vague. La sauvegarde reste prise à la préparation : quitter pendant une vague reprend depuis ce point.

Les sauvegardes dépendent du navigateur et de l’adresse utilisée ; changer de port crée un autre espace. Aucun compte, achat en argent réel ou classement serveur.

## Sources et vérifications

Nouvelles sources : `scripts/battle-runtime.inc.js`, `scripts/vivid-fx.inc.js`, `scripts/sync-battle.mjs`, `meta/engine/battle-combat.css`. Reconstruire avec `npm run build:catalog` après modification ; ne pas modifier uniquement la copie injectée dans le HTML.

`npm test` : **54 tests Node**. `npm run test:browser` : **65 contrôles navigateur**, après installation des dépendances de développement et de Microsoft Edge. Rapports et captures dans `audit/`, dont `battle-reserve-2x4.png`, `battle-monstres.png` et `battle-ricochets.png`.

Les monstres ont été générés avec **image_gen intégré**, sans CLI/API de secours. Prompt et provenance : **ART-ENEMIES-0.11.json**. Source PNG : `art-sources-0.11/enemies-atlas.png`. Six sprites WebP avec transparence : `meta/art/enemies/`. `scripts/export-enemies.mjs` permet de les réexporter depuis l’atlas local.

Les modifications de PV et de soutien concernent le mode Infini. Le classique conserve ses règles antérieures ; les visuels et améliorations d’interface s’y appliquent également. Les chiffres de soin et la difficulté restent à équilibrer en jouant. Les anciens README et audits décrivent les étapes précédentes ; ce README et **RETOURS-0.11.md** font référence pour cette livraison.
