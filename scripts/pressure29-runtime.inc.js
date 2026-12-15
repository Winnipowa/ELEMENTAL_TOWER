// PRESSURE29_RUNTIME_BEGIN
// Elites share the existing siege pathing/target priority, while retaining a distinct archetype.
{const original=spawnEnemy;spawnEnemy=function(kind){const elite=CHAOS.ELITES[kind];if(!chaosActive()||!elite)return original(kind);original('raider');const e=game.enemies.at(-1),s=CHAOS.stats(kind,game.wave);Object.assign(e,{archetype:kind,elite29:true,hp:s.hp,maxHp:s.hp,speed:s.speed,award:s.award,leak:1});};}
function siegeHit29(u,e,slot,adjust){
 if(e.elite29&&e.engagedAt29===undefined)e.engagedAt29=game.clock;
 const engaged=e.elite29?Math.max(0,game.clock-e.engagedAt29):0;
 const raw=CHAOS.siegeDamage(e.archetype||e.kind,game.wave,engaged)*DEFENSE.siegeMultiplier(game.wave)*(globalThis.ElementalRules40?.siegeRage(e.siege40)??1);
 const amount=adjust?adjust(raw,engaged):raw;
 const direct=amount*(CHAOS.ELITES[e.archetype]?.pierce||0);
 DEFENSE.damage(u,amount-direct,slot);
 u.hp=Math.max(0,u.hp-direct);
 return u.hp<=0;
}
{const original=applySlow;applySlow=function(e,magnitude,duration){return original(e,e.elite29?Math.min(.35,magnitude):magnitude,e.elite29?Math.min(2,duration):duration);};}
{const original=demonSVG;demonSVG=function(kind,wave){const elite=CHAOS.ELITES[kind];if(!elite)return original(kind,wave);const art=kind==='colossus'?'boss-abyss':'tank';return '<svg class="painted-enemy elite-art29" viewBox="0 0 512 512" aria-hidden="true"><image href="../art/enemies/'+art+'.webp" width="512" height="512"/><path d="M112 286 148 245 175 320 256 352 337 320 364 245 400 286 365 378 256 422 147 378Z" fill="'+(kind==='colossus'?'#324879cc':'#3e384fcc')+'" stroke="'+(kind==='colossus'?'#e5c18c':'#95e5ed')+'" stroke-width="12" stroke-linejoin="round"/><path d="M232 352 256 330 280 352 256 388Z" fill="'+(kind==='colossus'?'#efd6a4':'#9aeaff')+'"/>'+(kind==='breaker'?'<path d="m256 343-9 15 16 4-11 15" fill="none" stroke="#344158" stroke-width="7" stroke-linecap="round"/>':'')+'</svg>';};}
{const original=renderEnemies;renderEnemies=function(){original();for(const e of game?.enemies||[]){if(!e.elite29)continue;const node=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!node)continue;node.classList.add('elite29',e.archetype);node.setAttribute('aria-label',CHAOS.ELITES[e.archetype].name+' · '+Math.ceil(Math.max(0,e.hp))+' PV');if(!node.querySelector('.elite-mark29')){const mark=document.createElement('span');mark.className='elite-mark29';mark.textContent=e.archetype==='colossus'?'◆':'⬡';mark.title=CHAOS.ELITES[e.archetype].name;node.appendChild(mark);}}};}
{const original=startWave;startWave=function(...a){const before=game?.wave,r=original(...a);if(chaosActive()&&game.wave!==before&&game.wave>=100){const n=CHAOS.eliteCount(game.wave);if(n)toast('ÉLITE · '+CHAOS.ELITES[CHAOS.wave(game.shopSeed,game.wave).spawns.find(s=>CHAOS.ELITES[s.kind]).kind].name,4500);}return r;};}
{const original=bossInfo;bossInfo=function(...a){if(chaosActive()&&!game.waveActive&&game.completedWaves===99)return 'Vague 100 · boss invocateur';return original(...a);};}
// PRESSURE29_RUNTIME_END
