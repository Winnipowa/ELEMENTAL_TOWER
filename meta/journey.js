import "./engine/rules344.js";
import {COSMETIC_GOODS,LEGACY_SOULS,MAPS,UNLOCKS} from './cosmetics.js';
import {CUR,AD_REWARD,STAR_REWARDS,guardianOffer,elementPack,emptyMastery,validMastery,addTally,challengeById,starsOf} from './progress40.js';
const Y=CUR.Y.name;
export const JOURNEY_KEY='elemental-tower.journey.v1';
export const GATED=UNLOCKS.map(g=>g.id);
export const QUESTS=[
 {id:'d-play',period:'day',title:'Terminer 1 partie',metric:'played',target:1,coins:60},
 {id:'d-wave',period:'day',title:'Franchir 12 vagues au total',metric:'waves',target:12,coins:80},
 {id:'d-fuse',period:'day',title:'Fusionner 3 gardiens',metric:'fusions',target:3,coins:60},
 {id:'w-play',period:'week',title:'Terminer 7 parties',metric:'played',target:7,coins:250},
 {id:'w-wave',period:'week',title:'Franchir 100 vagues au total',metric:'waves',target:100,coins:350},
 {id:'w-win',period:'week',title:'Atteindre la vague 25 dans 2 parties',metric:'deepRuns',target:2,coins:200},
 {id:'d-boss349',period:'day',title:'Vaincre 20 boss',metric:'bosses',target:20,coins:100},
 {id:'d-gold349',period:'day',title:'Posséder 10 000 or en une partie',metric:'bestGold',target:10000,coins:120},
 {id:'w-gold349',period:'week',title:'Gagner 100 000 or au total cette semaine',metric:'combatGold',target:100000,coins:350},
 ...[10,25,50,80,100].map((target,i)=>({id:'p-wave-'+target,period:'career',title:'Atteindre la vague '+target,metric:'bestWave',target,coins:[50,100,150,200,250][i]})),
 // Missions de fusion 4★ et 5★ (playtest du 15/12). Récompenses provisoires.
 ...[4,5].map((target,i)=>({id:'p-rank-'+target,period:'career',title:'Faire évoluer un gardien en '+target+'★',metric:'bestRank',target,coins:[150,300][i]}))
];
export const REWARDS=[
 {coins:100,label:`100 ${Y}`}, {coins:150,label:`150 ${Y}`},
 {coins:150,label:`150 ${Y}`}, {augment:'gale-force',label:'Pouvoir · Vent porteur'},
 {cosmetic:'banner-grove',label:'Bannière · Jardin des astres'}, {coins:200,label:`200 ${Y}`},
 {cosmetic:'banner-tide',label:'Bannière · Marée astrale'}, {augment:'wildfire',label:'Pouvoir · Sève ardente'},
 {coins:250,label:`250 ${Y}`}, {cosmetic:'banner-ember',label:'Bannière · Braise céleste'},
 {coins:300,label:`300 ${Y}`}, {cosmetic:'banner-crown',label:'Bannière · Couronne stellaire'}
];
export const GOODS=COSMETIC_GOODS;
// Local playtest only. No payment provider, real currency or account billing.
export const PREMIUM_PRICE=500;
export const PREMIUM_REWARDS=[100,150,200,250,300,350,400,450,500,550,600,750].map((coins,i)=>({coins,label:`${coins} ${Y}`,...(i===3?{cosmetic:'banner-moon'}:i===7?{cosmetic:'banner-nebula'}:i===11?{cosmetic:'banner-dawn'}:{})}));
export const PACKS=[{id:'small',amount:300,price:'2,99 €'},{id:'medium',amount:700,price:'4,99 €'},{id:'large',amount:1600,price:'9,99 €'}];
export const PREMIUM_GOODS=[{id:'exchange-500',price:100,coins:500,label:`500 ${Y}`},{id:'exchange-2500',price:400,coins:2500,label:`2 500 ${Y}`},{id:'premium-nebula',price:120,cosmetic:'banner-nebula',label:'Bannière · Nébuleuse'}];
const economyDefault=()=>({balance:0,pass:false,claims:[],ledger:[],qa:false});

const zero=()=>({played:0,waves:0,wins:0,deepRuns:0,fusions:0,kills:0,bosses:0,combatGold:0,bestGold:0});
export function periods(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now),get=k=>parts.find(p=>p.type===k).value;
 const day=get('year')+'-'+get('month')+'-'+get('day'),date=new Date(day+'T12:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
 return {day,week:date.toISOString().slice(0,10)};
}
export function freshJourney(veteran=false,now=new Date()){return {schema:1,revision:0,premium:economyDefault(),coins:0,xp:0,bestWave:0,bestRank:0,skin:'night',mastery:emptyMastery(),icon:'',adDay:{id:'',n:0},cosmeticVersion:1,guardians:veteran?['helia','sylvar','lyra']:[],augments:[],cosmetics:veteran?['map-jade','map-dawn']:[],equipped:'',claims:[],careerClaims:[],quests:{...Object.fromEntries(Object.entries(periods(now)).map(([key,id])=>[key,{id,stats:zero(),claims:[]}]))},runs:{}};}
export function validateJourney(s){
 if(!s||s.schema!==1||![s.revision,s.coins,s.xp,s.bestWave].every(n=>Number.isSafeInteger(n)&&n>=0)||!s.quests||!s.runs||Array.isArray(s.runs)||typeof s.runs!=='object'||Object.keys(s.runs).length>2000)throw Error('Progression incompatible');
 const e=s.premium;if(e!==undefined&&(!e||!Number.isSafeInteger(e.balance)||e.balance<0||typeof e.pass!=='boolean'||typeof e.qa!=='boolean'||!Array.isArray(e.claims)||new Set(e.claims).size!==e.claims.length||e.claims.some(n=>!Number.isInteger(n)||n<1||n>12)||(!e.pass&&e.claims.length)||!Array.isArray(e.ledger)||e.ledger.length>2000||new Set(e.ledger.map(t=>t.id)).size!==e.ledger.length||e.ledger.some(t=>typeof t.id!=='string'||!['confirmed','cancelled','declined'].includes(t.status)||!Number.isSafeInteger(t.delta))))throw Error('Économie test incompatible');
 for(const [key,allowed] of [['guardians',GATED],['augments',['gale-force','wildfire']],['cosmetics',GOODS.map(g=>g.cosmetic)],['claims',REWARDS.map((_,i)=>i+1)]])if(!Array.isArray(s[key])||new Set(s[key]).size!==s[key].length||s[key].some(v=>!allowed.includes(v)))throw Error('Récompenses invalides');
 if(s.legacySouls!==undefined&&(!Array.isArray(s.legacySouls)||s.legacySouls.some(id=>!LEGACY_SOULS[id]))||!validMastery(s.mastery)||typeof s.icon!=='string'||s.icon.length>60||!s.adDay||!Number.isSafeInteger(s.adDay.n)||s.adDay.n<0)throw Error('Profil invalide');
 if(!MAPS.some(x=>x.id===s.skin)||!['night','dusk'].includes(s.skin)&&!s.cosmetics.includes('map-'+s.skin))throw Error('Apparence invalide');
 if(s.careerClaims!==undefined&&(!Array.isArray(s.careerClaims)||new Set(s.careerClaims).size!==s.careerClaims.length||s.careerClaims.some(id=>!QUESTS.some(q=>q.period==='career'&&q.id===id))))throw Error('Quêtes de progression invalides');
 if(s.equipped!==''&&!s.cosmetics.includes(s.equipped))throw Error('Bannière invalide');
 for(const period of ['day','week']){const p=s.quests[period];if(!p||!/^\d{4}-\d{2}-\d{2}$/.test(p.id)||!p.stats||Object.keys(zero()).some(k=>!Number.isSafeInteger(p.stats[k])||p.stats[k]<0)||!Array.isArray(p.claims)||new Set(p.claims).size!==p.claims.length||p.claims.some(id=>!QUESTS.some(q=>q.id===id&&q.period===period)))throw Error('Quêtes invalides');}
 for(const r of Object.values(s.runs))if(!r||![r.waves,r.fusions].every(n=>Number.isSafeInteger(n)&&n>=0)||typeof r.final!=='boolean')throw Error('Partie invalide');return s;
}
// V40 : retrait des âmes sans perte silencieuse. Les âmes possédées quittent l'inventaire actif et restent listées dans
// `legacySouls` (compensation à décider) ; `soulNotice` affiche une seule fois l'information au joueur.
function migrate40(s){const had=(s.cosmetics||[]).filter(id=>LEGACY_SOULS[id]);if(had.length){s.legacySouls=[...new Set([...(s.legacySouls||[]),...had])];s.cosmetics=s.cosmetics.filter(id=>!LEGACY_SOULS[id]);s.soulNotice=true;}delete s.soul;if(LEGACY_SOULS[s.equipped])s.equipped='';
 s.mastery??=emptyMastery();s.icon??='';s.adDay??={id:'',n:0};return s;}
export class Journey{
 constructor(storage,{veteran=false,now=()=>new Date()}={}){this.storage=storage;this.now=now;this.raw=null;this.state=freshJourney(veteran,now());this.writable=false;this.message='';try{this.raw=storage.getItem(JOURNEY_KEY);if(this.raw!==null){const s=JSON.parse(this.raw);s.careerClaims??=[];for(const period of ['day','week'])if(s.quests?.[period]?.stats)for(const k of Object.keys(zero()))s.quests[period].stats[k]??=0;s.premium??=economyDefault();s.bestWave??=Math.max(0,...Object.values(s.runs||{}).map(r=>r.waves||0));s.bestRank=Number.isSafeInteger(s.bestRank)?Math.min(5,Math.max(0,s.bestRank)):0;migrate40(s);s.skin??='night';if(!s.cosmeticVersion){s.cosmetics=[...new Set([...(s.cosmetics||[]),'map-jade','map-dawn'])];s.cosmeticVersion=1;}for(const g of UNLOCKS)if(s.bestWave>=g.wave&&!s.guardians.includes(g.id))s.guardians.push(g.id);this.state=validateJourney(s);}this.writable=true;if(!this.state.rewardVersion){const next=structuredClone(this.state);next.rewardVersion=1;for(const run of Object.values(next.runs)){const paid=run.final&&run.waves>0?run.waves*2+10:0;run.stars=paid;next.coins+=paid;}this.save(next);}this.refresh();}catch{this.message='Progression inaccessible : vos données sont conservées.';}}
 save(next){if(!this.writable)return false;try{if(this.storage.getItem(JOURNEY_KEY)!==this.raw){this.writable=false;this.message='Progression modifiée dans un autre onglet. Rechargez.';return false;}next.revision=this.state.revision+1;validateJourney(next);const raw=JSON.stringify(next);this.storage.setItem(JOURNEY_KEY,raw);this.raw=raw;this.state=next;this.message='Progression enregistrée.';return true;}catch{this.message='Enregistrement impossible. Aucun achat ni récompense validé.';return false;}}
 refresh(){const s=structuredClone(this.state),p=periods(this.now());let changed=false;for(const key of ['day','week'])if(p[key]>s.quests[key].id){s.quests[key]={id:p[key],stats:zero(),claims:[]};changed=true;}return changed?this.save(s):true;}
 // Cumulative values per session prevent duplicate XP when a saved run is resumed.
 record(r){if(!r||r.verificationStatus!=='local'||r.error||!['victory','defeat','abandoned','suspended'].includes(r.outcome)||typeof r.runId!=='string'||!r.runId||r.runId.length>120||!Number.isInteger(r.wavesCleared)||r.wavesCleared<0||r.wavesCleared>1e6)return false;
 this.refresh();const session=r.sessionId||r.runId;if(typeof session!=='string'||session.length>120||['__proto__','constructor','prototype'].includes(session))return false;const s=structuredClone(this.state),old=s.runs[session]||{waves:0,fusions:0,final:false};if(old.final)return false;
 const waves=Math.max(0,r.wavesCleared-old.waves),fusion=Math.max(0,Math.min(100000,Math.floor(r.runStats?.fusions||0))-old.fusions),final=r.outcome!=='suspended',played=final&&r.outcome!=='abandoned'&&r.wavesCleared>0?1:0,wins=r.outcome==='victory'?1:0;
 if(!waves&&!fusion&&!final)return false;
 const metric=k=>Math.min(1e12,Math.max(0,Math.floor(Number(r.runStats?.[k])||0))),bosses=metric('bossKills349'),combatGold=metric('combatGold349'),bestGold=metric('bestGold349');
 const gain={played,waves,wins,deepRuns:played&&r.mode==='endless'&&r.wavesCleared>=25?1:0,fusions:fusion,kills:0,bosses:Math.max(0,bosses-(old.bosses||0)),combatGold:Math.max(0,combatGold-(old.combatGold||0))};for(const p of Object.values(s.quests)){for(const key of Object.keys(gain))p.stats[key]+=gain[key];p.stats.bestGold=Math.max(p.stats.bestGold,bestGold);}
 s.bestWave=Math.max(s.bestWave,r.wavesCleared);s.bestRank=Math.max(s.bestRank||0,Math.min(5,metric('highestRank')));for(const g of UNLOCKS)if(s.bestWave>=g.wave&&!s.guardians.includes(g.id))s.guardians.push(g.id);
 const earned=final?Math.max(0,r.wavesCleared*2+played*10+wins*20-(old.stars||0)):0;s.coins+=earned;s.lastReward={session,coins:earned};s.xp+=waves*3+fusion*2+played*20+wins*50;const tally=r.tally40?{kinds:r.tally40.kinds,guardians:r.tally40.guardians,spells:r.tally40.spells,skills:metric('skillsCast'),waves:r.wavesCleared}:null;if(tally)addTally(s.mastery,tally,old.tally);else s.mastery.waves+=waves;s.runs[session]={...(final||!tally?{}:{tally}),waves:Math.max(old.waves,r.wavesCleared),fusions:old.fusions+fusion,final,stars:(old.stars||0)+earned,bosses:Math.max(old.bosses||0,bosses),combatGold:Math.max(old.combatGold||0,combatGold)};
 if(Object.keys(s.runs).length>2000)delete s.runs[Object.keys(s.runs)[0]];
 return this.save(s);
 }
 unlockAtWave347(wave){if(!Number.isInteger(wave)||wave<0||wave>1000000)return false;const s=structuredClone(this.state);const ids=globalThis.ET347.eligible(s.guardians,wave);if(ids.length===s.guardians.length&&wave<=s.bestWave)return true;s.guardians=ids;s.bestWave=Math.max(s.bestWave,wave);return this.save(s);}
 unlockAll347(){const s=structuredClone(this.state);s.guardians=[...GATED];s.premium.qa=true;s.qaRoster347=true;return this.save(s);}
 questStatus(q,s=this.state){const claims=q.period==='career'?(s.careerClaims||[]):s.quests[q.period].claims;const progress=q.period==='career'?(s[q.metric]||0):s.quests[q.period].stats[q.metric];return {progress:Math.min(q.target,progress),claimed:claims.includes(q.id),ready:!claims.includes(q.id)&&progress>=q.target};}
 claimQuest(id){this.refresh();const q=QUESTS.find(q=>q.id===id);if(!q||!this.questStatus(q).ready)return false;const s=structuredClone(this.state);this.grantQuest(s,q);return this.save(s);}
 grantQuest(s,q){const claims=q.period==='career'?(s.careerClaims??=[]):s.quests[q.period].claims;claims.push(q.id);s.coins+=q.coins;}
 claimAllQuests(){this.refresh();const s=structuredClone(this.state),ready=QUESTS.filter(q=>this.questStatus(q,s).ready);if(!ready.length)return false;for(const q of ready)this.grantQuest(s,q);return this.save(s);}
 award(s,r){s.coins+=r.coins||0;for(const [kind,id] of [['guardians',r.guardian],['augments',r.augment],['cosmetics',r.cosmetic]])if(id){if(s[kind].includes(id))s.coins+=100;else s[kind].push(id);}}
 premiumTransaction(id,kind,delta,mutate=()=>{},status='confirmed',ref=null){
 if(typeof id!=='string'||!id||id.length>120||!Number.isSafeInteger(delta)||!['confirmed','cancelled','declined'].includes(status))return false;
 const s=structuredClone(this.state),e=s.premium??=economyDefault();if(e.ledger.some(t=>t.id===id)||e.ledger.length>=2000||e.balance+delta<0)return false;
 if(status==='confirmed'){if(mutate(s,e)===false)return false;e.balance+=delta;}else if(delta!==0)return false;
 e.ledger.unshift({id,kind,delta,status,at:this.now().toISOString(),...(ref?{ref}:{})});return this.save(s);
 }
 assist344(session,kind,id,wave){const price=globalThis.ET344.assistPrice(kind);if(price===null||typeof session!=='string'||!session||session.length>120||!Number.isInteger(wave)||wave<0||wave>1000000)return false;const e=this.state.premium,rev=kind.startsWith('revive-');const used=e.ledger.filter(t=>t.ref===session&&(rev?t.kind.startsWith('Aide : revive-'):t.kind==='Aide : '+kind+' @'+wave)).length;if(used>=(rev?globalThis.ET344.maxRevives:1))return false;return this.premiumTransaction(id,'Aide : '+kind+(rev?'':' @'+wave),-price,()=>{},'confirmed',session);}
 isAssisted344(session){return this.state.premium.ledger.some(t=>t.ref===session&&t.kind.startsWith('Aide : ')&&t.status==='confirmed');}
 testCredit(id){return this.premiumTransaction(id,'Crédit de test',1000,(s,e)=>{s.coins+=1000;e.qa=true;});}
 purchasePack(id,pack,status='confirmed'){const p=PACKS.find(x=>x.id===pack);if(!p)return false;return this.premiumTransaction(id,'Pack '+p.amount,status==='confirmed'?p.amount:0,(s,e)=>{e.qa=true;},status);}
 hasTransaction40(id){return this.state.premium.ledger.some(t=>t.id===id);}
 /** Pack réellement payé et vérifié par le serveur : un seul crédit par transaction. */
 storePack40(id,pack){const p=PACKS.find(x=>x.id===pack);return p?this.premiumTransaction(id,'Pack '+p.amount,p.amount):false;}
 refundPack(id,originalId){const e=this.state.premium,t=e.ledger.find(x=>x.id===originalId);if(!t||t.status!=='confirmed'||!t.kind.startsWith('Pack ')||t.delta<=0||e.ledger.some(x=>x.ref===originalId))return false;return this.premiumTransaction(id,'Remboursement '+t.kind,-t.delta,()=>{},'confirmed',originalId);}
 buyPremiumPass(id){return this.premiumTransaction(id,'Pass premium',-PREMIUM_PRICE,(s,e)=>{if(e.pass)return false;e.pass=true;});}
 buyPremiumGood(id,good){const g=PREMIUM_GOODS.find(x=>x.id===good);if(!g)return false;return this.premiumTransaction(id,g.label,-g.price,(s,e)=>{if(g.cosmetic&&s.cosmetics.includes(g.cosmetic))return false;this.award(s,g);});}
 claimPremium(level){const s=structuredClone(this.state),e=s.premium;if(!e?.pass||!Number.isInteger(level)||level<1||level>PREMIUM_REWARDS.length||s.xp<level*100||e.claims.includes(level))return false;e.claims.push(level);this.award(s,PREMIUM_REWARDS[level-1]);return this.save(s);}
 claimAllPremium(){const s=structuredClone(this.state),e=s.premium;if(!e?.pass)return false;let n=0;for(let i=0;i<PREMIUM_REWARDS.length;i++)if(s.xp>=(i+1)*100&&!e.claims.includes(i+1)){e.claims.push(i+1);this.award(s,PREMIUM_REWARDS[i]);n++;}return n>0&&this.save(s);}
 simulateQuestRun(id){if(typeof id!=='string'||!id.startsWith('qa-')||this.state.runs[id])return false;this.refresh();const s=structuredClone(this.state);s.premium.qa=true;const gain={played:1,waves:12,wins:1,deepRuns:0,fusions:5,kills:0};for(const p of Object.values(s.quests))for(const k of Object.keys(gain))p.stats[k]+=gain[k];s.bestWave=Math.max(s.bestWave,12);for(const g of UNLOCKS)if(s.bestWave>=g.wave&&!s.guardians.includes(g.id))s.guardians.push(g.id);s.xp+=116;s.coins+=54;s.runs[id]={waves:12,fusions:5,final:true,stars:54};return this.save(s);}
 claimPass346(level=null){const s=structuredClone(this.state);if(level!==null&&(!Number.isInteger(level)||level<1||level>REWARDS.length))return false;let n=0;for(let i=0;i<REWARDS.length;i++){const k=i+1;if((level!==null&&level!==k)||s.xp<k*100)continue;if(!s.claims.includes(k)){s.claims.push(k);this.award(s,REWARDS[i]);n++;}if(s.premium.pass&&!s.premium.claims.includes(k)){s.premium.claims.push(k);this.award(s,PREMIUM_REWARDS[i]);n++;}}return n>0&&this.save(s);}
 claimAllPass(){this.refresh();const next=structuredClone(this.state);let n=0;for(let i=0;i<REWARDS.length;i++){const level=i+1;if(next.xp>=level*100&&!next.claims.includes(level)){next.claims.push(level);this.award(next,REWARDS[i]);n++;}}return n>0&&this.save(next);}
 claimPass(level){if(!Number.isInteger(level)||level<1||level>REWARDS.length||this.state.xp<level*100||this.state.claims.includes(level))return false;const s=structuredClone(this.state);s.claims.push(level);this.award(s,REWARDS[level-1]);return this.save(s);}
 owns(g){return g.guardian?this.state.guardians.includes(g.guardian):this.state.cosmetics.includes(g.cosmetic);}
 buy(id){const g=GOODS.find(g=>g.id===id);if(!g||this.owns(g)||this.state.coins<g.cost)return false;const s=structuredClone(this.state);s.coins-=g.cost;this.award(s,g);return this.save(s);}
 equip(id){if(!['','map-night','map-dusk'].includes(id)&&!this.state.cosmetics.includes(id))return false;const s=structuredClone(this.state),g=GOODS.find(g=>g.id===id);if(id==='map-night'||id==='map-dusk'||g?.kind==='map')s.skin=g?.value||(id==='map-dusk'?'dusk':'night');else s.equipped=id;return this.save(s);}
 dismissSoulNotice(){if(!this.state.soulNotice)return true;const s=structuredClone(this.state);delete s.soulNotice;return this.save(s);}
 // ---- Déblocages permanents. Fragments (gagnés) ou Cristaux (premium) : jamais l'un converti en silence dans l'autre.
 buyGuardian40(id,currency,tx){const g=guardianOffer(id);if(!g||this.state.guardians.includes(id))return false;if(currency==='Y'){if(this.state.coins<g.Y)return false;const s=structuredClone(this.state);s.coins-=g.Y;s.guardians.push(id);return this.save(s);}return currency==='Z'&&this.premiumTransaction(tx,'Gardien · '+g.name,-g.Z,s=>{s.guardians.push(id);});}
 buyElementPack40(family,guardians,tx){const p=elementPack(family,guardians,this.state.guardians);if(!p||!p.missing.length)return false;return this.premiumTransaction(tx,'Pack élémentaire · '+family,-p.price,s=>{for(const g of p.missing)s.guardians.push(g.id);});}
 adLeft40(){this.refresh();const day=periods(this.now()).day;return this.state.adDay.id===day?Math.max(0,AD_REWARD.perDay-this.state.adDay.n):AD_REWARD.perDay;}
 rewardAd40(){if(this.adLeft40()<1)return false;const s=structuredClone(this.state),day=periods(this.now()).day;s.adDay={id:day,n:(s.adDay.id===day?s.adDay.n:0)+1};s.coins+=AD_REWARD.amount;return this.save(s);}
 // ---- Maîtrises et identité de profil (cosmétique).
 claimMastery40(id,guardians){const c=challengeById(id,guardians);if(!c)return false;const s=structuredClone(this.state),from=s.mastery.claims[id]||0,to=starsOf(c,s.mastery);if(to<=from)return false;for(let i=from;i<to;i++)s.coins+=STAR_REWARDS[i];s.mastery.claims[id]=to;return this.save(s);}
 equipIcon40(id,guardians){if(id!==''){const c=challengeById(id,guardians);if(!c||starsOf(c,this.state.mastery)<1)return false;}const s=structuredClone(this.state);s.icon=id;return this.save(s);}
 /** Instantané joint à chaque score : ce que le joueur portait au moment où la partie se termine. */
 snapshot40(guardians){const c=challengeById(this.state.icon,guardians);return {banner:this.state.equipped,icon:c?this.state.icon:'',iconLevel:c?starsOf(c,this.state.mastery):0};}
 syncCareer(runs=[]){const best=Math.max(this.state.bestWave,0,...runs.map(r=>r.wavesCleared||0)),missing=UNLOCKS.filter(g=>best>=g.wave&&!this.state.guardians.includes(g.id));if(best===this.state.bestWave&&!missing.length)return false;const s=structuredClone(this.state);s.bestWave=best;for(const g of missing)s.guardians.push(g.id);return this.save(s);}
}
