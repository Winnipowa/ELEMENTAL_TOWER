// V41 — Duel contre l'IA (inspiration Legion TD 2). Règles pures, déterministes, sans affichage : testables seules
// (tests/versus41.test.mjs) et utilisées par la couche moteur (scripts/v41-versus.inc.js).
//
// Principe : chaque camp défend son propre chemin contre les mêmes vagues. Entre les vagues, on dépense l'or de combat
// (le même que pour les gardiens) soit pour se défendre, soit pour ENVOYER des monstres chez l'adversaire : ils
// s'ajoutent à SA prochaine vague. Chaque envoi augmente durablement le revenu de l'expéditeur (or bonus à chaque vague).
// Les monstres ont un TYPE : résistant à une famille de gardiens, vulnérable à une autre → contre-jeu.
// Le plateau adverse est caché par un brouillard ; il se dévoile autour de vos monstres pendant qu'ils le traversent.
(()=>{'use strict';
const VERSION='v41.1.0';

// ---- Types : cycle des familles (chaque famille bat la suivante). Foudre électrise Marée, Marée éteint Braise,
// Braise fait fondre Givre, Givre fige Souffle, Souffle disperse Sylve, Sylve ancre Foudre.
// Un monstre de type X résiste à la famille X (×RESIST) et craint la famille qui bat X (×WEAK). Aurore, Crépuscule et
// Écho sont neutres face à tous les types (gardiens polyvalents).
const CYCLE=Object.freeze(['foudre','maree','braise','givre','souffle','sylve']);
const RESIST=.5,WEAK=1.5;
const TYPES=Object.freeze({
 foudre:Object.freeze({id:'foudre',name:'Foudre',icon:'⚡',color:'#ffe066'}),
 maree:Object.freeze({id:'maree',name:'Marée',icon:'💧',color:'#5fd3ff'}),
 braise:Object.freeze({id:'braise',name:'Braise',icon:'🔥',color:'#ff9a52'}),
 givre:Object.freeze({id:'givre',name:'Givre',icon:'❄',color:'#a8ecff'}),
 souffle:Object.freeze({id:'souffle',name:'Souffle',icon:'🌀',color:'#c6f5e6'}),
 sylve:Object.freeze({id:'sylve',name:'Sylve',icon:'🌿',color:'#8fe07a'})});
const FAMILY_NAMES=Object.freeze({foudre:'Foudre',maree:'Marée',braise:'Braise',givre:'Givre',souffle:'Souffle',sylve:'Sylve',aurore:'Aurore',crepuscule:'Crépuscule',echo:'Écho'});
// Famille qui bat le type t (la précédente dans le cycle).
const beats=t=>CYCLE[(CYCLE.indexOf(t)+CYCLE.length-1)%CYCLE.length];
const weakTo=t=>beats(t),resistTo=t=>t;
// Multiplicateur de dégâts d'un gardien (ses familles) contre un monstre de type t. Gardien à deux familles dont l'une
// est résistée et l'autre efficace : neutre.
function multiplier(type,families){if(!TYPES[type]||!families?.length)return 1;const r=families.includes(resistTo(type)),w=families.includes(weakTo(type));return r&&w?1:r?RESIST:w?WEAK:1;}

// ---- Démons envoyables (V41.1) : les démons du jeu, teintés de rouge pour les reconnaître (plus le démon est cher, plus il est
// rouge). base = ennemi du moteur dont on reprend la silhouette, la vitesse et le comportement ; hp = multiple des PV de cet
// ennemi à la vague de l'adversaire ; income = or gagné à CHAQUE fin de vague, durablement ; reveal = rayon dévoilé (carte
// 360 × 500) ; leak = PV du Nexus perdus s'il passe ('base' : comme le boss de la vague) ; unlock = première vague d'envoi.
// guard : tant qu'un Démon résistant envoyé est en vie, les démons de base de la vague subissent −25 % de dégâts (un seul
// bonus, quel que soit le nombre de Démons résistants). siege : attaque les gardiens (sur votre chemin : le vrai assiégeant du
// jeu ; chez l'IA : il bloque un gardien quelques secondes).
const SIZES=Object.freeze({
 fragile:Object.freeze({id:'fragile',short:'Fragile',name:'Démon fragile',base:'fast',cost:20,income:2,hp:3,leak:1,reveal:80,unlock:1,tint:1,text:'Rapide, peu de PV. Dévoile une large zone du plateau adverse.'}),
 demon:Object.freeze({id:'demon',short:'Démon',name:'Démon',base:'normal',cost:35,income:4,hp:4,leak:2,reveal:56,unlock:2,tint:1,text:'Le démon de base, plus coriace.'}),
 resistant:Object.freeze({id:'resistant',short:'Résistant',name:'Démon résistant',base:'tank',cost:70,income:7,hp:5,leak:3,reveal:46,unlock:4,tint:2,guard:true,text:'Très résistant. En vie, il protège les démons de base de la vague (−25 % de dégâts, non cumulable).'}),
 saboteur:Object.freeze({id:'saboteur',short:'Saboteur',name:'Démon saboteur',base:'raider',cost:120,income:10,hp:4,leak:3,reveal:62,unlock:6,tint:2,siege:true,text:'Attaque les gardiens sur son chemin.'}),
 boss:Object.freeze({id:'boss',short:'Boss',name:'Boss',base:'boss',cost:400,income:30,hp:1,leak:'base',reveal:72,unlock:10,tint:3,text:'Un boss complet, rouge sang. Très cher, très dangereux.'})});
const GUARD=Object.freeze({protection:.25});
// Démons de base protégés ? (au moins un Démon résistant envoyé en vie dans la liste). Retourne le coefficient de dégâts.
function guardFactor(enemies){return enemies.some(e=>e.hp>0&&!e.reached&&!e.leakedOut&&SIZES[e.vs41?.size??(e.sent?e.size:null)]?.guard)?1-GUARD.protection:1;}
const SIEGE_REACH=34,SIEGE_SECONDS=6;
const RULES=Object.freeze({maxWaves:30,maxQueue:8,life:100,startGold:110,killAward:2,sendEvery:1});
const sendCost=size=>SIZES[size]?.cost??Infinity;
function canSend({gold,queue=[],wave=0,size,type}){const s=SIZES[size];if(!s||!TYPES[type])return {ok:false,why:'Monstre inconnu'};if(wave+1<s.unlock)return {ok:false,why:'Disponible à la vague '+s.unlock};
 if(queue.length>=RULES.maxQueue)return {ok:false,why:RULES.maxQueue+' envois au plus par vague'};if(gold<s.cost)return {ok:false,why:'Or insuffisant'};return {ok:true};}
// PV et récompense d'un monstre envoyé, à partir des stats du moteur pour l'ennemi de base (hp, speed, award).
function sentStats(size,base){const s=SIZES[size];return {hp:Math.max(1,Math.round(base.hp*s.hp)),speed:base.speed,leak:s.leak==='base'?(base.leak||1):s.leak,award:Math.max(1,Math.round((base.award||1)*RULES.killAward))};}
const incomeOf=sends=>sends.reduce((sum,x)=>sum+(SIZES[x.size]?.income||0),0);

// ---- Aléatoire déterministe (xorshift32), sans dépendance au moteur.
function rng(seed){let x=(seed>>>0)||0x9e3779b9;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}

// ---- Géométrie du chemin.
function pathInfo(path){const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y));return {path,cum,length:cum.at(-1)};}
function pointAt(info,d){const {path,cum}=info;if(d<=0)return {x:path[0].x,y:path[0].y};if(d>=info.length)return {...path.at(-1)};let i=1;while(cum[i]<d)i++;const t=(d-cum[i-1])/((cum[i]-cum[i-1])||1);return {x:path[i-1].x+(path[i].x-path[i-1].x)*t,y:path[i-1].y+(path[i].y-path[i-1].y)*t};}

// ---- Difficulté de l'IA. dps = puissance de ses gardiens (elle n'a ni synergies, ni Augments, ni compétences : ce facteur
// compense) ; send = part de l'or disponible qu'elle consacre aux envois quand sa défense tient ; counter = choisit le type
// qui résiste aux familles qu'elle a VUES chez vous (sinon type au hasard) ; tempo = vague à partir de laquelle elle envoie.
const DIFFICULTY=Object.freeze({
 facile:Object.freeze({id:'facile',name:'Facile',dps:1.1,send:.22,counter:false,tempo:4}),
 normal:Object.freeze({id:'normal',name:'Normal',dps:1.45,send:.38,counter:true,tempo:3}),
 difficile:Object.freeze({id:'difficile',name:'Difficile',dps:1.9,send:.5,counter:true,tempo:2})});

// ---- IA : plateau simulé, sans rendu. Gardiens : {id, rank, slot, families, damage, cooldown, cd}.
// catalog = [{id, cost, rarity, family_ids, attack_damage, attack_cooldown_seconds}] ; slots = [{x,y}] ; path = [{x,y}].
function createAI({seed=1,difficulty='normal',catalog,slots,path}){const d=DIFFICULTY[difficulty]||DIFFICULTY.normal;
 return {version:VERSION,difficulty:d.id,seed:seed>>>0,rngState:seed>>>0,gold:RULES.startGold,life:RULES.life,income:0,sends:[],board:Array(slots.length).fill(null),
  lane:{t:0,queue:[],enemies:[],uid:1,leaked:0,killed:0,depth:0,active:false},intel:{families:{},seenWave:0},stats:{sent:0,spentDefense:0,spentSend:0,leaksTaken:0},
  catalog:catalog.map(g=>({id:g.id,cost:g.cost,rarity:g.rarity||1,families:g.family_ids||[],damage:g.attack_damage,cooldown:g.attack_cooldown_seconds})),slots,info:pathInfo(path)};}
function aiRandom(ai){const r=rng(ai.rngState);const v=r();ai.rngState=(Math.floor(v*4294967296)^0x6d2b79f5)>>>0||1;return v;}
const unitDamage=(u,mult)=>u.damage*Math.pow(1.85,u.rank-1)*mult;
const unitRange=u=>110+u.rank*7;
// Monter d'un rang coûte comme le moteur (fusion de copies) : coût × 2^(rang−1).
const upgradeCost=u=>Math.round(u.cost*Math.pow(2,u.rank-1));
// Puissance de défense (dégâts par seconde) : sert aux décisions de l'IA et aux tests d'équilibre.
const aiPower=ai=>ai.board.reduce((s,u)=>s+(u?unitDamage(u,DIFFICULTY[ai.difficulty].dps)/u.cooldown:0),0);
// Choix d'un gardien à acheter : rareté accessible selon la vague, préférence pour des familles variées (moins exposée
// aux envois typés), tirage pondéré déterministe.
function aiPickGuardian(ai,wave){const maxR=Math.min(5,1+Math.floor(wave/6)),owned={};for(const u of ai.board)if(u)for(const f of u.families)owned[f]=(owned[f]||0)+1;
 const pool=ai.catalog.filter(g=>g.rarity<=maxR&&g.cost<=ai.gold);if(!pool.length)return null;const w=pool.map(g=>(1+g.rarity*.6)/(1+g.families.reduce((s,f)=>s+(owned[f]||0),0)*.5));
 let x=aiRandom(ai)*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){if(x<w[i])return pool[i];x-=w[i];}return pool.at(-1);}
// Emplacement : le plus proche du milieu du chemin couvert (heuristique : plus de chemin à portée).
function aiBestSlot(ai){let best=-1,score=-1;for(let i=0;i<ai.board.length;i++){if(ai.board[i])continue;const s=ai.slots[i];let c=0;for(let d=0;d<=ai.info.length;d+=12){const p=pointAt(ai.info,d);if(Math.hypot(p.x-s.x,p.y-s.y)<=117)c++;}if(c>score){score=c;best=i;}}return best;}
// Achats de défense : remplir les emplacements, puis faire monter de rang le gardien le moins cher à améliorer.
function aiDefend(ai,wave,budget){let spent=0;for(let guard=0;guard<20&&budget-spent>0;guard++){const free=ai.board.filter(u=>!u).length,cheapUp=ai.board.filter(u=>u&&u.rank<5).sort((a,b)=>upgradeCost(a)-upgradeCost(b))[0];
  if(free&&(!cheapUp||ai.board.filter(Boolean).length<Math.min(ai.board.length,3+Math.floor(wave/2))||aiRandom(ai)<.55)){const g=aiPickGuardian(ai,wave),slot=aiBestSlot(ai);if(g&&slot>=0&&g.cost<=budget-spent&&g.cost<=ai.gold){ai.gold-=g.cost;spent+=g.cost;ai.board[slot]={...g,rank:1,slot,cd:0};continue;}}
  if(cheapUp&&upgradeCost(cheapUp)<=budget-spent&&upgradeCost(cheapUp)<=ai.gold){const c=upgradeCost(cheapUp);ai.gold-=c;spent+=c;cheapUp.rank++;continue;}break;}
 ai.stats.spentDefense+=spent;return spent;}
// Type d'envoi : celui qui RÉSISTE à la famille la plus vue chez l'adversaire (si l'IA contre-joue), sinon au hasard.
function aiPickType(ai){const d=DIFFICULTY[ai.difficulty],seen=Object.entries(ai.intel.families).filter(([f])=>TYPES[f]).sort((a,b)=>b[1]-a[1]);
 if(d.counter&&seen.length&&aiRandom(ai)<.8)return seen[0][0];return CYCLE[Math.floor(aiRandom(ai)*CYCLE.length)];}
// Décision d'entre-vagues. wave = vague qui va commencer. Retourne la liste des envois vers le joueur.
function aiPlan(ai,wave){const d=DIFFICULTY[ai.difficulty],lane=ai.lane,struggling=lane.leaked>0||lane.depth>.62||ai.board.filter(Boolean).length<Math.min(ai.board.length,2+Math.floor(wave/2));
 const sendBudget=struggling||wave<d.tempo?0:Math.floor(ai.gold*d.send);aiDefend(ai,wave,ai.gold-sendBudget);
 // Plateau au maximum (rien d'autre à acheter) : le surplus part en envois, sauf une réserve de sécurité.
 const maxed=ai.board.every(u=>u&&u.rank>=5),reserve=maxed&&!struggling&&wave>=d.tempo?Math.max(0,ai.gold-150):0;
 const out=[];let budget=Math.min(sendBudget+reserve,ai.gold);const sizes=Object.values(SIZES).filter(s=>wave>=s.unlock).sort((a,b)=>b.cost-a.cost);
 for(let guard=0;guard<RULES.maxQueue&&budget>0;guard++){const affordable=sizes.filter(s=>s.cost<=budget);if(!affordable.length)break;const s=affordable[Math.floor(aiRandom(ai)*Math.min(2,affordable.length))];
  const type=out.length&&aiRandom(ai)<.6?out.at(-1).type:aiPickType(ai);out.push({size:s.id,type});budget-=s.cost;ai.gold-=s.cost;ai.stats.spentSend+=s.cost;}
 ai.sends.push(...out);ai.income=incomeOf(ai.sends);ai.stats.sent+=out.length;return out;}
// Ce que l'IA apprend en regardant votre plateau (familles des gardiens dévoilés par ses monstres).
function aiObserve(ai,families,wave){for(const f of families)ai.intel.families[f]=(ai.intel.families[f]||0)+1;ai.intel.seenWave=wave;}

// ---- Chemin de l'IA : la vague (mêmes ennemis que le joueur + vos envois), simulée pas à pas.
// specs = [{at, kind, hp, speed, leak, award, type?, size?, sent?}] (stats déjà calculées par le moteur).
function laneStart(ai,specs){const l=ai.lane;l.t=0;l.queue=specs.slice().sort((a,b)=>a.at-b.at);l.enemies=[];l.leaked=0;l.killed=0;l.depth=0;l.depthN=0;l.active=true;l.gold=0;for(const u of ai.board)if(u){u.cd=0;u.jam=0;}}
function laneStep(ai,dt){const l=ai.lane;if(!l.active)return {done:true,leaks:0};l.t+=dt;const mult=DIFFICULTY[ai.difficulty].dps,info=ai.info;let leaks=0;
 while(l.queue.length&&l.queue[0].at<=l.t){const s=l.queue.shift();l.enemies.push({...s,id:l.uid++,d:0,maxHp:s.hp});}
 for(const e of l.enemies){if(e.hp<=0)continue;e.d+=e.speed*dt;if(e.d>=info.length){e.hp=0;e.leakedOut=true;leaks+=e.leak;l.leaked+=e.leak;}}
 // Saboteur : s'arrête devant le premier gardien à portée et le bloque (il ne tire plus) pendant SIEGE_SECONDS.
 for(const e of l.enemies){if(e.hp<=0||e.size!=='saboteur'||!e.sent)continue;const p=pointAt(info,e.d);
  if(e.sieging!=null){e.siegeT-=dt;const u=ai.board[e.sieging];if(e.siegeT<=0||!u){e.sieging=null;e.siegeDone=true;}else{u.jam=Math.max(u.jam||0,.2);e.d-=e.speed*dt;}continue;}
  if(!e.siegeDone){const i=ai.board.findIndex((u,k)=>u&&Math.hypot(ai.slots[k].x-p.x,ai.slots[k].y-p.y)<=SIEGE_REACH);if(i>=0){e.sieging=i;e.siegeT=SIEGE_SECONDS;}}}
 const guard=guardFactor(l.enemies);
 for(const u of ai.board){if(!u)continue;if(u.jam>0){u.jam-=dt;continue;}u.cd-=dt;if(u.cd>0)continue;const s=ai.slots[u.slot],r=unitRange(u);let target=null;
  for(const e of l.enemies){if(e.hp<=0)continue;const p=pointAt(info,e.d);if(Math.hypot(p.x-s.x,p.y-s.y)<=r&&(!target||e.d>target.d))target=e;}
  if(!target)continue;u.cd=u.cooldown;target.hp-=unitDamage(u,mult)*multiplier(target.type,u.families)*(target.sent?1:guard);if(target.hp<=0){l.killed++;ai.gold+=target.award;l.gold+=target.award;l.depth+=target.d/info.length;l.depthN++;}}
 l.enemies=l.enemies.filter(e=>e.hp>0);if(leaks){ai.life=Math.max(0,ai.life-leaks);ai.stats.leaksTaken+=leaks;}
 const done=!l.queue.length&&!l.enemies.length;if(done){l.active=false;l.depth=l.depthN?l.depth/l.depthN:0;}return {done,leaks};}
// Fin de vague : bonus de vague (le même que celui du joueur) + revenu des envois.
function aiWaveEnd(ai,waveBonus){ai.gold+=Math.max(0,Math.round(waveBonus))+ai.income;}
// Positions actuelles des ennemis du chemin de l'IA (pour l'affichage et le brouillard).
const laneView=ai=>ai.lane.enemies.map(e=>({...pointAt(ai.info,e.d),id:e.id,type:e.type,size:e.size,sent:!!e.sent,kind:e.kind,hp:e.hp/e.maxHp,boss:e.kind==='boss',sieging:e.sieging!=null}));

// ---- Brouillard de guerre. Un emplacement est VU s'il est à moins de « reveal » d'un de vos monstres en vie ; ce que
// vous avez vu reste affiché comme « dernière information » (gardien, rang, vague) jusqu'à la prochaine observation.
function fogUpdate(fog,board,slots,watchers,wave){const now=new Set();for(let i=0;i<slots.length;i++){const s=slots[i];if(watchers.some(w=>Math.hypot(w.x-s.x,w.y-s.y)<=w.r)){now.add(i);const u=board[i];fog.seen[i]=u?{id:u.id,rank:u.rank,families:u.families||[],wave}:{empty:true,wave};}}fog.visible=now;return fog;}
const fogCreate=n=>({seen:Array(n).fill(null),visible:new Set()});

// ---- Issue du duel. Victoire : Nexus adverse à 0, ou plus de vie que l'adversaire après maxWaves vagues.
function outcome({playerLife,aiLife,wave,maxWaves=RULES.maxWaves}){if(playerLife<=0)return 'defeat';if(aiLife<=0)return 'victory';if(wave>=maxWaves)return playerLife>=aiLife?'victory':'defeat';return null;}

globalThis.ElementalVersus41=Object.freeze({VERSION,GUARD,guardFactor,SIEGE_REACH,SIEGE_SECONDS,CYCLE,TYPES,FAMILY_NAMES,RESIST,WEAK,SIZES,RULES,DIFFICULTY,beats,weakTo,resistTo,multiplier,sendCost,canSend,sentStats,incomeOf,rng,pathInfo,pointAt,
 createAI,aiPlan,aiObserve,aiDefend,aiPower,laneStart,laneStep,aiWaveEnd,laneView,fogCreate,fogUpdate,outcome,upgradeCost});
})();
