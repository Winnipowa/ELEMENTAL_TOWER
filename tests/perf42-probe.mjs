// V42 — sonde de fluidité courte : même combat chargé (graine d'ennemis fixe), processeur ralenti, coût réel par image et par étape.
// PERF_JS / PERF_CSS injectent une variante ; OUT enregistre le rapport.
import {writeFile} from 'node:fs/promises';import {serve,launch,open,play,fill} from './v42-harness.mjs';
const RATE=+process.env.CPU_RATE||4,N=+process.env.ENEMIES||30,s=await serve(),b=await launch();
try{const p=await open(b,s.base,{w:412,h:915,dpr:2.6,native:true}),cdp=await p.context().newCDPSession(p),f=await play(p);await fill(f,{n:3,rank:3,wave:24,start:true});
 // Peloton constant : ennemis presque immortels répartis sur le chemin, pour comparer à charge égale.
 await f.evaluate(N=>{const d=ElementalTowerDebug,kinds=['normal','fast','tank','raider'];d.state.spawn=[];d.state.enemies.length=0;for(let i=0;i<N;i++){d.spawnEnemy(kinds[i%4]);const e=d.state.enemies.at(-1),q=d.PATH[4+Math.floor(i/N*(d.PATH.length*.6))];e.hp=e.maxHp=1e9;Object.assign(e,{x:q.x,y:q.y});if('segment' in e)e.segment=4+Math.floor(i/N*d.PATH.length*.6);}d.state.life=1e6;for(const u of d.state.board)if(u){u.hp=1e9;}},N);
 if(process.env.PERF_CSS)await f.evaluate(c=>{const x=document.createElement('style');x.textContent=c;document.head.append(x);},process.env.PERF_CSS);if(process.env.PERF_JS)await f.evaluate(process.env.PERF_JS);
 await p.waitForTimeout(1500);await cdp.send('Emulation.setCPUThrottlingRate',{rate:RATE});await p.waitForTimeout(500);
 const ev=[];cdp.on('Tracing.dataCollected',e=>ev.push(...e.value));const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));
 await f.evaluate(()=>{window.__fr=[];let l=performance.now();const t=n=>{__fr.push(n-l);l=n;requestAnimationFrame(t);};requestAnimationFrame(t);});
 await cdp.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{includedCategories:['devtools.timeline','cc','disabled-by-default-devtools.timeline']}});await p.waitForTimeout(8000);await cdp.send('Tracing.end');await done;
 const fr=(await f.evaluate(()=>__fr)).slice(5),sorted=[...fr].sort((a,b)=>a-b),n=fr.length,sum={};for(const e of ev)if(e.ph==='X'&&['UpdateLayoutTree','Layout','PrePaint','Paint','Layerize','Commit','FireAnimationFrame','RasterTask','FunctionCall','UpdateLayer','TimerFire'].includes(e.name))sum[e.name]=(sum[e.name]||0)+e.dur/1000;
 const info=await f.evaluate(()=>({enemies:ElementalTowerDebug.state.enemies.length,nodes:document.querySelectorAll('*').length,anims:document.getAnimations().filter(a=>a.playState==='running').length,q:document.documentElement.dataset.quality41}));
 const r={fps:+(1000*n/fr.reduce((a,b)=>a+b,0)).toFixed(1),p50:+sorted[n>>1].toFixed(1),p95:+sorted[Math.floor(n*.95)].toFixed(1),...info,perFrameMs:Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,+(v/n).toFixed(2)])),errors:p.errors.slice(0,3)};
 console.log((process.env.LABEL||'')+' '+JSON.stringify(r));if(process.env.OUT)await writeFile(new URL('../'+process.env.OUT,import.meta.url),JSON.stringify(r,null,1));
}finally{await b.close();s.close();}
