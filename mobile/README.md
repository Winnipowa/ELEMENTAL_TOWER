# Application mobile

Enveloppe Capacitor du jeu. À la racine : `npm run build:mobile`, puis ici `npm ci` et `npx cap sync`.

- `config.json` : valeurs publiques (API, éditeur, AdMob). Aucun secret.
- `ET_PLAYTEST=1` : version d'essai, achats et publicités simulés ; refusée pour les magasins.
- `ET_ADS=test` : publicités d'essai de Google. `ET_STORE=1` : refuse une configuration incomplète.
- Compilation dans le cloud : `codemagic.yaml` à la racine. Étapes complètes : `docs/V040-PUBLICATION.md`.
