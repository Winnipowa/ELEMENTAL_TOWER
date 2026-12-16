// V40 consolidation — progression permanente : gardiens à débloquer, publicités donnant des Fragments, maîtrises, rôles.
// Règles pures, catalogues ouverts. Tous les prix, seuils et récompenses sont PROVISOIRES (docs/V040-CONSOLIDATION.md).
import './currencies40.js';
import './engine/rules347.js';
import './engine/combat40.js';
export const CUR=globalThis.ET40Currencies;
const UNLOCKS=globalThis.ET347.UNLOCKS;

// ---- MON-006 : gardiens. Toujours gratuits en jouant (vague indiquée) ; Fragments ou Cristaux pour aller plus vite.
export const GUARDIAN_OFFERS=Object.freeze(UNLOCKS.map(u=>Object.freeze({id:u.id,name:u.name,wave:u.wave,Y:200+u.wave*25,Z:40+u.wave*5})));
export const guardianOffer=id=>GUARDIAN_OFFERS.find(g=>g.id===id)||null;
// Un pack par élément : les gardiens à débloquer qui portent cette famille. Prix = somme des gardiens manquants −25 %.
export const PACK_DISCOUNT=.25;
export const PACK_FAMILIES=Object.freeze(['braise','foudre','givre','sylve','maree','souffle','crepuscule','echo','aurore']);
export function elementPack(family,guardians,owned){if(!PACK_FAMILIES.includes(family))return null;const all=guardians.filter(g=>(g.primaryFamilyId||g.familyIds[0])===family||g.familyIds[1]===family).map(g=>guardianOffer(g.id)).filter(Boolean),missing=all.filter(g=>!owned.includes(g.id));
 return {family,all,missing,price:Math.ceil(missing.reduce((s,g)=>s+g.Z,0)*(1-PACK_DISCOUNT)/5)*5};}

// ---- Publicités récompensées hors combat : Fragments uniquement, plafonnées par jour.
export const AD_REWARD=Object.freeze({amount:40,perDay:5});

// ---- Rôles : étiquettes descriptives pour filtrer la collection. Aucun bonus, aucun lien avec les synergies.
export const ROLES=Object.freeze([['degats','Dégâts','⚔'],['controle','Contrôle','❄'],['soin','Soigneur','✚'],['tank','Tank','⛨'],['soutien','Soutien','✦']]);
const ROLE_OF={bastion:['tank'],aegis:['tank','soutien'],corail:['tank','soin'],sylvar:['soin','tank'],mousse:['soin'],nema:['soin','soutien'],elya:['soutien'],mira:['soutien'],luma:['soutien','degats'],lyra:['soutien','degats'],
 brume:['controle'],noctis:['controle'],zephyr:['controle'],givre:['controle'],alize:['controle'],flocon:['controle'],cirrus:['controle'],cristal:['controle','degats'],ondine:['controle','degats'],cendre:['degats','controle'],rune:['soutien','degats'],vigie:['degats','soutien'],aqua:['degats','soutien']};
export const rolesOf=id=>ROLE_OF[id]||['degats'];

// ---- Maîtrises : 1 à 5 étoiles, purement cosmétiques. `read` donne le compteur cumulé du joueur.
export const STAR_REWARDS=Object.freeze([30,60,100,160,250]);
const kill=(id,kind,name,glyph,color,targets)=>({id,group:'Monstres',name,glyph,color,targets,text:n=>`Éliminer ${n} ${name.toLowerCase()}`,read:m=>m.kinds[kind]||0});
export const CHALLENGES=Object.freeze([
 kill('m-normal','normal','Ombres','☾','#9fb4ff',[200,1500,8000,30000,100000]),
 kill('m-fast','fast','Rapides','»','#8fe0ff',[100,700,3500,14000,50000]),
 kill('m-tank','tank','Colosses','⬢','#d6b48a',[50,350,1800,7000,25000]),
 kill('m-raider','raider','Sapeurs','✖','#ff9f8a',[30,200,1000,4000,15000]),
 kill('m-elite','elite','Élites','◆','#e3a6ff',[10,60,300,1200,5000]),
 kill('m-boss','boss','Boss','♛','#ffcf6b',[5,30,120,500,2000]),
 {id:'c-waves',group:'Combat',name:'Gardien des vagues',glyph:'≋',color:'#7fe3d8',targets:[25,200,1000,4000,15000],text:n=>`Franchir ${n} vagues au total`,read:m=>m.waves},
 {id:'c-skills',group:'Combat',name:'Souffle arcanique',glyph:'✺',color:'#b8a3ff',targets:[100,1000,6000,25000,100000],text:n=>`Déclencher ${n} compétences`,read:m=>m.skills},
 {id:'c-spells',group:'Combat',name:'Maître des sorts',glyph:'♨',color:'#ff9b54',targets:[3,15,60,200,600],text:n=>`Lancer ${n} sorts en combat`,read:m=>m.spells}
].map(Object.freeze));
export const GUARDIAN_TARGETS=Object.freeze([50,400,2500,10000,40000]);
export const guardianChallenge=g=>({id:'g-'+g.id,group:'Gardiens',name:g.name,guardian:g.id,color:g.color||'#f5d28e',targets:GUARDIAN_TARGETS,text:n=>`Éliminer ${n} ennemis avec ${g.name}`,read:m=>m.guardians[g.id]||0});
export const emptyMastery=()=>({kinds:{},guardians:{},spells:0,skills:0,waves:0,claims:{}});
export const starsOf=(c,m)=>{const v=c.read(m);return c.targets.filter(t=>v>=t).length;};
export function challengeById(id,guardians=[]){if(id?.startsWith('g-')){const g=guardians.find(g=>'g-'+g.id===id);return g?guardianChallenge(g):null;}return CHALLENGES.find(c=>c.id===id)||null;}
export function validMastery(m){const n=v=>Number.isSafeInteger(v)&&v>=0,map=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=200&&Object.values(o).every(n);return !!m&&map(m.kinds)&&map(m.guardians)&&map(m.claims)&&n(m.spells)&&n(m.skills)&&n(m.waves)&&Object.values(m.claims).every(v=>v<=5);}
/** Ajoute à la maîtrise ce que la partie a produit depuis son dernier enregistrement (même session = jamais compté deux fois). */
export function addTally(m,next,prev){const d=(a,b)=>Math.max(0,(a||0)-(b||0));for(const k of ['kinds','guardians'])for(const [id,v] of Object.entries(next[k]||{}))if(d(v,prev?.[k]?.[id]))m[k][id]=(m[k][id]||0)+d(v,prev?.[k]?.[id]);for(const k of ['spells','skills','waves'])m[k]+=d(next[k],prev?.[k]);return m;}

// ---- Classement : repères d'entraînement, jamais mélangés aux joueurs réels.
export const VIRTUAL_RIVALS=Object.freeze([5,10,20,30,50,75,100,150,200].map(w=>Object.freeze({virtual:true,name:'Repère vague '+w,waves:w,score:w*10000})));
