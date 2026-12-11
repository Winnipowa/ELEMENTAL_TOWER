# Elemental Tower V34.2 — rapport du 29 novembre 2026

## Périmètre
Copie indépendante de V34.1. V33, V34 et V34.1 conservées ; aucun changement sur GitHub ou dans le Google Sheet. Équilibrage de V34.1 conservé. Lanceur local sur le port 4190 ; stockage navigateur et base de scores locaux distincts de V34.1.

## Corrections

1. **Fusion depuis la boutique lorsque la réserve est pleine.** Le moteur contenait déjà le plan d'achat groupé mais les cartes étaient désactivées par le contrôle de capacité de l'interface. Les deux cartes compatibles sont maintenant cliquables si le moteur autorise une fusion finale et si l'or disponible couvre le coût cumulé. Prix total et rang final indiqués. Le clic sur l'une ou l'autre carte exécute la transaction existante. Aucun changement des règles de coût. L'achat simple reste normal s'il est possible.
2. **Emblème des familles.** Neuf familles sous forme de grille, sélection non destructive, détail des deux paliers, indication du nouveau palier ou du nombre de membres manquants et bouton de confirmation. Le compteur est différé si aucun membre de la famille n'est déployé (règle existante). Cartes et textes en hauteur automatique, défilement vertical. Descriptions issues de la fonction de rédaction V34.1 dans cette fenêtre, la fenêtre de détails des familles et les cartes de familles. Les cartes standard d'augments ne se chevauchent plus sur petit écran.
3. **Gains d'or lors de la mort des ennemis.** Le texte était attaché à la sprite de mort, déplacé vers le haut et coupé par le calque à débordement masqué. Calque de texte séparé, coordonnées limitées à la zone visible, marge de sécurité aux bords, durée de 900 ms au lieu de 450 ms. Le montant reste celui de la récompense du moteur, précédé de + et accompagné de ✦. Maximum de 12 notifications simultanées ; les gains excédentaires sont regroupés dans la dernière notification. La disparition du monstre conserve son animation initiale. Le crédit d'or n'est pas modifié.

## Validation exécutée

- `node --test tests/*.test.mjs` : **158/158** réussis, après régénération de l'empreinte du catalogue.
- `python tests/v342-browser.py` : **14 contrôles réussis**, aucune exception JS.
- Les deux cartes Cristal 1★ de la reproduction (réserve 8/8, un Cristal 2★ compatible) sont achetées en un seul clic, coût 76 or, résultat 3★, deux offres consommées. Les cas d'or insuffisant, d'absence de cible, de plateau verrouillé en combat et d'achat simple avec place libre ont été contrôlés.
- Emblème : 9 familles et 18 descriptions contrôlées à 320×568, 390×844 et 430×932 ; confirmation réelle et absence de débordement horizontal/chevauchement des cartes.
- Augments standard : trois cartes sans chevauchement à 320×568.
- Or : quatre ennemis tués aux coins du terrain, montants 11, 123, 17 et 19, total réellement crédité = 170 ; quatre textes visibles sans franchir le rectangle du calque à trois instants de l'animation, puis suppression après 900 ms, sur les trois résolutions.

## Fichiers principaux
`scripts/v342-runtime.inc.js`, `scripts/sync-v34.mjs`, `meta/engine/v342.css`, `meta/engine/elemental-tower.html`, catalogue régénéré, `tests/v342-browser.py`, métadonnées de version, lanceur et serveur local. Les résultats et captures sont dans `docs/v0342/`.

## Limites
Les contrôles Chromium exécutent le moteur réel avec JS/CSS locaux incorporés ; les requêtes externes et images liées sont bloquées dans le test. Les captures sont des preuves fonctionnelles, pas un aperçu artistique complet. Pas de test sur téléphone physique ni de partie complète à hautes vagues. Le regroupement au-delà de 12 notifications n'a pas fait l'objet d'un test de charge dédié. Les changements d'interface globale de V34.1 sont conservés ; pas de développement supplémentaire du système social, du pass premium ou des expéditions dans cette livraison.
