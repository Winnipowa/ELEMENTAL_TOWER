# Elemental Tower — 0.19 · Voyage stellaire

Fermer l’ancien serveur, décompresser cette archive, puis lancer **LANCER-LE-JEU.cmd**. Ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis.

## Combat

- Orientation des gardiens harmonisée vers la droite : correction des rangs concernés de Tempest et Zéphyr, sur le terrain, les cartes et la collection. Les illustrations frontales restent frontales ; les textes et étoiles ne sont pas retournés.
- Les huit bonus d’emplacement sont redistribués à chaque nouvelle partie, indépendamment du code de boutique/vagues. La reprise conserve exactement le plateau sauvegardé.
- Les attaquants gardent leur première cible, frappent au contact, puis rejoignent la portion de chemin la plus proche vers l’avant. Ils ne reviennent plus à leur ancien point de détection.
- Tous les ennemis ordinaires retirent **1 PV** au Nexus. Pour les boss : `min(100, arrondi supérieur(2 × 1,35^(cycle − 1)))`, avec un cycle toutes les quatre vagues. Premiers boss : 2, 3, 4, 5, 7 PV.
- Boutique : niveau effectif visible, avec le bonus des emplacements/gardiens. Chance occupée : +1 niveau, bonus cumulé limité à +2, niveau maximal 6. Ce bonus modifie les raretés ; les rangs 2★ / 3★ restent liés au palier acheté avec l’or.

## Mana, effets et interface

Mana : **6 par impact**, au maximum **12 issus des tirs par cycle**, et **18 au total par cycle** avec les passifs et augments. Source arcanique ajoute 3 par niveau, au maximum 9 ; elle cesse d’être proposée après trois niveaux utiles. Aucun gain de mana par dégâts continus ou compétence. Les tanks conservent leur charge passive de 9/s. Barres cyan plus contrastées et graduées ; Solis, Luma et Zéphyr ne déclenchent plus leur compétence en deux ou trois cycles depuis zéro.

Sol brûlé plus sombre, braises contenues, brûlure et poison identifiés par de petits signes illustrés, glace facettée, brume douce et bourrasque orientée selon le recul. Les états peuvent se superposer et disparaissent à expiration. Les soins et boucliers conservent leurs effets de proximité. Les effets réduits gardent les indications nécessaires sans changer les dégâts ni déplacements.

Fiche de tourelle : rôle, trois valeurs et compétence courte visibles immédiatement. Les statistiques complètes, passifs, bonus d’emplacement et fusion sont repliés dans « Statistiques avancées et fusion ». La carte de Mira affiche famille et revenu sur deux lignes centrées ; le revenu indiqué tient compte du rang. La réserve conserve rareté, étoiles et famille, sans revenu superposé.

## Quêtes et monnaie de carrière

La **poussière stellaire** est distincte de l’or des parties. Elle s’accumule sur cet appareil et sert à la boutique entre les parties. Les récompenses se récupèrent sur l’écran Quêtes.

| Période | Objectif | Poussière |
| --- | --- | ---: |
| Jour | Terminer 1 partie | 60 |
| Jour | Franchir 12 vagues cumulées | 80 |
| Jour | Réaliser 3 fusions | 60 |
| Semaine | Terminer 7 parties | 250 |
| Semaine | Franchir 100 vagues cumulées | 350 |
| Semaine | Gagner 2 expéditions de 12 vagues | 200 |

Renouvellement à minuit, heure de Paris ; le lundi pour les hebdomadaires. Les quêtes sont créditées au retour d’une session terminée ou sauvegardée. Les abandons ne comptent pas comme parties terminées ; leurs vagues et fusions réellement franchies restent créditées. Les résultats fictifs QA n’accordent rien.

Boutique : Hélia 400, Sylvar 500, Lyra 600 poussières ; bannières de profil Marée astrale 250 et Couronne stellaire 450, réellement équipables. Les trois sanctuaires restent gratuits et gardent le même terrain.

## Pass gratuit — 12 paliers sans expiration

**100 XP par palier.** Vague franchie +3 XP, fusion +2 XP, partie terminée +20 XP, victoire +50 XP. Les compteurs cumulés de session empêchent de recompter les vagues après une reprise. La progression commence avec cette version ; les anciennes parties ne donnent pas de récompenses rétroactives.

1. 100 poussières
2. Hélia
3. 150 poussières
4. Vent porteur : recul de Zéphyr +25 % par niveau, maximum +75 %
5. Sylvar
6. 200 poussières
7. Bannière Marée astrale
8. Sève ardente : dégâts du poison et des brûlures +20 % par niveau, maximum +60 %
9. 250 poussières
10. Lyra
11. 300 poussières
12. Bannière Couronne stellaire

Après récupération, les gardiens entrent dans les prochains tirages et les nouveaux pouvoirs deviennent éligibles aux choix et à la forge. Les profils ayant déjà un historique ou une reprise compatible conservent leurs 21 gardiens. Un nouveau profil commence avec 18 ; les trois autres se gagnent dans le pass ou la boutique. Un objet déjà possédé reçu dans le pass donne 100 poussières.

## Sauvegarde et validation

Sauvegardes 0.18 compatibles. Historique, reprise et progression de carrière utilisent des clés locales séparées. La carrière n’est pas effacée en recommençant une partie. Les achats/récompenses sont enregistrés ensemble, avec détection des modifications d’un autre onglet ; stockage illisible ou inaccessible : données précédentes préservées.

**83 tests de règles et 111 contrôles navigateur réussis.** Vérifications des récompenses uniques, reprise sans double XP, changement de jour/semaine, achats, déblocages jouables, mana, effets, déplacements, Nexus, fiches et Mira sur 320 / 390 / 430 px. Rapports et captures dans `audit/`. Certaines captures utilisent des ressources et compositions imposées pour tester les limites.

Cette version reste un prototype local : monnaie et pass gratuits, sans paiements ni compte serveur. Les dates utilisent l’horloge de l’appareil, les données ne sont pas synchronisées entre appareils. L’économie et le mode infini doivent encore être équilibrés par des parties prolongées. Historique de la base : README-0.18.0.md et versions antérieures.
