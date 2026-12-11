# Elemental Tower V34.7 — Rapport de livraison

Base : V34.6. Version indépendante, port 4195, base de scores distincte. ZIP V34.6 d'origine conservé intact.

## Catalogue de boutique et progression
- Cause : la liste des gardiens du moteur était fixée par le GameBridge au lancement, tandis que les paliers de carrière étaient enregistrés à la fin de la partie.
- Désormais, chaque vague terminée actualise les gardiens éligibles avant le tirage gratuit de fin de vague. Le catalogue des relances est également recalculé avant chaque tirage ; la boutique verrouillée conserve ses offres comme prévu.
- Les 17 gardiens à débloquer, de toutes raretés, partagent une source de vérité (`meta/engine/rules347.js`). La progression est sauvegardée dès le franchissement des paliers sans créditer d'XP ni de monnaie supplémentaire. Le GameBridge accepte les gardiens débloqués en cours de partie dans la composition finale.
- Notification des nouvelles recrues au franchissement d'un palier. Les conditions d'origine restent inchangées ; les neuf légendaires sont disponibles après la vague 30 terminée et tous les 37 gardiens après la vague 32 terminée.
- Outil `Quêtes > Outils de test des quêtes > Débloquer tous les gardiens (test, hors classement)`. Ce bouton déverrouille définitivement les gardiens de ce profil de test sans ajouter d'XP ; les parties de ce profil sont ensuite exclues du classement classique. Utiliser un profil non modifié pour tester la progression normale.

### Mesure des tirages — niveau maximal, vague 46
10 000 appels au vrai moteur de tirage, cinq offres chacun : 50,000 offres. Tous les 37 gardiens apparaissent. Probabilités configurées inchangées.

| Rareté | Nombre | Observé | Théorique |
|---|---:|---:|---:|
| Commun | 7505 | 15.01 % | 15 % |
| Rare | 20034 | 40.07 % | 40 % |
| Épique | 15012 | 30.02 % | 30 % |
| Légendaire | 7449 | 14.90 % | 15 % |

| Légendaire | Offres observées |
|---|---:|
| Tempest | 810 |
| Noctis | 882 |
| Élya | 785 |
| Cendre | 824 |
| Sylvar | 816 |
| Corail | 850 |
| Alizé | 810 |
| Nocturne | 810 |
| Lyra | 862 |

## Profondeur et visuels
- L'ancien ordre fixe du plateau et des ennemis est remplacé par un contexte de superposition commun, trié sur l'ordonnée du point d'ancrage à l'écran. Les ennemis et boss passent devant un gardien situé plus haut et derrière un gardien situé plus bas. Le recul visuel est inclus dans le calcul de profondeur. Les invocations Crépuscule et clones Écho suivent la même règle.
- Effets de combat, barres de vie des gardiens, notification d'or et dégâts du Nexus restent indépendants du tri des personnages. Les panneaux de combat restent au-dessus de la carte. Les contrôles mesurent les ordres CSS effectifs et l'absence de contexte de superposition intermédiaire, pas un jugement artistique complet sur tous les croisements.
- Deux nouveaux SVG de sentinelles (repos et tir) : orbe violet clair, ornements dorés, socle cyan, silhouette inspirée des gardiens plutôt que d'un monstre ou de la précédente tête animale. Les dégâts et cadences des sentinelles ne changent pas.

## Validation
- `npm test` : 183/183 (179 précédents + 4 nouveaux tests).
- `python tests/v347-browser.py` : 18/18 contrôles, zéro erreur JavaScript. Vagues 4, 12, 46, 10 000 relances, persistance parent, résultat de partie avec Lyra, profondeur des ennemis/boss/sentinelles, deux vraies sentinelles créées par le moteur et chargement de leurs nouveaux SVG, bouton QA.
- `python tests/v346-browser.py` : 42/42 contrôles de non-régression, zéro erreur JavaScript (boutique, pass, quêtes, recharge, feu, dégâts Nexus, vitesse).
- Navigation réelle avec tous les assets : tentative `tests/v347-assets.py` bloquée par Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`), aucun contrôle validé par ce test. Les tests réussis utilisent le HTML réel en srcdoc, des API simulées et les nouveaux SVG de sentinelles embarqués ; les autres assets sont bloqués. Les performances sur téléphone réel et le rendu complet de toutes les cartes restent à valider. La capture interne est une preuve technique partielle, pas une capture du jeu complet.
- La vérification de reprise d'une sauvegarde créée dans une ancienne version et les cas de stockage interrompu ne sont pas couverts par les nouveaux contrôles navigateur. Le changement de port isole les sauvegardes des versions précédentes.

## Lancement
Extraire le ZIP, lancer `LANCER-LE-JEU.cmd` (Node.js 24+), ouvrir http://127.0.0.1:4195/meta/index.html. Pas de déploiement public. Aucun changement GitHub ni Google Sheet.
