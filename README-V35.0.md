# Elemental Tower — V35.0

Base : archive fournie `Elemental_Tower_V34.9(3).zip`. Lancer `LANCER-LE-JEU.cmd` (Node.js 24 recommandé), puis http://127.0.0.1:4198/meta/index.html.

## Joueur
- Accueil : retour de « Un nouveau départ. Mille combinaisons. », courte narration, quêtes regroupées sans boutons « À faire » redondants.
- Combat : rôle détaillé masqué tant que le gardien n'est pas sélectionné ; nom, rang, familles, PV et bouclier restent visibles.
- Mode Infini : capacité initiale de 3 gardiens sur 8 emplacements libres. Toucher le bouton Nexus (à côté de Réserve) pour acheter une place supplémentaire. Prix successifs : 40, 80, 150, 280, 500 or. Achat uniquement entre les vagues ; les déplacements, échanges et fusions restent possibles sans nouvel achat lorsqu'ils n'ajoutent pas de gardien déployé. Niveau de rareté de boutique inchangé ; détail accessible dans la fenêtre Nexus. +35 or au démarrage (145 de base, 165 avec Étincelle).
- Sylve : bonus de portée remplacé en Infini par +20 % de soins de compétence et de poison à 2, +40 % à 4. Toute l'équipe bénéficie du bonus, y compris les clones ; les soins du Nexus et la régénération des cases ne sont pas amplifiés. Emblèmes pris en compte.
- Tanks hybrides : Givre 200 → 420 PV à 1★, Ronce 280 → 440 PV à 1★. Leurs mécaniques de gel et de poison, leurs familles, leurs sprites et leurs spécialisations de rang restent inchangés. Aucun nouveau gardien ajouté.
- Les anciens checkpoints sans capacité enregistrée gardent leur capacité maximale et sont signalés assistés pour ne pas comparer leur économie à celle des nouvelles parties. Nouveau fichier de classement local.

## Validation
- 197/197 tests Node (192 historiques + 5 nouveaux).
- 13 contrôles ciblés Chromium avec modules et CSS réels, transport hors réseau, assets non chargés.
- Test moteur Chromium isolé : soin 18 → 21,6 PV (+20 %), coefficient poison ×1,2. Achat 40 or, sauvegarde et reprise à 4 places / 960 or.
- Trois départs avec Étincelle (graines 3501, 3502, 3503) : 3 gardiens achetés et déployés, vague 1 franchie en 8,2–8,4 s, Nexus 100/100, solde 106–107 or.
- Le navigateur refuse la navigation HTTP/HTTPS dans cet environnement (`ERR_BLOCKED_BY_ADMINISTRATOR`) même avec interception des fichiers locaux. Pas de validation visuelle complète avec assets, ni sur appareil physique. Les captures de la fixture ne représentent pas les illustrations du jeu.
- Équilibrage après la vague 1, effets des paliers élevés et ergonomie complète : playtests requis. Tutoriel, audio, écran de chargement, nouveaux sprites/gardiens complets : non réalisés (lot suivant).
- Aucune publication GitHub ou Cloudflare. La V34.9 d'origine reste intacte. Pour préparer les fichiers de l'ancien hébergement, `npm run prepare:hosting` copie `meta/` dans `hosting/public/meta/` ; ne pas confondre préparation et déploiement.
