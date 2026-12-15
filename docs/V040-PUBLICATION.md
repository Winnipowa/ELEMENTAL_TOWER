# V40 — Préparer la publication iOS et Android

Rien n'a été publié, acheté ni envoyé. Ce document liste ce qui est prêt et ce qui bloque.

## Prêt

- `npm run build:mobile` produit `mobile/www`, une version « release » sans outils de test, sans crédit de test et sans achat ni publicité simulés.
- `mobile/` contient la configuration Capacitor. `tests/release40-browser.mjs` contrôle 11 écrans de cette version : débordements, fichiers manquants, erreurs, textes de prototype.
- `meta/commerce40.js` fournit les deux points de branchement : `useStore({products,purchase})` pour les achats Apple et Google, `useAds({rewarded})` pour la publicité récompensée.
- Suppression de compte dans le jeu, avec effacement de la sauvegarde, des scores et des amis.
- Comptes, amis, contrôle des scores et portefeuille premium écrits pour le Worker Cloudflare et D1, avec la migration `hosting/drizzle/0001_v40_accounts.sql`.

## Ce qui bloque

| Blocage | Qui | Détail |
|---|---|---|
| Comptes développeur Apple et Google | Robin, Warwi | Inscription payante, au nom d'une personne ou d'une société |
| Identifiant de l'application | Robin, Warwi | `com.elementaltower.game` est provisoire et définitif après la première publication |
| Mac avec Xcode | Robin, Warwi | Nécessaire pour construire et signer la version iOS |
| JDK | Robin | Le SDK Android est installé sur ce PC, mais pas Java |
| Serveur en ligne | Robin, Warwi | Migration D1 et déploiement à autoriser |
| Liaison application–serveur | Technique | Le jeu appelle `/api/…` sur sa propre adresse avec un cookie `SameSite=Strict`. Dans l'application installée, l'adresse est locale : il faudra une adresse d'API et un jeton. Sans cela, l'application fonctionne hors ligne, sans compte ni classement |
| Vérification des reçus d'achat | Technique | `/api/purchases/verify` répond 501 tant que les identifiants des magasins manquent. Le jeu utilise encore le solde premium local : il faudra lire `/api/wallet` quand les achats réels seront activés |
| Connexion Apple et Google | Technique | Emplacement prévu, identifiants manquants |
| E-mail de récupération | Robin, Warwi | Service d'envoi à choisir. Le code de récupération fonctionne déjà |
| Politique de confidentialité et conditions | Robin, Warwi | Éditeur, contact, hébergeur et durée de conservation à fournir |
| Tests sur téléphones | Robin, Warwi | Aucun appareil physique n'a été testé |

## Obligations à respecter

- **Android** : les nouvelles applications doivent viser Android 16 (API 36) depuis le 31 août 2026, avec une prolongation possible jusqu'au 1er novembre 2026. [Source Google](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en).
- **Apple** : les règles de validation ont été modifiées le 16 octobre 2026. [Règles Apple](https://developer.apple.com/app-store/review/guidelines/).

À confirmer sur les pages officielles avant l'envoi (non vérifié ici) :

- test fermé exigé par Google pour les comptes personnels récents (nombre de testeurs et durée) ;
- lien web de suppression de compte demandé par Google ;
- obligation de proposer une connexion équivalente à « Se connecter avec Apple » si la connexion Google est ajoutée ;
- affichage des probabilités pour les tirages vendus contre de l'argent ;
- version minimale de Xcode ;
- règles Apple sur les jeux web enveloppés dans une application.

## Essai sur téléphone

1. Lancer une partie, aller à la vague 10, fermer l'application, rouvrir et reprendre.
2. Passer en arrière-plan pendant un combat puis revenir.
3. Jouer 30 minutes au-delà de la vague 80 : fluidité, chauffe, batterie.
4. Vérifier l'encoche, la barre du bas et les écrans de 360 à 430 px de large.
5. Couper le réseau, terminer une partie, rétablir le réseau, vérifier l'envoi du score.
6. Créer un compte, se connecter sur un second téléphone, choisir une progression, supprimer le compte.
