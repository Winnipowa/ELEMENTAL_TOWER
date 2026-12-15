// CHAOS_RUNTIME_BEGIN — injected inside the supplied engine's lexical scope.
const CHAOS=window.ElementalChaos;
const chaosActive=()=>game?.mode==='endless'&&Array.isArray(game.chaosAugments);
const chaosMods=()=>CHAOS.mods(game?.chaosAugments||[]);
let checkpointRaw=null,checkpointWritable=true,chaosLastLabel=-10;
// Presentation budget is independent from combat resolution: dropping a particle never drops damage.
function chaosCanDraw(limit=72){return !chaosActive()||(!document.documentElement.classList.contains('reduce-motion')&&fx.childElementCount<limit);}
{const original=effect;effect=function(...args){if(chaosCanDraw(56))return original(...args);};}
{const original=shot;shot=function(...args){if(chaosCanDraw(64))return original(...args);};}
{const original=hitSpark;hitSpark=function(...args){if(chaosCanDraw(64))return original(...args);};}
{const original=ripple;ripple=function(...args){if(chaosCanDraw(72))return original(...args);};}
{const original=skillLabel;skillLabel=function(...args){if(chaosCanDraw(72))return original(...args);};}
{const original=boltStrike;boltStrike=function(...args){if(chaosCanDraw(72))return original(...args);};}
{const original=artSprite;artSprite=function(...args){if(chaosCanDraw(80))return original(...args);return null;};}
function chaosBurst(pos,label,color='#e3b8ff'){
 if(!game||game.clock-chaosLastLabel<.35||document.documentElement.classList.contains('reduce-motion')||fx.childElementCount>90)return;
 chaosLastLabel=game.clock;ripple(pos,color,true);skillLabel(pos,label);createSound(880,.12,'triangle',.025);
}
function chaosExplosion(e){
 const m=chaosMods();if(!chaosActive()||!m.explosion||e.hp>0||e.reached||e._chaosDetonated)return;e._chaosDetonated=true;
 const damage=e.maxHp*(e.kind==='boss'?Math.min(.03,m.explosion):m.explosion);
 for(const target of game.enemies)if(target.hp>0&&Math.hypot(target.x-e.x,target.y-e.y)<=64){target.hp-=(target.elite29||target.kind==='boss'?Math.min(damage,target.maxHp*.03):damage)*(1-(typeof enemyProtection344==='function'?enemyProtection344(target):0))*(typeof is344==='function'&&is344('damage')?1.15:1);if(target.hp<=0)target._chaosDetonated=true;}
 game.chaosStats.explosions++;
 if(!document.documentElement.classList.contains('reduce-motion')&&fx.childElementCount<70)artSprite('art-skill',ART17.guardians.luma.skill_vfx.key,e,24,550);
 chaosBurst(e,'SUPERNOVA','#ffbd86');
}
function chaosAfterHit(hit){if(!chaosActive())return;chaosExplosion(hit.enemy);if(hit.index>0)game.chaosStats.bounces++;}
function chaosBeforeHit(enemy,pre){return chaosActive()&&pre.slowed?1+chaosMods().shatter:1;}
function chaosSnapshot(){
 if(!chaosActive()||game.finished||game.waveActive)return null;
 const clean=u=>u?{id:u.id,type:u.type,rank:u.rank,invested:u.invested??0,mana:u.mana||0,attacks:u.attacks||0,cd:0}:null;
 return{schemaVersion:1,rulesetVersion:CHAOS.VERSION,mode:'endless',wave:game.completedWaves,completedWaves:game.completedWaves,gold:game.gold,life:game.life,board:game.board.map(clean),bench:game.bench.map(clean),offers:game.offers.slice(),unlocked:game.unlocked.slice(),shopSeed:game.shopSeed,shopState:game.shopRng.getState(),augmentState:game.augmentRng.getState(),chaosAugments:game.chaosAugments.slice(),pending:game.augmentPending?structuredClone(game.augmentPending):null,skin:game.skin||'night',sessionId:game.expeditionId,clock:game.clock,highest:game.highest,fusions:game.fusions,kills:game.kills,freeRerolls:game.freeRerolls||0,forgeCount:game.chaosForgeCount||0,stats:structuredClone(game.chaosStats),savedAt:new Date().toISOString()};
}
function chaosSave(){const snapshot=chaosSnapshot();if(!snapshot||!checkpointWritable)return false;try{
 const current=localStorage.getItem(CHAOS.CHECKPOINT_KEY);if(current!==checkpointRaw){checkpointWritable=false;toast('Reprise modifiée dans un autre onglet : sauvegarde bloquée.');return false;}
 CHAOS.checkpoint(snapshot,CATALOG.guardians.map(g=>g.id));checkpointRaw=JSON.stringify(snapshot);localStorage.setItem(CHAOS.CHECKPOINT_KEY,checkpointRaw);return true;
 }catch{checkpointWritable=false;toast('Reprise indisponible : stockage inaccessible ou saturé.');return false;}}
function chaosClear(){if(!chaosActive()||!checkpointWritable)return;try{if(localStorage.getItem(CHAOS.CHECKPOINT_KEY)===checkpointRaw){localStorage.removeItem(CHAOS.CHECKPOINT_KEY);checkpointRaw=null;}}catch{}}
function chaosRestore(saved){
 const s=CHAOS.checkpoint(saved,CATALOG.guardians.map(g=>g.id));if(s.unlocked.some(id=>!game.unlocked.includes(id)))throw Error('Collection de reprise incompatible');
 Object.assign(game,{wave:s.wave,completedWaves:s.completedWaves,gold:s.gold,life:s.life,board:s.board,bench:s.bench,offers:s.offers,unlocked:s.unlocked,shopSeed:s.shopSeed,shopRng:R.createSeededRng(s.shopSeed,s.shopState),shopRngState:s.shopState,augmentRng:R.createSeededRng(s.shopSeed^0x5bd1e995,s.augmentState),chaosAugments:s.chaosAugments,augmentPending:s.pending,skin:s.skin,expeditionId:s.sessionId,clock:s.clock,highest:s.highest||1,fusions:s.fusions,kills:s.kills,freeRerolls:s.freeRerolls||0,chaosForgeCount:s.forgeCount||0,chaosStats:s.stats||{explosions:0,bounces:0,echoes:0},waveActive:false,prep:0,selected:null,enemies:[],spawn:[],paused:false,finished:false});
 uid=Math.max(0,...[...game.board,...game.bench].filter(Boolean).map(u=>u.id))+1;game.sanctuaryLevel=R.sanctuaryLevel(game.completedWaves,SANC);game.maxSanctuaryLevel=game.sanctuaryLevel;
 document.documentElement.dataset.mapSkin=game.skin;if(game.augmentPending){renderAugmentModal();$('augmentModal').classList.remove('hidden');}
}
// Seeded shop from the first draw; the old guided opening is retained in Adventure.
{const original=newOffers;newOffers=function(initial=false){return original(game?.mode==='endless'?false:initial);}}
{const original=newUnit;newUnit=function(type,rank=1){const u=original(type,rank);if(game?.mode==='endless')u.cd=0;return u;}}
{const original=newGame;newGame=function(mode='story',opts={}){
 checkpointWritable=true;try{checkpointRaw=localStorage.getItem(CHAOS.CHECKPOINT_KEY);}catch{checkpointWritable=false;}
 let resume=null;if(mode==='endless'&&opts.resume){resume=CHAOS.checkpoint(JSON.parse(checkpointRaw),CATALOG.guardians.map(g=>g.id));}
 original(mode,{...opts,seed:resume?.shopSeed??opts.seed,waves:mode==='endless'?Number.MAX_SAFE_INTEGER:opts.waves});
 if(mode!=='endless'){document.documentElement.dataset.mapSkin=opts.skin||'night';return;}
 game.expeditionId=opts.sessionId||game.expeditionId;game.chaosAugments=[];game.chaosStats={explosions:0,bounces:0,echoes:0};game.chaosForgeCount=0;game.skin=opts.skin||'night';game.prep=0;game.freeRerolls=1;chaosLastLabel=-10;game.chaosReady=true;
 if(resume)chaosRestore(resume);else{document.documentElement.dataset.mapSkin=game.skin;openAugmentWindow(0);}
 redraw();if(resume)toast('REPRISE · prépare la vague '+(game.wave+1));
};}
{const original=R.isBossWave;R.isBossWave=function(n,config){return game?.mode==='endless'?CHAOS.boss(n):original(n,config);};}
{const original=waveSpecs;waveSpecs=function(n){if(!chaosActive())return original(n);const w=CHAOS.wave(game.shopSeed,n);game.waveStyle=w.style;return w.spawns;};}
{const original=spawnEnemy;spawnEnemy=function(kind){if(!chaosActive())return original(kind);const s=CHAOS.stats(kind,game.wave);game.enemies.push({id:uid++,kind,x:PATH[0].x,y:PATH[0].y,progress:0,segment:0,hp:s.hp,maxHp:s.hp,speed:s.speed,award:s.award,leak:s.leak,slowTime:0});};}
{const original=bossInfo;bossInfo=function(){if(!chaosActive())return original();if(game.waveActive&&CHAOS.boss(game.wave))return 'Seigneur en approche';return 'Boss dans '+(CHAOS.BOSS_INTERVAL-game.wave%CHAOS.BOSS_INTERVAL)+' vague'+(CHAOS.BOSS_INTERVAL-game.wave%CHAOS.BOSS_INTERVAL>1?'s':'');};}
{const original=shoot;shoot=function(tower,slot,plan,syn){if(!chaosActive())return original(tower,slot,plan,syn);return original(tower,slot,CHAOS.plan(plan,game.chaosAugments),syn);};}
{const original=dealDamage;dealDamage=function(e,power){if(!chaosActive())return original(e,power);const factor=(e.slowTime||0)>0?1+chaosMods().shatter:1;original(e,power*factor);chaosExplosion(e);};}
{const original=castSkill;castSkill=function(tower,slot){
 if(!chaosActive())return original(tower,slot);const d=UNITS[tower.type],sk=CATALOG.skill[d.skill_id],targets=R.selectSkillTargets(sk,slot,game.enemies,{pathFraction}),m=chaosMods();
 if(!targets.length)return false;const primaryDamage=R.skillDamage(sk,tower.rank,CATALOG);
 // Temporarily adjust only the skill's base damage; restore even when rendering throws.
 const fields=sk.effects.filter(e=>e.type==='damage'),values=fields.map(e=>e.base);for(let i=0;i<fields.length;i++)fields[i].base=values[i]*m.damage;
 let ok;try{ok=original(tower,slot);}finally{fields.forEach((e,i)=>e.base=values[i]);}
 if(ok&&m.echo){for(const e of targets)if(e.hp>0){dealDamage(e,primaryDamage*m.damage*m.echo);shot(slot,e,'#f0b0ff');}game.chaosStats.echoes++;chaosBurst(slot,'ÉCHO ULTIME','#ecb9ff');}return ok;
};}
{const original=onFusion;onFusion=function(type,rank){if(!chaosActive())return original(type,rank);const every=chaosMods().forge;if(every){game.chaosForgeCount++;if(game.chaosForgeCount%every===0&&!grantCopy22(type,1,0))toast('Copie offerte perdue · réserve pleine et aucune fusion compatible.',1900);}track('unit_fused',{guardian_id:type,rank,fusions:game.fusions});};}
{const original=openAugmentWindow;openAugmentWindow=function(afterWave){if(!chaosActive())return original(afterWave);const ids=CHAOS.offers(game.augmentRng,game.chaosAugments,boardIds(),CATALOG,journeyAugments(),game.wave);game.augmentPending={afterWave,ids};renderAugmentModal();$('augmentModal').classList.remove('hidden');$('augmentModal').querySelector('[data-aug]')?.focus();return true;};}
function chaosCard(id,choose){const a=CHAOS.AUGMENT[id],level=(CHAOS.counts(game.chaosAugments)[id]||0)+(choose?1:0);return `<${choose?'button type="button"':'article'} class="aug-card chaos-card tier-${a.tier}" ${choose?'data-aug="'+id+'"':''} style="--chaos-color:${a.color}"><span class="chaos-emblem">${a.icon}</span><span class="chaos-tag">${level>1?'NIVEAU '+level:'NOUVEL AUGMENT'}</span><strong>${a.title}</strong><span class="aug-desc">${a.description}</span><small>${a.theme==='universal'?'Toutes compositions':({echo:'Écho',foudre:'Foudre',aurore:'Aurore',crepuscule:'Contrôle',arcaniste:'Compétences',chasseur:'Cadence',sylve:'Placement'})[a.theme]} · se combine avec vos autres augments</small></${choose?'button':'article'}>`;}
{const original=renderAugmentModal;renderAugmentModal=function(){if(!chaosActive())return original();const p=game.augmentPending;if(!p)return;$('augmentSub').textContent=p.afterWave===0?'Choisis ton premier pouvoir. Aucun compte à rebours.':'Vague '+p.afterWave+' franchie · un nouveau tournant pour ta composition';$('augmentBody').innerHTML=p.ids.map(id=>chaosCard(id,true)).join('');};}
{const original=chooseAugment;chooseAugment=function(id){if(!chaosActive())return original(id);if(!game.augmentPending?.ids.includes(id))return;game.chaosAugments.push(id);game.augmentPending=null;$('augmentModal').classList.add('hidden');chaosBurst({x:180,y:280},CHAOS.AUGMENT[id].title.toUpperCase(),CHAOS.AUGMENT[id].color);createSound(990,.28,'triangle',.06);redraw();$('waveNowBtn').focus();};}
{const original=augmentSectionHTML;augmentSectionHTML=function(){return chaosActive()?'<h3>Votre combinaison du Chaos</h3>'+[...new Set(game.chaosAugments)].map(id=>chaosCard(id,false)).join(''):original();};}
{const original=completeWave;completeWave=function(){
 if(!chaosActive())return original();game.waveActive=false;game.completedWaves=game.wave;game.enemies=[];game.spawn=[];for(const u of [...game.board,...game.bench])if(u)u.mana=0;updateSanctuaryLevel();
 const m=chaosMods(),reward=ElementalBalance.waveReward(game.wave)+m.gold;game.gold+=reward;game.life=Math.min(100,game.life+m.heal);game.freeRerolls=game.freeRerolls+1+m.rerolls;game.prep=0;
 track('wave_end',{wave:game.wave,life:game.life,gold:game.gold,mode:'endless'});if(game.wave%4===0)openAugmentWindow(game.wave);
 chaosBurst({x:180,y:350},'VAGUE '+game.wave+' · +'+reward+' OR','#b7f2c8');toast('VAGUE '+game.wave+' REPOUSSÉE · +'+reward+' OR · relance gratuite');redraw();
};}
{const original=updateHUD;updateHUD=function(){original();if(!chaosActive())return;
 $('waveText').textContent='Vague '+(game.waveActive?game.wave:game.wave+1)+' · ∞';
 const styles={horde:'Horde',rush:'Ruée',armored:'Colosses'};
 $('countdown').textContent=game.augmentPending?'Choisis un augment':game.waveActive?styles[game.waveStyle]+' · '+bossInfo():'Prochaine : '+styles[CHAOS.wave(game.shopSeed,game.wave+1).style]+' · '+bossInfo();
 const button=$('waveNowBtn');button.textContent=game.finished?'RUN TERMINÉ':game.augmentPending?'✦ CHOISIS UN AUGMENT':game.waveActive?'VAGUE '+game.wave+' EN COURS':'⚔ LANCER LA VAGUE '+(game.wave+1);button.disabled=game.finished||game.waveActive||!!game.augmentPending||!game.board.some(Boolean)||game.paused;
 button.classList.toggle('status',!!game.waveActive);button.classList.toggle('boss',CHAOS.boss(game.waveActive?game.wave:game.wave+1));
 $('battle').dataset.chaosPowers=game.chaosAugments.length;
};}
{const original=redraw;redraw=function(){original();if(chaosActive()&&!game.waveActive)chaosSave();};}
{const original=reroll;reroll=function(){original();if(chaosActive())chaosSave();};}
{const original=finish;finish=function(win){original(win);if(!chaosActive())return;chaosClear();$('endTitle').textContent='LE SANCTUAIRE SE SOUVIENT';$('endDescription').textContent='Vague '+game.completedWaves+' atteinte · '+game.chaosAugments.length+' pouvoirs combinés. Une autre graine, une autre histoire.';};}
// A checkpoint is taken before every wave and after every preparation action.
{const original=startWave;startWave=function(auto=false){if(chaosActive()&&!game.waveActive&&!game.augmentPending)chaosSave();return original(auto);};}
document.addEventListener('visibilitychange',()=>{if(chaosActive()&&document.hidden&&!game.finished){if(!game.waveActive)chaosSave();setPaused(true);}});
{const original=updateBattle;updateBattle=function(dt){original(dt);if(chaosActive())while(fx.childElementCount>96)fx.firstElementChild.remove();};}
$('waveNowBtn').onclick=()=>{if(chaosActive()){if(!game.waveActive&&!game.augmentPending)startWave();}else if(game&&game.wave===0&&!game.waveActive)startWave();};
$('rerollBtn').onclick=()=>reroll();
// CHAOS_RUNTIME_END
