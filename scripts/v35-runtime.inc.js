// V35_RUNTIME_BEGIN
// V35.1: buy specific terrain slots; three central positions start open.
function slots351(){return game?(game.slots351??ET35.initialSlots(game.board.length)):[];}
function capacity35(){return slots351().length;}
function slotCost351(i){return game?ET35.slotCost(slots351(),game.board.length,i):null;}
function canBuy351(){return !!(game&&chaosActive()&&!game.waveActive&&!game.paused&&!game.finished&&!game.augmentPending);}
function paintSlots351(){if(!game||!chaosActive())return;const slots=slots351(),max=game.board.length,cap=slots.length,count=game.board.filter(Boolean).length,cost=ET35.cost(cap,max);
 const label='Cases '+cap+'/'+max+(cost===null?' · MAX':' · +1 : '+cost+' or');const caption=nexusXP.querySelector('.nexus-xp-caption');if(caption.textContent!==label)caption.textContent=label;nexusXP.querySelector('i').style.width=(cap/max*100)+'%';nexusXP.setAttribute('aria-label',label+'. '+count+' gardiens déployés. Acheter directement sur le terrain.');nexusXP.title='Acheter les cases directement sur le terrain · toucher ici pour les probabilités de la boutique.';
 for(const node of board.querySelectorAll('.board-slot[data-drop^="board:"]')){const i=Number(node.dataset.drop.split(':')[1]),price=slotCost351(i),locked=price!==null;node.classList.toggle('locked351',locked);node.classList.toggle('unaffordable351',locked&&game.gold<price);node.classList.toggle('busy351',locked&&!canBuy351());let label=node.querySelector('.slot-price351');if(!locked){label?.remove();node.removeAttribute('aria-disabled');continue;}node.classList.remove('available');if(!label){label=document.createElement('span');label.className='slot-price351';label.setAttribute('aria-hidden','true');label.innerHTML='<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg><b></b>';node.append(label);}const text=price+' or';if(label.lastElementChild.textContent!==text)label.lastElementChild.textContent=text;node.setAttribute('aria-label','Acheter cet emplacement · '+text+(game.gold<price?' · or insuffisant':''));node.setAttribute('aria-disabled',String(!canBuy351()||game.gold<price));}
}
function buySlot351(i){if(!canBuy351()){toast('Achète les emplacements entre deux vagues.');return false;}const cost=slotCost351(i);if(cost===null)return false;if(game.gold<cost){toast('Il faut '+cost+' or pour cet emplacement.');return false;}game.gold-=cost;game.slots351=[...slots351(),i].sort((a,b)=>a-b);addMetric('goldSpent',cost);redraw();chaosSave();toast('Emplacement débloqué · '+capacity35()+'/'+game.board.length);return true;}
{const old=onDropClick;onDropClick=function(kind,index){if(chaosActive()&&kind==='board'&&slotCost351(index)!==null){buySlot351(index);return;}return old(kind,index);};}
{const old=attemptMove;attemptMove=function(src,i,dst,j){if(chaosActive()&&!ET35.canPlace(slots351(),src,dst,j)){toast('Emplacement verrouillé · touche son prix pour l’acheter.');return false;}return old(src,i,dst,j);};}
{const old=redraw;redraw=function(...a){const r=old(...a);paintSlots351();return r;};}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);paintSlots351();return r;};}
{const old=chaosSnapshot;chaosSnapshot=function(){const s=old();if(s){s.slots351=slots351().slice();s.capacity35=capacity35();}return s;};}
{const old=chaosRestore;chaosRestore=function(saved){const r=old(saved);game.slots351=ET35.restoredSlots(saved?.slots351,game.board,saved?.capacity35);if(!Array.isArray(saved?.slots351)&&saved?.capacity35==null)game.assisted344=true;return r;};}
{const old=newGame;newGame=function(mode='endless',opts={},...a){const r=old(mode,opts,...a);if(chaosActive()){if(!opts.resume){game.slots351=ET35.initialSlots(game.board.length);}else game.slots351=ET35.restoredSlots(game.slots351,game.board,game.capacity35);redraw();chaosSave();}return r;};}
// Sylve: replace the old range multiplier in endless combat, preserve thresholds and emblem points.
function sylve35(){return game&&chaosActive()?ET35.sylve(currentSynergies().family_counts.sylve||0):1;}
{const old=currentSynergies;currentSynergies=function(...a){const s=old(...a);if(!chaosActive())return s;return {...s,active:s.active.map(x=>x.kind==='family'&&x.trait_id==='sylve'?{...x,effects:x.effects.filter(e=>e.type!=='range_multiplier')}:x)};};}
{const old=v34Family;v34Family=function(f,t){return f.id==='sylve'?'Tous les gardiens bénéficient de +'+Math.round((ET35.sylve(t.required_distinct)-1)*100)+' % de soins de compétence et de dégâts de poison.':old(f,t);};}
{const old=elementPower;elementPower=function(u){return old(u)*(ELEMENTS.type(u.type)==='poison'?sylve35():1);};}
{const old=defenseSynergies.onclick;defenseSynergies.onclick=function(e){const r=old(e);if(e.target.closest('[data-defense-trait]')?.dataset.defenseTrait==='sylve'){const p=$('clarity-body').querySelector('.family341-intro');if(p)p.textContent='Sylve renforce les soins de compétence et le poison de toute l’équipe.';}return r;};}
PRODUCT_ROLES.givre=['Tank · gel','420 PV de base ; conserve son gel.'];PRODUCT_ROLES.ronce=['Tank · poison','440 PV de base ; conserve son poison contagieux.'];
window.ElementalV35={capacity:capacity35,slots:()=>slots351().slice(),cost:slotCost351,buySlot:buySlot351,sylve:sylve35,poisonPower:u=>elementPower(u)};
// V35_RUNTIME_END
