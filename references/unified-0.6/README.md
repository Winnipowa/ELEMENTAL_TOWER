# Elemental Tower — Version unifiée

Version **0.6.0-integration.1**, assemblée le 15 novembre 2026 à partir des archives fournies. Prototype jouable local : interface avancée, moteur V0.17, catalogue partagé, carnet persistant et objectifs locaux.

## Jouer

Prérequis : Node.js 24 ou plus récent, et un navigateur récent.

1. Décompresser le ZIP dans un dossier.
2. Sous Windows, double-cliquer sur **LANCER-LE-JEU.cmd**. Garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4186/meta/index.html**.
4. Monde → Préparer l’expédition → Lancer l’expédition.

En terminal, depuis ce dossier :

```powershell
npm start
```

Ctrl+C arrête le serveur. Aucune installation npm n’est nécessaire pour jouer. Ne pas ouvrir directement le HTML par double-clic : les modules et le catalogue JSON nécessitent le serveur local.

Si le port est déjà occupé, arrêter votre ancienne session ou choisir un autre port :

```powershell
$env:PORT=4187
npm start
```

La sauvegarde dépend de l’adresse et du navigateur : changer de port ou de profil de navigateur crée un autre espace de sauvegarde. Le serveur fourni écoute seulement sur le PC. Il n’est pas configuré pour les tests sur téléphone ou un hébergement public.

## Ce qui est réuni

- L’interface Monde, Collection, Codex, Préparation, Profil, paramètres et maquettes commerciales.
- Le moteur V0.17 : 12 vagues, boss, boutique, réserve, fusions 1★–5★, compétences, augments et synergies.
- Les 14 gardiens du moteur, 5 familles et 3 classes dans la collection et le Codex, avec leurs véritables identifiants et données de prototype.
- Des images de fiches extraites du moteur ; les quatre gardiens sans portrait peint utilisent son rendu SVG procédural.
- Un carnet local : nom, résultats, statistiques, objectifs permanents et export JSON.
- Un mode de simulation QA distinct, exclu du carnet des combats.

Tous les gardiens sont accessibles pour tester les compositions. Ce choix d’intégration ne fixe pas votre futur parcours de déblocage. Les rangs, l’or et la composition restent temporaires, comme dans le moteur fourni.

Missions quotidiennes/hebdomadaires, Boutique et Pass restent des maquettes de démonstration. Aucun paiement, compte, classement serveur, récompense commerciale ou déblocage permanent de gardien n’a été ajouté. Une victoire complète en jeu normal et l’équilibrage demandent encore une validation humaine.

## Travail à deux

Le collègue maintient `meta/engine/elemental-tower.html`. L’interface lit le catalogue généré dans `meta/data/catalog.integrated.json` ; elle ne redéfinit pas les statistiques du combat.

Après remplacement du moteur, exécuter :

```powershell
npm run build:catalog
npm test
```

Le générateur dépend de la structure du build V0.17 : un changement de structure peut demander une adaptation. Pour la suite, privilégier un export JSON explicite et versionné depuis le projet source du moteur. Le contrôle d’empreinte empêche de valider silencieusement un catalogue périmé.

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
