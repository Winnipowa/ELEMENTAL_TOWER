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


---

## Historique des versions précédentes

# Elemental Tower 0.24 — Accueil, collection et réserve

Jouer sans compte : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Menus

- Nouvel accueil : sanctuaire bleu galaxie, Luma mise en avant, bouton Jouer/Reprendre, record, classement et compagnon cosmétique. Suppression d’Options de partie et du message « Tous les gardiens sont découverts ».
- Collection sur trois colonnes. Trois onglets séparés : Gardiens, Familles, Classes. Aucune recherche, aucun sélecteur de rang épinglé.
- Fiche : grande illustration, cinq miniatures 1★–5★ sélectionnables, compétence, statistiques, passif, synergies. La sélection change le visuel et les chiffres, sans modifier une unité réelle.
- Boutique sur trois colonnes : quatre âmes, trois cartes et huit bannières. Deux cosmétiques de départ gratuits, treize achats avec les étoiles du jeu. Six bannières nouvelles, deux bannières redessinées en SVG. Images entières, prix et équipement persistants. Aucun gardien ni bonus de puissance vendu.
- Icône trophée ajoutée au classement. Édition du pseudo uniquement dans le profil, sans sous-menu ; synchronisation des anciens scores et identifiant # conservés.

## Règles d’inventaire définitives

- Achats, ventes et fusions dans la réserve autorisés pendant les vagues comme entre les vagues.
- À l’achat, une copie identique de même rang fusionne avec une copie de la réserve, même si la réserve a encore de la place. Les fusions en cascade restent dans la réserve, avec un maximum de 5★.
- Si la réserve est pleine et qu’aucune copie du même rang ne peut fusionner, achat refusé sans débit.
- Pendant une vague, aucune action d’inventaire ne déplace, retire, vend ou fusionne une tourelle du terrain. Les changements de PV et destructions dus au combat restent normaux.
- Entre les vagues, modifier le terrain nécessite une action explicite du joueur. Acheter ou recevoir un cadeau ne déploie ni ne renforce automatiquement une tourelle du terrain.
- Les copies offertes et rémanences conservent leur file d’attente si la réserve ne peut les accueillir.

## Combat

- Recommencer dans la pause : ferme la partie courante, compte les vagues déjà franchies comme un abandon et ouvre une nouvelle session. Les étoiles déjà créditées ne sont pas payées deux fois.
- Rareté des tourelles déployées : fond du cartouche coloré en gris, bleu, violet ou or, plus lettre et bordure. Les étoiles indiquent toujours le rang, séparément de la rareté.
- Correction du défilement des augments pour garder tous les boutons accessibles, et du léger chevauchement causé par les nouveaux cadres.

## Vérification

103 tests unitaires/API et 138 contrôles navigateur passent. Vérification sur 320, 390 et 430 px, scènes de combat, terrain verrouillé, fusions de réserve, redémarrage, identité et menus.
Le contrôle public est consigné dans audit/public-smoke.json. Les tests à données synthétiques s’exécutent uniquement en local, sans ajouter de faux scores au classement public.

## Développement

Node 24 ou supérieur. Depuis ce dossier : npm start, puis http://127.0.0.1:4187.
Après modification du moteur ou des scripts d’injection : npm run build:catalog.
Vérifications : npm test ; npm run test:browser (Playwright avec Edge, PLAYWRIGHT_PATH si installé ailleurs).
Le serveur de développement conserve son classement local dans server-data ; il n’écrit pas dans le classement public.

Le classement publié utilise Cloudflare D1 et une identité anonyme par navigateur. Collection, étoiles et cosmétiques restent enregistrés localement sur cet appareil. Aucun paiement réel n’est intégré.
Les cartes de cette version sont des apparences du même parcours, sans variation de placement ou d’équilibrage.
Les versions précédentes sont conservées séparément. README-0.23.0.md décrit la version précédente ; ses anciennes règles d’inventaire sont remplacées par celles ci-dessus.


---

## Historique des retours antérieurs

