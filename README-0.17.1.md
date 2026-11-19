# Elemental Tower — 0.17.1 · Rareté sur le terrain

La rareté des gardiens déployés est visible à côté du nom : pastille **C / R / É / L**, bordure colorée et nom complet dans le titre et le libellé accessible. Couleurs cohérentes avec boutique et réserve : gris (Commun), bleu (Rare), violet (Épique), or (Légendaire). Les étoiles continuent d’indiquer le rang.

Décompresser, fermer l’ancien serveur, puis lancer **LANCER-LE-JEU.cmd** et ouvrir **http://127.0.0.1:4187/meta/index.html**. Node.js 24+ requis.

Mise à jour d’interface basée sur la 0.17 : règles et sauvegardes 0.17 conservées. Les socles, tailles, mana à huit par impact, raretés d’augments et sapeurs de la 0.17 restent inchangés. Le détail de cette base figure dans README-0.17.0.md.

Validation : 66 tests de règles et 6 contrôles navigateur ciblés, dont les quatre raretés et les huit gardiens sur 320 × 568, 390 × 844 et 430 × 844 ; suppression du gardien sans pastille résiduelle ; socles et absence de masquage des noms. Captures et rapports dans audit/.
