# Elemental Tower 0.21 — Playtest public

Jouer sans compte : https://elemental-tower-playtest.winnipowa.chatgpt.site

## Nouveautés

- Accueil centré sur Jouer, Luma égérie fixe, une âme équipée purement cosmétique.
- Boutique d’âmes, apparences de carte et bannières ; aucun gardien vendu. La monnaie est gagnée via quêtes et pass gratuit.
- Vigie se débloque à 6 vagues, Hélia à 12, Sylvar à 20, Lyra à 30. Les déblocages restent acquis après une défaite.
- Nouveaux portraits Hélia, Tempest, Sylvar, Lyra, Bastion et Égide à leurs cinq rangs, plus Vigie. Filtrage de l’alpha pour supprimer les halos parasites dans l’interface.
- Fiches de gardiens et de combat : toutes les statistiques directement affichées, sans accordéon. Les fiches longues peuvent défiler.
- Les cinq familles sont toujours visibles en bas à droite, y compris à zéro, avec nombre actuel / dernier seuil. Les classes restent consultables dans le codex et les fiches.
- Chaque tourelle déployée affiche ses deux familles et son rôle court. Les PV sont restaurés en fin de vague ; les soins du Nexus ont une portée globale.
- Achats 2★ et 3★ : fusion immédiate avec une copie identique de même rang si le terrain ou la réserve est plein, même s’il reste de la place en réserve. Aucun mélange de rangs.
- À 5★ : tanks +35 % PV et +25 % puissance de bouclier ; dégâts +25 % ; cadence +25 % ; poison/feu +40 % ; soins +30 % ; contrôles +25 %. Mira produit 20 or/vague et Élya +4 or/vague. Les bonus s’ajoutent à la progression normale des rangs.
- Deux sapeurs maximum frappent simultanément une tourelle. À sa destruction, le groupe proche est désorganisé 1,5 s et ne peut réacquérir une cible pendant 4 s. Une rémanence revient en réserve avec un rang de moins (minimum 1★) ; jusqu’à 12 attendent si elle est pleine.
- Pendant une vague, un renfort peut être posé depuis la réserve sur un emplacement vide. Sur un emplacement détruit, il reçoit 30 % de PV en bouclier temporaire pendant 4 s. Les remplacements et autres déplacements restent réservés à la préparation.
- Vigie vise prioritairement les sapeurs à portée, avec ses tirs et sa compétence.

## Classement réel

Le site public utilise D1 ; le serveur local utilise SQLite persistante dans server-data/scores.sqlite. Chaque partie terminée reçoit une entrée unique. Le classement utilise le meilleur score par joueur, mode et parcours ; une partie moins bonne conserve ce record. Un nouveau record indique les places gagnées.

Score = vagues franchies × 10 000 + min(9 999, éliminations × 10 + fusions × 20). Aucun joueur fictif n’a été ajouté au classement public. Les tests D1 à deux joueurs ont été exécutés uniquement sur la base locale.

L’identité anonyme est liée au cookie du navigateur. La collection, les quêtes et les apparences restent enregistrées sur cet appareil. Changer d’appareil ou effacer le stockage ne transfère pas cette progression. Les résultats sont déclarés par le moteur client : ce playtest n’est pas un système compétitif à validation serveur.

## Lancement local

Node.js 24 ou plus récent. Double-cliquer LANCER-LE-JEU.cmd, ou `npm start`, puis ouvrir http://127.0.0.1:4187/meta/index.html. Ne pas ouvrir directement le HTML en fichier local.

## Validation

97 tests de règles/API et 124 contrôles navigateur réussis ; ouverture anonyme et vraie vague vérifiées sur le lien public, sans erreur JavaScript ni ressource manquante. Rapports et captures dans audit/. La base locale D1 a aussi été testée avec deux identités et quatre parties, record, gain de places et doublon.

## Visuels et hébergement

Générations avec imagegen intégré : prompts dans ART-PROMPTS-0.21.json, originaux dans art-sources-0.21/, exports dans meta/art/galaxy et meta/art/cosmetics. Export et cadrage : scripts/export-product-art.mjs et ART-EXPORT-0.21.json.

Le sous-dossier hosting contient le code serveur D1 et les migrations. Le projet hébergé complet est conservé à côté dans sites/elemental-tower-playtest. La source publiée correspond au commit 60153d53071bcdb8e6b61df37d33347f74025c22.

Les trois cartes actuelles partagent le même parcours et le même équilibrage. Le registre meta/data/boards.json permet d’ajouter ensuite des chemins et de 6 à 12 emplacements ; il faut ajouter l’offre correspondante dans meta/cosmetics.js, reconstruire puis publier. Les classements sont séparés par parcours et mode.

La version 0.20 reste conservée séparément.
