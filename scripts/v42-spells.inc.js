// V42SPELLS_RUNTIME_BEGIN
// V42 — trois sorts toujours visibles, utilisables et ACHETABLES pendant la vague. Sans charge, le combat s'arrête et propose :
// or de combat, publicité, Cristaux, Pass ou euros. Il reprend après un décompte. Un sort obtenu autrement qu'avec l'or rend la
// partie « assistée » (classée comme les autres). Acheter et déclencher restent deux gestes. Paiements et publicités : simulés par défaut.
const SPELL_ART42=Object.fromEntries(['lava','frost','aegis'].map(k=>[k,'<img src="../art/engine/spells/sort-'+k+'.webp" alt="" decoding="async" draggable="false">']));
const count42=document.createElement('div');count42.id='count42';count42.setAttribute('role','status');count42.hidden=true;$('battleZone').append(count42);
let resume42=0,sheet42=null;
function castOther42(id,s){
 if(id==='frost')for(const e of game.enemies){if(e.hp<=0||e.reached)continue;e.freezeLock=0;ELEMENTS.freeze(e,s.freeze);e.slowTime=Math.max(e.slowTime||0,s.freeze+s.slow);}
 if(id==='aegis'){game.board.forEach((u,i)=>{if(!u)return;defenseEnsure(u);DEFENSE.heal(u,s.heal,defenseSlots()[i]);DEFENSE.shield(u,s.shield,defenseSlots()[i]);});defensePaint();}
 if(id==='frost')frostShow43(s);else aegisShow43();createSound(id==='frost'?880:520,.35,'sine',.05);cast43(s);spellPaint40();return true;}
// ---- Barre : un sort par bouton, à droite, au-dessus de « Familles », dans la marge du terrain.
for(const b of spellBar40.children){const id=b.dataset.spell40;b.firstElementChild.innerHTML=SPELL_ART42[id];b.classList.add('s42-'+id);b.onclick=()=>{const st=game?.spells40?.[id];if(!st||resume42)return;if(game.waveActive&&st.charges>0)castSpell40(id);else openSpell42(id);};}
spellPaint40=function(){if(!game?.spells40)return;for(const s of Object.values(C40.SPELLS)){const b=spellBar40.querySelector('[data-spell40="'+s.id+'"]'),st=game.spells40[s.id],wait=Math.max(0,Math.ceil(st.readyAt-(game.clock||0))),on=s.id==='lava'&&!!game.lava40,hide=!chaosActive()||!!game.finished;
 if(b.hidden!==hide)b.hidden=hide;if(hide)continue;const cooling=game.waveActive&&st.charges>0&&wait>0,off=on||cooling;if(b.disabled!==off)b.disabled=off;b.classList.toggle('active',on);b.classList.toggle('empty',!st.charges&&!on);b.classList.toggle('ready',game.waveActive&&st.charges>0&&!off);
 put40(b.querySelector('b'),on?'…':cooling?wait+' s':st.charges?'×'+st.charges:'+');attr40(b,'aria-label',s.name+(on?', en cours':cooling?', en recharge':st.charges?', '+st.charges+' charge'+(st.charges>1?'s':'')+(game.waveActive?', déclencher':', à déclencher pendant une vague'):', aucune charge, en obtenir'));}};
// ---- Reprise : décompte court, rien n'avance pendant ce temps.
{const old=updateBattle;updateBattle=function(...a){if(resume42)return;return old(...a);};}
function resumeAfter42(){close344();sheet42=null;if(!game?.waveActive||game.finished||game.paused)return;const g=game,run=++resume42;let n=3;count42.hidden=false;
 const step=()=>{if(run!==resume42)return;if(game!==g||n<1){resume42=0;count42.hidden=true;return;}count42.textContent=n--;count42.classList.remove('tick');void count42.offsetWidth;count42.classList.add('tick');setTimeout(step,550);};step();}
{const old=newGame;newGame=function(...a){resume42=0;count42.hidden=true;sheet42=null;return old(...a);};}
{const old=setPaused;setPaused=function(...a){resume42=0;count42.hidden=true;return old(...a);};}
// ---- Feuille « Obtenir un sort ».
function grantSpell42(ids,assist){for(const id of ids){const st=game.spells40[id];st.charges=Math.min(C40.SPELLS[id].maxCharges,st.charges+1);}if(assist)assist40(assist);updateHUD();if(!game.waveActive)chaosSave();toast(ids.length>1?'3 sorts ajoutés':C40.SPELLS[ids[0]].name+' prêt',1600);resumeAfter42();}
function openSpell42(id,message=''){if(!game||game.finished||game.paused||game.augmentPending||defeat344||!chaosActive()||(!sheet42&&!modal344.classList.contains('hidden')))return;sheet42=id;
 const s=C40.SPELLS[id],st=game.spells40[id],full=st.charges>=s.maxCharges,price=C40.spellPrice(id,game.wave,st.bought),c=commerce40(),z=hostCall40('etPremiumBalance346'),cost=C40.SPELL_OFFER.premium,adLeft=C40.ADS.spell.perRun-(game.ads40.spell||0),passLeft=C40.ADS['spell-pass'].perRun-(game.ads40['spell-pass']||0),pass=premium40(),anyFull=Object.values(C40.SPELLS).some(x=>game.spells40[x.id].charges>=x.maxCharges);
 const row=(k,icon,name,sub,cta,kind,off)=>row43({attr:'data-get42="'+k+'"',icon:ico43(icon),name,sub,price:cta,kind,off:off||full});spellPreload43(id);
 show344(s.name,'<div class="hero43"><i>'+SPELL_ART42[id]+'</i><p>'+s.description+'</p><ul>'+(s.stats||[]).map(x=>'<li>'+x+'</li>').join('')+'</ul></div>'+(message?'<p role="status" class="say40">'+message+'</p>':'')+(full?'<p class="say40">Réserve pleine</p>':'')+
  row('gold','gold','Or',game.gold<price?'Il manque '+Math.ceil(price-game.gold):'Or de la partie','✦ '+price,'x',game.gold<price)+
  '<h3>Autres moyens</h3>'+
  (!c||c.canWatch?row('ad','play','Publicité',adLeft<1?'Plus disponible':'Encore '+adLeft,'Gratuit','ad',adLeft<1):'')+
  (GB?row('pass','crown','Pass Premium',!pass?'1 sort offert par partie':passLeft<1?'Déjà utilisé':'Votre sort offert',pass?'Offert':'Voir','z',pass&&passLeft<1)+row('premium','diamond','Cristaux','Solde : '+(Number.isFinite(z)?z.toLocaleString('fr-FR'):0),'❖ '+cost,'z'):'')+
  (!c?.release||c.store?.prices?.spells?row('euro','bag','Les 3 sorts',anyFull?'Un sort est déjà au maximum':'Un de chaque','' +(c?.store?.prices?.spells||C40.SPELL_OFFER.euro),'euro',anyFull):'')+
  (c?.release?'':'<p class="quiet-note">Version de test · aucun débit</p>')+'<button type="button" id="close42" data-foot>'+(game.waveActive?'Reprendre':'Fermer')+'</button>');
 $('close42').onclick=resumeAfter42;$('body344').querySelectorAll('[data-get42]').forEach(b=>b.onclick=()=>get42(id,b.dataset.get42));}
async function get42(id,how){const g=game,c=commerce40();if(sheet42!==id||g.finished)return;
 if(how==='gold'){if(buySpell40(id))resumeAfter42();else openSpell42(id);return;}
 if(how==='pass'){if(!premium40()){close344();sheet42=null;setPaused(true);hostCall40('etShowPremium40');return;}if((g.ads40['spell-pass']||0)>=C40.ADS['spell-pass'].perRun)return;g.ads40['spell-pass']=(g.ads40['spell-pass']||0)+1;return grantSpell42([id],'spell-pass');}
 if(how==='premium'){const z=hostCall40('etPremiumBalance346');if(!(z>=C40.SPELL_OFFER.premium)){hostCall40('etShowCredit346',C40.SPELL_OFFER.premium);openSpell42(id,'Solde insuffisant');const t=setInterval(()=>{if(game!==g||sheet42!==id)return clearInterval(t);if(hostCall40('etPremiumBalance346')!==z){clearInterval(t);openSpell42(id,'Solde mis à jour');}},400);return;}ask344('spell-'+id);return;}
 if(how==='ad'){if(adBusy40||(g.ads40.spell||0)>=C40.ADS.spell.perRun)return;adBusy40=true;let r;try{r=await rewardedAd40('combat-sort','1 charge de '+C40.SPELLS[id].name);}finally{adBusy40=false;}if(game!==g||g.finished)return;
  if(r.status!=='completed')return openSpell42(id,r.status==='cancelled'?'Publicité annulée':'Publicité indisponible');g.ads40.spell=(g.ads40.spell||0)+1;return grantSpell42([id],'spell-ad');}
 if(how==='euro'){const ids=Object.keys(C40.SPELLS);if(c?.live){let r;try{r=await c.purchase('spells');}catch{r={status:'declined'};}if(game!==g||g.finished)return;return r.status==='confirmed'?grantSpell42(ids,'spell-euro'):openSpell42(id,r.status==='pending'?'Paiement en cours':'Achat non abouti, aucun débit');}
  c?.funnel.track('offre-choisie','sorts');show344('Achat simulé','<p class="sim40">SIMULATION</p><p class="lead43">Les 3 sorts · '+C40.SPELL_OFFER.euro+'</p><button id="no42" data-foot>Annuler</button><button id="ok42" class="primary" data-foot>Confirmer</button>');
  $('ok42').onclick=()=>{if(sheet42!==id)return;c?.funnel.track('achat-confirme','sorts');grantSpell42(ids,'spell-euro');};$('no42').onclick=()=>{c?.funnel.track('achat-annule','sorts');openSpell42(id);};}}
// Réponse de l'application à un achat en Cristaux (une fois par sort et par vague, comme les renforts).
function spellResult42(id,ok){if(ok)grantSpell42([id],'spell-premium');else openSpell42(id,'Achat refusé. Un achat par sort et par vague.');}
window.ElementalSpells42={open:openSpell42,get:get42,get resuming(){return !!resume42;}};
// V42SPELLS_RUNTIME_END
