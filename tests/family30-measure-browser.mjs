// V0.30 — campagne de mesures d'équilibrage des familles (diagnostic, pas un test bloquant).
// Compare, sur les MÊMES graines et les mêmes décisions, les mécaniques 0.30 (all:v030) aux bonus historiques (all:legacy).
// Usage : PLAYWRIGHT_PATH=…/playwright/index.mjs [PLAYWRIGHT_EXECUTABLE=…/chromium] [F30_SEEDS=30] [F30_WORKERS=3] node tests/family30-measure-browser.mjs
// Sorties : audit/family30-measures.json (synthèse) et audit/family30-runs.csv (chaque vague simulée).
import {createAppServer} from '../scripts/serve.mjs';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const launch=()=>chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const SEED_COUNT=Number(process.env.F30_SEEDS||30),WORKERS=Number(process.env.F30_WORKERS||3),SEEDS=Array.from({length:SEED_COUNT},(_,i)=>3001+i*7919);
const ONLY=process.env.F30_ONLY?new Set(process.env.F30_ONLY.split(',')):null;
// Vagues 12 à 20 : rangs identiques pour les deux versions (2★ aux vagues 12-14, 3★ ensuite) ; 15 et 20 sont des vagues de boss.
const SCENARIOS=[[12,2],[14,2],[15,3],[17,3],[20,3]];
// Compositions de coût voisin (≈ 400 or). Chaque guardian a deux familles : la famille testée est au palier maximal,
// les activations secondaires inévitables sont listées dans la synthèse (« autres paliers »).
const COMPS={
 aurore:['luma','mousse','vigie','alize','volt','nema','corail','cristal'],
 crepuscule:['fougri','noctis','bastion','ronce','mousse','nema','cirrus','pyra'],
 echo:['nema','nyx','mira','rune','mousse','fougri','cirrus','ronce'],
 foudre:['volt','tempest','pyra','rune','ondine','vigie','mira','cristal'],
 braise:['helia','cendre','pyra','ronce','fougri','nyx','ombre','aeri'],
 maree:['aeri','zephyr','corail','aqua','bastion','nyma','ombre','ronce'],
 givre:['aeri','brume','givre','cristal','pyra','corail','aegis','bastion'],
 souffle:['raika','zephyr','alize','flocon','bastion','nyma','ombre','ronce'],
 pilotes:['luma','vigie','elya','ombre','nyx','nocturne','lyra','rune'],
 'echo+maree':['ondine','aqua','aeri','corail','rune','nema','lyra','cristal'],
 'echo+givre':['cristal','flocon','givre','noctis','rune','nema','lyra','ondine'],
 'crepuscule+foudre':['ombre','nyx','nocturne','nyma','orage','volt','raika','tempest'],
 'souffle+braise':['zephyr','cirrus','alize','brume','solis','pyra','helia','cendre']
};
if(process.env.F30_COMP_OVERRIDE)Object.assign(COMPS,JSON.parse(process.env.F30_COMP_OVERRIDE));
const AUGMENTS=['power','overdrive','mana','reach'];
const AUGMENTED_SCENARIOS=[[15,3],[20,3]];
const CREPUSCULE_BASES=[.6,.75,.9];
const tasks=[],ISOLATED=process.env.F30_ISOLATED==='1',FAMS=['aurore','crepuscule','echo','foudre','braise','maree','givre','souffle'];
// Mode isolé : seule la famille testée passe en 0.30, toutes les autres gardent leurs bonus historiques (attribution propre des écarts).
const CONFIG_PATCH=process.env.F30_CONFIG?JSON.parse(process.env.F30_CONFIG):null,TAG=process.env.F30_TAG||'';
if(process.env.F30_LEGACY_REF==='1')for(const comp of FAMS)if(!ONLY||ONLY.has(comp))for(const [wave,rank] of SCENARIOS)for(const seed of SEEDS)tasks.push({group:'base',comp,board:COMPS[comp],wave,rank,seed,flags:'all:legacy',augments:[]});
// Mode « sans bonus » : la famille testée en 0.30 avec sa mécanique entièrement neutralisée (valeur de référence nulle).
const OFF={aurore:{aurore:{variants:{mixed:{2:{cadence:0,skill:0},4:{cadence:0,skill:0}}},blessing:{attack:0,skill:0}}},crepuscule:{crepuscule:{maxSummons:{2:0,4:0},sentinels:{count:{2:0,4:0}}}},echo:{echo:{chance:{2:{ally:0,member:0},4:{ally:0,member:0}},attackEcho:{2:{chance:0,damage:0},4:{chance:0,damage:0}},memberMana:{2:0,4:0}}},foudre:{foudre:{gauge:{2:1e9,4:1e9},chainBonus:{4:{extraTargets:0,bounce:.78}}}},braise:{braise:{dps:{2:{base:0,perCharge:0},3:{base:0,perCharge:0}},pulse:{damage:0}}},maree:{maree:{memberShield:{2:0,4:0},resist:{2:0,4:0},mana:{2:0,4:0},allyShield:{4:0},wave:{restore:0}}},givre:{givre:{shards:{2:{damage:0},4:{damage:0}},fracture:{damage:0}}},souffle:{souffle:{attackPush:{2:0,4:0},tornado:{push:0,slow:0}}}};
if(process.env.F30_OFF==='1')for(const comp of FAMS)if(!ONLY||ONLY.has(comp))for(const [wave,rank] of SCENARIOS)for(const seed of SEEDS)tasks.push({group:'isolated',comp,board:COMPS[comp],wave,rank,seed,flags:'all:legacy,'+comp+':v030',augments:[],config:OFF[comp]});
if(ISOLATED&&process.env.F30_OFF!=='1')for(const comp of FAMS)if(!ONLY||ONLY.has(comp))for(const [wave,rank] of SCENARIOS)for(const seed of SEEDS)tasks.push({group:'isolated',comp,board:COMPS[comp],wave,rank,seed,flags:process.env.F30_ISO_FLAGS||('all:legacy,'+comp+':v030'),augments:[],config:CONFIG_PATCH});
if(!ISOLATED&&process.env.F30_LEGACY_REF!=='1'&&process.env.F30_OFF!=='1'){
for(const [comp,board] of Object.entries(COMPS))if(!ONLY||ONLY.has(comp))for(const [wave,rank] of SCENARIOS)for(const seed of SEEDS)for(const flags of ['all:v030','all:legacy'])tasks.push({group:'base',comp,board,wave,rank,seed,flags,augments:[]});
for(const [comp,board] of Object.entries(COMPS))if(!ONLY||ONLY.has(comp))for(const [wave,rank] of AUGMENTED_SCENARIOS)for(const seed of SEEDS)for(const flags of ['all:v030','all:legacy'])tasks.push({group:'augments',comp,board,wave,rank,seed,flags,augments:AUGMENTS});
for(const comp of ['crepuscule','pilotes'])if(!ONLY||ONLY.has(comp))for(const base of CREPUSCULE_BASES.filter(b=>b!==.75))for(const [wave,rank] of SCENARIOS)for(const seed of SEEDS)tasks.push({group:'crepuscule-base',comp,board:COMPS[comp],wave,rank,seed,flags:'all:v030',augments:[],crepusculeBase:base});
}
function simulate(page,t){return page.evaluate(t=>{
 const d=ElementalTowerDebug,F=ElementalFamily30Debug;F.fx='off';if(!window.__f30Original)window.__f30Original=JSON.stringify(F.F30.CONFIG);const merge=(dst,src)=>{for(const [k,v] of Object.entries(src)){if(v&&typeof v==='object'&&!Array.isArray(v)&&dst[k]&&typeof dst[k]==='object')merge(dst[k],v);else dst[k]=v;}};merge(F.F30.CONFIG,JSON.parse(window.__f30Original));if(t.config)merge(F.F30.CONFIG,t.config);F.F30.CONFIG.crepuscule.base=t.crepusculeBase??F.F30.CONFIG.crepuscule.base;
 d.newGame('endless',{seed:t.seed,sessionId:'measure',family30:t.flags});d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;
 Object.assign(s,{gold:10000,prep:0,wave:t.wave-1,completedWaves:t.wave-1,life:100,chaosAugments:t.augments.slice()});s.board=t.board.map(id=>d.newUnit(id,t.rank));s.bench.fill(null);d.redraw();
 const syn=d.currentSynergies(),tiers=Object.fromEntries(Object.entries(syn.family_counts).filter(([,n])=>n>=2));
 d.startWave();const kinds={horde:0,boss:0,raider:0},killed={horde:0,boss:0,raider:0},spawnedKinds={horde:0,boss:0,raider:0};const cat=e=>e.kind==='boss'?'boss':(e.kind==='raider'||e.elite29)?'raider':'horde';
 for(const x of s.spawn)spawnedKinds[x.kind==='boss'?'boss':x.kind==='raider'?'raider':'horde']++;
 let steps=0,cpu=0,towerDamage=0,reachSum=0,reachN=0,reachMax=0;const seen=new Set(),bossBorn=new Map(),bossTtk=[];const dt=.05;
 for(;steps<1800&&s.waveActive&&!s.finished;steps++){const hp=s.enemies.filter(e=>e.hp>0).map(e=>[e,e.hp]),tw=s.board.map(u=>u?(u.hp??0)+(u.shield||0):0);const t0=performance.now();d.updateBattle(dt);cpu+=performance.now()-t0;
  for(const [e,h] of hp){const lost=Math.max(0,h-Math.max(0,e.hp));kinds[cat(e)]+=lost;if(e.kind==='boss'&&!bossBorn.has(e.id))bossBorn.set(e.id,s.clock-dt);const pf=d.pathFraction(e);if(pf>reachMax)reachMax=pf;if(e.hp<=0&&!e.reached&&!seen.has(e.id)){seen.add(e.id);killed[cat(e)]++;reachSum+=pf;reachN++;if(e.kind==='boss')bossTtk.push(s.clock-bossBorn.get(e.id));}}
  s.board.forEach((u,i)=>{const now=u?(u.hp??0)+(u.shield||0):0;if(tw[i]>now)towerDamage+=tw[i]-now;});}
 const st=F.stats,m=d.runMetricsResult?.()||{},seconds=steps*dt;
 return {outcome:s.finished?'defaite':s.waveActive?'en cours':'franchie',seconds:+seconds.toFixed(2),nexusLost:+(100-s.life).toFixed(1),towersLost:8-s.board.filter(Boolean).length,towerDamage:Math.round(towerDamage),
  dmgHorde:Math.round(kinds.horde),dmgBoss:Math.round(kinds.boss),dmgRaider:Math.round(kinds.raider),killHorde:killed.horde,killBoss:killed.boss,killRaider:killed.raider,spawnHorde:spawnedKinds.horde,spawnBoss:spawnedKinds.boss,spawnRaider:spawnedKinds.raider,
  shield:Math.round((m.shieldGranted||0)),heal:Math.round(m.towersHealed||0),mana:Math.round(st.mana.gained),skills:st.skills,slowed:+st.control.slowedSeconds.toFixed(1),frozen:+st.control.frozenSeconds.toFixed(1),
  summonDmg:Math.round(st.crepuscule.summonDamage),sentinelDmg:Math.round(st.crepuscule.sentinelDamage||0),sentinelShots:st.crepuscule.sentinelShots||0,sentinelHits:st.crepuscule.sentinelHits||0,sentinelAppear:st.crepuscule.sentinelAppearances||0,sentinelActive:+(st.crepuscule.sentinelActiveSeconds||0).toFixed(1),maxSentinels:st.crepuscule.maxSentinels||0,arcaneProcs:st.classes?.arcaneProcs||0,souls:st.crepuscule.souls,summons:st.crepuscule.summonsCreated,exaltee:st.crepuscule.maxStage==='exaltee'?1:0,
  clones:st.echo.clones,rolls:st.echo.rolls,cloneDmg:Math.round(st.echo.cloneDamage),attackEchoDmg:Math.round(st.damage.attackEcho||0),cloneShield:Math.round(st.echo.cloneShield+st.echo.cloneHeal),
  discharges:st.foudre.discharges,dischargeDmg:Math.round(st.damage.discharge),burnDmg:Math.round(st.damage.burn+st.damage.pulse),pulses:st.braise.pulses,shardDmg:Math.round(st.damage.shard+st.damage.fracture),fractures:st.givre.fractures,
  mareeShield:Math.round(st.maree.shieldGranted),resisted:Math.round(st.maree.resisted),mareeMana:st.maree.manaGained,push:Math.round(st.souffle.pushDistance),tornados:st.souffle.tornados,
  cpu:+(cpu/Math.max(seconds,.05)).toFixed(3),reach:+(reachN?reachSum/reachN*100:0).toFixed(2),reachMax:+(reachMax*100).toFixed(1),bossTtk:bossTtk.length?+(bossTtk.reduce((a,b)=>a+b,0)/bossTtk.length).toFixed(2):'',tiers:Object.entries(tiers).map(([k,n])=>k+':'+n).join(' ')};
},t);}
const runs=[];let done=0;const started=Date.now();
async function worker(){const browser=await launch();const page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>console.error('page',e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html');await page.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalFamily30Debug);
 try{for(;;){const t=tasks.shift();if(!t)break;const r=await simulate(page,t);runs.push({...t,board:undefined,config:undefined,...r});if(++done%250===0)console.log(done+' simulations · '+Math.round((Date.now()-started)/1000)+' s');}}finally{await browser.close();}}
const total=tasks.length;console.log(total+' simulations, '+SEEDS.length+' graines, '+WORKERS+' navigateurs');
try{await Promise.all(Array.from({length:WORKERS},worker));}finally{await new Promise(r=>server.close(r));}
if(ISOLATED||process.env.F30_LEGACY_REF==='1'||process.env.F30_OFF==='1'){const cols=Object.keys(runs[0]).filter(k=>k!=='board'&&k!=='augments');await writeFile(new URL('../audit/family30-'+(process.env.F30_OFF==='1'?'isolated-off':ISOLATED?'isolated':'legacy-ref')+(TAG?'-'+TAG:'')+'.csv',import.meta.url),cols.join(';')+'\n'+runs.map(r=>cols.map(k=>String(r[k]??'')).join(';')).join('\n')+'\n');console.log('audit/family30-isolated.csv écrit');process.exit(0);}
// ---------------------------------------------------------------- Synthèse
const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:0,sd=a=>{const m=mean(a);return a.length>1?Math.sqrt(a.reduce((n,x)=>n+(x-m)**2,0)/(a.length-1)):0;},r2=x=>Math.round(x*100)/100;
function summarize(list){const ok=list.filter(x=>x.outcome==='franchie');const bossRuns=list.filter(x=>x.spawnBoss>0),raid=list.filter(x=>x.spawnRaider>0);return {runs:list.length,clearRate:r2(ok.length/list.length*100),meanSeconds:r2(mean(list.map(x=>x.seconds))),clearSeconds:r2(mean(ok.map(x=>x.seconds))),nexusLost:r2(mean(list.map(x=>x.nexusLost))),towersLost:r2(mean(list.map(x=>x.towersLost))),towerDamage:Math.round(mean(list.map(x=>x.towerDamage))),
 hordeDps:r2(mean(list.map(x=>x.dmgHorde/x.seconds))),bossDps:r2(mean(bossRuns.map(x=>x.dmgBoss/x.seconds))),bossKillRate:r2(bossRuns.length?bossRuns.filter(x=>x.killBoss>=x.spawnBoss).length/bossRuns.length*100:0),raiderKillRate:r2(mean(raid.map(x=>x.killRaider/x.spawnRaider))*100),
 shield:Math.round(mean(list.map(x=>x.shield))),heal:Math.round(mean(list.map(x=>x.heal))),mana:Math.round(mean(list.map(x=>x.mana))),skills:r2(mean(list.map(x=>x.skills))),controlSeconds:r2(mean(list.map(x=>x.slowed+x.frozen))),
 summonShare:r2(mean(list.map(x=>x.summonDmg/Math.max(1,x.dmgHorde+x.dmgBoss+x.dmgRaider)))*100),souls:r2(mean(list.map(x=>x.souls))),exalteeRate:r2(mean(list.map(x=>x.exaltee))*100),clones:r2(mean(list.map(x=>x.clones))),cloneRate:r2(list.reduce((n,x)=>n+x.clones,0)/Math.max(1,list.reduce((n,x)=>n+x.rolls,0))*100),cloneShare:r2(mean(list.map(x=>x.cloneDmg/Math.max(1,x.dmgHorde+x.dmgBoss+x.dmgRaider)))*100),
 discharges:r2(mean(list.map(x=>x.discharges))),burnShare:r2(mean(list.map(x=>x.burnDmg/Math.max(1,x.dmgHorde+x.dmgBoss+x.dmgRaider)))*100),shardShare:r2(mean(list.map(x=>x.shardDmg/Math.max(1,x.dmgHorde+x.dmgBoss+x.dmgRaider)))*100),fractures:r2(mean(list.map(x=>x.fractures))),mareeShield:Math.round(mean(list.map(x=>x.mareeShield))),resisted:Math.round(mean(list.map(x=>x.resisted))),push:Math.round(mean(list.map(x=>x.push))),tornados:r2(mean(list.map(x=>x.tornados))),cpu:r2(mean(list.map(x=>x.cpu))),tiers:[...new Set(list.map(x=>x.tiers))].slice(0,2)};}
// Différence appariée (même graine, même vague) : temps de vague (une vague non finie compte 90 s) et vague franchie.
function paired(comp,group){const by=new Map();for(const x of runs.filter(x=>x.comp===comp&&x.group===group)){const k=x.wave+'|'+x.seed;(by.get(k)||by.set(k,{}).get(k))[x.flags]=x;}const d=[],c=[],n=[];for(const v of by.values()){if(!v['all:v030']||!v['all:legacy'])continue;d.push(v['all:v030'].seconds-v['all:legacy'].seconds);c.push((v['all:v030'].outcome==='franchie')-(v['all:legacy'].outcome==='franchie'));n.push(v['all:v030'].nexusLost-v['all:legacy'].nexusLost);}const ci=a=>r2(1.96*sd(a)/Math.sqrt(Math.max(1,a.length)));return {pairs:d.length,deltaSeconds:r2(mean(d)),deltaSecondsCI95:ci(d),deltaClear:r2(mean(c)*100),deltaClearCI95:r2(ci(c)*100),deltaNexus:r2(mean(n)),deltaNexusCI95:ci(n)};}
const summary={};for(const group of ['base','augments'])for(const comp of Object.keys(COMPS)){const v=runs.filter(x=>x.group===group&&x.comp===comp&&x.flags==='all:v030'),l=runs.filter(x=>x.group===group&&x.comp===comp&&x.flags==='all:legacy');if(!v.length)continue;(summary[group]||(summary[group]={}))[comp]={v030:summarize(v),legacy:summarize(l),paired:paired(comp,group),perWave:Object.fromEntries(SCENARIOS.filter(([w])=>v.some(x=>x.wave===w)).map(([w])=>[w,{v030:r2(mean(v.filter(x=>x.wave===w).map(x=>x.seconds))),legacy:r2(mean(l.filter(x=>x.wave===w).map(x=>x.seconds))),v030Clear:r2(v.filter(x=>x.wave===w&&x.outcome==='franchie').length/Math.max(1,v.filter(x=>x.wave===w).length)*100),legacyClear:r2(l.filter(x=>x.wave===w&&x.outcome==='franchie').length/Math.max(1,l.filter(x=>x.wave===w).length)*100)}]))};}
const bases={};for(const comp of ['crepuscule','pilotes']){const legacy=runs.filter(x=>x.group==='base'&&x.comp===comp&&x.flags==='all:legacy');if(!legacy.length)continue;bases[comp]={legacy:summarize(legacy)};for(const b of CREPUSCULE_BASES){const list=b===.75?runs.filter(x=>x.group==='base'&&x.comp===comp&&x.flags==='all:v030'):runs.filter(x=>x.group==='crepuscule-base'&&x.comp===comp&&x.crepusculeBase===b);bases[comp][String(b)]=summarize(list);}}
await writeFile(new URL('../audit/family30-measures.json',import.meta.url),JSON.stringify({fixture:'Chaos, 8 tourelles au rang indiqué, emplacements dérivés de la graine, '+SEEDS.length+' graines communes ('+SEEDS[0]+' + 7919·k), vagues '+SCENARIOS.map(([w,r])=>w+' ('+r+'★)').join(', ')+', pas de 0,05 s, 90 s simulées au plus, effets visuels coupés (sans effet sur les calculs). Groupe augments : '+AUGMENTS.join(', ')+' aux vagues '+AUGMENTED_SCENARIOS.map(x=>x[0]).join(' et ')+'. Diagnostic de réglage, pas un taux de réussite joueur.',seeds:SEEDS,scenarios:SCENARIOS,compositions:COMPS,augments:AUGMENTS,durationSeconds:Math.round((Date.now()-started)/1000),summary,crepusculeBases:bases},null,1)+'\n');
const cols=Object.keys(runs[0]).filter(k=>k!=='board'&&k!=='augments');await writeFile(new URL('../audit/family30-runs.csv',import.meta.url),cols.join(';')+'\n'+runs.map(r=>cols.map(k=>String(r[k]??'')).join(';')).join('\n')+'\n');
for(const [group,g] of Object.entries(summary))for(const [comp,x] of Object.entries(g))console.log([group.padEnd(8),comp.padEnd(18),'0.30 '+String(x.v030.clearRate).padStart(5)+' % '+String(x.v030.meanSeconds).padStart(6)+' s','hist. '+String(x.legacy.clearRate).padStart(5)+' % '+String(x.legacy.meanSeconds).padStart(6)+' s','Δt '+x.paired.deltaSeconds+' ±'+x.paired.deltaSecondsCI95].join(' · '));
for(const [comp,b] of Object.entries(bases))console.log('Crépuscule base',comp,Object.entries(b).map(([k,v])=>k+': '+v.clearRate+' % '+v.meanSeconds+' s').join(' | '));
