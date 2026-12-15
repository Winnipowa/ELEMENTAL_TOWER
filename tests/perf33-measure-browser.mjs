// V0.33 — campagne de diagnostic des vagues avancées (performances et dégâts), moteur réel, mode Chaos.
// Pour chaque vague : (1) simulation complète à pas fixe (coût de simulation, ennemis simultanés, dégâts demandés et
// appliqués, DPS par gardien, issue) ; (2) temps réel (images/s, coût du rendu, vitesse effective du jeu, nœuds, mémoire).
// Variables : PERF33_WAVES="40,60,…" ; PERF33_REAL_MS (durée de la passe temps réel, 12000 par défaut) ; PERF33_OUT.
import {createAppServer} from '../scripts/serve.mjs';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const WAVES=(process.env.PERF33_WAVES||'40,60,80,81,90,99,100,101,111,121,150,151,200,201').split(',').map(Number),REAL=+(process.env.PERF33_REAL_MS||12000);
const BOARD=(process.env.PERF33_BOARD||'noctis,elya,sylvar,tempest,lyra,cendre,corail,nocturne').split(','),AUGS=(process.env.PERF33_AUGS||'power,overdrive,mana,prism,relay,reach,frost,shatter').split(',');
const base='http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html'+(process.env.PERF33_QUERY||''),CPU=+(process.env.PERF33_CPU||1);
const setup=`((W,board,augs)=>{const d=ElementalTowerDebug,D=ElementalDiag33;D.enable();d.newGame('endless',{seed:3300+W,sessionId:'perf33-'+W});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;
 Object.assign(s,{gold:0,prep:0,wave:W-1,completedWaves:W-1,life:100,chaosAugments:augs.slice()});s.board=board.map(id=>d.newUnit(id,5));s.bench.fill(null);d.redraw();D.reset();d.startWave();return s;})`;
const results=[];
for(const W of WAVES){const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.waitForFunction(()=>window.ElementalDiag33&&window.ElementalTowerDebug);
 // (1) simulation à pas fixe, sans rendu (la boucle d'affichage est mise en pause pendant la passe).
 const sim=await page.evaluate(`(()=>{const s=${setup}(${W},${JSON.stringify(BOARD)},${JSON.stringify(AUGS)}),d=ElementalTowerDebug,D=ElementalDiag33;const t0=performance.now();let i=0,peak=0;
  let pk=0;for(;i<20*400&&s.waveActive&&!s.finished;i++){d.updateBattle(.05);const n=s.enemies.length;if(n>peak)peak=n;const m=s.enemies.filter(e=>e.summon30&&e.hp>0&&!e.reached).length;if(m>pk)pk=m;}window.__pk=pk;
  const done=D.waves.at(-1)?.wave===${W}?D.waves.at(-1):D.current();return {...done,stepsRun:i,wallMs:Math.round(performance.now()-t0),cleared:!s.waveActive&&!s.finished,defeat:!!s.finished,lifeLeft:Math.round(s.life),boardAlive:s.board.filter(u=>u&&(u.hp??1)>0).length,summoned:s.boss30?.summoned||0,summonCasts:s.boss30?.summons||0,peakSummons:window.__pk||0,enemiesArrayPeak:peak,spawnLeft:s.spawn.length};})()`);
 // (2) temps réel : la boucle normale du jeu tourne ; échantillons d'une seconde.
 // Nouvelle page : la passe de simulation (qui bloque le fil principal) ne pollue pas les mesures en temps réel ;
 // la première seconde (chargement, décodage) est ignorée.
 await page.goto(base);await page.waitForFunction(()=>window.ElementalDiag33&&window.ElementalTowerDebug);if(CPU>1){const c=await page.context().newCDPSession(page);await c.send('Emulation.setCPUThrottlingRate',{rate:CPU});}await page.evaluate(`${setup}(${W},${JSON.stringify(BOARD)},${JSON.stringify(AUGS)})`);await page.waitForTimeout(1500);await page.evaluate(()=>ElementalDiag33.last&&0);const samples=[];const end=Date.now()+REAL;
 while(Date.now()<end){await page.waitForTimeout(1000);const l=await page.evaluate(()=>ElementalDiag33.last);if(l)samples.push(l);}
 const avg=k=>samples.length?+(samples.reduce((a,s)=>a+(s[k]||0),0)/samples.length).toFixed(2):null,max=k=>samples.length?Math.max(...samples.map(s=>s[k]||0)):null;
 const real={fpsAvg:avg('fps'),fpsMin:samples.length?Math.min(...samples.map(s=>s.fps)):null,simMsPerFrame:avg('simMsPerFrame'),renderMsPerFrame:avg('renderMsPerFrame'),hudMsPerFrame:avg('hudMsPerFrame'),worstFrameMs:max('worstFrameMs'),gameSpeed:avg('gameSpeed'),enemiesMax:max('enemies'),enemyNodesMax:max('enemyNodes'),fxNodesMax:max('fxNodes'),domNodesMax:max('domNodes'),heapMbMax:max('heapMb'),timersMax:max('timers')};
 const boss=await page.evaluate(()=>!!ElementalTowerDebug.state.boss30);const row={wave:W,bossWave:boss,sim,real,errors:errors.slice(0,3)};results.push(row);
 console.log('W'+W,JSON.stringify({summoned:sim.summoned,peakSummons:sim.peakSummons,cleared:sim.cleared,defeat:sim.defeat,secs:sim.gameSeconds,maxEnemies:sim.maxEnemies,simMsStep:sim.simMsPerStep,applied:sim.appliedRatio,teamDps:sim.teamDps,nexusLost:sim.nexusLost,lifeLeft:sim.lifeLeft,boardAlive:sim.boardAlive},null,0));
 console.log('   temps réel',JSON.stringify(real));await page.close();}
await writeFile(process.env.PERF33_OUT||new URL('../audit/perf33-measure.json',import.meta.url),JSON.stringify({board:BOARD,augments:AUGS,cpuThrottle:CPU,query:process.env.PERF33_QUERY||'',results},null,1)+'\n');
await browser.close();server.close();
