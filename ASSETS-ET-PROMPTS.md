# Visuels, polices et prompts

## Visuels générés

Génération par l’outil intégré **imagegen**, à partir de la première référence fournie comme guide de style. Aucune CLI et aucune clé API utilisateur n’ont été utilisées. Les fichiers originaux de référence n’ont pas été modifiés.

- [Fond du sanctuaire](meta/art/fantasy/sanctuary-background.png), PNG RGB 1024×1536.
- [Élya transparente](meta/art/fantasy/elya.png), PNG RGBA 1254×1254, transparence conservée.

Ces assets sont intégrés à l’interface ; l’application n’utilise pas une capture d’écran aplatie des références. Les textes, boutons et contrôles restent interactifs.

### Prompt du fond

Create ONE production-ready raster background illustration for a portrait mobile fantasy game home screen, approximately 2:3 portrait. The attached image is a STYLE AND ENVIRONMENT REFERENCE ONLY, not an edit target and not a UI to copy as a flat screenshot. Match its softly painted premium mobile fantasy art: deep midnight indigo, amethyst violet, restrained orchid magic, warm lantern gold, tiny cyan waterfall accents, rounded ancient stone arches, lush violet flowering branches, luminous crystals. COMPOSITION: an inviting enchanted sanctuary courtyard with a small low round empty stone plinth centered near 64% down the image. A delicate magenta portal arch on the distant right, a short waterfall and ruined arch on the distant left; all architecture and foliage frames the outer 20% of the image. Keep the upper-center 35% mostly calm dark mist and negative space for a live game title, and the middle center empty to place a separate small guardian sprite. The foreground path and plinth can glow gently in warm gold/lilac. Less visually busy than the reference: no repeated sparkles, no dense crystalline clusters, no blazing lights or enormous halo. Clearly separate foreground framing from an uncluttered central silhouette zone. NO characters, NO words, NO lettering, NO logos, NO menus, NO buttons, NO UI panels, NO currency, NO progress bars, NO text anywhere. This must be a background asset that can sit BEHIND actual HTML UI, not a mockup. Beautiful refined softly hand-painted game art, purple-blue nocturnal sanctuary, inviting and magical, high fidelity.

### Prompt d’Élya

Create ONE transparent-background 2D mobile game character sprite: Élya, the small winged lavender spirit shown in the CENTER of the supplied reference. Reference is visual design/style guidance only. Preserve the recognizable design: a tiny softly rounded floating pale-lilac spirit with two luminous white oval eyes, small cute pointed hair tuft, two symmetrical feathered white/lavender wings, delicate warm-gold leaf ornaments near the wing roots, one small gold diamond pendant, and a thin warm-gold halo floating above its head. Three-quarter frontal view, welcoming calm expression. Match the refined hand-painted glossy fantasy mobile-game art, lavender highlights, ivory wings, restrained gold rim light. Whole character centered and isolated, entire wings and halo inside frame, fills about 80% of a SQUARE canvas, modest clean alpha margins. Crisp silhouette at small size, detailed enough for a 220px home hero, not cluttered. Remove all scenery and props: NO pedestal, NO stone floor, NO flowers, NO foliage, NO UI, NO words or nameplate, NO borders, NO icons, NO currency, NO giant glow cloud. Genuine transparent background, no checkerboard baked in, no shadow backdrop. This is a reusable sprite asset for a live game, not a screenshot.

## Polices

Fichiers téléchargés depuis le dépôt officiel Google Fonts, conservés sans modification, avec leurs licences SIL Open Font License :

- [Cormorant Garamond](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond), droit et italique : titres et nom du jeu.
- [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito) : informations, menus et chiffres.

Les licences sont dans `meta/fonts/`. Les fichiers sont servis localement par le serveur du jeu.

## Autres ressources

Le terrain, les FX et les autres illustrations de gardiens restent ceux du moteur fourni et des versions précédentes. Les icônes et le petit emblème du titre sont des SVG créés dans le code de cette livraison.
