/* Shared skill progression: used by combat, collection and the balancing table. */
(()=>{'use strict';
const definitions={
luma:[1,'aurore','Cadence des alliés proches'],vigie:[2,'aurore','Traque les sapeurs et les marque'],aegis:[3,'aurore','Bouclier astral cumulable'],elya:[4,'aurore','Chance et impulsion de mana'],
mousse:[1,'sylve','Soins de proximité'],bastion:[2,'sylve','Rempart végétal cumulable'],fougri:[3,'sylve','Poison contagieux'],sylvar:[4,'sylve','Soins et bouclier végétal'],ronce:[3,'sylve','Épidémie de spores'],
nema:[1,'echo','Soins et petite recharge de mana'],mira:[2,'echo','Revenus et recharge arcanique'],rune:[3,'echo','Marque de vulnérabilité élémentaire'],lyra:[4,'echo','Écho de compétence'],
ombre:[1,'crepuscule','Frappe les ennemis affaiblis'],nyma:[2,'crepuscule','Marque obscure'],nyx:[3,'crepuscule','Éclats d’ombre autour de la cible'],nocturne:[4,'crepuscule','Détonation sur les ennemis affaiblis'],
orage:[1,'foudre','Étincelle et premier rebond'],volt:[2,'foudre','Arc électrique prolongé'],raika:[3,'foudre','Chaîne sur les groupes'],tempest:[4,'foudre','Tempête électrique et surcharge'],
solis:[1,'braise','Sol brûlant'],pyra:[2,'braise','Brûlure directe et sol brûlant'],helia:[3,'braise','Brasier et fragilité élémentaire'],cendre:[4,'braise','Fournaise qui freine et fragilise'],
aqua:[1,'maree','Humidité sensible à la foudre'],aeri:[2,'maree','Seconde vague et humidité'],ondine:[3,'maree','Torrent ralentissant'],corail:[4,'maree','Bouclier, soins et marée'],
flocon:[1,'givre','Gel ciblé puis gel de groupe'],cristal:[2,'givre','Gel et fragilité élémentaire'],givre:[3,'givre','Gel suivi d’un ralentissement'],noctis:[4,'givre','Gel, ralentissement et fragilité aux autres éléments'],
brume:[1,'souffle','Nappe de ralentissement'],zephyr:[2,'souffle','Recul sur le chemin'],cirrus:[3,'souffle','Recul et vents contraires'],alize:[4,'souffle','Recul et ouverture élémentaire']
};
const TARGETS=[[1,1,2,3,4],[2,2,3,4,5],[3,3,4,5,6],[4,4,5,6,8]];
function profile(id,rank=1){const d=definitions[id];if(!d)throw Error('Profil inconnu : '+id);if(!Number.isInteger(rank)||rank<1||rank>5)throw Error('Rang invalide');const[r,family,signature]=d,t=rank-1,p={id,rank,rarity:r,family,signature,targets:TARGETS[r-1][t],radius:160,freeze:0,slow:0,slowTime:0,weakness:0,wet:0,poison:0,burn:0,push:0,mana:0,inspire:0,echo:0,splash:0,execute:0,shield:0,heal:0};
 if(family==='givre'){p.freeze=([.7,1,1.2,1.3][r-1]+t*.18)*(rank===5?1.35:1);if(r>=2)p.weakness=.05+r*.05+t*.025;if(r>=3){p.slow=.35;p.slowTime=2+t*.5;}}
 if(family==='braise'){p.burn=.18+r*.04;p.burnTime=3.5+t*.5;p.burnRadius=32+r*2+t*3;if(r>=3)p.weakness=.1+t*.025;if(r===4){p.slow=.2;p.slowTime=1.5+t*.25;}}
 if(family==='maree'){p.wet=.1+r*.05+t*.025;if(id==='aeri')p.echo=.25+t*.05;if(id==='ondine'){p.slow=.25;p.slowTime=2+t*.4;}if(id==='corail')p.heal=.06+t*.01;}
 if(['fougri','ronce'].includes(id)){p.poison=id==='ronce'?.24:.18;p.poisonTime=4+t*.5;p.spreadTargets=id==='ronce'?3:2;p.spreadRadius=id==='ronce'?58:42;if(id==='ronce')p.weakness=.1+t*.025;}
 if(id==='luma')p.inspire=.1+t*.025;
 if(id==='vigie')p.weakness=.1+t*.025;
 if(id==='elya')p.mana=6+t*2;
 if(id==='nema')p.mana=3+t;
 if(id==='mira')p.mana=4+t*2;
 if(id==='rune')p.weakness=.2+t*.025;
 if(id==='lyra')p.echo=.4+t*.1;
 if(id==='sylvar')p.shield=.1+t*.025;
 if(id==='ombre')p.execute=.2+t*.05;
 if(id==='nyma')p.weakness=.15+t*.025;
 if(id==='nyx')p.splash=.35+t*.05;
 if(id==='nocturne'){p.execute=.5+t*.15;p.weakness=.2+t*.025;}
 if(id==='brume'){p.slow=.35;p.slowTime=3+t*.5;}
 if(['zephyr','cirrus','alize'].includes(id)){p.push=(id==='zephyr'?38:id==='cirrus'?44:52)+t*6;if(rank===5)p.push*=1.35;if(id==='cirrus'){p.slow=.25;p.slowTime=2+t*.4;}if(id==='alize')p.weakness=.2+t*.025;}
 return p;
}
function text(id,rank=1){const p=profile(id,rank),pct=n=>Math.round(n*100)+' %',sec=n=>Number(n.toFixed(2)).toLocaleString('fr-FR')+' s',a=[p.signature+'.','Jusqu’à '+p.targets+' cible(s).'];
 if(p.freeze)a.push('Gèle '+sec(p.freeze)+' (boss : 0,35 s maximum).');
 if(p.slow)a.push((p.freeze?'Après le gel : ':'')+'ralentit de '+pct(p.slow)+' pendant '+sec(p.slowTime)+'.');
 if(p.weakness)a.push('Fragilité : +'+pct(p.weakness)+' de dégâts des autres éléments pendant '+sec(3+(rank-1)*.5)+'.');
 if(p.wet)a.push('Humidité : dégâts de foudre reçus +'+pct(p.wet)+' pendant 4 s.');
 if(p.poison)a.push('Poison : '+pct(p.poison)+' des dégâts de base/s pendant '+sec(p.poisonTime)+', propagation à '+p.spreadTargets+' voisins.');
 if(p.burn)a.push('Sol brûlant : '+pct(p.burn)+' des dégâts de base/s pendant '+(rank===5?'la fin de la vague':sec(p.burnTime))+' ; rayon '+p.burnRadius+'. Les zones se cumulent (8 par gardien, 48 au total). Brûlure 1,5 s après la sortie.');
 if(p.push)a.push('Repousse de '+Math.round(p.push)+' unités (boss : un quart).');
 if(p.mana)a.push('Alliés proches : +'+p.mana+' mana, une fois par compétence ; aucun relancement en chaîne.');
 if(p.inspire)a.push('Alliés proches : cadence +'+pct(p.inspire)+' pendant '+sec(2+(rank-1)*.5)+'.');
 if(p.echo)a.push('Deuxième frappe : '+pct(p.echo)+' des dégâts du sort.');
 if(p.splash)a.push('Éclats : '+pct(p.splash)+' des dégâts du sort sur 2 voisins à moins de 45.');
 if(p.execute)a.push('Contre les ennemis sous 40 % de PV : frappe supplémentaire de '+pct(p.execute)+' des dégâts du sort.');
 if(p.shield)a.push('Alliés proches : bouclier cumulable de '+pct(p.shield)+' des PV max.');
 if(p.heal)a.push('Alliés proches : soigne '+pct(p.heal)+' des PV max.');
 if(p.family==='foudre')a.push('Attaques : chaîne jusqu’à '+(p.rarity+(rank===5?2:1))+' cibles, 78 % des dégâts par rebond.');
 return a.join(' ');
}
function damageMultiplier(enemy,element){let m=1;if(enemy?.exposed28?.remaining>0&&element&&element!==enemy.exposed28.element)m+=enemy.exposed28.amount;if(enemy?.wet28>0&&element==='lightning')m+=enemy.wetPower28||0;return m;}
function attackSpeed(u,clock){return u?.inspireUntil28>clock?1+(u.inspireSpeed28||0):1;}
globalThis.ElementalProfiles=Object.freeze({definitions,TARGETS,profile,text,damageMultiplier,attackSpeed});
})();
