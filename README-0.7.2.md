# Elemental Tower — Fantasy violet et or

Version **0.7.2-fantasy.1**, prototype du 15 novembre 2026. Le nouveau mode principal est un tower defense infini où la composition émerge des tirages de boutique et des augments. Le moteur V0.17 fourni sert de base ; les règles du Chaos sont une nouvelle proposition jouable, distincte des règles du collègue.

## Jouer

Prérequis : Node.js 24 ou plus récent, et un navigateur récent.

1. Décompresser le ZIP dans un dossier.
2. Sous Windows, double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4187/meta/index.html**.
4. Cliquez sur **Jouer** à l’accueil. Les réglages facultatifs sont sous **Options de partie**.

En terminal, depuis ce dossier :

```powershell
npm start
```

Fermez la fenêtre de lancement de l’ancienne version avant de lancer cette version sur le même port. Les clés du carnet et des reprises sont conservées.

Ctrl+C arrête le serveur. Aucune installation npm n’est nécessaire pour jouer. Ne pas ouvrir directement le HTML par double-clic : les modules et le catalogue JSON nécessitent le serveur local.

Si le port est déjà occupé, arrêter votre ancienne session ou choisir un autre port :

```powershell
$env:PORT=4188
npm start
```

La sauvegarde dépend de l’adresse et du navigateur : changer de port ou de profil de navigateur crée un autre espace de sauvegarde. Le serveur fourni écoute seulement sur le PC. Il n’est pas configuré pour les tests sur téléphone ou un hébergement public.

## Direction visuelle

Cette version rapproche le jeu des références fournies : forêt indigo/violette, accents orchidée et or doux, titres Cormorant Garamond et textes Nunito. Les polices sont embarquées avec leurs licences. Un nouveau fond illustré et le sprite ailé d’Élya sont intégrés au jeu ; les autres gardiens et les données de combat sont conservés.

L’accueil possède une galerie de quatre gardiens. Elle est purement visuelle : elle ne choisit pas votre équipe de départ. Les trois onglets, le lancement direct et les détails repliés sont conservés. Voir **DIRECTION-ARTISTIQUE.md** et **ASSETS-ET-PROMPTS.md**.

## Comment jouer au Chaos

1. Cliquer sur Jouer. Le décor se choisit dans Sanctuaire ; mode et code de partie restent facultatifs dans les options.
2. Choisir l’un des trois pouvoirs de départ tirés au sort.
3. Acheter un gardien : le premier se place automatiquement. Les suivants sont sélectionnés en réserve ; toucher un emplacement libre ou une copie compatible pour les placer ou fusionner.
4. Fusionner deux copies identiques de même rang pour gagner une étoile.
5. Lancer la vague. Le terrain est verrouillé pendant le combat ; la préparation reste libre entre les vagues.
6. Après chaque boss, toutes les quatre vagues, ajouter ou améliorer un augment.
7. Survivre le plus longtemps possible et comparer ses compositions.

La boutique est aléatoire dès le départ. Deux relances sont gratuites au début ; chaque vague terminée en ajoute une. Les flux de tirage boutique, augments et vagues sont séparés. Même graine et mêmes décisions reproduisent les tirages, sans garantir des simulations physiques identiques à la frame près.

Les huit emplacements et le chemin restent fixes. L’aléatoire porte sur l’équipe à construire, les augments et la composition des vagues. Les menaces suivantes sont annoncées pendant la préparation.

## Pouvoirs et personnalisation

13 augments exécutables : Prisme fractal, Orage ricochet, Hiver éternel, Brise-glace, Supernova, Source arcanique, Résonance ultime, Hypercadence, Horizon astral, Forge des possibles, Fortune insolente, Puissance instable et Souffle du sanctuaire.

Exemples : Prisme + Orage ; Hiver + Brise-glace + Supernova ; Hypercadence + Source + Résonance. Les effets ne créent pas de procs récursifs. Les choix devenus au niveau maximal sont retirés des offres. Les limites précises sont affichées dans la bibliothèque des pouvoirs.

L’onglet **Sanctuaire** propose trois ambiances gratuites : Nuit améthyste, Aube dorée et Rêve de jade. Ce sont des variations colorimétriques du décor existant, sans modification de chemin, de hitbox ou de statistiques. Aucun achat n’est implémenté.

L’**expédition classique de 12 vagues** reste accessible dans la préparation pour comparer les deux expériences. Ses règles de combat d’origine sont conservées ; les nouveaux pouvoirs appartiennent au mode infini.

## Sauver et reprendre

Le menu de pause permet de continuer, régler le son ou sauver et quitter. La run infinie est enregistrée pendant la préparation, après les achats, placements et choix, puis juste avant chaque vague. **Sauver et quitter** permet de revenir au dernier point de préparation : une vague interrompue recommence depuis son début. Ce n’est pas une sauvegarde de l’instant exact du combat.

La reprise conserve l’équipe, les étoiles, l’or, la vie, les offres, les augments, les états des générateurs aléatoires et l’ambiance. Commencer une nouvelle run demande confirmation lorsqu’un point de reprise existe. Une run mise de côté n’est pas ajoutée aux résultats terminés.

Le carnet enregistre les 200 dernières sessions terminées et les records infinis locaux. Il possède une nouvelle clé ; les données de la version 0.6 ne sont pas remplacées. Le changement d’application met le combat en pause. Pas de synchronisation cloud.

Tous les gardiens sont accessibles pour tester les compositions. Ce choix d’intégration ne fixe pas votre futur parcours de déblocage. Les rangs, l’or et la composition restent temporaires, comme dans le moteur fourni.

Les anciennes maquettes commerciales restent accessibles à titre de référence, sans paiement. Pas de compte, classement serveur ou récompense commerciale. Le plaisir de jeu, la durée des runs, l’équilibrage et les performances sur téléphone restent à valider avec des joueurs.

## Travail à deux

Les gardiens et les règles classiques proviennent du build V0.17. `meta/engine/chaos-rules.js` contient les nouvelles règles pures ; `scripts/chaos-runtime.inc.js` contient leur raccordement au moteur. `npm run build:catalog` synchronise ce raccordement, puis régénère le catalogue et les ressources partagées.

Après remplacement du moteur, exécuter :

```powershell
npm run build:catalog
npm test
```

La couche UX se trouve dans `meta/simple-views.js`, `meta/simple-ui.css` et `scripts/simple-runtime.inc.js`, synchronisée par `scripts/sync-ux.mjs`. Voir **UX-CHANGES.md** pour le détail. La surcouche visuelle est dans `fantasy-ui.css`, `fantasy-combat.css`, `fantasy-views.js` et `fantasy-runtime.inc.js`. Le catalogue est ensuite décoré par `scripts/decorate-catalog.mjs`, sans changement des statistiques.

Le générateur dépend de la structure du build V0.17 : remplacer le moteur demande de reporter explicitement les branchements du Chaos et de rejouer les tests. Ne pas écraser ce fichier avec un autre HTML en supposant une compatibilité automatique. Pour la suite, porter les règles Chaos dans le vrai projet source du collègue et prévoir un export JSON officiel. Le contrôle d’empreinte détecte les catalogues périmés.

Le contrat est décrit dans `CONTRAT-INTEGRATION.md`. Les archives de conception sont conservées sous `references/github-main/`, sans appliquer automatiquement leurs propositions au moteur.

## Vérifier

Les tests unitaires utilisent uniquement Node :

```powershell
npm test
```

Pour reproduire les tests navigateur sur Windows avec Edge installé :

```powershell
npm ci --ignore-scripts
npm run test:browser
```

Les captures et le compte rendu des vérifications sont dans `audit/`. Voir **AUDIT.md** pour les sources, les changements et les limites exactes.
