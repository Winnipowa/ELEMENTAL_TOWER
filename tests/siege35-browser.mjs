// V35 ET-001/002 — attaques simultanées : 1, 2, 3 et 5 assaillants à portée d'une tour (rendue indestructible) frappent tous à leur cadence.
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium (Edge par défaut).
import {createAppServer} from '../scripts/serve.mjs';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});const page=await browser.newPage();page.on('pageerror',e=>console.log('ERR',e.message));
await page.goto('http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html');await page.waitForFunction(()=>window.ElementalTowerDebug);
const out=[];for(const n of [1,2,3,5]){const r=await page.evaluate((n)=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:77,sessionId:'et001'});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;
 Object.assign(s,{gold:0,prep:0,wave:29,completedWaves:29,life:100});s.board=s.board.map(()=>null);s.board[3]=d.newUnit('mousse',1);s.bench.fill(null);d.startWave();s.spawn=[];s.enemies=[];
 const u=s.board[3];u.hp=u.maxHp=1e9;u.power=0;
 // position du socle 3 = point de PATH le plus proche des ennemis qui l'assiègent : on place les ennemis sur le chemin, puis on cherche le socle visé.
 const P=d.PATH;
 const strikes={};for(let i=0;i<n;i++){d.spawnEnemy('raider');}
 const es=s.enemies.slice();es.forEach(e=>{e.hp=e.maxHp=1e9;});
 // déplacer chaque ennemi jusqu'à ce qu'il acquière la tour : on les téléporte sur une grille autour de positions du chemin
 let slot=null;for(const seg of P.keys()){es.forEach(e=>{e.x=P[seg].x;e.y=P[seg].y;e.segment=Math.min(seg,P.length-2);e.progress=0;});d.updateBattle(.05);if(es.some(e=>e.siegeTargetId===u.id)){slot=seg;break;}}
 let prev=Object.fromEntries(es.map(e=>[e.id,0]));const hits=Object.fromEntries(es.map(e=>[e.id,0]));const hp0=u.hp;
 let dm=0;for(let t=0;t<20*12;t++){const h=u.hp;d.updateBattle(.05);if(s.board[3]!==u)break;if(h!=null&&u.hp!=null)dm+=Math.max(0,h-u.hp);if(u.maxHp)u.hp=u.maxHp;es.forEach(e=>{if((e.strikeCD||0)>prev[e.id]+.5)hits[e.id]++;prev[e.id]=e.strikeCD||0;});}
 return {slotFoundAt:slot,targeting:es.filter(e=>e.siegeTargetId===u.id).length,hits:Object.values(hits),alive:s.board[3]===u};},n);console.log(n,'ennemis',JSON.stringify(r));out.push({n,...r});assert.equal(r.targeting,n);assert.ok(r.hits.every(h=>h>=8),'chaque assaillant frappe à sa cadence : '+r.hits);}
await writeFile(new URL('../audit/siege35-browser.json',import.meta.url),JSON.stringify(out,null,1)+'\n');console.log('PASS attaques simultanées');
await browser.close();server.close();
