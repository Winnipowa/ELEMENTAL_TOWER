// V0.32 — contrôles navigateur des correctifs d'interface et de partie (livraison 1).
// PLAYWRIGHT_PATH vers node_modules/playwright/index.mjs ; Edge par défaut, ou PLAYWRIGHT_EXECUTABLE=/chemin/vers/chromium.
import {createAppServer} from '../scripts/serve.mjs';import {writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=(process.env.PLAYWRIGHT_PATH?await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href):await import('playwright')),server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE,headless:true}:{channel:'msedge',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}}),checks=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
const check=async(name,fn)=>{const extra=await fn();checks.push({name,status:'pass',...(extra?{data:extra}:{})});console.log('PASS',name);};
const base='http://127.0.0.1:'+server.address().port+'/meta/engine/elemental-tower.html';
await page.goto(base);await page.waitForFunction(()=>window.ElementalTowerDebug&&window.ElementalUx32Debug);
const setup=`(({seed,wave,board,rank,mode})=>{const d=ElementalTowerDebug;d.newGame(mode||'endless',{seed,sessionId:'ux32-'+seed});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;Object.assign(s,{gold:10000,prep:0,wave:wave-1,completedWaves:wave-1,life:100,chaosAugments:[]});s.board=Array(8).fill(null);board.forEach((id,i)=>{if(id)s.board[i]=d.newUnit(id,rank);});s.bench.fill(null);d.redraw();return s;})`;
const run=body=>page.evaluate(`(()=>{const setup=${setup},d=ElementalTowerDebug,U=ElementalUx32Debug;${body}})()`);
// Série : barre affichée (nouveau calcul) et ancien calcul 1 - restants/total, pas de 0,05 s.
const series=`const shown=[],old=[],labels=new Set();let maxSummons=0,steps=0;const tick=()=>{d.updateHUD();const w=U.wave();if(!w)return;shown.push(w.frac);labels.add(w.label);const left=(s.spawn?s.spawn.length:0)+s.enemies.length;old.push(1-left/(s.waveTotal||1));maxSummons=Math.max(maxSummons,s.enemies.filter(e=>e.summon30&&e.hp>0).length);};
 const drops=a=>a.reduce((n,v,i)=>n+(i&&v<a[i-1]-1e-9?1:0),0),bar=()=>parseFloat(document.getElementById('healthFill').style.width);`;

await check('A1 — Vague de boss invocateur : la barre ne recule jamais malgré les invocations (l’ancien calcul reculait)',async()=>{const r=await run(`const s=setup({seed:20,wave:20,board:['volt','raika','pyra','helia','flocon','cristal','aqua','corail'],rank:3});${series}d.startWave();
 for(;steps<20*240&&s.waveActive&&!s.finished;steps++){d.updateBattle(.05);tick();}return {drops:drops(shown),oldDrops:drops(old),last:shown.at(-1),maxSummons,boss:!!s.boss30||true,labels:[...labels].slice(0,6),steps,ended:!s.waveActive,summoned:s.boss30?.summoned};`);
 assert.ok(r.maxSummons>=2,'le boss a invoqué plusieurs monstres');assert.ok(r.oldDrops>0,'l’ancien calcul reculait (bug reproduit)');assert.equal(r.drops,0,'aucun recul de la barre affichée');assert.ok(r.ended,'vague terminée');assert.ok(r.last>=.9,'barre presque pleine au dernier ennemi : '+JSON.stringify(r));assert.ok(r.labels.some(l=>/^Boss \d+ %/.test(l)),'état « Boss x % » affiché');return r;});

await check('A1 — Morts simultanées, invocations multiples forcées, pause puis reprise : progression monotone',async()=>{const r=await run(`const s=setup({seed:21,wave:20,board:['volt','raika','pyra','helia'],rank:3});${series}d.startWave();
 for(let i=0;i<20*40&&s.waveActive;i++){d.updateBattle(.05);tick();}
 // invocations multiples d'un coup (copies d'un monstre existant, marquées comme invocations)
 const model=s.enemies.find(e=>e.hp>0)||{x:0,y:0,progress:0,segment:0};for(let k=0;k<4;k++)s.enemies.push({...model,id:900000+k,kind:'summon30',summon30:true,hp:50,maxHp:50,speed:0});tick();
 // morts simultanées
 s.enemies.slice(0,5).forEach(e=>{if(!e.boss30)e.hp=0;});d.updateBattle(.05);tick();
 // pause : la barre reste figée ; reprise : elle repart sans recul
 d.setPaused(true);const p0=bar();for(let i=0;i<40;i++){d.updateBattle(.05);d.updateHUD();}const p1=bar();d.setPaused(false);
 for(let i=0;i<20*200&&s.waveActive;i++){d.updateBattle(.05);tick();}
 return {drops:drops(shown),pausedSame:p0===p1,ended:!s.waveActive,maxSummons};`);
 assert.equal(r.drops,0);assert.ok(r.pausedSame,'barre figée pendant la pause');assert.ok(r.maxSummons>=4);return r;});

await check('A1 — Vague normale : la barre progresse normalement et atteint la fin, sans étiquette de boss',async()=>{const r=await run(`const s=setup({seed:22,wave:6,board:['volt','raika','pyra','helia'],rank:3});${series}d.startWave();
 for(;steps<20*200&&s.waveActive;steps++){d.updateBattle(.05);tick();}return {drops:drops(shown),last:shown.at(-1),labels:[...labels],ended:!s.waveActive};`);
 assert.equal(r.drops,0);assert.ok(r.ended);assert.ok(r.last>.9);assert.deepEqual(r.labels.filter(Boolean),[]);return r;});

// ---- A2 : achat groupé + fusion avec réserve pleine.
const full=`const full=({mode,rank=1,targetRank=2,gold=10000,offers=['volt','volt','pyra','aqua','helia'],ranks})=>{const s=setup({seed:30,wave:5,board:[],rank:1,mode});s.waveActive=false;s.prep=0;s.gold=gold;
 const others=['raika','tempest','nyx','ombre','luma','aqua','pyra','helia','flocon','cendre','cristal','solis','brume','corail','mousse','noctis'];
 s.board=Array(8).fill(null).map((_,i)=>i===0?d.newUnit('volt',targetRank):d.newUnit(others[i],1));s.bench=Array(8).fill(null).map((_,i)=>d.newUnit(others[8+i]||others[i],1));
 s.offers=offers.slice();if(s.offerRanks)s.offerRanks=(ranks||offers.map(()=>rank)).slice();d.redraw();return s;};
 const snap=s=>({gold:s.gold,offers:s.offers.slice(),units:[...s.board,...s.bench].filter(Boolean).map(u=>u.id+':'+u.type+':'+u.rank).sort().join(','),count:[...s.board,...s.bench].filter(Boolean).length});`;
const runA2=body=>run(full+body);

await check('A2 — Réserve pleine, plateau plein, Volt 2★ déployé + 2 Volt 1★ en boutique : un appui sur l’une des copies achète les 2, Volt passe 3★, sans fenêtre',async()=>{const r=await runA2(`const s=full({mode:'endless',offers:['pyra','volt','aqua','volt','helia']});const b=snap(s),price=U.pairPlan(1).cost;d.buyOffer(3);const a=snap(s);
 return {price,goldBefore:b.gold,goldAfter:a.gold,rank:s.board[0].rank,countBefore:b.count,countAfter:a.count,offers:[a.offers[1],a.offers[3]],noModal:!document.getElementById('pair32'),fusions:s.fusions};`);
 assert.ok(r.noModal,'aucune fenêtre de confirmation');assert.equal(r.rank,3);assert.equal(r.countAfter,r.countBefore,'aucun gardien créé ni perdu');assert.equal(r.goldBefore-r.goldAfter,r.price);assert.deepEqual(r.offers,[null,null]);return r;});

await check('A2 — Or insuffisant : simple message temporaire « Pas assez d’or », aucune fenêtre, aucun changement',async()=>{const r=await runA2(`const s=full({mode:'endless'});const cost=U.pairPlan(0).cost;s.gold=cost-1;const b=snap(s);d.buyOffer(0);const toast=document.querySelector('.toast')?.textContent||'';const ok=U.pairApply(U.pairPlan(0));return {toast,noModal:!document.getElementById('pair32'),ok,same:JSON.stringify(b)===JSON.stringify(snap(s))};`);
 assert.match(r.toast,/Pas assez d’or/);assert.ok(r.noModal);assert.equal(r.ok,false);assert.ok(r.same);return r;});

await check('A2 — Atomicité : offre disparue, gardien vendu ou déplacé entre l’ouverture et la confirmation → rien n’est dépensé',async()=>{const r=await runA2(`const out={};
 let s=full({mode:'endless'});let plan=U.pairPlan(0);s.offers[1]='pyra';let b=snap(s);out.offerGone={ok:U.pairApply(plan),same:JSON.stringify(b)===JSON.stringify(snap(s))};
 s=full({mode:'endless'});plan=U.pairPlan(0);s.board[0]=d.newUnit('flocon',1);b=snap(s);out.targetSold={ok:U.pairApply(plan),same:JSON.stringify(b)===JSON.stringify(snap(s))};
 s=full({mode:'endless'});plan=U.pairPlan(0);s.board[0].rank=3;b=snap(s);out.targetChanged={ok:U.pairApply(plan),same:JSON.stringify(b)===JSON.stringify(snap(s))};return out;`);
 for(const k in r){assert.equal(r[k].ok,false,k);assert.ok(r[k].same,k);}return r;});

await check('A2 — Cas impossibles : pas de paire, pas de 2★, rang maximal, fusion sur le plateau pendant un combat',async()=>{const r=await runA2(`const out={};
 let s=full({mode:'endless',offers:['volt','pyra','aqua']});let b=snap(s);d.buyOffer(0);out.single={modal:!!document.getElementById('pair32'),same:JSON.stringify(b)===JSON.stringify(snap(s))};document.getElementById('pair32')?.remove();
 s=full({mode:'endless',targetRank:1});s.board[0]=d.newUnit('flocon',2);b=snap(s);out.noTarget={plan:U.pairPlan(0),same:(d.buyOffer(0),JSON.stringify(b)===JSON.stringify(snap(s)))};document.getElementById('pair32')?.remove();
 s=full({mode:'endless',targetRank:4,rank:3});out.max={plan:U.pairPlan(0)};
 s=full({mode:'endless'});s.waveActive=true;b=snap(s);d.buyOffer(0);out.combat={txt:document.querySelector('.toast')?.textContent||'',hasGo:!!document.getElementById('pair32'),same:JSON.stringify(b)===JSON.stringify(snap(s))};s.waveActive=false;return out;`);
 assert.equal(r.single.modal,false);assert.ok(r.single.same);assert.equal(r.noTarget.plan,null);assert.ok(r.noTarget.same);assert.equal(r.max.plan.result,5,'3★+3★ puis 4★+4★ : rang 5 exactement');assert.match(r.combat.txt,/entre les vagues/);assert.equal(r.combat.hasGo,false);assert.ok(r.combat.same);return r;});

await check('A2 — Mode histoire : même achat groupé ; et avec une case libre, l’achat simple habituel est conservé',async()=>{const r=await runA2(`let s=full({mode:'story'});const b=snap(s);d.buyOffer(0);const story={rank:s.board[0].rank,count:snap(s).count,before:b.count};
 s=full({mode:'endless'});s.bench[7]=null;d.redraw();d.buyOffer(0);const free={modal:!!document.getElementById('pair32'),bench:s.bench.filter(u=>u&&u.type==='volt').length};document.getElementById('pair32')?.remove();return {story,free};`);
 assert.equal(r.story.rank,3);assert.equal(r.story.count,r.story.before);assert.equal(r.free.modal,false);assert.equal(r.free.bench,1);return r;});

// ---- C3 : fiche des Augments conditionnels.
await check('C3 — Choc thermique inactif (Braise 3/2, Givre 1/2) : statut, phrase d’action, conditions ligne par ligne, comptes du moteur',async()=>{const r=await run(`const s=setup({seed:40,wave:8,board:['pyra','cendre','helia','flocon'],rank:2});s.chaosAugments=['thermal-shock'];d.redraw();
 const counts=ElementalFusion31Debug.counts(),st=Cond32.state('thermal-shock');Cond32.open('thermal-shock');const el=document.getElementById('cond32');
 const out={counts,status:st.status,pill:el.querySelector('.cond32-pill').textContent,action:el.querySelector('.cond32-action').textContent,rows:[...el.querySelectorAll('.cond32-conds li')].map(l=>l.textContent.replace(/^[✓✗]/,'')),effect:el.querySelector('.cond32-effect').textContent,detailsOpen:el.querySelector('details').open,details:el.querySelector('details').textContent};Cond32.close();return out;`);
 const b=r.counts.braise||0,g=r.counts.givre||0;assert.ok(b>=2&&g<2,'composition de test : Braise remplie, Givre incomplet '+JSON.stringify(r.counts));
 assert.equal(r.status,'inactive');assert.equal(r.pill,'INACTIF');const miss=2-g;
 assert.equal(r.action,'Ajoute '+miss+' gardien'+(miss>1?'s':'')+' Givre distinct'+(miss>1?'s':'')+' pour activer cet Augment.');
 assert.equal(r.rows[0],'Braise : '+b+'/2 — Condition remplie.');assert.equal(r.rows[1],'Givre : '+g+'/2 — Encore '+miss+' gardien'+(miss>1?'s nécessaires.':' nécessaire.'));
 assert.match(r.effect,/explose en vapeur/);assert.equal(r.detailsOpen,false,'détails repliés par défaut');assert.match(r.details,/Charges consommées/);assert.match(r.details,/2,5 s par ennemi/);assert.match(r.details,/Boss et élites/);assert.match(r.details,/Écho/);return r;});

await check('C3 — Conditions remplies : ACTIF ; l’ajout du gardien manquant réactive l’Augment sans autre action',async()=>{const r=await run(`const s=setup({seed:41,wave:8,board:['pyra','cendre','helia','flocon'],rank:2});s.chaosAugments=['thermal-shock'];d.redraw();const before=Cond32.state('thermal-shock').status;
 s.board[4]=d.newUnit('cristal',2);s.board[5]=d.newUnit('noctis',2);d.redraw();const after=Cond32.state('thermal-shock');return {before,after:after.status,active:ElementalFusion31Debug.active('thermal-shock'),short:Cond32.short('thermal-shock')};`);
 assert.equal(r.before,'inactive');assert.equal(r.after,'active');assert.equal(r.active,true,'le moteur considère l’Augment actif');assert.equal(r.short,'Active');return r;});

await check('C3 — Logique générique : famille manquante, palier, rang, placement, effet suspendu',async()=>{const r=await run(`setup({seed:42,wave:3,board:['volt'],rank:1});const R=Cond32.register,out={};
 R('t-family',()=>[{kind:'family',label:'Givre',have:0,need:2},{kind:'family',label:'Braise',have:1,need:2}]);
 R('t-tier',()=>[{kind:'tier',label:'Aurore',have:2,need:4}]);
 R('t-rank',()=>[{kind:'rank',label:'Gardiens 3★',star:3,have:1,need:2}]);
 R('t-place',()=>[{kind:'placement',label:'Placement',ok:false,hint:'Place un gardien Marée à côté du Nexus.'}]);
 R('t-susp',()=>[{kind:'family',label:'Foudre',have:2,need:2},{kind:'suspended',label:'Effet',ok:false,hint:'Effet suspendu pendant la canalisation du boss.'}]);
 for(const id of ['t-family','t-tier','t-rank','t-place','t-susp']){const st=Cond32.state(id);out[id]={status:st.status,action:st.action,rows:st.rows.map(x=>x.text)};}return out;`);
 assert.equal(r['t-family'].action,'Ajoute 2 gardiens Givre distincts et 1 gardien Braise distinct pour activer cet Augment.');
 assert.equal(r['t-tier'].action,'Atteins le palier 4 de Aurore pour activer cet Augment.');
 assert.equal(r['t-rank'].action,'Monte 1 gardien au rang 3★ pour activer cet Augment.');
 assert.equal(r['t-place'].action,'Place un gardien Marée à côté du Nexus.');
 assert.equal(r['t-susp'].status,'suspended');assert.equal(r['t-susp'].action,'Effet suspendu pendant la canalisation du boss.');return r;});

await check('C3 — Bouton de pouvoir en combat : ouvre la nouvelle fiche (et non l’ancien bloc de texte), fermeture par Retour et Échap',async()=>{const r=await run(`const s=setup({seed:43,wave:8,board:['pyra','cendre','helia','flocon'],rank:2});s.chaosAugments=['thermal-shock'];d.redraw();d.updateHUD();
 const btn=document.querySelector('[data-run-power="thermal-shock"]');btn.click();const opened=!!document.getElementById('cond32'),oldHidden=document.getElementById('clarity-info')?.classList.contains('hidden')??true;
 document.querySelector('#cond32 .cond32-close').click();const closed=!document.getElementById('cond32');btn.click();document.getElementById('cond32').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return {opened,oldHidden,closed,esc:!document.getElementById('cond32'),title:btn.title};`);
 assert.ok(r.opened);assert.ok(r.oldHidden,'ancienne fenêtre fermée');assert.ok(r.closed);assert.ok(r.esc);assert.match(r.title,/Inactive · Il manque/);return r;});

// ---- LOT 2 : lisibilité des combats.
const fight=`const fight=()=>{const s=setup({seed:50,wave:12,board:['volt','mousse','pyra','luma','aqua','corail','nyx','sylvar'],rank:2});s.chaosAugments=['thermal-shock','prism','relay'];d.redraw();d.startWave();for(let i=0;i<40;i++)d.updateBattle(.05);d.redraw();return s;};`;
const runL2=body=>page.evaluate(`(async()=>{const setup=${setup},d=ElementalTowerDebug,U=ElementalUx32Debug;${fight}${body}})()`);

await check('B1 — Barres de PV et bouclier au-dessus de tous les calques d’effets, recopiées fidèlement (dégâts, soin, bouclier)',async()=>{const r=await runL2(`const s=fight();s.board[1].hp*=.4;s.board[5].shield=20;d.redraw();U.vitalsSync();
 const z=id=>+getComputedStyle(document.querySelector(id)).zIndex,mirror=document.getElementById('vitals32');
 const parts=['.tower-health','.tower-health>i','.tower-health>b','.mana-meter','.mana-meter>i'];
 const pairs=[...document.querySelectorAll('#board .board-slot[data-drop^="board:"]')].filter(n=>n.querySelector('.tower-vitals')).map(n=>{const i=n.dataset.drop.split(':')[1],m=mirror.querySelector('[data-mirror="'+i+'"]');
  const diffs=parts.map((sel,k)=>{const o=n.querySelector('.tower-vitals '+sel),c=m?.querySelector('.v32-p'+k);if(!o||!c)return 99;const a=o.getBoundingClientRect(),b=c.getBoundingClientRect();return Math.max(Math.abs(a.left-b.left),Math.abs(a.top-b.top),Math.abs(a.width-b.width),Math.abs(a.height-b.height));});
  return {i,maxDiff:Math.max(...diffs),orig:getComputedStyle(n.querySelector('.tower-vitals')).visibility,hpW:n.querySelector('.tower-health>i').getBoundingClientRect().width,mirW:m?.querySelector('.v32-p1')?.getBoundingClientRect().width};});
 const noFakeSlots=document.querySelectorAll('.board-slot').length===document.querySelectorAll('#board .board-slot').length;
 return {zMirror:z('#vitals32'),zFront:z('.vfx31-front'),zFx:z('#fx'),zF30fx:z('#family30-fx'),zHud:z('#family30-hud'),zSoul:z('#player-soul'),pairs,noFakeSlots};`);
 for(const k of ['zFront','zFx','zF30fx','zHud'])assert.ok(r.zMirror>r[k],'miroir au-dessus de '+k);assert.ok(r.zMirror<r.zSoul,'sous l’âme');
 assert.ok(r.pairs.length>=8);assert.ok(r.noFakeSlots,'aucun faux emplacement .board-slot');for(const p of r.pairs){assert.ok(p.maxDiff<1,'barres reproduites à l’identique (position et largeur) '+JSON.stringify(p));assert.equal(p.orig,'hidden');}return {z:r.zMirror,slots:r.pairs.length};});

await check('B2 — Ennemis superposés : le plus avancé devant, départage stable par identifiant, ordre du tableau et ciblage inchangés',async()=>{const r=await runL2(`const s=fight();s.enemies.length=0;s.spawn=[{at:1e9,kind:'normal'}];
 const P=d.PATH,C=[0];for(let i=1;i<P.length;i++)C.push(C[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
 const put=(f,id,kind='normal')=>{d.spawnEnemy(kind);const e=s.enemies.at(-1);e.id=id;const tot=C.at(-1)*f;let k=0;while(k<C.length-2&&C[k+1]<tot)k++;e.segment=k;e.progress=(tot-C[k])/(C[k+1]-C[k]);e.x=P[k].x+(P[k+1].x-P[k].x)*e.progress;e.y=P[k].y+(P[k+1].y-P[k].y)*e.progress;e.speed=0;return e;};
 // apparition dans l'ordre inverse de la progression (le cas qui posait problème) + deux ex aequo + un boss
 put(.30,101);put(.45,102);put(.45,103);put(.60,104,'boss');put(.20,105,'fast');put(.62,106);
 const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const ids=s.enemies.map(e=>e.id);await raf();const order=[...document.querySelectorAll('#enemies .enemy')].map(n=>({id:+n.dataset.eid,z:+n.style.zIndex})).sort((a,b)=>b.z-a.z).map(o=>o.id);
 // recul : 106 repasse derrière 104
 const e106=s.enemies.find(e=>e.id===106);e106.segment=0;e106.progress=0;await raf();const after=[...document.querySelectorAll('#enemies .enemy')].map(n=>({id:+n.dataset.eid,z:+n.style.zIndex})).sort((a,b)=>b.z-a.z).map(o=>o.id);
 return {order,after,n:s.enemies.length,sameArray:JSON.stringify(ids)===JSON.stringify(s.enemies.map(e=>e.id))};`);
 assert.deepEqual(r.order,[106,104,102,103,101,105]);assert.equal(r.after[0],104);assert.equal(r.after.at(-1),106,'reculé derrière les autres');assert.ok(r.sameArray,'le tableau des ennemis (ordre de ciblage) n’est pas modifié');return r;});

for(const [w,h] of [[360,800],[390,844],[430,932]])await check('C1/C2 — '+w+'×'+h+' : âme visible, zone du Nexus dégagée (pouvoirs à gauche, familles à droite), effets atténués au-dessus du Nexus',async()=>{await page.setViewportSize({width:w,height:h});const r=await runL2(`const s=fight();await new Promise(r=>setTimeout(r,250));d.layoutStage();const L=U.layout();const Z=document.getElementById('battleZone').getBoundingClientRect();
 const R=id=>{const r=document.getElementById(id).getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom};};const soul=R('player-soul'),fam=R('defense-synergies'),pow=R('run-powers'),life=R('sanctLife');
 const nx=Z.left+L.nexus.x,ny=Z.top+L.nexus.y,G=L.guard;const hit=(a,b)=>a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1;
 const sc=document.elementFromPoint((soul.l+soul.r)/2,soul.t+(soul.b-soul.t)*.4),soulTop=!!sc&&!!sc.closest('#player-soul');
 const nexusTop=document.elementFromPoint(nx,ny-6)?.closest('#defense-synergies,#run-powers,#player-soul');
 return {soulTop,soulFam:hit(soul,fam),soulPow:hit(soul,pow),soulLife:hit(soul,life),famLeft:fam.l,powRight:pow.r,nx,G,nexusCovered:!!nexusTop,inView:soul.t>=Z.top&&soul.b<=Z.bottom&&soul.l>=0&&soul.r<=innerWidth,mask:getComputedStyle(document.querySelector('.vfx31-front')).maskImage.includes('radial-gradient')&&getComputedStyle(document.getElementById('fx')).maskImage.includes('radial-gradient')};`);
 assert.ok(r.soulTop,'âme au premier plan');assert.ok(r.inView,'âme dans la zone visible');assert.ok(!r.soulFam&&!r.soulPow&&!r.soulLife,'aucun chevauchement');assert.ok(r.famLeft>=r.nx+r.G-1,'familles à droite de la zone protégée');assert.ok(r.powRight<=r.nx-r.G,'pouvoirs à gauche');assert.ok(!r.nexusCovered,'Nexus non recouvert');assert.ok(r.mask,'effets atténués au-dessus du Nexus');return r;});
await page.setViewportSize({width:390,height:844});

for(const [w,h] of [[360,800],[430,932]])await check('C4 — '+w+'×'+h+' : liste des gardiens en pause (en-tête fixe, liste défilante, bouton du bas toujours accessible, tri stable)',async()=>{await page.setViewportSize({width:w,height:h});const r=await runL2(`const s=fight();s.bench[0]=d.newUnit('cendre',2);s.bench[1]=d.newUnit('cristal',1);s.board[2]=d.newUnit('pyra',3);d.redraw();d.setPaused(true);document.getElementById('galaxy-sanctuary').click();await new Promise(r=>setTimeout(r,150));
 const body=document.getElementById('roster-body'),close=document.getElementById('roster-close'),head=document.querySelector('#combat-roster section>header');const R=e=>e.getBoundingClientRect();
 const at0={scroll:body.scrollTop,head:R(head).top>=0};body.scrollTop=1e6;await new Promise(r=>setTimeout(r,50));const c=R(close),h=R(head);
 const closeOk=c.bottom<=innerHeight&&c.top>=0&&document.elementFromPoint(c.left+c.width/2,c.top+c.height/2)===close,headOk=h.top>=0&&h.bottom<=R(body).top+1;
 const rows=U.rosterRows(),groups=rows.map(x=>x.group);const sorted=groups.every((g,i)=>!i||g>=groups[i-1]);const dep=rows.filter(x=>x.group===0);
 const okInGroup=dep.every((x,i)=>!i||x.rank<dep[i-1].rank||(x.rank===dep[i-1].rank&&(x.rarity<dep[i-1].rarity||x.rarity===dep[i-1].rarity)));
 const first=document.querySelector('#roster-body [data-roster]').dataset.roster,twice=JSON.stringify(U.rosterRows())===JSON.stringify(rows);
 close.click();const hidden=document.getElementById('combat-roster').classList.contains('hidden');d.setPaused(false);return {at0,closeOk,headOk,sorted,okInGroup,first,twice,hidden,count:rows.length,overflowX:document.querySelector('#combat-roster section').scrollWidth>document.querySelector('#combat-roster section').clientWidth+1};`);
 assert.equal(r.at0.scroll,0,'s’ouvre en haut');assert.ok(r.at0.head);assert.ok(r.closeOk,'bouton du bas visible et cliquable après défilement');assert.ok(r.headOk,'en-tête fixe');assert.ok(r.sorted&&r.okInGroup,'tri déployés → réserve → collection, rang puis rareté');assert.equal(r.first,'pyra','le 3★ déployé en premier');assert.ok(r.twice,'tri stable');assert.ok(r.hidden);assert.equal(r.overflowX,false);return r;});
await page.setViewportSize({width:390,height:844});

await writeFile(new URL('../audit/ux32-browser.json',import.meta.url),JSON.stringify({checks,errors},null,1)+'\n');
await browser.close();server.close();if(errors.length){console.error(errors);process.exit(1);}
