// V44UI_RUNTIME_BEGIN
// V44 — écran de combat recomposé. Deux moments : entre deux vagues, le bas de l'écran sert à recruter ; pendant la vague, la
// boutique se replie, le terrain grandit et les trois sorts passent sous le pouce. Purement visuel : aucune règle, aucun prix.
const pic44=(id,s='')=>'<svg class="pic44" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'+s+'>'+(globalThis.ET43Icons?.[id]||'')+'</svg>';
const el44=(tag,id,html='')=>{const e=document.createElement(tag);e.id=id;if(tag==='button')e.type='button';e.innerHTML=html;return e;};
const bonus44=id=>'<img src="../art/engine/bonus/'+id+'.webp" alt="" decoding="async" draggable="false">';
// ---- Éléments et rôles : toujours le pictogramme et le nom, au même endroit, de la même couleur.
const ROLES44={degats:'Dégâts',controle:'Contrôle',soin:'Soin',tank:'Tank',soutien:'Soutien'},roles44=id=>globalThis.ET43Roles?.[id]||['degats'];
const fam1=(f,cls='')=>'<span class="fam1 '+cls+'" style="--f:'+FAMILY[f].color+'">'+pic44(f)+FAMILY[f].name+'</span>',role1=r=>'<span class="fam1 role1">'+pic44(r)+ROLES44[r]+'</span>';
const FAMID44=new Map(CATALOG.families.map(f=>[f.name,f.id]));
/** Remplace un texte « Écho · Crépuscule » par pictogrammes et noms, dans une fenêtre du combat. */
function tag44(root){const w=document.createTreeWalker(root,4),l=[];while(w.nextNode()){const n=w.currentNode,p=n.data.trim().split(' · ');if(p[0]&&p.every(x=>FAMID44.has(x))&&!n.parentElement.closest('.fam1,.fam-head,button[data-emblem342]'))l.push([n,p]);}for(const [n,p] of l){const s=document.createElement('span');s.className='fams1';s.innerHTML=p.map(x=>fam1(FAMID44.get(x))).join('');n.replaceWith(s);}}
// ---- Haut : nom de la vague, avancée, or, pause. Le terrain passe dessous.
const wave44=el44('b','wave44');wave44.setAttribute('aria-hidden','true');$('waveText').before(wave44);
const life44=el44('b','life44');life44.setAttribute('aria-hidden','true');$('sanctLife').append(life44);
// ---- Bas, entre deux vagues : réserve, cartes, puis une seule rangée d'actions.
const tools44=document.querySelector('.tools42'),dock44=el44('div','dock44'),open44=el44('button','open44','Boutique'),fold44=el44('button','fold44','Sorts');
open44.setAttribute('aria-label','Ouvrir la boutique et la réserve');fold44.setAttribute('aria-label','Afficher les sorts');
tools44.prepend($('rerollBtn'),defenseLock,aid344);tools44.append(fold44);
const go44=el44('button','go44');go44.onclick=()=>$('waveNowBtn').click();
{const side=el44('div','side44');side.append(ctlBar40,go44,open44);dock44.append(spellBar40,side);tools44.parentElement.append(dock44);}
// ---- Familles : la composition se lit d'un coup d'œil ; toucher ouvre le détail.
const fam44=el44('button','fam44');$('battleZone').append(fam44);fam44.onclick=()=>openSynergies();
let famKey44='';
function famPaint44(){const syn=currentSynergies(),counts=syn.family_counts||{},on=new Set((syn.active||[]).filter(x=>x.kind==='family').map(x=>x.trait_id)),list=Object.entries(counts).filter(([,n])=>n>0).sort((a,b)=>on.has(b[0])-on.has(a[0])||b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4),key=list.map(([f,n])=>f+n+on.has(f)).join();
 if(fam44.hidden!==!list.length)fam44.hidden=!list.length;if(key===famKey44)return;famKey44=key;fam44.innerHTML=list.map(([f,n])=>'<span class="'+(on.has(f)?'on':'')+'" style="--f:'+FAMILY[f].color+'">'+pic44(f)+'<em>'+FAMILY[f].name+'</em>'+n+'</span>').join('');
 fam44.setAttribute('aria-label','Familles : '+list.map(([f,n])=>FAMILY[f].name+' '+n+(on.has(f)?' actif':'')).join(', '));}
// La fiche d’un gardien remonte la pause et les éléments au-dessus d’elle (classe posée seulement quand elle s’ouvre ou se ferme).
{const c=$('coach'),sync=()=>$('battle').classList.toggle('coach44',!c.hidden&&!c.classList.contains('hidden'));new MutationObserver(sync).observe(c,{attributes:true,attributeFilter:['class','hidden']});sync();}
// ---- Boutique ou sorts : seul le joueur choisit. Une vague qui commence ou finit ne change jamais ce qu'il a sous les yeux.
let opened44=true;
function phase44(){if(!game)return;const wave=!!game.waveActive,b=$('battle'),fold=!opened44&&!game.finished,auto=ctl40.auto&&premiumNow40(),back=wave||(opened44&&auto),w=$('waveNowBtn'),go=!wave&&!auto&&!w.disabled;
 if(b.classList.contains('fold44')!==fold)b.classList.toggle('fold44',fold);if(fold44.hidden===back)fold44.hidden=!back;if(w.classList.contains('gone44')!==back)w.classList.toggle('gone44',back);
 if(go44.hidden===go)go44.hidden=!go;if(ctlBar40.classList.contains('gone44')!==go)ctlBar40.classList.toggle('gone44',go);put40(go44,w.dataset.l44||'Lancer');
 let n=0;for(const x of Object.values(game.spells40||{}))if(x.charges>0&&(x.readyAt||0)<=(game.clock||0))n++;attr40(fold44,'data-n44',String(n));}
open44.onclick=()=>{opened44=true;phase44();fold44.focus({preventScroll:true});};fold44.onclick=()=>{opened44=false;phase44();open44.focus({preventScroll:true});};
// ---- Libellés courts, écrits à côté des anciens pour ne pas se disputer le même texte.
function paint44(){if(!game)return;put40(wave44,$('waveText').textContent.replace(/\s*·\s*∞/,''));put40(life44,String(Math.max(0,Math.ceil(game.life))));
 const r=$('rerollBtn'),t=r.textContent,free=/gratuit/i.test(t),n=t.match(/×\s*(\d+)/)?.[1],cost=t.match(/(\d+)/)?.[1];attr40(r,'data-l44',free?'Gratuit'+(n>1?' ×'+n:''):(cost||'')+' ✦');
 attr40(defenseLock,'data-on44',String(!!game.shopLocked));
 v32Slots.forEach((m,i)=>{const u=game.board[i];if(m)m.classList.toggle('full44',!u||u.hp>=DEFENSE.maxHp(u,defenseSlots()[i])-.5&&!(u.shield>0));});
 const go=$('waveNowBtn');if(/^Lancer/.test(go.textContent))attr40(go,'data-l44',go.textContent.replace('Lancer',wave44.textContent));else go.removeAttribute('data-l44');
 for(const b of board.querySelectorAll('.slot-price351 b'))attr40(b,'data-l44',b.textContent.replace(/\D/g,''));
 famPaint44();own44();phase44();keepAug44();}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);paint44();return r;};}
{const old=redraw;redraw=function(...a){const r=old(...a);paint44();return r;};}
{const old=newGame;newGame=function(...a){opened44=true;famKey44='';return old(...a);};}
// ---- Cartes : éléments en pictogrammes, noms gardés pour les lecteurs d'écran (aria-label du bouton).
{const old=renderShop;renderShop=function(...a){const r=old(...a);if(!game)return r;for(const b of shop.querySelectorAll('[data-buy]')){const id=game.offers[Number(b.dataset.buy)],f=b.querySelector('.offer-fams');if(!id||!f)continue;f.innerHTML=UNITS[id].family_ids.map(x=>FAMILY[x].name).join(' · ');let e=b.querySelector('.el44');if(!e){e=document.createElement('span');e.className='el44';e.setAttribute('aria-hidden','true');f.after(e);}e.innerHTML=UNITS[id].family_ids.map(x=>fam1(x)).join('')+'<span class="fam1 role1">'+ROLES44[roles44(id)[0]]+'</span>';let q=b.querySelector('.type44');if(!q){q=document.createElement('i');q.className='type44';q.setAttribute('aria-hidden','true');b.append(q);}q.innerHTML=roles44(id).map(x=>pic44(x)).join('');let o=b.querySelector('.own44');if(!o){o=document.createElement('u');o.className='own44';o.setAttribute('aria-hidden','true');b.append(o);}b.style.setProperty('--el44',FAMILY[UNITS[id].family_ids[0]].color);}own44();return r;};}
/** Gardien déjà dans l’équipe (terrain ou réserve) : grand cadre d’or ; étiquette seulement si l’achat fusionne aussitôt. */
function own44(){const mine=new Set([...game.board,...game.bench].filter(Boolean).map(u=>u.type));for(const b of shop.querySelectorAll('[data-buy]')){const id=game.offers[Number(b.dataset.buy)],on=!!id&&mine.has(id);if(b.classList.contains('mine44')!==on)b.classList.toggle('mine44',on);const o=b.querySelector('.own44');if(o)attr40(o,'data-t44',b.classList.contains('pair342')?'×2 → '+b.dataset.pairRank+'★':b.classList.contains('autofuse')?'Fusion':'');}}
// ---- Terrain : il occupe tout l'écran, sous l'en-tête. La zone utile tient entre l'en-tête et la jauge du Nexus.
{const old=layoutStage;layoutStage=function(...a){const z=$('battleZone'),st=$('stage'),r=old(...a),zw=z?.clientWidth,zh=z?.clientHeight;if(!zw||!zh)return r;
 const top=document.querySelector('.battle-top').offsetHeight+12,free=Math.max(120,zh-top-36,zh/1.265),w=Math.min(free*W/H,zw*W/(VIEW42.right-VIEW42.left)),h=w*H/W;
 st.style.width=w+'px';st.style.height=h+'px';st.style.left=(zw-w)/2+'px';st.style.top=Math.min(h*.158,Math.max(zh-h*1.115,top+(free-h)*.55))+'px' /* le décor dépasse de 16 % en haut, 12 % en bas */;PERF41.measure?.();z.style.setProperty('--stage-w',w+'px');z.style.setProperty('--hud44',top-12+'px');try{n32Layout();v31Resize();v32Dirty=true;}catch{}return r;};}
// ---- Bonus : ce qui avait un bouton permanent (étoiles, chances, revenus, augments) y trouve sa place.
{const old=shop40;shop40=function(...a){const r=old(...a),note=$('body344').querySelector('.quiet-note');if(modal344.classList.contains('hidden')||!note||!$('forge40'))return r;
 const prep=!game.waveActive,level=GALAXY.effectiveTier(game.shopTier||1,game.completedWaves),cost=GALAXY.upgradeCost(level),n=(game.chaosAugments||[]).length,box=document.createElement('div');
 box.innerHTML='<h3>Boutique'+(prep?'':'<small>'+ico43('lock')+'Étoiles entre deux vagues</small>')+'</h3>'+row43({id:'stars44',icon:bonus44('stars'),art:true,name:'Plus d’étoiles',sub:'Palier '+level+' sur 5',price:cost===null?'Max':'✦ '+cost,kind:'x',off:cost===null||!prep||game.gold<cost})+
  row43({id:'odds44',icon:bonus44('odds'),art:true,name:'Chances de tirage',sub:'Raretés et étoiles',price:'Voir',kind:'ad'})+row43({id:'income44',icon:bonus44('income'),art:true,name:'Revenus',sub:'Or gagné par vague',price:'Voir',kind:'ad'})+
  '<h3>En cours</h3>'+row43({id:'augs44',icon:bonus44('powers'),art:true,name:'Augments',sub:n?n+' actif'+(n>1?'s':''):'Aucun pour l’instant',price:'Voir',kind:'ad',off:!n});
 note.before(...box.childNodes);
 $('stars44').onclick=()=>{upgradeShop();shop40();};$('odds44').onclick=()=>{closeShop40();$('sanctuaryBtn').click();};$('income44').onclick=()=>{closeShop40();incomeInfo.click();};$('augs44').onclick=augments44;return r;};}
const aug44=id=>'<img src="../art/engine/bonus/aug-'+id+'.webp" alt="" decoding="async" draggable="false">';
function augments44(){const c=CHAOS.counts(game.chaosAugments||[]);show344('Augments',Object.entries(c).map(([id,n])=>{const a=CHAOS.AUGMENT[id];return '<article class="aug44" style="--p:'+a.color+'"><i>'+aug44(id)+'</i><span><b>'+a.title+(n>1?' ×'+n:'')+'</b><small>'+a.short_description+'</small></span></article>';}).join('')+'<button id="back44" data-foot>Retour</button>');$('back44').onclick=()=>shop40();}
// ---- Fenêtres : éléments en clair partout ; la Forge dit d’emblée qu’un seul augment est gardé.
for(const id of ['roster-body','ficheBody','sanctuaryBody','body344']){const n=$(id);if(n){new MutationObserver(()=>tag44(n)).observe(n,{childList:true,subtree:true});}}
{const old=rosterList22;rosterList22=function(...a){const r=old(...a);for(const b of $('roster-body').querySelectorAll('[data-roster]')){const s=document.createElement('small');s.className='roles44';s.innerHTML=roles44(b.dataset.roster).map(role1).join('');b.querySelector('strong')?.after(s);}return r;};}
// ---- Synergies : une ligne par palier. La phrase d’explication n’apparaît qu’en affichage complet.
renderFamilyModal=function(){if(!game)return;const c=currentSynergies().family_counts||{},max=f=>f.tiers.at(-1).required_distinct,on=f=>(c[f.id]||0)>=f.tiers[0].required_distinct,list=[...CATALOG.families].sort((a,b)=>on(b)-on(a)||(c[b.id]||0)-(c[a.id]||0));let out='',rest=false;
 for(const f of list){const n=c[f.id]||0;if(!n&&!rest){rest=true;out+='<h3 class="syn44-rest">À découvrir</h3>';}
  out+='<article class="syn44'+(on(f)?' on':'')+'" data-family-card="'+f.id+'" style="--f:'+f.color+'"><header>'+pic44(f.id)+'<b>'+f.name+'</b><span>'+n+' / '+max(f)+'</span></header><p>'+(globalThis.ET43SynLead?.[f.id]||f.short_description)+'</p><ul>'+f.tiers.map(t=>{const k=t.required_distinct,x=globalThis.ET43Syn?.[f.id]?.find(q=>q[0]===k)?.[1]||v34Family(f,t);return '<li data-tier="'+k+'" class="'+(n>=k?'on':'')+'"><em>'+(n>=k?'✓':k)+'</em><span class="fx">'+x+'</span></li>';}).join('')+'</ul></article>';}
 $('familyBody').innerHTML=out;};
// ---- Choix d’un augment : toucher sélectionne, « Choisir » valide. Un appui involontaire en fin de vague ne décide plus de rien,
// et un choix en attente reste toujours à l’écran.
const take44=el44('button','take44','Choisir'),augFoot44=el44('div','augfoot44');let augPick44=null,augOpen44=0,augPass44=false;
$('augmentModal').querySelector('.aug-modal').append(augFoot44);augFoot44.append($('simple-augment-exit'),take44);
new MutationObserver(()=>{if(!$('augmentModal').classList.contains('hidden'))augOpen44=performance.now();}).observe($('augmentModal'),{attributes:true,attributeFilter:['class']});
const augCards44=()=>[...$('augmentBody').querySelectorAll('.chaos-choice [data-aug]')];
$('augmentBody').addEventListener('click',e=>{const b=e.target.closest('.chaos-choice [data-aug]');if(!b||augPass44)return;e.stopImmediatePropagation();e.preventDefault();if(e.isTrusted&&performance.now()-augOpen44<450)return;augPick44=b.dataset.aug;for(const x of augCards44()){const on=x===b;x.setAttribute('aria-pressed',String(on));x.closest('.chaos-choice').classList.toggle('pick44',on);}take44.disabled=false;},true);
take44.onclick=()=>{const b=augCards44().find(x=>x.dataset.aug===augPick44);if(!b)return;augPass44=true;try{b.click();}finally{augPass44=false;}};
{const old=renderAugmentModal;renderAugmentModal=function(...a){const r=old(...a),p=game?.augmentPending;if(p?.kind==='forge')$('augmentSub').textContent='Gardez-en 1 sur '+p.ids.length+' · '+p.price+' or';augPick44=null;const l=augCards44();take44.hidden=!l.length;take44.disabled=true;for(const b of l){b.setAttribute('aria-pressed','false');const i=b.querySelector('.simple-power-icon');if(i)i.innerHTML=aug44(b.dataset.aug);}return r;};}
function keepAug44(){if(!game?.augmentPending||game.finished||game.paused||!chaosActive()||!$('augmentModal').classList.contains('hidden')||document.querySelector('.modal-shade:not(.hidden)'))return;renderAugmentModal();$('augmentModal').classList.remove('hidden');}
// ---- Gardiens (pause) : filtres cumulables par élément et par rôle. Un filtre qui ne donnerait plus personne est grisé.
const sel44={families:[],roles:[]};
{const old=rosterList22;rosterList22=function(...a){const r=old(...a),body=$('roster-body'),bar=document.createElement('div');bar.className='filt44';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filtres');
 bar.innerHTML='<div>'+CATALOG.families.map(f=>'<button type="button" data-k="families" data-v="'+f.id+'">'+fam1(f.id)+'</button>').join('')+'</div><div>'+Object.keys(ROLES44).map(x=>'<button type="button" data-k="roles" data-v="'+x+'">'+role1(x)+'</button>').join('')+'</div><footer><span role="status"></span><button type="button" class="clear44">Effacer</button></footer>';body.prepend(bar);
 const cards=[...body.querySelectorAll('[data-roster]')],ok=(id,s)=>ET43Match(UNITS[id].family_ids,roles44(id),s),paint=()=>{let n=0;for(const c of cards){const v=ok(c.dataset.roster,sel44);c.hidden=!v;n+=v;}for(const g of body.querySelectorAll('.roster-grid')){const v=[...g.children].filter(c=>!c.hidden).length,h=g.previousElementSibling;g.hidden=!v;if(h?.matches('.r32-group')){h.hidden=!v;const c=h.querySelector('small');if(c)c.textContent=v;}}
  for(const b of bar.querySelectorAll('[data-k]')){const {k,v}=b.dataset,on=sel44[k].includes(v);b.setAttribute('aria-pressed',String(on));b.disabled=!on&&!cards.some(c=>ok(c.dataset.roster,{...sel44,[k]:[...sel44[k],v]}));}
  bar.querySelector('[role=status]').textContent=n+' gardien'+(n>1?'s':'');bar.querySelector('.clear44').hidden=!sel44.families.length&&!sel44.roles.length;};
 bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('clear44')){sel44.families=[];sel44.roles=[];}else{const {k,v}=b.dataset;sel44[k]=sel44[k].includes(v)?sel44[k].filter(x=>x!==v):[...sel44[k],v];}paint();};paint();return r;};}
// ---- Portail : halo et anneau lumineux, pour voir d’où viennent les ennemis.
{const B=boardDefinition,P=B.decor30?.portal,p=el44('i','portal44');p.setAttribute('aria-hidden','true');const K=P?B.imageSize[1]/B.imageSize[0]*(B.width/B.height):0,x=P?P.core[0]/B.imageSize[0]*100:PATH[0].x/W*100,y=P?((B.imageTop||0)+P.core[1]/B.imageSize[1]*K)*100:PATH[0].y/H*100,w=P?P.r/B.imageSize[0]*200:20;
 p.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%';board.before(p);}
// ---- Affichage complet ou simplifié (Paramètres › Affichage).
function detail44(v){const d=v||ET43Detail.value,h=document.documentElement;if(h.dataset.detail44===d)return;h.dataset.detail44=d;if(game){layoutStage();paint44();}}
addEventListener('storage',e=>{if(e.key===ET43Detail.KEY)detail44();});
// ---- Pause : plus de position au classement, elle n’aidait pas à jouer.
$('battleZone').append(rankChip40);rankChip40.style.display='none';detail44();
// ---- Fin de partie : une scène plein écran. Le Nexus éclate, la vague atteinte s’affiche en grand, l’équipe se rassemble, puis le bilan.
let best44=0;const bestNow44=()=>{try{return JSON.parse(localStorage.getItem('elemental-tower.journey.v1'))?.bestWave||0;}catch{return 0;}};
{const old=newGame;newGame=function(...a){best44=bestNow44();const o=$('endOverlay');o.classList.remove('epic44','skip44');$('battle').classList.remove('over44');return old(...a);};}
const epic44=el44('div','epic44');$('endOverlay').querySelector('.modal').prepend(epic44);
{const old=finish;finish=function(win,...a){const was=!!game?.finished,r=old(win,...a);if(!game?.finished||was)return r;const duel=typeof vs41!=='undefined'&&vs41?vs41.result:'',won=duel?duel==='victory':!!win,n=game.completedWaves||0,rec=!duel&&n>best44&&n>0,team=game.board.filter(Boolean).sort((x,y)=>y.rank-x.rank).slice(0,5),order=[3,1,0,2,4].filter(i=>i<team.length),m=runMetricsResult?.()||{},t=Math.round(game.clock||0),nf=x=>Math.round(x||0).toLocaleString('fr-FR');
 epic44.innerHTML='<i class="ray44"></i><i class="flash44"></i><i class="shards44">'+Array.from({length:14},(_,i)=>'<b style="--a:'+i*360/14+'deg;--d:'+(120+i%4*34)+'px;--s:'+(.6+i%3*.3)+'"></b>').join('')+'</i><h2>'+(won?'Victoire !':duel?'Défaite':'Le Nexus est tombé')+'</h2><div class="num44"><small>Vague</small><strong data-n="'+n+'">'+n+'</strong></div><p class="rec44'+(rec?' new':'')+'">'+(rec?'Nouveau record !':best44?'Votre record : vague '+best44:'')+'</p>'+
  (team.length?'<div class="team44">'+order.map(i=>'<span style="--k:'+i+'" class="'+(i?'':'mvp')+'">'+guardianSVG(team[i].rank,true,team[i].type)+'<em>'+'★'.repeat(team[i].rank)+'</em></span>').join('')+'</div>':'')+
  '<ul class="stat44"><li><b>'+nf(m.kills??game.kills)+'</b>Ennemis</li><li><b>'+nf(m.fusions??game.fusions)+'</b>Fusions</li><li><b>'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</b>Durée</li></ul>';
 const o=$('endOverlay');o.classList.toggle('won44',won);o.classList.add('epic44');$('battle').classList.add('over44');o.classList.remove('skip44');$('replayBtn').textContent='Continuer';
 const num=epic44.querySelector('strong'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('.reduce-motion');if(!calm&&n>1){const t0=performance.now()+450;num.textContent='1';const step=x=>{if(!num.isConnected)return;const k=o.classList.contains('skip44')?1:Math.min(1,Math.max(0,(x-t0)/900));num.textContent=String(Math.max(1,Math.round(n*(1-(1-k)**3))));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
 [[0,196,.5],[450,262,.35],[900,330,.35],[1350,rec||won?523:392,.7]].forEach(([d,h,l])=>setTimeout(()=>{if(game?.finished)createSound(h,l,'triangle',.05);},d));return r;};}
$('endOverlay').addEventListener('pointerdown',()=>$('endOverlay').classList.add('skip44'));
requestAnimationFrame(()=>{layoutStage();if(game){renderShop();paint44();}});
window.ElementalUi44={detail:detail44,open:()=>open44.click(),fold:()=>fold44.click(),augments:augments44,get folded(){return $('battle').classList.contains('fold44');}};
// V44UI_RUNTIME_END
