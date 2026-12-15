# V40 — Retours du playtest Web du 15 décembre 2026

Ce document complète le bilan technique V40. Les preuves automatisées précédentes restent acquises ; les écarts constatés en jeu priment pour la clôture produit. Aucun déploiement, achat réel ni compilation native demandé à ce stade.

## Résultats du questionnaire (8 validés sur 22)

Validés : accueil/navigation/Jouer ; Pass Premium (parcours visible) ; 3 emplacements gratuits + 5 achetables ; synergies et bonus ; lisibilité et fonctionnement des augments ; fusion/progression des gardiens ; boutique/packs d'étoiles (fonctionnement de base) ; publicité récompensée (parcours existant).

À vérifier : quêtes/récompenses ; missions de fusion 4★/5★ ; collection/déblocage ; boss/mini-boss ; difficulté après 100 ; résurrection ; vitesses/auto-vagues ; superposition fenêtres/alertes ; lisibilité hordes ; fluidité après 80 et 100 ; sauvegarde/reprise ; achats d'augments/sorts ; boosts temporaires. « À vérifier » ne signifie pas systématiquement un défaut.

## Lot A — Gameplay et simulation commerciale

- MON-003 : après publicité de résurrection, Nexus à 100 PV (déjà constaté), franchir la vague perdue, ouvrir la phase de préparation de la suivante avant de relancer le combat. Autoriser repositionnement des gardiens. Préserver les possessions et éviter toute duplication de récompense. Ce critère remplace la répétition de la vague perdue.
- ET-054 : poison plafonné à ×6 constaté à la vague 125 ; revoir la progression et les limites en cohérence avec les rangs, familles et vagues avancées. Aucune nouvelle valeur chiffrée imposée sans validation.
- MON-004 / MON-002 (complément de recette Premium) : ×1 gratuit ; ×2 et ×4 Premium ; auto-vague Premium désactivable ; Pass inclut les droits Premium. Contrôles dorés, état verrouillé explicite et activation simulable en version Web de test, sans paiement réel ni contamination des droits de production.
- MON-005 (complément gameplay distinct des boosts existants) : boutique en cours de partie, achats simulés d'augments et de sorts joueur utilisables. Exemple : The Floor is Lava transforme le chemin en lave et brûle les ennemis. Vérifier les sorts déjà prévus/implémentés avant d'en créer ; ne pas inventer de catalogue ou de prix.
- ET-046 : publicité de seconde chance validée comme parcours, compléter les simulations pour augment supplémentaire, reroll et autres récompenses déjà décidées ; succès, annulation, erreur et récompense unique. Pas de publicité forcée.
- ET-010 / ET-032 : vérifier boss, difficulté progressive, performances et sauvegarde ; aucune suppression des validations déjà acquises.

## Lot B — UX hors combat

- ET-026 / ET-027 : Pass directement visible et accessible depuis l'accueil ; quêtes terminées en vert avec état de validation évident ; vérifier missions de fusion 4★/5★.
- ET-048 : revoir la cohérence visuelle des menus et la collection. Un gardien dans son élément principal, en accord avec son identité ; filtres par rôles (tank, soigneur, dégâts, contrôle, soutien, etc.). Préserver les synergies secondaires de combat validées ; leur suppression éventuelle serait un arbitrage distinct. Revoir la finition UX avant publication ; migration technique exhaustive toujours reportée.
- ET-025 / ET-047 : boutique interactive et compréhensible ; cartes avec aperçu réel du terrain, âmes avec démonstration de leur pouvoir, bannières prévisualisées dans profil et classement ; état équipé/possédé/prix/effet clair. Préserver les achats simulés validés.

## Lot C — Classements et amis

- ET-043 / ET-044 / ET-045 : record local affiché 269 070 points, 213 vagues ; classement affiche 0 joueur/0 partie après le test. Diagnostiquer serveur local, mode/carte, compte et éligibilité (partie assistée) avant de conclure à une perte de score. Historique personnel, position et comparaison aux autres parties, progression de rang et classement des amis ; accès visible pour ajouter/gérer des amis. Aucun score ni joueur inventé. Règle compétitive MON-001 à arbitrer séparément.

## Précision produit — Classement de toutes les parties et progression permanente

Décision Robin du 15/12, inspiration The Crew : classer les tentatives enregistrées, et non uniquement le meilleur score de chaque joueur. Chaque partie valide garde son identifiant, joueur, score final, vague, date, mode/carte et informations d'assistance. Un même joueur peut figurer plusieurs fois. Historique personnel, comparaison au précédent record et position parmi les tentatives compatibles déjà enregistrées ; pendant la partie, afficher les tentatives dépassées au franchissement de leur score, puis confirmer le rang au résultat. Comparer à population constante pour le nombre de places gagnées, gérer les égalités de façon stable, dédupliquer les renvois réseau, ne jamais inventer un dépassement. Préserver les filtres par mode/carte et les amis. Le classement principal demandé comprend toutes les tentatives valides enregistrées, y compris avec gardiens débloqués par achat ; l'éligibilité des résurrections et consommables en cours de partie reste à confirmer explicitement (historique personnel toujours conservé).

Progression permanente : débloquer de nouveaux gardiens en jouant (monnaie gagnée), via publicité facultative donnant de la monnaie, par achat direct en euros ou par packs de famille (Braise, Foudre, etc.). Déblocages persistants liés au compte, indépendants du placement et des achats de gardiens pendant une partie. Vérifier les mécanismes existants ; catalogue, prix, taux de monnaie et règle d'obtention gratuite de chaque gardien restent à valider. Simuler les parcours sans paiement réel. Une collection plus riche doit permettre de nouvelles compositions et une progression de potentiel, sans promettre un meilleur score à chaque partie. Évolution après lancement : nouveaux gardiens plus puissants ou spécialisés, avec contrôle du power creep, de la pertinence des anciens gardiens et de la difficulté. Pas de nouveau gardien à créer uniquement pour ce lot.

Références : ET-019, ET-042 à ET-045, MON-001, MON-006, ET-028, ET-046. Les propositions antérieures incompatibles sont à réviser ; ne pas assimiler le déblocage permanent payant à une assistance ponctuelle en combat.

## Exécution

Reproduire d'abord sur la version réellement servie (V40, branche codex/v40-finalisation), réutiliser les fonctionnalités existantes, corriger uniquement les écarts. Regrouper les travaux et les tests. Conserver les preuves passées ; ne clôturer que sur validation des nouveaux critères. Les essais natifs iOS/Android, le serveur en ligne et les dépenses restent reportés. Aucun changement de production.
