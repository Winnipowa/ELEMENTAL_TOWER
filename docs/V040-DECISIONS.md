# V40 — Décisions commerciales et produit

Mise à jour du 15/12/2026, après le playtest Web. Les décisions produit ci-dessous priment sur les propositions antérieures ; elles ne constituent pas une preuve d'implémentation. Voir [V040-PLAYTEST-15-12.md](V040-PLAYTEST-15-12.md).

## Orientations décidées par Robin

| Sujet | Orientation |
|---|---|
| ET-042 à ET-045 — Classement | Classer toutes les tentatives valides enregistrées, et pas uniquement le meilleur score de chaque joueur ; historique personnel, global, amis, comparaison au record précédent et animation des parties dépassées (inspiration The Crew). |
| MON-001 — Progression permanente | Les gardiens débloqués via achat participent au classement ; une collection enrichie augmente le potentiel stratégique. |
| ET-019 / MON-006 — Déblocages | Monnaie gagnée en jouant, monnaie obtenue via publicité facultative, achats directs en euros et packs par élément (Braise, Foudre…). Déblocages permanents persistants. Simulations dans le périmètre MVP. |
| ET-046 — Publicités | Récompenses facultatives : monnaie de déblocage, seconde chance, augments et rerolls selon les décisions précédentes. Crédit unique et aucune publicité forcée. |
| Évolution du catalogue | Après lancement, enrichir les gardiens, notamment en puissance et spécialisation ; préserver l'intérêt des gardiens existants et surveiller l'équilibrage. |
| MON-008 | Tirelire et pass quotidien après publication. |

## Précisions du dernier appel

| Sujet | Décision / statut |
|---|---|
| Musique | 4 états : accueil, première phase jusqu'à 50, deuxième jusqu'à 100, phase avancée après 100 ; style et frontières exactes à valider. |
| Âmes | Suppression du produit décidée ; migration et remplacement des possessions/récompenses à définir. |
| Profil | Bannières personnalisables, icônes de défis progressifs 1–5★ ; instantané du profil à chaque score enregistré. |
| Classement | Une entrée par partie, anciens profils figés. Proposition de scores artificiels pour créer des repères : recommander des repères IA explicitement identifiés ou un classement de démonstration isolé, sans les confondre avec les vrais joueurs. À arbitrer. |
| Monnaies | X = combat, Y = récompense gratuite de fin de partie, Z = premium issue d'euros (étoile violette actuelle). Noms et taux à définir. |
| Sorts | Achat avec l'argent du jeu ; X est l'interprétation de travail pour les sorts en combat, à confirmer. Pas de paiement Z imposé par défaut. |
| Versus / multijoueur | Report explicite après le MVP, sans échéance. |

> Décisions du 15/12 appliquées le 16/12 : voir [V040-CONSOLIDATION.md](V040-CONSOLIDATION.md), qui tient la liste à jour des arbitrages.

## Arbitrages encore ouverts

| Sujet | Point à décider |
|---|---|
| MON-001 | Éligibilité au classement compétitif des parties utilisant une résurrection ou des consommables ponctuels ; historique personnel conservé dans tous les cas. |
| MON-001 / MON-006 | Modalités d'obtention gratuite de chaque gardien, contenu des packs, prix, taux de monnaie et équilibre. |
| Prix des étoiles | 2,99 €, 4,99 € et 9,99 € pour 300, 700 et 1 600 étoiles : exemples à valider. |
| Publicités | Montants des récompenses, plafonds et fréquence ; aucun nouveau tarif ou quota fixé. |
| MON-009 | Envoi des mesures au serveur : ancienne proposition de conservation locale sans consentement, à confirmer. |
| Classement hors ligne | Ancienne proposition : accepter en test les parties envoyées après coup (`score_checks.online = 0`). Règle de production à confirmer. |

Aucun paiement réel, déploiement ou compilation native autorisé par cette mise à jour documentaire.
