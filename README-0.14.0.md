# Elemental Tower — 0.14.0 · Plateau et progression

## Lancer

Fermer le serveur de l’ancienne version, décompresser le ZIP puis double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`.

## Changements

- Toucher un bonus en haut ouvre **la famille ou la classe sélectionnée**, ses seuils, les chiffres et la portée de chaque effet. La lecture suspend le combat.
- Huit emplacements répartis en **deux colonnes et quatre niveaux**, avec des socles lumineux. Dimensions des gardiens proportionnelles au terrain ; un plateau rempli de 5★ est vérifié sans superposition des portraits sur trois tailles mobiles. Le chemin des ennemis est conservé. Les plateformes de pierre du décor restent décoratives ; les socles lumineux indiquent les nouveaux emplacements jouables.
- **18 gardiens**, chacun avec cinq évolutions. Quatre nouveaux légendaires rejoignent Noctis : Hélia (Aurore, explosion solaire et boucliers), Sylvar (Sylve, ralentissement et soins), Tempest (Foudre, éclairs multiples), Lyra (Écho, ondes et charge de mana). Chaque famille dispose d’un légendaire.
- Légendaires **impossibles avant 12 vagues terminées**, même avec les bonus Chance. Ensuite : 2 % au niveau effectif 5, 5 % au niveau 6 ; 0 % aux niveaux inférieurs. Le niveau naturel augmente toutes les quatre vagues au lieu de deux. Les paliers payants de rang restent séparés de la rareté.
- Préparation augmentée de **15 à 18 secondes**, avec lancement anticipé conservé.

## Économie du mode infini

| Source | Avant | Maintenant |
|---|---:|---:|
| Or initial | 160 | 110 |
| Récompense de vague | 45 + min(100, vague × 6) | 24 + min(54, vague × 3) |
| Monstre normal / rapide | 2 | 1 |
| Colosse / sapeur | 5 | 3 |
| Boss | 35 | 20 |
| Mira | 7 × rang / vague | 3 × rang / vague |
| Emplacement Revenu | 3 / vague | 1 / vague |
| Fortune | 18 / niveau / vague | 8 / niveau / vague |
| Relances gratuites initiales | 2 | 1 |

Les nouveaux légendaires coûtent 96 or en 1★ ; Noctis coûte 88. Les achats de rangs supérieurs multiplient toujours la valeur des copies nécessaires. Aucun effet rétroactif sur l’or et les gardiens déjà acquis d’une sauvegarde reprise. Commencer une nouvelle partie pour juger la nouvelle courbe depuis son départ.

## Validation

61 tests Node et 78 contrôles navigateur passent dans Edge. Les vérifications portent notamment sur : 18 identifiants et passifs uniques, 90 sprites décodables, légendaire dans chaque famille, achats et compétences des quatre nouveaux gardiens, 2 000 offres sans légendaire avant le déblocage, tirages tardifs, huit gardiens 5★ à 320 × 568, 390 × 844 et 430 × 844, informations de famille au toucher et préparation à 18 secondes.

Les rapports et captures sont dans `audit/`. Sources de configuration : `meta/data/balance-0.14.json`, `meta/engine/balance-rules.js`, `scripts/balance-runtime.inc.js` et `meta/engine/balance-combat.css`. `npm run build:catalog` régénère le moteur et le catalogue ; `npm test` lance les tests Node ; `npm run test:browser` nécessite Playwright installé.

Les sauvegardes 0.12/0.13 restent compatibles ; les nouveaux gardiens autorisés rejoignent leur réserve de tirage à la reprise. Les versions précédentes sont conservées séparément. Les cartes visuelles de sanctuaire conservent la même géométrie jouable entre elles. Le repositionnement change néanmoins les couvertures de tir et de soutien : l’équilibrage mérite des essais sur des parties longues.

Illustrations produites avec l’outil intégré imagegen : sources dans `art-sources-0.14/`, vingt sprites dans `meta/art/galaxy/`, consignes de génération dans `ART-PROMPTS-0.14.md`. Les planches sont conservées ; l’export ne fait que découper et mettre à l’échelle les sprites transparents.
