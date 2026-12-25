// FAMILY30_RUNTIME_BEGIN — V0.30 : identités des huit familles (Sylve inchangée).
// Règles et valeurs : meta/engine/family-mechanics.js (ElementalFamilies30). Documentation : docs/V030-FAMILLES.md.
// Mode Chaos uniquement, famille par famille, selon les drapeaux figés en début de run.
// Principe : la simulation ne lit jamais le DOM. Les effets visuels peuvent être réduits ou coupés sans changer un seul calcul.
const F30=window.ElementalFamilies30;
const F30_FAMS=['aurore','crepuscule','echo','foudre','braise','maree','givre','souffle'];
let f30Source=null,f30LastSoulFx=-10,f30HudSignature='',f30SkySignature='',f30GroundSignature='';
function f30With(source,fn){const previous=f30Source;f30Source=source;try{return fn();}finally{f30Source=previous;}}
function f30ReadFlags(opts={}){
 let stored={},url={};
 try{stored=JSON.parse(localStorage.getItem(F30.STORAGE_KEY)||'{}');}catch{}
 try{url=F30.parseFlags(new URLSearchParams(location.search).get('family30')||'');}catch{}
 return F30.resolveFlags(stored,url,opts.family30&&typeof opts.family30==='object'?opts.family30:F30.parseFlags(opts.family30||''));
}
function f30ReadFx(){let v='full';try{v=localStorage.getItem(F30.FX_STORAGE_KEY)||v;}catch{}try{v=new URLSearchParams(location.search).get('family30fx')||v;}catch{}return F30.fxLevel(v);}
let f30FxLevel=f30ReadFx(),f30FxOverride=null;
function f30On(family){return !!game&&chaosActive()&&!!game.f30Flags&&F30.enabled(game.f30Flags,family,game.mode);}
function f30Families(u){return UNITS[u?.type]?.family_ids||[];}
function f30Is(u,family){return f30Families(u).includes(family);}
function f30Tier(family,syn=currentSynergies()){return F30.tier(family,syn.family_counts[family]||0);}
function f30Distinct(family){const seen=new Set(),out=[];game.board.forEach((u,i)=>{if(u&&f30Is(u,family)&&!seen.has(u.type)){seen.add(u.type);out.push({u,i});}});return out;}
function f30AttackPower(u){return UNITS[u.type].damage*1.85**(u.rank-1)*DEFENSE.rankBonus(u).damage;}
function f30MeanPower(family){const c=f30Cached(),k='power:'+family;if(c[k]!==undefined)return c[k];const m=f30Distinct(family);return c[k]=m.length?m.reduce((n,x)=>n+f30AttackPower(x.u),0)/m.length:0;}
function f30EmptyStats(){return {
 aurore:{blessings:0,blessedAttacks:0,blessedSkills:0,coveredSeconds:0,tier2Seconds:0,tier4Seconds:0,skillBonusDamage:0},
 crepuscule:{sentinelShots:0,sentinelHits:0,sentinelDamage:0,sentinelAppearances:0,sentinelMoves:0,sentinelNearSpots:0,sentinelBlinks:0,sentinelBounces:0,sentinelActiveSeconds:0,maxSentinels:0,souls:0,maxSoulsWave:0,summonsCreated:0,summonDamage:0,summonAttacks:0,maxStage:'',tier2Seconds:0,tier4Seconds:0,summonSecondsAfterLoss:0},
 echo:{rolls:0,clones:0,attackEchoes:0,secondClones:0,cloneDamage:0,cloneHeal:0,cloneShield:0,capped:0,ghostsHidden:0,tier2Seconds:0,tier4Seconds:0},
 foudre:{charges:0,overcharges:0,discharges:0,dischargeHits:0,dischargeBossHits:0,tier2Seconds:0,tier4Seconds:0},
 braise:{chargesApplied:0,maxChargesSeen:0,zoneTicks:0,pulses:0,tier2Seconds:0,tier3Seconds:0},
 givre:{shards:0,fractures:0,cloneShards:0,tier2Seconds:0,tier4Seconds:0},
 maree:{shieldGranted:0,resisted:0,manaGained:0,tides:0,tier2Seconds:0,tier4Seconds:0},
 souffle:{tornadoDamage:0,attackPushes:0,pushDistance:0,tornados:0,tornadoHits:0,cappedPush:0,tier2Seconds:0,tier4Seconds:0},
 damage:{attack:0,skill:0,sentinel:0,summon:0,clone:0,attackEcho:0,discharge:0,burn:0,pulse:0,shard:0,fracture:0,other:0},
 classes:{arcaneProcs:0,gardienResisted:0,soutienExtra:0,controleExtraSeconds:0,devastateurBoosts:0},control:{slowedSeconds:0,frozenSeconds:0},mana:{gained:0},skills:0,waves:0};}
function f30WaveState(){const seed=((game.shopSeed>>>0)^Math.imul((game.wave|0)+1,0x9E3779B1)^0x30F4)>>>0;return {
 wave:game.wave,rng:CHAOS.rng(seed||7),classRng:CHAOS.rng((seed^0xC1A55E5)>>>0||11),classTiers:{},tiers:{},locked:{crepuscule:0,crepusculePower:0},
 sent:{clock:0,spots:[],units:[],count:0,power:0},souls:0,bossSouls:{},summons:[],summonSeq:0,clones:[],clonesThisWave:0,blessClock:0,covered:[],
 foudre:{charge:0,overcharged:false,lastDischarge:-99},braise:{acc:0,pulseReady:{}},
 maree:{clock:0,granted:{}},souffle:{clock:0,tornado:null},givre:{fractures:0}};}
function f30Ensure(){if(!game)return null;if(!game.f30Stats)game.f30Stats=f30EmptyStats();if(!game.f30)game.f30=f30WaveState();return game.f30;}
function f30Tiers(syn){const t={};for(const f of F30_FAMS)t[f]=f30On(f)?f30Tier(f,syn):0;return t;}
// Cache par composition du terrain (types et rangs) : synergies, constellation, zones Braise et puissances moyennes
// ne sont recalculées que lorsque le terrain change. Aucun résultat n'en dépend autrement que par sa valeur.
let f30CacheSig='',f30CacheGame=null,f30Cache={};
function f30Sig(){let sig=(game.emblem30||'')+'|';for(const u of game.board)sig+=(u?u.type+u.rank:'-')+',';return sig;}
function f30Cached(){const sig=f30Sig();if(sig!==f30CacheSig||f30CacheGame!==game){f30CacheSig=sig;f30CacheGame=game;f30Cache={};}return f30Cache;}
function f30Syn(){const c=f30Cached();return c.syn||(c.syn=currentSynergies());}

// ---------------------------------------------------------------- Drapeaux et anciens bonus
// Une famille en mode 0.30 perd son bonus historique du catalogue : jamais de cumul silencieux entre les deux systèmes.
{const old=R.buildAttackPlan;R.buildAttackPlan=function(id,syn,catalog){if(game&&syn?.active&&chaosActive()&&game.f30Flags){const active=syn.active.filter(a=>!(a.kind==='family'&&f30On(a.trait_id))&&!(a.kind==='class'&&f30On('classes')&&!F30.CONFIG.classes.keepLegacy.includes(a.trait_id)));if(active.length!==syn.active.length)syn={...syn,active};}return old(id,syn,catalog);};}
const F30_LEGACY_TEXT=new Map();
const F30_LEGACY_ROLE=new Map();
function f30ApplyTexts(){for(const c of CATALOG.classes){if(!F30_LEGACY_ROLE.has(c.id))F30_LEGACY_ROLE.set(c.id,c.role);const legacy=F30_LEGACY_ROLE.get(c.id);c.role=f30On('classes')&&F30.CLASS_TEXT[c.id]?String(legacy).split('Bonus')[0]+'Bonus : '+F30.classText(c.id,c.tiers[0].required_distinct).replace(/\.$/,'')+' (palier '+c.tiers[0].required_distinct+').':legacy;}for(const t of CATALOG.families){if(!F30_LEGACY_TEXT.has(t.id))F30_LEGACY_TEXT.set(t.id,t.short_description);const on=f30On(t.id),text=F30.text(t.id);t.short_description=on&&text?text.name+' · '+text.summary:F30_LEGACY_TEXT.get(t.id);}}
{const old=balanceTraitText;balanceTraitText=function(trait){if(trait&&CATALOG.classes.some(c=>c.id===trait.id)&&f30On('classes')&&F30.CLASS_TEXT[trait.id])return trait.tiers.map(t=>t.required_distinct+' gardiens distincts :\n'+F30.classText(trait.id,t.required_distinct)+' · membres de la classe').join('\n\n');if(trait&&CATALOG.families.some(f=>f.id===trait.id)&&f30On(trait.id))return trait.tiers.map(t=>t.required_distinct+' gardiens distincts :\n'+F30.describe(trait.id,t.required_distinct)).join('\n\n');return old(trait);};}

// ---------------------------------------------------------------- Couches visuelles (jamais interactives)
const f30Ground=document.createElement('div');f30Ground.id='family30-ground';f30Ground.setAttribute('aria-hidden','true');board.before(f30Ground);
const f30Sky=document.createElementNS('http://www.w3.org/2000/svg','svg');f30Sky.id='family30-sky';f30Sky.setAttribute('viewBox','0 0 360 500');f30Sky.setAttribute('preserveAspectRatio','none');f30Sky.setAttribute('aria-hidden','true');board.before(f30Sky);
const f30Stars=document.createElementNS('http://www.w3.org/2000/svg','svg');f30Stars.id='family30-stars';f30Stars.setAttribute('viewBox','0 0 360 500');f30Stars.setAttribute('preserveAspectRatio','none');f30Stars.setAttribute('aria-hidden','true');board.after(f30Stars);
const f30Layer=document.createElement('div');f30Layer.id='family30-fx';f30Layer.setAttribute('aria-hidden','true');fx.before(f30Layer);
const f30Marks=document.createElement('div');f30Marks.id='family30-marks';f30Marks.setAttribute('aria-hidden','true');f30Layer.before(f30Marks);
const f30Hud=document.createElement('div');f30Hud.id='family30-hud';f30Hud.setAttribute('role','status');f30Hud.setAttribute('aria-live','off');$('stage').appendChild(f30Hud);
const F30_FX_CAP=40;
function f30Reduced(){return document.documentElement.classList.contains('reduce-motion')||ART_REDUCED;}
// prio 1 : décoratif (traînées, particules) ; prio 2 : essentiel à la lecture (silhouettes, décharges, pulsations).
function f30FxAllowed(prio=1){if(f30FxLevel==='off')return false;if(f30FxLevel==='reduced'&&prio<2)return false;if(f30Reduced()&&prio<2)return false;return true;}
function f30Pos(el,p){el.style.left=p.x/W*100+'%';el.style.top=p.y/H*100+'%';}
// Durée de vie mesurée en temps de jeu : la pause fige aussi les effets.
function f30Node(cls,p,life=600,prio=1){if(!game||!f30FxAllowed(prio)||f30Layer.childElementCount>=F30_FX_CAP)return null;const el=document.createElement('i');el.className='f30-fx '+cls;f30Pos(el,p);el.dataset.until=String((game.clock||0)+life/1000);f30Layer.appendChild(el);return el;}
// Taille du terrain mise en cache (ResizeObserver) : lire clientWidth à chaque trait forçait un recalcul de mise en page.
let f30ZoneW=zone.clientWidth,f30ZoneH=zone.clientHeight;try{new ResizeObserver(e=>{const r=e.at(-1).contentRect;if(r.width){f30ZoneW=r.width;f30ZoneH=r.height;}}).observe(zone);}catch{}
function f30Beam(cls,a,b,life=320,prio=1){const el=f30Node(cls,a,life,prio);if(!el)return null;const dx=(b.x-a.x)/W*f30ZoneW,dy=(b.y-a.y)/H*f30ZoneH;el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');el.style.setProperty('--distance',Math.hypot(dx,dy)+'px');return el;}
function f30Sweep(){const now=game?.clock||0;for(const el of [...f30Layer.children]){const until=Number(el.dataset.until);if(Number.isFinite(until)&&until<=now)el.remove();}}
function f30Radius(el,r){el.style.width=2*r/W*100+'%';el.style.height=2*r/H*100+'%';}

// ---------------------------------------------------------------- AURORE — Constellation céleste
function f30Constellation(syn){const c=f30Cached();if(c.constellation)return c.constellation;const t=f30On('aurore')?f30Tier('aurore',syn):0;return c.constellation=t?{t,...F30.constellation(f30Distinct('aurore').map(x=>x.i),SLOTS,t)}:{t:0,stars:[],edges:[],covered:[],radius:0};}
function f30StarPath(r,points=4){const out=[];for(let k=0;k<points*2;k++){const a=-Math.PI/2+k*Math.PI/points,rr=k%2?r*.36:r;out.push((Math.cos(a)*rr).toFixed(2)+' '+(Math.sin(a)*rr).toFixed(2));}return 'M'+out.join(' L')+'Z';}
function f30PaintSky(c){const sig=c.t+'|'+c.stars.map(s=>s.x.toFixed(1)+','+s.y.toFixed(1)).join(';')+'|'+(game?.waveActive?1:0)+'|'+f30FxLevel;if(sig===f30SkySignature)return;f30SkySignature=sig;
 if(!c.t||f30FxLevel==='off'){f30Sky.innerHTML='';f30Stars.innerHTML='';f30Sky.classList.remove('tier2','tier4');return;}
 f30Sky.classList.toggle('tier2',c.t===2);f30Sky.classList.toggle('tier4',c.t===4);f30Sky.classList.toggle('in-wave',!!game?.waveActive);
 const zones=c.stars.map(s=>'<circle class="f30-zone '+s.kind+'" cx="'+s.ax+'" cy="'+s.ay+'" r="'+s.radius+'"/>').join('');
 const lines=c.edges.map(([a,b])=>'<line class="f30-link-glow" x1="'+c.stars[a].x+'" y1="'+c.stars[a].y+'" x2="'+c.stars[b].x+'" y2="'+c.stars[b].y+'"/><line class="f30-link" x1="'+c.stars[a].x+'" y1="'+c.stars[a].y+'" x2="'+c.stars[b].x+'" y2="'+c.stars[b].y+'"/>').join('');
 const star=(s,i)=>{const big=s.kind==='member',r=big?(c.t===4?9:7.5):5;return '<g class="f30-star '+s.kind+'" style="--i:'+i+'" transform="translate('+s.x.toFixed(1)+' '+s.y.toFixed(1)+')"><circle class="halo" r="'+(r*1.9).toFixed(1)+'"/>'+(big&&c.t===4?'<path class="ray" d="'+f30StarPath(r*1.55,8)+'"/>':'')+'<path class="core" d="'+f30StarPath(r,4)+'"/><circle class="heart" r="'+(r*.22).toFixed(2)+'"/></g>';};
 const dust=c.edges.map(([a,b],k)=>{const s=c.stars[a],e=c.stars[b];return (c.t===4?[.2,.4,.6,.8]:[.5]).map((f,j)=>'<circle class="f30-dust" style="--i:'+(k*3+j)+'" cx="'+(s.x+(e.x-s.x)*f).toFixed(1)+'" cy="'+(s.y+(e.y-s.y)*f).toFixed(1)+'" r="'+(c.t===4?1.3:1)+'"/>').join('');}).join('');
 f30Sky.innerHTML='<g class="f30-zones">'+zones+'</g><g class="f30-links">'+lines+dust+'</g>';f30Stars.setAttribute('class',(c.t===4?'tier4':'tier2')+(game?.waveActive?' in-wave':''));f30Stars.innerHTML='<g class="f30-stars">'+c.stars.map(star).join('')+'</g>';}
function f30Pulse(){if(!f30FxAllowed(2))return;for(const el of [f30Sky,f30Stars]){const alt=el.classList.contains('pulse');el.classList.toggle('pulse',!alt);el.classList.toggle('pulse2',alt);}}
function f30AuroreTick(dt,c){const s=game.f30,stats=game.f30Stats.aurore;s.covered=c.covered;if(!c.t){for(const u of game.board)if(u)u.f30Blessed=false;return;}
 stats[c.t===4?'tier4Seconds':'tier2Seconds']+=dt;const bonus=F30.auroreBonus(c.t),covered=new Set(c.covered);
 for(let i=0;i<game.board.length;i++){const u=game.board[i];if(!u)continue;if(!covered.has(i)){u.f30Blessed=false;continue;}stats.coveredSeconds+=dt;if(bonus.cadence)u.cd-=dt*bonus.cadence;}
 const b=F30.CONFIG.aurore.blessing;if(c.t>=b.tier){s.blessClock+=dt;if(s.blessClock>=b.interval){s.blessClock-=b.interval;let n=0;for(const i of c.covered){const u=game.board[i];if(u&&!u.f30Blessed){u.f30Blessed=true;n++;}}if(n){stats.blessings+=n;f30Pulse();for(const i of c.covered)if(game.board[i])f30Node('f30-bless',SLOTS[i],700,2);}}}else s.blessClock=0;}
function f30ScaleSkill(u,factor,fn){if(factor===1)return fn();const fields=CATALOG.skill[UNITS[u.type].skill_id].effects.filter(e=>e.type==='damage'),values=fields.map(e=>e.base);fields.forEach(e=>e.base*=factor);try{return fn();}finally{fields.forEach((e,i)=>e.base=values[i]);}}

// ---------------------------------------------------------------- Marques persistantes au-dessus des socles
function f30PaintSlots(){if(!game)return;const s=game.f30||{},covered=new Set(s.covered||[]),t=s.tiers||{};
 if(f30Marks.childElementCount!==SLOTS.length)f30Marks.innerHTML=SLOTS.map((p,i)=>'<i class="f30-mark" data-slot="'+i+'" style="left:'+p.x/W*100+'%;top:'+p.y/H*100+'%"><b></b><b></b><b></b><em></em></i>').join('');
 const full=t.foudre&&s.foudre?s.foudre.charge/Math.max(1,F30.foudreGauge(t.foudre)):0,show=f30FxLevel!=='off';
 for(let i=0;i<SLOTS.length;i++){const node=f30Marks.children[i],u=game.board[i];const on=show&&!!u&&covered.has(i);node.classList.toggle('covered',on);node.classList.toggle('blessed',on&&!!u.f30Blessed);
  node.classList.toggle('charged',show&&!!u&&!!t.foudre&&f30Is(u,'foudre')&&full>=.6);node.classList.toggle('aqua',show&&!!u&&!!t.maree&&(s.maree?.granted?.[u.id]||0)>0&&(u.shield||0)>0);}}

// ---------------------------------------------------------------- ÉCHO — Clones de compétences
function f30EchoContext(u,slot,t){const index=game.board.indexOf(u),member=f30Is(u,'echo');let nearby=false;if(!member)for(let i=0;i<game.board.length;i++){const a=game.board[i];if(!a||i===index||!f30Is(a,'echo')||a.hp===0)continue;if(Math.hypot(SLOTS[i].x-slot.x,SLOTS[i].y-slot.y)<=F30.CONFIG.echo.radius){nearby=true;break;}}return F30.echoChance(t,{casterIsMember:member,memberNearby:nearby});}
function f30RollEcho(u,slot,targets){const s=game.f30,t=s.tiers.echo;if(!t)return 0;const chance=f30EchoContext(u,slot,t);if(!chance.first)return 0;const stats=game.f30Stats.echo;stats.rolls++;let n=F30.rollClones(chance,s.rng);if(!n)return 0;
 const cap=F30.CONFIG.echo.maxClonesPerWave,room=Math.max(0,cap-s.clonesThisWave);if(n>room){stats.capped+=n-room;n=room;}if(!n)return 0;
 const index=game.board.indexOf(u),delays=F30.CONFIG.echo.delay,aim=targets?.[0]||null;
 for(let k=0;k<n;k++){const ghost=f30Ghost(u,index,slot,k,aim);s.clones.push({at:game.clock+delays[k],index:k,unitId:u.id,type:u.type,rank:u.rank,slotIndex:index,slot:{x:slot.x,y:slot.y},ghost});s.clonesThisWave++;stats.clones++;if(k)stats.secondClones++;}return n;}
function f30GhostAnchor(slot,k){return {x:Math.max(16,Math.min(W-16,slot.x+(k?24:-24))),y:slot.y-30-(k?6:0)};}
// Silhouette spectrale : apparition à côté du lanceur, courte pose de lancement, puis dissolution en particules violettes.
function f30Ghost(u,index,slot,k,aim){const presence=F30.CONFIG.echo.presence;if(!f30FxAllowed(2))return null;if(f30Layer.querySelectorAll('.f30-ghost').length>=F30.CONFIG.echo.maxGhosts){game.f30Stats.echo.ghostsHidden++;return null;}
 const p=f30GhostAnchor(slot,k),el=f30Node('f30-ghost clone-'+(k+1),p,Math.round(presence*1000),2);if(!el)return null;
 const href=board.querySelector('[data-drop="board:'+index+'"] .g-body image')?.getAttribute('href');if(href){const img=document.createElement('img');img.className='f30-ghost-art';img.alt='';img.decoding='async';img.src=href;el.appendChild(img);}else{const g=document.createElement('b');g.className='f30-ghost-fallback';el.appendChild(g);}
 const badge=document.createElement('span');badge.className='f30-ghost-badge';badge.textContent=k?'ÉCHO ×2':'ÉCHO';el.appendChild(badge);
 el.style.setProperty('--presence',presence+'s');if(aim)el.style.setProperty('--lean',(aim.x<p.x?-1:1)*9+'deg');
 const motes=f30Node('f30-motes',p,Math.round(presence*1000)+500,1);if(motes){motes.style.setProperty('--presence',presence+'s');motes.innerHTML='<b></b><b></b><b></b><b></b><b></b><b></b><b></b>';}
 return {x:p.x,y:p.y};}
// Le clone résout une copie des EFFETS de la compétence, catégorie par catégorie. Il n'appelle pas castSkill :
// aucun mana dépensé ni gagné, aucun nouveau tirage Écho, aucun écho d'augment, aucun soin du Nexus, aucune fracture.
function f30ResolveClone(c){const d=UNITS[c.type],sk=CATALOG.skill[d.skill_id],p=PROFILE28.profile(c.type,c.rank),sc=F30.cloneScale(c.index),stats=game.f30Stats.echo,pseudo={id:c.unitId,type:c.type,rank:c.rank};
 const targeting=sk.targeting;let targets=[];sk.targeting={...targeting,max_targets:p.targets};try{targets=R.selectSkillTargets(sk,c.slot,game.enemies,{pathFraction}).slice();}finally{sk.targeting=targeting;}
 const support=battleSupport(pseudo);
 if(!targets.length&&!support&&!p.inspire)return false;
 const base=R.skillDamage(sk,c.rank,CATALOG)*DEFENSE.rankBonus(pseudo).damage*chaosMods().damage,element=ELEMENTS.type(c.type),from=c.ghost||f30GhostAnchor(c.slot,c.index),t=game.f30.tiers;
 f30With({kind:'clone',u:pseudo},()=>withElement(pseudo,()=>{for(const e of targets){if(e.hp<=0)continue;dealDamage(e,base*sc.damage);
   if(e.hp>0){if(p.freeze)ELEMENTS.freeze(e,p.freeze*sc.control);if(p.weakness||p.wet)mark28(e,{...p,slow:0,freeze:0},element);if(p.slow)applySlow(e,p.slow,p.slowTime*sc.control);if(p.push)f30Push(e,p.push*sc.control,'clone');if(p.poison)ELEMENTS.poison(e,elementPower(pseudo)*p.poison*sc.dot,p.poisonTime,1,{targets:p.spreadTargets,radius:p.spreadRadius});
    if(t.braise&&f30Is(pseudo,'braise'))f30Burn(e,F30.CONFIG.braise.chargePerHit);}
   f30Beam('f30-echo-beam',from,e,280,2);f30Node('f30-echo-impact',e,420,1);}
  if(t.givre&&f30Is(pseudo,'givre')&&targets[0])f30Shards(pseudo,targets[0],base,F30.shardPlan(t.givre,true,c.index),true);}));
 if(c.slotIndex>=0&&game.board[c.slotIndex]&&(support||p.inspire)){const b=DEFENSE.rankBonus(pseudo);for(const n of DEFENSE.supportTargets(game.board,SLOTS,c.slotIndex)){const ally=game.board[n];defenseEnsure(ally);const hp=ally.hp,shield=ally.shield;if(support?.heal)DEFENSE.heal(ally,support.heal*b.heal*sc.heal*sylve35(),defenseSlots()[n]);if(support?.shield)DEFENSE.shield(ally,support.shield*b.shield*sc.shield,defenseSlots()[n]);if(p.inspire){ally.inspireSpeed28=Math.max(ally.inspireSpeed28||0,p.inspire);ally.inspireUntil28=Math.max(ally.inspireUntil28||0,game.clock+(2+(c.rank-1)*.5)*sc.inspire);}stats.cloneHeal+=Math.max(0,ally.hp-hp);stats.cloneShield+=Math.max(0,ally.shield-shield);}if(support&&f30FxAllowed(2))supportPulse(SLOTS[c.slotIndex],DEFENSE.SUPPORT_RADIUS,'#d7a8ff');}
 f30Node('f30-resonance',from,520,2);return true;}
// La résonance vise un AUTRE ennemi à portée (le plus avancé), comme le faisaient les projectiles multiples ; à défaut, la cible principale.
function f30AttackEcho(u,slot){const a=F30.CONFIG.echo.attackEcho?.[game.f30.tiers.echo],pid=u.f30Primary;u.f30Primary=null;if(!a||pid==null)return;const primary=game.enemies.find(x=>x.id===pid);if(!primary)return;if(game.f30.rng()>=a.chance)return;const range=towerRange(u,R.buildAttackPlan(u.type,f30Syn(),CATALOG));let e=null,bp=-1;for(const x of game.enemies){if(x.hp<=0||x.reached||x===primary||Math.hypot(x.x-slot.x,x.y-slot.y)>range)continue;const p=pathFraction(x);if(p>bp||(p===bp&&x.id<e.id)){e=x;bp=p;}}if(!e)e=primary.hp>0&&!primary.reached?primary:null;if(!e)return;game.f30Stats.echo.attackEchoes++;
 f30With({kind:'attackEcho',u},()=>withElement(u,()=>dealDamage(e,f30AttackPower(u)*chaosMods().damage*a.damage)));const from={x:slot.x+(u.id%2?16:-16),y:slot.y-26};f30Beam('f30-echo-beam',from,e,260,1);f30Node('f30-echo-impact',e,380,1);}
function f30EchoTick(){const s=game.f30;if(!s.clones.length)return;const due=s.clones.filter(c=>c.at<=game.clock);if(!due.length)return;s.clones=s.clones.filter(c=>c.at>game.clock);for(const c of due)f30ResolveClone(c);}

// ---------------------------------------------------------------- FOUDRE — Chaînes et surcharge
function f30FoudreCharge(n){const s=game.f30,t=s.tiers.foudre;if(!t||!n)return;const max=F30.foudreGauge(t);s.foudre.charge=Math.min(max,s.foudre.charge+n*F30.CONFIG.foudre.chargePerBounce);game.f30Stats.foudre.charges+=n;}
function f30FoudreTick(){const s=game.f30,t=s.tiers.foudre;if(!t)return;const d=F30.CONFIG.foudre.discharge,max=F30.foudreGauge(t);
 if(t>=d.tier&&s.foudre.charge>=max&&game.clock-s.foudre.lastDischarge>=d.cooldown){const alive=game.enemies.filter(e=>e.hp>0&&!e.reached);if(!alive.length)return;
  let best=null,bestN=-1;for(const c of alive){const n=alive.reduce((k,e)=>k+(Math.hypot(e.x-c.x,e.y-c.y)<=d.radius?1:0),0);if(n>bestN||(n===bestN&&pathFraction(c)>pathFraction(best))){best=c;bestN=n;}}
  const center={x:best.x,y:best.y},hit=alive.filter(e=>Math.hypot(e.x-center.x,e.y-center.y)<=d.radius).sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y)||a.id-b.id).slice(0,d.maxTargets),power=f30MeanPower('foudre')*chaosMods().damage,lead=f30Distinct('foudre')[0];
  s.foudre.charge=0;s.foudre.lastDischarge=game.clock;const st=game.f30Stats.foudre;st.discharges++;
  f30With({kind:'discharge',u:lead?.u||null},()=>withElement(lead?.u||{type:'volt',rank:1},()=>{for(const e of hit){dealDamage(e,F30.dischargeDamage(power,e));st.dischargeHits++;if(e.kind==='boss'||e.elite29)st.dischargeBossHits++;f30Beam('f30-bolt',center,e,260,1);}}));
  const ring=f30Node('f30-discharge',center,700,2);if(ring)f30Radius(ring,d.radius);skillLabel(center,'SURCHARGE');}
}

// ---------------------------------------------------------------- BRAISE — Combustion
function f30Burn(e,n){if(!e||e.hp<=0)return;const c=F30.CONFIG.braise,b=e.f30Burn||(e.f30Burn={charges:0,until:0});const before=b.charges;b.charges=F30.addCharges(b.until>game.clock?b.charges:0,n);b.until=game.clock+c.chargeDuration;const st=game.f30Stats.braise;st.chargesApplied+=b.charges-Math.min(before,b.charges);st.maxChargesSeen=Math.max(st.maxChargesSeen,b.charges);}
function f30BraiseZones(t){const c=f30Cached(),k='braise:'+t;return c[k]||(c[k]=f30Distinct('braise').map(({u,i})=>({slot:i,x:SLOTS[i].x,y:SLOTS[i].y,r:F30.braiseRadius(t,SLOTS[i],PATH),u})));}
function f30BraiseTick(dt){const s=game.f30,t=s.tiers.braise;if(!t)return;const c=F30.CONFIG.braise,zones=f30BraiseZones(t);if(!zones.length)return;
 for(const e of game.enemies)if(e.f30Burn&&e.f30Burn.until<=game.clock)e.f30Burn.charges=0;
 s.braise.acc+=dt;if(s.braise.acc<c.tick-1e-9)return;const step=s.braise.acc;s.braise.acc=0;
 const power=f30MeanPower('braise')*chaosMods().damage*Math.max(...zones.map(z=>DEFENSE.rankBonus(z.u).dot)),st=game.f30Stats.braise;
 // Une seule zone par ennemi et par pas : les zones qui se chevauchent ne se cumulent pas.
 f30With({kind:'burn',u:zones[0].u},()=>withElement(zones[0].u,()=>{for(const e of game.enemies){if(e.hp<=0||e.reached)continue;const z=zones.find(z=>Math.hypot(e.x-z.x,e.y-z.y)<=z.r);if(!z)continue;const ch=e.f30Burn?.until>game.clock?e.f30Burn.charges:0;dealDamage(e,F30.braiseDps(t,ch,power)*step);st.zoneTicks++;}}));
 const p=c.pulse;if(t<p.tier)return;
 for(const z of zones){if((s.braise.pulseReady[z.slot]||0)>game.clock)continue;const hot=game.enemies.find(e=>e.hp>0&&!e.reached&&Math.hypot(e.x-z.x,e.y-z.y)<=z.r&&e.f30Burn?.until>game.clock&&e.f30Burn.charges>=p.threshold);if(!hot)continue;
  s.braise.pulseReady[z.slot]=game.clock+p.cooldown;hot.f30Burn.charges-=p.consume;st.pulses++;
  const hit=game.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-hot.x,e.y-hot.y)<=p.radius).sort((a,b)=>Math.hypot(a.x-hot.x,a.y-hot.y)-Math.hypot(b.x-hot.x,b.y-hot.y)||a.id-b.id).slice(0,p.maxTargets);
  f30With({kind:'pulse',u:z.u},()=>withElement(z.u,()=>{for(const e of hit)dealDamage(e,power*p.damage);}));const ring=f30Node('f30-flame-pulse',hot,600,2);if(ring)f30Radius(ring,p.radius);}}
function f30PaintGround(){if(!game)return;const t=game.f30?.tiers?.braise||0,zones=t&&f30FxLevel!=='off'?f30BraiseZones(t):[];const sig=t+'|'+zones.map(z=>z.slot).join(',')+'|'+f30FxLevel;if(sig===f30GroundSignature)return;f30GroundSignature=sig;
 f30Ground.innerHTML=zones.map(z=>'<i class="f30-heat tier'+t+'" style="left:'+z.x/W*100+'%;top:'+z.y/H*100+'%;width:'+2*z.r/W*100+'%;height:'+2*z.r/H*100+'%"><b></b><b></b><b></b><b></b></i>').join('');}
let f30BurnPaintClock=-1;
function f30PaintBurn(){if(!game||game.clock-f30BurnPaintClock<.2)return;f30BurnPaintClock=game.clock;const show=f30FxLevel!=='off'&&!!game.f30?.tiers?.braise;for(const e of game.enemies){const n=show&&e.f30Burn?.until>game.clock?e.f30Burn.charges:0;if((e._f30Burn||0)===n)continue;e._f30Burn=n;const node=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!node)continue;if(n)node.dataset.f30burn=n;else delete node.dataset.f30burn;}}

// ---------------------------------------------------------------- GIVRE — Fracture cristalline
// Éclats : jamais récursifs (ni éclats d'éclats, ni clones, ni charges Foudre). Fracture : sort original seulement, une fois par cible.
function f30Shards(u,primary,skillBase,plan,isClone=false){if(!plan||!primary)return;const st=game.f30Stats.givre,center={x:primary.x,y:primary.y};
 const near=game.enemies.filter(e=>e.hp>0&&!e.reached&&Math.hypot(e.x-center.x,e.y-center.y)<=plan.radius).sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y)||a.id-b.id).slice(0,plan.count);
 const fractured=new Set();
 f30With({kind:'shard',u},()=>withElement(u,()=>{for(const e of near){dealDamage(e,skillBase*plan.damage);st[isClone?'cloneShards':'shards']++;f30Node('f30-shard',e,480,1);
   if(plan.fracture&&!fractured.has(e.id)&&e.hp>0&&((e.freezeRemaining||0)>0||(e.slowTime||0)>0)){fractured.add(e.id);f30With({kind:'fracture',u},()=>dealDamage(e,skillBase*plan.fracture));st.fractures++;game.f30.givre.fractures++;f30Node('f30-fracture',e,560,2);}}}));
 const burst=f30Node('f30-shard-burst',center,520,2);if(burst)f30Radius(burst,plan.radius);}

// ---------------------------------------------------------------- MARÉE — Protection et mana
function f30MareeShields(fraction,targets){const s=game.f30,st=game.f30Stats.maree;for(const {u,i} of targets){defenseEnsure(u);const before=u.shield||0;DEFENSE.shield(u,fraction,defenseSlots()[i]);const gained=Math.max(0,(u.shield||0)-before);st.shieldGranted+=gained;s.maree.granted[u.id]=Math.max(s.maree.granted[u.id]||0,DEFENSE.maxHp(u,defenseSlots()[i])*fraction);if(gained>0)f30Node('f30-bubble',SLOTS[i],700,1);}}
function f30MareeTargets(t){const c=F30.CONFIG.maree,members=game.board.map((u,i)=>u&&f30Is(u,'maree')?{u,i}:null).filter(Boolean);let allies=[];if(t>=4&&c.allyShield[4])allies=game.board.map((u,i)=>u&&!f30Is(u,'maree')&&members.some(m=>Math.hypot(SLOTS[m.i].x-SLOTS[i].x,SLOTS[m.i].y-SLOTS[i].y)<=c.allyRadius)?{u,i}:null).filter(Boolean);return {members,allies};}
function f30MareeStart(){const t=game.f30.tiers.maree;if(!t)return;const c=F30.CONFIG.maree,{members,allies}=f30MareeTargets(t);f30MareeShields(c.memberShield[t],members);if(allies.length)f30MareeShields(c.allyShield[4],allies);}
function f30MareeTick(dt){const s=game.f30,t=s.tiers.maree;if(!t)return;const w=F30.CONFIG.maree.wave;if(t<w.tier)return;s.maree.clock+=dt;if(s.maree.clock<w.interval)return;s.maree.clock-=w.interval;const st=game.f30Stats.maree;st.tides++;
 for(let i=0;i<game.board.length;i++){const u=game.board[i];if(!u)continue;const cap=s.maree.granted[u.id];if(!cap)continue;defenseEnsure(u);const before=u.shield||0;DEFENSE.shield(u,(cap*w.restore)/DEFENSE.maxHp(u,defenseSlots()[i]),defenseSlots()[i]);st.shieldGranted+=Math.max(0,(u.shield||0)-before);const ring=f30Node('f30-tide',SLOTS[i],800,2);if(ring)f30Radius(ring,42);}}
// Aucun coup ne retire plus de maxHitFraction des PV max d'une tourelle (plus de destruction en un coup) ; Marée et Gardien réduisent ensuite.
{
 const old=siegeHit29;
 siegeHit29=function(u,e,slot){
  if(!game?.f30||!chaosActive())return old(u,e,slot);
  const tier=game.f30.tiers?.maree;
  const tide=tier&&f30Is(u,'maree')?F30.CONFIG.maree.resist[tier]:0;
  const guardian=f30ClassValue(u,'gardien')||0;
  return old(u,e,slot,(damage,engaged)=>{
   const {rageAfter,maxHitFraction}=F30.CONFIG.bosses;
   const cap=e.elite29&&engaged>=rageAfter?Infinity:DEFENSE.maxHp(u,slot)*maxHitFraction;
   const capped=Math.min(damage,cap);
   if(damage>cap)game.f30Stats.bossHitsCapped=(game.f30Stats.bossHitsCapped||0)+1;
   // Appliquer les résistances avant d’imputer les dégâts : un coup fatal doit rester fatal.
   game.f30Stats.maree.resisted+=capped*tide;
   game.f30Stats.classes.gardienResisted+=capped*(1-tide)*guardian;
   return capped*(1-tide)*(1-guardian);
  });
 };
}

// ---------------------------------------------------------------- SOUFFLE — Répulsion et tornade
// Recul plafonné par ennemi et par vague ; la résistance au vent des compétences (windReady) n'est ni consommée ni contournée.
function f30Push(e,distance,kind){if(!e||e.hp<=0||e.reached)return 0;const allowed=F30.pushAllowance(e.f30Pushed,distance);const st=game.f30Stats.souffle;if(allowed<distance)st.cappedPush++;if(allowed<=0)return 0;
 if(kind==='clone')return ELEMENTS.push(e,allowed,PATH,game.clock)?(e.f30Pushed=(e.f30Pushed||0)+allowed,allowed):0;
 const ready=e.windReady;e.windReady=0;let moved=0;try{moved=ELEMENTS.push(e,allowed,PATH,game.clock);}finally{e.windReady=ready;}if(moved>0){e.f30Pushed=(e.f30Pushed||0)+moved;st.pushDistance+=moved;}return moved;}
function f30SouffleAttack(e,u){const s=game.f30,t=s.tiers.souffle;if(!t||e.hp<=0)return;const c=F30.CONFIG.souffle;if((e.f30PushReady||0)>game.clock)return;e.f30PushReady=game.clock+c.attackPushCooldown;const before={x:e.x,y:e.y};if(f30Push(e,c.attackPush[t],'attack')>0){game.f30Stats.souffle.attackPushes++;f30Beam('f30-gust',before,e,300,1);}}
function f30SouffleTick(dt){const s=game.f30,t=s.tiers.souffle;if(!t)return;const o=F30.CONFIG.souffle.tornado;if(t<o.tier)return;const st=game.f30Stats.souffle;
 if(!s.souffle.tornado){s.souffle.clock+=dt;if(s.souffle.clock<o.interval)return;if(!game.enemies.some(e=>e.hp>0&&!e.reached))return;s.souffle.clock=0;const total=PATH_CUM[PATH_CUM.length-1];const mm=f30Distinct('souffle'),rank=mm.length?mm.reduce((n,x)=>n+x.u.rank,0)/mm.length:1,ts=F30.tornadoStats(rank);s.souffle.tornado={from:total,age:0,hit:{},duration:total/o.speed,rank,radius:ts.radius,slow:ts.slow,slowTime:ts.slowTime,damage:ts.damage*f30MeanPower('souffle')*chaosMods().damage};st.tornados++;skillLabel(F30.pointAt(PATH,PATH_CUM,s.souffle.tornado.from),'TORNADE');}
 const tor=s.souffle.tornado;tor.age+=dt;const d=Math.max(0,tor.from-o.speed*tor.age),p=F30.pointAt(PATH,PATH_CUM,d);tor.x=p.x;tor.y=p.y;
 for(const e of game.enemies){if(e.hp<=0||e.reached||tor.hit[e.id]||Math.hypot(e.x-p.x,e.y-p.y)>(tor.radius||o.radius))continue;tor.hit[e.id]=1;st.tornadoHits++;if(tor.damage>0){f30With({kind:'tornado',u:{id:-200,type:'zephyr',rank:Math.round(tor.rank)||1}},()=>withElement({type:'zephyr',rank:1},()=>dealDamage(e,tor.damage)));st.tornadoDamage=(st.tornadoDamage||0)+tor.damage;}if(e.hp>0){applySlow(e,tor.slow??o.slow,tor.slowTime??o.slowTime);f30Push(e,o.push,'tornado');}}
 if(tor.age>=tor.duration)s.souffle.tornado=null;}
function f30PaintTornado(){let el=f30Layer.querySelector('.f30-tornado');const tor=game?.f30?.souffle?.tornado;if(!tor||!f30FxAllowed(2)){el?.remove();return;}if(!el){el=document.createElement('i');el.className='f30-fx f30-tornado';el.innerHTML='<b></b><b></b><b></b><b></b><em></em><em></em>';f30Layer.appendChild(el);}f30Pos(el,tor);el.style.setProperty('--tor-scale',((tor.radius||30)/30).toFixed(2));}

// ---------------------------------------------------------------- CRÉPUSCULE — Moisson des âmes
// Seules des données simples sont stockées sur les ennemis et les tourelles (état sérialisable en JSON, sans référence circulaire).
function f30Tag(src){return {kind:src.kind,type:src.u?.type||null};}
{const old=chaosAfterHit;chaosAfterHit=function(hit){const e=hit?.enemy,src=f30Source;if(game?.f30&&e&&src){e.f30Last=f30Tag(src);const t=game.f30.tiers;
  if(src.kind==='attack'&&src.u){if(hit.index===0&&hit.projectile===0)src.u.f30Primary=e.id;if(t.foudre&&hit.index>0&&f30Is(src.u,'foudre'))f30FoudreCharge(1);if(t.braise&&f30Is(src.u,'braise'))f30Burn(e,F30.CONFIG.braise.chargePerHit);if(t.souffle&&f30Is(src.u,'souffle'))f30SouffleAttack(e,src.u);}}
 return old(hit);};}
{const old=dealDamage;dealDamage=function(e,...a){if(game?.f30&&e&&f30Source)e.f30Last=f30Tag(f30Source);return old(e,...a);};}
function f30Ames(){return F30.CONFIG.crepuscule.variant==='ames';}
// ---------------------------------------------------------------- CRÉPUSCULE — Sentinelles (variante retenue)
const F30_SENT_ART={idle:'../art/crepuscule/sentinelle-alliee.svg',hit:'../art/crepuscule/sentinelle-alliee-tir.svg'};
function f30SentinelSetup(){const s=game.f30,t=s.tiers.crepuscule,c=F30.CONFIG.crepuscule.sentinels;for(const el of f30Layer.querySelectorAll('.f30-sentinel'))el.remove();s.sent={clock:0,spots:[],units:[],count:0,power:0,rank:1};if(f30Ames()||!t)return;
 const occupied=game.board.map((u,i)=>u?i:-1).filter(i=>i>=0),members=f30Distinct('crepuscule').map(x=>x.i);s.sent.count=c.count[t]||0;s.sent.power=f30MeanPower('crepuscule');{const mm=f30Distinct('crepuscule');s.sent.rank=mm.length?mm.reduce((n,x)=>n+x.u.rank,0)/mm.length:1;}s.sent.spots=F30.sentinelPool(SLOTS,occupied,PATH,members);if(s.sent.spots.length<s.sent.count)s.sent.spots=F30.sentinelSpots(s.sent.count,SLOTS,occupied,PATH,members);
 s.sent.units=s.sent.spots.slice(0,s.sent.count).map((p,k)=>({k,spot:k,x:p.x,y:p.y,cycle:-1,fired:0,active:false}));
 if(f30FxAllowed(2))for(const u of s.sent.units){const el=document.createElement('i');el.className='f30-fx f30-sentinel';el.dataset.sentinel=u.k;el.innerHTML='<b class="rune"></b><b class="aura"></b><img class="idle" alt="" decoding="async" src="'+F30_SENT_ART.idle+'"><img class="hit" alt="" decoding="async" src="'+F30_SENT_ART.hit+'"><b class="motes"><i></i><i></i><i></i><i></i><i></i></b>';f30Pos(el,u);f30Layer.appendChild(el);u.el=null;}}
function f30SentinelNode(k){return f30Layer.querySelector('.f30-sentinel[data-sentinel="'+k+'"]');}
function f30SentinelPlace(u,st){const s=game.f30,c=F30.CONFIG.crepuscule.sentinels,live=game.enemies.filter(e=>e.hp>0&&!e.reached).map(e=>({x:e.x,y:e.y,progress:pathFraction(e)})),others=s.sent.units.filter(o=>o!==u&&o.active);
 let spot=F30.pickSentinelSpot(s.sent.spots,live,others.map(o=>o.spot).filter(i=>i>=0),u.k),p=s.sent.spots[spot]||{x:u.x,y:u.y};
 if(live.length&&!live.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<=c.range)){const near=F30.nearEnemySpot(live,SLOTS,PATH,others);if(near){p=near;spot=-1;st.sentinelNearSpots++;}}
 if(spot!==u.spot||p.x!==u.x||p.y!==u.y)st.sentinelMoves++;u.spot=spot;u.x=p.x;u.y=p.y;u.idle=0;const el=f30SentinelNode(u.k);if(el)f30Pos(el,u);}
function f30SentinelTick(dt){const s=game.f30,st=game.f30Stats.crepuscule,c=F30.CONFIG.crepuscule.sentinels,t=s.tiers.crepuscule;if(!t||f30Ames()||!s.sent.units.length)return;s.sent.clock+=dt;const now=s.sent.clock;
 // Augments d'attaque, comme pour les gardiens : Puissance/Prisme (dégâts), Hypercadence (cadence), Portée, Prisme (cibles), Relais (rebonds), Givre (ralentissement).
 const m=CHAOS.mods(game.chaosAugments||[]),interval=c.fireInterval/Math.max(.1,m.speed||1),range=c.range*(m.range||1),dmg=F30.sentinelDamage(s.sent.power,s.sent.rank,t)*(m.attackFactor||1);let active=0;
 for(const u of s.sent.units){const ph=F30.sentinelPhase(u.k,now);if(ph.cycle!==u.cycle){u.cycle=ph.cycle;u.fired=0;}
  if(ph.active!==u.active){u.active=ph.active;const el=f30SentinelNode(u.k);if(ph.active){st.sentinelAppearances++;f30SentinelPlace(u,st);}if(el){el.classList.toggle('on',ph.active);el.classList.toggle('off',!ph.active);}}
  if(!ph.active)continue;active++;st.sentinelActiveSeconds+=dt;const due=Math.floor(ph.since/interval+1e-9)+1;
  while(u.fired<due){u.fired++;st.sentinelShots++;let target=null,bp=-1;for(const e of game.enemies){if(e.hp<=0||e.reached||Math.hypot(e.x-u.x,e.y-u.y)>range)continue;const p=pathFraction(e);if(p>bp||(p===bp&&e.id<target.id)){target=e;bp=p;}}
   if(!target){u.idle=(u.idle||0)+interval;if(u.idle>=c.retargetAfter-1e-9&&game.enemies.some(e=>e.hp>0&&!e.reached)){st.sentinelBlinks++;f30SentinelPlace(u,st);}continue;}u.idle=0;if(!dmg)continue;st.sentinelHits++;
   const hit=[target];for(const e of game.enemies){if(hit.length>=1+Math.min(3,m.projectiles||0))break;if(e!==target&&e.hp>0&&!e.reached&&Math.hypot(e.x-u.x,e.y-u.y)<=range)hit.push(e);}
   const src={id:-100-u.k,type:'nyx',rank:Math.round(s.sent.rank)||1};
   f30With({kind:'sentinel',u:src},()=>withElement({type:'nyx',rank:1},()=>{for(const e of hit){dealDamage(e,dmg);if(m.slow)applySlow(e,m.slow.magnitude,m.slow.duration_seconds);}
    if(m.chain){let from=target,f=dmg;const done=new Set(hit);for(let b=1;b<m.chain.max_targets;b++){f*=m.chain.bounce_damage_multiplier;let nx=null,nd=m.chain.jump_range_board_width*W;for(const e of game.enemies){if(done.has(e)||e.hp<=0||e.reached)continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<=nd){nx=e;nd=d;}}if(!nx)break;done.add(nx);dealDamage(nx,f);st.sentinelBounces++;from=nx;}}}));
   const el=f30SentinelNode(u.k);if(el){const alt=el.classList.contains('shoot');el.classList.toggle('shoot',!alt);el.classList.toggle('shoot2',alt);el.classList.toggle('flip',target.x<u.x);}for(const e of hit)f30Beam('f30-sentinel-shot',{x:u.x,y:u.y-6},e,240,1);}}
 st.maxSentinels=Math.max(st.maxSentinels,active);}
function f30SentinelsEnd(){for(const el of f30Layer.querySelectorAll('.f30-sentinel')){el.classList.remove('on');el.classList.add('off','gone');el.dataset.until=String((game?.clock||0)+.4);}}
function f30Reservoir(){const m=f30Distinct('crepuscule')[0];return m?SLOTS[m.i]:{x:180,y:250};}
function f30AddSouls(n,from){const s=game.f30,stats=game.f30Stats.crepuscule;s.souls+=n;stats.souls+=n;stats.maxSoulsWave=Math.max(stats.maxSoulsWave,s.souls);if(from&&game.clock-f30LastSoulFx>.12&&f30FxAllowed(1)){f30LastSoulFx=game.clock;const to=s.summons[0]||f30Reservoir();f30Beam('f30-soul',from,to,620,1);}}
function f30Harvest(dead){if(!game.f30.tiers.crepuscule||!f30Ames())return;for(const e of dead){const src=e.f30Last,family=!!src&&(src.kind==='summon'||(!!src.type&&f30Is(src,'crepuscule')));f30AddSouls(F30.soulsForKill({boss:e.kind==='boss'||!!e.elite29,family}),e);}}
function f30BossTrickle(before){if(!game.f30.tiers.crepuscule||!f30Ames())return;const c=F30.CONFIG.crepuscule,s=game.f30;for(const [e,hp] of before){const lost=Math.max(0,hp-Math.max(0,e.hp));if(!lost)continue;const acc=s.bossSouls[e.id]||(s.bossSouls[e.id]={dealt:0,given:0});acc.dealt+=lost;const due=Math.min(c.bossSoulCap,Math.floor(acc.dealt/(e.maxHp*c.bossSoulEvery)));if(due>acc.given){f30AddSouls(due-acc.given,e);acc.given=due;}}}
function f30SummonAnchor(k){const m=f30Distinct('crepuscule'),slot=m.length?SLOTS[m[k%m.length].i]:{x:180,y:250};return {x:Math.max(18,Math.min(W-18,slot.x+(k%2?26:-26))),y:Math.max(30,slot.y-24)};}
// Illustrations des trois stades (meta/art/crepuscule), pose de repos et pose de frappe pour chacun.
const F30_SHADE_ART={naissante:{idle:'../art/crepuscule/sentinelle-alliee.svg',hit:'../art/crepuscule/sentinelle-alliee-tir.svg'},eveillee:{idle:'../art/crepuscule/sentinelle-alliee.svg',hit:'../art/crepuscule/sentinelle-alliee-tir.svg'},exaltee:{idle:'../art/crepuscule/sentinelle-alliee.svg',hit:'../art/crepuscule/sentinelle-alliee-tir.svg'}};
function f30SummonNode(m){let el=f30Layer.querySelector('[data-summon="'+m.id+'"]');if(!el){el=document.createElement('i');el.className='f30-summon';el.dataset.summon=m.id;el.innerHTML='<b class="aura"></b><img class="idle" alt="" decoding="async"><img class="hit" alt="" decoding="async">';f30Layer.appendChild(el);}return el;}
function f30CrepusculeTick(dt){if(!f30Ames()){const t=game.f30.tiers.crepuscule;if(t)game.f30Stats.crepuscule[t===4?'tier4Seconds':'tier2Seconds']+=dt;f30SentinelTick(dt);return;}const s=game.f30,c=F30.CONFIG.crepuscule,stats=game.f30Stats.crepuscule,t=s.tiers.crepuscule;if(!t){while(s.summons.length)f30Dissipate(s.summons.pop());return;}stats[t===4?'tier4Seconds':'tier2Seconds']+=dt;
 const wanted=F30.summonCount(t,s.souls);
 while(s.summons.length<wanted){const k=s.summons.length,m={id:++s.summonSeq,k,cd:.4,...f30SummonAnchor(k),bornAt:game.clock};s.summons.push(m);stats.summonsCreated++;if(f30FxAllowed(2)){const el=f30SummonNode(m);f30Pos(el,m);el.classList.add('born');setTimeout(()=>el.classList.remove('born'),700);}skillLabel(m,'OMBRE INVOQUÉE');}
 if(!s.summons.length)return;const stage=F30.summonStage(s.souls),power=F30.summonPower(s.souls),live=f30MeanPower('crepuscule'),basis=c.lockTierAtWaveStart?Math.max(s.locked.crepusculePower,live):live,base=basis*c.base*power;
 if((s.rawCrepuscule??t)<t)stats.summonSecondsAfterLoss+=dt;
 const order=c.stages.map(x=>x.id);if(!stats.maxStage||order.indexOf(stage.id)>order.indexOf(stats.maxStage))stats.maxStage=stage.id;
 const taken=new Set(),draw=f30FxAllowed(2);
 const progress=new Map();for(const e of game.enemies)if(e.hp>0&&!e.reached)progress.set(e,pathFraction(e));const lead=(ok)=>{let best=null,bp=-1;for(const [e,p] of progress){if(e.hp<=0||!ok(e))continue;if(p>bp||(p===bp&&e.id<best.id)){best=e;bp=p;}}return best;};
 for(const m of s.summons){const hunt=lead(e=>!taken.has(e.id))||game.enemies.find(e=>e.hp>0&&!e.reached);if(hunt)taken.add(hunt.id);
  const goal=hunt?{x:hunt.x+(m.k?14:-14),y:hunt.y-22}:f30SummonAnchor(m.k),dx=goal.x-m.x,dy=goal.y-m.y,dist=Math.hypot(dx,dy),step=Math.min(dist,c.speed*dt);if(dist>1e-6){m.x+=dx/dist*step;m.y+=dy/dist*step;}m.x=Math.max(10,Math.min(W-10,m.x));m.y=Math.max(20,Math.min(H-20,m.y));
  const el=draw?f30SummonNode(m):null;if(el){f30Pos(el,m);el.classList.toggle('flip',dx<0);if(el.dataset.stage!==stage.id){const evolved=!!el.dataset.stage;el.dataset.stage=stage.id;const art=F30_SHADE_ART[stage.id];el.querySelector('img.idle').src=art.idle;el.querySelector('img.hit').src=art.hit;if(evolved){const alt=el.classList.contains('evolve');el.classList.toggle('evolve',!alt);el.classList.toggle('evolve2',alt);skillLabel(m,stage.name.toUpperCase());}}}
  m.cd-=dt;if(m.cd>0||!base)continue;const target=hunt&&hunt.hp>0&&Math.hypot(hunt.x-m.x,hunt.y-m.y)<=c.range?hunt:lead(e=>e.hp>0&&Math.hypot(e.x-m.x,e.y-m.y)<=c.range);if(!target)continue;m.cd=c.cooldown;stats.summonAttacks++;
  const pseudo={id:-m.id,type:'nyx',rank:1};f30With({kind:'summon',u:pseudo},()=>withElement(pseudo,()=>{dealDamage(target,base);if(stage.id==='exaltee')for(const e of game.enemies.filter(e=>e!==target&&e.hp>0&&Math.hypot(e.x-target.x,e.y-target.y)<=c.cleave.radius).sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y)||a.id-b.id).slice(0,c.cleave.targets)){dealDamage(e,base*c.cleave.fraction);f30Beam('f30-shade-cleave',target,e,260,1);}}));
  f30Beam('f30-shade-bolt stage-'+stage.id,m,target,300,2);if(stage.id==='exaltee')f30Node('f30-shade-slash',target,360,2);if(el){const alt=el.classList.contains('strike');el.classList.toggle('strike',!alt);el.classList.toggle('strike2',alt);}}}
function f30Dissipate(m){const el=f30Layer.querySelector('[data-summon="'+m.id+'"]');if(!el)return;el.classList.add('dissipate');el.dataset.until=String((game?.clock||0)+.65);delete el.dataset.summon;}

// ---------------------------------------------------------------- CLASSES simplifiées (réglage 'classes')
function f30ClassTiers(syn){const c=f30Cached();if(c.classTiers)return c.classTiers;const out={};if(f30On('classes'))for(const k of CATALOG.classes)if(F30.CONFIG.classes[k.id]&&(k.id==='gardien'||!F30.CONFIG.classes.keepLegacy.includes(k.id)))out[k.id]=F30.classTier(k.tiers.map(t=>t.required_distinct),syn.class_counts[k.id]||0);return c.classTiers=out;}
function f30ClassOf(u){return UNITS[u?.type]?.class_id;}
function f30ClassValue(u,cls){const t=game?.f30?.classTiers?.[cls];return t&&f30ClassOf(u)===cls?F30.CONFIG.classes[cls][t]:null;}
function f30ArcaneRoll(u){const a=f30ClassValue(u,'arcaniste');if(!a||game.f30.classRng()>=a.chance)return 1;game.f30Stats.classes.arcaneProcs++;return 1+a.bonus;}
// Contrôleur : ralentissements prolongés (attaques et compétences), avant le plafond des élites.
{const old=applySlow;applySlow=function(e,m,d,...a){if(game&&chaosActive()&&ELEMENTS.immune?.(e))return;const b=f30Source&&f30ClassValue(f30Source.u,'controleur');if(b&&game?.f30){game.f30Stats.classes.controleExtraSeconds+=d*b;d*=1+b;}return old(e,m,d,...a);};}
// Dévastateur : zones brûlantes renforcées.
{const old=addElementZone;addElementZone=function(kind,u,p,...a){const r=old(kind,u,p,...a);const b=game?.f30&&f30ClassValue(u,'devastateur');const z=game?.elementZones?.at(-1);if(b&&z&&z.source===u.id&&Number.isFinite(z.dps)){z.dps*=1+b;game.f30Stats.classes.devastateurBoosts++;}return r;};}
// Effets mesurés autour d'une action : gels (Contrôleur), poisons (Dévastateur), soins et boucliers (Soutien).
function f30ClassAround(u,fn){if(!game?.f30||!f30On('classes'))return fn();const ctl=f30ClassValue(u,'controleur'),dev=f30ClassValue(u,'devastateur'),sup=f30ClassValue(u,'soutien');if(!ctl&&!dev&&!sup)return fn();
 const enemies=(ctl||dev)?game.enemies.map(e=>[e,e.freezeRemaining||0,e.poison?.dps||0]):null,allies=sup?game.board.map(a=>a?[a,a.hp||0,a.shield||0]:null):null;const r=fn();const st=game.f30Stats.classes;
 if(enemies)for(const [e,fz,ps] of enemies){if(e.hp<=0)continue;if(ctl&&(e.freezeRemaining||0)>fz&&e.kind!=='boss'&&!e.elite29){const add=(e.freezeRemaining-fz)*ctl;e.freezeRemaining+=add;e.freezeLock=(e.freezeLock||0)+add;st.controleExtraSeconds+=add;}if(dev&&e.poison&&e.poison.dps>ps){e.poison.dps=ps+(e.poison.dps-ps)*(1+dev);st.devastateurBoosts++;}}
 if(allies)allies.forEach((x,i)=>{if(!x)return;const [a,hp,sh]=x,slot=defenseSlots()[i],cap=DEFENSE.maxHp(a,slot),gh=Math.max(0,(a.hp||0)-hp),gs=Math.max(0,(a.shield||0)-sh);if(gh>0)DEFENSE.heal(a,gh*sup/cap,slot);if(gs>0)DEFENSE.shield(a,gs*sup/cap,slot);st.soutienExtra+=(gh+gs)*sup;});
 return r;}

// ---------------------------------------------------------------- Attaque et compétence (enveloppes externes)
{const old=shoot;shoot=function(u,slot,plan,syn){if(!game?.f30||!chaosActive())return old(u,slot,plan,syn);const s=game.f30,t=s.tiers;
 const blessed=!!u.f30Blessed&&!!t.aurore&&(s.covered||[]).includes(game.board.indexOf(u)),b=F30.CONFIG.aurore.blessing;if(blessed)plan={...plan,attack_damage_multiplier:plan.attack_damage_multiplier*(1+b.attack)};
 let overcharged=false;if(t.foudre&&f30Is(u,'foudre')){overcharged=t.foudre<4&&s.foudre.charge>=F30.foudreGauge(t.foudre);const prof=PROFILE28.profile(u.type,u.rank);if(t.foudre>=4||overcharged)plan={...plan,chain:F30.foudreChain(prof.rarity,u.rank,t.foudre,overcharged)};}
 const arcane=f30ArcaneRoll(u)*(1+(f30ClassValue(u,'devastateur')||0));if(arcane>1)plan={...plan,attack_damage_multiplier:plan.attack_damage_multiplier*arcane};
 const mana0=u.mana||0,skills0=game.f30Stats.skills;u.f30BlessCycle=blessed;let ok;try{ok=f30With({kind:'attack',u},()=>f30ClassAround(u,()=>old(u,slot,plan,syn)));}finally{u.f30BlessCycle=false;}
 if(!ok)return ok;
 if(blessed){u.f30Blessed=false;game.f30Stats.aurore.blessedAttacks++;f30Node('f30-bless-hit',slot,450,2);}
 if(t.echo&&f30Is(u,'echo'))f30AttackEcho(u,slot);
 if(overcharged){s.foudre.charge=0;game.f30Stats.foudre.overcharges++;f30Node('f30-overcharge',slot,500,2);}
 const cast=game.f30Stats.skills>skills0,gained=cast?0:Math.max(0,(u.mana||0)-mana0);game.f30Stats.mana.gained+=gained;
 const bonusMana=(t.maree&&f30Is(u,'maree')?F30.CONFIG.maree.mana[t.maree]:0)+(t.echo&&f30Is(u,'echo')?(F30.CONFIG.echo.memberMana?.[t.echo]||0):0)+Math.round(gained*(f30ClassValue(u,'soutien')||0));
 if(bonusMana>0){const extra=Math.max(0,Math.min(bonusMana,18-gained));if(extra>0){u.mana=Math.min(CATALOG.abilities.rules.mana_max,(u.mana||0)+extra);if(t.maree&&f30Is(u,'maree'))game.f30Stats.maree.manaGained+=extra;game.f30Stats.mana.gained+=extra;if(u.mana>=CATALOG.abilities.rules.skill_cost_mana)castSkill(u,slot);}}
 return ok;};}
{const old=castSkill;castSkill=function(u,slot){if(!game?.f30||!chaosActive())return old(u,slot);const s=game.f30,t=s.tiers,index=game.board.indexOf(u);let factor=1;
 if(t.aurore&&s.covered.includes(index)){factor+=F30.auroreBonus(t.aurore).skill;if(u.f30BlessCycle){factor+=F30.CONFIG.aurore.blessing.skill;game.f30Stats.aurore.blessedSkills++;}}
 const sk=CATALOG.skill[UNITS[u.type].skill_id],prof=PROFILE28.profile(u.type,u.rank),targeting=sk.targeting;let targets=[];sk.targeting={...targeting,max_targets:prof.targets};try{targets=R.selectSkillTargets(sk,slot,game.enemies,{pathFraction}).slice();}finally{sk.targeting=targeting;}
 const primary=targets[0]?{x:targets[0].x,y:targets[0].y}:null;
 const before=factor>1?game.enemies.map(e=>[e,Math.max(0,e.hp)]):null;
 factor*=f30ArcaneRoll(u)*(1+(f30ClassValue(u,'devastateur')||0));
 const ok=f30With({kind:'skill',u},()=>f30ClassAround(u,()=>f30ScaleSkill(u,factor,()=>old(u,slot))));
 if(before){const dealt=before.reduce((n,[e,hp])=>n+Math.max(0,hp-Math.max(0,e.hp)),0);game.f30Stats.aurore.skillBonusDamage+=dealt*(1-1/factor);}
 if(!ok)return ok;game.f30Stats.skills++;
 const base=R.skillDamage(sk,u.rank,CATALOG)*DEFENSE.rankBonus(u).damage*chaosMods().damage*factor;
 if(t.braise&&f30Is(u,'braise'))for(const e of targets)if(e.hp>0)f30Burn(e,F30.CONFIG.braise.chargePerSkillHit);
 if(t.givre&&f30Is(u,'givre')&&primary)f30Shards(u,targets[0]?.hp>0?targets[0]:primary,base,F30.shardPlan(t.givre,false));
 if(t.echo)f30RollEcho(u,slot,targets);return ok;};}

// ---------------------------------------------------------------- HUD compact
function f30PaintHud(){if(!game||!game.f30Flags||!chaosActive()||!F30.CONFIG.hud){if(f30HudSignature){f30Hud.innerHTML='';f30HudSignature='';}return;}const s=game.f30||{},t=s.tiers||{},chips=[];
 if(t.aurore){const n=(s.covered||[]).filter(i=>game.board[i]).length;chips.push(['aurore','✧',n+' couverts','Constellation '+(t.aurore===4?'grande':'petite')+' : '+n+' gardiens couverts']);}
 if(t.crepuscule&&!f30Ames()){const n=(s.sent?.units||[]).filter(u=>u.active).length,max=F30.CONFIG.crepuscule.sentinels.count[t.crepuscule];chips.push(['crepuscule','☾',(game.waveActive?n:0)+'/'+max+' sentinelles','Sentinelles du Crépuscule actives : '+n+' sur '+max]);}
 if(t.crepuscule&&f30Ames()){const st=F30.summonStage(s.souls||0),next=F30.nextSummonAt(t.crepuscule,s.souls||0);chips.push(['crepuscule','☾',(s.souls||0)+' âmes'+(s.summons?.length?' · '+st.name:''),'Âmes de la vague : '+(s.souls||0)+(next?' · invocation à '+next:'')+' · invocations '+(s.summons?.length||0)+'/'+F30.CONFIG.crepuscule.maxSummons[t.crepuscule]]);}
 if(t.echo)chips.push(['echo','◎',(s.clonesThisWave||0)+' clones','Clones Écho déclenchés pendant la vague : '+(s.clonesThisWave||0)]);
 if(t.foudre){const max=F30.foudreGauge(t.foudre),v=Math.floor(s.foudre?.charge||0);chips.push(['foudre','ϟ',v+'/'+max,'Surcharge Foudre : '+v+' sur '+max,v/max]);}
 if(t.braise){const n=game.enemies.filter(e=>e.hp>0&&e.f30Burn?.until>game.clock&&e.f30Burn.charges>0).length;chips.push(['braise','♨',n+' en feu','Ennemis portant des charges de brûlure : '+n]);}
 if(t.maree){const total=game.board.reduce((n,u)=>n+(u&&s.maree?.granted?.[u.id]?Math.min(u.shield||0,s.maree.granted[u.id]):0),0);chips.push(['maree','⬡',Math.round(total)+' bouclier','Boucliers aqueux actifs : '+Math.round(total)+' PV']);}
 if(t.givre)chips.push(['givre','❄',(s.givre?.fractures||0)+' fractures','Fractures cristallines pendant la vague : '+(s.givre?.fractures||0)]);
 if(t.souffle){const o=F30.CONFIG.souffle.tornado;chips.push(['souffle','≈',t.souffle>=o.tier?(s.souffle?.tornado?'tornade !':Math.max(0,Math.ceil(o.interval-(s.souffle?.clock||0)))+' s'):'recul','Souffle : '+(t.souffle>=o.tier?'prochaine tornade':'recul des attaques')]);}
 const sig=chips.map(c=>c.slice(0,4).join('|')).join('/');if(sig===f30HudSignature)return;f30HudSignature=sig;
 f30Hud.innerHTML=chips.map(([id,icon,text,label,gauge])=>'<span class="f30-chip '+id+'" aria-label="'+label+'" title="'+label+'"'+(gauge!==undefined?' style="--gauge:'+gauge.toFixed(2)+'"':'')+'><b aria-hidden="true">'+icon+'</b>'+text+'</span>').join('');}

// ---------------------------------------------------------------- Boucle, vagues, run
function f30Tick(dt,syn){const s=f30Ensure(),t=f30Tiers(syn);s.classTiers=f30ClassTiers(syn);s.rawCrepuscule=t.crepuscule;s.raw={...t};if(game.waveActive)for(const f of F30_FAMS)if(F30.CONFIG[f].lockTierAtWaveStart&&f30On(f))t[f]=Math.max(s.locked[f]||0,t[f]);s.tiers=t;
 const st=game.f30Stats;for(const f of ['echo','foudre','givre','maree','souffle'])if(t[f])st[f][t[f]>=4?'tier4Seconds':'tier2Seconds']+=dt;if(t.braise)st.braise[t.braise>=3?'tier3Seconds':'tier2Seconds']+=dt;
 const c=f30Constellation(syn);f30AuroreTick(dt,c);f30PaintSky(c);return c;}
{const old=updateBattle;updateBattle=function(dt){if(!game||!chaosActive()||!game.f30Flags||game.paused||game.finished||game.augmentPending)return old(dt);
 if(!game.waveActive){const r=old(dt);if(game)f30Sweep();return r;}
 const syn=f30Syn();f30Tick(dt,syn);
 const alive=game.enemies.filter(e=>e.hp>0),bosses=alive.filter(e=>e.kind==='boss'||e.elite29).map(e=>[e,e.hp]),totals=alive.map(e=>[e,e.hp]);
 const ctl=game.f30Stats.control;for(const e of alive){if((e.freezeRemaining||0)>0)ctl.frozenSeconds+=dt;else if((e.slowTime||0)>0)ctl.slowedSeconds+=dt;}
 f30EchoTick();f30CrepusculeTick(dt);f30FoudreTick();f30BraiseTick(dt);f30MareeTick(dt);f30SouffleTick(dt);
 old(dt);
 if(!game?.f30)return;
 const dmg=game.f30Stats.damage;for(const [e,hp] of totals){const lost=Math.max(0,hp-Math.max(0,e.hp));if(!lost)continue;const k=e.f30Last?.kind;dmg[k&&dmg[k]!==undefined?k:'other']+=lost;if(k==='summon')game.f30Stats.crepuscule.summonDamage+=lost;if(k==='sentinel')game.f30Stats.crepuscule.sentinelDamage+=lost;if(k==='clone')game.f30Stats.echo.cloneDamage+=lost;}
 f30BossTrickle(bosses);f30Harvest(alive.filter(e=>e.hp<=0&&!e.reached));
 if(game.clock-f30PaintClock>=.1||game.clock<f30PaintClock){f30PaintClock=game.clock;f30Sweep();f30PaintSlots();f30PaintGround();f30PaintBurn();f30PaintHud();}f30PaintTornado();};}
let f30PaintClock=-1;
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(game&&chaosActive()&&game.f30Flags&&game.wave!==before){for(const m of game.f30?.summons||[])f30Dissipate(m);for(const u of game.board)if(u)u.f30Blessed=false;
  game.f30=f30WaveState();game.f30Stats.waves++;const syn=currentSynergies();for(const f of F30_FAMS)if(F30.CONFIG[f].lockTierAtWaveStart)game.f30.locked[f]=f30On(f)?f30Tier(f,syn):0;game.f30.locked.crepusculePower=f30MeanPower('crepuscule');f30Tick(0,syn);f30SentinelSetup();f30MareeStart();f30PaintSlots();f30PaintGround();f30PaintHud();}return r;};}
{const old=completeWave;completeWave=function(...a){if(game?.f30){f30SentinelsEnd();game.f30.sent.units=[];for(const m of game.f30.summons)f30Dissipate(m);game.f30.summons=[];game.f30.clones=[];game.f30.souffle.tornado=null;for(const u of game.board)if(u)u.f30Blessed=false;}const r=old(...a);f30PaintSlots();f30PaintTornado();f30PaintHud();return r;};}
{const old=newGame;newGame=function(mode='story',opts={},...a){try{const v=new URLSearchParams(location.search).get('family30crep');if(v==='ames'||v==='sentinelles')F30.CONFIG.crepuscule.variant=v;}catch{}f30FxLevel=f30FxOverride??f30ReadFx();document.documentElement.dataset.f30fx=f30FxLevel;f30Layer.replaceChildren();f30Marks.replaceChildren();f30Ground.replaceChildren();f30Sky.innerHTML='';f30Stars.innerHTML='';f30SkySignature='';f30GroundSignature='';f30HudSignature='';const r=old(mode,opts,...a);if(game){game.f30Flags=game.f30RestoredFlags?F30.resolveFlags(game.f30RestoredFlags):f30ReadFlags(opts);delete game.f30RestoredFlags;game.f30=null;game.f30Stats=f30EmptyStats();f30Ensure();f30ApplyTexts();redraw();}return r;};}
{const old=chaosSnapshot;chaosSnapshot=function(){const s=old();if(s&&game?.f30Flags)s.family30Flags={...game.f30Flags};return s;};}
{const old=chaosRestore;chaosRestore=function(saved){old(saved);if(saved?.family30Flags&&typeof saved.family30Flags==='object')game.f30RestoredFlags=saved.family30Flags;};}
{const old=redraw;redraw=function(...a){const r=old(...a);if(game&&chaosActive()&&game.f30Flags&&!game.waveActive){const syn=currentSynergies();f30Ensure();game.f30.tiers=f30Tiers(syn);const c=f30Constellation(syn);const was=game.f30.covered?.length||0;game.f30.covered=c.covered;f30PaintSky(c);if(c.t&&c.covered.length>was)f30Pulse();}else if(!game||!chaosActive()){f30Sky.innerHTML='';f30Stars.innerHTML='';f30SkySignature='';f30Ground.innerHTML='';f30GroundSignature='';}f30PaintSlots();f30PaintGround();f30PaintHud();return r;};}
{const old=setPaused;setPaused=function(v,...a){const r=old(v,...a);for(const el of [f30Layer,f30Sky,f30Stars,f30Ground,f30Marks])el.classList.toggle('paused',!!game?.paused);return r;};}
// Fiche aérée : une phrase par ligne, mots-clés colorés (mana, critiques, feu, poison, gel, foudre, ombre, soins…), puces et libellés colorés.
const F30_STAT_KW={'PV max':'heal','PV':'heal','Bouclier':'shield','Dégâts par tir':'damage','Dégâts':'damage','Cadence':'volt','Portée':'wind','Mana du sort':'mana','Mana par impact':'mana','Mana':'mana','Projectiles':'damage','Rebonds':'volt','Critique':'crit'};
function f30RichFiche(){const body=$('ficheBody');if(!body)return;for(const p of body.querySelectorAll('.detail23-skill > p, .fiche-skill > p, .rank-role-note, .fiche-sec > span'))if(!p.dataset.rich30&&!p.querySelector('svg,button')){const t=p.textContent;p.innerHTML=F30.richText(t);p.dataset.rich30='1';p.classList.add('rich30-host');}
 for(const dt of body.querySelectorAll('.full-fiche-stats dt')){const k=F30_STAT_KW[dt.textContent.trim()],c=k&&F30.KEYWORDS.find(x=>x[0]===k);if(c){dt.style.setProperty('--kw',c[1]);dt.classList.add('kw30-dt');}}
 for(const p of body.querySelectorAll('.f30-fiche p'))if(!p.dataset.rich30){const strong=p.querySelector('strong');if(strong&&!strong.querySelector('.f30-logo')){const [ico,...rest]=strong.textContent.split(' ');strong.innerHTML='<span class="f30-logo">'+ico+'</span> '+rest.join(' ');}const br=p.querySelector('br');if(br){let n=br.nextSibling,t='';while(n){t+=n.textContent;const x=n.nextSibling;n.remove();n=x;}br.remove();p.insertAdjacentHTML('beforeend',F30.richText(t));}p.dataset.rich30='1';}}
{const old=renderFiche;renderFiche=function(...a){const r=old(...a);try{f30RichFiche();}catch(e){console.warn(e);}return r;};}
// Descriptions des familles et des classes (fenêtre d'information) : même présentation que les compétences.
function f30RichClarity(){const body=$('clarity-body');if(!body||body.dataset.rich30busy)return;body.dataset.rich30busy='1';try{
 if(!body.children.length&&body.textContent.trim()){const t=body.textContent;body.innerHTML=F30.richText(t.replace(/\n+/g,'. ').replace(/\.\s*\./g,'.'));}
 for(const p of body.querySelectorAll(':scope > p, .family-tier28 > p'))if(!p.dataset.rich30){const t=p.innerHTML.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');const lines=t.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>/[.!?]$/.test(x)?x:x+'.');const first=p.parentElement===body&&!p.previousElementSibling;let html;
  if(first&&/ · /.test(lines[0])){const [name,...rest]=lines[0].split(' · ');html='<strong class="rich30-name">'+name+'</strong>'+F30.richText([rest.join(' · '),...lines.slice(1)].join(' '));}else html=F30.richText(lines.join(' '));
  p.outerHTML='<div class="rich30-block" data-rich30="1">'+html+'</div>';}
}finally{delete body.dataset.rich30busy;}}
{const mo=new MutationObserver(()=>f30RichClarity());const hook=()=>{const b=$('clarity-body');if(b)mo.observe(b,{childList:true,characterData:true,subtree:false});};hook();}
{const old=openFiche;openFiche=function(...a){const r=old(...a);if(!game||!chaosActive())return r;const u=game.selected?.u||game.preview?.u,id=u?.type||game.preview?.type;if(!id)return r;const body=$('ficheBody'),host=body.querySelector('.full-fiche')||body;host.querySelector('.f30-fiche')?.remove();const fams=UNITS[id].family_ids.filter(f=>f30On(f));if(!fams.length)return r;const box=document.createElement('section');box.className='f30-fiche';box.innerHTML=fams.map(f=>{const fam=CATALOG.families.find(x=>x.id===f),n=currentSynergies().family_counts[f]||0,t=F30.tier(f,n),top=F30.topTier(f);return '<p style="--family-ink:'+fam.color+'"><strong>'+F30.text(f).icon+' '+fam.name+' · '+F30.text(f).name+'</strong> <em>'+n+'/'+top+(t?' · palier '+t+' actif':' · inactif')+'</em><br>'+F30.text(f).summary+'</p>';}).join('');host.appendChild(box);f30RichFiche();return r;};}

// ---------------------------------------------------------------- Démonstration : ?family30demo=<famille>:<palier>
function f30StartDemo(spec,opts={}){const [family,tierText]=String(spec||'').split(':'),list=F30.DEMO[family];if(!list)return false;const tier=Number(tierText)||F30.topTier(family),ids=list[tier]||list[F30.topTier(family)];
 newGame('endless',{seed:opts.seed??3030,sessionId:'demo-'+family+'-'+tier,family30:opts.family30});if(game.augmentPending){const pick=game.augmentPending.ids[0];chooseAugment(pick);}
 Object.assign(game,{gold:3000,wave:opts.wave??5,completedWaves:opts.wave??5,life:100,chaosAugments:[],prep:0});game.unlocked=CATALOG.guardians.map(g=>g.id);game.board=Array(SLOTS.length).fill(null);
 const order=[4,1,3,5,0,2,6,7];ids.forEach((id,k)=>{game.board[order[k]]=newUnit(id,opts.rank??3);});game.bench.fill(null);game.offers=newOffers();redraw();
 toast('DÉMO '+(CATALOG.families.find(f=>f.id===family)?.name||family).toUpperCase()+' · palier '+tier+(f30On(family)?'':' · anciens bonus'),3500);return true;}
// ---------------------------------------------------------------- CORRECTIONS D'INTERFACE 0.30
// Boutique : carte « allumée » quand le gardien est déjà sur le terrain ou en réserve, quel que soit son rang.
{const old=renderShop;renderShop=function(...a){const r=old(...a);if(game)for(const c of shop.querySelectorAll('[data-buy]')){const id=game.offers[Number(c.dataset.buy)];c.classList.toggle('owned30',!!id&&game.bench.some(u=>u&&u.type===id));}return r;};}
// Mort d'un ennemi : « +N ✦ » (or gagné) au lieu du nombre d'ennemis « −N ».
{const old=showDeath;showDeath=function(group){const before=deathLayer.lastElementChild;old(group);const g=deathLayer.lastElementChild;if(!g||g===before)return;const b=g.querySelector('b');if(!b)return;const gold=group.reduce((n,e)=>n+(Number(e.award)||0),0);b.classList.add('gain30');b.innerHTML='+'+gold+' <i>✦</i>';};}

// ---------------------------------------------------------------- CADRAGE DE LA CARTE PAR TERRAIN
// L'illustration garde ses proportions (largeur du terrain, hauteur 127,93 %) ; « imageTop » décale son cadrage vertical
// (fraction de la hauteur du terrain). Les cartes 0.30 (forêt, crépuscule) placent ainsi le portail en haut et le Nexus en bas.
{const t=boardDefinition.imageTop;if(typeof t==='number'&&Number.isFinite(t)){const el=document.querySelector('.map-bg');if(el)el.style.top=(t*100)+'%';document.documentElement.dataset.board=boardDefinition.id;}}
// ---------------------------------------------------------------- DÉCOR ANIMÉ DES CARTES 0.30 (sans nouvel asset)
// Reflets qui descendent les chutes d'eau, écume au pied des chutes, scintillements sur les ruisseaux, tourbillon du portail.
// Positions par terrain (boards.json → ambient30, unités du terrain). Purement visuel : aucun effet sur le jeu.
{const A=boardDefinition.ambient30,stage=$('stage'),after=$('ambient');if(A&&stage){const L=document.createElement('div');L.id='ambient30';L.className='ambient30';L.setAttribute('aria-hidden','true');
 const box=(x,y,w,h)=>'left:'+(x/3.6)+'%;top:'+(y/5)+'%;width:'+(w/3.6)+'%;height:'+(h/5)+'%';let h='';
 if(A.portal){const p=A.portal,d=p.r*2;h+='<i class="a30-portal" style="'+box(p.x-p.r,p.y-p.r,d,d)+';--a30-color:'+(p.color||'#9fc4ff')+'"><b></b><b></b><em></em></i>';}
 (A.waterfalls||[]).forEach((f,i)=>h+='<i class="a30-fall" style="'+box(f.x,f.y,f.w,f.h)+';animation-delay:'+(-i*.23)+'s"><b></b></i>');
 (A.pools||[]).forEach((q,i)=>h+='<i class="a30-pool" style="'+box(q.x-q.w/2,q.y-q.w*.18,q.w,q.w*.36)+';animation-delay:'+(-i*.6)+'s"></i>');
 (A.glints||[]).forEach((g,i)=>h+='<i class="a30-glint" style="'+box(g.x-6,g.y-6,12,12)+';animation-delay:'+(-i*.9)+'s"></i>');
 L.innerHTML=h;if(after?.parentNode===stage)after.after(L);else stage.prepend(L);}}

// ---------------------------------------------------------------- DÉCOR 2.5D — PORTAIL (Canvas masqué)
// L'intérieur peint du portail est recouvert, dans le masque exact de l'ouverture (arche mesurée sur l'image native),
// par un fond propre puis par des couches animées : volutes lointaines lentes, volutes proches plus rapides, filaments et
// particules aspirés vers le centre, cœur lumineux. Le cadre de pierre n'est jamais redessiné.
// Boucle de 4 s sans raccord (toutes les rotations et phases sont périodiques sur 4 s), pilotée par le temps du jeu :
// pause, vitesse ×2/×3 et onglet masqué sont respectés. Mouvement réduit / effets coupés : image fixe propre.
// Comparaison : ?decor=off|ancien|nouveau (bouton de développement avec ?dev=1). Purement visuel.
const D30={mode:'nouveau',t:0,frames:0,drawMs:0,renderers:[],fps:20};
// Lueur ronde pré-rendue une fois (évite de recréer un dégradé par particule à chaque image).
const D30_GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true}),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return c;})();
function d30Glow(c,x,y,rad,alpha){if(alpha<=.005)return;const a=c.globalAlpha;c.globalAlpha=a*alpha;c.drawImage(D30_GLOW,x-rad,y-rad,rad*2,rad*2);c.globalAlpha=a;}
try{const q=new URLSearchParams(location.search).get('decor');if(['off','ancien','nouveau'].includes(q))D30.mode=q;}catch{}
document.documentElement.dataset.decor30=D30.mode;
function d30SetMode(m){if(!['off','ancien','nouveau'].includes(m))return D30.mode;D30.mode=m;document.documentElement.dataset.decor30=m;D30.dirty=true;const b=document.getElementById('decor30-dev');if(b)b.textContent='Décor : '+m;return m;}
try{if(new URLSearchParams(location.search).get('dev')==='1'){const b=document.createElement('button');b.id='decor30-dev';b.type='button';b.textContent='Décor : '+D30.mode;b.onclick=()=>{const o=['off','ancien','nouveau'];d30SetMode(o[(o.indexOf(D30.mode)+1)%3]);};document.body.appendChild(b);}}catch{}
{const B=boardDefinition,P=B.decor30?.portal,stage=$('stage');if(P&&stage&&Array.isArray(B.imageSize)){
 const [IW,IH]=B.imageSize,K=IH/IW*(B.width/B.height),T=B.imageTop||0,M=P.margin||16,L=P.loop||4,TAU=Math.PI*2,R=P.r,pal=P.palette,SQ=P.squash||.94,SPIN=P.spin??1,LA=P.layers||[.5,.38],NP=P.particles??16,PA=P.particleAlpha??.65,CA=P.coreAlpha??1,BR=P.breath??.03,SH=P.shadeAlpha??.55;
 const x0=P.cx-R-M,y0=P.top-M,w=2*(R+M),h=P.bottom-P.top+2*M,C={x:P.core[0],y:P.core[1]};
 const wrap=document.createElement('div');wrap.className='decor30';wrap.setAttribute('aria-hidden','true');
 const cv=document.createElement('canvas');cv.className='d30-portal';
 cv.style.cssText='left:'+(x0/IW*100)+'%;top:'+((T+y0/IH*K)*100)+'%;width:'+(w/IW*100)+'%;height:'+(h/IH*K*100)+'%';
 wrap.appendChild(cv);const anchor=$('ambient30')||$('ambient');if(anchor&&anchor.parentNode===stage)anchor.after(wrap);else stage.prepend(wrap);
 const ctx=cv.getContext('2d',{willReadFrequently:true}),off=document.createElement('canvas'),oc=off.getContext('2d',{willReadFrequently:true});let scale=1;
 const img=src=>{const i=new Image();i.decoding='async';i.onload=()=>{D30.dirty=true;};i.src=src;return i;},base=img(P.base),mask=img(P.mask);
 const fit=()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);if(!r.width)return;cv.width=off.width=Math.max(1,Math.round(r.width*dpr));cv.height=off.height=Math.max(1,Math.round(r.height*dpr));scale=cv.width/w;D30.dirty=true;};
 new ResizeObserver(fit).observe(cv);
 const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a.toFixed(3)+')';};
 const frac=x=>x-Math.floor(x);
 // Texture de volutes auto-similaire : sa valeur ne dépend que de θ et de u = ln(r/R)/Pz, et elle est périodique en u.
 // Réduire l'échelle d'un facteur e^(−Pz) la laisse identique : un zoom continu vers le centre boucle donc sans raccord.
 const Pz=Math.log(1.7),RT=R*1.4*1.7,TS=320;
 function volutes(fn,color){const c=document.createElement('canvas');c.width=c.height=TS;const g=c.getContext('2d',{willReadFrequently:true}),d=g.createImageData(TS,TS),n=parseInt(color.slice(1),16),cr=n>>16,cg=n>>8&255,cb=n&255;
  for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const dx=(x+.5)/TS*2-1,dy=(y+.5)/TS*2-1,rr=Math.hypot(dx,dy)*RT;if(rr>RT||rr<1)continue;const th=Math.atan2(dy,dx),u=Math.log(rr/R)/Pz,v=fn(th,u),k=(y*TS+x)*4;d.data[k]=cr;d.data[k+1]=cg;d.data[k+2]=cb;d.data[k+3]=Math.round(255*Math.max(0,Math.min(1,v)));}
  g.putImageData(d,0,0);return c;}
 // Couche lointaine : trois larges volutes douces qui ondulent.
 const far=volutes((th,u)=>{const a=3*th-TAU*u+.7*Math.sin(2*th+TAU*u);return .42*Math.pow(.5+.5*Math.cos(a),2.2)+.10*Math.pow(.5+.5*Math.cos(6*th-TAU*2*u+1.3),4);},pal.far);
 // Couche proche : filaments clairs plus fins et plus enroulés.
 const near=volutes((th,u)=>{const a=3*th-TAU*2*u+1.2*Math.sin(2*th+TAU*u),brk=.55+.45*Math.cos(7*th-TAU*3*u+.8*Math.sin(th));return (.7*Math.pow(.5+.5*Math.cos(a),5)+.3*Math.pow(.5+.5*Math.cos(a+2.4),9))*brk;},pal.near);
 function layer(c,tex,ph,alpha,rot){const s=Math.exp(-Pz*ph),size=2*RT*s;c.save();c.globalAlpha=alpha;c.translate(C.x,C.y);c.rotate(rot);c.scale(1,SQ);c.drawImage(tex,-size/2,-size/2,size,size);c.restore();}
 function draw(t){const t0=performance.now(),ph=frac(t/L);
  oc.setTransform(1,0,0,1,0,0);oc.globalCompositeOperation='source-over';oc.clearRect(0,0,off.width,off.height);oc.setTransform(scale,0,0,scale,-x0*scale,-y0*scale);
  // 1. Fond nettoyé (intérieur peint flouté : la spirale figée disparaît, la lumière d'origine reste).
  if(base.complete&&base.naturalWidth)oc.drawImage(base,x0,y0,w,h);
  // 2. Volutes lointaines (une période de zoom par boucle) puis proches (deux périodes, légère rotation d'un tour par boucle).
  oc.globalCompositeOperation='lighter';layer(oc,far,ph,LA[0],0);layer(oc,near,frac(ph*2),LA[1],ph*TAU*SPIN);
  // 3. Filaments aspirés et particules (trajectoires en spirale vers le centre, phases périodiques sur la boucle).
  oc.lineCap='round';for(let i=0;i<10;i++){const u=frac(ph*2+i/10),r=5+R*.95*Math.pow(1-u,1.3),a=i*2.39+u*5.5,al=Math.sin(Math.PI*u)*.22;
   oc.strokeStyle=rgba(pal.near,al);oc.lineWidth=.8+1.4*(1-u);oc.beginPath();oc.ellipse(C.x,C.y,r,r*SQ,0,a-.45,a,false);oc.stroke();}
  for(let i=0;i<NP;i++){const u=frac(ph*3+i*.618),r=3+R*.92*Math.pow(1-u,1.6),a=i*1.7+u*7.2,al=Math.sin(Math.PI*Math.min(1,u*1.1))*PA,sz=.5+1.4*(1-u);
   oc.fillStyle=rgba(pal.core,al);oc.beginPath();oc.arc(C.x+r*Math.cos(a),C.y+r*Math.sin(a)*SQ,sz,0,TAU);oc.fill();}
  // Anneau d'énergie de l'illustration, parcouru par une lueur (un tour par boucle).
  const RC=P.ring;if(RC){oc.save();oc.globalCompositeOperation='source-over';oc.lineWidth=1.8;oc.strokeStyle=rgba('#a9d2ff',.55);oc.beginPath();oc.ellipse(RC[0],RC[1],RC[2],RC[2]*RC[3],0,0,TAU);oc.stroke();
   for(let j=0;j<2;j++){const a0=ph*TAU+j*Math.PI;oc.lineWidth=2.6;oc.strokeStyle=rgba('#cfe6ff',.55);oc.beginPath();oc.ellipse(RC[0],RC[1],RC[2],RC[2]*RC[3],0,a0,a0+.9);oc.stroke();oc.lineWidth=1.4;oc.strokeStyle=rgba('#ffffff',.6);oc.beginPath();oc.ellipse(RC[0],RC[1],RC[2],RC[2]*RC[3],0,a0+.5,a0+.85);oc.stroke();}oc.restore();}
  // Variante Crépuscule : puits sombre au centre (profondeur du vortex) et brume lumineuse basse qui respire lentement.
  if(P.hole){oc.save();oc.globalCompositeOperation='source-over';let gh=oc.createRadialGradient(C.x,C.y,0,C.x,C.y,R*.62);gh.addColorStop(0,rgba(pal.shade,P.hole));gh.addColorStop(.55,rgba(pal.shade,P.hole*.45));gh.addColorStop(1,rgba(pal.shade,0));oc.fillStyle=gh;oc.translate(C.x,C.y);oc.scale(1,SQ);oc.translate(-C.x,-C.y);oc.beginPath();oc.arc(C.x,C.y,R*.62,0,TAU);oc.fill();oc.restore();}
  if(P.mist){const m=P.mist,mv=.75+.25*Math.sin(ph*TAU*m.cycles+.6);oc.save();oc.globalCompositeOperation='lighter';oc.translate(m.x,m.y);oc.scale(1,m.ry/m.rx);let gm=oc.createRadialGradient(0,0,0,0,0,m.rx);gm.addColorStop(0,rgba(pal.glow,m.alpha*mv));gm.addColorStop(1,rgba(pal.glow,0));oc.fillStyle=gm;oc.beginPath();oc.arc(0,0,m.rx,0,TAU);oc.fill();oc.restore();}
  // 4. Cœur lumineux stable (respiration ±3 %).
  const k=1+BR*Math.sin(ph*TAU),cr=R*.2*k;let g=oc.createRadialGradient(C.x,C.y,0,C.x,C.y,cr);g.addColorStop(0,'rgba(255,255,255,'+(.7*CA).toFixed(3)+')');g.addColorStop(.35,rgba(pal.core,.35*CA));g.addColorStop(1,rgba(pal.core,0));oc.fillStyle=g;oc.beginPath();oc.arc(C.x,C.y,cr,0,TAU);oc.fill();
  // 5. Profondeur : ombre douce vers les bords de l'ouverture (pas vers le bas, où la lumière touche le chemin).
  oc.globalCompositeOperation='source-over';g=oc.createRadialGradient(C.x,C.y-10,R*.55,C.x,C.y-10,R*1.12*Math.max(1,SQ));g.addColorStop(0,rgba(pal.shade,0));g.addColorStop(1,rgba(pal.shade,SH));oc.fillStyle=g;oc.fillRect(x0,y0,w,P.sideBottom-y0);
  // 6. Découpe par le masque exact de l'ouverture (bords adoucis, fondu vers le chemin).
  if(mask.complete&&mask.naturalWidth){oc.globalCompositeOperation='destination-in';oc.drawImage(mask,x0,y0,w,h);}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(off,0,0);D30.frames++;D30.drawMs+=performance.now()-t0;}
 D30.renderers.push({cv,draw});}}

// ---------------------------------------------------------------- DÉCOR 2.5D — CASCADES (Canvas masqué)
// Rideau d'eau : fond nettoyé (rideau peint adouci) + deux couches de filets qui descendent à des vitesses et largeurs
// différentes + lèvre lumineuse en haut + brume au pied. Bassin : fond nettoyé + rides qui s'élargissent et s'atténuent,
// mousse au point d'impact, petites éclaboussures. Rochers jamais redessinés (masques exacts). Boucle commune de 4,8 s.
function d30Layer(B,box,cls){const [IW,IH]=B.imageSize,K=IH/IW*(B.width/B.height),T=B.imageTop||0,stage=$('stage');let wrap=stage.querySelector('.decor30');
 if(!wrap){wrap=document.createElement('div');wrap.className='decor30';wrap.setAttribute('aria-hidden','true');const anchor=$('ambient30')||$('ambient');if(anchor&&anchor.parentNode===stage)anchor.after(wrap);else stage.prepend(wrap);}
 const cv=document.createElement('canvas');cv.className=cls;cv.style.cssText='left:'+(box[0]/IW*100)+'%;top:'+((T+box[1]/IH*K)*100)+'%;width:'+(box[2]/IW*100)+'%;height:'+(box[3]/IH*K*100)+'%';wrap.appendChild(cv);return cv;}
{const B=boardDefinition,stage=$('stage');for(const F of (B.decor30?.falls||[])){if(!stage||!Array.isArray(B.imageSize))break;
 const tint=Object.assign({water:'#ebfcff',ripple:'#d7f8ff',shade:'#082a3a'},F.tint||{}),C3=hex=>{const n=parseInt(hex.slice(1),16);return [n>>16,n>>8&255,n&255].join(',');},cW=C3(tint.water),cR=C3(tint.ripple),cS=C3(tint.shade),[x0,y0,w,h]=F.box,TAU=Math.PI*2,frac=x=>x-Math.floor(x),cv=d30Layer(B,F.box,'d30-fall'),ctx=cv.getContext('2d',{willReadFrequently:true});
 const mk=()=>{const c=document.createElement('canvas');return [c,c.getContext('2d',{willReadFrequently:true})];},[oc,o]=mk(),[pc,q]=mk();let scale=1;
 const img=src=>{const i=new Image();i.decoding='async';i.onload=()=>{D30.dirty=true;};i.src=src;return i;};
 const hasC=!!F.curtain,cBase=hasC&&img(F.curtain.base),cMask=hasC&&img(F.curtain.mask),pBase=img(F.pool.base),pMask=img(F.pool.mask);
 new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);if(!r.width)return;for(const c of [cv,oc,pc]){c.width=Math.max(1,Math.round(r.width*dpr));c.height=Math.max(1,Math.round(r.height*dpr));}scale=cv.width/w;D30.dirty=true;}).observe(cv);
 // Graine déterministe pour les textures (même rendu à chaque chargement).
 let sd=F.seed||7;const rnd=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return (sd>>>0)/4294967296;};
 // Texture de filets, périodique verticalement (fréquences entières sur la hauteur) : défilement sans raccord.
 function streaks(Wt,Ht,n,wmin,wmax,alpha,sharp){const c=document.createElement('canvas');c.width=Wt*4;c.height=Ht*4;const g=c.getContext('2d',{willReadFrequently:true});g.scale(4,4);
  for(let k=0;k<n;k++){const x=rnd()*Wt,sw=wmin+rnd()*(wmax-wmin),f1=1+Math.floor(rnd()*2),f2=2+Math.floor(rnd()*3),p1=rnd()*TAU,p2=rnd()*TAU,a0=alpha*(.5+rnd()*.5);
   for(let y=0;y<Ht;y+=.5){const v=.38+.62*Math.pow(.5+.5*(.6*Math.sin(TAU*f1*y/Ht+p1)+.4*Math.sin(TAU*f2*y/Ht+p2)),sharp);g.fillStyle='rgba('+cW+','+(a0*v).toFixed(3)+')';for(const dx of [-Wt,0,Wt])g.fillRect(x+dx-sw/2,y,sw,.6);}}
  return c;}
 const cw=hasC?F.curtain.right-F.curtain.left:F.pool.rx*.5,sc=Math.min(1,cw/53),texA=hasC&&streaks(cw,F.curtain.periodA||36,Math.max(3,Math.round(14*sc)),.5,1.2,.5,2.2),texB=hasC&&streaks(cw,F.curtain.periodB||58,Math.max(2,Math.round(6*sc)),2.5*Math.max(.5,sc),5.5*Math.max(.5,sc),.2,1.4);
 function scroll(c,tex,per,off,alpha){const top=F.curtain.top,th=per,y=top-th+off;c.globalAlpha=alpha;for(let yy=y;yy<F.curtain.bottom+2;yy+=th)c.drawImage(tex,F.curtain.left,yy,cw,th);c.globalAlpha=1;}
 function draw(t0){const tm=performance.now(),t=t0+(F.phase||0),Lp=4.8,ph=frac(t/Lp),cx=F.pool.impact[0],cy=F.pool.impact[1];
  const prep=(c,g)=>{g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);g.setTransform(scale,0,0,scale,-x0*scale,-y0*scale);};
  // --- Bassin
  prep(pc,q);if(pBase.complete&&pBase.naturalWidth)q.drawImage(pBase,x0,y0,w,h);q.globalCompositeOperation='lighter';
  // Rides : partent du bord de la mousse, irrégulières et fragmentées, s'atténuent en s'éloignant.
  for(let i=0;i<3;i++){const u=frac(ph*2+i/3),rx=cw*.45+F.pool.rx*.62*u,ry=rx*F.pool.flat,al=Math.pow(1-u,1.5)*.4,seed=i*1.9+Math.floor(ph*2+i/3)*.7;q.strokeStyle='rgba('+cR+','+al.toFixed(3)+')';q.lineWidth=.5+1.1*(1-u);
   for(let k=0;k<7;k++){const a0=k/7*TAU+seed,a1=a0+TAU/7*(.45+.35*Math.abs(Math.sin(seed+k*2.3)));q.beginPath();for(let a=a0;a<=a1;a+=.12){const wob=1+.05*Math.sin(a*3+seed*2),px=cx+rx*wob*Math.cos(a),py=cy+3+u*3+ry*wob*Math.sin(a);if(a===a0)q.moveTo(px,py);else q.lineTo(px,py);}q.stroke();}}
  const nf=Math.max(3,Math.round(9*sc));for(let i=0;i<nf;i++){const a=i/nf*TAU,wob=Math.sin(TAU*(ph*4+i*.37)),rr=(2.4+1.1*Math.sin(TAU*(ph*2+i*.21)))*Math.max(.55,sc),fx=cx+(i-(nf-1)/2)*4.6*Math.max(.5,sc)+wob*1.2*sc,fy=cy+Math.cos(a*2)*1.6;
   d30Glow(q,fx,fy,rr*1.8,.2);}
  const ns=Math.max(4,Math.round(12*sc));for(let i=0;i<ns;i++){const u=frac(ph*6+i/ns),tt=u*.55,sx=(hasC?F.curtain.left+4:cx-cw/2)+((i*37)%Math.max(1,cw-8)),vx=((i%2)?-1:1)*(5+(i%3)*4)*Math.max(.5,sc),vy=-(16+(i%4)*5)*Math.max(.55,sc),px=sx+vx*tt,py=cy-1+vy*tt+.5*70*tt*tt,al=(1-u)*.75;
   if(py>cy+6)continue;q.fillStyle='rgba('+cW+','+al.toFixed(3)+')';q.beginPath();q.arc(px,py,.55+.35*(1-u),0,TAU);q.fill();}
  if(pMask.complete&&pMask.naturalWidth){q.globalCompositeOperation='destination-in';q.drawImage(pMask,x0,y0,w,h);}
  // --- Rideau (absent pour une simple marche : seules les rides et la mousse s'animent)
  if(hasC){prep(oc,o);if(cBase.complete&&cBase.naturalWidth)o.drawImage(cBase,x0,y0,w,h);o.globalCompositeOperation='lighter';
  const pa=F.curtain.periodA||36,pb=F.curtain.periodB||58;scroll(o,texB,pb,frac(ph*4)*pb,.75);scroll(o,texA,pa,frac(ph*8)*pa,.6);
  let g=o.createLinearGradient(0,F.curtain.top,0,F.curtain.top+7);g.addColorStop(0,'rgba('+cW+','+(.12+.43*sc).toFixed(3)+')');g.addColorStop(1,'rgba('+cW+',0)');o.fillStyle=g;o.fillRect(F.curtain.left-2,F.curtain.top,cw+4,7);
  for(let i=0;i<3;i++){const u=frac(ph*2+i/3),lx=F.curtain.left+cw*u;o.fillStyle='rgba(255,255,255,'+(.35*sc*Math.sin(Math.PI*u)).toFixed(3)+')';o.fillRect(lx-3,F.curtain.top+.5,6,1.6);}
  g=o.createLinearGradient(0,F.curtain.bottom-16,0,F.curtain.bottom);g.addColorStop(0,'rgba('+cW+',0)');g.addColorStop(1,'rgba('+cW+','+(.2+.05*Math.sin(TAU*ph*2)).toFixed(3)+')');o.fillStyle=g;o.fillRect(F.curtain.left-4,F.curtain.bottom-16,cw+8,16);
  // Volume : bords du rideau légèrement plus sombres (l'eau s'arrondit en tombant).
  o.globalCompositeOperation='source-over';g=o.createLinearGradient(F.curtain.left,0,F.curtain.right,0);g.addColorStop(0,'rgba('+cS+',.38)');g.addColorStop(.22,'rgba('+cS+',0)');g.addColorStop(.78,'rgba('+cS+',0)');g.addColorStop(1,'rgba('+cS+',.45)');o.fillStyle=g;o.fillRect(F.curtain.left-2,F.curtain.top,cw+4,F.curtain.bottom-F.curtain.top);
  if(cMask.complete&&cMask.naturalWidth){o.globalCompositeOperation='destination-in';o.drawImage(cMask,x0,y0,w,h);}}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(pc,0,0);if(hasC)ctx.drawImage(oc,0,0);D30.frames++;D30.drawMs+=performance.now()-tm;}
 D30.renderers.push({cv,draw});}}
// ---------------------------------------------------------------- DÉCOR 2.5D — RUISSEAUX (Canvas masqué)
// Très léger : quelques filets clairs en tirets qui glissent dans le sens du courant (trois couloirs, vitesses
// différentes), de petits reflets qui naissent, dérivent un peu vers l'aval et s'éteignent, des rides discrètes au
// bassin source. Masque en ruban le long de l'eau peinte : rochers, herbe et chemin ne sont jamais redessinés.
// Boucle de 6 s ; tous les décalages sont des multiples entiers du motif sur la boucle (aucun raccord).
{const B=boardDefinition,stage=$('stage');for(const R0 of (B.decor30?.streams||[])){if(!stage||!Array.isArray(B.imageSize))break;
 const [x0,y0,w,h]=R0.box,TAU=Math.PI*2,L=R0.loop||6,frac=x=>x-Math.floor(x),cv=d30Layer(B,R0.box,'d30-stream'),ctx=cv.getContext('2d',{willReadFrequently:true}),off=document.createElement('canvas'),o=off.getContext('2d',{willReadFrequently:true});let scale=1;
 const mask=new Image();mask.decoding='async';mask.onload=()=>{D30.dirty=true;};mask.src=R0.mask;
 new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);if(!r.width)return;cv.width=off.width=Math.max(1,Math.round(r.width*dpr));cv.height=off.height=Math.max(1,Math.round(r.height*dpr));scale=cv.width/w;D30.dirty=true;}).observe(cv);
 // Géométrie : abscisse curviligne et normales, couloirs décalés latéralement.
 const P=R0.path,cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const LEN=cum.at(-1);
 const nrm=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [-dy/l,dx/l];});
 const at=(s,lat)=>{s=Math.max(0,Math.min(LEN,s));let i=1;while(i<cum.length-1&&cum[i]<s)i++;const t=(s-cum[i-1])/((cum[i]-cum[i-1])||1),x=P[i-1][0]+(P[i][0]-P[i-1][0])*t,y=P[i-1][1]+(P[i][1]-P[i-1][1])*t,n=nrm[i];return [x+n[0]*lat,y+n[1]*lat];};
 const hw=R0.width/2,lanes=[{lat:-.34*hw,dash:[7,15],n:3,a:.16,lw:.9},{lat:.05*hw,dash:[11,19],n:4,a:.22,lw:1.2},{lat:.38*hw,dash:[5,13],n:5,a:.14,lw:.8}];
 for(const l of lanes)l.pts=P.map((p,i)=>[p[0]+nrm[i][0]*l.lat,p[1]+nrm[i][1]*l.lat]);
 let sd=R0.seed||7;const rnd=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return (sd>>>0)/4294967296;};
 const glints=Array.from({length:Math.max(4,Math.round(LEN/22))},()=>({s:rnd()*LEN*.92,lat:(rnd()-.5)*hw*1.1,k:1+Math.floor(rnd()*2),o:rnd(),r:.9+rnd()*.7}));
 function draw(t0){const tm=performance.now(),ph=frac((t0+(R0.phase||0))/L);
  o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,off.width,off.height);o.setTransform(scale,0,0,scale,-x0*scale,-y0*scale);o.globalCompositeOperation='lighter';o.lineCap='round';o.lineJoin='round';
  // Courant : tirets qui avancent vers l'aval (offset négatif = sens du tracé).
  for(const l of lanes){const per=l.dash[0]+l.dash[1];o.setLineDash(l.dash);o.lineDashOffset=-ph*per*l.n*2;o.strokeStyle='rgba(225,235,255,'+l.a+')';o.lineWidth=l.lw;o.beginPath();l.pts.forEach((p,i)=>i?o.lineTo(p[0],p[1]):o.moveTo(p[0],p[1]));o.stroke();}
  o.setLineDash([]);
  // Reflets : naissent, dérivent de 10 unités vers l'aval, s'éteignent.
  for(const g of glints){const u=frac(ph*g.k+g.o),[x,y]=at(g.s+u*10,g.lat),al=Math.pow(Math.sin(Math.PI*u),2)*.55,rr=g.r*(.7+.3*Math.sin(Math.PI*u));d30Glow(o,x,y,rr*2.2,al);}
  // Rides discrètes au bassin source.
  if(R0.pool){const [cx,cy,rx,ry]=R0.pool;for(let i=0;i<2;i++){const u=frac(ph*2+i/2),k=.25+.7*u;o.strokeStyle='rgba(225,235,255,'+(Math.pow(1-u,1.5)*.28).toFixed(3)+')';o.lineWidth=.5+.7*(1-u);o.beginPath();o.ellipse(cx,cy,rx*k,ry*k,0,0,TAU);o.stroke();}}
  if(mask.complete&&mask.naturalWidth){o.globalCompositeOperation='destination-in';o.drawImage(mask,x0,y0,w,h);}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(off,0,0);D30.frames++;D30.drawMs+=performance.now()-tm;}
 D30.renderers.push({cv,draw});}}
// Boucle unique du décor : temps du jeu (pause, vitesse), mouvement réduit et effets coupés = image fixe, 30 i/s au plus.
{let last=null,lastDraw=-1,lastWall=0;function tick(now){requestAnimationFrame(tick);const on=D30.mode==='nouveau';for(const r of D30.renderers)r.cv.style.display=on?'':'none';if(!on||D30.manual||!D30.renderers.length)return;
  const clk=game?.clock;if(typeof clk==='number'){if(last!==null){const dt=clk-last;if(dt>0&&dt<.5)D30.t+=dt;}last=clk;}
  /* Fluide : une seule image. Ces canevas étaient relus depuis la carte graphique à chaque passe (≈ 7 ms chacun sur téléphone). */const still=PERF41.level==='fluide'||f30FxLevel==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches,tt=still?0:D30.t;
  if(!D30.dirty&&(tt===lastDraw||now-lastWall<1000/D30.fps-2))return;D30.dirty=false;lastDraw=tt;lastWall=now;const c0=performance.now();for(const r of D30.renderers)r.draw(tt);
  // Moyenne glissante du coût : au-delà de 4 ms par passe, cadence 12 i/s ; au-delà de 8 ms, 8 i/s (mobile modeste).
  D30.cost=(D30.cost??0)*.9+(performance.now()-c0)*.1;D30.fps=D30.cost>8?8:D30.cost>4?12:20;}
 requestAnimationFrame(tick);}

// ---------------------------------------------------------------- AUGMENT PRISMATIQUE « Emblème des familles » (une fois par partie)
// Deux points virtuels, actifs même si aucun gardien de la famille n'est déployé.
function f30Emblem(){return game&&chaosActive()&&game.chaosAugments?.includes('emblem')?CHAOS.emblemPoints(game.emblem30):[];}
{const old=currentSynergies;currentSynergies=function(...a){return CHAOS.applyEmblem(old(...a),f30Emblem(),CATALOG.families);};}
function f30EmblemOpen(afterWave){game.augmentPending={afterWave,ids:CATALOG.families.map(f=>f.id),kind:'emblem30'};renderAugmentModal();$('augmentModal').classList.remove('hidden');$('augmentModal').querySelector('[data-aug]')?.focus();}
{const old=renderAugmentModal;renderAugmentModal=function(...a){const p=game?.augmentPending;if(!(p?.kind==='emblem30'&&chaosActive()))return old(...a);const syn=R.calculateSynergies(boardIds(),CATALOG);
 $('augmentTitle').textContent='Emblème des familles';$('augmentSub').textContent='+1 gardien dans la famille choisie';const exit=$('simple-augment-exit');if(exit)exit.style.display='none';
 $('augmentBody').innerHTML=CATALOG.families.map(f=>{const n=syn.family_counts[f.id]||0,next=f.tiers.find(t=>t.required_distinct>n),txt=F30.text(f.id),fx=f30On(f.id)&&txt?txt.name:'';return '<button type="button" class="aug-card emblem30-card" data-aug="'+f.id+'" style="--family-ink:'+f.color+'" aria-label="'+f.name+' : '+n+' → '+(n+1)+'"><span class="aug-head"><span class="f30-logo">'+f.icon+'</span><strong>'+f.name+'</strong><em>'+(n?n+' → '+(n+1):'0')+'</em></span><span class="aug-desc">'+(fx?fx+' · ':'')+(!n?'compte dès qu’un gardien de la famille est déployé':next?(next.required_distinct-n-1<=0?'débloque le palier '+next.required_distinct:'palier '+next.required_distinct+' : encore '+(next.required_distinct-n-1)):'palier maximal atteint')+'</span></button>';}).join('');};}
{const old=chooseAugment;chooseAugment=function(id){const p=game?.augmentPending;if(p?.kind==='emblem30'&&chaosActive()){if(!Array.isArray(id)||id.length!==2||id.some(f=>!p.ids.includes(f)))return;game.emblem30=id.slice();game.augmentPending=null;const exit=$('simple-augment-exit');if(exit)exit.style.display='';$('augmentModal').classList.add('hidden');const f=CATALOG.families.find(x=>x.id===id[0]);chaosBurst({x:180,y:280},'EMBLÈME · +2',f.color);f30ApplyTexts();redraw();$('waveNowBtn')?.focus();return;}
 const before=game?.chaosAugments?.length||0,r=old(id);if(id==='emblem'&&chaosActive()&&game.chaosAugments.length>before&&!game.emblem30&&!game.augmentPending)f30EmblemOpen(p?.afterWave??game.completedWaves);return r;};}
{const old=chaosSnapshot;chaosSnapshot=function(){const s=old();if(s&&game?.emblem30)s.emblem30=game.emblem30;return s;};}
{const old=chaosRestore;chaosRestore=function(saved){old(saved);game.emblem30=CHAOS.emblemPoints(saved?.emblem30);if(!game.emblem30.length)game.emblem30=null;if(game.chaosAugments?.includes('emblem')&&!game.emblem30&&!game.augmentPending)f30EmblemOpen(game.completedWaves);else if(game.augmentPending?.kind==='emblem30'){renderAugmentModal();$('augmentModal').classList.remove('hidden');}};}

// ---------------------------------------------------------------- VAGUES SPÉCIALES : boss invocateur (mode Chaos, toutes les 20 vagues)
// Un seul boss, très solide mais tuable. Il s'arrête un instant pour invoquer des Ombres (Naissante rapide, Éveillée, Exaltée lente et
// résistante) qui marchent vers le sanctuaire ; tant qu'elles vivent, les attaques des gardiens les visent en priorité. ALERTE rouge avant l'arrivée.
const B30_ART={naissante:'../art/crepuscule/naissante.webp',eveillee:'../art/crepuscule/eveillee.webp',exaltee:'../art/crepuscule/exaltee.webp'};
const B30_NAME={naissante:'Ombre naissante',eveillee:'Ombre éveillée',exaltee:'Ombre exaltée'};
function b30Off(){try{return new URLSearchParams(location.search).get('family30boss')==='off';}catch{return false;}}
function b30Is(n){return !!game&&chaosActive()&&!b30Off()&&F30.isBossWave(n);}
function b30WaveHp(n){return CHAOS.wave(game.shopSeed,n).spawns.reduce((t,x)=>t+CHAOS.stats(x.kind,n).hp,0);}
function b30Alert(on){let el=document.querySelector('.alert30');if(!on){el?.remove();return;}if(!el){el=document.createElement('div');el.className='alert30';el.setAttribute('role','alert');el.innerHTML='<strong>ALERTE</strong><span>Boss invocateur en approche</span>';document.body.appendChild(el);}const r=$('stage')?.getBoundingClientRect();if(r&&r.width){el.style.left=(r.left+r.width/2)+'px';el.style.top=(r.top+r.height*.4)+'px';}}
{const original=waveSpecs;waveSpecs=function(n){const spawns=original(n);if(!b30Is(n))return spawns;return [{at:F30.CONFIG.bossWaves.alert,kind:'boss'}];};}
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(game&&game.wave!==before){game.boss30=b30Is(game.wave)?{wave:game.wave,clock:0,id:null,summons:0,summoned:0}:null;b30Alert(!!game.boss30);if(game.boss30){const t=$('waveBanner');if(t)t.textContent='VAGUE '+game.wave+' · BOSS INVOCATEUR';}}return r;};}
{const original=spawnEnemy;spawnEnemy=function(kind,...a){const r=original(kind,...a),b=game?.boss30;if(b&&kind==='boss'&&b.id==null&&chaosActive()){const e=game.enemies.at(-1),c=F30.CONFIG.bossWaves,base=CHAOS.stats('boss',game.wave),hp=Math.max(1,Math.round(Math.max(b30WaveHp(game.wave)*F30.bossHpFactor(game.wave),game.wave>=40?base.hp*1.15:0)));
 b.id=e.id;Object.assign(e,{hp,maxHp:hp,speed:c.speed,leak:c.leak,award:base.award*3,boss30:true,summonClock:c.summon.first,channel30:0});b30Alert(false);}return r;};}
{
 const original=updateEnemy;
 updateEnemy=function(e,dt){
  if(e?.boss30&&e.channel30>0){e.channel30=Math.max(0,e.channel30-dt);return;}
  if(e?.summon30&&e.appear30>0){
   const wait=Math.min(dt,e.appear30);
   e.appear30-=wait;
   dt-=wait;
   if(dt<=0)return;
  }
  return original(e,dt);
 };
}
function b30Spawn(boss,stage,i){const st=F30.CONFIG.bossWaves.stages[stage],s=F30.summonStats(stage,CHAOS.stats(st.base,game.wave));
 const e={id:uid++,kind:'summon30',stage30:stage,summon30:true,x:boss.x,y:boss.y,progress:boss.progress,segment:boss.segment,hp:s.hp,maxHp:s.hp,speed:s.speed,award:s.award,leak:s.leak,slowTime:0,appear30:.35+i*.025};
 game.enemies.push(e);try{deathKnown.set(e.id,e);}catch{}game.boss30.summoned++;game.waveTotal=(game.waveTotal||1)+1;return e;}
function b30Tick(dt){const b=game.boss30,c=F30.CONFIG.bossWaves;b.clock+=dt;if(b.id==null){b30Alert(true);return;}const boss=game.enemies.find(e=>e.id===b.id&&e.hp>0&&!e.reached);if(!boss)return;
 if(boss.channel30>0)return;boss.summonClock-=dt;if(boss.summonClock>0)return;const plan=F30.summonPlan?F30.summonPlan(game.wave):{interval:c.summon.interval,maxAlive:c.summon.maxAlive};boss.summonClock=plan.interval;const alive=game.enemies.filter(e=>e.summon30&&e.hp>0&&!e.reached).length;if(alive>=plan.maxAlive)return;
 boss.channel30=c.summon.channel;b.summons++;F30.bossSummons(boss.hp/boss.maxHp,game.wave).slice(0,plan.maxAlive-alive).forEach((stage,i)=>b30Spawn(boss,stage,i));skillLabel({x:boss.x,y:boss.y-18},'INVOCATION');}
{const old=updateBattle;updateBattle=function(dt){if(game?.boss30&&game.waveActive&&!game.paused&&!game.finished&&!game.augmentPending&&chaosActive())b30Tick(dt);return old(dt);};}
{const old=shoot;shoot=function(u,slot,plan,syn){if(game?.boss30&&chaosActive()&&game.enemies.some(e=>e.summon30&&e.hp>0&&!e.reached))plan={...plan,priority_kind:'summon30'};return old(u,slot,plan,syn);};}
{const old=completeWave;completeWave=function(...a){if(game)game.boss30=null;b30Alert(false);return old(...a);};}
{const old=newGame;newGame=function(...a){b30Alert(false);const r=old(...a);if(game)game.boss30=null;return r;};}
{const original=renderEnemies;renderEnemies=function(){original();if(!game)return;for(const e of game.enemies){if(!e.summon30&&!e.boss30)continue;const node=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!node)continue;
 if(e.boss30){node.classList.add('boss30');node.classList.toggle('summoning30',(e.channel30||0)>0);continue;}
 node.classList.toggle('appearing30',e.appear30>0);
 if(!node.dataset.s30){node.dataset.s30=e.stage30;node.classList.add('summon30','stage-'+e.stage30);node.setAttribute('aria-label',B30_NAME[e.stage30]);const svg=node.querySelector('svg');const img=document.createElement('img');img.className='summon30-art';img.alt='';img.decoding='async';img.src=B30_ART[e.stage30];if(svg)svg.replaceWith(img);else node.prepend(img);}}};}
window.ElementalFamily30Debug={get decor(){return D30.mode},set decor(v){d30SetMode(v)},get decorTime(){return D30.t},set decorTime(v){D30.t=+v||0;D30.dirty=true},get decorStats(){return {frames:D30.frames,drawMs:D30.drawMs,fps:D30.fps,cost:D30.cost}},decorDraw:t=>{D30.manual=true;for(const r of D30.renderers)r.draw(t);},get boss30(){return game?.boss30},b30Tick:dt=>b30Tick(dt),get state(){return game?.f30},get stats(){return game?.f30Stats},get flags(){return game?.f30Flags},get fx(){return f30FxLevel},set fx(v){f30FxOverride=v==null?null:F30.fxLevel(v);f30FxLevel=f30FxOverride??f30ReadFx();document.documentElement.dataset.f30fx=f30FxLevel;f30SkySignature='';f30GroundSignature='';if(f30FxLevel==='off'){f30Layer.replaceChildren();}},F30,resolveClone:f30ResolveClone,rollEcho:f30RollEcho,startDemo:f30StartDemo,constellation:()=>f30Constellation(currentSynergies()),setFlags(flags){try{localStorage.setItem(F30.STORAGE_KEY,JSON.stringify(flags||{}));}catch{}if(game){game.f30Flags=F30.resolveFlags(flags||{});f30ApplyTexts();redraw();}return game?.f30Flags;}};
{const demo=new URLSearchParams(location.search).get('family30demo');if(demo)setTimeout(()=>{try{f30StartDemo(demo);}catch(error){console.error('Démo V0.30 :',error);}},0);}
// FAMILY30_RUNTIME_END
