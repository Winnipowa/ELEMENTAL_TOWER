// DIAG33_RUNTIME_BEGIN
// ---------------------------------------------------------------- V0.33 — DIAGNOSTIC DE PERFORMANCE ET DE DÉGÂTS
// Activation : ?diag33=1 (panneau en jeu) ou ElementalDiag33.enable() (mesures sans panneau). Inactif par défaut : les
// enveloppes ci-dessous ne font qu'un test de booléen tant que le diagnostic est coupé. Aucune règle de jeu n'est modifiée.
// Mesures : images/s, temps de simulation et de rendu, ennemis, nœuds d'effets et du document, mémoire, minuteurs actifs,
// attaques, dégâts DEMANDÉS (puissance transmise à dealDamage) et APPLIQUÉS (PV réellement retirés, toutes réductions
// comprises), DPS par gardien, bilan par vague.
const D33={on:false,panel:null,cur:null,timers:0,frame:{n:0,wall:0,sim:0,render:0,hud:0,game:0,last:0,worst:0},wave:null,waves:[],byUnit:{}};
try{if(new URLSearchParams(location.search).get('diag33')==='1')setTimeout(()=>d33Enable(true),0);}catch{}
function d33Fresh(){return {wave:game?.wave||0,start:performance.now(),clock0:game?.clock||0,req:0,applied:0,hits:0,attacks:0,skills:0,maxEnemies:0,maxDom:0,maxFx:0,simMs:0,simSteps:0,renderMs:0,frames:0,worstFrame:0,leaked:0,nexusLost:0,life0:game?.life??100,byUnit:{}}}
function d33Unit(u){if(!u)return null;const w=D33.wave;if(!w)return null;return w.byUnit[u.id]||(w.byUnit[u.id]={id:u.id,type:u.type,rank:u.rank,req:0,applied:0,attacks:0,skills:0});}
function d33Enable(panel=false){D33.on=true;d33Timers();D33.wave=d33Fresh();if(panel)d33Panel();return true;}
// Minuteurs actifs (détection d'accumulation) : compteur des setTimeout en attente.
// Installé seulement à l'activation du diagnostic (aucun surcoût en jeu normal).
let d33TimersOn=false;function d33Timers(){if(d33TimersOn)return;d33TimersOn=true;const st=window.setTimeout,ct=window.clearTimeout,live=new Set();window.setTimeout=function(fn,ms,...a){const id=st(function(...b){live.delete(id);D33.timers=live.size;return typeof fn==='function'?fn.apply(this,b):undefined;},ms,...a);live.add(id);D33.timers=live.size;return id;};window.clearTimeout=function(id){live.delete(id);D33.timers=live.size;return ct(id);};}
// Simulation.
{const old=updateBattle;updateBattle=function(dt,...a){if(!D33.on)return old(dt,...a);const t=performance.now(),r=old(dt,...a),ms=performance.now()-t;D33.frame.sim+=ms;D33.frame.game+=game&&!game.paused?dt:0;
 const w=D33.wave;if(w&&game?.waveActive){w.simMs+=ms;w.simSteps++;const alive=game.enemies.reduce((n,e)=>n+(e.hp>0&&!e.reached?1:0),0);if(alive>w.maxEnemies)w.maxEnemies=alive;}return r;};}
// Rendu (ennemis et HUD) : temps passé dans les deux mises à jour du document les plus coûteuses.
{const old=renderEnemies;renderEnemies=function(...a){if(!D33.on)return old(...a);const t=performance.now(),r=old(...a);D33.frame.render+=performance.now()-t;return r;};}
{const old=updateHUD;updateHUD=function(...a){if(!D33.on)return old(...a);const t=performance.now(),r=old(...a);D33.frame.hud+=performance.now()-t;return r;};}
// Attaques et compétences : attribution des dégâts au gardien qui agit.
{const old=shoot;shoot=function(u,...a){if(!D33.on)return old(u,...a);const prev=D33.cur;D33.cur=u;try{const r=old(u,...a);if(r){const s=d33Unit(u);if(s)s.attacks++;if(D33.wave)D33.wave.attacks++;}return r;}finally{D33.cur=prev;}};}
{const old=castSkill;castSkill=function(u,...a){if(!D33.on)return old(u,...a);const prev=D33.cur;D33.cur=u;try{const r=old(u,...a);if(r){const s=d33Unit(u);if(s)s.skills++;if(D33.wave)D33.wave.skills++;}return r;}finally{D33.cur=prev;}};}
// Dégâts : enveloppe la plus extérieure, donc après toutes les réductions des couches précédentes.
{const old=dealDamage;dealDamage=function(e,power,...a){if(!D33.on||!e||e.hp<=0)return old(e,power,...a);const before=e.hp,r=old(e,power,...a),applied=Math.max(0,Math.min(before,before-Math.max(0,e.hp)));
 const w=D33.wave;if(w){w.req+=Math.max(0,power||0);w.applied+=applied;w.hits++;const src=D33.cur||(typeof f30Source!=='undefined'?f30Source?.u:null),s=src&&src.id>=0?d33Unit(src):null;if(s){s.req+=Math.max(0,power||0);s.applied+=applied;}}return r;};}
// Bilan de vague.
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(D33.on&&game&&game.wave!==before){D33.wave=d33Fresh();D33.wave.wave=game.wave;}return r;};}
{const old=completeWave;completeWave=function(...a){const w=D33.on?D33.wave:null,life=game?.life;const r=old(...a);if(w){D33.waves.push(d33Summary(w,life));}return r;};}
function d33Summary(w,lifeAtEnd){const game_s=Math.max(.001,(game?.clock||0)-w.clock0),units=Object.values(w.byUnit).map(u=>({...u,dps:Math.round(u.applied/game_s),efficiency:u.req?+(u.applied/u.req).toFixed(3):null}));
 return {wave:w.wave,gameSeconds:+game_s.toFixed(1),maxEnemies:w.maxEnemies,maxDomNodes:w.maxDom,maxFxNodes:w.maxFx,simMsPerStep:w.simSteps?+(w.simMs/w.simSteps).toFixed(3):0,frames:w.frames,renderMsPerFrame:w.frames?+(w.renderMs/w.frames).toFixed(2):0,worstFrameMs:Math.round(w.worstFrame),
  attacks:w.attacks,skills:w.skills,hits:w.hits,damageRequested:Math.round(w.req),damageApplied:Math.round(w.applied),appliedRatio:w.req?+(w.applied/w.req).toFixed(3):null,teamDps:Math.round(w.applied/game_s),nexusLost:Math.max(0,Math.round((w.life0??100)-(lifeAtEnd??game?.life??100))),units};}
// Échantillonnage par image (rAF) : images/s, coût du rendu, nœuds, mémoire.
function d33Sample(){const fx=$('fx'),f30=document.getElementById('family30-fx'),enemies=enemyLayer?.childElementCount||0,dom=document.getElementsByTagName('*').length;
 return {enemies:game?game.enemies.filter(e=>e.hp>0&&!e.reached).length:0,enemyNodes:enemies,fxNodes:(fx?.childElementCount||0)+(f30?.childElementCount||0),domNodes:dom,heapMb:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,timers:D33.timers};}
{let last=0,acc={n:0,wall:0,sim:0,render:0,hud:0,game:0,worst:0},shown=0;function tick(now){requestAnimationFrame(tick);if(!D33.on){last=now;return;}const dt=last?now-last:16;last=now;
  acc.n++;acc.wall+=dt;acc.sim+=D33.frame.sim;acc.render+=D33.frame.render;acc.hud+=D33.frame.hud;acc.game+=D33.frame.game;acc.worst=Math.max(acc.worst,dt);D33.frame.sim=D33.frame.render=D33.frame.hud=D33.frame.game=0;
  const w=D33.wave;if(w&&game?.waveActive){w.frames++;w.renderMs+=acc.render/acc.n;w.worstFrame=Math.max(w.worstFrame,dt);}
  if(acc.wall>=1000){const s=d33Sample();D33.last={fps:+(acc.n*1000/acc.wall).toFixed(1),simMsPerFrame:+(acc.sim/acc.n).toFixed(2),renderMsPerFrame:+(acc.render/acc.n).toFixed(2),hudMsPerFrame:+(acc.hud/acc.n).toFixed(2),worstFrameMs:Math.round(acc.worst),gameSpeed:+(acc.game*1000/acc.wall).toFixed(2),...s};
   if(w){w.maxDom=Math.max(w.maxDom,s.domNodes);w.maxFx=Math.max(w.maxFx,s.fxNodes);}acc={n:0,wall:0,sim:0,render:0,hud:0,game:0,worst:0};if(D33.panel)d33Paint();}}requestAnimationFrame(tick);}
function d33Panel(){if(D33.panel)return;const p=document.createElement('div');p.id='diag33';p.setAttribute('aria-live','off');p.style.cssText='position:fixed;left:4px;top:60px;z-index:2147483646;background:#000d;color:#bff;font:11px/1.35 ui-monospace,monospace;padding:6px 8px;border-radius:8px;pointer-events:none;max-width:230px;white-space:pre';document.body.appendChild(p);D33.panel=p;}
function d33Paint(){const l=D33.last||{},w=D33.wave,gs=w&&game?Math.max(.001,game.clock-w.clock0):1;D33.panel.textContent=['DIAG · vague '+(game?.wave||0),'i/s '+l.fps+' · pire '+l.worstFrameMs+' ms','sim '+l.simMsPerFrame+' ms · rendu '+l.renderMsPerFrame+' ms','vitesse du jeu ×'+l.gameSpeed,'ennemis '+l.enemies+' · nœuds ennemis '+l.enemyNodes,'effets '+l.fxNodes+' · DOM '+l.domNodes,'mémoire '+(l.heapMb??'—')+' Mo · minuteurs '+l.timers,
 w?'dégâts appliqués/demandés '+(w.req?Math.round(w.applied/w.req*100):0)+' %':'',w?'DPS équipe '+Math.round(w.applied/gs):''].filter(Boolean).join('\n');}
window.ElementalDiag33={enable:d33Enable,disable(){D33.on=false;},reset(){D33.waves=[];D33.wave=d33Fresh();},get last(){return D33.last;},get waves(){return D33.waves;},current(){return D33.wave?d33Summary(D33.wave,game?.life):null;}};
let P33off=false;try{P33off=new URLSearchParams(location.search).get('perf33')==='off';}catch{}
// ---------------------------------------------------------------- PERF33 — index des nœuds d'ennemis
// Cause mesurée (profil vague 99, 80 ennemis) : ~40 % du temps de simulation passé dans enemyLayer.querySelector(
// '[data-eid="…"]'), appelé pour CHAQUE ennemi par renderEnemies et par les couches qui l'enveloppent : coût quadratique.
// Correctif transparent : un index identifiant → nœud, revalidé à chaque lecture (le nœud doit être encore enfant de la
// couche avec le même identifiant), repli sur la recherche native sinon. Aucune règle de jeu ni aucun rendu modifié.
if(!P33off){const layer=enemyLayer,native=layer.querySelector.bind(layer),idx=new Map(),P='[data-eid="';
 layer.querySelector=function(sel){if(typeof sel!=='string'||!sel.startsWith(P)||sel.charCodeAt(sel.length-1)!==93)return native(sel);const id=sel.slice(P.length,-2);if(!/^-?\d+$/.test(id))return native(sel);const hit=idx.get(id);if(hit&&hit.parentNode===layer&&hit.dataset.eid===id)return hit;
  const n=native(sel);if(n)idx.set(id,n);else idx.delete(id);return n;};
 window.ElementalPerf33={get indexed(){return idx.size;},prune(){for(const [k,n] of idx)if(n.parentNode!==layer)idx.delete(k);}};
 // Nettoyage léger des entrées d'ennemis disparus (évite toute accumulation de références).
 {const old=startWave;startWave=function(...a){const r=old(...a);for(const [k,n] of idx)if(n.parentNode!==layer)idx.delete(k);return r;};}}
// ---------------------------------------------------------------- PERF33 — pas de temps sans ralentissement artificiel
// Cause : la boucle d'affichage limitait le pas de jeu à 0,06 s par image. Sous ~16 images/s (téléphone chargé), le temps
// de jeu ralentissait donc avec l'image : moins d'attaques par seconde réelle, ennemis qui s'accumulent. Correctif : le
// temps réel écoulé est découpé en sous-pas de 0,06 s au plus ; rattrapage plafonné à 0,15 s par image (pas d'emballement
// après une mise en arrière-plan). À plus de 16 images/s, le comportement est strictement identique à l'original.
if(!P33off){frame=function(t){const real=Math.min(.15,(t-lastFrame)/1000||0);lastFrame=t;if(game&&!game.finished&&!game.paused){const steps=Math.max(1,Math.ceil(real/.06-1e-9)),dt=real/steps;
 for(let s=0;s<steps&&!game.finished;s++)for(let k=0;k<(game.speed||1)&&!game.finished;k++)updateBattle(dt);hudTimer+=real;if(hudTimer>.16){updateHUD();hudTimer=0;}}requestAnimationFrame(frame);};}
// ---------------------------------------------------------------- PERF33 — projectiles élémentaires sans recalcul forcé
// Cause mesurée : elementProjectile lisait zone.clientWidth/clientHeight juste après avoir écrit des styles, à chaque tir
// (recalcul complet de la mise en page). La taille de la zone est désormais mise en cache (mise à jour au redimensionnement).
if(!P33off){let zW=zone.clientWidth,zH=zone.clientHeight;new ResizeObserver(e=>{const r=e.at(-1).contentRect;if(r.width){zW=r.width;zH=r.height;}}).observe(zone);
 elementProjectile=function(id,a,b,hop=0,spreading=false){if(!cleanFxAllowed())return;const info=ELEMENTS.element(id),el=cleanFxNode('element-projectile element-'+info.shape+(spreading?' spreading':''),a,info.color,450+Math.min(5,hop)*35);if(!el)return;
  const dx=(b.x-a.x)/W*zW,dy=(b.y-a.y)/H*zH;el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');el.style.setProperty('--flight-delay',Math.min(5,hop)*.035+'s');el.dataset.element=ELEMENTS.type(id);
  const active=game;setTimeout(()=>{if(game===active)cleanImpact(b,info.color,hop>0);},180+Math.min(5,hop)*35);};}
// ---------------------------------------------------------------- PERF33 — barre de sélection sans recalcul forcé
// dockSelection28 relisait les rectangles de la zone et du terrain à chaque mise à jour du HUD. Ils ne changent qu'au
// redimensionnement ou à la mise en page du terrain : valeurs mises en cache à ces moments-là.
if(!P33off){let gap=0,leftGap=0;const upd=()=>{const z=$('battleZone')?.getBoundingClientRect(),st=$('stage')?.getBoundingClientRect();if(!z||!st)return;gap=Math.max(0,z.right-st.right);leftGap=st.left-z.left;};
 const ro=new ResizeObserver(upd);if($('battleZone'))ro.observe($('battleZone'));if($('stage'))ro.observe($('stage'));upd();{const old=layoutStage;layoutStage=function(...a){const r=old(...a);upd();return r;};}
 dockSelection28=function(){if(!game)return;const focused=$('coach').classList.contains('unit-focus');selectionRow28.classList.toggle('has-selection28',focused);defenseSynergies.classList.toggle('side-families28',gap>62);defenseSynergies.style.setProperty('--family-side',Math.max(60,gap-5)+'px');runPowers.classList.toggle('side-powers28',gap>62);runPowers.style.setProperty('--power-side',Math.max(60,leftGap-5)+'px');};}
// DIAG33_RUNTIME_END
