# Reprise du projet — version 0.28, 19 novembre 2026

Version publique : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Démarrer le jeu localement

Node.js 24 minimum. Le serveur du jeu et son classement local utilisent uniquement les modules intégrés de Node.

```sh
git pull --ff-only origin main
npm start
```

Ouvrir http://127.0.0.1:4187/meta/index.html. Le classement local utilise server-data/scores.sqlite, ignoré par Git. Les sauvegardes de partie et cosmétiques restent dans le navigateur. HOST et PORT permettent de changer l’écoute du serveur.

## Où intervenir

- `meta/engine/elemental-tower.html` : moteur intégré et catalogue embarqué. Les couches runtime sont injectées par les scripts de synchronisation.
- `scripts/*-runtime.inc.js` : règles et interactions de combat. `recovery-runtime.inc.js` gère achats, fusions contraintes, mort définitive et verrouillage du terrain pendant les vagues. `fixes23-runtime.inc.js` finalise notamment la disponibilité et le prix des offres.
- `meta/engine/chaos-rules.js` : vagues infinies, ennemis, boss et augments. `defense-rules.js` : PV, supports et bonus 5★. `galaxy-rules.js` : étoiles et coûts de boutique.
- `meta/data/roster-0.25.json` et `taxonomy-0.23.json` : distribution des 37 gardiens, 9 familles et classes. `catalog.integrated.json` est généré.
- `meta/app.js`, `roster23.js` et les autres modules `meta/` : interface, collection, boutique cosmétique, progression, classement et profils.
- `meta/art/galaxy/` : 185 portraits 1★–5★ prêts à afficher ; `meta/art/enemies/` : monstres. Les sources et rapports d’export restent fournis dans `art-sources-*` et `ART-*`. Certains anciens scripts d’export mentionnent des chemins de génération propres au PC d’origine : utiliser les sources locales correspondantes avant de les relancer.
- `scripts/score-service.mjs` : API de classement locale SQLite. `hosting/worker/score-api.ts` : API publique D1. Le wrapper hébergé complet est dans `hosting/`.

Après modification des règles/runtime du moteur :

```sh
npm run build:catalog
npm test
```

Les synchronisations s’appliquent au moteur intégré existant : conserver ce fichier source dans Git et inspecter le diff après génération.

Pour les tests navigateur, installer les dépendances avec `npm ci --ignore-scripts`. Les suites actuelles utilisent Playwright et Microsoft Edge installé (`channel: msedge`). Elles utilisent PLAYWRIGHT_PATH pour localiser Playwright ; le régler sur le chemin absolu de `node_modules/playwright/index.mjs`, puis exécuter `npm run test:browser`. Les tests ouvrent leurs propres serveurs sur des ports locaux isolés. Ce sont des tests desktop avec formats mobiles simulés, pas une validation sur téléphone physique.

## Hébergement public

`hosting/` contient le code source exact du wrapper publié, ses dépendances verrouillées, le schéma et les migrations D1. Les assets du jeu sont partagés depuis la racine, sans duplication dans Git : `npm run prepare:hosting`, puis `cd hosting`, `npm ci --ignore-scripts` et `npm run build`.

Le projet Sites existant et sa configuration sont conservés dans `hosting/.openai/hosting.json`. `PUBLICATION-0.28.json` identifie la version déjà publiée. Aucun jeton, fichier .env, base de joueurs ou état de session n’est inclus. La publication d’une nouvelle version demande les accès habituels à l’hébergement.

## Règles récentes à conserver

- Réserve de 8 cases (2×4), boutique toujours visible. Achats, reventes et fusions en réserve possibles pendant les vagues ; aucune modification des tourelles déployées pendant le combat.
- Fusion automatique uniquement si la réserve est pleine et si la copie entrante correspond au même gardien et au même rang. Une place libre conserve les copies séparées ; aucun déploiement automatique.
- Une tourelle détruite est perdue définitivement. Pas de retour en réserve ni de cadeau en attente. Les survivantes récupèrent leurs PV en fin de vague.
- 5★ renforcées selon le rôle, boss toutes les 5 vagues, dégâts au Nexus de 5 à 25 maximum. Voir README et RETOURS-0.27.md pour les valeurs.
- La boutique hors combat vend des cosmétiques. Les tours se débloquent en jouant. L’or de combat et la monnaie durable sont séparés.

## État de vérification

La version publiée a passé 114 tests unitaires/API et les contrôles navigateur décrits dans le README, plus le contrôle public sans compte. Rapports dans `audit/`. Le classement local de test reste séparé du classement public. Le dépôt conserve aussi les documents de conception historiques : ils décrivent parfois d’anciennes propositions (PvP, 12 vagues, etc.). Le README actuel et les règles 0.27 font foi pour le jeu livré.

## Travail sur les compétences 0.28

Voir [la matrice](MATRICE-GARDIENS-0.28.md) et l’atelier `/meta/balance.html`. `meta/engine/guardian-profiles.js` définit les 37 profils, et `scripts/experience28-runtime.inc.js` les applique. Modifier ces sources puis `npm run build:catalog` et `npm run export:balance`. Les boucliers se cumulent avec un plafond de 100 % des PV max ; les gains d’ennemis progressent tous les 15 niveaux.
