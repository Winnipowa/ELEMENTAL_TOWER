// V40 — parties complètes jouées par un joueur automatique sur le moteur réel (mode Infini, pas fixe).
// Il achète, fusionne, ouvre les emplacements, choisit ses augments et relance : on mesure une progression, pas une équipe idéale.
// Diagnostic, pas un taux de réussite de joueurs. R40_ROOT (autre copie du jeu à comparer), R40_SEEDS, R40_MAX (vague), R40_OUT.
// R40_HEAL=1 : Nexus remis à 100 avant chaque vague, pour mesurer le rythme des vagues tardives même si le joueur automatique aurait perdu.
import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';import {chromium} from 'playwright';
const root=resolve(process.env.R40_ROOT||'.'),{createAppServer}=await import(pathToFileURL(resolve(root,'scripts/serve.mjs')).href);
const server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const launch=()=>chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE}:{channel:'msedge'});
const seeds=(process.env.R40_SEEDS||'11,12,13,14').split(',').map(Number),MAX=Number(process.env.R40_MAX||130),runs=[];
function bot(){ // exécuté dans la page
 const d=ElementalTowerDebug,S=()=>d.state,P=(t,r)=>d.GALAXY.offerPrice(d.CATALOG.guardian[t].cost,r);
 const tank=new Set(['aegis','bastion','corail','givre','ronce']),worth=u=>u?Math.pow(1.85,u.rank)*(1+.12*(d.CATALOG.guardian[u.type].rarity-1))*(tank.has(u.type)?1.1:1):0;
 const step=()=>{const s=S();
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const a=s.bench[i],b=s.bench[j];if(i!==j&&a&&b&&a.type===b.type&&a.rank===b.rank&&a.rank<5){d.attemptMove('bench',i,'bench',j);return true;}}
  for(let i=0;i<8;i++)for(let j=0;j<s.board.length;j++){const a=s.bench[i],b=s.board[j];if(a&&b&&a.type===b.type&&a.rank===b.rank&&a.rank<5){d.attemptMove('bench',i,'board',j);return true;}}
  const open=ElementalV35.slots(),empty=open.filter(i=>!s.board[i]),units=s.bench.map((u,i)=>({u,i})).filter(x=>x.u).sort((a,b)=>worth(b.u)-worth(a.u)),types=new Set(s.board.filter(Boolean).map(u=>u.type));
  const cand=units.find(x=>!types.has(x.u.type))||units[0];if(empty.length&&cand){const n=s.bench[cand.i];d.attemptMove('bench',cand.i,'board',empty[0]);return s.bench[cand.i]!==n;}
  if(!empty.length&&s.board.filter(Boolean).length===open.length&&open.length<s.board.length){const costs=s.board.map((_,i)=>[i,ElementalV35.cost(i)]).filter(x=>x[1]!==null).sort((a,b)=>a[1]-b[1]);if(costs.length&&s.gold>=costs[0][1]&&units.length)return ElementalV35.buySlot(costs[0][0]);}
  const weak=s.board.map((u,i)=>({u,i})).filter(x=>x.u).sort((a,b)=>worth(a.u)-worth(b.u))[0];if(weak&&units[0]&&worth(units[0].u)>worth(weak.u)*1.2&&!types.has(units[0].u.type)){const n=s.bench[units[0].i];d.attemptMove('bench',units[0].i,'board',weak.i);if(s.bench[units[0].i]!==n)return true;}
  const owned=[...s.board,...s.bench].filter(Boolean),free=s.bench.filter(u=>!u).length;
  for(let i=0;i<5;i++){const t=s.offers[i];if(!t)continue;const r=s.offerRanks?.[i]||1,p=P(t,r);if(p>s.gold)continue;const same=owned.find(u=>u.type===t&&u.rank<5),goal=same&&same.rank>=r;if((goal&&(free>0||s.bench.some(u=>u&&u.type===t&&u.rank===r)))||(free>2&&(owned.length<open.length+3||r>=3))){const g=s.gold;d.buyOffer(i);if(s.gold!==g)return true;}}
  if(free<=1){const worst=units.filter(x=>!s.board.some(b=>b&&b.type===x.u.type)).at(-1)||units.at(-1);if(worst){d.sellAt('bench',worst.i,true);return true;}}
  const g=s.gold;if(s.gold>260&&d.upgradeShop())return true;if((s.freeRerolls||0)>0||s.gold>90){const before=s.offers.join();d.reroll();return s.gold!==g||s.offers.join()!==before;}return false;};
 const boss=n=>n%10===0?'majeur':n%5===0?'mini':'';
 window.bot40=(max,heal)=>{const s=S(),n=s.completedWaves;if(heal)s.life=100;let k=0;while(s.augmentPending&&k++<9)d.chooseAugment(s.augmentPending.ids[(n/4+k)%s.augmentPending.ids.length|0]);for(k=0;k<90&&step();k++);
  if(document.querySelectorAll('[data-buy]').length&&!s.board.some(Boolean))return{stop:'vide'};d.startWave();if(!s.waveActive)return{stop:'bloqué',pending:s.augmentPending,board:s.board.filter(Boolean).length,paused:s.paused,fin:s.finished,prep:s.prep,toast:document.querySelector('#toast')?.textContent,wave:n};const w=s.wave,life=s.life,ranks=s.board.filter(Boolean).reduce((a,u)=>a+u.rank,0),count=s.board.filter(Boolean).length,t0=performance.now();let i=0,peak=0;
  for(;i<max/.06&&s.waveActive&&!s.finished&&s.life>0;i++){d.updateBattle(.06);peak=Math.max(peak,s.enemies.length);}
  return{wave:w,boss:boss(w),s:+(i*.06).toFixed(1),lost:Math.max(0,Math.round(life-s.life)),life:Math.round(s.life),ranks,count,left:s.board.filter(Boolean).length,gold:Math.round(s.gold),peak,ms:+((performance.now()-t0)/Math.max(1,i)).toFixed(2),over:s.finished||s.life<=0,stuck:s.waveActive&&!s.finished&&s.life>0};};}
async function play(){const b=await launch(),p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{for(let seed;(seed=seeds.shift())!==undefined;){await p.goto('http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html');await p.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalFamily30Debug&&window.ElementalV35);await p.evaluate(bot);
   await p.evaluate(seed=>{ElementalFamily30Debug.fx='off';localStorage.clear();ElementalTowerDebug.newGame('endless',{seed,sessionId:'run40-'+seed});},seed);const waves=[];
   while(waves.length<MAX){const r=await p.evaluate(heal=>bot40(300,heal),process.env.R40_HEAL==='1');if(r.stop){waves.push(r);break;}waves.push(r);if(r.over||r.stuck)break;}
   const last=waves.at(-1);runs.push({seed,reached:last.wave,end:last.over?'défaite':last.stuck?'vague sans fin':last.stop||'limite',waves,errors:errors.slice()});console.log('graine',seed,'→ vague',last.wave,runs.at(-1).end,last.stop?JSON.stringify(last):'',errors.length?errors[0]:'');}}finally{await b.close();}}
try{await Promise.all(Array.from({length:Math.min(seeds.length,Number(process.env.R40_WORKERS||4))},play));}finally{await new Promise(r=>server.close(r));}
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],bands=[[1,9],[10,19],[20,39],[40,59],[60,79],[80,89],[90,99],[100,109],[110,130]],rows={};
for(const [a,b] of bands){const w=runs.flatMap(r=>r.waves).filter(x=>x.wave>=a&&x.wave<=b);if(!w.length)continue;const maj=w.filter(x=>x.boss==='majeur'),mini=w.filter(x=>x.boss==='mini'),norm=w.filter(x=>!x.boss),f=q=>q.length?med(q.map(x=>x.s))+' / '+Math.max(...q.map(x=>x.s)):'—';rows[a+'-'+b]={vagues:w.length,'normale méd/max':f(norm),'mini méd/max':f(mini),'majeur méd/max':f(maj),'rangs':med(w.map(x=>x.ranks)),'tours perdues':+(w.reduce((n,x)=>n+x.count-x.left,0)/w.length).toFixed(1),'Nexus perdu':+(w.reduce((n,x)=>n+x.lost,0)/w.length).toFixed(1),ennemisMax:Math.max(...w.map(x=>x.peak)),'ms/pas':med(w.map(x=>x.ms))};}
console.table(rows);console.log('atteint :',runs.map(r=>r.reached).sort((a,b)=>a-b).join(', '));
if(process.env.R40_OUT)await writeFile(process.env.R40_OUT,JSON.stringify(runs)+'\n');
