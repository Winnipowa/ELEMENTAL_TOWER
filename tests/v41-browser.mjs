// V41 — Duel contre l'IA + réglage Graphismes, dans la version d'essai mobile (390×844, tactile, Capacitor simulé).
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {extname} from 'node:path';import {chromium} from 'playwright';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const cwd=new URL('../',import.meta.url),shots=process.env.SHOTS||'audit/v41/';
if(!process.env.SKIP_BUILD)execFileSync(process.execPath,['scripts/build-mobile.mjs'],{cwd,env:{...process.env,ET_PLAYTEST:'1'},stdio:'ignore'});
const www=new URL('../mobile/www/',import.meta.url),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'},missing=[],api=[];
const server=createServer(async(q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.startsWith('/api/'))api.push(p);try{const b=await readFile(new URL('.'+(p==='/'?'/index.html':p),www));r.writeHead(200,{'Content-Type':types[extname(p)]||'text/html'});r.end(b);}catch{if(!p.startsWith('/api/')&&p!=='/favicon.ico')missing.push(p);r.writeHead(404);r.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE}:{}),errors=[];
const fits=f=>f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
try{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});p.on('pageerror',e=>errors.push('page: '+e.message));
 await p.addInitScript(()=>{window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',nativePromise:()=>Promise.reject(Error('non disponible')),addListener(){return {remove(){}};}};});
 await p.goto(base+'/');await p.waitForURL(/meta\/index\.html/);await p.goto(base+'/meta/index.html?versus=1'); /* V42 : duel masqué par défaut */await p.waitForFunction(()=>window.ETCommerce40&&!document.documentElement.classList.contains('load39-busy'),null,{timeout:30000});
 // Réglages › Graphismes : trois choix, Automatique par défaut.
 await p.evaluate(()=>location.hash='/settings');await p.waitForSelector('.gfx41');assert.equal(await p.locator('.gfx41 input[type=radio]').count(),3);
 await p.locator('.gfx41 input[value="fluide"]').check({force:true});assert.equal(await p.evaluate(()=>localStorage.getItem('elemental-tower.quality41.v1')),'fluide');
 await p.locator('.gfx41 input[value="auto"]').check({force:true});
 // Jouer › Duel contre l'IA.
 await p.evaluate(()=>location.hash='/play');await p.waitForSelector('.versus41');assert.match(await p.textContent('.versus41'),/Un seul sanctuaire peut y échapper, le vôtre peut-être ?/);assert.ok(await fits(p),'jouer sans défilement horizontal');
 await p.locator('.versus41').scrollIntoViewIfNeeded();await p.screenshot({path:shots+'1-jouer-duel.png'});
 await p.locator('.versus41 label',{hasText:'Facile'}).click();assert.ok(await p.locator('.versus41 input[value="facile"]').isChecked());await p.locator('[data-versus41]').click();
 let f;for(let i=0;i<120&&!(f=p.frames().find(f=>/elemental-tower\.html/.test(f.url())));i++)await p.waitForTimeout(250);assert.ok(f,'combat chargé');
 f.on('pageerror',e=>errors.push('frame: '+e.message));await f.waitForFunction(()=>window.ElementalVersus41Debug?.state,null,{timeout:30000});
 assert.equal(await f.evaluate(()=>ElementalVersus41Debug.state.difficulty),'facile');
 assert.equal(await f.evaluate(()=>document.documentElement.dataset.quality41),'fluide','Capacitor natif → Fluide en automatique');
 await p.waitForTimeout(600);if(await f.locator('#vs41-intro').isVisible())await p.screenshot({path:shots+'2-intro.png'});
 await f.evaluate(()=>{document.querySelector('#vs41-intro [data-vs41-close]')?.click();const d=ElementalTowerDebug;if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);d.state.board[2]=d.newUnit('luma',3);d.state.board[5]=d.newUnit('luma',2);d.state.gold=400;d.redraw();});
 await f.waitForSelector('#vs41-bar');assert.ok(await fits(f),'combat sans défilement horizontal');
 // Envoi : 2 éclaireurs Marée via la feuille, la file se rembourse.
 await f.click('[data-vs41-open="send"]');await f.waitForSelector('#vs41-send:not([hidden])');await p.waitForTimeout(300);await p.screenshot({path:shots+'3-envoyer.png'});
 const g0=await f.evaluate(()=>ElementalTowerDebug.state.gold);
 await f.locator('#vs41-send [data-vs41-type="maree"]').click();await f.locator('#vs41-send [data-vs41-size="fragile"]').click();await f.locator('#vs41-send [data-vs41-size="fragile"]').click();
 let st=await f.evaluate(()=>ElementalVersus41Debug.state);assert.equal(st.queue.length,2);assert.equal(await f.evaluate(()=>ElementalTowerDebug.state.gold),g0-40);
 await f.locator('#vs41-send [data-vs41-remove]').first().click();assert.equal((await f.evaluate(()=>ElementalVersus41Debug.state)).queue.length,1);assert.equal(await f.evaluate(()=>ElementalTowerDebug.state.gold),g0-20);
 await f.locator('#vs41-send [data-vs41-size="fragile"]').click();await f.locator('#vs41-send [data-vs41-close]').first().click();
 // Vague : les monstres envoyés partent chez l'IA et dévoilent son terrain.
 await f.evaluate(()=>ElementalTowerDebug.startWave());await p.waitForTimeout(4000);
 st=await f.evaluate(()=>ElementalVersus41Debug.state);assert.equal(st.queue.length,0,'file envoyée');assert.ok(st.sent.length>=2,'envois partis');await f.waitForFunction(()=>ElementalVersus41Debug.state.fog.seen.some(Boolean),null,{timeout:20000});
 await f.click('[data-vs41-open="scout"]');await f.waitForSelector('#vs41-scout:not([hidden])');await p.waitForTimeout(500);
 // Vision : dégagée sur chaque démon envoyé ET entre deux démons voisins (zones qui se chevauchent), brouillard loin d'eux.
 const vis=await f.evaluate(()=>{const D=ElementalVersus41Debug,v=ElementalVersus41.laneView(D.state.ai).filter(e=>e.sent);const on=v.map(e=>D.fogAlphaAt(e.x,e.y));const mid=v.length>1?D.fogAlphaAt((v[0].x+v[1].x)/2,(v[0].y+v[1].y)/2):0;return {n:v.length,on,mid,far:D.fogAlphaAt(180,470)};});
 assert.ok(vis.n>=1&&vis.on.every(a=>a===0)&&vis.mid===0&&vis.far>150,JSON.stringify(vis));await f.waitForFunction(()=>Object.values(ElementalVersus41Debug.sprites()).includes('ok'),null,{timeout:8000});const spr=await f.evaluate(()=>ElementalVersus41Debug.sprites());assert.ok(!Object.values(spr).includes('err')&&Object.keys(spr).some(k=>/\|[123]\|/.test(k)),JSON.stringify(spr));await p.screenshot({path:shots+'4-terrain-ia.png'});await f.click('[data-vs41-open="scout"]');
 // V41.1 : démons reçus de l'IA — rouges, boss complet sans remplacer le boss de vague, Démon résistant qui protège.
 assert.ok(await f.evaluate(()=>ElementalVersus41Debug.incoming([{size:'resistant',type:'givre'},{size:'boss',type:'sylve'}])));await p.waitForTimeout(2600);
 const got=await f.evaluate(()=>{const d=ElementalTowerDebug,e=d.state.enemies.filter(x=>x.vs41);d.renderEnemies();return {sizes:e.map(x=>x.vs41.size+':'+x.kind),boss30:d.state.boss30?.id??null,guard:document.getElementById('battleZone').classList.contains('vs41-guard-on'),red:document.querySelectorAll('.enemy.vs41-sent.vs41-tint-3').length};});
 assert.ok(got.sizes.includes('boss:boss')&&got.sizes.includes('resistant:tank'),JSON.stringify(got));assert.equal(got.boss30,null);assert.equal(got.guard,true);assert.equal(got.red,1);
 await p.waitForTimeout(400);await p.screenshot({path:shots+'5-combat.png'});
 // Fin : l'IA tombe à 0 → victoire enregistrée, pas de classement.
 await f.evaluate(()=>ElementalVersus41Debug.end('victory'));await p.waitForTimeout(1500);
 const res=await f.evaluate(()=>JSON.parse(localStorage.getItem('elemental-tower.versus41.result')||'null'));assert.equal(res?.outcome,'victory');
 assert.ok(!api.some(a=>/score|rank/i.test(a)),'aucun envoi au classement : '+api.join(','));
 assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);console.log('PASS duel contre l’IA (V41)');
}finally{await b.close();server.close();}
