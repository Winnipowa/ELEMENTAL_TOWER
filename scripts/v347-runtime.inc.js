// V347_RUNTIME_BEGIN
function unlock347(wave,notify=true){if(!chaosActive()||!game||!Number.isInteger(wave))return [];const old=game.unlocked,known=CATALOG.guardians.map(g=>g.id),next=ET347.eligible(old,wave,known),added=next.filter(id=>!old.includes(id));if(added.length){game.unlocked=next;if(notify)toast('Gardiens débloqués : '+added.map(id=>UNITS[id].name).join(', '),4000);}return added;}
{const old=completeWave;completeWave=function(...a){const before=game?.completedWaves;if(chaosActive()&&game.waveActive&&!game.finished&&!defeat344)unlock347(game.wave);const r=old(...a);if(chaosActive()&&game.completedWaves>before){unlock347(game.completedWaves);if(GB)gbPost('elemental-tower:wave-cleared347',{runId:GB.runId,wave:game.completedWaves});chaosSave();}return r;};}
{const old=rollOffers;rollOffers=function(...a){if(game)unlock347(game.completedWaves,false);return old(...a);};}
{const old=newGame;newGame=function(...a){const r=old(...a);if(chaosActive()&&game.completedWaves>0){unlock347(game.completedWaves,false);chaosSave();if(GB){const wave=game.completedWaves;setTimeout(()=>gbPost('elemental-tower:wave-cleared347',{runId:GB.runId,wave}),0);}}return r;};}
// All three containers are non-stacking positioned ancestors. The actors share the stage stacking context.
function depth347(node,y){if(!node||!Number.isFinite(y))return;const z=String(ET347.depth(y,H));if(node.style.getPropertyValue('--depth347')!==z)node.style.setProperty('--depth347',z);}
function boardDepth347(){for(const n of board.querySelectorAll('.board-slot[data-drop^="board:"]')){const s=SLOTS[Number(n.dataset.drop.split(':')[1])];if(s)depth347(n,s.y);}}
function fxDepth347(n,p){if(n?.matches('.f30-sentinel,.f30-summon,.f30-ghost'))depth347(n,p.y);}
{const old=renderBoard;renderBoard=function(...a){const r=old(...a);boardDepth347();return r;};}
{const old=f30Pos;f30Pos=function(n,p){old(n,p);fxDepth347(n,p);};}
{const old=renderEnemies;renderEnemies=function(...a){const r=old(...a);if(!v34Batch&&game)for(const e of game.enemies){const n=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(n){const y=parseFloat(n.style.top);depth347(n,(Number.isFinite(y)?y*H/100:e.y)+(e.kind==='boss'?20:e.elite29?13:7));}}return r;};}
window.ET347Debug={unlock:unlock347,boardDepth:boardDepth347,depth:depth347,fxDepth:fxDepth347};
// V347_RUNTIME_END
