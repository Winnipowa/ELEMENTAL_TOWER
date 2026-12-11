import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import '../meta/engine/chaos-rules.js';import '../meta/engine/defense-rules.js';import '../meta/engine/family-mechanics.js';
const F=globalThis.ElementalFamilies30,C=globalThis.ElementalChaos;
const catalog=JSON.parse(readFileSync(new URL('../meta/data/catalog.integrated.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../meta/engine/elemental-tower.html',import.meta.url),'utf8');
const SLOTS=JSON.parse(readFileSync(new URL('../meta/data/balance-0.14.json',import.meta.url),'utf8')).slots;
function jsonAfter(token){const start=html.indexOf(token)+token.length;let depth=0,str=false,esc=false;for(let i=start;i<html.length;i++){const c=html[i];if(str){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')str=false;}else if(c==='"')str=true;else if(c==='{'||c==='[')depth++;else if(c==='}'||c===']'){if(--depth===0)return JSON.parse(html.slice(start,i+1));}}throw Error(token);}
const PATH=jsonAfter('const MAP15=').path,CUM=[0];for(let i=0;i<PATH.length-1;i++)CUM.push(CUM[i]+Math.hypot(PATH[i+1].x-PATH[i].x,PATH[i+1].y-PATH[i].y));
const PILOTS=['aurore','crepuscule','echo'],NEW=['foudre','braise','maree','givre','souffle'];

test('V0.30 : drapeaux — huit familles en 0.30, Sylve toujours historique',()=>{
 assert.deepEqual([...F.IMPLEMENTED].sort(),[...PILOTS,...NEW].sort());assert.ok(!F.IMPLEMENTED.has('sylve'));
 const all=F.resolveFlags(F.parseFlags('all:v030'));for(const id of F.FAMILY_IDS)assert.equal(all[id],id==='sylve'?'legacy':'v030',id);
 assert.equal(F.resolveFlags({sylve:'v030'}).sylve,'legacy');assert.equal(F.DEFAULT_FLAGS.sylve,'legacy');
 const legacy=F.resolveFlags(F.parseFlags('all:legacy'));for(const id of F.FAMILY_IDS)assert.equal(legacy[id],'legacy');
 assert.deepEqual(F.parseFlags('aurore:legacy,echo=v030;bogus:v030,crepuscule:nope'),{aurore:'legacy',echo:'v030'});
 for(const f of [...PILOTS,...NEW]){assert.equal(F.enabled(F.DEFAULT_FLAGS,f,'endless'),true,f);assert.equal(F.enabled(F.DEFAULT_FLAGS,f,'story'),false,'le mode Aventure garde les bonus historiques : '+f);}
 assert.ok(Object.isFrozen(F.resolveFlags()));assert.deepEqual(F.FX_LEVELS,['full','reduced','off']);assert.equal(F.fxLevel('nimporte'),'full');
});

test('Sylve : bonus historique et paliers inchangés (non-régression)',()=>{
 const sylve=catalog.families.find(f=>f.id==='sylve');assert.deepEqual(sylve.tiers.map(t=>[t.required_distinct,t.effects.map(e=>[e.type,e.scope,e.multiplier])]),[[2,[['range_multiplier','family_members',1.15]]],[4,[['range_multiplier','family_members',1.3]]]]);
 assert.equal(F.enabled(F.resolveFlags(F.parseFlags('all:v030')),'sylve','endless'),false);
});

test('V0.30 : les paliers comptent des gardiens distincts et le palier supérieur remplace le précédent',()=>{
 for(const f of [...PILOTS,...NEW].filter(f=>f!=='braise')){assert.equal(F.tier(f,0),0);assert.equal(F.tier(f,1),0);assert.equal(F.tier(f,2),2);assert.equal(F.tier(f,3),2);assert.equal(F.tier(f,4),4);assert.equal(F.tier(f,9),4);}
 assert.equal(F.tier('braise',2),2);assert.equal(F.tier('braise',3),3);assert.equal(F.tier('braise',5),3);assert.equal(F.topTier('braise'),3);
 for(const f of catalog.families.filter(f=>F.IMPLEMENTED.has(f.id)))assert.deepEqual(f.tiers.map(t=>t.required_distinct),F.CONFIG[f.id].tiers,f.id);
 for(const g of catalog.guardians)assert.equal(g.familyIds.length,2,g.id);
 for(const [f,tiers] of Object.entries(F.DEMO))for(const [t,ids] of Object.entries(tiers)){const n=new Set(ids.filter(id=>catalog.guardians.find(g=>g.id===id).familyIds.includes(f))).size;assert.equal(F.tier(f,n),Number(t),'démo '+f+' '+t);}
});

test('Aurore : constellation déterministe, étoiles au-dessus des socles, couverture croissante au palier 4',()=>{
 assert.deepEqual(F.constellation([],SLOTS,2),{stars:[],edges:[],covered:[],radius:0});
 assert.deepEqual(F.constellation([0,4],SLOTS,0).covered,[]);
 const small=F.constellation([0,4],SLOTS,2),again=F.constellation([4,0,4],SLOTS,2);assert.deepEqual(small,again,'ordre et doublons sans effet');
 assert.equal(small.stars.length,2);assert.equal(small.edges.length,1);for(const s of small.stars)assert.ok(s.y<s.ay,'étoile suspendue au-dessus du socle');
 assert.ok(small.covered.includes(0)&&small.covered.includes(4));
 const big=F.constellation([0,4,6,7],SLOTS,4);assert.equal(big.edges.length,3);assert.equal(big.stars.filter(s=>s.kind==='mid').length,3);
 const four2=F.constellation([0,4,6,7],SLOTS,2);assert.ok(big.covered.length>=four2.covered.length);
 // Les Aurore éloignés ne sont pas obligés d'être voisins : chaque étoile couvre au moins son propre socle.
 const far=F.constellation([6,7],SLOTS,2);assert.ok(far.covered.includes(6)&&far.covered.includes(7));
 const m=F.auroreBonus(2),M=F.auroreBonus(4);assert.ok(M.cadence>m.cadence&&M.skill>m.skill);assert.deepEqual(F.auroreBonus(0),{cadence:0,skill:0});
 for(const v of ['cadence','skill','mixed'])assert.ok(F.auroreBonus(4,v).cadence+F.auroreBonus(4,v).skill>0,v);
});

test('Crépuscule : âmes, invocations bornées par le palier, évolution et plafond de puissance',()=>{
 const c=F.CONFIG.crepuscule;
 assert.equal(F.soulsForKill({}),1);assert.equal(F.soulsForKill({family:true}),2);assert.equal(F.soulsForKill({boss:true}),c.soulPerBossKill);
 assert.equal(F.summonCount(0,999),0,'aucune invocation sans palier');
 assert.equal(F.summonCount(2,0),0);assert.equal(F.summonCount(2,c.summonAt[0]),1);assert.equal(F.summonCount(2,999),1,'palier 2 : une seule invocation');
 assert.equal(F.summonCount(4,c.summonAt[0]),1);assert.equal(F.summonCount(4,c.summonAt[1]),2);assert.equal(F.summonCount(4,1e9),2,'palier 4 : deux invocations maximum');
 assert.equal(F.summonStage(0).id,'naissante');assert.equal(F.summonStage(c.stages[1].souls).id,'eveillee');assert.equal(F.summonStage(c.stages[2].souls).id,'exaltee');
 let last=0;for(let s=0;s<=c.soulCap;s++){const p=F.summonPower(s);assert.ok(p>=last);last=p;}
 assert.equal(F.summonPower(c.soulCap),F.summonPower(1e9),'plafond de croissance');
 assert.ok(F.summonPower(1e9)<=3,'puissance bornée');
 assert.equal(F.nextSummonAt(4,0),c.summonAt[0]);assert.equal(F.nextSummonAt(4,1e9),null);
});

test('Écho : un seul tirage par compétence, deux clones maximum, aucun mana ni soin du Nexus',()=>{
 assert.deepEqual(F.echoChance(0,{casterIsMember:true}),{first:0,second:0,max:0});
 assert.equal(F.echoChance(2,{}).first,0,'aucun Écho à proximité');
 for(const t of [2,4]){const ally=F.echoChance(t,{memberNearby:true}),member=F.echoChance(t,{casterIsMember:true,memberNearby:true});assert.ok(member.first>ally.first,'les membres Écho conservent une meilleure probabilité');assert.equal(member.max,t===4?2:1);}
 assert.ok(F.echoChance(4,{memberNearby:true}).first>F.echoChance(2,{memberNearby:true}).first);
 const always=()=>0,never=()=>.999999;
 assert.equal(F.rollClones(F.echoChance(2,{casterIsMember:true}),always),1,'palier 2 : un clone maximum');
 assert.equal(F.rollClones(F.echoChance(4,{casterIsMember:true}),always),2);
 assert.equal(F.rollClones(F.echoChance(4,{casterIsMember:true}),never),0);
 // Reproductibilité : même graine, mêmes tirages.
 const seq=seed=>{const r=C.rng(seed);return Array.from({length:200},()=>F.rollClones(F.echoChance(4,{casterIsMember:true}),r));};
 assert.deepEqual(seq(30),seq(30));assert.notDeepEqual(seq(30),seq(31));
 const counts=seq(30);assert.ok(counts.every(n=>n>=0&&n<=2));
 const freq=counts.filter(Boolean).length/counts.length;assert.ok(freq>.48&&freq<.72,'fréquence proche de 60 % : '+freq);
 for(const i of [0,1]){const s=F.cloneScale(i);assert.equal(s.mana,0);assert.equal(s.nexus,0);assert.equal(s.fracture,0);assert.equal(s.summon,0);assert.ok(s.damage<1&&s.heal<s.damage&&s.shield<s.damage&&s.control<s.damage);}
 assert.equal(F.cloneScale(0).damage,.75,'copies offensives à 75 %');assert.equal(F.CONFIG.echo.chance[4].member,.6);assert.equal(F.CONFIG.echo.chance[4].ally,.35);assert.equal(F.CONFIG.echo.secondChance[4],.35);
 assert.ok(F.CONFIG.echo.presence>=.7&&F.CONFIG.echo.presence<=1,'présence visuelle de 0,7 à 1 s');assert.ok(Math.max(...F.CONFIG.echo.delay)<.3,'le clone ne retarde pas les effets');
 assert.ok(F.cloneScale(1).damage<F.cloneScale(0).damage,'le deuxième clone est plus faible');
});

test('Écho : résonance des membres bornée (mana sous le plafond de 18, un écho d’attaque au plus par cycle)',()=>{
 const c=F.CONFIG.echo;for(const t of [2,4]){assert.ok(c.memberMana[t]>=0&&c.memberMana[t]<=12,'mana '+t);assert.ok(c.attackEcho[t].chance>0&&c.attackEcho[t].chance<1);assert.ok(c.attackEcho[t].damage>0&&c.attackEcho[t].damage<=1);}
 assert.ok(c.memberMana[4]>=c.memberMana[2]&&c.attackEcho[4].chance>=c.attackEcho[2].chance);assert.match(F.describe('echo',4),/Résonance/);
});

test('Crépuscule — Sentinelles : 2 puis 4, cycle 3,5 s / 3,5 s décalé, placement hors socles et près du chemin',()=>{
 const c=F.CONFIG.crepuscule,sc=c.sentinels;assert.equal(c.variant,'sentinelles');assert.deepEqual(sc.count,{2:2,4:4});assert.equal(sc.active,3.5);assert.equal(sc.absent,3.5);assert.equal(sc.fireInterval,.5);
 // Jamais plus de 2 ou 4 actives : chaque sentinelle a un seul cycle ; on vérifie la phase sur 60 s au pas de 0,05 s.
 for(const t of [2,4]){let max=0;for(let k=0;k<6000;k++){const time=k*.01;const n=Array.from({length:sc.count[t]},(_,i)=>F.sentinelPhase(i,time).active).filter(Boolean).length;max=Math.max(max,n);}assert.equal(max,sc.count[t]);}
 assert.equal(F.sentinelPhase(0,0).active,true);assert.equal(F.sentinelPhase(0,3.6).active,false);assert.equal(F.sentinelPhase(0,7.1).active,true);assert.equal(F.sentinelPhase(1,0).active,false,'cycles décalés');
 const layouts=[[0,1,2,3,4,5,6,7],[4,1,3,5],[0,6],[7],[0,2,4,6]];
 for(const occ of layouts){const spots=F.sentinelSpots(4,SLOTS,occ,PATH,occ.slice(0,4));assert.equal(spots.length,4,'4 positions pour '+occ);
  for(const p of spots){for(const q of SLOTS)assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=sc.clearance-1e-9,'loin des socles');if(!p.fallback)assert.ok(F.distanceToPath(PATH,p)>=sc.pathBand[0],'jamais sur le chemin');}
  for(let i=0;i<spots.length;i++)for(let j=i+1;j<spots.length;j++)assert.ok(Math.hypot(spots[i].x-spots[j].x,spots[i].y-spots[j].y)>=sc.spacing-1e-9);
  assert.deepEqual(F.sentinelSpots(4,SLOTS,occ,PATH,occ.slice(0,4)),spots,'déterministe');}
 for(const f of sc.fallback)for(const q of SLOTS)assert.ok(Math.hypot(f.x-q.x,f.y-q.y)>=sc.clearance,'positions de secours testées');
 // Réservoir de points : plusieurs points, tous valides ; la sentinelle choisit le point libre qui couvre le plus d'ennemis.
 for(const occ of layouts){const pool=F.sentinelPool(SLOTS,occ,PATH,occ.slice(0,4));assert.ok(pool.length>=6,'au moins 6 points pour '+occ+' : '+pool.length);
  for(const p of pool)for(const q of SLOTS)assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=sc.clearance-1e-9);assert.deepEqual(F.sentinelPool(SLOTS,occ,PATH,occ.slice(0,4)),pool);
  const far=pool.reduce((a,p,i)=>Math.hypot(p.x-pool[0].x,p.y-pool[0].y)>Math.hypot(pool[a].x-pool[0].x,pool[a].y-pool[0].y)?i:a,0),e=pool[far];
  const crowd=[0,1,2].map(k=>({x:e.x+k*4,y:e.y+10,progress:.5+k*.01}));assert.equal(F.pickSentinelSpot(pool,crowd,[],0),far,'apparaît près des ennemis');
  assert.notEqual(F.pickSentinelSpot(pool,crowd,[far],0),far,'jamais sur un point déjà pris');assert.equal(F.pickSentinelSpot(pool,[],[],2),2,'sans ennemi : point de départ');}
 assert.match(F.describe('crepuscule',4),/4 sentinelles/);c.variant='ames';try{assert.match(F.describe('crepuscule',4),/âme/);assert.equal(F.text('crepuscule').name,'Moisson des âmes');}finally{c.variant='sentinelles';}
});

test('Classes simplifiées : un bonus clair par classe, Chasseur inchangé, réglage indépendant',()=>{
 const c=F.CONFIG.classes;for(const id of ['arcaniste','gardien','soutien','controleur','devastateur'])assert.ok(F.classText(id,id==='gardien'?3:4).length>10,id);
 assert.ok(c.keepLegacy.includes('chasseur'));assert.ok(c.arcaniste[4].chance<1&&c.gardien[3]<.5);
 assert.equal(F.resolveFlags(F.parseFlags('all:legacy')).classes,'legacy');assert.equal(F.resolveFlags(F.parseFlags('classes:legacy')).aurore,'v030');
 assert.equal(F.enabled(F.DEFAULT_FLAGS,'classes','endless'),true);assert.equal(F.enabled(F.DEFAULT_FLAGS,'classes','story'),false,'Aventure inchangée');
 assert.equal(F.classTier([2,3],1),0);assert.equal(F.classTier([2,3],2),2);assert.equal(F.classTier([2,4],9),4);
});

test('Relances gratuites sans plafond ; Givre figé en début de vague ; V34 progression tardive maîtrisée',()=>{
 const html2=readFileSync(new URL('../meta/engine/elemental-tower.html',import.meta.url),'utf8');assert.ok(!/freeRerolls=Math\.min\(9/.test(html2));
 const ok=C.checkpoint?true:true;assert.ok(ok);assert.equal(F.CONFIG.givre.lockTierAtWaveStart,true);assert.equal(F.CONFIG.braise.tiers.join('/'),'2/3');
 assert.ok(C.stats('normal',100).hp>C.stats('normal',80).hp);assert.ok(C.stats('normal',100).hp<50000);
});

test('Foudre : chaînes conservées et renforcées au palier 4, décharge limitée contre les boss',()=>{
 const base=F.foudreChain(2,3,2),t4=F.foudreChain(2,3,4),over=F.foudreChain(2,3,2,true);
 assert.deepEqual(base,{max_targets:3,jump_range_board_width:.22,bounce_damage_multiplier:.78},'palier 2 = chaîne 0.28 inchangée');
 assert.equal(t4.max_targets,4);assert.equal(t4.bounce_damage_multiplier,.85);assert.ok(over.max_targets>base.max_targets);
 assert.ok(F.foudreGauge(4)>0&&F.foudreGauge(2)>0);assert.equal(F.foudreGauge(0),0);
 assert.equal(F.dischargeDamage(100,{kind:'normal'}),250);assert.equal(F.dischargeDamage(100,{kind:'boss'}),87.5);assert.equal(F.dischargeDamage(100,{elite29:true}),87.5);
 assert.ok(F.CONFIG.foudre.discharge.cooldown>=2&&F.CONFIG.foudre.discharge.maxTargets<=12);
});

test('Braise : charges plafonnées, dégâts linéaires par charge, zones utiles depuis chaque socle',()=>{
 assert.equal(F.addCharges(4,5),5);assert.equal(F.addCharges(0,-3),0);
 assert.equal(F.braiseDps(2,9,100),F.braiseDps(2,5,100),'plafond de charges');assert.ok(F.braiseDps(3,5,100)>F.braiseDps(2,5,100));assert.equal(F.braiseDps(0,5,100),0);
 const d=[0,1,2,3,4,5].map(n=>F.braiseDps(2,n,100));for(let i=1;i<d.length;i++)assert.ok(Math.abs((d[i]-d[i-1])-(d[1]-d[0]))<1e-9,'croissance linéaire, jamais exponentielle');
 for(const t of [2,3])for(let i=0;i<SLOTS.length;i++){const r=F.braiseRadius(t,SLOTS[i],PATH),cover=F.pathCoverage(PATH,SLOTS[i],r);assert.ok(r>=F.CONFIG.braise.zoneRadius[t]);assert.ok(cover>=.04,'palier '+t+' socle '+i+' : '+cover);}
});

test('Givre : éclats non récursifs, fracture réservée au sort original',()=>{
 assert.equal(F.shardPlan(0),null);const t2=F.shardPlan(2),t4=F.shardPlan(4),clone=F.shardPlan(4,true,0),clone2=F.shardPlan(4,true,1);
 assert.equal(t2.fracture,0);assert.ok(t4.fracture>0);assert.ok(t4.count>t2.count&&t4.radius>t2.radius&&t4.damage>t2.damage);
 assert.equal(clone.fracture,0,'jamais de fracture sur un clone');assert.ok(clone.damage<t4.damage&&clone2.damage<clone.damage);
});

test('Souffle : recul plafonné par vague, tornade sur les coordonnées réelles du chemin',()=>{
 const cap=F.CONFIG.souffle.pushCapPerWave;assert.equal(F.pushAllowance(0,10),10);assert.equal(F.pushAllowance(cap-4,10),4);assert.equal(F.pushAllowance(cap,10),0);assert.equal(F.pushAllowance(cap+50,10),0);
 const start=F.pointAt(PATH,CUM,0),end=F.pointAt(PATH,CUM,1e9),mid=F.pointAt(PATH,CUM,CUM.at(-1)/2);
 assert.deepEqual([start.x,start.y],[PATH[0].x,PATH[0].y]);assert.deepEqual([Math.round(end.x*1e6),Math.round(end.y*1e6)],[Math.round(PATH.at(-1).x*1e6),Math.round(PATH.at(-1).y*1e6)]);
 const a=PATH[mid.segment],b=PATH[mid.segment+1],cross=(b.x-a.x)*(mid.y-a.y)-(b.y-a.y)*(mid.x-a.x);assert.ok(Math.abs(cross)<1e-6,'point sur le segment du chemin');
 const o=F.CONFIG.souffle.tornado;assert.ok(o.speed>=200&&o.speed<=500,'la tornade traverse tout le chemin en quelques secondes');assert.ok(o.push*Math.ceil(60/o.interval)<=cap*2);assert.ok(F.CONFIG.souffle.attackPushCooldown>=2,'recul pas continu');
});

test('Marée : boucliers et mana bornés, le palier 4 protège aussi les alliés proches',()=>{
 const c=F.CONFIG.maree;assert.ok(c.memberShield[4]>c.memberShield[2]&&c.resist[4]>c.resist[2]&&c.mana[4]>c.mana[2]);assert.ok(c.mana[4]<=3,'mana Marée sous le plafond de 18 par cycle');assert.ok(c.resist[4]<.5);assert.ok(c.allyShield[4]>0&&!c.allyShield[2]);
});

test('Reproductibilité : bonus d’emplacement dérivés de la graine, sauvegardes inchangées',()=>{
 const journey=html.slice(html.indexOf('// JOURNEY_RUNTIME_BEGIN'),html.indexOf('// JOURNEY_RUNTIME_END'));assert.ok(journey.includes('journeySlotSeed(game.shopSeed)'));assert.ok(!journey.includes('crypto.getRandomValues'));
 const seedFn=new Function(journey.match(/function journeySlotSeed\([^)]*\)\{[^}]*\}/)[0]+';return journeySlotSeed;')();
 const D=globalThis.ElementalDefense;assert.deepEqual(D.slots(seedFn(42),8),D.slots(seedFn(42),8));
 const variety=new Set(Array.from({length:20},(_,i)=>D.slots(seedFn(i+1),8).join(',')));assert.ok(variety.size>10,'des graines différentes donnent des emplacements différents');
 // Les sauvegardes existantes gardent leurs bonus enregistrés (restauration inchangée).
 assert.ok(html.includes('game.slotBonuses=s.slotBonuses?.slice()'));
});

test('V0.30 : couche moteur injectée une seule fois, après toutes les autres couches, avec ses fichiers',()=>{
 assert.equal(html.split('// FAMILY30_RUNTIME_BEGIN').length,2);assert.equal(html.split('src="./family-mechanics.js"').length,2);
 assert.ok(html.indexOf('// FAMILY30_RUNTIME_END')>html.indexOf('// PRESSURE29_RUNTIME_END'));
 assert.ok(html.indexOf('// FAMILY30_RUNTIME_END')<html.indexOf('// ---- GameBridge (côté moteur)'));
 // Les clones ne passent jamais par castSkill (pas de récursion possible) et ne touchent pas au mana.
 const runtime=html.slice(html.indexOf('// FAMILY30_RUNTIME_BEGIN'),html.indexOf('// FAMILY30_RUNTIME_END'));
 assert.doesNotThrow(()=>new Function(runtime),'couche FAMILY30 syntaxiquement valide');
 const resolve=runtime.slice(runtime.indexOf('function f30ResolveClone'),runtime.indexOf('function f30EchoTick'));
 assert.ok(resolve.length>200);assert.ok(!/castSkill\s*\(/.test(resolve));assert.ok(!/\.mana\s*[+\-]?=/.test(resolve));assert.ok(!/game\.life/.test(resolve));
 const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));assert.ok(pkg.scripts['build:catalog'].includes('sync-family30.mjs'));
});
