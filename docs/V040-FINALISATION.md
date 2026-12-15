# V40 — Changements, mesures et reste à faire

Branche locale `codex/v40-finalisation`. Rien n'est commité, poussé ni publié.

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

## Reste à faire

- **ET-032, ralentissements** : sur un processeur ralenti 4 fois, la vague 104 (58 ennemis) tombe à 7–8 images/s dans le navigateur de test. Par image : environ 47 ms de recalcul des styles, 31 ms de script, 8 ms de mise en page. Couper les animations ou les filtres ne change rien : chercher du côté des styles écrits à chaque image et des 1 800 éléments de la page. À confirmer sur téléphone.
- **ET-006, augments** : la mesure du recul de « Vent porteur » vient d'être ajoutée à `tests/recette40-browser.mjs` mais n'a pas été exécutée, et ce contrôle affiche les effets sans encore échouer s'ils sont nuls.
- **ET-062, anciens tests** : 25 anciennes suites navigateur échouent. 22 attendent un écran supprimé (`.play-ready`, `.home24-hero`), les 3 autres (`family30`, `meta32`, `ux32`) d'anciennes valeurs ou d'anciens textes. À réaligner ou retirer.
- **ET-008, ET-031, ET-048** : écrans et combat regardés en 390 px seulement. Les barres de vie se chevauchent dans les hordes.
- **MON-008, ET-018** : non commencés (secondaires).
- **Google Sheet** : pas encore actualisé.
- Décisions : [V040-DECISIONS.md](V040-DECISIONS.md).
