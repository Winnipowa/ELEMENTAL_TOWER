# V42 — Version mobile : fluidité, formats, lisibilité, sorts

Branche `codex/v42-mobile` : la V41 de Warwi, plus ce qui suit. Tout est vérifié sur téléphones **émulés** ; rien n'a encore été essayé sur un vrai appareil.

## Fluidité
- Les ennemis étaient replacés un par un en réécrivant plusieurs styles à chaque image (environ 47 000 écritures en 3 s). Chaque ennemi a maintenant sa couche, déplacée sans recalculer la page, et rien n'est réécrit si rien n'a changé.
- Chaque image d'ennemi est chargée et décodée une fois, puis réutilisée.
- Mesures en alternance, même machine, processeur ralenti 4 fois, 26 ennemis :

| Version | Images/s | Calcul de style par image |
|---|---|---|
| V41 | 22 et 25 | 11 à 12 ms |
| V42 | 40 et 43 | 4 ms |

La machine était chargée par d'autres travaux : seul l'écart compte, pas la valeur absolue. Mesurer : `node tests/perf42-probe.mjs`.

## Tous les formats
- Le terrain remplit la largeur de 320×568 à 820×1180. Les bords des trois décors ont été prolongés (`scripts/extend-maps42.mjs`, traitement local d'image).
- La carte s'agrandit ou se réduit en bloc. Les trajectoires restent calculées en coordonnées de carte : identiques au millième sur 320×568, 390×844 et 820×1180.

## Combat plus lisible
- Une seule rangée d'actions, réserve sur une ligne, prix sous chaque libellé, probabilités nulles masquées.
- Commandes du haut et sorts ne se recouvrent plus. « Boutique » en haut devient « Bonus » : le mot désignait deux choses.
- Paramètres : « Graphismes » ne passe plus au-dessus du titre et du bouton Retour.

## Trois sorts, achetables en pleine vague

| Sort | Effet | Prix en or, au départ |
|---|---|---|
| The Floor is Lava | inchangé | 150 |
| Grand gel | ennemis gelés 3 s, puis ralentis 3 s ; boss et élites un instant | 120 |
| Souffle du Nexus | gardiens : +50 % de PV et bouclier de 25 % | 140 |

Sans charge, toucher un sort arrête le combat et ouvre l'offre. Après l'achat, décompte 3-2-1, puis reprise. Acheter et déclencher restent deux gestes.

| Moyen | Contenu | Limite | Classement |
|---|---|---|---|
| Or de combat | 1 charge | prix croissant | conservé |
| Publicité | 1 charge | 3 par partie | hors classement |
| Pass Premium | 1 charge offerte | 1 par partie | hors classement |
| Cristaux, ❖ 40 | 1 charge | 1 par sort et par vague | hors classement |
| Euros, 0,99 € | 1 charge de chaque | 3 charges par sort | hors classement |

Prix provisoires (`SPELL_OFFER` et `ADS` dans `meta/engine/combat40.js`). **Publicités et paiements simulés.** En version magasin, l'offre en euros reste cachée tant que le magasin ne fournit pas de prix `spells`.

## Duel contre l'IA
Code et tests conservés, carte masquée. Pour la revoir : `meta/index.html?versus=1`.

## Tests
- `npm test` et `npm run test:v42` ; suites `test:v40` et `tests/v41-browser.mjs` relancées.
- Échecs antérieurs à la V42, identiques sur la V41 pure : `ux32-browser` et les 23 suites de `test:browser`, écrites pour d'anciens écrans.
