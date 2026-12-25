// V44UI_RUNTIME_BEGIN
// V44 — écran de combat recomposé. Deux moments : entre deux vagues, le bas de l'écran sert à recruter ; pendant la vague, la
// boutique se replie, le terrain grandit et les trois sorts passent sous le pouce. Purement visuel : aucune règle, aucun prix.
const pic44=(id,s='')=>'<svg class="pic44" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'+s+'>'+(globalThis.ET43Icons?.[id]||'')+'</svg>';
const el44=(tag,id,html='')=>{const e=document.createElement(tag);e.id=id;if(tag==='button')e.type='button';e.innerHTML=html;return e;};
// ---- Haut : nom de la vague, avancée, or, pause. Le terrain passe dessous.
const wave44=el44('b','wave44');wave44.setAttribute('aria-hidden','true');$('waveText').before(wave44);
const life44=el44('b','life44');life44.setAttribute('aria-hidden','true');$('sanctLife').append(life44);
// ---- Bas, entre deux vagues : réserve, cartes, puis une seule rangée d'actions.
const tools44=document.querySelector('.tools42'),dock44=el44('div','dock44'),open44=el44('button','open44','Recruter'),fold44=el44('button','fold44','Terrain');
open44.setAttribute('aria-label','Recruter : ouvrir la boutique');fold44.setAttribute('aria-label','Revenir au terrain');
tools44.prepend($('rerollBtn'),defenseLock,aid344);tools44.append(fold44);
{const side=el44('div','side44');side.append(ctlBar40,open44);dock44.append(spellBar40,side);tools44.parentElement.append(dock44);}
// ---- Familles : la composition se lit d'un coup d'œil ; toucher ouvre le détail.
const fam44=el44('button','fam44');$('battleZone').append(fam44);fam44.onclick=()=>openSynergies();
let famKey44='';
function famPaint44(){const syn=currentSynergies(),counts=syn.family_counts||{},on=new Set((syn.active||[]).filter(x=>x.kind==='family').map(x=>x.trait_id)),list=Object.entries(counts).filter(([,n])=>n>0).sort((a,b)=>on.has(b[0])-on.has(a[0])||b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4),key=list.map(([f,n])=>f+n+on.has(f)).join();
 if(fam44.hidden!==!list.length)fam44.hidden=!list.length;if(key===famKey44)return;famKey44=key;fam44.innerHTML=list.map(([f,n])=>'<span class="'+(on.has(f)?'on':'')+'" style="--f:'+FAMILY[f].color+'">'+pic44(f)+n+'</span>').join('');
 fam44.setAttribute('aria-label','Familles : '+list.map(([f,n])=>FAMILY[f].name+' '+n+(on.has(f)?' actif':'')).join(', '));}
// ---- Repli. Chaque vague replie la boutique ; « Recruter » la rouvre. Avec les vagues automatiques, elle reste comme on l'a laissée.
let opened44=true,wasWave44=false;
function phase44(){if(!game)return;const wave=!!game.waveActive;if(wave!==wasWave44){wasWave44=wave;if(wave)opened44=false;else if(!(ctl40.auto&&premiumNow40()))opened44=true;}
 const fold=!opened44&&!game.finished,b=$('battle');if(b.classList.contains('fold44')!==fold)b.classList.toggle('fold44',fold);const back=wave||(!opened44?false:ctl40.auto&&premiumNow40());if(fold44.hidden===back)fold44.hidden=!back;const w=$('waveNowBtn');if(w.classList.contains('gone44')!==back)w.classList.toggle('gone44',back);}
open44.onclick=()=>{opened44=true;phase44();fold44.focus({preventScroll:true});};fold44.onclick=()=>{opened44=false;phase44();open44.focus({preventScroll:true});};
// ---- Libellés courts, écrits à côté des anciens pour ne pas se disputer le même texte.
function paint44(){if(!game)return;put40(wave44,$('waveText').textContent.replace(/\s*·\s*∞/,''));put40(life44,String(Math.max(0,Math.ceil(game.life))));
 const r=$('rerollBtn'),t=r.textContent,free=/gratuit/i.test(t),n=t.match(/×\s*(\d+)/)?.[1],cost=t.match(/(\d+)/)?.[1];attr40(r,'data-l44',free?'Gratuit'+(n>1?' ×'+n:''):(cost||'')+' ✦');
 attr40(defenseLock,'data-on44',String(!!game.shopLocked));
 v32Slots.forEach((m,i)=>{const u=game.board[i];if(m)m.classList.toggle('full44',!u||u.hp>=DEFENSE.maxHp(u,defenseSlots()[i])-.5&&!(u.shield>0));});
 const go=$('waveNowBtn');if(/^Lancer/.test(go.textContent))attr40(go,'data-l44',go.textContent.replace('Lancer',wave44.textContent));else go.removeAttribute('data-l44');
 for(const b of board.querySelectorAll('.slot-price351 b'))attr40(b,'data-l44',b.textContent.replace(/\D/g,''));
 famPaint44();phase44();}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);paint44();return r;};}
{const old=redraw;redraw=function(...a){const r=old(...a);paint44();return r;};}
{const old=newGame;newGame=function(...a){opened44=true;wasWave44=false;famKey44='';return old(...a);};}
// ---- Cartes : éléments en pictogrammes, noms gardés pour les lecteurs d'écran (aria-label du bouton).
{const old=renderShop;renderShop=function(...a){const r=old(...a);if(!game)return r;for(const b of shop.querySelectorAll('[data-buy]')){const id=game.offers[Number(b.dataset.buy)],f=b.querySelector('.offer-fams');if(!id||!f)continue;f.innerHTML=UNITS[id].family_ids.map(x=>'<i style="color:'+FAMILY[x].color+'" title="'+FAMILY[x].name+'">'+pic44(x)+'</i>').join('');b.style.setProperty('--el44',FAMILY[UNITS[id].family_ids[0]].color);}return r;};}
// ---- Terrain : il occupe tout l'écran, sous l'en-tête. La zone utile tient entre l'en-tête et la jauge du Nexus.
{const old=layoutStage;layoutStage=function(...a){const z=$('battleZone'),st=$('stage'),r=old(...a),zw=z?.clientWidth,zh=z?.clientHeight;if(!zw||!zh)return r;
 const top=document.querySelector('.battle-top').offsetHeight-6,free=Math.max(120,zh-top-36,zh/1.265),w=Math.min(free*W/H,zw*W/(VIEW42.right-VIEW42.left)),h=w*H/W;
 st.style.width=w+'px';st.style.height=h+'px';st.style.left=(zw-w)/2+'px';st.style.top=Math.min(h*.158,Math.max(zh-h*1.115,top+(free-h)*.55))+'px' /* le décor dépasse de 16 % en haut, 12 % en bas */;z.style.setProperty('--stage-w',w+'px');z.style.setProperty('--hud44',top+6+'px');try{n32Layout();v31Resize();v32Dirty=true;}catch{}return r;};}
// ---- Bonus : ce qui avait un bouton permanent (étoiles, chances, revenus, augments) y trouve sa place.
{const old=shop40;shop40=function(...a){const r=old(...a),note=$('body344').querySelector('.quiet-note');if(modal344.classList.contains('hidden')||!note||!$('forge40'))return r;
 const prep=!game.waveActive,level=GALAXY.effectiveTier(game.shopTier||1,game.completedWaves),cost=GALAXY.upgradeCost(level),n=(game.chaosAugments||[]).length,box=document.createElement('div');
 box.innerHTML='<h3>Boutique'+(prep?'':'<small>'+ico43('lock')+'Étoiles entre deux vagues</small>')+'</h3>'+row43({id:'stars44',icon:pic44('soutien'),name:'Plus d’étoiles',sub:'Palier '+level+' sur 5',price:cost===null?'Max':'✦ '+cost,kind:'x',off:cost===null||!prep||game.gold<cost})+
  row43({id:'odds44',icon:ico43('synergy'),name:'Chances de tirage',sub:'Raretés et étoiles',price:'Voir',kind:'ad'})+row43({id:'income44',icon:ico43('gold'),name:'Revenus',sub:'Or gagné par vague',price:'Voir',kind:'ad'})+
  '<h3>En cours</h3>'+row43({id:'augs44',icon:ico43('augment'),name:'Augments',sub:n?n+' actif'+(n>1?'s':''):'Aucun pour l’instant',price:'Voir',kind:'ad',off:!n});
 note.before(...box.childNodes);
 $('stars44').onclick=()=>{upgradeShop();shop40();};$('odds44').onclick=()=>{closeShop40();$('sanctuaryBtn').click();};$('income44').onclick=()=>{closeShop40();incomeInfo.click();};$('augs44').onclick=augments44;return r;};}
function augments44(){const c=CHAOS.counts(game.chaosAugments||[]);show344('Augments',Object.entries(c).map(([id,n])=>{const a=CHAOS.AUGMENT[id];return '<article class="aug44" style="--p:'+a.color+'"><i>'+a.icon+'</i><span><b>'+a.title+(n>1?' ×'+n:'')+'</b><small>'+a.short_description+'</small></span></article>';}).join('')+'<button id="back44" data-foot>Retour</button>');$('back44').onclick=()=>shop40();}
// ---- Pause : position au classement.
document.querySelector('#pauseVeil .pause-card')?.querySelector('strong')?.after(rankChip40);
requestAnimationFrame(()=>{layoutStage();if(game){renderShop();paint44();}});
window.ElementalUi44={open:()=>open44.click(),fold:()=>fold44.click(),augments:augments44,get folded(){return $('battle').classList.contains('fold44');}};
// V44UI_RUNTIME_END
