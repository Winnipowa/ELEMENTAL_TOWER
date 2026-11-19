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
