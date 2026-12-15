// V0.32 — contrôles navigateur de la méta (lot 3 : boutique des cartes illustrées et fiche de prévisualisation).
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; Edge par défaut, ou PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium.
import {createAppServer} from '../scripts/serve.mjs';import {writeFile,readFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const checks=[],errors=[],base='http://127.0.0.1:'+server.address().port+'/meta/index.html';
const check=async(name,fn)=>{const extra=await fn();checks.push({name,status:'pass',...(extra?{data:extra}:{})});console.log('PASS',name);};
const KEY='elemental-tower.journey.v1',BOARDS=JSON.parse(await readFile(new URL('../meta/data/boards.json',import.meta.url),'utf8'));
async function open(width=390,height=844,coins=null){const ctx=await browser.newContext({viewport:{width,height},hasTouch:true});const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#/shop');await page.waitForSelector('.map32-card');
 if(coins!==null){await page.evaluate(([k,c])=>{const s=JSON.parse(localStorage.getItem(k));s.coins=c;s.revision=(s.revision||0)+1;localStorage.setItem(k,JSON.stringify(s));},[KEY,coins]);await page.reload();await page.waitForSelector('.map32-card');}
 return {ctx,page};}
const state=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);

for(const [w,h] of [[360,800],[390,844],[430,932]])await check('Cartes illustrées '+w+'×'+h+' : 4 territoires, grande illustration chargée, nom, état, prix, 2 colonnes, sans débordement',async()=>{const {ctx,page}=await open(w,h);
 const r=await page.evaluate(()=>{const cards=[...document.querySelectorAll('.map32-card')];return {n:cards.length,ids:cards.map(c=>c.dataset.mapPreview),cols:new Set(cards.map(c=>Math.round(c.getBoundingClientRect().left))).size,
  imgs:cards.map(c=>{const i=c.querySelector('.map32-art'),r=i.getBoundingClientRect(),cr=c.getBoundingClientRect();return {w:r.width/cr.width,h:r.height/cr.height,src:i.getAttribute('src')};}),states:cards.map(c=>c.querySelector('.m32-state').textContent),names:cards.map(c=>c.querySelector('strong').textContent),
  price:cards.map(c=>c.querySelector('small b').textContent),overflow:document.documentElement.scrollWidth>innerWidth,minTouch:Math.min(...cards.map(c=>c.getBoundingClientRect().height))};});
 await page.evaluate(()=>Promise.all([...document.querySelectorAll('.map32-art')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;}))));const loaded=await page.evaluate(()=>[...document.querySelectorAll('.map32-art')].every(i=>i.naturalWidth>0));
 await ctx.close();assert.equal(r.n,4);assert.deepEqual(new Set(r.ids),new Set(['night','dusk','jade','dawn']));assert.equal(r.cols,2,'grille 2 colonnes');assert.ok(r.imgs.every(i=>i.w>.95&&i.h>.95),'illustration plein cadre');assert.ok(loaded,'images chargées');
 assert.ok(r.states.every(Boolean));assert.ok(r.names.every(Boolean));assert.ok(r.price.some(p=>/★ 650/.test(p))&&r.price.some(p=>/★ 800/.test(p)));assert.equal(r.overflow,false);assert.ok(r.minTouch>=120,'grande zone tactile');return {states:r.states};});

await check('Fiche : un appui ouvre la prévisualisation (grande image, ambiance, terrain réel avec tracé), fermeture par ✕, Échap et fond ; focus rendu',async()=>{const {ctx,page}=await open();
 const out={};for(const how of ['x','esc','backdrop']){await page.click('[data-map-preview="dusk"]');await page.waitForSelector('#map32-preview');
  if(how==='x'){out.content=await page.evaluate(()=>{const m=document.getElementById('map32-preview');const hero=m.querySelector('.m32-hero img').getBoundingClientRect();return {title:m.querySelector('h2').textContent,hero:hero.width,mood:m.querySelector('.m32-mood').textContent,svgPts:m.querySelector('.m32-path').getAttribute('points').split(' ').length,slots:m.querySelectorAll('.m32-slots circle').length,role:m.getAttribute('role'),modal:m.getAttribute('aria-modal'),closeSize:m.querySelector('.m32-x').getBoundingClientRect().width};});await page.click('[data-m32-close]');}
  else if(how==='esc')await page.keyboard.press('Escape');else await page.mouse.click(5,5);
  out[how]=await page.evaluate(()=>!document.getElementById('map32-preview')&&document.activeElement?.dataset?.mapPreview==='dusk');}
 await ctx.close();const dusk=BOARDS.find(b=>b.id==='crepuscule-v1');assert.equal(out.content.title,'Vallée du crépuscule');assert.ok(out.content.hero>250);assert.ok(out.content.mood.length>10);assert.equal(out.content.svgPts,dusk.path.length,'tracé = chemin réel du terrain');assert.equal(out.content.slots,dusk.slots.length);
 assert.equal(out.content.role,'dialog');assert.equal(out.content.modal,'true');assert.ok(out.content.closeSize>=44,'fermeture évidente (44 px)');assert.ok(out.x&&out.esc&&out.backdrop,'trois façons de fermer, focus rendu');return out.content;});

await check('Solde insuffisant : achat désactivé, montant manquant affiché, lien vers les quêtes, aucun débit',async()=>{const {ctx,page}=await open(390,844,100);await page.click('[data-map-preview=\"dawn\"]');await page.waitForSelector('#map32-preview');
 const r=await page.evaluate(()=>{const m=document.getElementById('map32-preview');return {btn:m.querySelector('.m32-primary').disabled,txt:m.querySelector('.m32-actions').textContent,link:!!m.querySelector('a[href="#/missions"]')};});const s=await state(page);await ctx.close();
 assert.ok(r.btn);assert.match(r.txt,/Il vous manque ★ 700/);assert.ok(r.link);assert.equal(s.coins,100);return r;});

await check('Achat en deux temps sans double débit, puis Équiper ; états Possédée/Équipée dans la grille et persistance après rechargement',async()=>{const {ctx,page}=await open(390,844,1000);await page.click('[data-map-preview=\"jade\"]');await page.waitForSelector('#map32-preview');
 const before=await state(page);await page.click('[data-m32-action="buy"]');const conf=await page.locator('#map32-preview .m32-actions').textContent();
 await page.evaluate(()=>{const b=document.querySelector('[data-m32-action="confirm"]');b.click();b.click();document.querySelector('[data-m32-action="confirm"]')?.click();});await page.waitForTimeout(150);
 const afterBuy=await state(page),owned=await page.locator('#map32-preview .m32-actions').textContent();
 await page.click('[data-m32-action="equip"]');await page.waitForTimeout(150);const equippedTxt=await page.locator('#map32-preview .m32-primary').textContent();await page.click('[data-m32-close]');
 const grid=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.map32-card')].map(c=>[c.dataset.mapPreview,c.querySelector('.m32-state').textContent])));
 await page.reload();await page.waitForSelector('.map32-card');const grid2=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.map32-card')].map(c=>[c.dataset.mapPreview,c.querySelector('.m32-state').textContent])));const after=await state(page);await ctx.close();
 assert.match(conf,/Confirmer l’achat \? ★ 650/);assert.equal(before.coins-afterBuy.coins,650,'un seul débit malgré trois appuis');assert.ok(afterBuy.cosmetics.includes('map-jade'));assert.match(owned,/Équiper cette carte/);assert.equal(equippedTxt,'Équipée');
 assert.equal(grid.jade,'Équipée');assert.equal(grid.night,'Offerte');assert.equal(grid2.jade,'Équipée','persistance');assert.equal(after.skin,'jade');return {grid2,coins:after.coins};});

await check('Carte offerte : équipable directement, sans achat ni débit',async()=>{const {ctx,page}=await open(390,844,0);await page.click('[data-map-preview=\"dusk\"]');await page.waitForSelector('#map32-preview');const txt=await page.locator('#map32-preview .m32-actions').textContent();await page.click('[data-m32-action="equip"]');const s=await state(page);await ctx.close();
 assert.match(txt,/Équiper cette carte/);assert.equal(s.skin,'dusk');assert.equal(s.coins,0);});

await writeFile(new URL('../audit/meta32-browser.json',import.meta.url),JSON.stringify({checks,errors},null,1)+'\n');
await browser.close();server.close();if(errors.length){console.error(errors);process.exit(1);}
