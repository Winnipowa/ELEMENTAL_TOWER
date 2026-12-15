// V40_RUNTIME_BEGIN
// V40 — ET-007/ET-034 : durée des vagues avancées ; mini-boss toutes les 5 vagues, boss majeur toutes les 10 (règles : rules40.js).
const R40=globalThis.ElementalRules40;
{const old=spawnEnemy;spawnEnemy=function(kind,...a){const r=old(kind,...a),e=game?.enemies.at(-1);if(!e||!chaosActive())return r;
 const scale=f=>{e.hp*=f;e.maxHp*=f;};
 if(e.boss30){const p=R40.pace(game.wave);e.speed*=p;scale(1/p);e.tier40='major';}
 else if(e.elite29){scale(R40.miniHpFactor(game.wave));e.speed*=R40.ELITE_PACE;e.leak=R40.BOSSES.miniLeak;e.tier40='mini';}
 else if(e.kind==='boss'&&R40.tier(game.wave)==='mini'){scale(R40.miniHpFactor(game.wave));e.leak=Math.min(e.leak,R40.BOSSES.miniLeak);e.tier40='mini';}
 return r;};}
// La protection de début de parcours s'éteint dès que l'ennemi s'arrête pour assiéger.
{const old=updateEnemy;updateEnemy=function(e,dt){const r=old(e,dt);if(e?.siegeTargetId&&game&&!game.paused)e.siege40=(e.siege40||0)+dt;return r;};}
{const old=enemyProtection344;enemyProtection344=function(e){const p=old(e);return e?.siege40?R40.siegeProtection(p,e.siege40):p;};}
// Épuisement : durée de combat de la vague en cours, remise à zéro à chaque vague (une reprise repart entre deux vagues).
let fight40={wave:0,seconds:0};
{const old=updateBattle;updateBattle=function(dt,...a){if(game?.waveActive&&!game.paused&&!game.finished&&!game.augmentPending&&chaosActive()){if(fight40.game!==game||fight40.wave!==game.wave)fight40={game,wave:game.wave,seconds:0};fight40.seconds+=dt;}return old(dt,...a);};}
{const old=dealDamage;dealDamage=function(e,power,...a){return old(e,chaosActive()&&fight40.game===game&&fight40.wave===game.wave?power*R40.fatigue(fight40.seconds):power,...a);};}
// Annonces cohérentes : compteur, bannière de vague et repère sur l'ennemi.
{const old=bossInfo;bossInfo=function(...a){return chaosActive()?R40.announce(game.waveActive?game.wave:game.completedWaves,game.waveActive?game.wave:0):old(...a);};}
{const old=startWave;startWave=function(...a){const before=game?.wave,r=old(...a);if(game&&chaosActive()&&game.wave!==before&&R40.tier(game.wave)){const t=$('waveBanner');if(t)t.textContent='VAGUE '+game.wave+' · '+R40.LABEL[R40.tier(game.wave)].toUpperCase();}return r;};}
{const old=renderEnemies;renderEnemies=function(...a){const r=old(...a);if(game)for(const e of game.enemies){if(!e.tier40)continue;const n=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!n||n.dataset.tier40)continue;n.dataset.tier40=e.tier40;const m=document.createElement('span');m.className='tier40';m.textContent=e.tier40==='major'?'BOSS':'MINI-BOSS';n.appendChild(m);}return r;};}
// Publicité récompensée : fournisseur réel s'il est branché ; aucune publicité simulée dans une version « release ».
function commerce40(){try{return window.parent!==window?window.parent.ETCommerce40||null:null;}catch{return null;}}
{const old=revive344;revive344=function(...a){const r=old(...a),c=commerce40(),b=$('revive-ad344');if(!c||!b)return r;if(!c.canWatch)b.remove();else if(c.ads){b.textContent='Regarder une publicité · gratuit';b.onclick=async()=>{b.disabled=true;if(await c.rewarded('revive'))ask344('revive-ad');else revive344('Publicité indisponible. Réessayez plus tard.');};}else{const sim=b.onclick;b.onclick=(...x)=>{c.funnel.track('pub-proposee','revive');return sim(...x);};}return r;};}
// ET-049 : un rempart pour les familles qui n'en avaient pas (Braise et Foudre, Souffle, Écho), avec des gardiens existants.
PRODUCT_ROLES.pyra=['Tank · feu','430 PV de base ; conserve son sol brûlant.'];PRODUCT_ROLES.cirrus=['Tank · vent','420 PV de base ; conserve son recul.'];PRODUCT_ROLES.cristal=['Tank · gel','420 PV de base ; conserve son gel.'];
// ET-031 : lisibilité des hordes. Barre de vie seulement sur les ennemis blessés (toujours sur les boss) ; halos allégés au-delà de 20 ennemis.
{const old=renderEnemies;renderEnemies=function(...a){const r=old(...a);if(!game)return r;enemyLayer.classList.toggle('crowd40',game.enemies.length>20);for(const e of game.enemies)enemyLayer.querySelector('[data-eid="'+e.id+'"]')?.classList.toggle('full40',e.hp>=e.maxHp*.995&&!e.tier40);return r;};}
// ET-032 : n'écrire dans la page que ce qui change. Réécrire une valeur identique suffit à relancer le calcul des styles.
function put40(el,v){v=String(v);if(el.textContent!==v)el.textContent=v;}
function attr40(el,name,v){v=String(v);if(el.getAttribute(name)!==v)el.setAttribute(name,v);}
function style40(el,name,v){if(el.style.getPropertyValue(name)!==v)el.style.setProperty(name,v);}
function pct40(f){return Math.round(f*1000)/10+'%';}
// Fenêtres ouvertes : classes sur <body> au lieu de sélecteurs « body:has(…) », réévalués à chaque ennemi ou effet ajouté.
function modal40(){const open=n=>!!n&&!n.classList.contains('hidden');document.body.classList.toggle('modal40',[...document.querySelectorAll('.modal-shade,#pauseVeil')].some(open));document.body.classList.toggle('augment40',open($('augmentModal')));
 const wave=$('waveNowBtn');document.querySelectorAll('.battle-zone').forEach(z=>z.classList.toggle('wave-ready40',!!wave&&z.contains(wave)&&!wave.classList.contains('status')));}
{const seen=new MutationObserver(modal40);for(const n of document.querySelectorAll('.modal-shade,#pauseVeil,#waveNowBtn'))seen.observe(n,{attributes:true,attributeFilter:['class']});modal40();}
window.ElementalV40={rules:R40,bossInfo:()=>bossInfo(),protection:e=>enemyProtection344(e)};
// V40_RUNTIME_END
