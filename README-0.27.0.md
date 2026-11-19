# Elemental Tower 0.27 — Achats étoilés, puissance 5★ et progression

Jouer : https://elemental-tower-playtest.winnipowa.chatgpt.site

**Pour reprendre le projet : [notice pour le collègue](docs/REPRISE-COLLEGUE-0.27.md).** Depuis la racine, Node.js 24+, `npm start`, puis http://127.0.0.1:4187/meta/index.html. La documentation de conception antérieure reste dans `docs/` ; les valeurs actuelles sont celles de cette version.

## Achats et fusions

Le bouton d’achat utilise désormais un seul état pour son prix réel, sa disponibilité, sa teinte et son indication de fusion. Le prix correspond au rang proposé : une 2★ coûte deux copies 1★ et une 3★ en coûte quatre. Une réserve pleine accepte l’achat si elle contient une copie identique du même rang, jusqu’à 4★. Le prix et l’or manquant sont explicités dans l’infobulle.

Avec une place libre, les copies restent séparées. Réserve pleine : seule la copie entrante fusionne avec une copie identique du même rang, sans cascade ni fusion de doublons sans rapport. Sans correspondance ou sans assez d’or, l’achat est refusé sans débit. Les fusions et achats en réserve restent possibles pendant les vagues ; ils ne modifient jamais les tourelles du terrain.

## Gardiens 5★

Tous reçoivent, en plus de leur progression habituelle par étoile : dégâts d’attaques et de sorts +35 %, cadence +25 % et PV +35 %. Leur spécialité renforce certains de ces bonus : spécialistes dégâts +60 % au lieu de +35 %, spécialistes cadence +50 % au lieu de +25 %, tanks PV +65 % au lieu de +35 % et boucliers +40 %, dégâts continus +60 %, soins +45 %, contrôles +35 %. Ces valeurs sont utilisées par les combats et les fiches de statistiques. Les rangs 1★ à 4★ ne changent pas.

## Ennemis et boss

- La composante exponentielle des PV commence après la vague 12 à +5 % par vague (anciennement +9,5 % après la vague 8). Le socle et la progression linéaire de chaque type sont conservés. Les PV restent bornés et croissants.
- Les dégâts de sapeurs continuent de progresser, mais gagnent 2 points par vague après la vague 12, contre 4 auparavant. Leur ciblage, leur limite de deux attaquants au contact et la récupération après destruction sont conservés.
- Un boss aux vagues 5, 10, 15, 20, 25, 30… Il retire respectivement 5, 10, 15, 20 puis 25 PV au Nexus, avec un plafond permanent de 25 PV. Un ennemi ordinaire retire toujours 1 PV.
- L’alternance visuelle des deux boss et le compte à rebours suivent cette cadence. Les choix d’augments gardent leur cadence indépendante.

## Vérification

108 tests unitaires/API et 158 contrôles navigateur sur 20 suites. Les nouveaux tests effectuent de vrais clics et touchers sur les offres 2★ et 3★ au prix exact, en préparation et en combat, réserve pleine. Ils vérifient l’absence de mutation du terrain, le refus pour manque d’or, les places libres, les dégâts et la cadence réels des 5★, les fuites de boss et les dégâts de sapeurs. Les contrôles publics sont consignés dans audit/public-smoke.json. Aucun faux score n’est injecté dans le classement public.

## Développement

37 gardiens, 9 familles, 185 portraits et boutique cosmétique conservés. Pas de nouveau visuel généré. Node 24. npm start : http://127.0.0.1:4187. Après modification des runtimes : npm run build:catalog. Tests : npm test et npm run test:browser (Playwright / Edge).

Le classement publié utilise D1. Les sauvegardes, étoiles, déblocages et cosmétiques restent locaux à cet appareil. Les morts restent définitives et aucune copie offerte n’est mise en attente. Les survivantes récupèrent leurs PV en fin de vague. Aucun paiement réel n’est intégré. README-0.26.0.md documente les règles précédentes ; les valeurs remplacées ici font foi.
