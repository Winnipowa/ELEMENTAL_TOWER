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
- Depuis le 25/12, les parties aidées sont classées comme les autres. Seul l'outil de test « tous les gardiens » reste hors classement (`RANKING_RULES.unranked`).
- Repères d'entraînement dans un onglet séparé, jamais mêlés aux joueurs.

## Ajouts

- **Sorts** : The Floor is Lava, acheté en or, lancé à la main. 6 s, 5 % des PV max par seconde (1 % pour boss et élites), recharge 20 s, 3 charges au plus. Prix : 150 + 4 par vague + 75 par charge déjà achetée.
- **Boutique de combat** : sorts, forge d'augments, bonus par publicité simulée (1 augment et 3 fois 2 relances par partie).
- **Monnaies** : Or ✦ (partie en cours), Fragments ★ (gratuits, permanents), Cristaux ❖ (premium).
- **Gardiens** : gratuits à la vague indiquée, ou plus tôt contre 200 + 25 × vague Fragments, ou 40 + 5 × vague Cristaux. Neuf packs élémentaires à −25 % sur les gardiens manquants.
- **Publicité hors combat** : 40 Fragments, 5 fois par jour, simulée.
- **Bannières** : aperçu sur le profil et dans le classement avant achat.
- **Maîtrises** : 9 défis et un par gardien, de 1 à 5 étoiles. Récompenses 30, 60, 100, 160, 250 Fragments.
- **Musique** : quatre ambiances (accueil, vagues 1–50, 51–100, 101+), volume, coupure, reprise. Générées par le code, à remplacer par de vrais morceaux (`src` dans `meta/music40.js`).
- **Écrans** : accueil, quêtes, collection, boutique et classement refaits pour smartphone.

Les simulations portent la mention « simulée » et disparaissent quand `ETCommerce40.release` est actif.

## Âmes

Retirées du jeu, de la boutique et du Pass. Les sauvegardes sont conservées : les âmes possédées restent inscrites dans `legacySouls` et un message l'annonce. Aucune compensation (décision du 25/12). Le Pass donne deux bannières à la place, aux paliers 5 et 10.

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

### Tranchés par Robin le 25 décembre 2026

| Sujet | Décision | État |
|---|---|---|
| MON-001 Parties avec résurrection, publicité ou sort payé | Classées comme une partie normale | Appliqué |
| MON-003 Résurrections | 3 au plus par partie, publicité et Cristaux confondus | Appliqué |
| ET-028 Noms des monnaies | Or, Fragments, Cristaux | Appliqué |
| ET-028 Taux | À fixer après quelques vraies parties | En attente de mesures |
| MON-006 / ET-019 Gardiens payants | Tous aussi obtenables en jouant, mais beaucoup plus lentement | Principe déjà en place : chacun se débloque à une vague donnée. Durées à régler avec les taux |
| ET-023 Âmes | Aucune compensation | Appliqué |
| ET-038 Musique | Chercher de vrais morceaux | Pistes proposées, choix à faire |
| ET-059 Serveur | Dépend du prix | Chiffré ci-dessous, accord à donner |

### Coût du serveur (tarifs relevés le 25 décembre 2026)

| Poste | Prix |
|---|---|
| Cloudflare gratuit | 0 $ : 100 000 requêtes, 5 millions de lignes lues et 100 000 écrites par jour, 5 Go. Au-delà, le service s'arrête jusqu'au lendemain |
| Cloudflare payant | 5 $ par mois : 10 millions de requêtes, puis 0,30 $ par million |
| Google Play | 25 $ une seule fois |
| Apple | 99 $ par an |

Sources : [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [D1](https://developers.cloudflare.com/d1/platform/pricing/), [Google Play](https://support.google.com/googleplay/android-developer/answer/6112435), [Apple](https://developer.apple.com/programs/).

### Pistes musicales (rien n'est téléchargé)

Licences lues dans les résultats de recherche : à confirmer sur chaque page avant usage.

| Moment | Morceau | Licence annoncée |
|---|---|---|
| Accueil | [Beautiful Forest](https://opengameart.org/content/beautiful-forest-orchestra), nene | CC0 |
| Vagues 1 à 50 | [Heartfelt Battle](https://opengameart.org/content/heartfelt-battle-loopable-fantasy-stringspianohorn) | CC0, boucle fournie |
| Vagues 51 à 100 | [Determined Pursuit](https://opengameart.org/content/determined-pursuit-epic-orchestra-loop), Emma_MA | CC0, boucle |
| Vagues 101 et plus | [Boss Battle Music](https://opengameart.org/content/boss-battle-music), SubspaceAudio | CC0, boucle |

### Encore ouverts

3. Taux des monnaies ; prix des gardiens, packs et du Premium (500 Cristaux).
4. Plafond du poison en fin de partie.
5. Prix et limites du sort ; plafonds des publicités.
6. Seuils et récompenses des maîtrises et des missions 4★ et 5★ (150 et 300 Fragments).
7. Remplacement des âmes dans le Pass.
8. Choix des morceaux définitifs.

## Après le MVP

Non commencés : versus IA, envoi de monstres, économie Legion TD, résistances élémentaires, terrain adverse, brouillard de guerre, PvP, multijoueur, campagne.
