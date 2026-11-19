import {COSMETIC_GOODS,SOULS,MAPS,UNLOCKS} from './cosmetics.js';
export const JOURNEY_KEY='elemental-tower.journey.v1';
export const GATED=UNLOCKS.map(g=>g.id);
export const QUESTS=[
 {id:'d-play',period:'day',title:'Une visite au sanctuaire',metric:'played',target:1,coins:60},
 {id:'d-wave',period:'day',title:'Tenir la ligne',metric:'waves',target:12,coins:80},
 {id:'d-fuse',period:'day',title:'Petites étoiles, grand pouvoir',metric:'fusions',target:3,coins:60},
 {id:'w-play',period:'week',title:'Rendez-vous dans les étoiles',metric:'played',target:7,coins:250},
 {id:'w-wave',period:'week',title:'Une longue traversée',metric:'waves',target:100,coins:350},
 {id:'w-win',period:'week',title:'Le sanctuaire est sauf',metric:'wins',target:2,coins:200}
];
export const REWARDS=[
 {coins:100,label:'100 étoiles'}, {coins:150,label:'150 étoiles'},
 {coins:150,label:'150 étoiles'}, {augment:'gale-force',label:'Pouvoir · Vent porteur'},
 {cosmetic:'soul-bloom',label:'Âme · Pétaline'}, {coins:200,label:'200 étoiles'},
 {cosmetic:'banner-tide',label:'Bannière · Marée astrale'}, {augment:'wildfire',label:'Pouvoir · Sève ardente'},
 {coins:250,label:'250 étoiles'}, {cosmetic:'soul-comet',label:'Âme · Comète'},
 {coins:300,label:'300 étoiles'}, {cosmetic:'banner-crown',label:'Bannière · Couronne stellaire'}
];
export const GOODS=COSMETIC_GOODS;
const zero=()=>({played:0,waves:0,wins:0,fusions:0,kills:0});
export function periods(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now),get=k=>parts.find(p=>p.type===k).value;
 const day=get('year')+'-'+get('month')+'-'+get('day'),date=new Date(day+'T12:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
 return {day,week:date.toISOString().slice(0,10)};
}
export function freshJourney(veteran=false,now=new Date()){return {schema:1,revision:0,coins:0,xp:0,bestWave:0,soul:'glint',skin:'night',cosmeticVersion:1,guardians:veteran?['helia','sylvar','lyra']:[],augments:[],cosmetics:veteran?['map-jade','map-dawn']:[],equipped:'',claims:[],quests:{...Object.fromEntries(Object.entries(periods(now)).map(([key,id])=>[key,{id,stats:zero(),claims:[]}]))},runs:{}};}
export function validateJourney(s){
 if(!s||s.schema!==1||![s.revision,s.coins,s.xp,s.bestWave].every(n=>Number.isSafeInteger(n)&&n>=0)||!s.quests||!s.runs||Array.isArray(s.runs)||typeof s.runs!=='object'||Object.keys(s.runs).length>2000)throw Error('Progression incompatible');
 for(const [key,allowed] of [['guardians',GATED],['augments',['gale-force','wildfire']],['cosmetics',GOODS.map(g=>g.cosmetic)],['claims',REWARDS.map((_,i)=>i+1)]])if(!Array.isArray(s[key])||new Set(s[key]).size!==s[key].length||s[key].some(v=>!allowed.includes(v)))throw Error('Récompenses invalides');
 if(!SOULS.some(x=>x.id===s.soul)||!MAPS.some(x=>x.id===s.skin)||s.soul!=='glint'&&!s.cosmetics.includes('soul-'+s.soul)||s.skin!=='night'&&!s.cosmetics.includes('map-'+s.skin))throw Error('Apparence invalide');
 if(s.equipped!==''&&!s.cosmetics.includes(s.equipped))throw Error('Bannière invalide');
 for(const period of ['day','week']){const p=s.quests[period];if(!p||!/^\d{4}-\d{2}-\d{2}$/.test(p.id)||!p.stats||Object.keys(zero()).some(k=>!Number.isSafeInteger(p.stats[k])||p.stats[k]<0)||!Array.isArray(p.claims)||new Set(p.claims).size!==p.claims.length||p.claims.some(id=>!QUESTS.some(q=>q.id===id&&q.period===period)))throw Error('Quêtes invalides');}
 for(const r of Object.values(s.runs))if(!r||![r.waves,r.fusions].every(n=>Number.isSafeInteger(n)&&n>=0)||typeof r.final!=='boolean')throw Error('Partie invalide');return s;
}
export class Journey{
 constructor(storage,{veteran=false,now=()=>new Date()}={}){this.storage=storage;this.now=now;this.raw=null;this.state=freshJourney(veteran,now());this.writable=false;this.message='';try{this.raw=storage.getItem(JOURNEY_KEY);if(this.raw!==null){const s=JSON.parse(this.raw);s.bestWave??=Math.max(0,...Object.values(s.runs||{}).map(r=>r.waves||0));s.soul??='glint';s.skin??='night';if(!s.cosmeticVersion){s.cosmetics=[...new Set([...(s.cosmetics||[]),'map-jade','map-dawn'])];s.cosmeticVersion=1;}for(const g of UNLOCKS)if(s.bestWave>=g.wave&&!s.guardians.includes(g.id))s.guardians.push(g.id);this.state=validateJourney(s);}this.writable=true;if(!this.state.rewardVersion){const next=structuredClone(this.state);next.rewardVersion=1;for(const run of Object.values(next.runs)){const paid=run.final&&run.waves>0?run.waves*2+10:0;run.stars=paid;next.coins+=paid;}this.save(next);}this.refresh();}catch{this.message='Progression inaccessible : vos données sont conservées.';}}
 save(next){if(!this.writable)return false;try{if(this.storage.getItem(JOURNEY_KEY)!==this.raw){this.writable=false;this.message='Progression modifiée dans un autre onglet. Rechargez.';return false;}next.revision=this.state.revision+1;validateJourney(next);const raw=JSON.stringify(next);this.storage.setItem(JOURNEY_KEY,raw);this.raw=raw;this.state=next;this.message='Progression enregistrée.';return true;}catch{this.message='Enregistrement impossible. Aucun achat ni récompense validé.';return false;}}
 refresh(){const s=structuredClone(this.state),p=periods(this.now());let changed=false;for(const key of ['day','week'])if(p[key]>s.quests[key].id){s.quests[key]={id:p[key],stats:zero(),claims:[]};changed=true;}return changed?this.save(s):true;}
 // Cumulative values per session prevent duplicate XP when a saved run is resumed.
 record(r){if(!r||r.verificationStatus!=='local'||r.error||!['victory','defeat','abandoned','suspended'].includes(r.outcome)||typeof r.runId!=='string'||!r.runId||r.runId.length>120||!Number.isInteger(r.wavesCleared)||r.wavesCleared<0||r.wavesCleared>1e6)return false;
 this.refresh();const session=r.sessionId||r.runId;if(typeof session!=='string'||session.length>120||['__proto__','constructor','prototype'].includes(session))return false;const s=structuredClone(this.state),old=s.runs[session]||{waves:0,fusions:0,final:false};if(old.final)return false;
 const waves=Math.max(0,r.wavesCleared-old.waves),fusion=Math.max(0,Math.min(100000,Math.floor(r.runStats?.fusions||0))-old.fusions),final=r.outcome!=='suspended',played=final&&r.outcome!=='abandoned'&&r.wavesCleared>0?1:0,wins=r.outcome==='victory'?1:0;
 if(!waves&&!fusion&&!final)return false;
 const gain={played,waves,wins,fusions:fusion,kills:0};for(const p of Object.values(s.quests))for(const key of Object.keys(gain))p.stats[key]+=gain[key];
 s.bestWave=Math.max(s.bestWave,r.wavesCleared);for(const g of UNLOCKS)if(s.bestWave>=g.wave&&!s.guardians.includes(g.id))s.guardians.push(g.id);
 const earned=final?Math.max(0,r.wavesCleared*2+played*10+wins*20-(old.stars||0)):0;s.coins+=earned;s.lastReward={session,coins:earned};s.xp+=waves*3+fusion*2+played*20+wins*50;s.runs[session]={waves:Math.max(old.waves,r.wavesCleared),fusions:old.fusions+fusion,final,stars:(old.stars||0)+earned};
 if(Object.keys(s.runs).length>2000)delete s.runs[Object.keys(s.runs)[0]];
 return this.save(s);
 }
 claimQuest(id){this.refresh();const q=QUESTS.find(q=>q.id===id);if(!q)return false;const s=structuredClone(this.state),p=s.quests[q.period];if(p.claims.includes(id)||p.stats[q.metric]<q.target)return false;p.claims.push(id);s.coins+=q.coins;return this.save(s);}
 award(s,r){s.coins+=r.coins||0;for(const [kind,id] of [['guardians',r.guardian],['augments',r.augment],['cosmetics',r.cosmetic]])if(id){if(s[kind].includes(id))s.coins+=100;else s[kind].push(id);}}
 claimAllPass(){this.refresh();const next=structuredClone(this.state);let n=0;for(let i=0;i<REWARDS.length;i++){const level=i+1;if(next.xp>=level*100&&!next.claims.includes(level)){next.claims.push(level);this.award(next,REWARDS[i]);n++;}}return n>0&&this.save(next);}
 claimPass(level){if(!Number.isInteger(level)||level<1||level>REWARDS.length||this.state.xp<level*100||this.state.claims.includes(level))return false;const s=structuredClone(this.state);s.claims.push(level);this.award(s,REWARDS[level-1]);return this.save(s);}
 owns(g){return g.guardian?this.state.guardians.includes(g.guardian):this.state.cosmetics.includes(g.cosmetic);}
 buy(id){const g=GOODS.find(g=>g.id===id);if(!g||this.owns(g)||this.state.coins<g.cost)return false;const s=structuredClone(this.state);s.coins-=g.cost;this.award(s,g);return this.save(s);}
 equip(id){if(!['','soul-glint','map-night'].includes(id)&&!this.state.cosmetics.includes(id))return false;const s=structuredClone(this.state),g=GOODS.find(g=>g.id===id);if(id==='soul-glint'||g?.kind==='soul')s.soul=g?.value||'glint';else if(id==='map-night'||g?.kind==='map')s.skin=g?.value||'night';else s.equipped=id;return this.save(s);}
 syncCareer(runs=[]){const best=Math.max(this.state.bestWave,0,...runs.map(r=>r.wavesCleared||0)),missing=UNLOCKS.filter(g=>best>=g.wave&&!this.state.guardians.includes(g.id));if(best===this.state.bestWave&&!missing.length)return false;const s=structuredClone(this.state);s.bestWave=best;for(const g of missing)s.guardians.push(g.id);return this.save(s);}
}
