// COMBAT40_RUNTIME_BEGIN
// V40 consolidation — vitesse et vagues automatiques Premium, boutique de combat (sorts, augments, renforts), publicités
// récompensées, poison évolutif, lisibilité d'Écho, dépassements en direct, compteurs de maîtrise. Règles : combat40.js.
function host40(){try{return window.parent!==window?window.parent:null;}catch{return null;}}
function hostCall40(name,...args){try{const h=host40();return typeof h?.[name]==='function'?h[name](...args):undefined;}catch{return undefined;}}
// Droits Premium : toujours lus chez l'hôte (jamais dans le moteur). Moteur ouvert seul, sans hôte : banc de test, tout est permis.
function premium40(){return GB?hostCall40('etPremium40')===true:true;}
const CTL40_KEY='elemental-tower.controls40.v1';
const ctl40=(()=>{try{const v=JSON.parse(localStorage.getItem(CTL40_KEY));return {speed:C40.SPEEDS.premium.includes(v?.speed)?v.speed:1,auto:v?.auto===true};}catch{return {speed:1,auto:false};}})();
function ctl40Save(){try{localStorage.setItem(CTL40_KEY,JSON.stringify(ctl40));}catch{}}
SPEEDS.splice(0,SPEEDS.length,...C40.SPEEDS.premium);
const ctlBar40=document.createElement('div');ctlBar40.id='ctl40';ctlBar40.setAttribute('role','group');ctlBar40.setAttribute('aria-label','Rythme du combat');
ctlBar40.innerHTML='<button type="button" id="speed40"></button><button type="button" id="auto40"></button>';$('battleZone').append(ctlBar40);
let premiumCache40={at:-1,value:false};
function premiumNow40(){const t=performance.now();if(t-premiumCache40.at>400)premiumCache40={at:t,value:premium40()};return premiumCache40.value;}
function locked40(){setPaused(true);if(hostCall40('etShowPremium40')===undefined)toast('Vitesse ×2, ×4 et vagues automatiques : Premium',2200);}
function ctl40Paint(){if(!game)return;const p=premiumNow40(),s=$('speed40'),a=$('auto40');if(!p&&(game.speed||1)>1)game.speed=1;
 put40(s,p?'×'+(game.speed||1):'×1 🔒');attr40(s,'class',p?(game.speed>1?'on':''):'locked');attr40(s,'aria-label',p?'Vitesse du combat : fois '+(game.speed||1)+'. Toucher pour changer.':'Vitesse fois 1. Fois 2 et fois 4 avec Premium.');
 put40(a,p?'AUTO':'AUTO 🔒');attr40(a,'class',p?(ctl40.auto?'on':''):'locked');attr40(a,'aria-pressed',String(p&&ctl40.auto));attr40(a,'aria-label',p?'Vagues automatiques '+(ctl40.auto?'activées':'désactivées'):'Vagues automatiques avec Premium');}
cycleSpeed=function(){if(!game||game.finished)return;premiumCache40.at=-1;if(!premiumNow40())return locked40();const i=SPEEDS.indexOf(game.speed||1);ctl40.speed=game.speed=SPEEDS[(i+1)%SPEEDS.length];ctl40Save();ctl40Paint();toast('Vitesse ×'+game.speed,900);};
function toggleAuto40(){if(!game||game.finished)return;premiumCache40.at=-1;if(!premiumNow40())return locked40();ctl40.auto=!ctl40.auto;ctl40Save();ctl40Paint();toast(ctl40.auto?'Vagues automatiques activées':'Vagues automatiques désactivées',1200);}
$('speed40').onclick=()=>cycleSpeed();$('auto40').onclick=toggleAuto40;
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);ctl40Paint();spellPaint40();rankPaint40();return r;};}
// Lancement automatique : après chaque vague, la préparation est ramenée à quelques secondes. Jamais pendant un choix, une
// fenêtre ou une pause ; jamais juste après une seconde chance (la vraie préparation est conservée).
{const old=updateBattle;updateBattle=function(dt,...a){if(game&&!game.waveActive&&!game.paused&&!game.finished&&chaosActive()&&ctl40.auto&&!game.holdAuto40&&!game.augmentPending&&game.completedWaves>0&&game.board.some(Boolean)&&premiumNow40()){if(!(game.prep>0)||game.prep>C40.AUTO_DELAY)game.prep=C40.AUTO_DELAY;}lavaTick40(dt);return old(dt,...a);};}

// ---- Aides utilisées : conservées avec la sauvegarde et le score.
function assist40(kind){if(!game)return;game.assists40=C40.cleanAssists([...(game.assists40||[]),kind]);game.assisted344=true;if(chaosActive())chaosSave();}
// ---- Maîtrises : qui a éliminé quoi.
function killed40(e){if(!game||!chaosActive())return;const t=game.tally40??=C40.emptyTally(),k=C40.kindOf(e),g=e.f30Last?.type||e.last40;t.kinds[k]=(t.kinds[k]||0)+1;if(g&&UNITS[g])t.guardians[g]=(t.guardians[g]||0)+1;}
{const old=dealDamage;dealDamage=function(e,...a){if(e&&elementContext?.type&&elementContext.id!==undefined)e.last40=elementContext.type;return old(e,...a);};}
{const old=newGame;newGame=function(...a){const r=old(...a);if(game){game.tally40??=C40.emptyTally();game.spells40=C40.cleanSpells(game.spells40);game.assists40=C40.cleanAssists(game.assists40);game.ads40??={};game.lava40=null;lavaLayer40.replaceChildren();lavaLayer40.setAttribute('class','');if(chaosActive()&&premium40())game.speed=ctl40.speed;rank40=null;rankLoad40();ctl40Paint();}return r;};}
{const old=chaosSnapshot;chaosSnapshot=function(){const s=old();if(s&&game){s.tally40=C40.cleanTally(game.tally40);s.spells40=C40.cleanSpells(game.spells40);s.assists40=C40.cleanAssists(game.assists40);s.ads40={...(game.ads40||{})};s.holdAuto40=!!game.holdAuto40;}return s;};}
{const old=chaosRestore;chaosRestore=function(s){const r=old(s);game.tally40=C40.cleanTally(s.tally40);game.spells40=C40.cleanSpells(s.spells40);game.assists40=C40.cleanAssists(s.assists40);game.ads40=Object.fromEntries(Object.keys(C40.ADS).map(k=>[k,Number.isSafeInteger(s.ads40?.[k])?Math.max(0,s.ads40[k]):0]));game.holdAuto40=s.holdAuto40===true;if(game.assists40.length)game.assisted344=true;return r;};}
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(game&&game.wave!==before)game.holdAuto40=false;return r;};}

// ---- ET-054 : plafond de poison selon le gardien, Sylve et la vague.
ELEMENTS.setPoisonCap(()=>game&&chaosActive()?C40.poisonCap({rank:elementContext?.rank||1,sylve:f30Syn().family_counts.sylve||0,wave:game.wave}):ELEMENTS.POISON.maxStacks);

// ---- Écho : les silhouettes viennent de la FAMILLE Écho (2 gardiens Écho posés, ou Emblème), jamais d'un augment. Le dire au
// premier clone de la partie, et laisser le badge lisible (combat40.css).
{const old=f30RollEcho;f30RollEcho=function(...a){const n=old(...a);if(n&&game&&!game.echoTold40){game.echoTold40=true;toast('Famille Écho active : les silhouettes violettes sont des copies de compétences',3200);}return n;};}

// ---- Sorts. Achat (or de combat) et déclenchement sont deux gestes distincts ; une charge ne part jamais deux fois.
const lavaLayer40=document.createElementNS('http://www.w3.org/2000/svg','svg');lavaLayer40.id='lava40';lavaLayer40.setAttribute('viewBox','0 0 '+W+' '+H);lavaLayer40.setAttribute('preserveAspectRatio','none');lavaLayer40.setAttribute('aria-hidden','true');f30Ground.before(lavaLayer40);
const SPELL_ART40='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 1.500-4 .6 1.300 1.200 1.800 2 2C10.500 7 10.500 4.500 12 2z" fill="#ffb04a"/><path d="M12 10c.5 1.800 2.200 2.400 2.200 4.300a2.200 2.200 0 0 1-4.400 0c0-1.600 1.600-2.300 2.200-4.300z" fill="#fff0b8"/><path d="M2 19c2-1.600 3.500-1.600 5 0s3 1.600 5 0 3.500-1.600 5 0 3 1.600 5 0v3H2z" fill="#ff5a24"/></svg>';
const spellBar40=document.createElement('div');spellBar40.id='spells40';$('battleZone').append(spellBar40);
for(const s of Object.values(C40.SPELLS)){const b=document.createElement('button');b.type='button';b.dataset.spell40=s.id;b.innerHTML='<span aria-hidden="true">'+SPELL_ART40+'</span><b></b>';b.hidden=true;b.onclick=()=>castSpell40(s.id);spellBar40.append(b);}
function buySpell40(id){const s=C40.SPELLS[id],st=game?.spells40?.[id];if(!s||!st||!chaosActive()||game.finished)return false;const price=C40.spellPrice(id,game.wave,st.bought);
 if(st.charges>=s.maxCharges){toast('Maximum '+s.maxCharges+' charges en réserve.');return false;}if(game.gold<price){toast('Il faut '+price+' or.');return false;}
 game.gold-=price;addMetric('goldSpent',price);st.charges++;st.bought++;updateHUD();if(!game.waveActive)chaosSave();toast(s.name+' prêt · touchez la flamme pendant une vague',2200);return true;}
function castSpell40(id){const s=C40.SPELLS[id],st=game?.spells40?.[id];if(!s||!st||!chaosActive()||game.finished||game.paused||game.augmentPending||defeat344)return false;
 if(!game.waveActive){toast('Déclenchez '+s.name+' pendant une vague.');return false;}if(game.lava40||st.charges<1||game.clock<st.readyAt)return false;
 st.charges--;st.used++;st.readyAt=game.clock+s.cooldown;(game.tally40??=C40.emptyTally()).spells++;game.lava40={until:game.clock+s.duration,acc:0};
 const d='M'+PATH.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L');lavaLayer40.innerHTML='<path class="l40-edge" d="'+d+'"/><path class="l40-base" d="'+d+'"/><path class="l40-flow" d="'+d+'"/><path class="l40-hot" d="'+d+'"/>';lavaLayer40.setAttribute('class','on');
 createSound(150,.5,'sawtooth',.05);toast(s.name.toUpperCase(),1400);spellPaint40();return true;}
function lavaTick40(dt){const l=game?.lava40;if(!l)return;const s=C40.SPELLS.lava;if(!game.waveActive||game.finished){game.lava40=null;lavaLayer40.setAttribute('class','');lavaLayer40.replaceChildren();return;}
 if(game.paused||game.augmentPending||defeat344||!modal344.classList.contains('hidden'))return;
 l.acc+=dt;while(l.acc>=s.tick){l.acc-=s.tick;for(const e of game.enemies.slice())if(e.hp>0&&!e.reached){const boss=e.kind==='boss'||e.elite29||e.boss30;e.lava40=game.clock;dealDamage(e,e.maxHp*(boss?s.bossPerSecond:s.hpPerSecond)*s.tick);}}
 if(game.clock>=l.until){game.lava40=null;lavaLayer40.setAttribute('class','');lavaLayer40.replaceChildren();spellPaint40();}}
function spellPaint40(){if(!game?.spells40)return;for(const s of Object.values(C40.SPELLS)){const b=spellBar40.querySelector('[data-spell40="'+s.id+'"]'),st=game.spells40[s.id],wait=Math.max(0,Math.ceil(st.readyAt-(game.clock||0))),on=!!game.lava40;
  const hide=!chaosActive()||(!st.charges&&!on)||game.finished;if(b.hidden!==hide)b.hidden=hide;if(hide)continue;const off=!game.waveActive||on||wait>0||st.charges<1;if(b.disabled!==off)b.disabled=off;b.classList.toggle('active',on);put40(b.querySelector('b'),on?'…':wait>0&&game.waveActive?wait+' s':'×'+st.charges);
  attr40(b,'aria-label',s.name+', '+st.charges+' charge'+(st.charges>1?'s':'')+(off?(game.waveActive?', en recharge':', utilisable pendant une vague'):', déclencher'));}}

// ---- Publicités récompensées. Simulation clairement annoncée ; un vrai fournisseur la remplace ; rien en version « release » sans lui.
let adRun40=0;
function rewardedAd40(placement,label){return new Promise(resolve=>{const c=commerce40(),run=++adRun40;let done=false;const end=v=>{if(done)return;done=true;resolve(v);};
 if(c&&!c.canWatch)return end({status:'unavailable'});
 if(c?.ads){c.rewarded(placement).then(ok=>end({status:ok?'completed':'cancelled'}),()=>end({status:'error'}));return;}
 c?.funnel.track('pub-proposee',placement);let timer=setTimeout(()=>{if(run!==adRun40)return;show344('Publicité simulée terminée','<p>Récompense : '+label+'.</p><button id="ad40-ok" class="primary wide">Recevoir</button>');$('ad40-ok').onclick=()=>{c?.funnel.track('pub-terminee',placement);end({status:'completed'});};},3000);
 show344('Publicité simulée','<p class="sim40">SIMULATION · aucun annonceur, aucun paiement</p><p>Récompense après 3 s : '+label+'.</p><button id="ad40-cancel">Annuler</button><button id="ad40-error">Simuler une erreur</button>');
 $('ad40-cancel').onclick=()=>{clearTimeout(timer);end({status:'cancelled'});};$('ad40-error').onclick=()=>{clearTimeout(timer);end({status:'error'});};});}
let adBusy40=false;
async function adReward40(kind){const cfg=C40.ADS[kind],g=game;if(!cfg||adBusy40||!g||g.waveActive||g.augmentPending||(g.ads40[kind]||0)>=cfg.perRun)return;adBusy40=true;let r;try{r=await rewardedAd40('combat-'+kind,cfg.label);}finally{adBusy40=false;}
 if(game!==g||g.finished)return;if(r.status!=='completed')return shop40(r.status==='cancelled'?'Publicité annulée : aucune récompense.':r.status==='error'?'La publicité n’a pas fonctionné. Réessayez plus tard.':'Aucune publicité disponible.');
 g.ads40[kind]=(g.ads40[kind]||0)+1;closeShop40();if(kind==='reroll'){g.freeRerolls=(g.freeRerolls||0)+cfg.amount;assist40('ad-reroll');redraw();toast('+'+cfg.amount+' relances gratuites');}else{assist40('ad-augment');openAugmentWindow(g.completedWaves);chaosSave();}}

// ---- Boutique de combat : tout ce qui s'achète pendant une partie, avec la monnaie de chaque achat.
const CUR40=globalThis.ET40Currencies||{X:{icon:'✦',name:'Or'},Z:{icon:'❖',name:'Cristaux astraux'}};
function closeShop40(){if(game&&shopOpen40){game.prep=game.prep344||0;shopOpen40=false;}close344();}
let shopOpen40=false;
function shop40(message=''){if(!game||game.finished||game.augmentPending||game.paused||defeat344||!chaosActive())return;if(!shopOpen40){game.prep344=game.prep;game.prep=0;shopOpen40=true;}
 const prep=!game.waveActive,c=commerce40(),z=hostCall40('etPremiumBalance346'),sim=!c?.release;
 const spells=Object.values(C40.SPELLS).map(s=>{const st=game.spells40[s.id],price=C40.spellPrice(s.id,game.wave,st.bought),full=st.charges>=s.maxCharges;return '<section class="boost344 spell40"><b><i class="sico40">'+SPELL_ART40+'</i>'+s.name+' <small>'+st.charges+'/'+s.maxCharges+'</small></b><p>'+s.description+' Recharge : '+s.cooldown+' s.</p><button data-buy-spell40="'+s.id+'" '+(full||game.gold<price?'disabled':'')+'>'+(full?'Réserve pleine':'Acheter · '+CUR40.X.icon+' '+price+' or')+'</button></section>';}).join('');
 const forge=ECONOMY.forgeCost(game.forgeBuys||0),canForge=prep&&game.gold>=forge&&game.board.some(Boolean);
 const ad=k=>{const a=C40.ADS[k],left=a.perRun-(game.ads40[k]||0);return '<button data-ad40="'+k+'" '+(!prep||left<1?'disabled':'')+'>'+a.label+' · '+(left<1?'déjà utilisé':'publicité'+(c?.ads?'':' simulée')+' ('+left+' restante'+(left>1?'s':'')+')')+'</button>';};
 show344('Boutique de combat','<div class="purse40"><span class="x">'+CUR40.X.icon+' '+Math.floor(game.gold).toLocaleString('fr-FR')+' '+CUR40.X.name+'</span>'+(Number.isFinite(z)?'<span class="z">'+CUR40.Z.icon+' '+z.toLocaleString('fr-FR')+' '+CUR40.Z.name+'</span>':'')+'</div>'+(message?'<p role="status" class="say40">'+message+'</p>':'')+
 '<h3>Sorts</h3>'+spells+'<h3>Augments</h3><section class="boost344"><b>Forge d’augments</b><p>Trois choix, avec leurs chances de rareté affichées. L’or n’est débité qu’au moment du choix.</p><button id="forge40" '+(canForge?'':'disabled')+'>'+(prep?'Ouvrir · '+CUR40.X.icon+' '+forge+' or':'Disponible entre deux vagues')+'</button></section>'+
 (!c||c.canWatch?'<section class="boost344"><b>Bonus par publicité</b><p>Facultatif. La partie est alors marquée « assistée ».</p>'+ad('augment')+ad('reroll')+'</section>':'')+
 (GB?'<h3>Renforts premium</h3>'+Object.entries(V344.boosts).map(([id,b])=>{const on=is344(id,game.wave+1);return '<section class="boost344"><b>'+b.label+'</b><p>'+b.description+'</p><button data-boost344="'+id+'" '+(on||!prep?'disabled':'')+'>'+(on?'Actif jusqu’à la vague '+game.boost344[id]:!prep?'Disponible entre deux vagues':'Acheter · '+CUR40.Z.icon+' '+b.price)+'</button></section>';}).join('')+'<p class="quiet-note">'+(sim?'Achats simulés, aucun débit réel. ':'')+'Un renfort premium marque la partie « assistée ».</p>':'')+'<button id="cancel-boost344" class="primary wide">Fermer</button>');
 const body=$('body344');body.querySelectorAll('[data-buy-spell40]').forEach(b=>b.onclick=()=>{b.disabled=true;buySpell40(b.dataset.buySpell40);shop40();});
 body.querySelectorAll('[data-boost344]').forEach(b=>b.onclick=()=>ask344(b.dataset.boost344));body.querySelectorAll('[data-ad40]').forEach(b=>b.onclick=()=>adReward40(b.dataset.ad40));
 $('forge40').onclick=()=>{closeShop40();openForge();};$('cancel-boost344').onclick=closeShop40;}
boosts344=()=>shop40();aid344.onclick=()=>shop40();aid344.textContent='Boutique';aid344.setAttribute('aria-label','Boutique de combat : sorts, augments, renforts');
{const old=sync344;sync344=function(){old();if(!game)return;const hide=game.finished||game.paused||!!game.augmentPending||defeat344||!chaosActive();if(aid344.hidden!==hide)aid344.hidden=hide;};}
// Un achat premium confirmé ou refusé referme la boutique (couche V34.4) : remettre l'état local à zéro.
window.addEventListener('message',e=>{if(e.data?.type==='elemental-tower:assist-result')shopOpen40=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ctl40Save();});

// ---- Classement en direct : seulement des parties réellement enregistrées, fournies par l'hôte.
let rank40=null;const rankChip40=document.createElement('div');rankChip40.id='rank40';rankChip40.setAttribute('role','status');rankChip40.hidden=true;$('battleZone').append(rankChip40);
const score40=()=>C40.liveScore(game.completedWaves,game.kills,game.fusions);
function rankSet40(r){const ok=l=>(Array.isArray(l)?l:[]).filter(x=>Number.isFinite(x?.score)&&typeof x.name==='string').sort((a,b)=>a.score-b.score),list=ok(r?.rows);rank40={list,total:Math.max(list.length,r?.total|0),virtual:ok(r?.virtual),last:score40()};}
function rankLoad40(){const g=game;Promise.resolve(hostCall40('etRivals40')).then(r=>{if(game!==g||!r)return;rankSet40(r);rankPaint40();}).catch(()=>{});}
// La position ne compte que les vraies parties ; les repères d'entraînement servent d'objectif quand plus personne n'est devant.
function rankPaint40(){if(!rank40||!game||!chaosActive()){if(!rankChip40.hidden)rankChip40.hidden=true;return;}const score=score40();
 if(score>rank40.last&&!game.finished){const real=C40.overtaken(rank40.list,rank40.last,score),virt=C40.overtaken(rank40.virtual,rank40.last,score);rank40.last=score;if(real.length||virt.length)overtake40(real,virt);}
 const above=rank40.list.filter(r=>r.score>score),next=above[0]||rank40.virtual.find(r=>r.score>score),listed=rank40.list.length<rank40.total&&above.length===rank40.list.length?'Hors top '+rank40.list.length:'#'+(above.length+1),pts=next?Math.max(1,next.score-score).toLocaleString('fr-FR')+' pts':'';
 put40(rankChip40,listed+(next?' · '+(next.mine?'votre record':next.name.slice(0,16))+' à '+pts:' · en tête'));const hide=!!game.finished;if(rankChip40.hidden!==hide)rankChip40.hidden=hide;}
function overtake40(real,virt){rankChip40.classList.remove('up');void rankChip40.offsetWidth;rankChip40.classList.add('up');const n=real.length,best=real.at(-1);game.overtaken40=(game.overtaken40||0)+n;
 toast(n>1?'▲ '+n+' parties dépassées':n?best.mine?'▲ Vous dépassez votre partie de la vague '+best.waves:'▲ Vous dépassez '+best.name.slice(0,24):'◌ '+virt.at(-1).name+' dépassé',1900);}
// ---- Musique (ET-038) : le moteur annonce seulement la vague et la pause, l'application joue.
let music40='';function musicSync40(){if(!game||!chaosActive()||!GB)return;const paused=!!game.paused||!audioEnabled||!!game.finished,key=C40.musicState(game.wave)+paused;if(key===music40)return;music40=key;hostCall40('etMusicState40',C40.musicState(game.wave),paused);}
for(const name of ['setPaused','setAudio']){const old=name==='setPaused'?setPaused:setAudio,next=function(...a){const r=old(...a);musicSync40();return r;};if(name==='setPaused')setPaused=next;else setAudio=next;}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);musicSync40();return r;};}
window.ElementalCombat40Debug={rules:C40,buy:buySpell40,cast:castSpell40,shop:shop40,close:closeShop40,ad:adReward40,ctl:ctl40,auto:toggleAuto40,speed:()=>cycleSpeed(),restore:()=>restore344(),rank:()=>rank40,setRivals:(rows,virtual=[])=>{rankSet40({rows,virtual});rankPaint40();},premium:premium40,finishPayload:()=>({assistance:C40.cleanAssists(game.assists40),tally40:C40.cleanTally(game.tally40)})};
// COMBAT40_RUNTIME_END
