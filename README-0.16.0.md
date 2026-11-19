# Elemental Tower — 0.16.0 · Lisibilité, mana et cadenas

## Lancer

Fermer le serveur de l’ancienne version, décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

## Lisibilité

- Les portraits restent à l’intérieur de leur zone dans la boutique et la réserve : suppression des agrandissements qui dépassaient sur les noms, les familles et les rangs. Le badge de fusion est déplacé en bas pour ne plus masquer la rareté.
- Les gardiens du terrain sont agrandis d’environ 7 % (44 → 47 unités d’arène) et gardent les socles de la 0.15. Le nom d’un emplacement central est décalé avec un trait de liaison pour éviter un voisin. Les tests vérifient les portraits contre les portraits et les noms voisins.
- Barres de PV vertes et de mana bleues plus épaisses, avec un minimum de couleur visible sur les petits écrans.
- Le bouclier est une **portion blanche à la suite des PV verts**, pas une simple ligne bleue superposée. Les proportions utilisent le maximum de PV plus le bouclier actuel : 200 PV + 50 bouclier donnent 80 % vert, 20 % blanc. Le total potentiel reste représenté dans une même barre ; le blanc diminue en premier lorsque le bouclier absorbe des dégâts.
- Probabilités de rareté et de rang réunies sur une seule ligne : **Com. / Rare / Ép. / Lég.**, puis chances 1★ / 2★ / 3★. Les libellés complets sont dans les noms accessibles, les titres et la fenêtre de détail de la boutique.
- La réserve garde les raretés : bordure et bande colorées, fond teinté pour les raretés élevées, petit libellé textuel. Les étoiles représentent toujours le rang, distinct de la rareté.

## Mana et effets

Chaque impact de tir réussi donne désormais **25 mana**. Cela compte chaque projectile, chaque rebond et les tirs secondaires offensifs. Un tir sans cible ne donne rien. Les dégâts périodiques de poison/brûlure et les impacts des compétences ne produisent pas de mana : pas de boucle de compétences.

Les bonus de cycle existants (Source arcanique et passifs personnels) restent ajoutés une fois par cycle. Le maximum reste de 100 mana et une compétence peut se déclencher à la fin du cycle, une seule fois pour ce cycle. Le surplus au-delà de 100 n’est pas conservé. Les tanks conservent leur charge passive de 9 mana/s pendant une vague.

Les grands anneaux décoratifs autour du lanceur sont retirés pour les attaques et compétences offensives. Les projectiles et impacts restent visibles. Les effets de zone des soins et boucliers sont conservés, ainsi que les vrais cercles de portée lors de la sélection, les zones de feu/brume et les dômes des unités protégées.

## Cadenas

Le bouton affiche **Libre** ou **Bloquée**, avec icône ouverte/fermée et état accessible `aria-pressed`. Le dessin n’est plus effacé et recréé à chaque rafraîchissement, et ses enfants n’interceptent plus le clic.

Le blocage conserve les offres et leurs rangs en fin de vague, y compris les emplacements déjà achetés ; il conserve aussi les flux aléatoires. Il est sauvegardé et repris. Le cadenas vise la relance automatique de fin de vague ; le joueur peut toujours relancer manuellement le stock.

## Validation

**63 tests Node et 88 contrôles navigateur** passent dans Edge. Vérifications : formats 320 × 568, 390 × 844 et 430 × 844 ; boutique au palier maximum et offres 2★/3★ ; portraits contenus ; réserve avec plusieurs raretés ; ligne de probabilités sans débordement ; proportions du bouclier ; mana 25/50/75 par impacts ; compétence déclenchée par les combos ; clic maintenu pendant soixante mises à jour du HUD ; stock et rangs conservés après une vague ; effets de soin conservés sans halo offensif.

Rapports et captures dans `audit/`. Sources de cette mise à jour : `scripts/readability-runtime.inc.js`, `scripts/sync-readability.mjs` et `meta/engine/readability-combat.css`. `npm run build:catalog` synchronise le moteur et son catalogue ; `npm test` lance les règles ; `npm run test:browser` nécessite Playwright.

Les sauvegardes 0.15 sont compatibles et migrées. Les versions précédentes sont conservées séparément. Les vingt gardiens, cent évolutions, socles, économie réduite, boucliers et dix-huit secondes de préparation restent disponibles. La génération de mana par impact accélère les combos : leur équilibre mérite des essais sur des parties longues.
