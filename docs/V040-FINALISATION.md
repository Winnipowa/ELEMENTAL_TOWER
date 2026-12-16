# V40 — Changements, mesures et reste à faire

Branche `codex/v40-finalisation` poussée sur GitHub (commit de référence `ff31bd1`). Aucun déploiement ni compilation lancé à ce stade. Priorité : playtest Web local par le porteur du projet ; compilations iOS et Android reportées pour économiser les ressources.

## Fait

- **Durée des vagues (ET-007, ET-034)** : durée médiane de la vague 100 à effectif de rang 4, de 83 s à 42 s ; vague 101, de 98 s à 38 s (maximum 147 s → 62 s). Mesuré avant les derniers réglages de Marée, Aurore, Sylve et des synergies.
- **Boss** : mini-boss aux vagues 5, 15, 25…, boss majeur aux vagues 10, 20, 30…
- **Tourelle immortelle (ET-011)** : défaut reproduit avec Bastion, Égide et Corail soignés. Corrigé par une rage de siège ; 37 gardiens contrôlés à 3 rangs.
- **Familles (ET-005, ET-035, ET-050)** : chaque palier des 9 familles a un effet mesuré.
- **Gardiens défensifs (ET-049)** : Pyra, Cirrus et Cristal renforcés. ET-061 (nouveaux gardiens) n'est donc pas nécessaire à ce stade.
- **Synergies (ET-029)** : Électrolyse (Foudre/Marée), Brasier attisé (Souffle/Braise), Eau vive gelée (Marée/Givre). Déclenchement vérifié en combat.
- **Textes (ET-030, ET-039)** : bonus de familles calculés depuis les vraies règles, pluriels corrigés.
- **Serveur (ET-059)** : comptes, amis, portefeuille et contrôle des scores écrits pour Cloudflare/D1. Testé en local, jamais sur Cloudflare.
- **Monétisation (MON-009)** : tunnel mesuré sur l'appareil, sans envoi.
- **Version mobile** : voir [V040-PUBLICATION.md](V040-PUBLICATION.md).

## Ralentissements (ET-032)

Cause : des textes et attributs identiques étaient réécrits des centaines de fois par seconde, les jauges étaient replacées à chaque rafraîchissement, et des sélecteurs CSS `:has()` faisaient revérifier toute la page. Le jeu n'écrit plus que ce qui change. Aucun ennemi ni effet retiré.

Processeur ralenti 4 fois, avant et après en alternance, deux mesures chacune :

| Vague | Images/s | Calcul des styles par image |
|---|---|---|
| 104 (58 ennemis) | 12,4 et 10,6 → 13,8 et 17,4 | 31,6 et 37,0 → 23,4 et 18,4 ms |
| 105 | 10,3 et 11,0 → 16,8 et 17,5 | 38,2 et 35,7 → 18,8 et 17,6 ms |
| 100 | 31,3 et 27,9 → 37,4 et 50,8 | 10,5 et 12,0 → 6,4 et 4,7 ms |

Sans ralentissement, vague 104 : 67 → 77 images/s. Ces valeurs viennent d'un navigateur sans carte graphique : seul un téléphone réel dira si le jeu est fluide.

## Interface

- Hordes : barre de vie seulement sur les ennemis blessés (58 → 26 barres à la vague 104), halos allégés au-delà de 20 ennemis.
- Cartes de boutique entières sur 375, 390 et 430 px (5 px étaient coupés).
- Capacités : phrase répétée retirée (ET-039).
- Combat contrôlé en 360, 390 et 430 px : aucun débordement.
- Encoche et barre du bas simulées (393 × 852) : le combat tient entre les deux, boutique entière.

## Reste

> Mis à jour le 16/12 : MON-006 et MON-008 sont traités en simulation dans [V040-CONSOLIDATION.md](V040-CONSOLIDATION.md).

- Playtest Web local en priorité ; essais sur téléphones et première compilation native reportés à une prochaine session : voir [V040-PUBLICATION.md](V040-PUBLICATION.md).
- Anciennes suites navigateur : 25 échouent car elles attendent des écrans ou valeurs d'avant la V35. Non réparées, remplacées par `recette40`, `release40` et les suites V35 à V39.
- Reportés après la publication : MON-006, MON-008, ET-018, ET-061 et la migration visuelle complète (ET-048).
- Décisions : [V040-DECISIONS.md](V040-DECISIONS.md).
