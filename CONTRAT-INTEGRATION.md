# Contrat d’intégration — Chaos 0.7

## Deux systèmes de règles

Le build V0.17 reste la base des gardiens, du rendu et de l’expédition classique. Le mode Chaos infini ajoute des règles expérimentales dans chaos-rules.js et chaos-runtime.inc.js. Son identifiant est elemental-tower-chaos-0.7.0.

La version unifiée 0.6 reste dans son dossier et son ZIP propres. Elle peut servir de comparaison sans ces changements de gameplay.

## Lancement

Le GameBridge transmet collection admissible, session, mode (endless/story), graine numérique, ambiance (night/dawn/jade), demande de reprise et préférence d’animation réduite. Il attend le ready du moteur et vérifie collection, version, fenêtre et origine.

La reprise infinie lit un point de préparation local validé. Elle conserve son ancienne identité d’expédition, sa graine et son ambiance, même si de nouvelles valeurs sont affichées dans la préparation.

## Échanges et résultats

Les événements ready, error et run-completed restent transportés par postMessage. Le résultat contient mode, graine, issue, vagues franchies, durée, composition et augments Chaos. Le connecteur valide les IDs, les rangs et les bornes avant présentation.

Le mode infini se termine par une défaite. Sauver et quitter produit une suspension lorsqu’un point de reprise valide correspond à la session ; celle-ci ne crée pas de résultat terminé. Le mode classique conserve victoire/défaite/abandon.

Les limites de transport (un million de vagues, durée bornée et 5000 choix maximum) sont des limites techniques de validation, sans prétention de jouabilité à ces niveaux.

## Stockage

- Reprise : elemental-tower.chaos.checkpoint.v1
- Carnet : elemental-tower.chaos.career.v1
- Choix d’ambiance/mode : elemental-tower.chaos.settings.v1
- État auxiliaire : elemental-tower.chaos.meta.v1
- Préférences d’interface : clé dédiée existante, conservée.

Une seule reprise infinie par origine et navigateur. Commencer une nouvelle run demande confirmation si une reprise existe. Les états des générateurs boutique et augments sont sérialisés ; les vagues sont calculées directement à partir de la graine et de leur numéro.

En cas de conflit entre onglets ou de stockage indisponible, les écritures sont bloquées et les données précédentes préservées. Une sauvegarde corrompue ne peut pas être restaurée comme une partie valide. Aucune migration automatique des sauvegardes d’autres versions.

## Reprise entre les vagues

Le point est mis à jour pendant la préparation et avant chaque vague. Il ne sérialise pas les ennemis et projectiles en cours. Interrompre une vague revient au dernier point de préparation ; l’interface l’indique explicitement.

Le code de validation vérifie version, mode, IDs de collection/unités/offres, rangs, identité des unités, ressources, choix d’augments, niveaux plafonnés, apparence et statistiques. Ce contrôle évite les reprises incompatibles ; il ne constitue pas une validation serveur contre la triche.

## Travail à deux

Le collègue peut reprendre les règles pures et leurs tests dans son moteur source. Les hooks utiles sont : génération de vague, plan d’attaque, pré-impact, mort d’ennemi, fin de cycle, compétence, fusion, fin de vague et sauvegarde de préparation.

Les maquettes économiques ne sont pas raccordées aux nouveaux résultats. Avant un classement ou une vente, prévoir les contrats de progression, les achats vérifiés, la restauration et la synchronisation nécessaires.

## Couche UX 0.7.1

La couche simple-runtime.inc.js intervient après le runtime Chaos. Elle simplifie le HUD, replie la réserve vide et automatise le premier placement sans modifier le coût, les unités, les règles de fusion ou la résolution du combat. Les achats suivants sont sélectionnés en réserve pour guider le placement.

Les messages internes leave-request et results-request sont vérifiés par le même contrôle de fenêtre/origine/session que les résultats. Ils permettent de quitter depuis le menu de pause et de continuer depuis l’écran de fin, sans bandeau parent permanent.

Les clés de sauvegarde et la version de règles sont conservées. Le son activé/désactivé est enregistré dans la clé locale elemental-tower.audio.enabled.

## Surcouche visuelle 0.7.2

fantasy-runtime.inc.js raccorde le nouveau sprite transparent d’Élya au système SVG existant, dans le même repère 192×192 que le rendu procédural précédent. Le rôle, les statistiques, la rareté, les familles et les compétences restent ceux du moteur. fantasy-views.js ne trie la collection que pour sa présentation ; la collection admissible et le tirage de la boutique ne sont pas réordonnés.

La commande build:catalog synchronise les trois couches, extrait les données canoniques puis applique decorate-catalog.mjs pour le chemin visuel d’Élya. Les familles graphiques des références ne sont pas introduites comme nouvelles règles.
