// V41PERF_RUNTIME_BEGIN
// V41 — performances sur téléphone. Mesure (tests/perf41-probe.mjs, téléphone moyen émulé) : le fil principal est saturé ;
// une image coûte ~19 ms de boucle de jeu, ~8 ms de décor animé (cascades, portail), ~17 ms de styles et ~33 ms de rendu.
// Qualité « Fluide » (choix Paramètres › Graphismes, ou automatique sur téléphone) :
//  · perf41.css : sans ombres portées, sans flous d'arrière-plan, animations décoratives figées ;
//  · effets de familles en mode réduit (déjà prévu par le moteur : sans lucioles, effets secondaires retirés) ;
//  · décor animé à 8 images/s au plus (20 en Détaillé) ;
//  · HUD rafraîchi toutes les 0,25 s (0,16 s en Détaillé).
// Toutes qualités : dimensions de la zone de jeu mises en cache (chaque tir les lisait et forçait un recalcul de mise en page).
// Automatique : Fluide sur application mobile, petit processeur ou petite mémoire, ou si le combat tombe sous 40 images/s.
const PERF41=(()=>{const KEY='elemental-tower.quality41.v1';const read=()=>{try{return localStorage.getItem(KEY)||'auto';}catch{return 'auto';}};
 const native=!!globalThis.parent?.Capacitor?.isNativePlatform?.()||!!globalThis.Capacitor?.isNativePlatform?.();
 // Petit appareil : écran tactile ET (4 cœurs ou 4 Go au plus). Un PC modeste reste en Détaillé (la mesure en vague le rattrape).
 const touch=(navigator.maxTouchPoints||0)>0||!!globalThis.matchMedia?.('(pointer:coarse)').matches,small=touch&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4);
 const st={choice:read(),native,small,measured:null,auto:native||small,level:'detaille'};
 st.level=st.choice==='fluide'||st.choice==='auto'&&st.auto?'fluide':'detaille';return st;})();
function perf41Apply(){const fluide=PERF41.level==='fluide',html=document.documentElement;html.dataset.quality41=PERF41.level;
 // Effets de familles : « réduit » en Fluide, sauf si le joueur les a coupés.
 try{const dbg=window.ElementalFamily30Debug;if(dbg){if(fluide&&dbg.fx==='full')dbg.fx='reduced';else if(!fluide&&PERF41.reducedByUs)dbg.fx=null;PERF41.reducedByUs=fluide;}}catch{}}
// Décor animé : plafond de cadence (le moteur ajuste déjà selon son propre coût ; on garde le plus bas des deux).
{let raw=D30.fps;Object.defineProperty(D30,'fps',{configurable:true,get(){return Math.min(raw,PERF41.level==='fluide'?8:20);},set(v){raw=v;}});}
// Dimensions de la zone de jeu : lues dans le rappel de ResizeObserver (mise en page déjà à jour, sans coût), servies ensuite.
{const box={w:0,h:0,ok:false},proto=Object.getPrototypeOf(zone);const realW=Object.getOwnPropertyDescriptor(Element.prototype,'clientWidth').get,realH=Object.getOwnPropertyDescriptor(Element.prototype,'clientHeight').get;
 new ResizeObserver(()=>{box.w=realW.call(zone);box.h=realH.call(zone);box.ok=box.w>0;}).observe(zone);
 // Un « resize » sans changement de taille (barres système d'Android) éteignait ce cache pour toute la partie : ResizeObserver ne se
 // déclenche pas dans ce cas, et chaque ennemi relançait alors la mise en page à chaque image. On relit une seule fois.
 PERF41.measure=()=>{box.w=realW.call(zone);box.h=realH.call(zone);box.ok=box.w>0;};addEventListener('resize',PERF41.measure,true);
 Object.defineProperty(zone,'clientWidth',{configurable:true,get(){return box.ok?box.w:realW.call(zone);}});
 Object.defineProperty(zone,'clientHeight',{configurable:true,get(){return box.ok?box.h:realH.call(zone);}});void proto;}
// HUD : cadence selon la qualité (la boucle appelle updateHUD toutes les 0,16 s ; en Fluide, un appel sur deux au plus tôt).
// Seuls les rafraîchissements de la boucle sont espacés : une action du joueur (achat, sort…) met le HUD à jour aussitôt.
let perf41Loop=false;{const old=updateBattle;updateBattle=function(...a){perf41Loop=true;try{return old(...a);}finally{perf41Loop=false;}};}
{const old=updateHUD;let last=0;updateHUD=function(...a){const now=performance.now();if(perf41Loop&&PERF41.level==='fluide'&&game?.waveActive&&now-last<240)return;last=now;return old(...a);};}
// Mesure automatique : pendant une vague, si la moyenne tombe sous 40 images/s sur 3 s, passage en Fluide (choix « auto »).
{let t0=0,n=0;function tick(now){requestAnimationFrame(tick);if(PERF41.choice!=='auto'||PERF41.level==='fluide'||!game?.waveActive||game.paused||document.hidden){t0=0;n=0;return;}
 if(!t0){t0=now;n=0;return;}n++;const span=now-t0;if(span>=3000){const fps=n*1000/span;PERF41.measured=+fps.toFixed(1);if(fps<40){PERF41.level='fluide';PERF41.auto=true;perf41Apply();}t0=0;n=0;}}requestAnimationFrame(tick);}
addEventListener('storage',e=>{if(e.key!=='elemental-tower.quality41.v1')return;PERF41.choice=e.newValue||'auto';PERF41.level=PERF41.choice==='fluide'||PERF41.choice==='auto'&&PERF41.auto?'fluide':'detaille';perf41Apply();});
// Recherche d'un ennemi par identifiant (plusieurs couches font enemyLayer.querySelector('[data-eid="…"]') pour chaque ennemi à
// chaque image) : table directe, vérifiée (nœud toujours dans le calque, même identifiant), sinon recherche normale.
{const real=enemyLayer.querySelector.bind(enemyLayer),map=new Map(),re=/^\[data-eid="([^"]+)"\]$/;PERF41.lookups={hit:0,miss:0};
 enemyLayer.querySelector=function(sel){const m=re.exec(sel);if(!m)return real(sel);const id=m[1],n=map.get(id);
  if(n&&n.parentNode===enemyLayer&&n.dataset.eid===id){PERF41.lookups.hit++;return n;}PERF41.lookups.miss++;const found=real(sel);if(found)map.set(id,found);else map.delete(id);if(map.size>600)for(const [k,v] of map)if(v.parentNode!==enemyLayer)map.delete(k);return found;};}
perf41Apply();
window.ElementalPerf41={get state(){return {...PERF41};},set(level){PERF41.choice=level;PERF41.level=level==='fluide'||level==='auto'&&PERF41.auto?'fluide':'detaille';perf41Apply();}};
// V41PERF_RUNTIME_END
