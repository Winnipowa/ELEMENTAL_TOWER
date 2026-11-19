# Mira, Orage et Volt — sprites et prompts

Outil utilisé : **image_gen intégré**, via le skill imagegen. Aucun appel CLI/API de secours. Le sprite peint d’Élya fourni dans la version précédente sert de référence de style ; ses ailes ne sont pas reprises.

Les trois planches originales sont conservées dans `meta/art/fantasy/mira-atlas.png`, `orage-atlas.png` et `volt-atlas.png`. Dimensions : 1 536 × 1 024, RGBA avec transparence. Chaque planche comporte trois colonnes et deux lignes ; rangs 1 à 5 dans l’ordre de lecture, sixième case vide.

Les quinze cellules 512 × 512 ont été exportées sans retouche de leur contenu et avec conservation de l’alpha. Fichiers utilisés par le jeu et la collection :

| Gardien | Fichiers dans `meta/art/fantasy/` |
|---|---|
| Mira | `mira-r1.png`, `mira-r2.png`, `mira-r3.png`, `mira-r4.png`, `mira-r5.png` |
| Orage | `orage-r1.png`, `orage-r2.png`, `orage-r3.png`, `orage-r4.png`, `orage-r5.png` |
| Volt | `volt-r1.png`, `volt-r2.png`, `volt-r3.png`, `volt-r4.png`, `volt-r5.png` |

Les anciens SVG sont conservés comme sources historiques, mais l’extension 0.9 choisit les PNG peints par rang. Les familles, coûts, classes et statistiques de base ne changent pas avec ces nouveaux dessins.

## Jeu de prompts de production

Contraintes communes aux trois générations : production game sprite atlas ; style fantasy chibi peint, volume doux et lumineux, détails d’or sculptés et cristaux, même qualité matérielle qu’Élya. Fond réellement transparent. Six cellules carrées égales dans une grille invisible 3 × 2 ; cinq sprites isolés entièrement contenus dans leur cellule, sixième cellule vide. Ordre de lecture des rangs 1 à 5. Pas de texte, numéros, cadres, grille, interface, décor, socle ou effets reliant les cellules. Même personnage reconnaissable à chaque rang, face de trois quarts, deux yeux ovales ivoire et silhouette lisible en petit format mobile. Chaque rang augmente les détails et ornements.

### Mira

Cute lunar spirit guardian with a round lavender glowing body, bright ivory oval eyes, luxurious deep purple pointed moon-witch hat edged with delicate gold, crescent moon ornament, silky star-studded cape and luminous violet tail instead of legs. No human face or limbs. Rank 1: adorable apprentice with crescent hat and scarf, professionally painted. Rank 2: gold clasp and two floating star crystals. Rank 3: larger sculpted hat, embroidered mantle and orbiting crescent. Rank 4: ornate gold lunar diadem, layered cape and three floating moonstones. Rank 5: majestic luminous crescent arch, elaborate gold and violet royal lunar mage regalia and restrained orbiting crystals. Consistent warm gold and luminous violet. Avoid flat vector art, lightning bolts, coins and neon fog.

### Orage

Cute raincloud storm spirit with round glowing cyan teardrop face, ivory oval eyes, large fluffy sculpted periwinkle raincloud hairstyle, hanging crystalline raindrops, subtle gold storm amulet and tapered mist tail. Wide round cloud silhouette in azure and periwinkle. Lightning only tiny gold accents. Rank 1: compact rain spirit under a small fluffy cloud, simple gold collar. Rank 2: layered cloud, two raindrop crystals and engraved clasp. Rank 3: flowing cloud curls, sapphire forehead jewel and ornate collar. Rank 4: royal cloud mantle, silver-blue mist curls, jeweled diadem and rain gems. Rank 5: sculpted pale lavender cloud crown arch, sapphire diadem, intricate gold collar and crystalline rain drops orbiting inside the cell. Exquisite painted rounded gradients, luminous rimlight and polished crystals. No flat vector or plain blue blob.

### Volt

Cute lightning spirit with rounded deep indigo-violet body, white oval eyes, energetic swept-back electric flame ears with cyan tips, engraved gold chest collar and blue diamond, tapered electric tail. Compact angular ear silhouette distinct from round cloud Orage. Not a lightning-bolt icon, not a raincloud, not a flat vector. Rank 1: two pointed flame ears, glossy body, simple collar, two tiny cyan sparks. Rank 2: sharper cyan-tipped ears, engraved collar, small violet shoulder mantle. Rank 3: gold diadem and sapphire, deep purple mantle, crystal shoulder tips, thin cyan arc. Rank 4: ornate diadem, flowing purple and gold mage collar, electric ribbons and small lightning crystals. Rank 5: crowned electric familiar with elaborate gold filigree, sapphire, large swept violet/cyan electric horns and faceted crystal mantle. Polished painted shading and readable cute spirit face, no human limbs or weapons.

Les planches générées ont été contrôlées visuellement. Les tests vérifient quinze fichiers différents, leurs dimensions RGBA et l’utilisation du bon fichier à chaque rang dans le moteur et la galerie.
