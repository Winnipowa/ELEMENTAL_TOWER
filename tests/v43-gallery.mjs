// V43 — galerie : tous les écrans et toutes les fenêtres, à 390×844. Usage : node tests/v43-gallery.mjs <dossier> [app|jeu]
import {mkdirSync} from 'node:fs';import {serve,launch,open,play,fill} from './v42-harness.mjs';
const dir=process.argv[2]||'audit/v43/apres',only=process.argv[3];mkdirSync(dir,{recursive:true});
const s=await serve(),b=await launch(),shot=(p,n,full)=>p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:82,fullPage:!!full,animations:'disabled'}),step=async(n,f)=>{try{await f();}catch(e){console.log('ÉCHEC',n,String(e.message).split('\n')[0]);}};
try{
 if(only!=='jeu'){const p=await open(b,s.base,{dpr:1.5});
  for(const r of ['home','collection','play','shop','ranking','pass','missions','settings','profile','synergies','augments','codex','guardian/tempest'])await step(r,async()=>{await p.evaluate(r=>location.hash='/'+r,r);await p.waitForTimeout(500);await p.evaluate(()=>scrollTo(0,0));await shot(p,'app-'+r.replace('/','-'),true);});
  const modal=(n,route,sel)=>step(n,async()=>{await p.evaluate(r=>location.hash='/'+r,route);await p.waitForTimeout(400);await p.locator(sel).first().evaluate(e=>e.click());await p.waitForTimeout(500);await shot(p,'fen-'+n);await p.reload();await p.waitForFunction(()=>!document.documentElement.classList.contains('load39-busy'));});
  await modal('credits','home','#wallet346');await modal('banniere','shop','[data-banner-preview40]');await modal('pack','shop','[data-pack-preview40]');await modal('carte','shop','[data-map-preview],[data-map32],#maps32 button');await modal('premium','shop','[data-premium40]');await modal('pub','shop','[data-ad-fragments40]');
  console.log('erreurs app',p.errors);}
 if(only!=='app'){const p=await open(b,s.base,{dpr:1.5}),f=await play(p);await p.waitForTimeout(600);await shot(p,'jeu-01-depart');
  await step('augment',async()=>{await fill(f,{n:0});});
  await fill(f,{n:6,rank:3,wave:12,start:true,gold:3000});await p.waitForTimeout(3500);await shot(p,'jeu-02-vague');
  const close=()=>f.evaluate(()=>{const c=ElementalCombat40Debug;try{c.close();}catch{}document.querySelectorAll('.modal-shade:not(.hidden) :is(.modal-close,#clarity-close,#roster-close,#close42)').forEach(b=>b.click());});
  const g=(n,fn)=>step(n,async()=>{await f.evaluate(fn);await p.waitForTimeout(450);await shot(p,'jeu-'+n);await close();await p.waitForTimeout(150);});
  await g('03-boutique',()=>ElementalCombat40Debug.shop());await step('03b',async()=>{await f.evaluate(()=>{ElementalCombat40Debug.shop();document.querySelectorAll('#assist344 *').forEach(e=>{if(e.scrollHeight>e.clientHeight+20)e.scrollTop=1e5;});});await p.waitForTimeout(400);await shot(p,'jeu-03b-boutique-bas');await close();});
  await g('04-sort',()=>ElementalSpells42.open('frost'));await p.waitForTimeout(2500);
  await step('05-pause',async()=>{await f.evaluate(()=>document.querySelector('#pauseBtn').click());await p.waitForTimeout(500);await shot(p,'jeu-05-pause');
   for(const t of await f.locator('#pauseModal button:visible, .pause-card button:visible').all())console.log('pause:',(await t.innerText()).replace(/\n/g,' '),await t.getAttribute('id'));
   for(const [n,rx] of [['06-pause-accueil',/Accueil/],['07-pause-rejouer',/Rejouer/]])await step(n,async()=>{await f.locator('.pause-card button:visible').filter({hasText:rx}).first().click();await p.waitForTimeout(400);await shot(p,'jeu-'+n);await f.locator('.pause-card button:visible').filter({hasText:/Annuler/}).first().click();});
   for(const [n,rx] of [['08-aide',/Aide/],['09-collection',/Collection/]])await step(n,async()=>{await f.locator('.pause-card button:visible').filter({hasText:rx}).first().click();await p.waitForTimeout(500);await shot(p,'jeu-'+n);await f.evaluate(()=>document.querySelectorAll('.modal-shade:not(.hidden) :is(.modal-close,#clarity-close,#roster-close)').forEach(b=>b.click()));await p.waitForTimeout(200);if(!await f.locator('.pause-card:visible').count()){await f.evaluate(()=>document.querySelector('#pauseBtn').click());await p.waitForTimeout(300);}});
   await f.evaluate(()=>document.querySelector('#resumeBtn').click());});
  await g('10-familles',()=>{const b=document.querySelector('#family30-open,#familyOpen,[data-open-families]');if(b)b.click();else [...document.querySelectorAll('#battle button')].find(b=>/Familles/.test(b.textContent)).click();});
  await g('11-augments',()=>[...document.querySelectorAll('#battle button')].find(b=>/^\W*Augments/.test(b.textContent)&&b.offsetParent).click());
  await g('12-niveau',()=>document.querySelector('#rates-info, #sanctuaryOpen, [aria-controls=sanctuaryModal]')?.click());
  await step('13-fiche',async()=>{const c=f.locator('.board-unit,.unit-token,#board [data-slot] img').first();});
  for(const id of ['lava','frost','aegis'])await step('sort-'+id,async()=>{await f.evaluate(id=>{const g=ElementalTowerDebug.state;g.spells40[id].charges=1;g.spells40[id].readyAt=0;g.life=100;if(!g.waveActive)ElementalTowerDebug.startWave();},id);await f.waitForFunction(()=>ElementalTowerDebug.state.enemies.length>2,null,{timeout:9000});await p.waitForTimeout(900);await f.evaluate(id=>ElementalCombat40Debug.cast(id),id);for(const t of [150,500,900]){await p.waitForTimeout(t===150?150:350);await p.screenshot({path:`${dir}/sort-${id}-${t}.jpg`,type:'jpeg',quality:82});}await p.waitForTimeout(id==='aegis'?300:6200);});
  console.log('erreurs jeu',p.errors);}
}finally{await b.close();s.close();}
