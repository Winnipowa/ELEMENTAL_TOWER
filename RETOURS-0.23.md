# Elemental Tower 0.23 — Gardiens, synergies, récompenses et lisibilité

Jouer sans compte : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Règle finale des achats et du terrain

- Tous les achats rejoignent la réserve. Le premier achat ne place plus de tourelle automatiquement : toucher le gardien, puis un emplacement libre.
- Pendant une vague, achat et revente autorisés uniquement dans la réserve. Si elle est pleine, l’achat est bloqué, sans débit. Aucun déplacement, retrait, vente ou fusion des tourelles du terrain n’est autorisé pendant l’attaque. Aucune fusion en réserve pendant l’attaque.
- Entre les vagues, les placements, retraits et fusions sur le terrain sont des actions explicites du joueur. Un achat ou une copie offerte ne modifie jamais automatiquement le terrain.
- Une fusion automatique en réserve reste possible entre les vagues, plateau plein, avec une copie identique du même rang. Elle ne déploie rien.
- Les rémanences et cadeaux attendent une place en réserve. Le compteur de cadeaux est consultable en touchant Réserve lorsqu’il en reste en attente.

## Menus et identité

- Collection classée par famille principale, recherche visible, boutons de famille et accès direct aux descriptions de familles et classes, sans filtre déroulant.
- Fiches hors combat : sélection des rangs 1★ à 5★, avec portrait, PV, dégâts, cadence, portée et compétence recalculés. Valeurs de base affichées sans augments.
- Boutique : âmes, cartes et profil visibles sur une seule page ; prix, solde et règle de gain explicites. Aucun gardien vendu.
- Classement : pseudo synchronisé immédiatement, y compris sur les anciens scores. Identifiant public stable # suivi de 12 caractères, dérivé de l’identité anonyme. Modes Infini et Expédition séparés ; record et dernières parties lisibles.
- Les identités restent liées au cookie du navigateur ; la progression de collection et les apparences restent locales à cet appareil.

## Étoiles et pass

- Une vague franchie rapporte 2 étoiles à la fin de partie, une partie terminée +10, une victoire classique +20. Les vagues franchies avant un abandon rapportent leurs 2 étoiles, sans bonus de partie terminée. Zéro vague ne rapporte rien.
- Une suspension ne paie pas avant la fin réelle. Reprise et double réception d’un résultat ne paient pas deux fois.
- Les anciennes parties terminées déjà présentes dans le journal local reçoivent une fois 2 étoiles par vague +10. Aucun crédit rétroactif pour une partie encore suspendue. Les anciennes récompenses de quête et de pass sont conservées.
- Le bilan affiche les étoiles créditées. Les étoiles servent à la boutique et sont distinctes de l’or du combat, du score et des rangs des gardiens.
- Bouton Tout récupérer dans le pass : uniquement les paliers disponibles et non réclamés, en une sauvegarde atomique. Aucun doublon.

## Synergies et nouveaux gardiens

27 gardiens, neuf familles et six classes. Chaque gardien conserve deux familles.

Familles : Aurore, Sylve, Crépuscule, Foudre, Écho, Braise, Marée, Givre et Souffle. Les bonus bénéficient à leurs membres, jamais à toute l’équipe par défaut. Paliers 2 puis 4, sauf Braise à 2 puis 3.

Classes : Rempart, Arcaniste, Tireur, Soutien, Contrôleur et Fléau. Les bonus s’appliquent à leurs membres. Les soins sont concentrés sur Mousse, Néma et Sylvar ; les boucliers sur Bastion, Égide et Corail. Les anciens soins de Fougri et boucliers de Solis, Brume et Hélia ont été retirés pour clarifier leurs rôles.

- Cendre : Braise / Crépuscule, Fléau, sol brûlant. Déblocage à la vague 16.
- Corail : Marée / Sylve, Rempart, boucliers de proximité. Vague 20.
- Givre : Givre / Marée, Contrôleur, gel. Vague 24.
- Alizé : Souffle / Aurore, Contrôleur, recul. Vague 28.
- Ronce : Sylve / Crépuscule, Fléau, poison contagieux. Vague 32.

Ces cinq gardiens sont légendaires. Les anciens déblocages restent conservés, et les records locaux ouvrent les nouveaux jalons déjà franchis.

## Combat et interface

- Vigie privilégie les sapeurs à portée pour tous ses tirs initiaux, y compris avec plusieurs projectiles. Les ricochets peuvent ensuite atteindre d’autres ennemis.
- Impacts sur une tourelle : flash local court et montant de dégâts flottant ; bouclier distingué. Nombre d’effets borné, sans secouer la carte.
- Panneau de sélection masqué derrière toute modale. Un seul Retour, en bas des fiches et fenêtres de détail.
- Fiche en jeu : grand portrait, compétence avec couleur élémentaire, statistiques, puis sélection 1★–5★. La prévisualisation tient compte des bonus actuels et ne change jamais le rang réel.
- XP du Nexus entre Réserve et Vague. Une fraction de progression est visible pendant les éliminations ; le niveau et les nouveaux taux sont confirmés en fin de vague.
- Vie du Nexus au ras du bas de la carte, au-dessus de la réserve.
- Police Nunito arrondie harmonisée dans les menus, les cartes, les chiffres, la pause et les modales.
- Placement des widgets contrôlé aux formats 320, 390 et 430 px, sans masquer les tourelles.

## Visuels

Les sourires visibles d’Aéri, Néma, Brume, Mira et Élya ont été retirés aux cinq rangs. Les autres visuels existants sont conservés. Cinq nouveaux gardiens ont chacun cinq sprites.

Mode : imagegen intégré. Prompts et provenance : ART-PROMPTS-0.23.json. Originaux dans art-sources-0.23/, sprites utilisés dans meta/art/galaxy/. Export RGBA et cadrage : scripts/export-art23.mjs, meta/data/portrait-bounds.json et ART-EXPORT-0.23.json. Les versions 0.22 et leurs sprites originaux restent conservés séparément.

## Validation et sources

103 tests de règles/API et 135 contrôles navigateur réussis. Rapports courants dans audit/*results.json ; tests des anciennes règles de fusion 0.21/0.22 archivés dans tests/history-0.22 et remplacés par les contrôles 0.23. Le classement D1 local a été vérifié avec deux joueurs, quatre nouvelles parties, renommage, identifiant stable et doublons.

Lien public testé sans compte : menus, nouveau catalogue, réserve, placement manuel, vraie vague et API, sans erreur JavaScript ni ressource manquante. Aucun score fictif n’a été injecté dans le classement public.

Source publiée : commit f98b7b6b24a0b936c4015d8638bd2c28b3db70ad. L’hébergement conserve la même base D1 et les scores existants. Les résultats de ce playtest sont déclarés par le moteur client, sans validation de combat serveur.

## Lancement local

Node.js 24 ou plus récent, puis LANCER-LE-JEU.cmd ou npm start. Ouvrir http://127.0.0.1:4187/meta/index.html. Les scores locaux sont persistés dans server-data/scores.sqlite. Le code D1 et ses migrations sont dans hosting/ ; le projet hébergé complet reste dans sites/elemental-tower-playtest à côté des archives.
