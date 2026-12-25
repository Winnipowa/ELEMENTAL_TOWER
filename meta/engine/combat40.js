/* V40 consolidation — règles pures du combat : poison, sorts, vitesse, aides publicitaires, score en direct, état musical.
 * Sans DOM ni hasard. Toutes les valeurs chiffrées sont des réglages provisoires, regroupés ici pour être validés
 * en playtest (docs/V040-CONSOLIDATION.md). */
(()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---- ET-054 : le plafond de charges n'est plus fixe. Base 6 (valeur validée jusqu'ici), plus le rang du gardien qui pose le
// poison, la famille Sylve et l'avancée des vagues. Au-delà de 6, chaque charge rapporte moins (voir element-rules : tailGain).
const POISON_CAP=Object.freeze({base:6,max:18,rankFrom:2,perRank:1,sylve:Object.freeze({2:2,4:4}),waveFrom:50,waveStep:25,waveMax:5});
function poisonCap({rank=1,sylve=0,wave=0}={}){const c=POISON_CAP;return Math.min(c.max,c.base+Math.max(0,rank-c.rankFrom)*c.perRank+(sylve>=4?c.sylve[4]:sylve>=2?c.sylve[2]:0)+clamp(Math.floor((wave-c.waveFrom)/c.waveStep)+1,0,c.waveMax)*(wave>=c.waveFrom?1:0));}
// ---- MON-002 / MON-004 : ×1 gratuit ; ×2, ×4 et vagues automatiques avec les droits Premium.
const SPEEDS=Object.freeze({free:Object.freeze([1]),premium:Object.freeze([1,2,4])});
const AUTO_DELAY=3;                 // secondes entre deux vagues en lancement automatique
const REVIVE_PREP=30;               // préparation offerte après une seconde chance
function allowedSpeed(speed,premium){const list=premium?SPEEDS.premium:SPEEDS.free;return list.includes(speed)?speed:1;}
// ---- MON-005 : sorts du joueur, payés avec l'or de combat (X). Catalogue ouvert : une entrée par sort.
const SPELLS=Object.freeze({lava:Object.freeze({id:'lava',name:'Coulée de lave',basePrice:150,perWave:4,perBought:75,maxCharges:3,duration:6,cooldown:20,tick:.25,
  hpPerSecond:.05,bossPerSecond:.01,
  description:'Brûle tous les ennemis sur le chemin.',stats:['6 s','−5 % PV/s','Boss −1 %']}),
 // V42 : deux sorts de plus. Ils ne font pas de dégâts : ils font gagner du temps ou sauvent les gardiens.
 frost:Object.freeze({id:'frost',name:'Grand gel',basePrice:120,perWave:3,perBought:60,maxCharges:3,duration:3,cooldown:25,freeze:3,slow:3,
  description:'Gèle tous les ennemis, puis les ralentit.',stats:['Gel 3 s','Lenteur 3 s','Boss : bref']}),
 aegis:Object.freeze({id:'aegis',name:'Souffle du Nexus',basePrice:140,perWave:3,perBought:70,maxCharges:3,duration:0,cooldown:25,heal:.5,shield:.25,
  description:'Soigne et protège tous vos gardiens.',stats:['+50 % PV','Bouclier 25 %']})});
// Obtenir un sort en pleine vague autrement qu’avec l’or. Prix et plafonds provisoires ; ces parties sortent du classement.
const SPELL_OFFER=Object.freeze({premium:40,euro:'0,99 €'});
function spellPrice(id,wave=0,bought=0){const s=SPELLS[id];return s?s.basePrice+s.perWave*Math.max(0,wave)+s.perBought*Math.max(0,bought):null;}
function cleanSpells(v){const out={};for(const id of Object.keys(SPELLS)){const x=v?.[id],n=k=>Number.isSafeInteger(x?.[k])&&x[k]>=0?x[k]:0;out[id]={charges:Math.min(SPELLS[id].maxCharges,n('charges')),bought:Math.min(1000,n('bought')),used:Math.min(1e6,n('used')),readyAt:Number.isFinite(x?.readyAt)&&x.readyAt>=0?x.readyAt:0};}return out;}
// ---- ET-046 : publicités récompensées en combat. Plafonds par partie provisoires.
const ADS=Object.freeze({augment:Object.freeze({label:'Un augment en plus',perRun:1}),reroll:Object.freeze({label:'+2 relances',perRun:3,amount:2}),spell:Object.freeze({label:'1 sort',perRun:3}),'spell-pass':Object.freeze({label:'1 sort offert avec le Pass',perRun:1})});
// ---- Classement : même formule que le serveur (server-rules.scoreOf), calculée en direct pour les dépassements.
function liveScore(wave,kills,fusions){return Math.max(0,wave|0)*10000+Math.min(9999,Math.max(0,kills|0)*10+Math.max(0,fusions|0)*20);}
/** Entrées strictement dépassées quand le score passe de `from` à `to`. Jamais un dépassement inventé ni compté deux fois. */
function overtaken(rivals,from,to){return (rivals||[]).filter(r=>Number.isFinite(r?.score)&&r.score>=from&&r.score<to);}
// ---- ET-038 : état musical d'un combat selon la vague.
function musicState(wave){return wave>100?'combat-101':wave>50?'combat-51':'combat-1';}
// ---- Maîtrises : compteurs de la partie (monstres par type, éliminations par gardien, sorts).
const KINDS=Object.freeze(['normal','fast','tank','raider','boss','elite']);
const kindOf=e=>e.elite29||e.kind==='colossus'||e.kind==='breaker'?'elite':KINDS.includes(e.kind)?e.kind:'normal';
const emptyTally=()=>({kinds:{},guardians:{},spells:0});
function cleanTally(v){const out=emptyTally(),n=x=>Number.isSafeInteger(x)&&x>0&&x<=1e9?x:0;for(const k of KINDS)if(n(v?.kinds?.[k]))out.kinds[k]=v.kinds[k];for(const [k,x] of Object.entries(v?.guardians||{}))if(/^[a-z0-9-]{1,40}$/.test(k)&&n(x)&&Object.keys(out.guardians).length<80)out.guardians[k]=x;out.spells=n(v?.spells);return out;}
// Aides utilisées pendant la partie : conservées avec le score. Leur effet sur le classement reste à arbitrer (MON-001).
const ASSISTS=Object.freeze(['revive-premium','revive-ad','boost-damage','boost-gold','boost-shield','ad-augment','ad-reroll','spell-ad','spell-premium','spell-pass','spell-euro','test-roster']);
const cleanAssists=a=>Array.isArray(a)?ASSISTS.filter(k=>a.includes(k)):[];
globalThis.ElementalCombat40=Object.freeze({POISON_CAP,poisonCap,SPEEDS,AUTO_DELAY,REVIVE_PREP,allowedSpeed,SPELLS,SPELL_OFFER,spellPrice,cleanSpells,ADS,liveScore,overtaken,musicState,KINDS,kindOf,emptyTally,cleanTally,ASSISTS,cleanAssists});
})();
