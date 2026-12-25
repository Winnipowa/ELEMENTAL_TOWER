// V42PERF_RUNTIME_BEGIN
// V42 — fluidité, après V41. Mesure (tests/perf42-probe.mjs) : le premier poste était le recalcul des styles des ennemis
// (≈ 47 000 écritures en 3 s). Les positions passent par place42 (moteur) ; ici, ce qui reste hors de la boucle.
// En pause, la boucle ne redessine plus : un changement de taille (rotation, clavier) doit replacer les ennemis.
{const old=layoutStage;layoutStage=function(...a){const r=old(...a);if(game)for(const n of enemyLayer.children)if(n._x42!==undefined){n._p42='';place42(n,n._x42,n._y42);}return r;};}
// Les images communes (ennemis, tirs) sont chargées et décodées une seule fois, avant la première vague ; chaque apparition réutilise la même.
const SPRITES42=new Map();
function sprite42(src){if(!SPRITES42.has(src)){const i=new Image();i.decoding='async';i.src=src;SPRITES42.set(src,i);i.decode?.().catch(()=>{});}return SPRITES42.get(src);}
{const old=newGame;newGame=function(...a){const r=old(...a);for(const k of ['normal','fast','tank','raider','boss','colossus','breaker'])for(const w of [1,20]){let m='';try{m=demonSVG(k,w);}catch{}for(const x of String(m).matchAll(/href="([^"]+\.(?:webp|png))"/g))sprite42(x[1]);}return r;};}
window.ElementalPerf42={get sprites(){return [...SPRITES42.keys()];}};
// V42PERF_RUNTIME_END
