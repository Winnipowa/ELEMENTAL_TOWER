// V39 — recette navigateur : cascades du Jardin stellaire, taux d'Augments, écran de chargement, design system, comptes.
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; Edge par défaut, ou PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium.
import {createAppServer} from '../scripts/serve.mjs';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const root='http://127.0.0.1:'+server.address().port,engine=root+'/meta/engine/elemental-tower.html',app=root+'/meta/index.html',out=[],errors=[];
const check=async(name,fn)=>{const r=await fn();out.push({name,...r});console.log('PASS',name,JSON.stringify(r));};
const page=async(ctx)=>{const p=await (ctx||browser).newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errors.push(e.message));return p;};

await check('Cascades animées du Jardin stellaire, teintées selon l’apparence',async()=>{const r={};for(const skin of ['jade','dawn']){const p=await page();await p.goto(engine+'?board=starlit-v1');await p.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalV39);
  r[skin]=await p.evaluate(sk=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:1,sessionId:'v39-'+sk});document.documentElement.dataset.mapSkin=sk;const img=document.querySelector('#mapImg')||document.querySelector('.map-bg img');
   return {falls:document.querySelectorAll('.decor30 canvas.d30-fall').length,same:getComputedStyle(document.querySelector('.decor30')).filter===getComputedStyle(img).filter};},skin);await p.close();
  assert.equal(r[skin].falls,3);assert.ok(r[skin].same,'même filtre que l’illustration');}
 const p=await page();await p.goto(engine+'?board=foret-v1');await p.waitForFunction(()=>window.ElementalV39);r.forest=await p.evaluate(()=>({falls:document.querySelectorAll('.decor30 canvas.d30-fall').length,filter:getComputedStyle(document.querySelector('.decor30')).filter}));await p.close();
 assert.equal(r.forest.falls,4);assert.equal(r.forest.filter,'none');return r;});

await check('ET-051 taux affichés dans la fenêtre d’Augments',async()=>{const p=await page();await p.goto(engine);await p.waitForFunction(()=>window.ElementalV39);
 const r=await p.evaluate(()=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:2,sessionId:'v39-odds'});const first=document.querySelector('.aug-odds39')?.textContent;d.state.wave=90;return {first,at90:ElementalV39.odds().tiers.map(o=>o.pct)};});
 await p.close();assert.match(r.first,/Argent 55 %.*Or 35 %.*Prismatique 10 %/);assert.deepEqual(r.at90,[25,45,30]);return r;});

await check('ET-060 écran de chargement au lancement puis avant le combat',async()=>{const p=await page();await p.addInitScript(()=>{window.__l=[];const t=setInterval(()=>{const r=document.querySelector('#load39,.load39-engine');window.__l.push(r?+r.getAttribute('aria-valuenow'):-1);if(window.__l.length>400)clearInterval(t);},40);});
 await p.goto(app);const first=await p.evaluate(()=>!!document.getElementById('load39'));await p.waitForSelector('#load39',{state:'detached'});const boot=await p.evaluate(()=>window.__l.filter(v=>v>=0));
 await p.click('[data-quick-play]');await p.locator('[data-start]').first().click();await p.waitForSelector('.load39-engine');await p.locator('.play-ready').waitFor({timeout:30000});await p.waitForSelector('.load39-engine',{state:'detached'});
 const eng=await p.evaluate(()=>window.__l.filter(v=>v>=0));await p.close();
 const mono=a=>a.every((v,i)=>!i||v>=a[i-1]);assert.ok(first,'affiché dès le HTML');assert.ok(mono(boot)&&boot.at(-1)===100);assert.ok(eng.includes(100),'100 % au signal prêt');return {bootSteps:[...new Set(boot)],engineMax:Math.max(...eng)};});

await check('ET-048 design system : jetons chargés dans l’app et le combat, boutons secondaires alignés',async()=>{const p=await page();await p.goto(app+'#/play');await p.waitForSelector('#load39',{state:'detached'});
 const r=await p.evaluate(()=>{const cs=getComputedStyle(document.documentElement);const btn=[...document.querySelectorAll('#screen button:not(.primary)')].filter(b=>b.offsetHeight&&!/card|tile|tab/.test(b.className));
  return {token:cs.getPropertyValue('--et-r-md').trim(),radii:[...new Set(btn.map(b=>getComputedStyle(b).borderRadius))],sizes:[...new Set(btn.map(b=>getComputedStyle(b).fontSize))],screenFocusRing:(document.getElementById('screen').focus(),getComputedStyle(document.getElementById('screen')).boxShadow)};});
 const e=await page();await e.goto(engine);const tok=await e.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--et-r-xl').trim());await e.close();await p.close();
 assert.equal(r.token,'14px');assert.deepEqual(r.radii,['14px']);assert.deepEqual(r.sizes,['13px']);assert.equal(r.screenFocusRing,'none');assert.equal(tok,'22px');return r;});

await check('ET-059 compte : création, migration, synchronisation, connexion sur un 2e appareil, suppression',async()=>{
 const mk=async()=>{const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(app+'#/profile');await p.waitForSelector('section.account39 [data-acc39]');return p;};
 const A=await mk();await A.click('[data-acc39="register"]');await A.fill('#acc39-email','recette39@exemple.fr');await A.fill('#acc39-pass','sanctuaire7');await A.fill('#acc39-pass2','sanctuaire7');await A.click('[data-acc39-submit="register"] [type=submit]');
 const code=await A.locator('.acc39-recovery code').textContent();await A.click('[data-acc39="recovery-ok"]');
 await A.evaluate(()=>localStorage.setItem('elemental-tower.recette39','{"coins":321}'));await A.waitForTimeout(3500);const revA=await A.evaluate(()=>JSON.parse(localStorage.getItem('elemental-tower.account39.v1')).revision);
 const B=await mk();await B.click('[data-acc39="login"]');await B.fill('#acc39-email','recette39@exemple.fr');await B.fill('#acc39-pass','sanctuaire7');await B.click('[data-acc39-submit="login"] [type=submit]');
 await B.waitForSelector('.acc39-conflict');await Promise.all([B.waitForEvent('load'),B.click('[data-acc39="keep-remote"]')]);await B.waitForFunction(()=>localStorage.getItem('elemental-tower.recette39'));
 const got=await B.evaluate(()=>localStorage.getItem('elemental-tower.recette39'));
 await B.goto(app+'#/profile');await B.waitForSelector('[data-acc39="delete"]');await B.click('[data-acc39="delete"]');await B.fill('#acc39-pass','sanctuaire7');await B.click('[data-acc39-submit="delete"] [type=submit]');await B.waitForSelector('.acc39-notice');
 const after=await B.evaluate(async()=>(await fetch('/api/account')).json());await A.context().close();await B.context().close();
 assert.match(code,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);assert.ok(revA>=2,'synchronisation après sauvegarde');assert.equal(got,'{"coins":321}');assert.equal(after.signedIn,false);return {revA,got};});

await writeFile(new URL('../audit/v39-browser.json',import.meta.url),JSON.stringify({checks:out,errors},null,1)+'\n');
await browser.close();server.close();if(errors.length){console.error(errors);process.exit(1);}console.log('PASS recette V39');
