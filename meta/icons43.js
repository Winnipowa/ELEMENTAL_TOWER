// Pictogrammes des éléments et des rôles, partagés par l'application (ui43.js) et le combat (v44-ui.inc.js).
globalThis.ET43Icons=Object.freeze({
 aurore:'<circle cx="12" cy="12" r="4.200" fill="currentColor"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
 sylve:'<path d="M5 19C3.500 10 9 4 20 4c.5 10-5 16-13 14.500" fill="currentColor" fill-opacity=".35"/><path d="M4 21c2.500-6 6-9 11-11.500"/>',
 crepuscule:'<path d="M20 14.500A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10.500z" fill="currentColor" fill-opacity=".45"/>',
 foudre:'<path d="M13.500 2.500L5 13.500h6l-1 8 9-11.500h-6.500z" fill="currentColor" fill-opacity=".5"/>',
 echo:'<circle cx="12" cy="12" r="2.600" fill="currentColor"/><path d="M7.500 7.500a6.400 6.400 0 0 0 0 9M16.500 7.500a6.400 6.400 0 0 1 0 9M4.500 4.800a10.200 10.200 0 0 0 0 14.400M19.500 4.800a10.200 10.200 0 0 1 0 14.400"/>',
 braise:'<path d="M12 12c2-2.960 0-7-1-8 0 3.038-1.773 4.741-3 6-1.226 1.260-2 3.240-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.940-2-5-1.786 3-2.791 3-4 2z" fill="currentColor" fill-opacity=".45"/>',
 maree:'<path d="M12 3c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3z" fill="currentColor" fill-opacity=".45"/><path d="M9 15a3.200 3.200 0 0 0 2.600 2.700"/>',
 givre:'<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4L12 6.300 14.500 4M9.500 20l2.500-2.300 2.500 2.300"/>',
 souffle:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
 degats:'<path d="M20 4l-9.500 9.500M20 4h-4.500L8 11.500l4.500 4.500L20 8.500zM6.500 13l4.500 4.500M8.500 15.500L4 20"/>',
 controle:'<path d="M7 3.500h10M7 20.500h10M8 3.500c0 4 8 5 8 8.500s-8 4.500-8 8.500M16 3.500c0 4-8 5-8 8.500s8 4.500 8 8.500"/>',
 soin:'<path d="M12 20s-8-4.800-8-10.500A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.500C20 15.200 12 20 12 20zM12 10v5M9.500 12.500h5"/>',
 tank:'<path d="M12 3l7.500 2.800V11c0 5-3.200 8.300-7.500 10-4.300-1.700-7.500-5-7.500-10V5.800z" fill="currentColor" fill-opacity=".3"/>',
 soutien:'<path d="M12 3.500l2.600 5.600 6 .7-4.400 4.200 1.200 6-5.400-3-5.400 3 1.200-6L3.400 9.800l6-.7z" fill="currentColor" fill-opacity=".3"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'});

// Rôles des gardiens (absent de la liste : dégâts), utilisés par la Collection et par la boutique de combat.
globalThis.ET43Roles=Object.freeze({bastion:['tank'],aegis:['tank','soutien'],corail:['tank','soin'],sylvar:['soin','tank'],mousse:['soin'],nema:['soin','soutien'],elya:['soutien'],mira:['soutien'],luma:['soutien','degats'],lyra:['soutien','degats'],
 brume:['controle'],noctis:['controle'],zephyr:['controle'],givre:['controle'],alize:['controle'],flocon:['controle'],cirrus:['controle'],cristal:['controle','degats'],ondine:['controle','degats'],cendre:['degats','controle'],rune:['soutien','degats'],vigie:['degats','soutien'],aqua:['degats','soutien']});

// Synergies en une ligne : [nombre de gardiens, effet]. Les chiffres sont ceux du catalogue (vérifiés par tests/v44.test.mjs).
globalThis.ET43Syn=Object.freeze({
 aurore:[[2,'Dans la constellation : +10 % cadence, +15 % sorts'],[4,'+20 % cadence, +35 % sorts, attaque bénie toutes les 6 s']],
 sylve:[[2,'Soins et poison : +20 %'],[4,'Soins et poison : +40 %, le poison se propage']],
 crepuscule:[[2,'2 sentinelles d’ombre tirent avec vous'],[4,'4 sentinelles d’ombre']],
 foudre:[[2,'Tous les 24 rebonds : 2 cibles de plus'],[4,'Éclairs : 1 cible de plus. Tous les 30 rebonds : décharge']],
 echo:[[2,'30 % de lancer un sort en double'],[4,'60 % de lancer un sort en double']],
 braise:[[2,'Brûle les ennemis proches : 10 % des dégâts par seconde'],[3,'18 % par seconde, explosion à 4 charges']],
 maree:[[2,'Bouclier de 10 % des PV, +2 mana par attaque'],[4,'Bouclier de 22 % régénéré toutes les 8 s, +3 mana']],
 givre:[[2,'Chaque sort projette 5 éclats de glace'],[4,'8 éclats, dégâts en plus sur les ennemis ralentis']],
 souffle:[[2,'Les attaques repoussent les ennemis'],[4,'Une tornade toutes les 12 s']]});
globalThis.ET43SynLead=Object.freeze({aurore:'Relie les gardiens en constellation.',sylve:'Renforce les soins et le poison de l’équipe.',crepuscule:'Invoque des sentinelles alliées.',foudre:'Les éclairs rebondissent et chargent une décharge.',echo:'Des clones répètent les sorts.',braise:'Enflamme les ennemis proches.',maree:'Protège les gardiens et accélère leur mana.',givre:'Projette des éclats de glace.',souffle:'Repousse les ennemis sur le chemin.'});
// Filtres cumulables : un gardien doit posséder tous les éléments et tous les rôles choisis.
globalThis.ET43Match=(families,roles,sel)=>sel.families.every(x=>families.includes(x))&&sel.roles.every(x=>roles.includes(x));
// Niveau de détail choisi par le joueur : « simple » (pictogrammes, par défaut) ou « complet » (tout est écrit).
globalThis.ET43Detail={KEY:'elemental-tower.detail44.v1',get chosen(){try{return localStorage.getItem(this.KEY);}catch{return null;}},get value(){return this.chosen==='complet'?'complet':'simple';}};
