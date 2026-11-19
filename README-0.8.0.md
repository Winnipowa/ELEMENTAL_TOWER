# Elemental Tower — 0.8.0

Prototype jouable du 15 novembre 2026. Cette version intègre les retours sur le mode **Infini / Chaos** : rythme, tourelles destructibles, soutiens, boutique automatique et interface. Les anciennes versions sont conservées séparément.

## Lancer

1. Décompresser le ZIP et fermer le serveur de l’ancienne version.
2. Double-cliquer sur **LANCER-LE-JEU.cmd**, garder sa fenêtre ouverte.
3. Ouvrir **http://127.0.0.1:4187/meta/index.html**, puis **Jouer**.

Node.js 24+ requis ; aucune installation npm nécessaire pour jouer. En terminal : `npm start`. Ctrl+C arrête le serveur. Ne pas ouvrir directement le HTML. Le serveur reste local au PC : ce prototype web en format portrait n’est pas encore une application Android/iOS distribuable.

## Changements principaux

- Orage devient un esprit nuageux bleu ; Volt un éclair doré anguleux. Visuels communs au jeu et à la collection.
- Synergies toujours visibles : nom + progression, détails au toucher.
- Ennemis plus rapides ; dès la vague 3, des sapeurs frappent et peuvent détruire les tourelles.
- Boutique renouvelée gratuitement en fin de vague. Le cadenas conserve les offres, y compris les cases déjà achetées. Les relances manuelles restent disponibles.
- Première vague 8 secondes après le premier achat ; suivantes après 8 secondes de préparation. Un choix d’augment n’est jamais chronométré. Après validation, un nouveau délai complet commence. **Lancer maintenant** permet d’anticiper.
- Plantes : soins des tourelles et du Nexus ; Solis/Brume : boucliers ; Mira : revenus ; Élya : meilleures probabilités de rareté.
- Huit petits bonus d’emplacement, différents selon le code de partie, stables pendant la run. Toucher un emplacement affiche son effet ; la fiche du gardien placé le rappelle.
- Boutons Retour dans les menus et en combat. En combat, Retour ouvre la pause ; **Retour à l’accueil** sauvegarde et quitte.
- Augments avec description courte et rubrique **Détails** dépliable.

Deux copies identiques du même rang fusionnent, jusqu’à 5★. Le terrain reste verrouillé pendant les vagues ; la réserve est invulnérable. Une tourelle détruite ne donne pas d’or de revente. Les PV et boucliers persistent entre les vagues.

Les nouvelles règles de défense, de boutique automatique et de préparation de 8 secondes concernent **Infini**. Le mode Expédition classique reste disponible comme référence, avec les nouveaux boutons Retour et synergies compactes.

## Sauvegardes

Les reprises 0.7 ne contiennent ni PV ni bonus et sont incompatibles avec 0.8. Elles restent présentes au chargement ; démarrer une nouvelle run les remplace. L’ancienne version peut encore les lire avant ce remplacement sur la même adresse. Les résultats du carnet 0.7 restent lisibles.

La reprise 0.8 conserve PV, boucliers, délais de soutien, bonus, cadenas, composition et flux aléatoires. Elle repart avec 8 secondes de préparation. Quitter une vague en cours reprend depuis la préparation précédente. Les sauvegardes dépendent du navigateur et de l’adresse ; changer de port crée un espace distinct. Aucun compte, paiement ou classement serveur.

## Développement

`npm run build:catalog` synchronise les extensions et reconstruit le catalogue. `npm test` vérifie les règles et adaptateurs. Après installation des dépendances de développement et de Microsoft Edge, `npm run test:browser` exécute les deux suites de navigateur.

Règles pures : `meta/engine/defense-rules.js`. Intégration : `scripts/defense-runtime.inc.js`. Ne pas modifier uniquement la copie injectée dans le HTML. **RETOURS-0.8.md** détaille les valeurs et vérifications. Les autres documents, dont README-0.7.2.md, décrivent les étapes précédentes.
