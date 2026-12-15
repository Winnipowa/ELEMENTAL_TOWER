// UX32_RUNTIME_BEGIN
// ---------------------------------------------------------------- V0.32 — CORRECTIFS D'INTERFACE ET DE PARTIE
// Couche d'affichage et de transaction : elle ne modifie ni les dégâts, ni le ciblage, ni les règles de fusion.

// ---- A1. Progression de vague qui ne recule jamais.
// Le dénominateur est figé au lancement (ennemis PRÉVUS). Les invocations du boss (summon30) et autres renforts marqués
// extra32 n'y entrent pas. Vague de boss invocateur : la barre suit les PV retirés au boss. Valeur affichée monotone.
function w32Extra(e){return !!(e&&(e.summon30||e.extra32));}
function w32Init(){if(!game)return null;const alive=(game.enemies||[]).filter(e=>e.hp>0&&!e.reached&&!w32Extra(e)).length;return game.w32={wave:game.wave,planned:Math.max(1,(game.spawn?.length||0)+alive),shown:0};}
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(game&&game.wave!==before)w32Init();return r;};}
/** État de la vague en cours : {frac, extras, boss, bossFrac, label} ; null hors vague. */
function w32State(){const g=game;if(!g?.waveActive)return null;const w=g.w32?.wave===g.wave?g.w32:w32Init();
 const alive=g.enemies.filter(e=>e.hp>0&&!e.reached),extras=alive.filter(w32Extra).length,b=g.boss30;let frac,bossFrac=null;
 if(b){const boss=b.id==null?null:g.enemies.find(e=>e.id===b.id);bossFrac=b.id==null?0:(!boss||boss.hp<=0||boss.reached)?1:1-boss.hp/Math.max(1,boss.maxHp);frac=bossFrac;}
 else frac=1-((g.spawn?.length||0)+alive.filter(e=>!w32Extra(e)).length)/w.planned;
 frac=Math.max(0,Math.min(1,frac));if(extras>0)frac=Math.min(frac,.98);// la vague n'est pas finie tant qu'il reste des renforts
 w.shown=Math.max(w.shown,frac);
 const label=b?(bossFrac<1?'Boss '+Math.round(w.shown*100)+' %'+(extras?' · '+extras+' invocation'+(extras>1?'s':''):''):extras?'Boss vaincu · '+extras+' invocation'+(extras>1?'s':'')+' restante'+(extras>1?'s':''):'Boss vaincu'):(extras?extras+' renfort'+(extras>1?'s':''):'');
 return {frac:w.shown,extras,boss:!!b,bossFrac,label};}
let w32Old=false;try{w32Old=new URLSearchParams(location.search).get('ux32wave')==='ancien';}catch{}
function w32Paint(){if(!game||w32Old)return;const hud=$('waveHud'),fill=$('healthFill'),track=$('hudTrack');if(!hud||!fill)return;let tag=$('wave32Tag');
 const s=w32State();if(!s){tag?.classList.add('hidden');track?.classList.remove('boss32');return;}
 const pct=Math.round(s.frac*1000)/10;fill.style.width=pct+'%';track.setAttribute('aria-valuenow',Math.round(pct));track.setAttribute('aria-label',s.boss?'Vague de boss : PV retirés au boss':'Progression de la vague');track.classList.toggle('boss32',s.boss);
 if(!tag){tag=document.createElement('em');tag.id='wave32Tag';tag.className='wave32-tag';hud.appendChild(tag);}
 tag.textContent=s.label;tag.classList.toggle('hidden',!s.label);}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);try{w32Paint();}catch(e){console.warn(e);}return r;};}
// ---- A2. Acheter 2 copies et fusionner, même sans case libre.
// Cas : réserve pleine, deux offres identiques de rang r en boutique, un gardien de rang r+1 déjà possédé.
// r + r → r+1, puis r+1 + r+1 → r+2 : le résultat occupe la case du gardien existant, aucune case temporaire.
// Un appui sur l'une des 2 copies suffit (pas de fenêtre de confirmation). Transaction atomique : tout est revalidé
// juste avant d'appliquer ; l'or n'est dépensé que si TOUT est valide.
function p32Rank(i){return chaosActive()&&typeof galaxyRank==='function'?galaxyRank(i):1;}
function p32Price(type,rank){return chaosActive()&&GALAXY?.offerPrice?GALAXY.offerPrice(UNITS[type].price,rank):UNITS[type].price;}
/** L'achat simple d'une offre est-il possible (case libre ou fusion directe prévue par le moteur) ? */
function p32SingleOk(index){const g=game,type=g.offers[index];if(!type)return false;if(g.bench.some(u=>!u))return true;
 if(chaosActive())return typeof fusionTarget22==='function'&&!!fusionTarget22(type,p32Rank(index));
 return !!(V013.auto_fuse_when_bench_full&&R.autoFuseTarget(type,g.bench,g.board,g.waveActive,MAX_RANK));}
/** Plan d'achat groupé pour l'offre index, ou {error} expliquant pourquoi il est impossible, ou null s'il n'y a pas de paire. */
function p32Plan(index){const g=game;if(!g||g.finished)return null;const type=g.offers[index];if(!type)return null;const r=p32Rank(index);
 const k=g.offers.findIndex((t,j)=>j!==index&&t===type&&p32Rank(j)===r);if(k<0)return null;
 if(r+2>MAX_RANK)return {error:'Rang maximal atteint : '+UNITS[type].name+' ne peut pas dépasser '+MAX_RANK+'★.',type,rank:r,offers:[index,k]};
 const want=r+1,cost=p32Price(type,r)*2,kinds=g.waveActive?['bench']:['board','bench'];let target=null,blocked=null;
 for(const kind of ['board','bench'])g[kind].forEach((u,i)=>{if(target||!u||u.type!==type||u.rank!==want)return;if(!kinds.includes(kind)){blocked=blocked||'Ton '+UNITS[type].name+' '+want+'★ est sur le plateau : fusion possible entre les vagues.';return;}
  if(want>=MAX_RANK){blocked='Rang maximal atteint.';return;}if(!fusionCheck({type,rank:want},u).ok){blocked='Fusion indisponible pour le moment.';return;}target={kind,i,id:u.id};});
 if(!target)return blocked?{error:blocked,type,rank:r,offers:[index,k]}:null;
 return {type,rank:r,offers:[index,k],target,result:want+1,cost,enough:g.gold>=cost,missing:Math.max(0,cost-g.gold)};}
function p32Same(a,b){return !!a&&!!b&&!a.error&&!b.error&&a.type===b.type&&a.rank===b.rank&&a.offers.join()===b.offers.join()&&a.target.kind===b.target.kind&&a.target.i===b.target.i&&a.target.id===b.target.id&&a.cost===b.cost;}
/** Applique le plan (revalidé). Retourne true si la transaction a eu lieu, false sinon (aucun changement). */
function p32Apply(plan){const g=game;if(!g||g.finished||(typeof pauseBlock==='function'&&pauseBlock())||g.augmentPending)return false;
 const now=p32Plan(plan.offers[0]);if(!p32Same(plan,now)||!now.enough){toast(now?.enough===false?'Il manque '+now.missing+' or.':'La boutique ou ton équipe a changé : achat annulé.');return false;}
 const u=g[now.target.kind][now.target.i];if(!u||u.id!==now.target.id||u.rank!==now.rank+1)return false;
 const keep=typeof defenseSlot==='function'&&u.hp!=null?(()=>{const cap=DEFENSE.maxHp(u,defenseSlot(u));return {hp:(u.hp??cap)/cap,shield:(u.shield||0)/cap};})():null;
 // --- point de non-retour : tout est valide, on applique d'un bloc.
 const before=g.gold;g.gold-=now.cost;for(const j of now.offers){g.offers[j]=null;if(g.offerRanks)g.offerRanks[j]=1;}g.preview=null;
 u.rank=now.result;u.cd=0;u.invested=(u.invested??UNITS[now.type].price*2**(now.rank))+now.cost;g.fusions=(g.fusions||0)+2;g.highest=Math.max(g.highest||1,u.rank);
 if(keep){const cap=DEFENSE.maxHp(u,defenseSlot(u));u.hp=cap*keep.hp;u.shield=cap*keep.shield;}
 track('unit_bought',{guardian_id:now.type,rank:now.rank,price:now.cost/2,pair_fusion:true});track('unit_bought',{guardian_id:now.type,rank:now.rank,price:now.cost/2,pair_fusion:true});
 onFusion(now.type,now.rank+1);onFusion(now.type,now.result);
 if(chaosActive()&&typeof addMetric==='function')addMetric('goldSpent',now.cost);else if(typeof goldTransaction==='function')goldTransaction(before);
 if(!g.waveActive&&!g.prep&&g.board.some(Boolean)&&chaosActive())g.prep=18;
 if(now.target.kind==='board'&&typeof effect==='function')effect('★'.repeat(u.rank),SLOTS[now.target.i]);
 redraw();updateHUD();if(chaosActive()&&typeof chaosSave==='function')chaosSave();toast(UNITS[now.type].name+' passe '+u.rank+'★ !');return true;}
{const old=buyOffer;buyOffer=function(index,...a){if(!game||game.finished||!game.offers?.[index]||p32SingleOk(index))return old(index,...a);
 const plan=p32Plan(index);if(!plan)return old(index,...a);// refus habituel du moteur (message existant)
 if(typeof pauseBlock==='function'&&pauseBlock())return;
 // Pas de fenêtre : un appui sur l'une des 2 copies achète les deux et fusionne. Refus = court message temporaire.
 if(plan.error){toast(plan.error);return;}if(!plan.enough){toast('Pas assez d’or · il faut '+plan.cost+' or pour les 2 copies.');return;}p32Apply(plan);};}
// ---- C3. Fiche générique des Augments conditionnels : statut, action immédiate, effet en une phrase, conditions, détails.
// Un fournisseur par Augment renvoie ses conditions calculées par le moteur. Types de condition gérés :
//  family {label, have, need}   palier/tier {label, family, have, need}   rank {label, star, have, need}
//  placement {label, ok, hint}   suspended {label, ok, hint}
const C32={providers:{}};
function c32Register(id,fn){C32.providers[id]=fn;}
const c32Plural=(n,one,many)=>n+' '+(n>1?many:one);
/** Ligne lisible d'une condition : {ok, label, value, text, action}. */
function c32Row(c){const miss=Math.max(0,(c.need??0)-(c.have??0));
 if(c.kind==='family'){const ok=miss===0;return {ok,kind:c.kind,label:c.label,color:c.color,value:c.have+'/'+c.need,text:ok?'Condition remplie.':'Encore '+c32Plural(miss,'gardien nécessaire.','gardiens nécessaires.'),verb:'ajoute',obj:c32Plural(miss,'gardien '+c.label+' distinct','gardiens '+c.label+' distincts'),action:ok?'':'ajoute '+c32Plural(miss,'gardien '+c.label+' distinct','gardiens '+c.label+' distincts')};}
 if(c.kind==='tier'){const ok=(c.have??0)>=(c.need??0);return {ok,kind:c.kind,label:c.label,color:c.color,value:'palier '+(c.have??0)+'/'+c.need,text:ok?'Palier atteint.':'Palier '+c.need+' requis.',verb:'atteins',obj:'le palier '+c.need+' de '+c.label,action:ok?'':'atteins le palier '+c.need+' de '+c.label};}
 if(c.kind==='rank'){const ok=miss===0;return {ok,kind:c.kind,label:c.label,value:c.have+'/'+c.need,text:ok?'Condition remplie.':'Encore '+c32Plural(miss,'gardien','gardiens')+' au rang '+c.star+'★.',verb:'monte',obj:c32Plural(miss,'gardien','gardiens')+' au rang '+c.star+'★',action:ok?'':'monte '+c32Plural(miss,'gardien','gardiens')+' au rang '+c.star+'★'};}
 if(c.kind==='placement'||c.kind==='suspended'){const ok=!!c.ok;return {ok,kind:c.kind,label:c.label,value:ok?'✓':'✗',text:ok?'Condition remplie.':c.hint||'',action:ok?'':c.hint||''};}
 return {ok:!!c.ok,kind:c.kind,label:c.label||'',value:'',text:c.hint||'',action:c.hint||''};}
/** État complet : {status:'active'|'inactive'|'suspended', action, rows}. null si l'Augment n'est pas conditionnel. */
function c32State(id){const fn=C32.providers[id];if(!fn||!game)return null;const conds=fn()||[],rows=conds.map(c32Row),failing=rows.filter(r=>!r.ok);
 const blocking=failing.filter(r=>r.kind!=='suspended'),status=!failing.length?'active':blocking.length?'inactive':'suspended';
 const and=a=>a.length>1?a.slice(0,-1).join(', ')+' et '+a.at(-1):a[0]||'';let action='';if(blocking.length){const groups=[];for(const r of blocking){const last=groups.at(-1);if(r.verb&&last?.verb===r.verb)last.objs.push(r.obj);else groups.push(r.verb?{verb:r.verb,objs:[r.obj]}:{text:r.action});}const parts=groups.map(g=>g.verb?g.verb+' '+and(g.objs):g.text).filter(Boolean),phrase=parts.length>1?parts.slice(0,-1).join(', ')+' et '+parts.at(-1):parts[0]||'';const ph=phrase.replace(/[.\s]+$/,'');action=ph.charAt(0).toUpperCase()+ph.slice(1)+(blocking.every(r=>r.kind==='placement')?'.':' pour activer cet Augment.');}
 else if(failing.length)action=failing.map(r=>r.action).filter(Boolean).join(' ');
 return {status,action,rows};}
// Fournisseur des Augments de fusion : comptes de gardiens DISTINCTS calculés par le moteur (ceux qu'utilise l'effet).
for(const f of (window.ElementalFusions31?.FUSIONS||[]))c32Register(f.id,()=>{const counts=f31Counts(),need=F31.RULES.minPerFamily;
 const rows=f.families.map(x=>({kind:'family',label:CATALOG.family[x]?.name||x,color:FAMILY[x]?.color,have:counts[x]||0,need}));
 if(f31Off)rows.push({kind:'suspended',label:'Fusions',ok:false,hint:'Les Augments de fusion sont désactivés pour cette partie (réglage de test).'});return rows;});
const c32Esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/** Texte court pour les cartes et boutons : « Active » ou « Inactive · Il manque 1 gardien Givre ». */
function c32Short(id){const st=c32State(id);if(!st)return '';if(st.status==='active')return 'Active';const r=st.rows.find(x=>!x.ok);
 if(st.status==='suspended')return 'Suspendue';if(r?.kind==='family'){const n=Math.max(0,r.value.split('/')[1]-r.value.split('/')[0]);return 'Inactive · Il manque '+c32Plural(n,'gardien '+r.label,'gardiens '+r.label);}return 'Inactive · '+(r?.text||'');}
function c32Close(){const el=document.getElementById('cond32');if(!el)return;el.remove();c32Return?.isConnected&&c32Return.focus();}
let c32Return=null;
/** Ouvre la fiche de l'Augment id (fusion ou tout Augment ayant un fournisseur de conditions). */
function c32Open(id){const st=c32State(id);if(!st)return false;const f=F31?.BY_ID?.[id],a=CHAOS?.AUGMENT?.[id]||{},title=f?.title||a.title||id,icon=f?.icon||a.icon||'✦',short=f?.short||a.short_description||'',details=f?.details||[],kindLabel=f?'Fusion '+f.families.map(x=>CATALOG.family[x]?.name||x).join(' + '):'';
 if(typeof closeClarity==='function')closeClarity();c32Close();c32Return=document.activeElement;
 const pill={active:'ACTIF',inactive:'INACTIF',suspended:'SUSPENDU'}[st.status];
 const el=document.createElement('div');el.id='cond32';el.className='cond32 '+st.status;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','cond32-title');
 el.innerHTML='<div class="cond32-card" style="--ink:'+(f?.color||'#ffe08a')+'"><header><span class="cond32-icon" aria-hidden="true">'+c32Esc(icon)+'</span><div><h3 id="cond32-title">'+c32Esc(title)+'</h3>'+(kindLabel?'<small>'+c32Esc(kindLabel)+'</small>':'')+'</div><b class="cond32-pill">'+pill+'</b></header>'+
  '<div class="cond32-body">'+
  (st.status==='active'?'<p class="cond32-action ok">Effet actif : toutes les conditions sont remplies.</p>':'<p class="cond32-action">'+c32Esc(st.action)+'</p>')+
  '<p class="cond32-effect"><small>Effet</small>'+c32Esc(short)+'</p>'+
  '<ul class="cond32-conds" aria-label="Conditions">'+st.rows.map(r=>'<li class="'+(r.ok?'ok':'no')+'"><i aria-hidden="true">'+(r.ok?'✓':'✗')+'</i><span><b'+(r.color?' style="color:'+r.color+'"':'')+'>'+c32Esc(r.label)+'</b> : '+c32Esc(r.value)+' — '+c32Esc(r.text)+'</span></li>').join('')+'</ul>'+
  (details.length||f?.description?'<details class="cond32-details"><summary>Détails</summary><dl>'+(f?.description?'<dt>Fonctionnement</dt><dd>'+c32Esc(f.description)+'</dd>':'')+details.map(d=>'<dt>'+c32Esc(d.label)+'</dt><dd>'+c32Esc(d.text)+'</dd>').join('')+'</dl></details>':'')+
  '</div><button type="button" class="cond32-close">Retour</button></div>';
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.cond32-close'))c32Close();});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();c32Close();}});
 document.body.appendChild(el);el.querySelector('.cond32-close').focus();return true;}
// ======================================================================= LOT 2 — LISIBILITÉ DES COMBATS
// ---- B1. Barres de PV, bouclier et mana toujours au-dessus des effets.
// Le moteur continue d'écrire dans ses propres barres (dans le calque des gardiens, sous les effets) ; un calque miroir
// #vitals32, placé AU-DESSUS des effets de sorts (canevas Painted Spells, effets de familles et de combat), en recopie
// l'état à chaque image. Les barres d'origine sont masquées visuellement. Aucune règle de combat n'est touchée.
let L32off=false;try{L32off=new URLSearchParams(location.search).get('ux32lot2')==='off';}catch{}
const v32Layer=document.createElement('div');v32Layer.id='vitals32';v32Layer.className='vitals32';v32Layer.setAttribute('aria-hidden','true');$('stage')?.appendChild(v32Layer);
// Chaque barre est reproduite à sa position mesurée à l'écran, avec ses couleurs calculées : aucune classe du plateau
// n'est réutilisée (les sélecteurs « .board-slot » du jeu et des tests ne voient que les vrais emplacements).
// Performance (V0.33, mesurée) : la géométrie (positions, tailles, couleurs) n'est lue qu'au changement de disposition
// (redessin, redimensionnement, nouveau gardien) ; à chaque image, seules les LARGEURS en % sont recopiées depuis les styles
// écrits par le moteur, sans aucune lecture de mise en page (plus de recalcul forcé pendant les combats chargés).
const V32_PARTS=['.tower-health','.tower-health>i','.tower-health>b','.mana-meter','.mana-meter>i'];
const V32_STYLE=['backgroundColor','backgroundImage','borderRadius','boxShadow','outline','border','opacity'];
const v32Slots=[];let v32Dirty=true;
function v32Geom(){if(!game||L32off)return;const S=v32Layer.getBoundingClientRect();if(!S.width)return;v32Dirty=false;
 board.querySelectorAll('.board-slot[data-drop^="board:"]').forEach(node=>{const i=+node.dataset.drop.split(':')[1],src=node.querySelector('.tower-vitals');let m=v32Slots[i];
  if(!m){m=document.createElement('div');m.className='v32-slot';m.dataset.mirror=i;m.innerHTML='<i class="v32-p v32-p0"><i class="v32-p v32-p1"></i><i class="v32-p v32-p2"></i></i><i class="v32-p v32-p3"><i class="v32-p v32-p4"></i></i>';v32Layer.appendChild(m);v32Slots[i]=m;}
  m.dataset.uid=game.board[i]?.id??'';if(!src||!game.board[i]){m.hidden=true;return;}m.hidden=false;
  const p0=m.querySelector('.v32-p0'),p3=m.querySelector('.v32-p3'),parts=[p0,m.querySelector('.v32-p1'),m.querySelector('.v32-p2'),p3,m.querySelector('.v32-p4')];
  V32_PARTS.forEach((sel,k)=>{const e=src.querySelector(sel),d=parts[k];if(!e){d.style.display='none';return;}const r=e.getBoundingClientRect(),cs=getComputedStyle(e);d.style.display='block';for(const p of V32_STYLE)d.style[p]=cs[p];
   const host=k===1||k===2?p0:k===4?p3:null,H=host?(k===4?src.querySelector('.mana-meter'):src.querySelector('.tower-health')).getBoundingClientRect():S;
   d.style.left=(r.left-H.left)+'px';d.style.top=(r.top-H.top)+'px';d.style.height=r.height+'px';if(k===0||k===3)d.style.width=r.width+'px';});});
 for(const m of v32Slots)if(m&&!board.querySelector('.board-slot[data-drop="board:'+m.dataset.mirror+'"]'))m.hidden=true;}
function v32Sync(){if(!game||L32off){v32Layer.hidden=true;return;}v32Layer.hidden=false;if(v32Dirty)v32Geom();
 for(const m of v32Slots){if(!m||m.hidden)continue;const i=+m.dataset.mirror,u=game.board[i];if(!u||String(u.id)!==m.dataset.uid){v32Dirty=true;continue;}
  const node=board.querySelector('.board-slot[data-drop="board:'+i+'"]'),src=node?.querySelector('.tower-vitals');if(!src){v32Dirty=true;continue;}
  const hp=src.querySelector('.tower-health'),mn=src.querySelector('.mana-meter'),p=m.firstElementChild,q=m.lastElementChild;
  if(hp){const w1=hp.children[0]?.style.width||'',w2=hp.children[1]?.style.width||'';if(p.children[0].style.width!==w1)p.children[0].style.width=w1;if(p.children[1].style.width!==w2)p.children[1].style.width=w2;const left=hp.children[1]?.style.left||'0%';if(p.children[1].style.left!==left)p.children[1].style.left=left;if(m.title!==hp.title)m.title=hp.title;}
  if(mn){const v=mn.style.getPropertyValue('--mana')||'0%';if(q.firstElementChild.style.width!==v)q.firstElementChild.style.width=v;}}}
{const ro=new ResizeObserver(()=>{v32Dirty=true;});ro.observe(v32Layer);}
if(!L32off)document.documentElement.classList.add('vitals32-on');

// ---- B2. Profondeur des monstres : le plus avancé sur le chemin est dessiné devant ceux qui le suivent.
// Ordre stable : progression réelle sur la trajectoire (pathFraction), puis identifiant (le plus ancien devant).
// Visuel seulement : ni le ciblage ni les déplacements ne sont modifiés.
function e32Depth(){if(!game||L32off)return;const list=game.enemies.filter(e=>e.hp>0&&!e.reached).map(e=>({e,f:Math.round(pathFraction(e)*20000)})).sort((a,b)=>b.f-a.f||a.e.id-b.e.id),n=list.length;
 list.forEach(({e},k)=>{const node=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!node)return;const z=String(10+n-k);if(node.style.zIndex!==z)node.style.zIndex=z;attr40(node,'data-depth32',k);});}
{const old=renderEnemies;renderEnemies=function(...a){const r=old(...a);try{e32Depth();}catch(err){console.warn(err);}return r;};}

// ---- C1 + C2. Zone protégée du Nexus, âme toujours visible, panneaux du bas sans chevauchement.
// À partir de la position réelle du Nexus : pouvoirs d'Augments à gauche, âme juste à gauche du Nexus, familles à droite
// en deux colonnes compactes. Les calques d'effets sont atténués (pas supprimés) au-dessus du Nexus.
const N32={guard:0,nexus:null};
function n32Px(el,prop,val){el.style.setProperty(prop,val,'important');}
function n32Layout(){const z=$('battleZone'),st=$('stage');if(!z||!st||!game||L32off)return;const Z=z.getBoundingClientRect(),S=st.getBoundingClientRect();if(!S.width||!Z.width)return;
 const M=MAP15.sanctuary,nx=S.left-Z.left+S.width*M.x/W,ny=S.top-Z.top+S.height*M.y/H,G=Math.max(32,S.width*.105),life=$('sanctLife'),L=life&&life.parentElement===z?life.getBoundingClientRect().height:0;N32.guard=G;N32.nexus={x:nx,y:ny};
 const soul=document.getElementById('player-soul');let soulLeft=nx-G;
 if(soul){const sw=soul.offsetWidth||34,sh=soul.offsetHeight||40,cx=nx-G-sw/2;soulLeft=cx-sw/2;n32Px(soul,'left',(cx-(S.left-Z.left))+'px');n32Px(soul,'top',(Z.height-L-2-(S.top-Z.top))+'px');soul.classList.add('soul32');}
 const powers=document.getElementById('run-powers');const side=z.querySelector('.side344');if(side){for(const [id,hide,width,left,right] of [['run-powers','hide-augments344','41%','5px','auto'],['defense-synergies','hide-families344','53%','auto','5px']]){const el=document.getElementById(id);if(!el)continue;for(const [prop,val] of Object.entries({display:z.classList.contains(hide)?'none':'grid',width,'max-width':width,left,right,bottom:(L+33)+'px',top:'auto','max-height':'38%','overflow-y':'auto','grid-template-columns':id==='defense-synergies'?'repeat(2,minmax(0,1fr))':'repeat(5,minmax(0,1fr))'}))n32Px(el,prop,val);if(id==='defense-synergies')el.classList.add('fam32');}}else if(powers){n32Px(powers,'left','6px');n32Px(powers,'right','auto');n32Px(powers,'width',Math.max(50,soulLeft-10)+'px');n32Px(powers,'max-width',Math.max(50,soulLeft-10)+'px');n32Px(powers,'bottom',(L+3)+'px');n32Px(powers,'top','auto');}
 const fam=document.getElementById('defense-synergies');if(!side&&fam&&fam.parentElement===z){n32Px(fam,'display','grid');n32Px(fam,'right','6px');n32Px(fam,'width','auto');n32Px(fam,'bottom',(L+3)+'px');n32Px(fam,'overflow-y','hidden');fam.classList.add('fam32');
  // Plusieurs dispositions possibles, toutes à droite de la zone protégée ; on garde la première où toutes les familles
  // tiennent SANS défilement et sous les gardiens situés au-dessus (jamais de gardien masqué).
  const lifeTop=Z.bottom-L-3,full=Z.width-6-(nx+G),units=[...board.querySelectorAll('.board-slot .unit-name,.board-slot .item-unit')].map(n=>n.getBoundingClientRect()).filter(r=>r.width);
  const ceilFor=(l,r)=>units.reduce((c,u)=>u.right>l&&u.left<r&&u.bottom<lifeTop?Math.max(c,u.bottom):c,Z.top);
  const narrow=Math.min(full,150),thin=Math.min(full,78),maxH=Z.height*.45,pick={score:-1e9};
  const tries=[[full,2,0],[full,3,0],[full,4,0],[full,3,1],[full,4,1],[narrow,2,0],[narrow,2,1],[thin,1,1],[thin,1,0]];
  for(const [w,cols,tight] of tries){fam.classList.toggle('fam32-tight',!!tight);const left=Z.width-6-w;n32Px(fam,'left',left+'px');n32Px(fam,'max-width',w+'px');n32Px(fam,'max-height','none');n32Px(fam,'grid-template-columns','repeat('+cols+',minmax(0,1fr))');
   const need=fam.scrollHeight,avail=Math.min(maxH,lifeTop-ceilFor(Z.left+left,Z.right-6)-4),score=avail-need;if(score>pick.score)Object.assign(pick,{score,w,cols,tight:!!tight,left,avail});if(score>=0)break;}
  fam.classList.toggle('fam32-tight',pick.tight);n32Px(fam,'left',pick.left+'px');n32Px(fam,'max-width',pick.w+'px');n32Px(fam,'grid-template-columns','repeat('+pick.cols+',minmax(0,1fr))');fam.dataset.cols32=pick.cols;
  n32Px(fam,'max-height',Math.max(24,pick.avail)+'px');if(pick.score<0)n32Px(fam,'overflow-y','auto');}
 // Atténuation des effets au-dessus du Nexus (masque radial, ~30 % d'opacité dans la zone protégée).
 const R=G*.95;for(const el of [document.querySelector('.vfx31-front'),document.querySelector('.vfx31-back'),$('fx'),$('family30-fx')]){if(!el)continue;const B=el.getBoundingClientRect();if(!B.width)continue;const x=nx+Z.left-B.left,y=ny+Z.top-B.top,mask='radial-gradient(circle at '+x.toFixed(1)+'px '+y.toFixed(1)+'px, rgba(0,0,0,.3) 0, rgba(0,0,0,.3) '+R.toFixed(1)+'px, #000 '+(R+16).toFixed(1)+'px)';if(el.style.maskImage!==mask){el.style.maskImage=mask;el.style.webkitMaskImage=mask;}}}
{const old=layoutStage;layoutStage=function(...a){const r=old(...a);try{n32Layout();v32Dirty=true;}catch(e){console.warn(e);}return r;};}
{const old=soulPaint;soulPaint=function(...a){const r=old(...a);try{n32Layout();}catch(e){}return r;};}
{const old=redraw;redraw=function(...a){const r=old(...a);try{n32Layout();v32Dirty=true;v32Sync();}catch(e){console.warn(e);}return r;};}
{const ro=new ResizeObserver(()=>{try{n32Layout();}catch(e){}});const z=$('battleZone');if(z)ro.observe(z);const f=document.getElementById('defense-synergies');if(f)ro.observe(f);}
// Synchronisation à chaque image (léger : 8 emplacements au plus).
{function tick(){requestAnimationFrame(tick);if(!game||$('battle')?.classList.contains('hidden'))return;try{v32Sync();}catch(e){}}requestAnimationFrame(tick);}

// ---- C4. Liste des gardiens en pause : en-tête fixe, liste défilante, bouton du bas toujours visible, tri stable.
// Tri : déployés, puis en réserve, puis débloqués, puis à découvrir ; dans chaque groupe rang décroissant, rareté
// décroissante, nom (ordre alphabétique français).
function r32Rows(){const owned=new Map();const note=(u,where)=>{if(!u)return;const o=owned.get(u.type)||{rank:0,where:null};o.rank=Math.max(o.rank,u.rank);o.where=o.where==='board'?'board':where;owned.set(u.type,o);};
 game.board.forEach(u=>note(u,'board'));game.bench.forEach(u=>note(u,'bench'));const rar=SANC.rarities.map(r=>r.id);
 return CATALOG.guardians.map(g=>{const o=owned.get(g.id),group=o?.where==='board'?0:o?1:game.unlocked.includes(g.id)?2:3;return {g,o,group,rank:o?.rank||0,rarity:rar.indexOf(g.rarity)};})
  .sort((a,b)=>a.group-b.group||b.rank-a.rank||b.rarity-a.rarity||a.g.name.localeCompare(b.g.name,'fr'));}
const R32_GROUPS=['Déployés','En réserve','Collection','À découvrir'];
function r32Shell(){const sec=roster22.querySelector('section');if(sec.dataset.r32)return;sec.dataset.r32='1';sec.classList.add('roster32');const head=sec.querySelector('header');
 head.innerHTML='<h2>Gardiens</h2><p class="r32-sub">Déployés d’abord · rang · rareté · nom</p>';const foot=document.createElement('footer');foot.className='r32-foot';foot.appendChild($('roster-close'));sec.appendChild(foot);}
const r32Old=rosterList22;rosterList22=function(){if(L32off)return r32Old();r32Shell();const body=$('roster-body'),rows=r32Rows();let html='',last=-1;
 for(const r of rows){if(r.group!==last){if(last>=0)html+='</div>';html+='<h3 class="r32-group">'+R32_GROUPS[r.group]+' <small>'+rows.filter(x=>x.group===r.group).length+'</small></h3><div class="roster-grid">';last=r.group;}
  const tag=r.o?(r.o.where==='board'?'Déployé':'Réserve')+' · '+r.o.rank+'★':'';
  html+='<button data-roster="'+r.g.id+'" class="r32-g'+r.group+'">'+guardianSVG(Math.max(1,r.rank),true,r.g.id)+'<strong>'+r.g.name+'</strong><small>'+familyNames(r.g.id)+'</small><small>'+SANC.rarities.find(x=>x.id===r.g.rarity)?.name+(r.group===3?' · À découvrir':'')+'</small>'+(tag?'<em class="r32-tag">'+tag+'</em>':'')+'</button>';}
 body.innerHTML=html+(last>=0?'</div>':'');body.scrollTop=0;};
{const btn=$('galaxy-sanctuary');if(btn)btn.onclick=()=>{rosterList22();roster22.classList.remove('hidden');$('roster-body').scrollTop=0;roster22.querySelector('section').scrollTop=0;($('roster-body').querySelector('button')||$('roster-close')).focus({preventScroll:true});};}
window.Cond32={register:c32Register,state:c32State,short:c32Short,open:c32Open,close:c32Close,row:c32Row};
window.ElementalUx32Debug={wave:()=>w32State(),layout:()=>{n32Layout();return {...N32};},vitalsSync:()=>{v32Dirty=true;v32Sync();},depth:e32Depth,rosterRows:()=>r32Rows().map(r=>({id:r.g.id,group:r.group,rank:r.rank,rarity:r.rarity})),pairPlan:p32Plan,pairApply:p32Apply,singleOk:p32SingleOk};
// UX32_RUNTIME_END
