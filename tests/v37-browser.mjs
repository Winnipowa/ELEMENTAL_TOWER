// V37 — recette navigateur du lot Éléments sur le moteur réel (mode Infini, simulation à pas fixe).
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; Edge par défaut, ou PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium.
import {createAppServer} from '../scripts/serve.mjs';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const base='http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html',out=[],errors=[];
async function run(name,{board,augs=[],wave=12,steps=20*25,seed=3700},probe){const page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(name+' : '+e.message));
 await page.goto(base);await page.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalV37);
 const r=await page.evaluate(({board,augs,wave,steps,seed,probe})=>{const d=ElementalTowerDebug;d.newGame('endless',{seed,sessionId:'v37-'+seed});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;
  Object.assign(s,{gold:0,prep:0,wave:wave-1,completedWaves:wave-1,life:100,chaosAugments:augs.slice()});if('slots351' in s||window.ElementalV35)s.slots351=s.board.map((_,i)=>i);
  s.board=s.board.map((_,i)=>board[i]?d.newUnit(board[i][0],board[i][1]):null);s.bench.fill(null);d.redraw();d.startWave();
  const seen={maxAuraSlow:0,maxStacks:0,badge:0,auras:0,auraNodes:0};for(let i=0;i<steps&&s.waveActive&&!s.finished;i++){d.updateBattle(.05);
   for(const e of s.enemies){if(e.hp>0&&(e.slowTime||0)>0)seen.maxAuraSlow=Math.max(seen.maxAuraSlow,e.slowMag||0);if(e.poison)seen.maxStacks=Math.max(seen.maxStacks,e.poison.stacks||0);}
   if(i%20===0){d.redraw();seen.badge=Math.max(seen.badge,document.querySelectorAll('.enemy .poison37').length);seen.auras=Math.max(seen.auras,ElementalV37.auras().length);seen.auraNodes=Math.max(seen.auraNodes,document.querySelectorAll('#frost-aura37 .frost-aura37').length);}}
  return {...seen,stats:ElementalV37.stats(),f31:s.f31Stats?.['toxic-storm']||null,finished:s.finished};},{board,augs,wave,steps,seed,probe});
 await page.close();out.push({name,...r});console.log('PASS?',name,JSON.stringify(r));return r;}

const ice=await run('ET-053 aura de Givre (Noctis rang 3 + Flocon rang 1)',{board:[null,null,['noctis',3],['flocon',1],null,null,null,null]});
assert.equal(ice.auras,2);assert.equal(ice.auraNodes,2,'deux cercles affichés');assert.ok(ice.stats.auraSlowed>0,'des ennemis traversent l’aura');assert.ok(ice.maxAuraSlow>0&&ice.maxAuraSlow<1,'ralentissement sans immobilisation');

const poison=await run('ET-054 charges de poison (Fougri rang 3 + Ronce rang 2)',{board:[null,null,['fougri',3],['ronce',2],null,null,null,null]});
assert.ok(poison.maxStacks>=2,'les impacts cumulent des charges');assert.ok(poison.maxStacks<=18,'plafond V40');assert.ok(poison.badge>0,'badge ×N affiché');

const toxic=await run('ET-056 Orage toxique (Volt, Raika, Orage + Mousse, Sylvar)',{board:[['volt',3],['raika',3],['orage',3],['mousse',2],['sylvar',2],null,null,null],augs:['toxic-storm']});
assert.ok(toxic.stats.toxicCharges>0,'les éclairs posent des charges');assert.ok(toxic.f31&&toxic.f31.triggers>0);
const none=await run('ET-056 témoin : même plateau sans l’augment',{board:[['volt',3],['raika',3],['orage',3],['mousse',2],['sylvar',2],null,null,null]});
assert.equal(none.stats?.toxicCharges||0,0,'aucun poison sans l’augment');

const relay=await run('ET-055 chaînes : Ricochets ×12 + famille Foudre',{board:[['volt',5],['raika',5],['orage',5],['tempest',5],null,null,null,null],augs:Array(12).fill('relay')});
assert.ok(!relay.finished);

await writeFile(new URL('../audit/v37-browser.json',import.meta.url),JSON.stringify({checks:out,errors},null,1)+'\n');
await browser.close();server.close();if(errors.length){console.error(errors);process.exit(1);}console.log('PASS recette V37');
