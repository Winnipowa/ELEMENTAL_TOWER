# Elemental Tower — V34.4

Base : V34.3, conservée intacte. Version autonome, port 4192, base de scores locale séparée. Aucun paiement réel, aucune publicité réelle, aucun changement GitHub ni Google Sheet.

## Fonctionnalités
- Reprise unique d'une vague : 100 étoiles premium ou publicité fictive de 3 secondes, annulable. Restauration du snapshot de début de vague (or, composition, réserve, statistiques, RNG), Nexus 100 PV, HP ennemis réduits pour la vague rejouée, retour à la normale ensuite.
- Renforts entre les vagues : Fureur (80, +15 % dégâts, 2 vagues), Fortune (60, environ +25 % or, 2 vagues), Rempart (50, 25 points de bouclier Nexus, 1 vague). Prix provisoires ; pas de cumul du même boost actif.
- Parties assistées : progression locale conservée, exclusion du classement classique par le client, également pour chapitres 2–4. Pas d'anti-triche ni de paiement de production.
- Expéditions : 4 chapitres sur les terrains existants, 12/18/24/30 vagues, boss réguliers et déblocage séquentiel par victoire. Chapitres nouveaux, pas de nouvelles cartes dessinées.
- Amis : invitation par code, réception, acceptation, refus/suppression, classement limité aux amis réciproques, serveur local partagé requis.
- Panneaux Familles et Augments masqués par défaut, boutons à gauche/droite, panneaux translucides indépendants. Correction du positionnement historique qui empêchait le masquage.
- Finitions : cartes de chapitres, fenêtre de reprise, bouclier cyan ennemi, certains furtifs réutilisent l'ancien visuel violet. Pas de refonte graphique complète.

## Équilibrage
En mode Chaos, réduction des dégâts = clamp((vague-19)/60,0,1) × 0,94 × (1-clamp(distance_max/0,5,0,1)). Pas de recharge au recul. Bonus de PV à partir de 40, plafonné à +65 %. La vague rejouée reçoit un coefficient PV de 0,95^min(10,vague-1), donc ~0,599 en fin de partie. Ces paramètres sont des hypothèses de playtest, pas des valeurs définitives.

Simulations isolées dans Chromium, seed 3300+vague, 8 gardiens 5★, mêmes augments, ressources visuelles externes désactivées ; pas de mesure FPS téléphone. Les chiffres de la composition similaire au playtest ne sont pas une reproduction exacte du compte réel.

| Composition | Vague | V34.3 s | V34.4 s | Ennemis à mi-parcours avant → après | Nexus V34.4 |
|---|---:|---:|---:|---:|---:|
| Légendaires | 99 | 17,40 | 32,40 | 0 → 0 / 58 | 100 |
| Légendaires | 101 | 27,35 | 51,75 | 0 → 1 / 58 | 100 |
| Proche playtest | 99 | 25,95 | 39,55 | 13 → 37 / 58 | 100 |
| Proche playtest | 101 | 36,45 | 54,90 | 13 → 32 / 58 | 100 |

Sur les 4 simulations V34.4 : 7 gardiens survivent, 100 PV Nexus, vague terminée. La composition légendaire reste très forte. Charge ennemie plus élevée (53 contre 44 pour la composition proche playtest à la vague 99) : performances téléphone à valider.

## Tests
- `node --test tests/*.test.mjs` : 175/175, dont 7 nouveaux tests V34.4 ; tests API réciprocité (2 identités HTTP réelles), transactions et règles.
- `python tests/v343-combat-regression.py` : 15/15 (fusions, emblème, gains d'or, classes, tailles mobiles).
- `python tests/v344-engine.py` : 4 durées de chapitres et boss validés dans le moteur ; 100 dégâts deviennent 6 au portail, 100 après mi-parcours et restent 100 après recul.
- `python tests/v344-balance.py --baseline <ZIP V34.3> --out docs/v0344/balance.json` : 8 simulations comparatives réussies sans erreur JS.
- `python tests/v344-browser.py` : 26/26, 0 erreur JavaScript. Interface réelle et moteur réel dans une iframe srcdoc locale ; API de classement simulée dans ce test, endpoints réels testés séparément sous Node. Panneaux 320/390/430 px, boosts et débits, blocage du cumul, restauration de l'or/des fusions/des éliminations/de la composition, reprise unique, classement assisté exclu, annulation et récompense publicité simulée.

## Limites et validation manuelle
Le navigateur de cet environnement bloque la navigation HTTP directe vers localhost ; les clics et échanges entre application et moteur sont testés dans une fixture locale à origine opaque. Test sur smartphone physique, campagne complète, parties longues, équilibrage de toutes les compositions et migration de sauvegarde en conditions réelles non validés. Les données de test et les prix ne sont pas définitifs. Les aides payantes ne sont pas sécurisées côté serveur pour la production ; le social ne concerne que deux joueurs sur le même serveur de test, sans authentification de production. En cas de fermeture au milieu d'une transaction/reprise, l'intégrité du point de reprise mérite une recette supplémentaire.

## Lancement
Extraire dans un nouveau dossier. Node.js 24+ recommandé. Double-cliquer sur LANCER-LE-JEU.cmd ou `node scripts/serve.mjs`, puis ouvrir http://127.0.0.1:4192/meta/index.html. Port différent, donc sauvegarde locale de test indépendante. Crédit test depuis la boutique / portefeuille. Boutons Boosts avant les vagues, Familles/Augments sur le terrain. Données de scores isolées dans `server-data/scores-v344.sqlite`.
