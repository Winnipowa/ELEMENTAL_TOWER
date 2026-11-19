# Elemental Tower 0.26 — Morts définitives, fusions contraintes et pertes de PV

Jouer : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Règles de cette version

- Une tourelle détruite est définitivement retirée du terrain. Elle ne revient pas en réserve, ne crée pas de rémanence et ne rapporte pas d’or de remplacement. Les survivantes récupèrent toujours leurs PV en fin de vague.
- Les copies offertes sont reçues immédiatement si la réserve peut les accueillir. Réserve pleine avec une copie identique de même rang : une fusion permet de recevoir le cadeau. Sans place ni fusion compatible, la copie est perdue. Aucune copie n’attend d’être livrée ultérieurement.
- Les anciennes files de copies et rémanences sont ignorées à la reprise, sans modifier l’objet sauvegardé passé en entrée. Les nouvelles sauvegardes ne contiennent plus ces files. La progression du compteur de l’augment Forge reste conservée ; elle n’est pas une copie en attente.
- Une fusion automatique n’a lieu que si une copie entrante ne peut occuper une case libre de la réserve. Avec une place libre, même deux copies identiques restent séparées. Réserve pleine : seule la copie entrante fusionne avec une copie identique de même rang, sans cascade ni fusion de doublons sans rapport. Sans correspondance ou au rang maximal, l’achat est refusé sans débit.
- Les fusions manuelles en réserve restent autorisées à tout moment. Les tourelles du terrain restent verrouillées pendant une vague ; entre les vagues, seules les actions explicites du joueur modifient leur déploiement.

## Retour visuel sur les dégâts

Un segment rouge représentant les PV perdus se détache et monte brièvement de la barre de vie du Nexus et des tourelles, puis disparaît en 0,55 s. Le Nexus affiche aussi la quantité perdue. Les effets ne changent pas la taille du terrain et ne capturent aucun clic. Douze segments maximum sont conservés simultanément. Les animations réduites sont respectées.
Les soins, une nouvelle partie et la reprise d’un Nexus blessé ne produisent pas de faux effet de dégâts.

## Vérification

105 tests unitaires/API et 152 contrôles navigateur sur 19 suites. Couverture des cases libres et pleines pour les achats 1★, 2★ et 3★ en préparation et en combat, cadeaux immédiats/perdus, mort réelle sous un sapeur, fin de vague, anciennes sauvegardes, absence de remboursement et animation des dégâts.
Le contrôle public sans compte est consigné dans audit/public-smoke.json. Aucun faux score n’est injecté dans le classement public.

## Développement

37 gardiens, 9 familles, 185 portraits et la boutique cosmétique de la 0.25 conservés. Aucun nouveau visuel généré pour cette version ; l’effet de dégâts est réalisé en CSS.
Node 24. npm start sert le jeu sur http://127.0.0.1:4187. Après modification du moteur ou des scripts runtime : npm run build:catalog. Tests : npm test et npm run test:browser (Playwright / Edge).
Le classement publié utilise D1. Les sauvegardes de partie, étoiles, déblocages et cosmétiques restent locaux à cet appareil ; les files de récompenses différées sont supprimées. Aucun paiement réel n’est intégré.
README-0.25.0.md décrit la version précédente. Ses règles de copies offertes et de fusions automatiques sont remplacées par celles ci-dessus.
