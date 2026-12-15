# V39 — Cascades du Jardin stellaire, rareté des Augments, design system, comptes, écran de chargement

Branche : `feature/v39` (depuis `feature/v38`). Rien n'est fusionné dans `main`.

| Sujet | Contenu | Fichiers |
|---|---|---|
| Cascades | L'effet des cartes de base est étendu au Jardin stellaire et à ses apparences | `scripts/make-falls.py`, `meta/data/boards.json`, `meta/art/engine/decor/fall-garden-*`, `meta/engine/v39.css` |
| ET-051 | Taux affichés + au moins une offre en lien avec la composition | `chaos-rules.js` (`RELEVANCE`), `scripts/v39-runtime.inc.js` |
| ET-048 | Jetons communs, composants alignés, page de référence | `meta/ds39.css`, `meta/design-system.html` |
| ET-059 | Comptes joueur : serveur et interface | `scripts/account-service.mjs`, `meta/account39.js`, `meta/account39.css` |
| ET-060 | Écran de chargement au lancement et avant un combat | `meta/loading39.js`, `meta/loading39.css`, `meta/index.html` |

## Cascades animées sur les autres cartes

Le Jardin stellaire (illustration `arena-map.webp`) reçoit la même cascade animée que la Clairière et la Vallée : filets qui descendent, mousse, gouttes et rides du bassin. Ses trois cascades sont traitées :

- en haut à gauche ;
- sous l'arche à gauche ;
- à droite.

Les apparences **Lagune cosmique** et **Ruines de comète** utilisent cette même carte, teintée par un filtre. Le même filtre s'applique désormais aux cascades et aux lueurs. Sans cela, l'eau resterait bleue sur une illustration verte ou dorée.

Les fonds nettoyés et les masques viennent de l'illustration, sans nouvel asset dessiné. Ils sont produits par un script versionné : `python3 scripts/make-falls.py`. Pour ajouter une carte, il suffit de déclarer ses cascades dans ce script et dans `boards.json` → `decor30.falls`.

![Lagune](v039/cascades-lagune.png) ![Ruines](v039/cascades-ruines.png)

## ET-051 — Augments

La courbe de rareté vient de la V38 (55/35/10 jusqu'à la vague 10, puis 25/45/30 à partir de la vague 90). La V39 ajoute deux choses :

- **Taux visibles.** La fenêtre de choix affiche « Chances · vague N : Argent x % · Or y % · Prismatique z % ».
- **Offres pertinentes.** Si aucune des 3 offres ne concerne une famille ou une classe déployée, la dernière est remplacée par une offre qui en concerne une, quand il en existe encore.
  - Il n'y a un tirage supplémentaire que dans ce cas : sans composition, les graines donnent les mêmes offres qu'avant.
  - Le réglage est `ElementalChaos.RELEVANCE.guaranteeOne`.

## ET-048 — Design system

`meta/ds39.css` est chargé en dernier dans l'app et dans le combat. Il contient :

- **Jetons** : couleurs, raretés, arrondis (10 / 14 / 18 / 22 px), espacements, ombres, typographie, tailles tactiles (44 / 38 px), bouton principal.
- **Harmonisation** :
  - boutons secondaires du contenu : avant, 5 arrondis et des polices de 9 à 16 px ; après, 14 px d'arrondi et 13 px gras ;
  - état « choisi » en doré ;
  - forme commune du bouton principal ;
  - cartes à 18 px, fenêtres à 22 px ;
  - anneau de focus clavier doré.
- **Page de référence** : `meta/design-system.html`.

![Design system](v039/design-system.png)

Avant / après : `v039/ds-avant-apres-play.png`, `-ranking.png`, `-profile.png`.

Reste à faire : migrer les anciennes feuilles (shell, meta32, V34.x) vers les jetons au fil des écrans. Pour l'instant, `ds39.css` aligne les valeurs sans réécrire ces feuilles.

## ET-059 — Comptes joueur

Implémenté sur le **serveur Node local** (`npm start`, même base SQLite que le classement).

| Action | Fonctionnement |
|---|---|
| Inscription | E-mail + mot de passe (8 caractères au moins, une lettre et un chiffre ou un symbole). La progression locale est envoyée au compte (migration). L'identité de jeu et ses scores suivent le compte. |
| Connexion sur un autre appareil | Récupère la progression du compte. Si les deux appareils ont une progression différente, le joueur choisit laquelle garder. |
| Synchronisation | Chaque sauvegarde du jeu est envoyée après 3 s de calme, et aussi à la fermeture de la page. Une modification faite ailleurs entre-temps est détectée et le joueur choisit. |
| Récupération | Un code (XXXX-XXXX-XXXX-XXXX) est affiché une seule fois à la création, et renouvelé à chaque usage. |
| Mot de passe | Modifiable depuis la carte Compte. |
| Suppression | Protégée par le mot de passe. Efface le compte, sa sauvegarde en ligne et ses scores. La progression locale de l'appareil reste. |

**Sécurité :**

- mots de passe hachés avec scrypt, sel aléatoire, comparaison à temps constant ;
- même temps de réponse que l'e-mail existe ou non ;
- 10 essais par période de 10 minutes, par adresse IP et par e-mail ;
- cookie HttpOnly SameSite=Strict ;
- contrôle d'origine ;
- profil limité aux clés du jeu, 1 Mo au plus.

La carte **Compte** se trouve en haut de *Mon carnet* et des *Paramètres*.

![Compte](v039/compte-parcours.png)

**Pas encore fait :**

- **Site Cloudflare** (`hosting/worker`, D1) : l'API des comptes n'y est pas encore portée. Les comptes fonctionnent donc sur le serveur local, pas encore sur le site de test en ligne.
- **Apple / Google** : les boutons « bientôt » sont prévus, mais il faut des identifiants de production.
- **E-mail de récupération** : il faut un service d'envoi d'e-mails. Le code de récupération le remplace pour l'instant.
- **Validation serveur** des monnaies et achats : le profil reste fourni par le client.

## ET-060 — Écran de chargement

- **Au lancement.** L'écran fait partie du HTML : il n'y a jamais d'écran blanc. La progression suit des étapes réelles :
  - page analysée, puis app démarrée (premier écran rendu) ;
  - polices prêtes ;
  - illustrations de l'écran terminées.

  L'écran reste au moins 350 ms et disparaît au plus tard après 8 s.
- **Avant un combat.** Le panneau « Le sanctuaire s'éveille » suit les étapes réelles du chargement du moteur :
  - ouverture ;
  - lecture du moteur (2,3 Mo, avec un reflet animé sur la barre plutôt qu'un pourcentage inventé) ;
  - moteur prêt ;
  - illustrations.

  Il se retire au signal « prêt » du moteur, et la progression ne recule jamais.
- **Mouvement réduit** : ni pulsation ni reflet.

![Lancement](v039/chargement-lancement.png) ![Combat](v039/chargement-combat.png)

## Tests

- `npm test` : 216 / 216.
  - `tests/account.test.mjs` : règles, inscription, migration, connexion, conflit, récupération, mot de passe, suppression, limites.
  - `tests/v39.test.mjs` : offre pertinente garantie, tirage inchangé sans composition, données des cascades.
- `npm run test:v39` : cascades et filtre de teinte, taux affichés, écran de chargement (lancement et combat, progression qui ne recule jamais), jetons et boutons alignés, parcours complet d'un compte sur deux appareils.
- Non-régression : `test:v36`, `test:v37`, `test:v38`, `siege35-browser`.
- Non lancées ici : les suites qui exigent Edge (`battle23-browser`…).
