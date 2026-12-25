// V41VS_RUNTIME_BEGIN
// V41 — Duel contre l'IA (règles : meta/engine/versus41.js). Mode Chaos infini lancé depuis Jouer › Duel contre l'IA.
// · Votre chemin : le vrai moteur. Les monstres envoyés par l'IA s'ajoutent à votre vague (repérables : anneau coloré +
//   icône du type) ; leurs résistances s'appliquent à chaque coup selon les familles du gardien qui frappe.
// · Chemin de l'IA : simulé sans affichage (mêmes ennemis que votre vague + vos envois) ; visible dans « Terrain adverse »,
//   sous un brouillard qui se lève autour de vos monstres.
// · Économie : vos envois coûtent de l'or de combat et rapportent un revenu à chaque fin de vague. L'IA reçoit le même
//   bonus de vague que vous, l'or de ses propres éliminations et le revenu de ses envois.
// · Issue : Nexus adverse à 0 = victoire ; le vôtre à 0 = défaite ; après 30 vagues, la plus grande vie l'emporte.
// · Performance : rien n'est dessiné tant que « Terrain adverse » est fermé (simulation seule, quelques dizaines d'ennemis).
const VS41=globalThis.ElementalVersus41,VS41_NEXT='elemental-tower.versus41.next',VS41_RUN='elemental-tower.versus41.run.v1',VS41_RESULT='elemental-tower.versus41.result';
let vs41=null,vs41Spec=null;
const vs41On=()=>!!(vs41&&game&&!vs41.done&&chaosActive()&&game.mode==='endless');
const vs41Families=type=>CATALOG.guardian?.[type]?.family_ids||[];
const vs41Esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function vs41Catalog(){return CATALOG.guardians.filter(g=>g.cost&&g.attack_damage).map(g=>({id:g.id,cost:g.cost,rarity:g.rarity,family_ids:g.family_ids,attack_damage:g.attack_damage,attack_cooldown_seconds:g.attack_cooldown_seconds}));}
function vs41Create(difficulty,seed){const ai=VS41.createAI({seed:(seed^0x5bd1e995)>>>0,difficulty,catalog:vs41Catalog(),slots:SLOTS,path:PATH});
 return {difficulty:ai.difficulty,session:game.expeditionId,ai,queue:[],sent:[],incoming:[],fog:VS41.fogCreate(SLOTS.length),seenByAI:{},lastIncoming:[],income:0,done:false,result:null,introSeen:false,log:[]};}
// Sauvegarde (reprise d'une partie « Sauver et quitter ») : l'IA sans ses tables fixes (catalogue, carte), recalculées.
function vs41Save(){if(!vs41)return;try{const {ai,...rest}=vs41,{catalog,slots,info,...aiState}=ai;localStorage.setItem(VS41_RUN,JSON.stringify({...rest,fog:{seen:vs41.fog.seen},ai:aiState}));}catch{}}
function vs41Restore(session){try{const s=JSON.parse(localStorage.getItem(VS41_RUN)||'null');if(!s||s.session!==session||s.done)return null;const base=VS41.createAI({seed:1,difficulty:s.difficulty,catalog:vs41Catalog(),slots:SLOTS,path:PATH});
 const ai={...base,...s.ai,catalog:base.catalog,slots:base.slots,info:base.info};ai.lane.active=false;ai.lane.enemies=[];ai.lane.queue=[];const known=x=>!!VS41.SIZES[x?.size];ai.sends=(ai.sends||[]).filter(known);ai.income=VS41.incomeOf(ai.sends);s.queue=(s.queue||[]).filter(known);s.sent=(s.sent||[]).filter(known);s.income=VS41.incomeOf(s.sent);return {...s,ai,fog:{seen:s.fog?.seen||Array(SLOTS.length).fill(null),visible:new Set()}};}catch{return null;}}

// ---- Démarrage : demande posée par l'application (Jouer › Duel) juste avant le lancement, ou reprise de la sauvegarde.
{const old=newGame;newGame=function(...a){const r=old(...a);vs41=null;vs41Spec=null;try{if(!game||game.mode!=='endless'||!chaosActive())return r;const resume=!!a[1]?.resume||game.wave>0;
 if(resume)vs41=vs41Restore(game.expeditionId);else{const req=JSON.parse(localStorage.getItem(VS41_NEXT)||'null');localStorage.removeItem(VS41_NEXT);
  if(req&&Date.now()-req.at<5*60_000&&VS41.DIFFICULTY[req.difficulty]){vs41=vs41Create(req.difficulty,game.shopSeed||1);localStorage.removeItem(VS41_RESULT);}}
 if(vs41){document.documentElement.classList.add('vs41-on');vs41Save();vs41Mount();}else document.documentElement.classList.remove('vs41-on');}catch(e){console.warn('duel',e);vs41=null;}vs41Paint();return r;};}

// ---- Liste d'apparition marquée : on sait quel élément de la vague le moteur fait apparaître (spawnEnemy(spawn.shift().kind)).
class VS41Spawn extends Array{shift(){const s=super.shift();vs41Spec=s||null;return s;}static get [Symbol.species](){return Array;}}
// Boss envoyé : il apparaît comme un démon résistant (pour ne pas devenir le boss de la vague), puis prend les stats du boss.
function vs41SpecsFor(list,n,from){return list.map((x,i)=>{const s=VS41.SIZES[x.size];return {at:2+i*.9,kind:s.base==='boss'?'tank':s.base,vs41:{type:x.type,size:x.size,from}};});}
// Vague de l'IA = mêmes ennemis que la vôtre (stats du moteur) + vos envois.
function vs41LaneSpecs(base,n){const bossWave=typeof b30Is==='function'&&b30Is(n);const out=base.filter(s=>!s.vs41).map(s=>{let st;try{st=CHAOS.stats(s.kind,n);}catch{st=CHAOS.stats('normal',n);}
  return {at:s.at,kind:s.kind,hp:st.hp*(s.kind==='boss'&&bossWave?3:1),speed:st.speed,leak:s.kind==='boss'?CHAOS.bossDamage(n):1,award:st.award};});
 vs41.queue.forEach((x,i)=>{const sz=VS41.SIZES[x.size],b=CHAOS.stats(sz.base,n),st=VS41.sentStats(x.size,b);out.push({at:2+i*.9,kind:sz.base,...st,type:x.type,size:x.size,sent:true});});return out;}
{const old=startWave;startWave=function(...a){const before=game?.wave;const r=old(...a);if(!vs41On()||!game.waveActive||game.wave===before)return r;const n=game.wave,base=Array.from(game.spawn);
 // 1. Vos envois partent sur le chemin de l'IA ; 2. l'IA décide ses envois de cette vague (ils arrivent chez vous maintenant).
 VS41.laneStart(vs41.ai,vs41LaneSpecs(base,n));vs41.sent.push(...vs41.queue);vs41.lastSent=vs41.queue.slice();vs41.queue=[];vs41.income=VS41.incomeOf(vs41.sent);
 const inc=VS41.aiPlan(vs41.ai,n);vs41.lastIncoming=inc;const extra=vs41SpecsFor(inc,n,'ai');game.spawn=VS41Spawn.from([...base,...extra].sort((x,y)=>x.at-y.at));game.waveTotal=game.spawn.length;
 if(inc.length)vs41Toast((inc.some(x=>x.size==='boss')?'⚠ BOSS ! ':'⚠ ')+'L’IA vous envoie '+vs41Summary(inc));vs41.fog.visible=new Set();vs41Save();vs41Paint();return r;};}
{const old=spawnEnemy;spawnEnemy=function(kind,...a){const spec=vs41Spec;vs41Spec=null;const r=old(kind,...a);if(spec?.vs41&&game){const e=game.enemies.at(-1),sz=VS41.SIZES[spec.vs41.size];
 if(e&&sz){e.vs41={...spec.vs41};if(sz.base==='boss'){const b=CHAOS.stats('boss',game.wave);Object.assign(e,{kind:'boss',hp:b.hp,maxHp:b.hp,speed:b.speed,award:b.award});}
  const st=VS41.sentStats(spec.vs41.size,{hp:e.maxHp,speed:e.speed,award:e.award,leak:sz.base==='boss'?CHAOS.bossDamage(game.wave):1});e.hp=e.maxHp=st.hp;e.leak=st.leak;e.award=st.award;}}return r;};}
// Résistances : multiplicateur selon les familles du gardien qui frappe (elementContext = attaque en cours).
// Deux voies : les attaques de base (ETRules.executeAttackPlan retire les PV lui-même, coefficient par cible via beforeHit)
// et tout le reste (sorts, brûlures, échos… via dealDamage).
// Libellé flottant (effect() du moteur est remplacé par des impacts sans texte) : 1 par monstre et par 1,4 s, 6 à l'écran au plus.
function vs41Tip(e,res){try{if(fx.querySelectorAll('.vs41-tip').length>=6)return;const el=document.createElement('span');el.className='vs41-tip '+(res?'vs41-tip-res':'vs41-tip-weak');el.textContent=res?'Résiste':'Efficace !';
 el.style.left=(e.x/W*100)+'%';el.style.top=((e.y-16)/H*100)+'%';fx.appendChild(el);setTimeout(()=>el.remove(),900);}catch{}}
let vs41Guard=1;
function vs41Mult(e){if(!e?.vs41)return vs41Guard;if(typeof elementContext==='undefined'||!elementContext?.type)return 1;const m=VS41.multiplier(e.vs41.type,vs41Families(elementContext.type));
 if(m!==1){const now=game?.clock||0;if(!e.vs41.tip||now-e.vs41.tip>1.4){e.vs41.tip=now;vs41Tip(e,m<1)}}return m;}
{const old=dealDamage;dealDamage=function(e,power,...a){return old(e,vs41&&e?power*vs41Mult(e):power,...a);};}
{const old=R.executeAttackPlan;R.executeAttackPlan=function(plan,ctx,...a){if(vs41&&ctx){const bh=ctx.beforeHit;ctx={...ctx,beforeHit:(t,pre,h)=>{const x=bh?bh(t,pre,h):1;return t?x*vs41Mult(t):x;}};}return old.call(this,plan,ctx,...a);};}
// Chemin de l'IA, brouillard et renseignement de l'IA, au rythme du jeu (pause et vitesse respectées).
{const old=updateBattle;let fogT=0;updateBattle=function(dt,...a){const r=old(dt,...a);if(!vs41On()||game.paused||game.finished||!(dt>0))return r;const ai=vs41.ai;
 if(ai.lane.active){const s=VS41.laneStep(ai,dt);if(s.leaks)vs41.flash=game.clock;}
 const g=VS41.guardFactor(game.enemies);if(g!==vs41Guard){vs41Guard=g;document.getElementById('battleZone')?.classList.toggle('vs41-guard-on',g<1);}
 fogT+=dt;if(fogT>=.1){fogT=0;const watchers=VS41.laneView(ai).filter(e=>e.sent).map(e=>({x:e.x,y:e.y,r:VS41.SIZES[e.size]?.reveal||40}));VS41.fogUpdate(vs41.fog,ai.board,ai.slots,watchers,game.wave);vs41.watchers=watchers;
  // Ce que l'IA voit de votre plateau : autour de SES monstres sur votre chemin.
  for(const e of game.enemies){if(!e.vs41||e.vs41.from!=='ai'||e.hp<=0)continue;const R=VS41.SIZES[e.vs41.size]?.reveal||40;for(let i=0;i<SLOTS.length;i++){const u=game.board[i];if(!u)continue;const key=game.wave+':'+i;if(vs41.seenByAI[key])continue;if(Math.hypot(SLOTS[i].x-e.x,SLOTS[i].y-e.y)<=R){vs41.seenByAI[key]=1;VS41.aiObserve(ai,vs41Families(u.type),game.wave);}}}
  vs41Paint();}
 if(ai.life<=0)vs41End('victory');return r;};}
// Fin de vague : même bonus de vague pour l'IA ; votre revenu d'envois ; contrôle de l'issue après la 30e vague.
{const old=completeWave;completeWave=function(...a){if(!vs41On())return old(...a);const before=game.gold,r=old(...a),bonus=Math.max(0,game.gold-before);const ai=vs41.ai;
 // Le chemin de l'IA se termine aussi (rattrapage instantané si ses ennemis marchent encore).
 let guard=0;while(ai.lane.active&&guard++<20000)VS41.laneStep(ai,.1);VS41.aiWaveEnd(ai,bonus);
 if(vs41.income){game.gold+=vs41.income;vs41Toast('+'+vs41.income+' ✦ · revenu de vos envois');}
 for(const k of Object.keys(vs41.seenByAI))if(!k.startsWith(game.wave+':'))delete vs41.seenByAI[k];
 vs41.log.push({wave:game.wave,life:Math.round(game.life),aiLife:ai.life,income:vs41.income,aiIncome:ai.income});vs41Save();
 const o=VS41.outcome({playerLife:game.life,aiLife:ai.life,wave:game.wave});if(o)vs41End(o);else{redraw();vs41Paint();}return r;};}
{const old=finish;finish=function(win,...a){if(vs41&&!vs41.done){vs41.done=true;vs41.result=win?'victory':'defeat';vs41Record();}return old(win,...a);};}
function vs41Record(){try{localStorage.setItem(VS41_RESULT,JSON.stringify({session:vs41.session,outcome:vs41.result,difficulty:vs41.difficulty,wave:game?.wave||0,life:Math.round(game?.life||0),aiLife:vs41.ai.life,sent:vs41.sent.length,received:vs41.ai.stats.sent,at:Date.now()}));localStorage.removeItem(VS41_RUN);}catch{}}
function vs41End(o){if(!vs41||vs41.done||!game||game.finished)return;vs41.result=o;vs41.done=true;vs41Record();vs41Toast(o==='victory'?'Victoire ! Le Nexus de l’IA est tombé.':'Défaite face à l’IA.');document.documentElement.classList.remove('vs41-on');finish(o==='victory');}
// Monstres envoyés : anneau et icône du type.
{const old=renderEnemies;const done=new Set();renderEnemies=function(...a){const r=old(...a);if(!vs41||!game)return r;for(const e of game.enemies){if(!e.vs41||done.has(e.id))continue;const n=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!n)continue;done.add(e.id);
 const t=VS41.TYPES[e.vs41.type];n.classList.add('vs41-sent','vs41-'+e.vs41.size,'vs41-tint-'+(VS41.SIZES[e.vs41.size]?.tint||1));n.style.setProperty('--vs41',t.color);const b=document.createElement('i');b.className='vs41-badge';b.textContent=t.icon;b.setAttribute('aria-hidden','true');n.appendChild(b);}if(done.size>400)done.clear();return r;};}

// ---- Interface. Bande du duel (sous l'en-tête), panneau d'envoi, terrain adverse, aide.
const vs41Summary=list=>{const c={};for(const x of list){const k=x.size+'|'+x.type;c[k]=(c[k]||0)+1;}return Object.entries(c).map(([k,v])=>{const [z,t]=k.split('|');return VS41.TYPES[t].icon+' '+(VS41.SIZES[z]?.short||z)+(v>1?' ×'+v:'');}).join(', ');};
function vs41Toast(text){try{if(typeof toast==='function')toast(text);}catch{}}
let vs41Ui=null,vs41Sel={type:'braise'};
function vs41Mount(){if(vs41Ui){vs41Ui.bar.hidden=false;return;}const top=document.querySelector('#battle .battle-top');if(!top)return;
 const bar=document.createElement('div');bar.id='vs41-bar';bar.innerHTML='<div class="vs41-lives" aria-live="polite"><span class="vs41-me">♥ <b data-vs41="life">100</b><small>Vous</small></span><span class="vs41-x">⚔</span><span class="vs41-ai">♥ <b data-vs41="ai">100</b><small data-vs41="diff">IA</small></span></div>'+
  '<button type="button" class="vs41-btn" data-vs41-open="scout" aria-label="Voir le terrain de l’IA">👁<span>Terrain IA</span></button><button type="button" class="vs41-btn vs41-send-btn" data-vs41-open="send"><b>➤ Envoyer</b><small data-vs41="income">+0 ✦/vague</small><em data-vs41="queue" hidden></em></button>';
 top.after(bar);
 const send=document.createElement('section');send.id='vs41-send';send.className='vs41-sheet';send.hidden=true;send.setAttribute('role','dialog');send.setAttribute('aria-label','Envoyer des monstres à l’IA');
 const scout=document.createElement('section');scout.id='vs41-scout';scout.hidden=true;scout.setAttribute('role','dialog');scout.setAttribute('aria-label','Terrain de l’IA');
 scout.innerHTML='<header><strong>Terrain de l’IA</strong><span data-vs41="scoutinfo"></span><button type="button" class="vs41-close" data-vs41-close aria-label="Fermer">✕</button></header><canvas width="360" height="500"></canvas><p class="vs41-legend">Le brouillard se lève autour de <b>vos monstres</b> quand ils traversent ce terrain. Les gardiens déjà vus restent affichés (vague indiquée).</p>';
 const intro=document.createElement('section');intro.id='vs41-intro';intro.className='vs41-sheet vs41-intro';intro.hidden=true;intro.setAttribute('role','dialog');
 document.getElementById('battle').append(send,scout,intro);vs41Ui={bar,send,scout,intro,canvas:scout.querySelector('canvas'),imgs:{}};
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-vs41-open]');if(b)vs41Open(b.dataset.vs41Open);});
 for(const el of [send,scout,intro])el.addEventListener('click',vs41Click);
 if(!vs41.introSeen)vs41Open('intro');}
function vs41Open(what){if(!vs41Ui)return;for(const k of ['send','scout','intro'])vs41Ui[k].hidden=k!==what||!vs41Ui[k].hidden&&k===what&&what!=='intro';
 document.documentElement.classList.toggle('vs41-sheet-open',!vs41Ui.send.hidden||!vs41Ui.intro.hidden);if(!vs41Ui.scout.hidden)vs41Place();vs41Paint(true);}
function vs41Place(){const z=document.getElementById('battleZone')?.getBoundingClientRect();if(!z)return;Object.assign(vs41Ui.scout.style,{left:z.left+'px',top:z.top+'px',width:z.width+'px',height:z.height+'px'});}
function vs41Click(e){const t=e.target.closest('button');if(!t)return;
 if(t.matches('[data-vs41-close]')){if(t.closest('#vs41-intro')&&vs41){vs41.introSeen=true;vs41Save();}t.closest('section').hidden=true;document.documentElement.classList.remove('vs41-sheet-open');return;}
 if(t.dataset.vs41Type){vs41Sel.type=t.dataset.vs41Type;vs41Paint(true);return;}
 if(t.dataset.vs41Size&&vs41On()){const ok=VS41.canSend({gold:game.gold,queue:vs41.queue,wave:game.wave,size:t.dataset.vs41Size,type:vs41Sel.type});if(!ok.ok){vs41Toast(ok.why);return;}
  game.gold-=VS41.SIZES[t.dataset.vs41Size].cost;vs41.queue.push({size:t.dataset.vs41Size,type:vs41Sel.type});redraw();vs41Save();vs41Paint(true);return;}
 if(t.dataset.vs41Remove!=null&&vs41On()){const i=+t.dataset.vs41Remove,x=vs41.queue[i];if(!x)return;vs41.queue.splice(i,1);game.gold+=VS41.SIZES[x.size].cost;redraw();vs41Save();vs41Paint(true);}}
// Rendu : bande à chaque rafraîchissement (léger, seulement si une valeur change) ; panneaux seulement s'ils sont ouverts.
const vs41Last={};function vs41Set(key,val){if(vs41Last[key]===val)return;vs41Last[key]=val;const el=vs41Ui?.bar.querySelector('[data-vs41="'+key+'"]');if(el)el.textContent=val;}
function vs41Paint(force){if(!vs41Ui)return;const on=!!vs41&&!vs41.done;vs41Ui.bar.hidden=!vs41;if(!vs41)return;const ai=vs41.ai;
 vs41Set('life',String(Math.max(0,Math.round(game?.life||0))));vs41Set('ai',String(ai.life));vs41Set('diff','IA · '+VS41.DIFFICULTY[vs41.difficulty].name);vs41Set('income','+'+vs41.income+' ✦/vague');
 const q=vs41Ui.bar.querySelector('[data-vs41="queue"]'),qt=vs41.queue.length?String(vs41.queue.length):'';if(vs41Last.queue!==qt){vs41Last.queue=qt;q.textContent=qt;q.hidden=!qt;}
 vs41Ui.bar.classList.toggle('vs41-hit',!!vs41.flash&&game?.clock-vs41.flash<.6);
 if(!vs41Ui.send.hidden&&(force||vs41Last.gold!==Math.floor(game?.gold||0))){vs41Last.gold=Math.floor(game?.gold||0);vs41PaintSend(on);}
 if(!vs41Ui.intro.hidden&&force)vs41PaintIntro();
 if(!vs41Ui.scout.hidden)vs41PaintScout();}
// Illustration du démon (même dessin qu'en combat, teinté de rouge par la feuille de style), gardée en cache.
const vs41ArtCache={};function vs41Art(kind,wave){const k=kind+(kind==='boss'?Math.floor((wave||0)/CHAOS.BOSS_INTERVAL)%2:'');try{return vs41ArtCache[k]??=demonSVG(kind,wave||1);}catch{return '';}}
function vs41TypeLine(t){return '<span class="vs41-res">Résiste à '+VS41.FAMILY_NAMES[VS41.resistTo(t)]+'</span> · <span class="vs41-weak">Craint '+VS41.FAMILY_NAMES[VS41.weakTo(t)]+'</span>';}
function vs41PaintSend(on){const gold=Math.floor(game?.gold||0),wave=game?.wave||0,t=vs41Sel.type;
 vs41Ui.send.innerHTML='<header><strong>Envoyer à l’IA</strong><span class="vs41-gold">✦ '+gold+'</span><button type="button" class="vs41-close" data-vs41-close aria-label="Fermer">✕</button></header>'+
  '<p class="vs41-note">Ils rejoignent <b>la prochaine vague de l’IA</b>. Chaque envoi rapporte de l’or <b>à chaque fin de vague</b>, jusqu’à la fin du duel.</p>'+
  '<div class="vs41-types" role="radiogroup" aria-label="Élément des démons">'+VS41.CYCLE.map(id=>{const x=VS41.TYPES[id];return '<button type="button" role="radio" aria-checked="'+(id===t)+'" data-vs41-type="'+id+'" style="--vs41:'+x.color+'"><span>'+x.icon+'</span>'+x.name+'</button>';}).join('')+'</div>'+
  '<p class="vs41-typeinfo">'+vs41TypeLine(t)+'</p><div class="vs41-sizes">'+Object.values(VS41.SIZES).map(s=>{const c=VS41.canSend({gold,queue:vs41.queue,wave,size:s.id,type:t});const locked=wave+1<s.unlock;
   return '<button type="button" data-vs41-size="'+s.id+'"'+(on&&c.ok?'':' aria-disabled="true"')+' class="'+(locked?'vs41-locked':'')+'"><span class="vs41-art vs41-tint-'+s.tint+'" aria-hidden="true">'+vs41Art(s.base,wave)+'</span><strong>'+s.name+'</strong><span class="vs41-cost">✦ '+s.cost+'</span><span class="vs41-inc">+'+s.income+' ✦/vague</span><small>'+(locked?'Dès la vague '+s.unlock:'PV ×'+s.hp+' · '+s.text)+'</small></button>';}).join('')+'</div>'+
  '<div class="vs41-queue"><span>Prochaine vague · '+vs41.queue.length+'/'+VS41.RULES.maxQueue+'</span>'+(vs41.queue.length?vs41.queue.map((x,i)=>'<button type="button" data-vs41-remove="'+i+'" aria-label="Retirer '+VS41.SIZES[x.size].name+' '+VS41.TYPES[x.type].name+' (remboursé)" style="--vs41:'+VS41.TYPES[x.type].color+'">'+VS41.TYPES[x.type].icon+' '+VS41.SIZES[x.size].name+' ✕</button>').join(''):'<em>Aucun envoi en attente.</em>')+'</div>'+
  (vs41.lastIncoming?.length?'<p class="vs41-note vs41-warn">Cette vague, l’IA vous a envoyé '+vs41Summary(vs41.lastIncoming)+'.</p>':'');}
function vs41PaintIntro(){const cyc=VS41.CYCLE.map(id=>VS41.TYPES[id].icon+' '+VS41.TYPES[id].name).join(' › ');
 vs41Ui.intro.innerHTML='<header><strong>Duel contre l’IA · '+VS41.DIFFICULTY[vs41.difficulty].name+'</strong></header><p class="vs41-pitch">Un seul sanctuaire peut y échapper, le vôtre peut-être ?</p><ul class="vs41-rules"><li><b>Défendez</b> votre Nexus comme d’habitude. L’IA fait de même sur son propre terrain, contre les mêmes vagues.</li>'+
  '<li><b>➤ Envoyer</b> : achetez des démons <b style="color:#ff7a7a">rouges</b> avec votre or de combat : fragile, démon, résistant (protège les démons de base), saboteur (attaque les gardiens)… jusqu’au boss. Ils rejoignent la prochaine vague de l’IA, et chacun vous rapporte de l’or à chaque vague.</li>'+
  '<li><b>Élément</b> de vos démons : chaque famille bat la suivante — '+cyc+' › '+VS41.TYPES[VS41.CYCLE[0]].icon+'. Un démon résiste à sa famille (−50 %) et craint celle qui le bat (+50 %). Aurore, Crépuscule et Écho sont neutres.</li>'+
  '<li><b>👁 Terrain IA</b> : caché par un brouillard, dévoilé autour de vos monstres. L’IA ne voit votre plateau que de la même façon.</li><li><b>Victoire</b> : Nexus de l’IA à 0, ou plus de vie qu’elle après '+VS41.RULES.maxWaves+' vagues.</li></ul><button type="button" class="primary wide" data-vs41-close>Commencer le duel</button>';}
function vs41Img(id,rank){const k=id+rank;let im=vs41Ui.imgs[k];if(!im){im=new Image();im.src='../art/galaxy/'+id+'-r'+Math.max(1,Math.min(5,rank))+'.webp';im.onerror=()=>{im.src=ET_ASSETS.guardians?.[id]||'';im.onerror=null;};vs41Ui.imgs[k]=im;}return im;}
let vs41ScoutT=0;
// Visuels des démons pour la vue « Terrain IA » : le SVG du jeu converti en image, teinté de rouge pour vos envois (0 = démon normal de l'IA).
const VS41_SCOUT_W={fast:30,normal:34,tank:44,raider:38,boss:70},vs41Sprites={},VS41_TINT=[0,.34,.5,.66],
 // Même teinte que sur votre terrain (versus41.css) ; à défaut de filtre canvas, voile rouge.
 VS41_FILTER=['','sepia(1) saturate(5) hue-rotate(-46deg) brightness(.95)','sepia(1) saturate(7.5) hue-rotate(-48deg) brightness(.8) contrast(1.15)','sepia(1) saturate(10) hue-rotate(-50deg) brightness(.64) contrast(1.35)'];
function vs41Sprite(kind,tint,wave){const k=kind+'|'+tint+'|'+(kind==='boss'?Math.floor(wave/CHAOS.BOSS_INTERVAL)%2:'');let c=vs41Sprites[k];if(c)return c.ready?c.cv:null;
 c=vs41Sprites[k]={ready:false,cv:null};let svg='';try{svg=demonSVG(kind,wave);}catch{return null;}if(!svg)return null;
 const href=/<image[^>]*href="([^"]+)"/.exec(svg)?.[1],im=new Image();let vw=512,vh=512;
 if(href)im.src=new URL(href,document.baseURI).href;
 else{svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');const vb=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);vw=+(vb?.[1]||80)*2;vh=+(vb?.[2]||64)*2;svg=svg.replace('<svg ','<svg width="'+vw+'" height="'+vh+'" ');im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
 im.onload=()=>{const cv=document.createElement('canvas'),r=Math.min(1,128/Math.max(im.naturalWidth||vw,im.naturalHeight||vh));cv.width=Math.round((im.naturalWidth||vw)*r);cv.height=Math.round((im.naturalHeight||vh)*r);const x=cv.getContext('2d'),fl=VS41_FILTER[tint];if(fl&&'filter' in x)x.filter=fl;x.drawImage(im,0,0,cv.width,cv.height);x.filter='none';
  if(tint&&!(fl&&'filter' in x)){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(235,20,20,'+VS41_TINT[tint]+')';x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='source-over';}
  c.cv=cv;c.ready=true;if(vs41Ui&&!vs41Ui.scout.hidden){vs41ScoutT=0;}};
 im.onerror=()=>{c.failed=true;};return null;}
function vs41PaintScout(){const now=performance.now();if(now-vs41ScoutT<110)return;vs41ScoutT=now;const cv=vs41Ui.canvas,ctx=cv.getContext('2d'),ai=vs41.ai,W0=360,H0=500;
 const map=document.getElementById('mapImg'),seenN=vs41.fog.seen.filter(Boolean).length;vs41Ui.scout.querySelector('[data-vs41="scoutinfo"]').textContent='♥ '+ai.life+' · revenu +'+ai.income+' ✦ · vus '+seenN+'/'+SLOTS.length;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W0,H0);if(map?.complete&&map.naturalWidth){const top=(typeof boardDefinition!=='undefined'&&Number.isFinite(boardDefinition.imageTop)?boardDefinition.imageTop:0)*H0,h=W0*map.naturalHeight/map.naturalWidth;ctx.drawImage(map,0,top,W0,h);}
 // Vision : calculée à chaque image à partir des positions actuelles de vos démons (plus de retard en ×2 / ×4).
 const watchers=VS41.laneView(ai).filter(e=>e.sent).map(e=>({x:e.x,y:e.y,r:VS41.SIZES[e.size]?.reveal||40})),inSight=p=>watchers.some(w=>Math.hypot(w.x-p.x,w.y-p.y)<=w.r);
 // Brouillard sur un calque à part, percé par « effacement » : les zones de vision qui se chevauchent restent dégagées
 // (l'ancien remplissage pair-impair refermait le brouillard là où deux cercles se recouvraient, autour des démons groupés).
 const fc=vs41Ui.fogCv||(vs41Ui.fogCv=Object.assign(document.createElement('canvas'),{width:W0,height:H0})),f=fc.getContext('2d');
 f.globalCompositeOperation='source-over';f.clearRect(0,0,W0,H0);f.fillStyle='rgba(6,12,24,.8)';f.fillRect(0,0,W0,H0);f.globalCompositeOperation='destination-out';
 for(const w of watchers){const g=f.createRadialGradient(w.x,w.y,w.r*.72,w.x,w.y,w.r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.beginPath();f.arc(w.x,w.y,w.r,0,Math.PI*2);f.fill();}
 f.globalCompositeOperation='source-over';ctx.drawImage(fc,0,0);
 // Ennemis par-dessus le brouillard : vos démons toujours visibles ; ceux de la vague seulement dans les zones dévoilées.
 // Démons dessinés avec leur vrai visuel (comme sur votre terrain) : les vôtres teintés de rouge selon leur prix.
 const lane=VS41.laneView(ai).filter(e=>e.sent||inSight(e)).sort((a,b)=>a.y-b.y);
 for(const e of lane){const sz=e.sent?VS41.SIZES[e.size]:null,kind=e.boss?'boss':(e.kind||sz?.base||'normal'),spr=vs41Sprite(kind,e.sent?sz?.tint||1:0,game?.wave||1),w=VS41_SCOUT_W[kind]||26;
  if(spr){const h=w*spr.height/spr.width;ctx.drawImage(spr,e.x-w/2,e.y-h/2,w,h);}else{ctx.beginPath();ctx.arc(e.x,e.y,e.sent?7:4.5,0,7);ctx.fillStyle=e.sent?'#ff4b4b':'#e86a8a';ctx.fill();}
  if(e.sent){const t=VS41.TYPES[e.type],top=e.y-(spr?w*spr.height/spr.width/2:8);ctx.beginPath();ctx.arc(e.x+w*.42,top+4,5.5,0,7);ctx.fillStyle='rgba(10,14,28,.85)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=t.color;ctx.stroke();ctx.font='7px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(t.icon,e.x+w*.42,top+4.5);ctx.textBaseline='alphabetic';}
  if(e.hp<1){ctx.fillStyle='rgba(0,0,0,.6)';const hy=e.y-(spr?w*spr.height/spr.width/2:8)-4;ctx.fillRect(e.x-w*.35,hy,w*.7,3);ctx.fillStyle=e.sent?'#ff5a4a':'#f285be';ctx.fillRect(e.x-w*.35,hy,w*.7*Math.max(0,e.hp),3);}}
 for(let i=0;i<SLOTS.length;i++){const s=SLOTS[i],seen=vs41.fog.seen[i],live=vs41.fog.visible.has(i);ctx.save();
  if(seen&&!seen.empty){const im=vs41Img(seen.id,seen.rank);ctx.globalAlpha=live?1:.6;if(im.complete&&im.naturalWidth)ctx.drawImage(im,s.x-21,s.y-34,42,42);ctx.globalAlpha=1;ctx.fillStyle='#ffe19a';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('★'.repeat(seen.rank),s.x,s.y+16);
   if(!live){ctx.fillStyle='rgba(220,230,255,.85)';ctx.font='9px sans-serif';ctx.fillText('vu v.'+seen.wave,s.x,s.y+27);}}
  else if(seen?.empty){ctx.strokeStyle='rgba(220,230,255,.45)';ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(s.x,s.y,11,0,7);ctx.stroke();}
  else{ctx.fillStyle='rgba(200,215,240,.55)';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText('?',s.x,s.y+6);}ctx.restore();}}
addEventListener('resize',()=>{if(vs41Ui&&!vs41Ui.scout.hidden)vs41Place();});
// Aucun écran de duel en dehors d'un duel (nouvelle partie normale).
{const old=redraw;redraw=function(...a){const r=old(...a);if(vs41Ui)vs41Ui.bar.hidden=!vs41;return r;};}
window.ElementalVersus41Debug={get state(){return vs41;},open:vs41Open,start(difficulty='normal'){vs41=vs41Create(difficulty,game?.shopSeed||1);vs41.introSeen=true;document.documentElement.classList.add('vs41-on');vs41Mount();vs41Paint(true);return vs41;},
 send(size,type){vs41Sel.type=type;const b=document.createElement('button');b.dataset.vs41Size=size;const ok=VS41.canSend({gold:game.gold,queue:vs41.queue,wave:game.wave,size,type});if(!ok.ok)return ok;game.gold-=VS41.SIZES[size].cost;vs41.queue.push({size,type});vs41Paint(true);return ok;},end:vs41End,
 // Essai : opacité du brouillard (0 à 255) en un point du terrain de l'IA (calque dessiné quand « Terrain IA » est ouvert).
 sprites(){return Object.fromEntries(Object.entries(vs41Sprites).map(([k,v])=>[k,v.ready?'ok':v.failed?'err':'wait']));},
 spriteSVG(kind){return demonSVG(kind,5);},
 fogAlphaAt(x,y){const c=vs41Ui?.fogCv;return c?c.getContext('2d').getImageData(Math.round(x),Math.round(y),1,1).data[3]:null;},
 // Essai : ajoute tout de suite des démons « envoyés par l'IA » à la vague en cours.
 incoming(list){if(!game?.waveActive)return false;const extra=vs41SpecsFor(list,game.wave,'ai').map(x=>({...x,at:game.spawnElapsed+x.at-1.5}));game.spawn=VS41Spawn.from([...game.spawn,...extra].sort((x,y)=>x.at-y.at));game.waveTotal+=extra.length;return true;}};
// V41VS_RUNTIME_END
