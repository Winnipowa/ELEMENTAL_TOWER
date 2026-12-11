# Elemental Tower V34.6 — Rapport de livraison

Base : V34.5, conservée intacte. Version locale de playtest, sans paiement réel ni déploiement public. Port 4194 ; base de scores distincte.

## Interface et boutique
- Accueil mobile simplifié : bouton Jouer, trois quêtes quotidiennes, record/classement et accès compact au pass. Suppression des blocs redondants du bas, cartes/âmes et portefeuille local à l'accueil.
- Solde d'étoiles premium visible dans l'en-tête des écrans principaux et en combat ; accès direct aux recharges.
- Cartes du monde présentées par couvertures illustrées ; un clic ouvre la fiche avec le véritable terrain et ses emplacements. Suppression du libellé « Aperçu > ». Les illustrations existantes sont réutilisées ; la couverture de la vallée est une variation colorimétrique, pas une nouvelle illustration originale.
- Solde insuffisant : fenêtre de recharge fictive en euros. Packs : 300 pour 2,99 €, 700 pour 4,99 €, 1 600 pour 9,99 €. Les achats en étoiles de jeu peuvent utiliser une conversion explicite de monnaie premium (100 → 500 ; 400 → 2 500). Le produit reste à confirmer après recharge. Aucun débit réel. Outil de crédit test conservé. Tarifs et conversions provisoires.
- Pass : progression en XP lisible, récompenses gratuites accessibles sans paiement dès le seuil XP, voie premium supplémentaire. Achat à 500 étoiles premium, rétroactif. Un seul bouton de récupération par palier ou récupération groupée, sans doublon.
- Inspiration : Brawl Stars et Clash Royale pour les deux voies de récompenses et les monnaies ; distinction entre monnaie, recharge et achat final. Les prix sont des hypothèses et non des données de rentabilité. Références : https://support.supercell.com/brawl-stars/ et https://support.supercell.com/clash-royale/ ; rapports Sensor Tower sur les revenus mobiles et le live ops.

## Combat
- Solis : chaque activation du sort crée une zone de feu indépendante. Durée 3,5 à 5 secondes pour les rangs 1 à 4, jusqu'à la fin de la vague au rang 5. Brûlure persistante 1,5 s après la sortie ; zones cumulables. Limites de sécurité : 8 zones par gardien et 48 au total, retrait des plus anciennes au-delà. Visuel orange et braises ; pas de reconstruction systématique des zones à chaque rendu.
- Boss vague 5 : dégâts prévus et vérifiés de 5 PV. Sans soin ni bouclier, Nexus 100 → 95. Avec 25 points de bouclier, 25 → 20 sans perte de PV. Pétaline peut restaurer les 5 PV en fin de vague. Nouveau message d'impact visible 1,8 s. Cause exacte du playtest utilisateur non déterminable sans sauvegarde ; dégâts de base inchangés.
- Plateau sans gardien vivant déployé : vitesse de déplacement ennemie ×1,65. Retour à la vitesse normale dès qu'un gardien est déployé. Pas d'accélération du temps ni des temps de recharge.

## Validation
- `npm test` : 179/179 tests réussis, dont 4 nouveaux tests V34.6.
- `python tests/v346-browser.py` : 42/42 contrôles ciblés réussis, zéro erreur JavaScript. Cinq écrans à 320, 390 et 430 px sans débordement horizontal. Tests du pass, de la recharge, de l'achat de carte, de l'âme, de l'en-tête et des règles de combat.
- Mesures feu en scénario contrôlé : perte 1,87 PV sur 0,5 s dans une zone ; 1,87 PV sur 0,5 s après sortie ; 3,74 PV sur 0,5 s avec deux zones superposées. Zone rang 5 encore active après 7 s, nettoyée en fin de vague.
- Mesures boss : 95 PV restants ; bouclier 20/25 ; soin Pétaline 95 → 100. Rapport vitesse mesuré 1,65.
- Limites : Chromium utilise le HTML du jeu en srcdoc, API simulée et chargement des assets bloqué. Les captures internes ne constituent donc pas une validation artistique complète. Navigation HTTP réelle bloquée dans l'environnement ; pas de recette physique sur téléphone ni de test d'endurance des zones de feu en vague avancée. Le cas de recharge depuis les boosts et la résurrection est implémenté mais non couvert par un contrôle navigateur ciblé distinct. Les prix et la difficulté doivent être validés en playtest.

## Lancement
Extraire le ZIP. Exécuter LANCER-LE-JEU.cmd (Node.js 24+), puis ouvrir http://127.0.0.1:4194/meta/index.html. Aucun changement dans GitHub ni dans le Google Sheet.
