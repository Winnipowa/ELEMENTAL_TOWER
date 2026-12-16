# V40 — Consolidation du MVP Web (16 décembre 2026)

Branche `codex/v40-consolidation`. Ce document applique les décisions du [15 décembre](V040-PLAYTEST-15-12.md). Aucune publication, aucun paiement réel, aucune compilation mobile.

**Tous les noms, prix, seuils et récompenses ci-dessous sont provisoires.** Ils sont regroupés dans trois fichiers : `meta/currencies40.js`, `meta/progress40.js` et `meta/engine/combat40.js`.

## Écarts constatés et corrigés

| Mission | Constat | Nature | Correction | Preuve |
|---|---|---|---|---|
| ET-051 | Chances de rareté absentes de la forge | Présent mais masqué | Affichées dans toutes les fenêtres d'augments, calculées comme le tirage réel | `consolidation40-browser` : écart de 1 point au plus sur 6 000 tirages |
| MON-004 | Boutons de vitesse absents | Perdu | ×1 gratuit, ×2 et ×4 Premium | `consolidation40-browser` |
| MON-002 | Vagues automatiques | Jamais développé | Bouton AUTO, Premium, désactivable | `consolidation40-browser` |
| MON-003 | La résurrection rejouait la vague perdue | Règle changée le 15/12 | Nexus à 100 PV, vague perdue passée sans récompense, préparation de 30 s | Perdue vague 23, reprise avant la 24 |
| ET-054 | Poison bloqué à ×6 | Règle à revoir | Plafond de 6 à 18 selon le rang, Sylve et la vague | 6 au départ, 9 au rang 5, 17 en fin de partie |
| ET-043 à 045 | Record local affiché, classement vide | Défaut | Voir « Classement » | `score`, `worker40`, `consolidation40-app` |
| ET-027 | Missions de fusion 4★ et 5★ | Jamais développé | Deux missions de progression | `v341` |
| Écho | Tourelles Écho « sans augment » | Pas un défaut | Bonus de la famille Écho (2 gardiens Écho différents ou Emblème). Silhouettes redessinées et expliquées | 0 silhouette sans la famille, 21 avec elle |

### Classement

Deux causes : l'écran ne montrait que la carte sélectionnée, et un score refusé bloquait l'envoi de tous les suivants. Le record de 213 vagues venait d'une partie assistée, jamais envoyée ; les 269 070 points venaient d'une autre partie, de 26 vagues.

- Une ligne par partie valide, toutes cartes réunies par défaut, filtre par carte.
- Nom, bannière et icône figés au moment de la partie.
- Dépassements affichés pendant le combat, places gagnées à la fin.
- Parties assistées conservées dans l'historique, hors classement pour l'instant (`RANKING_RULES.assistedRanked`).
- Repères d'entraînement dans un onglet séparé, jamais mêlés aux joueurs.

## Ajouts

- **Sorts** : The Floor is Lava, acheté en or, lancé à la main. 6 s, 5 % des PV max par seconde (1 % pour boss et élites), recharge 20 s, 3 charges au plus. Prix : 150 + 4 par vague + 75 par charge déjà achetée.
- **Boutique de combat** : sorts, forge d'augments, bonus par publicité simulée (1 augment et 3 fois 2 relances par partie).
- **Monnaies** : Or ✦ (partie en cours), Fragments ★ (gratuits, permanents), Cristaux astraux ❖ (premium).
- **Gardiens** : gratuits à la vague indiquée, ou plus tôt contre 200 + 25 × vague Fragments, ou 40 + 5 × vague Cristaux. Neuf packs élémentaires à −25 % sur les gardiens manquants.
- **Publicité hors combat** : 40 Fragments, 5 fois par jour, simulée.
- **Bannières** : aperçu sur le profil et dans le classement avant achat.
- **Maîtrises** : 9 défis et un par gardien, de 1 à 5 étoiles. Récompenses 30, 60, 100, 160, 250 Fragments.
- **Musique** : quatre ambiances (accueil, vagues 1–50, 51–100, 101+), volume, coupure, reprise. Générées par le code, à remplacer par de vrais morceaux (`src` dans `meta/music40.js`).
- **Écrans** : accueil, quêtes, collection, boutique et classement refaits pour smartphone.

Les simulations portent la mention « simulée » et disparaissent quand `ETCommerce40.release` est actif.

## Âmes

Retirées du jeu, de la boutique et du Pass. Les sauvegardes sont conservées : les âmes possédées restent inscrites dans `legacySouls` et un message l'annonce. Aucune compensation versée tant qu'elle n'est pas décidée. Le Pass donne deux bannières à la place, aux paliers 5 et 10.

## Vérifications

- `npm test` : 242 sur 242.
- `npm run test:v40` : les 10 suites navigateur passent, lancées une par une.
- La recette V40 rejoue un lot quand le navigateur plante, et affiche le nombre de plantages (voir « Limites connues »).
- Images par seconde, même machine avec processeur ralenti, une mesure par vague :

| Vague | Avant | Maintenant |
|---|---|---|
| 80 | – | 34 |
| 100 | 35 | 31 |
| 150 | – | 28 |
| 200 | 35 | 35 |

## Limites connues

- **Plantage du navigateur sur très longue durée.** Edge et Chrome 159 ferment l'onglet (`0xc0000005`) après environ 6 heures de combat simulé cumulées, soit peut-être 1 h 30 à ×4 sans recharger la page. Présent avant la consolidation. Ce n'est ni une erreur JavaScript, ni un manque de mémoire ; animations, mises en page, masques et compilation JavaScript ont été écartés un par un. Cause exacte inconnue. La partie est sauvegardée entre les vagues.
- Le serveur vérifie la plausibilité d'un score, il ne rejoue pas la partie.
- Le serveur ne vérifie pas qu'une bannière ou une icône affichée est possédée.
- Les achats de gardiens et de packs en Cristaux sont tenus sur l'appareil : le portefeuille du serveur ne les connaît pas encore. À traiter avant tout paiement réel.
- Après une résurrection, la vague perdue compte dans la meilleure vague atteinte.
- La migration `hosting/drizzle/0003_v40_entries.sql` est écrite et testée sur SQLite, pas appliquée en ligne.
- Les versions mobiles dans `mobile/` datent d'avant cette consolidation.

Les missions ouvertes et leurs critères sont dans [V040-MISSIONS-RESTANTES.md](V040-MISSIONS-RESTANTES.md).

## Arbitrages attendus

1. Parties avec résurrection ou consommables : classées ou non ?
2. Nombre de résurrections par partie (1 aujourd'hui, 100 Cristaux ou publicité).
3. Noms et taux des trois monnaies ; prix des gardiens, packs et du Premium (500 Cristaux).
4. Plafond du poison en fin de partie.
5. Prix et limites du sort ; plafonds des publicités.
6. Seuils et récompenses des maîtrises et des missions 4★ et 5★ (150 et 300 Fragments).
7. Compensation des âmes et remplacement dans le Pass.
8. Univers musical et morceaux définitifs.

## Après le MVP

Non commencés : versus IA, envoi de monstres, économie Legion TD, résistances élémentaires, terrain adverse, brouillard de guerre, PvP, multijoueur, campagne.
