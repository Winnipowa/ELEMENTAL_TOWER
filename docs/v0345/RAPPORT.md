# Elemental Tower V34.5 — Préparation et lisibilité

Base : Elemental_Tower_V34.4.zip, conservé intact. Port de test 4193. Aucun déploiement, modification GitHub ou Google Sheet.

## Modifications
- Jouer ouvre directement le sélecteur de carte et d'âme ; un seul mode public, Infini. Les quatre terrains existants restent disponibles selon la possession (Clairière et Vallée gratuites). Les cartes et âmes verrouillées renvoient à la boutique. Aucun lancement automatique avant validation. Reprendre une sauvegarde reste possible.
- Les modes de campagne ont été retirés des écrans Jouer, Préparation, Classements global et Amis. Le moteur historique, les données de campagne et les outils QA restent dans les sources pour compatibilité ; ils ne sont plus un mode sélectionnable dans le parcours normal. Le nouveau record local exclut les parties de campagne.
- Âmes : Étincelle +20 or au départ ; Azurine +2 relances gratuites au départ ; Pétaline +5 PV au Nexus après chaque vague (plafond 100) ; Comète +8 or après chaque vague. Valeurs provisoires. La sélection est propagée au moteur et enregistrée dans le checkpoint ; aucune réapplication du bonus initial lors d'une reprise. Les anciennes sauvegardes sans âme de partie utilisent Étincelle. Les âmes restent accessibles avec les étoiles gagnées en jouant.
- Trois quêtes quotidiennes affichées directement après le bouton Jouer sur l'accueil : progression, gain et récupération. Quête hebdomadaire de victoire remplacée par deux parties infinies ayant atteint au moins la vague 25. Les données antérieures restent conservées et le nouveau compteur démarre à zéro ; une ancienne récompense déjà récupérée pour ce même emplacement hebdomadaire n'est pas versée une seconde fois.
- Panneaux Augments/Familles et bouton Renforts masqués durant les modales et la pause, puis restaurés sans modifier leurs états de repli. Le bouton Retour est masqué pendant les augments obligatoires ; le bouton d'annulation de la forge reste disponible.
- Nouvelle version du paquet et lanceur local. Catalogue régénéré pour maintenir l'empreinte du moteur.

## Recette
- `npm test` : 175 tests réussis, 0 échec. Node 22.16 utilisé dans l'environnement ; le projet recommande Node 24.
- `python tests/v345-browser.py` : 17 contrôles réussis. Application et moteur réels intégrés dans une fixture Chromium srcdoc, API simulées et assets externes bloqués. Contrôles à 320/390/430 px : sélection sans campagne, possession, mise en page, lancement réel du moteur Infini sur la Vallée, absence du Retour et des panneaux en modale, réapparition des panneaux, conservation de leur état, 4 bonus vérifiés dans le moteur, âme enregistrée dans le checkpoint, aucune erreur JavaScript observée pendant les contrôles initiaux.
- Mesures des bonus : or initial Étincelle 130 contre 110 pour les trois autres ; relances initiales Azurine 3 contre 1 ; à partir de 70 PV, Pétaline remonte à 75 contre 70 ; Comète 135 or après une vague contre 127 pour les autres à partir de 100 or.

## Limites
- Les bonus d'âme sont des hypothèses de test, pas un équilibrage validé sur une partie complète. Le classement reste local et non validé côté serveur par relecture de partie. Les protections V34.4 n'ont pas été modifiées.
- Les contrôles navigateur ne constituent pas une recette HTTP intégrale avec assets, smartphone physique ou reprise effective après fermeture du navigateur. Les captures de fixture n'illustrent pas les assets réels. Aucun paiement réel.
