# V40 — Publier sur iOS et Android

Rien n'a été déployé, publié ni acheté.

Décision du 15/12/2026 : la branche est sur GitHub (référence `ff31bd1`). Priorité immédiate au playtest Web local, hors ligne si nécessaire. Les compilations Android et iOS sont reportées pour économiser les ressources ; reprendre ensuite les étapes natives ci-dessous.

> **Mise à jour du 16/12** : priorité à une version jouable pour Warwi. Trois flux d'essai, lancés à la main, avec achats simulés : `android-essai` (APK à installer), `ios-simulateur` (contrôle de compilation), `ios-essai` (TestFlight interne). Guide : [PLAYTEST-WARWI.md](PLAYTEST-WARWI.md).
>
> **Essai sur émulateur le 16/12** (APK `54998b4`, Pixel 9, Android 17) : installation et démarrage en moins de 2 s ; menus ; 5 vagues ×4 au doigt ; publicité (+40 Fragments), achat (+1 600) et Premium (−500) simulés ; reprise identique après arrêt forcé. Partie entière de 13 vagues avec AUTO, seconde chance et écran de fin faite sur l'APK précédent (`656f02b`). Deux défauts trouvés et corrigés : menus sous la barre d'état, points de l'Emblème perdus si l'application fermait pendant leur attribution. Développement suspendu jusqu'aux retours de playtest.
>
> **Compilé le 16/12** (commit `9cd1f4e`) : `android-essai` réussi, APK de 84,7 Mo ; `ios-simulateur` réussi. Compteur Codemagic : 133 minutes gratuites utilisées sur 250, quota partagé avec Chamagumi.
>
> Pour l'iPhone, il manque la fiche `com.elementaltower.game` dans App Store Connect, son identifiant numérique dans `codemagic.yaml` (`APP_STORE_APPLE_ID`) et un profil de distribution dans Codemagic.

## Prêt et vérifié

| Élément | Preuve |
|---|---|
| Version sans outils de test ni achats simulés | `npm run build:mobile`, `tests/release40-browser.mjs` (11 écrans) |
| Projets natifs iOS et Android (Capacitor 8.5.3, même version que Chamagumi) | `mobile/ios`, `mobile/android`, `npx cap sync` sans erreur. Compilés le 16/12 en version d'essai (APK Android, simulateur iOS) ; APK essayé sur un émulateur Pixel 9, Android 17 ; **jamais lancés sur un vrai téléphone** |
| API dans le vrai moteur Cloudflare | `wrangler dev` en local : 3 migrations, joueur, compte, boutique. **Jamais déployée** |
| Application installée reliée à l'API sans cookie | `hosting/worker/native.ts`, `meta/net40.js`, `tests/store40.test.mjs` |
| Achats vérifiés chez Apple et Google par le serveur | `hosting/worker/billing.ts`, magasins simulés dans les tests |
| Publicité récompensée AdMob, non personnalisée, avec consentement | `meta/store40.js` ; blocs d'essai de Google |
| Icônes et écrans de lancement | `scripts/mobile-icons.mjs` (Tempest, provisoire) |
| Confidentialité, conditions, suppression de compte | `meta/legal.html` ; éditeur à renseigner, texte à relire |

## Repris de Chamagumi, sans mélange

| Ressource | Pour Elemental Tower |
|---|---|
| Compte Apple Developer et intégration Codemagic « Chamagumi App Store Connect » | Nouvelle fiche et nouvel identifiant `com.elementaltower.game` |
| Codemagic (Mac dans le cloud) | Nouvelle application sur le dépôt `Winnipowa/ELEMENTAL_TOWER` ; aucun Mac ni Java à installer |
| Compte Google Play | Nouvelle application et **nouvelle** clé d'envoi `elemental_tower_upload` |
| Compte Cloudflare | Worker `elemental-tower-api` et base D1 `elemental-tower`, séparés |
| Modules d'achat StoreKit et Play Billing | Code copié ; produits, clés et tables propres |
| Resend | Pas nécessaire au lancement : un code de récupération existe déjà |

Aucun fichier de clés de Chamagumi n'a été ouvert.

## Ordre des opérations

1. **Codemagic** : ajouter le dépôt, lancer `android-essai`, puis `ios-simulateur`. Aucun des deux ne demande de signature.
2. **Cloudflare**, depuis `hosting/` :
   - `npx wrangler d1 create elemental-tower -c wrangler.api.toml`, puis reporter l'identifiant dans ce fichier ;
   - `npx wrangler d1 migrations apply elemental-tower --remote -c wrangler.api.toml` ;
   - `npx wrangler deploy -c wrangler.api.toml`.
   Le hachage des mots de passe demande plus de calcul que l'offre gratuite de Workers n'en autorise : vérifier que le compte a l'offre payante.
3. **Configuration** : remplir `mobile/config.json` (adresse de l'API, éditeur, contact, AdMob). Une version magasin est refusée tant qu'il manque une valeur.
4. **Produits** à créer, consommables, mêmes identifiants chez Apple et Google : `etoiles_300`, `etoiles_700`, `etoiles_1600`.
5. **Clés du serveur** par `npx wrangler secret put NOM -c wrangler.api.toml` : `APPSTORE_ISSUER_ID`, `APPSTORE_KEY_ID`, `APPSTORE_PRIVATE_KEY`, `GOOGLE_PLAY_SERVICE_ACCOUNT`. Sans elles, rien n'est vendu.
6. **TestFlight et test interne Google** : flux `ios-testflight` et `android-aab`. Aucun ne soumet à l'examen.

## Essai sur téléphone (iPhone et Android)

| Contrôle | Réussi si |
|---|---|
| Vague 10, fermer l'app, rouvrir | Reprise au même point |
| Appel ou passage en arrière-plan en combat | Pas de saut ni de son bloqué |
| 30 minutes au-delà de la vague 80 | 30 images/s ou plus, téléphone tiède |
| Encoche et barre du bas | Rien de caché, cartes de boutique entières |
| Mode avion, finir une partie, rétablir le réseau | Score envoyé |
| Compte sur un second téléphone, puis suppression | Progression retrouvée, puis effacée |
| Achat d'essai, annulation, coupure réseau pendant l'achat | Un seul crédit, jamais perdu |
| Publicité vue en entier, puis fermée avant la fin | Seconde chance seulement dans le premier cas |

## À confirmer sur les pages officielles

- Test fermé exigé par Google pour les comptes personnels récents.
- Lien web de suppression de compte demandé par Google : héberger `meta/legal.html#suppression`.
- Les nouvelles applications Android doivent viser l'API 36 : c'est le réglage actuel du projet. [Source Google](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en).
- Apple a modifié ses règles le 16 octobre 2026. [Règles Apple](https://developer.apple.com/app-store/review/guidelines/).
- Après un remboursement, les étoiles déjà créditées ne sont pas reprises automatiquement.
