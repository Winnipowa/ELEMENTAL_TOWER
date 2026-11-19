# Elemental Tower 0.25 — Nexus, augments et familles visuelles

Jouer : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Interface en combat

- Vie du Nexus : barre de 21 à 24 px, libellé Nexus et PV / 100, contraste renforcé ; alerte rouge sous 25 PV. Toujours en bas du terrain.
- XP du Nexus : une seule fonction calcule et affiche le progrès. Les appels successifs du HUD ne réinitialisent plus la fraction acquise dans la vague. Dimensions et chiffres stables.
- Panneau de sélection : nom, étoiles et Détails alignés à gauche ; largeur adaptée au contenu. Bouton Vendre supprimé. La revente se fait en glissant une unité vers la boutique ; la vente du terrain reste interdite pendant une vague.

## Augments pendant une vague

Le bouton Augment peut ouvrir un choix pendant une attaque, avec le même prix progressif. Le combat entier est suspendu pendant le choix (déplacements, attaques, poison, brûlure, soins, mana et horloge). Annuler ne coûte rien. Le coût est débité une seule fois au choix du pouvoir ; la vague reprend ensuite, sans modifier la composition ni les emplacements du terrain. Les coûts, les raretés mixtes et les achats de rang étoilé sont conservés ; les paliers étoilés restent achetables entre les vagues.

## 37 gardiens et neuf familles visuelles

La première famille définit la couleur et les formes du gardien. La seconde reste une affinité de synergie. Les deux familles continuent de compter dans les bonus.

Chaque famille principale a au moins un Commun, Rare, Épique et Légendaire. Les cartes de la collection sont triées par rareté à l’intérieur de leur famille.

| Famille principale | Commun | Rare | Épique | Légendaire |
|---|---|---|---|---|
| Aurore | Luma | Vigie | Égide | Élya |
| Sylve | Mousse | Bastion | Fougri | Sylvar, Ronce |
| Crépuscule | Ombre | Nyma | Nyx | Nocturne |
| Foudre | Orage | Volt | Raïka | Tempest |
| Écho | Néma | Mira | Rune | Lyra |
| Braise | Solis | Pyra | Hélia | Cendre |
| Marée | Aqua | Aéri | Ondine | Corail |
| Givre | Flocon | Cristal | Givre | Noctis |
| Souffle | Brume | Zéphyr | Cirrus | Alizé |

Les dix nouveaux gardiens sont Pyra, Aqua, Ondine, Flocon, Cristal, Rune, Ombre, Nyma, Nocturne et Cirrus. Aqua, Flocon et Ombre font partie du vivier de départ ; les autres se débloquent aux vagues indiquées dans la collection. Élya se débloque à la vague 12. Les gardiens déjà acquis restent acquis.

Répartition ajustée : Élya devient légendaire ; Fougri, Hélia et Givre deviennent épiques ; Néma et Brume communs. Leurs coûts d’achat suivent cette répartition. Le Nexus maximal conserve 15 % de légendaires et aucun légendaire ne tombe avant douze vagues.

Couleurs : Aurore ivoire et or ; Sylve végétal vert ; Crépuscule violet sombre ; Foudre bleu électrique ; Écho violet arcanique ; Braise orange et feu ; Marée turquoise aquatique ; Givre bleu glacé ; Souffle blanc et turquoise pâle.

## Illustrations

85 nouveaux portraits : dix nouveaux gardiens et sept refontes (Élya, Égide, Vigie, Volt, Noctis, Brume, Alizé), chacun en 1★ à 5★. Les autres visuels sont conservés. Cristal a reçu un détourage corrigé pour retirer une aura blanche. Les sprites sont cadrés en 512 × 512, transparence conservée. Petit esprit rond en 1★, silhouette plus élancée au milieu et forme épique en 5★.
Outil de génération intégré image_gen. Prompts et références : ART-PROMPTS-0.25.json ; sources finales : art-sources-0.25/ ; export : ART-EXPORT-0.25.json ; fichiers utilisés : meta/art/galaxy/.

## Développement et conservation

Node 24. npm start sert le jeu sur http://127.0.0.1:4187. Après modification des données ou des scripts runtime : npm run build:catalog. Les données de roster durables sont dans meta/data/roster-0.25.json, dual-families.json et taxonomy-0.23.json.
npm test et npm run test:browser vérifient les règles et interfaces. PLAYWRIGHT_PATH peut désigner une installation Playwright externe ; Edge est utilisé en local.
Les tests à données synthétiques restent locaux. Aucun faux score n’est ajouté au classement public. Le classement publié utilise D1 ; progression et cosmétiques restent stockés sur cet appareil. Aucun paiement réel n’est intégré.
Les règles de la 0.24 restent en vigueur : achats et fusions possibles en réserve à tout moment, aucune modification de déploiement pendant une vague, aucun déploiement automatique après achat ou cadeau.

## Validation de cette version

105 tests unitaires/API et 145 contrôles navigateur réussis sur 18 suites. Vérifications mobiles 320 / 390 / 430 px, vrais glisser-déposer, mutation du remplissage XP et suspension des dégâts dans la durée pendant un choix d’augment. Contrôle public dans audit/public-smoke.json.
