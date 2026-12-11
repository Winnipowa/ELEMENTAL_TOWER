// FUSION31_RUNTIME_BEGIN
// ---------------------------------------------------------------- V0.31 — AUGMENTS DE FUSION (mode Chaos)
// Registre : meta/engine/fusion-augments.js (ElementalFusions31). Un augment de fusion obtenu n'agit que si ses deux
// familles sont réunies sur le terrain (2 gardiens distincts chacune) ; sinon il reste acquis mais inactif.
// Les effets réutilisent les mécanismes existants (dealDamage, f30With, charges Braise, clones Écho, inspiration) et
// sont étiquetés « fusion » : ils ne relancent ni chaîne, ni éclat, ni clone, ni fusion (aucune récursion).
const F31=window.ElementalFusions31;let f31Off=false;try{f31Off=new URLSearchParams(location.search).get('fusion31')==='off';}catch{}
function f31Stats(){if(!game)return null;return game.f31Stats||(game.f31Stats={});}
function f31Stat(id){const s=f31Stats();return s[id]||(s[id]={triggers:0,damage:0,targets:0,extra:0});}
function f31Counts(){const c=f30Cached();return c.f31counts||(c.f31counts=F31.familyCounts(boardIds(),CATALOG));}
function f31Owned(id){return !!game?.chaosAugments?.includes(id);}
function f31Active(id){return !f31Off&&!!game&&chaosActive()&&f31Owned(id)&&F31.active(id,f31Counts());}
function f31Cfg(id){return F31.BY_ID[id].config;}
// Plafond d'effets VISUELS de fusion : au plus 10 par seconde de jeu (les dégâts, eux, sont toujours appliqués).
let f31FxWindow=0,f31FxCount=0;function f31FxOk(){if(!game)return false;const t=Math.floor(game.clock);if(t!==f31FxWindow){f31FxWindow=t;f31FxCount=0;}if(f31FxCount>=10){const st=f31Stats();st.fxSkipped=(st.fxSkipped||0)+1;return false;}f31FxCount++;return true;}
function f31Hit(e,power,id,cfg){if(!e||e.hp<=0||e.reached)return 0;const p=power*((e.kind==='boss'||e.elite29)?cfg.bossFactor:1),before=e.hp;dealDamage(e,p);const done=Math.max(0,before-Math.max(0,e.hp));const st=f31Stat(id);st.damage+=done;st.targets++;if(e.kind==='boss'||e.elite29||e.boss30)st.bossDamage=(st.bossDamage||0)+done;return done;}
function f31Around(center,radius,max,exclude){return game.enemies.filter(e=>e.hp>0&&!e.reached&&e!==exclude&&Math.hypot(e.x-center.x,e.y-center.y)<=radius).sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y)||a.id-b.id).slice(0,max);}

// ---- A. FOUDRE NOIRE (Foudre + Crépuscule) : chaque rebond d'une chaîne Foudre explose en ombre.
{const old=chaosAfterHit;chaosAfterHit=function(hit){const r=old(hit),src=f30Source;
 if(hit?.enemy&&hit.index>0&&src?.kind==='attack'&&src.u&&f30Is(src.u,'foudre')&&f31Active('black-lightning')){const cfg=f31Cfg('black-lightning'),u=src.u,key=game.clock+'|'+hit.projectile;
  if(u.f31Chain?.key!==key)u.f31Chain={key,n:0};if(u.f31Chain.n<cfg.maxExplosionsPerChain){u.f31Chain.n++;const factor=Math.min(cfg.maxFactor,cfg.base+cfg.perBounce*(hit.index-1)),power=(hit.damage||0)*factor,c={x:hit.enemy.x,y:hit.enemy.y};
   const st=f31Stat('black-lightning');st.triggers++;st.extra=Math.max(st.extra,hit.index);
   f30With({kind:'fusion',u},()=>withElement({type:'nyx',rank:u.rank},()=>{for(const e of f31Around(c,cfg.radius,cfg.maxTargets,hit.enemy))f31Hit(e,power,'black-lightning',cfg);}));
   if(f31FxOk()){if(hit.from)f30Beam('f31-black-arc',hit.from,c,260,1);const n=f30Node('f31-shadow-burst',c,520,1);if(n){f30Radius(n,cfg.radius);n.style.setProperty('--f31-power',String(Math.round(factor*100)/100));}}}}
 return r;};}

// ---- C. CHOC THERMIQUE (Braise + Givre) : un éclat ou une fracture de Givre sur un ennemi très brûlé → vapeur.
{const old=dealDamage;dealDamage=function(e,...a){const r=old(e,...a),src=f30Source;
 if(e&&(src?.kind==='shard'||src?.kind==='fracture'||(src?.kind==='skill'&&src.u&&f30Is(src.u,'givre')))&&f31Active('thermal-shock')){const cfg=f31Cfg('thermal-shock'),b=e.f30Burn;
  if(b&&b.until>game.clock&&b.charges>=cfg.minCharges&&(e.f31SteamReady||0)<=game.clock){e.f31SteamReady=game.clock+cfg.cooldown;const charges=b.charges;b.charges=Math.max(0,b.charges-cfg.consume);
   const power=f30MeanPower('braise')*(cfg.damage+cfg.perCharge*charges),c={x:e.x,y:e.y},st=f31Stat('thermal-shock');st.triggers++;
   f30With({kind:'fusion',u:src.u},()=>withElement({type:'solis',rank:1},()=>{for(const x of f31Around(c,cfg.radius,cfg.maxTargets,null))f31Hit(x,power,'thermal-shock',cfg);}));
   if(f31FxOk()){const n=f30Node('f31-steam',c,760,1);if(n)f30Radius(n,cfg.radius);}}}
 return r;};}

// ---- E. CONSTELLATION MIROIR (Aurore + Écho) : clone d'un gardien couvert par la constellation = clone astral + étoile.
let f31Mirror=false;
{const old=dealDamage;dealDamage=function(e,power,...a){if(f31Mirror&&f30Source?.kind==='clone'){const bonus=power*f31Cfg('mirror-constellation').cloneBonus;f31Stat('mirror-constellation').damage+=bonus;power+=bonus;}return old(e,power,...a);};}
{const old=f30ResolveClone;f30ResolveClone=function(c){const covered=(game.f30?.covered||[]).includes(c.slotIndex);if(!covered||!f31Active('mirror-constellation'))return old(c);
 const cfg=f31Cfg('mirror-constellation'),st=f31Stat('mirror-constellation');f31Mirror=true;let ok;try{ok=old(c);}finally{f31Mirror=false;}if(!ok)return ok;st.triggers++;
 const from=c.ghost||SLOTS[c.slotIndex];f30Node('f31-astral',from,760,1);
 if((game.f31StarReady||0)<=game.clock){let best=-1,bd=Infinity;game.board.forEach((u,i)=>{if(!u||i===c.slotIndex)return;const d=Math.hypot(SLOTS[i].x-SLOTS[c.slotIndex].x,SLOTS[i].y-SLOTS[c.slotIndex].y);if(d<bd){bd=d;best=i;}});
  if(best>=0){game.f31StarReady=game.clock+cfg.starCooldown;const ally=game.board[best];ally.inspireSpeed28=Math.max(ally.inspireSpeed28||0,cfg.haste);ally.inspireUntil28=Math.max(ally.inspireUntil28||0,game.clock+cfg.hasteTime);st.extra++;f30Beam('f31-star-beam',from,SLOTS[best],420,1);f30Node('f31-star',SLOTS[best],900,1);}}
 return ok;};}

// ---- Interface : état des fusions (actif / inactif), raison de la proposition, fiche des familles.
const F31_NAMES=()=>Object.fromEntries(CATALOG.families.map(f=>[f.id,f.name]));
function f31Line(id){const f=F31.BY_ID[id],on=F31.active(id,f31Counts()),txt=window.Cond32?.short(id)||(on?'Active':'Inactive');return '<span class="f31-cond '+(on?'on':'off')+'">'+txt+' · '+F31.progress(id,f31Counts(),F31_NAMES())+'</span>';}
{const old=chaosCard;chaosCard=function(id,choose){const html=old(id,choose);const f=F31.BY_ID[id];if(!f||!game)return html;const why=choose?'<span class="f31-why">Fusion '+f.families.map(x=>F31_NAMES()[x]).join(' + ')+f31Line(id)+'</span>':f31Line(id);
 return html.replace(/(<\/strong>)/,'$1'+why).replace(/class="(chaos-choice|simple-owned-power)/,'class="$1 f31-card');};}
{const old=clarityPaint;clarityPaint=function(...a){const r=old(...a);if(game)for(const b of runPowers.querySelectorAll('[data-run-power]')){const id=b.dataset.runPower;if(!F31.BY_ID[id])continue;const on=F31.active(id,f31Counts());b.classList.add('f31-power');b.classList.toggle('f31-inactive',!on);b.title=F31.BY_ID[id].title+' · '+(window.Cond32?.short(id)||(on?'active':'inactive'));}return r;};}
{const old=runPowers.onclick;runPowers.onclick=e=>{old?.(e);const btn=e.target.closest('[data-run-power]');const f=btn&&F31.BY_ID[btn.dataset.runPower];if(!f)return;const on=F31.active(f.id,f31Counts());if(window.Cond32?.open(f.id))return;
 showClarity(f.title+(on?' · active':' · inactive'),f.short+'\n\n'+f.description+'\n\nConditions : '+F31.progress(f.id,f31Counts(),F31_NAMES())+(on?'':'. Effet suspendu tant que les deux familles ne sont pas réunies.')+'\n\nInteractions : '+f.compat+'\n\nLimites : '+f.caps);};}
{const old=newGame;newGame=function(...a){const r=old(...a);if(game){game.f31Stats={};game.f31StarReady=0;}return r;};}
// Démonstration : ?fusion31demo=<identifiant>[&avant=1] ouvre une partie Chaos, composition dédiée 3★, vague 16, l'augment
// de fusion acquis (ou non avec avant=1) ; ?fusion31demo=<id>&inactive=1 montre l'augment acquis mais une famille absente.
const F31_DEMO={'black-lightning':['volt','raika','tempest','nyx','ombre','nocturne','luma','aqua'],'thermal-shock':['helia','noctis','pyra','flocon','cendre','cristal','solis','brume'],'mirror-constellation':['luma','lyra','vigie','elya','nyx','rune','aqua','mousse']};
function f31StartDemo(id,opts={}){const board=F31_DEMO[id];if(!board)return false;newGame('endless',{seed:3131,sessionId:'fusion31-demo'});if(game.augmentPending)chooseAugment(game.augmentPending.ids[0]);
 Object.assign(game,{gold:600,prep:0,wave:15,completedWaves:15,life:100,chaosAugments:opts.before?[]:[id]});let b=board.slice();if(opts.inactive){const fam=F31.BY_ID[id].families[1];b=b.map(x=>x&&CATALOG.guardian[x].family_ids.includes(fam)?'mousse':x);b=[...new Set(b)];while(b.length<8)b.push(null);}
 game.board=b.map(x=>x&&newUnit(x,3));for(const u of game.board)if(u)u.mana=70;game.bench.fill(null);redraw();if(!opts.paused)startWave();return true;}
try{const q=new URLSearchParams(location.search),id=q.get('fusion31demo');if(id&&F31.BY_ID[id])setTimeout(()=>{try{f31StartDemo(id,{before:q.get('avant')==='1',inactive:q.get('inactive')==='1'});}catch(e){console.warn(e);}},60);}catch{}
window.ElementalFusion31Debug={startDemo:f31StartDemo,F31,active:f31Active,counts:()=>f31Counts(),get stats(){return game?.f31Stats},set off(v){f31Off=!!v;}};
// FUSION31_RUNTIME_END
