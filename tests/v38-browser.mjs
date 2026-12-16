// V38 — recette navigateur sur le moteur réel (mode Infini, simulation à pas fixe).
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; Edge par défaut, ou PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium.
import {createAppServer} from '../scripts/serve.mjs';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const base='http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html',out=[],errors=[];
async function open(query=''){const page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(e.message));await page.goto(base+query);await page.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalV38);return page;}
async function run(name,{board,augs=[],wave=14,steps=22*20,seed=3800}){const page=await open();
 const r=await page.evaluate(({board,augs,wave,steps,seed})=>{const d=ElementalTowerDebug;d.newGame('endless',{seed,sessionId:'v38-'+seed});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;
  Object.assign(s,{gold:0,prep:0,wave:wave-1,completedWaves:wave-1,life:100,chaosAugments:augs.slice()});s.slots351=s.board.map((_,i)=>i);
  s.board=s.board.map((_,i)=>board[i]?d.newUnit(board[i][0],board[i][1]):null);s.bench.fill(null);d.redraw();d.startWave();const sylve=ElementalV38.families().sylve||0;let maxStacks=0,maxSpread=0;
  for(let i=0;i<steps&&s.waveActive&&!s.finished;i++){d.updateBattle(.05);for(const e of s.enemies)if(e.poison){maxStacks=Math.max(maxStacks,e.poison.stacks||0);maxSpread=Math.max(maxSpread,e.poison.spreadTargets||0);}}
  return {stats:ElementalV38.stats(),sylve,maxStacks,maxSpread,finished:s.finished};},{board,augs,wave,steps,seed});
 await page.close();out.push({name,...r});console.log('·',name,JSON.stringify(r));return r;}

// ET-050 Floraison
const bloom=await run('ET-050 Sylve ×4 (Fougri, Ronce, Mousse, Sylvar)',{board:[['fougri',3],['ronce',3],['mousse',2],['sylvar',2],null,null,null,null]});
assert.ok(bloom.sylve>=4);assert.ok(bloom.stats.bloomImpacts>0,'Floraison déclenchée');assert.ok(bloom.maxSpread>=3,'propagation +1');assert.ok(bloom.maxStacks<=18);
const two=await run('ET-050 témoin Sylve ×2 (Fougri, Ronce + Noctis, Volt)',{board:[['fougri',3],['ronce',3],['noctis',2],['volt',2],null,null,null,null]});
assert.equal(two.stats?.bloomImpacts||0,0,'pas de Floraison au palier 2');

// ET-057 combinaisons
const cond=await run('ET-057 Conduction glacée (Volt, Raika, Orage + Noctis, Flocon)',{board:[['volt',3],['raika',3],['orage',3],['noctis',2],['flocon',2],null,null,null]});
assert.ok(cond.stats.combos.conduction>0);assert.equal(cond.stats.maxComboDepth,1,'aucune récursion');
const noIce=await run('ET-057 témoin sans Givre (Volt, Raika, Orage + Aqua)',{board:[['volt',3],['raika',3],['orage',3],['aqua',2],null,null,null,null]});
assert.equal(noIce.stats?.combos?.conduction||0,0);
const seve=await run('ET-057 Sève ardente (Solis, Pyra, Helia + Fougri, Ronce)',{board:[['solis',3],['pyra',3],['helia',3],['fougri',3],['ronce',2],null,null,null]});
assert.ok(seve.stats.combos['seve-ardente']>0);assert.equal(seve.stats.maxComboDepth,1);

// ET-058 décor + ET-038 pause
{const page=await open('?board=foret-v1');const r=await page.evaluate(async()=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:1,sessionId:'v38-ui'});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);d.redraw();
  const env=document.querySelector('#env38'),q=s=>document.querySelectorAll(s),vis=el=>getComputedStyle(el).display!=='none';
  const res={nexus:q('#env38 .n38').length,lights:q('#env38 .l38').length,motes:q('#env38 .m38').length,moteVisible:vis(q('#env38 .m38')[0]),belowBoard:+getComputedStyle(env).zIndex<=1};
  document.documentElement.dataset.f30fx='reduced';res.reducedMotes=vis(q('#env38 .m38')[0]);res.reducedLights=vis(q('#env38 .l38')[0]);
  document.documentElement.dataset.f30fx='off';res.offVisible=vis(env);document.documentElement.dataset.f30fx='full';
  document.getElementById('pauseBtn').click();await new Promise(r=>setTimeout(r,50));res.pausedAnim=getComputedStyle(q('#env38 .n38')[0]).animationPlayState;
  const tiles=[...q('.pause38-tile')].filter(vis).map(b=>b.dataset.k);res.tiles=tiles;res.legacyHidden=!vis(document.querySelector('.simple-pause-actions'));
  const snd=document.querySelector('.pause38-tile[data-k="sound"]'),before=snd.textContent;snd.click();res.soundToggled=snd.textContent!==before;snd.click();
  let restarted=0;window.addEventListener('message',e=>{if(String(e.data?.type||e.data).includes('restart'))restarted++;});
  document.querySelector('.pause38-tile[data-k="restart"]').click();res.confirmShown=vis(document.querySelector('.pause38-confirm'));res.gridHidden=document.querySelector('.pause38-grid').hidden;
  document.querySelector('.pause38-no').click();res.cancelled=document.querySelector('.pause38-confirm').hidden&&!document.querySelector('.pause38-grid').hidden&&!document.getElementById('restart24').disabled;
  document.querySelector('.pause38-tile[data-k="restart"]').click();document.querySelector('.pause38-yes').click();res.restartFired=document.getElementById('restart24').disabled;
  document.querySelector('.pause38-tile[data-k="help"]').click();res.helpShown=vis(document.querySelector('.pause38-help'))&&document.querySelector('.pause38-help').textContent.length>20;
  return res;});
 await page.close();out.push({name:'ET-058 décor + ET-038 pause',...r});console.log('· décor + pause',JSON.stringify(r));
 assert.equal(r.nexus,1);assert.equal(r.lights,4);assert.ok(r.motes>0&&r.moteVisible);assert.ok(r.belowBoard);assert.equal(r.reducedMotes,false);assert.equal(r.reducedLights,true);assert.equal(r.offVisible,false);assert.equal(r.pausedAnim,'paused');
 assert.deepEqual(r.tiles,['sound','help','collection','restart','home']);assert.ok(r.legacyHidden&&r.soundToggled&&r.confirmShown&&r.gridHidden&&r.cancelled&&r.restartFired&&r.helpShown);}

await writeFile(new URL('../audit/v38-browser.json',import.meta.url),JSON.stringify({checks:out,errors},null,1)+'\n');
await browser.close();server.close();if(errors.length){console.error(errors);process.exit(1);}console.log('PASS recette V38');
