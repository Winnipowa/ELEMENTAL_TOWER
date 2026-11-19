# Elemental Tower 0.28 — Compétences progressives et interface lisible

[Jouer](https://elemental-tower-playtest.winnipowa.chatgpt.site) · [Atelier interactif](https://elemental-tower-playtest.winnipowa.chatgpt.site/meta/balance.html) · [Matrice familles / classes / sorts](docs/MATRICE-GARDIENS-0.28.md) · [Notice de reprise](docs/REPRISE-COLLEGUE-0.28.md)

## Changements

- Les actions de la tourelle sélectionnée se placent dans la ligne d’actions de la réserve, avec un bouton de fermeture. Elles ne recouvrent plus le terrain. Le cadre du jeu garde ses dimensions pendant la sélection.
- Les neuf familles restent visibles, Écho inclus, avec leur nombre de gardiens et les paliers éclairés. Sur écran court avec carte centrée, elles utilisent la marge à droite. Un clic montre le palier actuel, les paliers débloqués et le suivant grisé. Le plus haut palier remplace les précédents.
- Chaque offre trop chère affiche une icône et la quantité d’or manquante. Le bouton se réactive quand l’or et la capacité de réserve le permettent.
- 37 profils partagés par le combat, les fiches et la matrice : cibles et effets progressent de 1★ à 5★. Le givre commun gèle une cible à 1★ et quatre à 5★, plus longtemps ; Noctis ajoute ralentissement après le gel et fragilité aux autres éléments. Les boss conservent une limite de 0,35 s de gel et une résistance temporaire.
- Autres identités : humidité qui amplifie la foudre, marques de fragilité, soins et impulsions de mana, cadence des alliés, poisons à propagation distincte, zones de feu renforcées, recul et échos de compétence. Les ricochets électriques restent réservés aux tirs de foudre ; les autres projectiles conservent leur élément.
- Les boucliers de toutes sources se cumulent, jusqu’à 100 % des PV max de la cible. La barre blanche montre le surplus ; sauvegarde et reprise acceptent les valeurs au-delà de l’ancien plafond de 30 %. Les boucliers se réinitialisent entre les vagues et les survivantes récupèrent leurs PV.
- Les tirs normaux ont un son court de 35 ms, volume faible et limite globale d’environ huit sons par seconde. Le réglage de son est respecté.
- Les éliminations rapportent +1 or tous les 15 niveaux, plafonné à +4 or ; les boss gagnent +3 par palier, plafonné à +12. Pas de double paiement d’un ennemi. Les coûts et gains de fin de vague restent inchangés.
- Quatre boutons de navigation assortis au bleu galaxie et à l’or, avec icônes dédiées Jouer / Gardiens / Boutique / Classement.

## Tableau de travail

L’atelier affiche les 37 gardiens, leurs deux familles, classe, rareté, sort, effets à 1★ et 5★ et statistiques. Filtres par famille, classe et rareté, couverture des quatre raretés et export JSON. Le lien est disponible dans Gardiens. `npm run export:balance` génère aussi la matrice Markdown et `game-data/balance-0.28.json` (185 rangs).

Points ouverts : distinguer davantage certains bonus de famille encore identiques (Aurore/Souffle, Sylve/Marée), mesurer les combinaisons de contrôles/fragilités et la nouvelle économie en parties réelles. La version implémente ces interactions ; elle ne prétend pas à un équilibrage définitif.

## Développement et vérification

Node.js 24 minimum. `npm start` puis http://127.0.0.1:4187/meta/index.html. `npm ci --ignore-scripts` pour installer Playwright, puis `npm test` et `npm run test:browser` avec PLAYWRIGHT_PATH pointant sur `node_modules/playwright/index.mjs` et Edge installé.

Après modification des runtimes : `npm run build:catalog`, puis `npm run export:balance`. Les profils de compétences sont dans `meta/engine/guardian-profiles.js`, leur application dans `scripts/experience28-runtime.inc.js`. Le script de génération conserve le moteur intégré ; ne pas le supprimer.

114 tests unitaires/API et 171 contrôles navigateur (21 suites) validés. Les contrôles navigateur incluent trois tailles mobiles, les vrais achats 2★/3★, les 37 compétences à 1★ et 5★, les boucliers empilés et repris, les dégâts élémentaires, le son borné et désactivé, les paliers et les filtres de l’atelier. Rapports dans `audit/`. Tests desktop avec formats mobiles simulés, sans prétention de validation sur téléphone physique.

L’hébergement public complet est dans `hosting/`. `npm run prepare:hosting` copie les assets partagés, puis installer/construire dans `hosting/`. Le classement public utilise D1 ; le serveur local utilise SQLite dans `server-data/` ignoré par Git. Les sauvegardes, étoiles et cosmétiques restent locaux au navigateur. Aucun paiement réel n’est intégré.

Les règles 0.27 non modifiées sont conservées : fusion automatique uniquement si réserve pleine et copie identique du même rang ; terrain immuable pendant la vague ; morts définitives ; aucun cadeau en attente ; boss toutes les cinq vagues, dégâts Nexus de 5 à 25 maximum.
