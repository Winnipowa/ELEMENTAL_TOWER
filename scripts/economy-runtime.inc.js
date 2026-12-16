// ECONOMY_RUNTIME_BEGIN
const ECONOMY=DEFENSE;
function runMetrics(){return game.runStats||(game.runStats=ECONOMY.emptyMetrics());}
function addMetric(key,value){if(!game||!chaosActive()||!Number.isFinite(value)||value<=0)return;const stats=runMetrics();stats[key]=Math.min(1e18,(stats[key]||0)+value);}
function runMetricsResult(){if(!game)return ECONOMY.emptyMetrics();return ECONOMY.metrics({...runMetrics(),kills:game.kills||0,fusions:game.fusions||0,highestRank:game.highest||1,towersLost:game.towersLost||0,goldRemaining:game.gold||0,explosions:game.chaosStats?.explosions||0,bounces:game.chaosStats?.bounces||0,echoes:game.chaosStats?.echoes||0,augmentsBought:game.forgeBuys||0});}
function goldTransaction(before){const delta=game.gold-before;addMetric(delta>=0?'goldEarned':'goldSpent',Math.abs(delta));}
const forgeButton=document.createElement('button');forgeButton.id='forge-buy';forgeButton.type='button';forgeButton.onclick=()=>openForge();simpleTools.appendChild(forgeButton);
const dropRates=document.createElement('div');dropRates.id='drop-rates';dropRates.setAttribute('aria-label','Probabilités de rareté au prochain tirage de boutique');dropRates.title='Probabilités au prochain tirage. Les offres déjà affichées conservent leur rareté.';shop.before(dropRates);
const incomeInfo=document.createElement('button');incomeInfo.id='income-info';incomeInfo.type='button';incomeInfo.onclick=()=>{if(!game)return;toast('Mira (Rare, famille Écho) : +3 or × rang en fin de vague si déployée. Disponible dès le niveau effectif 2 de boutique. Les emplacements Revenu donnent +1 or.',6000);};dropRates.before(incomeInfo);
simpleFooter.prepend($('sanctLife'));
$('simple-reserve').onclick=()=>{};$('simple-reserve').setAttribute('aria-expanded','true');$('simple-reserve').setAttribute('aria-label','Réserve toujours visible');$('simple-bonuses').hidden=true;
function familyNames(type){return UNITS[type].family_ids.map(id=>FAMILY[id].name).join(' · ');}
function economyPaint(){
 if(!game)return;battle.classList.remove('simple-empty-reserve');$('simple-reserve').textContent='Réserve '+game.bench.filter(Boolean).length+'/8';$('simple-reserve').setAttribute('aria-expanded','true');$('simple-bonuses').hidden=true;
 if(!game.selected&&!game.augmentPending&&game.board.some(Boolean))simpleHint.hidden=true;
 const odds=currentOdds();dropRates.innerHTML=SANC.rarities.map(r=>'<span style="--rarity-color:'+r.color+'">'+r.name+' <b>'+pctFr(odds[String(r.id)]||0)+'</b></span>').join('');
 forgeButton.hidden=!chaosActive();incomeInfo.hidden=!chaosActive();
 if(chaosActive()){const n=game.forgeBuys||0,price=ECONOMY.forgeCost(n),hasMira=game.board.some(u=>u?.type==='mira'),income=defenseEconomy().gold;forgeButton.textContent=n>=1000?'Augments max':'Augment · '+price+' or';forgeButton.disabled=n>=1000||game.finished||game.paused||!!game.augmentPending||!game.board.some(Boolean)||game.gold<price;forgeButton.title='Choisir un augment parmi trois, même pendant une vague. Le combat attend votre choix. Prochain prix : '+price+' or';incomeInfo.textContent=hasMira?'Revenus de soutien : +'+income+' or/vague · Mira active':'Revenus +'+income+' or/vague · Mira (Rare) : +3 or/vague ⓘ';
 if(!game.waveActive&&game.prep>0&&!game.augmentPending){$('healthFill').style.width=(game.prep/18*100)+'%';$('hudTrack').setAttribute('aria-valuenow',Math.round(game.prep/18*100));}}
}
{const original=simplePaint;simplePaint=function(){original();economyPaint();};}
{const original=updateHUD;updateHUD=function(){original();economyPaint();};}
{const original=redraw;redraw=function(){original();economyPaint();};}
{const original=renderBoard;renderBoard=function(){original();if(!game)return;game.board.forEach((u,i)=>{if(!u)return;const name=board.querySelector('[data-drop="board:'+i+'"] .unit-name');if(name)name.innerHTML=UNITS[u.type].name+'<small class="guardian-family">'+familyNames(u.type)+'</small>'+(u.type==='mira'?'<small class="guardian-income">+'+(3*u.rank)+' or/vague</small>':'');});};}
{const original=renderBench;renderBench=function(){original();if(!game)return;game.bench.forEach((u,i)=>{if(!u)return;const name=bench.children[i]?.querySelector('.bench-name');if(name)name.innerHTML=UNITS[u.type].name+'<small class="guardian-family">'+familyNames(u.type)+'</small>'+(u.type==='mira'?'<small class="guardian-income">+'+(3*u.rank)+' or</small>':'');});};}
{const original=renderShop;renderShop=function(){original();if(!game)return;shop.querySelectorAll('[data-buy]').forEach(el=>{const type=game.offers[Number(el.dataset.buy)],families=el.querySelector('.offer-fams');if(families)families.innerHTML='<span>'+familyNames(type)+'</span>'+(type==='mira'?'<span class="guardian-income">+3 or/vague</span>':'');});};}
{const original=newGame;newGame=function(...args){original(...args);if(chaosActive()){game.forgeBuys=game.forgeBuys||0;game.forgeOffer=game.forgeOffer||null;runMetrics();}economyPaint();};}
{const original=chaosSnapshot;chaosSnapshot=function(){const s=original();if(!s)return s;s.forgeBuys=game.forgeBuys||0;s.forgeOffer=game.forgeOffer?structuredClone(game.forgeOffer):null;s.runStats=runMetricsResult();s.metricsPartial=!!game.metricsPartial;return s;};}
{const original=chaosRestore;chaosRestore=function(saved){const s=CHAOS.checkpoint(saved,CATALOG.guardians.map(g=>g.id));original(s);game.forgeBuys=s.forgeBuys||0;game.forgeOffer=s.forgeOffer||null;game.runStats=ECONOMY.metrics(s.runStats||{});game.metricsPartial=!!s.metricsPartial;if(s.pending)renderAugmentModal();};}
function openForge(){
 if(!chaosActive()||game.finished||game.paused||game.augmentPending||!game.board.some(Boolean))return false;
 const n=game.forgeBuys||0,price=ECONOMY.forgeCost(n);if(n>=1000||game.gold<price){toast('Il faut '+price+' or pour forger un augment.');return false;}
 if(!game.forgeOffer)game.forgeOffer={ids:CHAOS.offers(game.augmentRng,game.chaosAugments,boardIds(),CATALOG,journeyAugments(),game.wave),price,wave:game.wave};
 game.forgeReturnPrep=game.prep;game.augmentPending={afterWave:game.completedWaves,ids:game.forgeOffer.ids.slice(),kind:'forge',price};renderAugmentModal();$('augmentModal').classList.remove('hidden');$('augmentModal').querySelector('[data-aug]')?.focus();chaosSave();economyPaint();return true;
}
function cancelForge(){if(game?.augmentPending?.kind!=='forge')return;game.augmentPending=null;game.prep=game.forgeReturnPrep??18;$('augmentModal').classList.add('hidden');chaosSave();economyPaint();forgeButton.focus();}
{const original=chooseAugment;chooseAugment=function(id){const p=game?.augmentPending,wasActive=game?.waveActive,prep=game?.prep;if(chaosActive()&&p?.kind==='forge'){if(!p.ids.includes(id)||game.gold<p.price)return;game.gold-=p.price;game.forgeBuys=(game.forgeBuys||0)+1;addMetric('goldSpent',p.price);}if(chaosActive()&&p?.ids.includes(id))game.forgeOffer=null;const r=original(id);if(wasActive&&p?.kind==='forge')game.prep=prep;return r;};}
{const original=renderAugmentModal;renderAugmentModal=function(){original();if(!chaosActive())return;const p=game.augmentPending;if(p?.kind==='forge'){$('augmentTitle').textContent='Forge d’augments';$('augmentSub').textContent=p.price+' or au choix du pouvoir · prochain achat '+ECONOMY.forgeCost((game.forgeBuys||0)+1)+' or';$('simple-augment-exit').textContent='Annuler';}else $('simple-augment-exit').textContent='‹ Retour';};}
$('simple-augment-exit').onclick=()=>{if(game?.augmentPending?.kind==='forge')cancelForge();else gbPost('elemental-tower:leave-request',{runId:GB?.runId});};
{const original=chaosCard;chaosCard=function(id,choose){const html=original(id,choose),summary=ECONOMY.augmentSummary(id,game.chaosAugments,choose);return choose?html.replace(/(<span class="simple-power-benefit">)[\s\S]*?(<\/span>)/,'$1'+summary+'$2'):html.replace('</summary>','</summary><p class="augment-numbers">'+summary+'</p>');};}
// Count HP actually removed, with nested skills/secondary hits included only once.
let damageMetricDepth=0;
function measureDamage(fn,args){if(!chaosActive())return fn(...args);const outer=damageMetricDepth===0,before=outer?game.enemies.map(e=>[e,Math.max(0,e.hp)]):null;damageMetricDepth++;try{return fn(...args);}finally{damageMetricDepth--;if(outer)addMetric('damageDealt',before.reduce((sum,[e,hp])=>sum+Math.max(0,hp-Math.max(0,e.hp)),0));}}
{const original=shoot;shoot=function(...args){return measureDamage(original,args);};}
{const original=castSkill;castSkill=function(...args){const ok=measureDamage(original,args);if(ok)addMetric('skillsCast',1);return ok;};}
{const original=dealDamage;dealDamage=function(...args){return measureDamage(original,args);};}
{const original=buyOffer;buyOffer=function(...args){const before=game?.gold;const result=original(...args);if(game&&before!==undefined){goldTransaction(before);if(chaosActive())chaosSave();}return result;};}
{const original=reroll;reroll=function(...args){const before=game?.gold,result=original(...args);if(game&&before!==undefined){goldTransaction(before);if(chaosActive())chaosSave();}return result;};}
{const original=sellAt;sellAt=function(...args){const before=game?.gold,result=original(...args);if(game&&before!==undefined){goldTransaction(before);if(chaosActive())chaosSave();}return result;};}
{const original=completeWave;completeWave=function(){if(!chaosActive())return original();const before=game.gold,life=game.life,income=defenseEconomy().gold;original();goldTransaction(before);addMetric("combatGold349",Math.max(0,game.gold-before));runMetrics().bestGold349=Math.max(runMetrics().bestGold349||0,game.gold);addMetric('nexusHealed',Math.max(0,game.life-life));addMetric('supportGold',income);chaosSave();};}
{const original=updateBattle;updateBattle=function(dt){const active=chaosActive(),before=active?game.gold:0,earned=active?runMetrics().goldEarned:0;original(dt);if(active)addMetric('goldEarned',Math.max(0,game.gold-before-(runMetrics().goldEarned-earned)));};}
{const original=defenseTick;defenseTick=function(dt){if(!chaosActive())return original(dt);const units=game.board.filter(Boolean).map(u=>[u,u.hp??DEFENSE.maxHp(u,defenseSlot(u)),u.shield||0]),life=game.life;original(dt);addMetric('towersHealed',units.reduce((n,[u,hp])=>n+Math.max(0,(u.hp??hp)-hp),0));addMetric('shieldGranted',units.reduce((n,[u,,shield])=>n+Math.max(0,(u.shield||0)-shield),0));addMetric('nexusHealed',Math.max(0,game.life-life));};}
function metricText(n){return Math.round(n||0).toLocaleString('fr-FR');}
{const original=finish;finish=function(win){original(win);if(!chaosActive())return;const stats=runMetricsResult();let dl=$('run-summary');if(!dl){dl=document.createElement('dl');dl.id='run-summary';$('replayBtn').before(dl);}dl.innerHTML=[['Ennemis vaincus',stats.kills],['Dégâts infligés',stats.damageDealt],['Fusions',stats.fusions],['Rang maximal',stats.highestRank],['Tourelles perdues',stats.towersLost],['Or obtenu',stats.goldEarned],['Or dépensé',stats.goldSpent],['Augments achetés',stats.augmentsBought]].map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+metricText(n)+'</dd></div>').join('');};}
// Fifteen painted rank-specific assets; no shared SVG icon placeholder remains.
for(const id of ['mira','orage','volt']){ET_ASSETS.guardians[id]='../art/fantasy/'+id+'-r1.png';EVO.sprite_sizes[id]=[512,512];}
{const original=guardianSVG;guardianSVG=function(rank=1,small=false,type=null){if(!['mira','orage','volt'].includes(type))return original(rank,small,type);rank=Math.max(1,Math.min(5,rank|0||1));return '<svg class="g-evo g-paint e-'+type+' r'+rank+'" viewBox="0 0 512 512" preserveAspectRatio="xMidYMax meet" aria-hidden="true" data-rank="'+rank+'" data-art="painted-0.9"><g class="evo-fig"><image href="../art/fantasy/'+type+'-r'+rank+'.png" width="512" height="512"/></g></svg>';};}
$('rerollBtn').onclick=()=>reroll();
// ECONOMY_RUNTIME_END
