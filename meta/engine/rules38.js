// Elemental Tower V38 — règles pures (testables sans moteur).
// ET-050 palier 4 Sylve « Floraison » · ET-057 registre de combinaisons élémentaires · ET-058 décor animé (positions).
// La courbe de rareté des Augments (ET-051) est dans chaos-rules.js (AUGMENT_CURVE, augmentWeights).
(()=>{'use strict';
const VERSION='v38.0.0';

// ---- ET-050 : Sylve palier 4 « Floraison ». Au palier 2 : +20 % soins/poison (inchangé). Au palier 4 : +40 % (inchangé)
// ET chaque impact d'attaque d'un gardien poison pose une charge de plus et le poison se propage à un voisin de plus.
const FLORAISON=Object.freeze({enabled:true,minCount:4,extraStacks:2,extraSpread:1});
function floraison(count,cfg=FLORAISON){return !!cfg.enabled&&Number(count)>=cfg.minCount;}

// ---- ET-057 : combinaisons élémentaires déclaratives. Une entrée = une famille qui frappe (attacker) + un état sur la
// cible (status) + un effet (bonus de dégâts proportionnel à l'impact) + un délai par cible. Conditions : les familles
// « requires » sont présentes sur le plateau. Le bonus n'est jamais réinjecté dans le pipeline d'impact (garde
// anti-récursion dans le moteur), il ne déclenche donc ni chaîne, ni poison, ni autre combinaison.
// Ajouter une combinaison = ajouter une entrée ici (aucun code moteur).
const STATUS=Object.freeze({
 slowed:e=>(e.slowTime||0)>0,
 frozen:e=>(e.freezeRemaining||0)>0,
 chilled:e=>(e.slowTime||0)>0||(e.freezeRemaining||0)>0,
 poisoned:e=>!!e.poison&&(e.poison.ttl||0)>0,
 wet:e=>(e.wet28||e.wet||0)>0,
 burning:e=>!!e.burn&&(e.burn.ttl||0)>0||Object.keys(e.fireBurn346||{}).length>0
});
const COMBOS=Object.freeze([
 Object.freeze({id:'conduction',name:'Conduction glacée',icon:'⚡❄',enabled:true,attacker:'foudre',requires:['foudre','givre'],status:'chilled',bonus:.12,perStack:0,maxBonus:.12,bossFactor:.5,cooldown:1.2,
  text:'Un éclair qui frappe un ennemi ralenti ou gelé inflige 12 % de dégâts en plus (6 % sur boss et élites), une fois toutes les 1,2 s par ennemi.'}),
 Object.freeze({id:'seve-ardente',name:'Sève ardente',icon:'🔥❀',enabled:true,attacker:'braise',requires:['braise','sylve'],status:'poisoned',bonus:0,perStack:.03,maxBonus:.18,bossFactor:.5,cooldown:1,
  text:'Une flamme qui frappe un ennemi empoisonné inflige 3 % de dégâts en plus par charge de poison (18 % au plus ; moitié sur boss et élites), une fois par seconde par ennemi.'}),
 Object.freeze({id:'electrolyse',name:'Électrolyse',icon:'⚡≈',enabled:true,attacker:'foudre',requires:['foudre','maree'],status:'wet',bonus:.15,perStack:0,maxBonus:.15,bossFactor:.5,cooldown:1.2,
  text:'Un éclair qui frappe un ennemi mouillé inflige 15 % de dégâts en plus (moitié sur boss et élites), une fois toutes les 1,2 s par ennemi.'}),
 Object.freeze({id:'brasier-souffle',name:'Brasier attisé',icon:'≋🔥',enabled:true,attacker:'souffle',requires:['souffle','braise'],status:'burning',bonus:.15,perStack:0,maxBonus:.15,bossFactor:.5,cooldown:1.2,
  text:'Une rafale qui frappe un ennemi en feu attise les flammes : 15 % de dégâts en plus (moitié sur boss et élites), une fois toutes les 1,2 s par ennemi.'}),
 Object.freeze({id:'eau-vive-gelee',name:'Eau vive gelée',icon:'❄≈',enabled:true,attacker:'givre',requires:['givre','maree'],status:'wet',bonus:.15,perStack:0,maxBonus:.15,bossFactor:.5,cooldown:1.2,
  text:'La glace qui frappe un ennemi mouillé inflige 15 % de dégâts en plus (moitié sur boss et élites), une fois toutes les 1,2 s par ennemi.'})
]);
function comboById(id){return COMBOS.find(c=>c.id===id)||null;}
function comboAvailable(combo,familyCounts){return !!combo.enabled&&combo.requires.every(f=>(familyCounts?.[f]||0)>0);}
function comboMatches(combo,{attackerFamilies=[],enemy,clock=0}){if(!combo.enabled||!enemy||enemy.hp<=0)return false;if(!attackerFamilies.includes(combo.attacker))return false;
 const test=STATUS[combo.status];if(!test||!test(enemy))return false;return !((enemy.combo38?.[combo.id]||-Infinity)>clock);}
function comboFraction(combo,enemy,isImmune=false){const stacks=enemy?.poison?.stacks||0;const f=Math.min(combo.maxBonus,combo.bonus+combo.perStack*stacks);return Math.max(0,f)*(isImmune?combo.bossFactor:1);}
function comboBonus(combo,hitDamage,enemy,isImmune=false){return Math.max(0,hitDamage||0)*comboFraction(combo,enemy,isImmune);}
function armCooldown(combo,enemy,clock){enemy.combo38=enemy.combo38||{};enemy.combo38[combo.id]=clock+combo.cooldown;}

// ---- ET-058 : décor animé discret. Positions mesurées sur les illustrations (pixels de l'image native 941×1672).
// Nexus : halo qui respire ; lanternes / cristaux : lueur qui vacille ; lucioles : quelques points qui flottent.
// Niveaux : complet (tout), réduit / économie (lueurs seules, sans lucioles), coupé ou mouvement réduit (rien d'animé).
const ENV=Object.freeze({
 enabled:true,
 imageSize:[941,1672],
 boards:{
  'foret-v1':{imageTop:-.16,nexus:{at:[464,1428],r:120,color:'#8ec8ff'},lights:[{at:[370,258],r:34,color:'#ffd27a'},{at:[854,350],r:34,color:'#ffd27a'},{at:[890,764],r:34,color:'#ffd27a'},{at:[70,1114],r:34,color:'#ffd27a'}],motes:{count:10,color:'#d8ffb0'}},
  'crepuscule-v1':{imageTop:-.16,nexus:{at:[460,1398],r:120,color:'#c9a4ff'},lights:[{at:[322,202],r:30,color:'#b9a2ff'},{at:[874,548],r:30,color:'#b9a2ff'},{at:[800,1258],r:30,color:'#b9a2ff'}],motes:{count:8,color:'#e1d2ff'}},
  'starlit-v1':{imageTop:-.09181,nexus:{at:[464,1300],r:120,color:'#e7b8ff'},lights:[{at:[360,242],r:30,color:'#ffcf78'},{at:[600,276],r:28,color:'#ffcf78'},{at:[830,336],r:30,color:'#ffcf78'},{at:[884,748],r:30,color:'#ffcf78'},{at:[80,1072],r:30,color:'#ffcf78'}],motes:{count:12,color:'#ffd6f4'}}
 }
});
function envBoard(id){return ENV.boards[id]||null;}
// Pixel de l'illustration → pourcentage du terrain (même cadrage que la carte : largeur 100 %, hauteur 127,93 %, décalage imageTop).
function envPoint(boardId,[px,py],board={width:360,height:500}){const b=envBoard(boardId),[IW,IH]=ENV.imageSize,K=IH/IW*(board.width/board.height),T=b?.imageTop||0;return {left:px/IW*100,top:(T+py/IH*K)*100};}
function envRadius(r){return r/ENV.imageSize[0]*100;}
function envPlan(boardId,level='full'){const b=envBoard(boardId);if(!ENV.enabled||!b||level==='off')return {nexus:null,lights:[],motes:0};
 return {nexus:b.nexus,lights:b.lights.slice(),motes:level==='full'?b.motes.count:0,color:b.motes.color};}

globalThis.ElementalRules38=Object.freeze({VERSION,FLORAISON,floraison,STATUS,COMBOS,comboById,comboAvailable,comboMatches,comboFraction,comboBonus,armCooldown,ENV,envBoard,envPoint,envRadius,envPlan});
})();
