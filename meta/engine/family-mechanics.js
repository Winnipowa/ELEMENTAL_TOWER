/* V0.30 — Registre des mécaniques de familles.
 * Règles pures, sans DOM ni hasard implicite : partagées par le moteur, l'interface, les tests et les simulations.
 * Toutes les valeurs chiffrées sont des valeurs de réglage (voir docs/V030-FAMILLES.md). Les objets de CONFIG
 * restent modifiables pour les essais (banc de mesures, console) ; le registre lui-même est figé. */
(()=>{'use strict';
const VERSION='families-0.30.0-proto2';
const STORAGE_KEY='elemental-tower.family30.flags';
const FX_STORAGE_KEY='elemental-tower.family30.fx';
const FAMILY_IDS=['aurore','sylve','crepuscule','foudre','echo','braise','maree','givre','souffle'];
// 'v030' : nouvelle mécanique, bonus historique du catalogue retiré pour cette famille.
// 'legacy' : bonus historique du catalogue (taxonomy-0.23.json), aucune mécanique 0.30.
// V35: Sylve is implemented separately in the endless runtime, keeping the legacy flag for other modes.
const IMPLEMENTED=new Set(['aurore','crepuscule','echo','foudre','braise','maree','givre','souffle']);
const FLAG_KEYS=[...FAMILY_IDS,'classes'];  // 'classes' : bonus de classes simplifiés (v030) ou historiques (legacy)
const DEFAULT_FLAGS=Object.freeze({classes:'v030',aurore:'v030',crepuscule:'v030',echo:'v030',foudre:'v030',braise:'v030',maree:'v030',givre:'v030',souffle:'v030',sylve:'legacy'});
// Les mécaniques 0.30 s'appuient sur la couche de défense (PV des tourelles, boucliers, profils 0.28),
// qui n'existe qu'en mode Chaos (infini). Le mode Aventure (classique) conserve les bonus historiques.
const MODES=Object.freeze(['endless']);
// Niveau des effets visuels : n'influence JAMAIS les calculs. 'full', 'reduced' (essentiels seulement) ou 'off'.
const FX_LEVELS=Object.freeze(['full','reduced','off']);

const CONFIG=Object.freeze({
 // Classes simplifiées : un bonus clair par classe, réservé aux membres de la classe (paliers du catalogue).
 // Le Chasseur garde son bonus historique de cadence, déjà simple. Les passifs propres aux classes restent inchangés.
 classes:{
  arcaniste:{2:{chance:.35,bonus:.6},4:{chance:.5,bonus:.8}},   // chance d'infliger plus de dégâts (attaques et compétences)
  gardien:{2:.2,3:.35},                                       // dégâts subis réduits
  soutien:{2:.3,4:.6},                                        // soins et boucliers accordés renforcés + autant de mana en plus par attaque (en %)
  controleur:{2:.25,4:.5},                                    // durées de ralentissement et de gel prolongées
  devastateur:{2:.25,4:.5},                                   // tous leurs dégâts : attaques, compétences, poisons et zones brûlantes
  keepLegacy:['chasseur','gardien']  // Gardien : ancien bonus contre les boss conservé EN PLUS de la résistance
 },
 // Boss et élites : insensibles aux contrôles (element-rules.js), ×1,5 PV (chaos-rules.js) ; un coup sur une tourelle
 // ne retire jamais plus de maxHitFraction de ses PV max.
 // Vagues spéciales (mode Chaos) : toutes les 20 vagues, un seul boss invocateur, annoncé par une ALERTE.
 bossWaves:{
  enabled:true,every:10,       // itération 6 : toutes les 10 vagues (20 avant)
  alert:3,                     // ALERTE rouge (s) avant l'apparition du boss
  // PV du boss = part des PV totaux de la vague normale qu'il remplace (les dégâts des défenses sur une seule cible
  // progressent moins vite que les PV des vagues). Réglé par tests/family30-bosswave-browser.mjs ; au-delà de 100 : 10 %.
  // Itération 6 : environ ×1,5 par rapport au réglage « tuable de justesse » de l'itération 5.
  hpFactor:{10:.7,20:.65,30:.5,40:.40,50:.26,60:.19,70:.15,80:.13,90:.12,100:.11},
  speed:16,leak:30,            // vitesse fixe, lente (le boss laisse le temps de le tuer) ; PV du Nexus perdus s'il l'atteint
  summon:{first:4,interval:9,channel:1,maxAlive:10,extraEvery:30,size:5, // le boss s'arrête 1,2 s pour invoquer
   // V0.35 : plus on avance, plus le boss de palier invoque (la quantité compte autant que la qualité).
   // Par invocation : size + 1 toutes les perCastEvery vagues après la 20e (plafond perCastMax).
   // Vivantes en même temps : maxAlive + alivePer10 par palier de 10 vagues après la 10e (plafond aliveMax).
   // Cadence : interval − 1 s toutes les intervalEvery vagues après la 10e (plancher intervalMin).
   // V41.1 : dès la vague 50, chaque palier de boss invoque nettement plus que le précédent (lateFrom/latePerTier : +1 de plus
   // par invocation à chaque palier, en plus du +1 habituel ; +4 vivantes au lieu de +2). Plafonds relevés : 26 par invocation
   // (atteint à la vague 130), 60 vivantes.
   scale:{enabled:true,perCastEvery:10,perCastMax:26,alivePer10:2,aliveMax:60,intervalEvery:30,intervalMin:5,lateFrom:50,latePerTier:1,lateAlivePer10:2}},
  // Trois stades (illustrations de l'ancienne Moisson des âmes) : Naissante rapide, Exaltée lente et résistante.
  stages:{naissante:{base:'fast',hp:1.2,speed:1.3,leak:1,award:1},eveillee:{base:'normal',hp:2.2,speed:1,leak:2,award:2},exaltee:{base:'tank',hp:3.5,speed:.7,leak:3,award:3}}
 },
 hud:false,                    // itération 6 : puces de bonus en haut à gauche retirées
 bosses:{maxHitFraction:.34,rageAfter:20},  // rage de siège : après 20 s sur la même cible, une élite n'est plus plafonnée
 aurore:{
  tiers:[2,4],
  variant:'mixed',              // validé : variante mixte ; 'cadence' et 'skill' restent comparables
  variants:{
   mixed:{2:{cadence:.10,skill:.15},4:{cadence:.20,skill:.35}},
   cadence:{2:{cadence:.18,skill:0},4:{cadence:.28,skill:0}},
   skill:{2:{cadence:0,skill:.30},4:{cadence:0,skill:.45}}
  },
  starLift:56,                  // étoiles suspendues au-dessus de la tête des gardiens
  radius:{2:85,4:115},
  midStarRadius:.8,
  blessing:{tier:4,interval:6,attack:.6,skill:.3}
 },
 crepuscule:{
  tiers:[2,4],
  // Variante active : 'sentinelles' (Sentinelles du Crépuscule, retenue) ou 'ames' (Moisson des âmes, conservée pour comparaison).
  // Les deux systèmes ne se cumulent jamais. URL : ?family30crep=ames
  variant:'sentinelles',
  sentinels:{
   count:{2:2,4:4},            // sentinelles simultanées
   active:3.5,                 // présence (s)
   absent:3.5,                 // absence (s)
   fireInterval:.5,            // un tir toutes les 0,5 s pendant la présence
   stagger:.6,                 // décalage de cycle entre sentinelles (s)
   damage:{2:.8,4:.8},         // × dégâts d'attaque moyens des membres Crépuscule (figés en début de vague), par tir (0,6 avant l'itération 5)
   rankBonus:.25,              // +25 % par étoile moyenne au-dessus de 1★ des membres Crépuscule (5★ : ×2)
   retargetAfter:.75,          // sans cible pendant 0,75 s, la sentinelle réapparaît près des ennemis
   nearEnemy:.75,              // point d'urgence : à moins de 75 % de la portée de l'ennemi le plus avancé
   range:130,                  // portée de tir depuis la position de la sentinelle
   clearance:54,               // distance minimale à un socle (ne masque ni gardien ni socle)
   spacing:40,                 // distance minimale entre deux sentinelles
   pathBand:[16,70],           // distance au chemin recherchée : près du chemin, jamais dessus
   nearGuardian:150,           // « entre les gardiens » : à moins de 150 d'un gardien déployé
   pool:10,                    // points d'apparition possibles ; à chaque apparition, la sentinelle choisit le point libre le plus proche des ennemis
   poolNearGuardian:320,       // le réservoir de points couvre une plus grande partie du chemin
   fallback:[{x:300,y:260},{x:42,y:290},{x:210,y:420},{x:40,y:120},{x:320,y:150},{x:130,y:420}] // positions de secours testées
  },
  // ---- Variante 'ames' (Moisson des âmes) ----
  maxSummons:{2:1,4:2},
  summonAt:[4,12],
  stages:[{id:'naissante',name:'Naissante',souls:0},{id:'eveillee',name:'Éveillée',souls:15},{id:'exaltee',name:'Exaltée',souls:35}],
  soulPerKill:1,
  soulPerFamilyKill:2,
  soulPerBossKill:8,
  bossSoulEvery:.05,
  bossSoulCap:20,
  powerPerSoul:.015,
  soulCap:60,
  base:.75,                     // coefficient retenu après la campagne 60 / 75 / 90 % (docs/V030-MESURES.md)
  baseCandidates:[.6,.75,.9],
  cooldown:.9,
  range:70,
  speed:120,
  cleave:{fraction:.4,targets:2,radius:42},
  stageMultiplier:{naissante:1,eveillee:1.15,exaltee:1.3},
  lockTierAtWaveStart:true      // palier et puissance de base figés au début de la vague
 },
 echo:{
  tiers:[2,4],
  radius:150,
  chance:{2:{ally:.15,member:.30},4:{ally:.35,member:.60}},
  secondChance:{2:0,4:.35},
  maxClones:{2:1,4:2},
  delay:[.12,.24],              // résolution des effets : quasi immédiate, le lancement original n'est jamais retardé
  presence:.85,                 // présence visuelle de la silhouette (0,7 à 1 s)
  maxGhosts:4,                  // silhouettes visibles simultanément (au-delà : effet résolu sans silhouette)
  // Coefficients par catégorie d'effet : 1er clone, 2e clone.
  scale:{
   damage:[.75,.5],             // compétences offensives
   control:[.5,.35],            // durée de gel / ralentissement, distance de recul
   dot:[.6,.4],                 // poison
   heal:[.4,.3],                // soins aux tourelles (jamais au Nexus)
   shield:[.35,.25],            // boucliers
   inspire:[.5,.35],            // durée de la cadence inspirée (Luma)
   shard:[.75,.5]               // éclats de Givre copiés ; jamais de fracture sur un clone
  },
  maxClonesPerWave:60,
  // Écho d'attaque (membres Écho) : une attaque peut être rejouée par une copie spectrale sur sa cible principale.
  // Ni mana, ni critique, ni rebond, ni effet secondaire ; un seul tirage par cycle d'attaque.
  attackEcho:{2:{chance:.35,damage:.8},4:{chance:.6,damage:1}},
  // Résonance : mana supplémentaire par cycle d'attaque RÉEL des membres Écho (plafond global de 18 conservé ;
  // les clones ne génèrent jamais de mana). Plus de compétences, donc plus de clones.
  memberMana:{2:6,4:12}         // réglé par la campagne isolée (V030-MESURES.md)
 },
 foudre:{
  tiers:[2,4],
  chargePerBounce:1,
  gauge:{2:24,4:30},           // réglé par la campagne isolée (V030-MESURES.md)
  overcharge:{extraTargets:2,bounce:.9},          // palier 2 : arc surchargé (1 attaque) quand la jauge est pleine
  chainBonus:{4:{extraTargets:1,bounce:.85}},     // palier 4 : chaînes des membres plus performantes
  discharge:{tier:4,radius:70,damage:2.5,maxTargets:10,bossFactor:.35,cooldown:3}
 },
 braise:{
  tiers:[2,3],                  // paliers historiques conservés pour le prototype (comparaison 2/4 à faire séparément)
  maxCharges:5,
  chargeDuration:4,
  chargePerHit:1,
  chargePerSkillHit:2,
  zoneRadius:{2:55,3:65},
  pathMargin:24,                // un socle éloigné du chemin voit sa zone étendue jusqu'au chemin + 24
  tick:.5,
  dps:{2:{base:.10,perCharge:.08},3:{base:.18,perCharge:.14}}, // × puissance moyenne des membres, par seconde (réglé par la campagne isolée)
  pulse:{tier:3,threshold:4,radius:40,damage:1,maxTargets:6,consume:3,cooldown:1.5}
 },
 givre:{
  tiers:[2,4],
  shards:{2:{count:5,radius:50,damage:.6},4:{count:8,radius:60,damage:.9}}, // réglé par la campagne isolée
  lockTierAtWaveStart:true,     // palier figé au début de la vague : la perte d'un membre ne fait plus chuter la famille
  fracture:{tier:4,damage:1}   // une seule fracture par cible et par sort original ; jamais sur un clone
 },
 maree:{
  tiers:[2,4],
  memberShield:{2:.10,4:.22},   // bouclier aqueux au début de chaque vague (fraction des PV max)
  resist:{2:.10,4:.20},         // part des dégâts de siège subis annulée
  mana:{2:2,4:3},               // par cycle d'attaque réel, dans le plafond global de 18 par cycle
  allyShield:{4:.08},           // palier 4 : alliés à moins de 150 d'un membre
  allyRadius:150,
  wave:{tier:4,interval:8,restore:.25}
 },
 souffle:{
  tiers:[2,4],
  attackPush:{2:6,4:8},
  attackPushCooldown:2.5,       // par ennemi, indépendant de la résistance au vent des compétences
  pushCapPerWave:90,            // recul cumulé maximal par ennemi et par vague (attaques + tornade)
  tornado:{tier:4,interval:12,speed:320,radius:30,slow:.3,slowTime:1.2,push:20,damage:1.2,perRank:{damage:.3,slow:.05,slowTime:.25,radius:3},maxSlow:.55}  // part du nexus et parcourt tout le chemin jusqu'à l'entrée
 }
});

function clampFlag(v){return v==='v030'||v==='legacy'?v:null;}
function parseFlags(text){const out={};if(!text||typeof text!=='string')return out;for(const part of text.split(/[,;\s]+/)){const [k,v]=part.split(/[:=]/);const flag=clampFlag(v);if(!flag)continue;if(k==='all'){for(const id of FLAG_KEYS)out[id]=flag;}else if(FLAG_KEYS.includes(k))out[k]=flag;}return out;}
function resolveFlags(...overrides){const flags={...DEFAULT_FLAGS};for(const o of overrides)if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){const f=clampFlag(v);if(f&&FLAG_KEYS.includes(k))flags[k]=f;}for(const id of FAMILY_IDS)if(flags[id]==='v030'&&!IMPLEMENTED.has(id))flags[id]='legacy';return Object.freeze(flags);}
function enabled(flags,family,mode){return MODES.includes(mode)&&flags?.[family]==='v030'&&(IMPLEMENTED.has(family)||family==='classes');}
function fxLevel(v){return FX_LEVELS.includes(v)?v:'full';}
function tier(family,distinct){const t=CONFIG[family]?.tiers||[2,4];let r=0;for(const x of t)if(distinct>=x)r=x;return r;}
function topTier(family){return (CONFIG[family]?.tiers||[2,4]).at(-1);}

// ---------------------------------------------------------------- Classes simplifiées
function classTier(tiers,count){let r=0;for(const t of tiers||[])if(count>=t)r=t;return r;}
const CLASS_TEXT={
 arcaniste:t=>pct(CONFIG.classes.arcaniste[t].chance)+' de chance qu’une attaque ou une compétence inflige +'+pct(CONFIG.classes.arcaniste[t].bonus)+' de dégâts.',
 gardien:t=>'Dégâts subis par les membres −'+pct(CONFIG.classes.gardien[t])+', et dégâts contre les boss +'+pct(t===3?.5:.25)+'.',
 soutien:t=>'Soins et boucliers accordés +'+pct(CONFIG.classes.soutien[t])+', et mana gagné par attaque +'+pct(CONFIG.classes.soutien[t])+' (compétences plus fréquentes).',
 controleur:t=>'Ralentissements et gels des membres +'+pct(CONFIG.classes.controleur[t])+' de durée.',
 devastateur:t=>'Tous les dégâts des membres +'+pct(CONFIG.classes.devastateur[t])+' : attaques, compétences, poisons et zones brûlantes.'
};
function classText(id,t){return CLASS_TEXT[id]?CLASS_TEXT[id](t):'';}

// ---------------------------------------------------------------- Aurore
function auroreBonus(t,variant=CONFIG.aurore.variant){const v=CONFIG.aurore.variants[variant]||CONFIG.aurore.variants.mixed;return t?{...v[t]}:{cadence:0,skill:0};}
function spanningEdges(points){const n=points.length;if(n<2)return [];const inTree=[0],edges=[];while(inTree.length<n){let best=null;for(const a of inTree)for(let b=0;b<n;b++){if(inTree.includes(b))continue;const d=Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y);if(!best||d<best.d-1e-9||(Math.abs(d-best.d)<1e-9&&(a<best.a||(a===best.a&&b<best.b))))best={a,b,d};}edges.push([best.a,best.b]);inTree.push(best.b);}return edges;}
function constellation(memberSlots,slots,t){
 const c=CONFIG.aurore;if(!t||!memberSlots.length)return {stars:[],edges:[],covered:[],radius:0};
 const ordered=[...new Set(memberSlots)].sort((a,b)=>a-b),radius=c.radius[t];
 const stars=ordered.map(i=>({x:slots[i].x,y:slots[i].y-c.starLift,ax:slots[i].x,ay:slots[i].y,slot:i,kind:'member',radius}));
 const edges=spanningEdges(stars);
 if(t>=4)for(const [a,b] of edges){const s=stars[a],e=stars[b];stars.push({x:(s.x+e.x)/2,y:(s.y+e.y)/2,ax:(s.ax+e.ax)/2,ay:(s.ay+e.ay)/2,slot:null,kind:'mid',radius:radius*c.midStarRadius});}
 const covered=[];for(let i=0;i<slots.length;i++){const p=slots[i];if(stars.some(s=>Math.hypot(p.x-s.ax,p.y-s.ay)<=s.radius))covered.push(i);}
 return {stars,edges,covered,radius};
}

// ---------------------------------------------------------------- Crépuscule
function soulsForKill({boss=false,family=false}={}){const c=CONFIG.crepuscule;return boss?c.soulPerBossKill:family?c.soulPerFamilyKill:c.soulPerKill;}
function effectiveSouls(souls){return Math.max(0,Math.min(CONFIG.crepuscule.soulCap,souls||0));}
function summonStage(souls){const s=effectiveSouls(souls);let r=CONFIG.crepuscule.stages[0];for(const st of CONFIG.crepuscule.stages)if(s>=st.souls)r=st;return r;}
function summonPower(souls){const c=CONFIG.crepuscule;return (1+c.powerPerSoul*effectiveSouls(souls))*c.stageMultiplier[summonStage(souls).id];}
function summonCount(t,souls){const c=CONFIG.crepuscule,max=c.maxSummons[t]||0;let n=0;for(let i=0;i<max;i++)if((souls||0)>=c.summonAt[i])n++;return n;}
function nextSummonAt(t,souls){const c=CONFIG.crepuscule,max=c.maxSummons[t]||0;for(let i=0;i<max;i++)if((souls||0)<c.summonAt[i])return c.summonAt[i];return null;}

// ---------------------------------------------------------------- Crépuscule — Sentinelles
/** État d'une sentinelle à l'instant t (secondes depuis le début de la vague) : active ou non, et nombre de tirs déjà dus. */
function sentinelPhase(k,t){const s=CONFIG.crepuscule.sentinels,cycle=s.active+s.absent,local=t-k*s.stagger;if(local<0)return {active:false,cycle:-1,since:0};const c=Math.floor(local/cycle),into=local-c*cycle;return {active:into<s.active,cycle:c,since:into};}
/**
 * Points d'apparition : entre les gardiens déployés, près du chemin sans être dessus, loin des socles et espacés.
 * Déterministe pour un même terrain. Positions de secours prédéfinies si le terrain est trop encombré.
 */
function sentinelSpots(n,slots,occupied,path,members=occupied,near){const s=CONFIG.crepuscule.sentinels,cand=[];if(!n)return [];near=near||s.nearGuardian;
 const clear=p=>slots.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=s.clearance&&!(Math.abs(p.x-q.x)<48&&p.y>q.y-74&&p.y<q.y+66));
 for(let x=20;x<=340;x+=10)for(let y=50;y<=460;y+=10){const p={x,y};if(!clear(p))continue;const dp=distanceToPath(path,p);if(dp<s.pathBand[0]||dp>s.pathBand[1])continue;const dg=Math.min(...occupied.map(i=>Math.hypot(slots[i].x-x,slots[i].y-y)),Infinity);if(dg>near)continue;const dm=Math.min(...members.map(i=>Math.hypot(slots[i].x-x,slots[i].y-y)),Infinity);cand.push({x,y,score:dm+Math.abs(dp-30)*.5});}
 cand.sort((a,b)=>a.score-b.score||a.x-b.x||a.y-b.y);const chosen=[];
 for(const c of cand){if(chosen.length>=n)break;if(chosen.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>=s.spacing*1.6))chosen.push({x:c.x,y:c.y,fallback:false});}
 for(const c of cand){if(chosen.length>=n)break;if(chosen.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>=s.spacing))chosen.push({x:c.x,y:c.y,fallback:false});}
 for(const f of s.fallback){if(chosen.length>=n)break;if(chosen.every(o=>Math.hypot(o.x-f.x,o.y-f.y)>=s.spacing))chosen.push({x:f.x,y:f.y,fallback:true});}
 return chosen.slice(0,n);}

/** Dégâts d'un tir : puissance moyenne des membres × coefficient du palier × bonus de rang (étoiles moyennes des membres). */
function sentinelDamage(power,meanRank,t){const s=CONFIG.crepuscule.sentinels;return (power||0)*(s.damage[t]||0)*(1+s.rankBonus*Math.max(0,(meanRank||1)-1));}
/**
 * Point d'urgence près de l'ennemi le plus avancé, quand aucun point du réservoir n'a d'ennemi à portée :
 * hors du chemin, loin des socles, espacé des autres sentinelles ; maximise le nombre d'ennemis à portée. null sans ennemi.
 */
function nearEnemySpot(enemies,slots,path,taken=[]){const s=CONFIG.crepuscule.sentinels,live=enemies.filter(Boolean);if(!live.length)return null;const lead=live.reduce((a,b)=>b.progress>a.progress?b:a),R=s.range*s.nearEnemy;
 const clear=p=>slots.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=s.clearance&&!(Math.abs(p.x-q.x)<48&&p.y>q.y-74&&p.y<q.y+66));let best=null;
 for(let dx=-R;dx<=R;dx+=8)for(let dy=-R;dy<=R;dy+=8){const p={x:Math.round(lead.x+dx),y:Math.round(lead.y+dy)},d=Math.hypot(dx,dy);if(d>R||p.x<16||p.x>344||p.y<40||p.y>470||!clear(p)||distanceToPath(path,p)<s.pathBand[0]||taken.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<s.spacing))continue;
  const n=live.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=s.range).length;if(!best||n>best.n||(n===best.n&&d<best.d-1e-9))best={x:p.x,y:p.y,n,d};}
 return best&&{x:best.x,y:best.y};}
/** Tornade Souffle selon les étoiles moyennes des membres : dégâts (× dégâts d'attaque moyens), ralentissement, durée, largeur. */
function tornadoStats(meanRank){const o=CONFIG.souffle.tornado,k=Math.max(0,(meanRank||1)-1),r=o.perRank;return {damage:o.damage*(1+r.damage*k),slow:Math.min(o.maxSlow,o.slow+r.slow*k),slowTime:o.slowTime+r.slowTime*k,radius:o.radius+r.radius*k,push:o.push};}
/** Vague spéciale de boss invocateur (mode Chaos) : 20, 40, 60, 80… */
/** Part des PV de la vague normale donnée au boss invocateur. */
function bossHpFactor(n){const t=CONFIG.bossWaves.hpFactor;let f=t[Object.keys(t).map(Number).sort((a,b)=>a-b)[0]];for(const k of Object.keys(t).map(Number).sort((a,b)=>a-b))if(n>=k)f=t[k];return f;}
function isBossWave(n){const c=CONFIG.bossWaves;return !!c.enabled&&Number.isInteger(n)&&n>0&&n%c.every===0;}
/** Invocation selon les PV restants du boss : Naissantes au début, puis Éveillées, puis Exaltées ; +1 créature toutes les 40 vagues. */
/** Quantité d'invocations du boss de palier pour la vague n : {perCast, maxAlive, interval}. */
function summonPlan(n){const c=CONFIG.bossWaves.summon,k=c.scale;if(!k?.enabled)return {perCast:c.size+Math.min(2,Math.floor(Math.max(0,n-10)/c.extraEvery)),maxAlive:c.maxAlive,interval:c.interval};
 const late=k.lateFrom&&n>=k.lateFrom?Math.floor((n-k.lateFrom)/10)+1:0;
 return {perCast:Math.min(k.perCastMax,c.size+Math.floor(Math.max(0,n-20)/k.perCastEvery)+late*(k.latePerTier||0)),maxAlive:Math.min(k.aliveMax,c.maxAlive+k.alivePer10*Math.floor(Math.max(0,n-10)/10)+late*(k.lateAlivePer10||0)),interval:Math.max(k.intervalMin,c.interval-Math.floor(Math.max(0,n-10)/k.intervalEvery))};}
function bossSummons(hpFraction,n){const extra=Math.floor(Math.max(0,n-10)/CONFIG.bossWaves.summon.extraEvery);const base=hpFraction>2/3?['naissante','naissante','naissante','naissante','naissante']:hpFraction>1/3?['eveillee','eveillee','eveillee','naissante','naissante']:['exaltee','exaltee','eveillee','eveillee','naissante'];
 const out=base.slice();const want=CONFIG.bossWaves.summon.scale?.enabled?summonPlan(n).perCast:base.length+Math.min(2,extra);for(let i=base.length;i<want;i++)out.push(base[i%base.length]);return out.slice(0,Math.max(want,0));}
/** Statistiques d'une créature invoquée à partir des statistiques de l'ennemi de base de la vague. */
function summonStats(stage,base){const s=CONFIG.bossWaves.stages[stage];if(!s)throw Error('Stade inconnu : '+stage);return {hp:Math.max(1,Math.round(base.hp*s.hp)),speed:base.speed*s.speed,leak:s.leak,award:s.award};}
/** Réservoir de points d'apparition (déterministe pour un même terrain). */
function sentinelPool(slots,occupied,path,members=occupied){const s=CONFIG.crepuscule.sentinels;return sentinelSpots(s.pool,slots,occupied,path,members,s.poolNearGuardian);}
/**
 * Point choisi à une apparition : le point libre (non pris par une autre sentinelle présente) qui a le plus d'ennemis à portée ;
 * à égalité, le plus proche de l'ennemi le plus avancé ; puis l'indice. Sans ennemi : le point de départ de la sentinelle.
 * enemies : [{x,y,progress}] ; used : indices déjà pris.
 */
function pickSentinelSpot(pool,enemies,used,home){const s=CONFIG.crepuscule.sentinels;const free=pool.map((p,i)=>i).filter(i=>!used.includes(i));if(!free.length)return home;
 const live=enemies.filter(e=>e);if(!live.length)return free.includes(home)?home:free[0];const lead=live.reduce((a,b)=>b.progress>a.progress?b:a);
 let best=free[0],bn=-1,bd=Infinity;for(const i of free){const p=pool[i],n=live.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=s.range).length,d=Math.hypot(lead.x-p.x,lead.y-p.y);if(n>bn||(n===bn&&d<bd-1e-9)){best=i;bn=n;bd=d;}}
 return best;}

// ---------------------------------------------------------------- Descriptions lisibles (fiche)
/**
 * Mots-clés colorés des descriptions : une catégorie = une couleur (et la même couleur pour la puce de la ligne).
 * L'ordre compte : la première catégorie reconnue sur une ligne colore sa puce.
 */
const KEYWORDS=[
 ['crit','#ffd56c',/coups? critiques?|critiques?/],
 ['mana','#86b8ff',/mana|énergie|jauge/],
 ['fire','#ff8a4c',/sol brûlant|brûlures?|brûl\p{L}*|feu|flammes?|fournaise|combustion|chaleur|braises?/],
 ['poison','#8fe06a',/poisons?|empoisonn\p{L}*|toxiques?|spores|épidémie|propagation|contagi\p{L}*/],
 ['ice','#8fdcff',/gel|gèle\p{L}*|gelé\p{L}*|givre|glace|ralenti\p{L}*|freine|éclats?|fracture/],
 ['volt','#ffe066',/foudre|chaînes?|rebonds?|arcs?|décharges?|surcharge/],
 ['shadow','#c39bff',/ombres?|fragilité|fragilise|sentinelles?|clones?|écho/],
 ['heal','#7fe0a8',/soins?|soign\p{L}*|PV/],
 ['shield','#7fd9d0',/boucliers?|résistance|protég\p{L}*|protection|dégâts subis/],
 ['wind','#d4e8ff',/recul|repouss\p{L}*|tornades?|vent/],
 ['boss','#ff7a8a',/boss|élites?/],
 ['damage','#ffb36d',/dégâts|frappe\p{L}*/]
];
const KW_RE=new RegExp('(?<![\\p{L}])(?:'+KEYWORDS.map(k=>'('+k[2].source+')').join('|')+')(?![\\p{L}])','giu');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/** Colore les mots-clés et met les nombres en gras. Retourne {html, kind} (kind : première catégorie trouvée). */
function richLine(text){let kind=null;const html=esc(text).replace(KW_RE,(m,...g)=>{const i=g.findIndex((x,j)=>j<KEYWORDS.length&&x!==undefined);const k=KEYWORDS[i];kind=kind||k[0];return '<span class="kw30 kw30-'+k[0]+'" style="color:'+k[1]+'">'+m+'</span>';})
 .replace(/(?<![\p{L}#\d,.])([+−×-]?\d+(?:[,.]\d+)?(?:\s?(?:%|s(?![\p{L}])|★))?)(?![^<]*>)/gu,'<b class="num30">$1</b>');return {html,kind};}
/** Description aérée : une phrase par ligne, majuscule initiale, puce colorée selon la catégorie de la ligne. */
function richText(text){const lines=String(text||'').split(/(?<=[.!?])\s+(?=\S)/u).map(x=>x.trim()).filter(Boolean);
 return '<ul class="rich30">'+lines.map(l=>{const t=l.charAt(0).toUpperCase()+l.slice(1),{html,kind}=richLine(t),c=(KEYWORDS.find(k=>k[0]===kind)||[0,'#cad1ea'])[1];return '<li style="--kw:'+c+'"'+(kind?' data-kw="'+kind+'"':'')+'>'+html+'</li>';}).join('')+'</ul>';}

// ---------------------------------------------------------------- Écho
function echoChance(t,{casterIsMember=false,memberNearby=false}={}){const c=CONFIG.echo;if(!t||(!casterIsMember&&!memberNearby))return {first:0,second:0,max:0};const row=c.chance[t];return {first:casterIsMember?row.member:row.ally,second:c.secondChance[t]||0,max:c.maxClones[t]};}
function rollClones(chance,rng){if(!chance.first||rng()>=chance.first)return 0;if(chance.max<2||!chance.second)return 1;return rng()<chance.second?2:1;}
/** Coefficients d'un clone selon son rang (0 ou 1) : chaque catégorie d'effet a son propre coefficient. */
function cloneScale(index){const s=CONFIG.echo.scale,i=Math.max(0,Math.min(1,index)),out={mana:0,nexus:0,fracture:0,summon:0};for(const [k,v] of Object.entries(s))out[k]=v[i];out.support=Math.max(out.heal,out.shield);return out;}

// ---------------------------------------------------------------- Foudre
function foudreGauge(t){return CONFIG.foudre.gauge[t]||0;}
/** Chaîne d'un membre Foudre : profil 0.28 (rareté + 1 cibles, +2 à 5★, 78 %) amélioré par le palier. */
function foudreChain(rarity,rank,t,overcharged=false){const c=CONFIG.foudre;let max=rarity+(rank===5?2:1),bounce=.78;const b=c.chainBonus[t];if(b){max+=b.extraTargets;bounce=Math.max(bounce,b.bounce);}if(overcharged){max+=c.overcharge.extraTargets;bounce=Math.max(bounce,c.overcharge.bounce);}return {max_targets:max,jump_range_board_width:.22,bounce_damage_multiplier:bounce};}
function dischargeDamage(power,enemy){const d=CONFIG.foudre.discharge;return power*d.damage*(enemy&&(enemy.kind==='boss'||enemy.elite29)?d.bossFactor:1);}

// ---------------------------------------------------------------- Braise
function braiseDps(t,charges,power){const d=CONFIG.braise.dps[t];if(!d)return 0;return power*(d.base+d.perCharge*Math.max(0,Math.min(CONFIG.braise.maxCharges,charges||0)));}
function addCharges(current,n){return Math.max(0,Math.min(CONFIG.braise.maxCharges,(current||0)+n));}
/** Proportion de chemin à portée d'une zone de chaleur centrée sur un socle (pour vérifier l'utilité de chaque emplacement). */
function distanceToPath(path,p){let best=Infinity;for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=len?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len)):0;best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t));}return best;}
/** Rayon effectif d'une zone de chaleur : jamais inutile, quel que soit le socle (au moins la distance au chemin + une marge). */
function braiseRadius(t,slot,path){const c=CONFIG.braise,r=c.zoneRadius[t]||0;if(!r)return 0;return path?Math.max(r,distanceToPath(path,slot)+c.pathMargin):r;}
function pathCoverage(path,center,radius,step=2){let total=0,inside=0;for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],len=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(len/step));for(let k=0;k<n;k++){const t=(k+.5)/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,seg=len/n;total+=seg;if(Math.hypot(x-center.x,y-center.y)<=radius)inside+=seg;}}return total?inside/total:0;}

// ---------------------------------------------------------------- Givre
function shardPlan(t,isClone=false,cloneIndex=0){const s=CONFIG.givre.shards[t];if(!s)return null;const scale=isClone?cloneScale(cloneIndex).shard:1;return {count:s.count,radius:s.radius,damage:s.damage*scale,fracture:!isClone&&t>=CONFIG.givre.fracture.tier?CONFIG.givre.fracture.damage:0};}

// ---------------------------------------------------------------- Souffle
function pushAllowance(pushed,requested){return Math.max(0,Math.min(requested,CONFIG.souffle.pushCapPerWave-(pushed||0)));}
/** Point du chemin à une distance curviligne donnée (coordonnées réelles du chemin). */
function pointAt(path,cum,distance){const total=cum[cum.length-1],d=Math.max(0,Math.min(total,distance));let i=0;while(i<cum.length-2&&cum[i+1]<d)i++;const len=cum[i+1]-cum[i]||1,t=(d-cum[i])/len;return {x:path[i].x+(path[i+1].x-path[i].x)*t,y:path[i].y+(path[i+1].y-path[i].y)*t,segment:i,progress:t};}

// ---------------------------------------------------------------- Textes
const pct=n=>(Math.round(n*1000)/10).toLocaleString('fr-FR')+' %',fr=n=>Number(n).toLocaleString('fr-FR');
const TEXT={
 aurore:{name:'Constellation céleste',icon:'✧',summary:'Les étoiles suspendues au-dessus des Aurore renforcent tous les gardiens placés dans leur zone.',
  tier:t=>{const b=auroreBonus(t),c=CONFIG.aurore,parts=[];if(b.cadence)parts.push('cadence +'+pct(b.cadence));if(b.skill)parts.push('dégâts de compétence +'+pct(b.skill));let s=(t===4?'Grande':'Petite')+' constellation : une étoile au-dessus de chaque Aurore, reliées par des traits dorés'+(t===4?', plus une étoile intermédiaire sur chaque lien':'')+'. Rayon '+c.radius[t]+'. Gardiens couverts (toutes familles) : '+parts.join(', ')+'.';if(t>=c.blessing.tier)s+=' Toutes les '+c.blessing.interval+' s, bénédiction : la prochaine attaque d’un gardien couvert inflige +'+pct(c.blessing.attack)+' de dégâts, et la compétence qu’elle déclenche +'+pct(c.blessing.skill)+'.';return s;}},
 crepuscule:{name:'Sentinelles du Crépuscule',icon:'☾',summary:'De petites sentinelles spectrales surgissent entre les gardiens, mitraillent les démons de projectiles d’ombre, disparaissent puis reviennent.',
  tier:t=>{const c=CONFIG.crepuscule;if(c.variant==='ames')return TEXT_AMES(t);const s=c.sentinels;return s.count[t]+' sentinelles simultanées, qui apparaissent au plus près des démons (jamais sur le chemin ni sur un gardien). Cycle : '+fr(s.active)+' s de présence, '+fr(s.absent)+' s d’absence, cycles légèrement décalés. Un tir toutes les '+fr(s.fireInterval)+' s sur l’ennemi le plus avancé à moins de '+s.range+', '+pct(s.damage[t])+' des dégâts d’attaque moyens des membres, +'+pct(s.rankBonus)+' par étoile moyenne des membres au-delà de 1★. Les augments d’attaque s’appliquent comme aux gardiens (dégâts, cadence, portée, prisme, relais, givre). Sans cible, une sentinelle réapparaît près des démons. Palier figé en début de vague ; les sentinelles disparaissent en fin de vague. Elles n’occupent aucun socle et ne comptent dans aucune synergie.';}},
 crepusculeAmes:{name:'Moisson des âmes',icon:'☾',summary:'Chaque ennemi vaincu libère une âme. Les âmes de la vague invoquent et renforcent des créatures d’ombre.',
  tier:t=>{const c=CONFIG.crepuscule;return (t===4?'Deux invocations':'Une invocation')+' d’ombre au maximum, jusqu’à la fin de la vague même si un membre tombe. Âmes : 1 par élimination alliée, '+c.soulPerFamilyKill+' par un membre Crépuscule ou une invocation, '+c.soulPerBossKill+' par boss ; les boss et élites libèrent aussi une âme par tranche de '+pct(c.bossSoulEvery)+' de leurs PV infligés. Invocation à '+c.summonAt[0]+(t===4?' puis '+c.summonAt[1]:'')+' âmes. Puissance : '+pct(c.base)+' des dégâts moyens des membres, +'+pct(c.powerPerSoul)+' par âme, plafonnée à '+c.soulCap+' âmes. Éveillée à '+c.stages[1].souls+', Exaltée à '+c.stages[2].souls+' (frappe spectrale sur '+c.cleave.targets+' voisins). Tout repart à zéro à chaque vague.';}},
 echo:{name:'Clones de compétences',icon:'◎',summary:'Une compétence lancée près d’un Écho peut être répétée par un clone spectral du lanceur ; les attaques des Écho résonnent parfois une seconde fois.',
  tier:t=>{const c=CONFIG.echo,ch=c.chance[t],s=c.scale;return 'Lanceur Écho : '+pct(ch.member)+' de chance ; allié à moins de '+c.radius+' d’un Écho : '+pct(ch.ally)+'. Un seul tirage par compétence. '+(t===4?'Clone supplémentaire : '+pct(c.secondChance[4])+' si le premier apparaît (2 clones maximum).':'1 clone maximum.')+' Clone : dégâts '+pct(s.damage[0])+(t===4?' (2e : '+pct(s.damage[1])+')':'')+', contrôles '+pct(s.control[0])+', soins '+pct(s.heal[0])+', boucliers '+pct(s.shield[0])+'. Jamais de mana, de soin du Nexus, de fracture ni de clone de clone. Résonance des membres : +'+c.memberMana[t]+' mana par cycle d’attaque (plafond de 18) et '+pct(c.attackEcho[t].chance)+' de chance qu’une attaque résonne sur un autre ennemi à portée à '+pct(c.attackEcho[t].damage)+' des dégâts, sans effet secondaire.';}},
 foudre:{name:'Chaînes et surcharge',icon:'ϟ',summary:'Chaque rebond électrique des Foudre charge une jauge commune de surcharge.',
  tier:t=>{const c=CONFIG.foudre,d=c.discharge;return t===4?'Chaînes des membres : +'+c.chainBonus[4].extraTargets+' cible, '+pct(c.chainBonus[4].bounce)+' des dégâts par rebond. Jauge de '+c.gauge[4]+' charges (1 par rebond) : décharge électrique de rayon '+d.radius+', '+pct(d.damage)+' des dégâts moyens des membres sur '+d.maxTargets+' ennemis (boss et élites : '+pct(d.bossFactor)+'), au plus une toutes les '+d.cooldown+' s.':'Chaînes électriques conservées. Jauge de '+c.gauge[2]+' charges (1 par rebond) : pleine, la prochaine attaque Foudre devient un arc surchargé (+'+c.overcharge.extraTargets+' cibles, '+pct(c.overcharge.bounce)+' par rebond).';}},
 braise:{name:'Combustion',icon:'♨',summary:'Les Braise marquent les ennemis de charges de brûlure et chauffent le sol autour de leur socle.',
  tier:t=>{const c=CONFIG.braise,d=c.dps[t],p=c.pulse;return 'Attaques : +'+c.chargePerHit+' charge de brûlure (compétences : +'+c.chargePerSkillHit+'), '+c.maxCharges+' au maximum, '+c.chargeDuration+' s. Zone de chaleur de rayon '+c.zoneRadius[t]+' autour de chaque Braise : '+pct(d.base)+' + '+pct(d.perCharge)+' par charge des dégâts moyens des membres, par seconde. Les zones ne se cumulent pas.'+(t>=p.tier?' À '+p.threshold+' charges dans une zone : pulsation de flammes (rayon '+p.radius+', '+pct(p.damage)+', '+p.maxTargets+' cibles), qui consomme '+p.consume+' charges.':'');}},
 maree:{name:'Protection et mana',icon:'⬡',summary:'Les Marée se couvrent de boucliers aqueux, résistent mieux et rechargent plus vite leur mana.',
  tier:t=>{const c=CONFIG.maree;return 'Membres : bouclier aqueux de '+pct(c.memberShield[t])+' des PV max à chaque vague, dégâts de siège subis −'+pct(c.resist[t])+', +'+c.mana[t]+' mana par cycle d’attaque (plafond global de 18 conservé).'+(t===4?' Alliés à moins de '+c.allyRadius+' : bouclier de '+pct(c.allyShield[4])+'. Toutes les '+c.wave.interval+' s, vague protectrice : restaure '+pct(c.wave.restore)+' de ces boucliers.':'')+' Les clones Écho ne génèrent jamais de mana.';}},
 givre:{name:'Fracture cristalline',icon:'❄',summary:'Chaque compétence d’un Givre projette des éclats de glace autour de sa cible.',
  tier:t=>{const c=CONFIG.givre,s=c.shards[t];return 'Compétence d’un membre : '+s.count+' éclats sur les ennemis à moins de '+s.radius+' de la cible principale, '+pct(s.damage)+' des dégâts du sort.'+(t>=c.fracture.tier?' Ennemis gelés ou ralentis : fracture de +'+pct(c.fracture.damage)+', une fois par cible et par sort.':'')+' Clones Écho : éclats à '+pct(CONFIG.echo.scale.shard[0])+', jamais de fracture.';}},
 souffle:{name:'Répulsion et tornade',icon:'≈',summary:'Les attaques Souffle repoussent les ennemis sur le chemin ; au palier 4, une tornade part du nexus et remonte tout le chemin.',
  tier:t=>{const c=CONFIG.souffle,o=c.tornado;return 'Attaques des membres : recul de '+c.attackPush[t]+' sur le chemin (une fois toutes les '+c.attackPushCooldown+' s par ennemi ; boss et élites : insensibles).'+(t>=o.tier?' Toutes les '+o.interval+' s, une tornade part du Nexus et remonte tout le chemin : chaque ennemi touché subit '+pct(o.damage)+' des dégâts d’attaque moyens des membres, est ralenti de '+pct(o.slow)+' pendant '+fr(o.slowTime)+' s et repoussé de '+o.push+'. Plus les membres ont d’étoiles, plus elle est forte : par étoile moyenne au-delà de 1★, dégâts +'+pct(o.perRank.damage)+', ralentissement +'+pct(o.perRank.slow)+' (au plus '+pct(o.maxSlow)+'), durée +'+fr(o.perRank.slowTime)+' s, largeur +'+o.perRank.radius+'.':'')+' Recul cumulé plafonné à '+c.pushCapPerWave+' par ennemi et par vague.';}},
 sylve:{name:'Croissance',icon:'❀',summary:'En mode Infini, soins de compétence et poison amplifiés pour toute l’équipe.',tier:n=>n>=4?'+40 % soins de compétence et poison · Floraison : +2 charges par impact, +1 propagation':n>=2?'+20 % soins de compétence et poison':'' }
};
function TEXT_AMES(t){return TEXT.crepusculeAmes.tier(t);}
function describe(family,t){const x=TEXT[family];return x?x.tier(t):'';}
function text(family){return family==='crepuscule'&&CONFIG.crepuscule.variant==='ames'?TEXT.crepusculeAmes:TEXT[family];}

// Compositions de démonstration : accès direct aux deux paliers de chaque famille.
const DEMO={
 aurore:{2:['luma','vigie'],4:['luma','vigie','aegis','elya']},
 crepuscule:{2:['ombre','nyx'],4:['ombre','nyma','nyx','nocturne']},
 echo:{2:['rune','mira'],4:['rune','mira','nema','lyra']},
 foudre:{2:['orage','volt'],4:['orage','volt','raika','tempest']},
 braise:{2:['solis','pyra'],3:['solis','pyra','helia']},
 maree:{2:['aqua','aeri'],4:['aqua','aeri','ondine','corail']},
 givre:{2:['flocon','cristal'],4:['flocon','cristal','givre','noctis']},
 souffle:{2:['brume','zephyr'],4:['brume','zephyr','cirrus','alize']}
};

globalThis.ElementalFamilies30=Object.freeze({FLAG_KEYS,classTier,classText,CLASS_TEXT,richText,richLine,KEYWORDS,sentinelPhase,sentinelSpots,isBossWave,bossHpFactor,bossSummons,summonPlan,summonStats,tornadoStats,sentinelDamage,nearEnemySpot,sentinelPool,pickSentinelSpot,text,VERSION,STORAGE_KEY,FX_STORAGE_KEY,FAMILY_IDS,IMPLEMENTED,DEFAULT_FLAGS,MODES,FX_LEVELS,CONFIG,DEMO,parseFlags,resolveFlags,enabled,fxLevel,tier,topTier,auroreBonus,spanningEdges,constellation,soulsForKill,effectiveSouls,summonStage,summonPower,summonCount,nextSummonAt,echoChance,rollClones,cloneScale,foudreGauge,foudreChain,dischargeDamage,braiseDps,addCharges,distanceToPath,braiseRadius,pathCoverage,shardPlan,pushAllowance,pointAt,TEXT,describe});
})();
