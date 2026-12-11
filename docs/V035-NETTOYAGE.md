# V35 — nettoyage de l'existant (05/12)

Branche `feature/v034-9` (base V34.9 intégrée dans V33).

## Interface
| Point | Correction | Fichier |
|---|---|---|
| Collection : 2 onglets décentrés | Onglets Gardiens / Familles sur toute la largeur | `meta/clean35.css` |
| Boutique : fond autour du menu | Barre Cartes / Âmes / Pass / Crédits en bande arrondie translucide ; suppression du liseré blanc de focus autour de la page | `meta/clean35.css` |
| Fiche carte : croix décentrée | Croix en SVG, centrée au pixel près | `meta/meta32.js`, `meta/clean35.css` |
| ET-040 cartes de boutique en jeu | Plus de ligne de passif sur la petite carte (ex. Fougri « Poison contagieux ») ; passif conservé dans l'infobulle, le libellé accessible et la fiche | `scripts/world-runtime.inc.js` |
| ET-044 progression au classement | Ancien → nouveau rang, places gagnées, ancien → nouveau record, animés (désactivés en mouvement réduit) ; « Rang conservé » si personne n'est dépassé | `meta/product-views.js`, `meta/clean35.css` |

Captures : `docs/v035/`.

## Boss de palier : plus d'invocations en profondeur
`ElementalFamilies30.summonPlan(n)` — tout est réglable dans `CONFIG.bossWaves.summon.scale` (`meta/engine/family-mechanics.js`).

| Vague | Par incantation | Vivants max | Intervalle |
|---|---|---|---|
| 20 | 5 | 12 | 9 s |
| 40 | 7 | 16 | 8 s |
| 70 | 10 | 22 | 7 s |
| 100 | 13 | 28 | 6 s |
| 150 | 16 | 38 | 5 s |
| 200 | 16 | 40 | 5 s |

Mesures en simulation (8 gardiens au rang 5, 8 Augments, `tests/perf33-measure-browser.mjs`) :

| Équipe | Vague | Avant | Après |
|---|---|---|---|
| Typique | 70 | Nexus −0 | Nexus −0 |
| Typique | 80 | non mesuré | Nexus −16 |
| Typique | 90 | Nexus −48 | Défaite |
| Typique | 100 | Nexus −48 | Défaite |
| Légendaire | 90 | Nexus −0 | Nexus −0 |
| Légendaire | 100 | Nexus −0 | Nexus −39 |

Limite : ces équipes sont maximales. Entre 30 et 70, elles tuent les invocations avant qu'elles ne pèsent ; l'effet réel sur un plateau de joueur à ces vagues doit être confirmé en partie. Valeurs à considérer comme une proposition.

## ET-001 / ET-002 : attaques simultanées sur les tours
- **Bug confirmé** : quand plusieurs assaillants ciblaient la même tour, seuls les 2 premiers frappaient ; les suivants attendaient en file sans frapper. Le Nexus n'était pas concerné : chaque ennemi qui l'atteint inflige ses dégâts.
- **Correction** : `ElementalDefense.SIEGE.attackers = 5` (réglable), chaque assaillant à un poste distinct autour du socle.
- **Mesure** (`tests/siege35-browser.mjs`, tour rendue indestructible, 12 s) :

| Assaillants | Coups par assaillant avant | Coups par assaillant après |
|---|---|---|
| 1 | 9 | 9 |
| 2 | 9 / 9 | 9 / 9 |
| 3 | 9 / 9 / 0 | 9 / 9 / 9 |
| 5 | 9 / 9 / 0 / 0 / 0 | 9 / 9 / 9 / 9 / 10 |

  Dégâts d'un coup identiques quel que soit le nombre d'assaillants (68 PV sur la tour testée).

## Tests
- 193/193 tests unitaires (`npm test`), dont la règle d'invocation et `SIEGE`.
- Suites navigateur : `siege35-browser` vert ; `meta32-browser` en échec sur `hero>250`. Cet échec existait déjà avant ces changements (taille de l'illustration depuis V34.6) ; il est suivi dans ET-062.
