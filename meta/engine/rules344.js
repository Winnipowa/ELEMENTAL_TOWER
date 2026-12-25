/* Local playtest tuning; pure functions shared by the UI and engine. */
(()=>{const chapters=[{id:1,skin:'night',waves:12,title:'La Clairière des gardiens',boss:[4,8,12]},{id:2,skin:'dusk',waves:18,title:'La Vallée du crépuscule',boss:[6,12,18]},{id:3,skin:'jade',waves:24,title:'La Lagune cosmique',boss:[6,12,18,24]},{id:4,skin:'dawn',waves:30,title:'Les Ruines de comète',boss:[6,12,18,24,30]}];
const boosts={damage:{label:'Fureur élémentaire',price:80,waves:2,description:'+15 % de dégâts · 2 vagues'},gold:{label:'Fortune astrale',price:60,waves:2,description:'+25 % d’or · 2 vagues'},shield:{label:'Rempart du Nexus',price:50,waves:1,description:'Bouclier de 25 PV · 1 vague'}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function protection(wave,progress){const grace=.08*clamp((wave-19)/21,0,1);return clamp((wave-19)/26,0,1)*.94*(1-clamp((progress-grace)/(.5-grace),0,1));}
function chapter(id){return chapters.find(c=>c.id===Number(id))||chapters[0];}
function chapterUnlocked(id,runs=[]){return Number(id)===1||runs.some(r=>r.mode==='story'&&r.outcome==='victory'&&Number(r.chapter||1)===Number(id)-1&&r.wavesCleared>=chapter(Number(id)-1).waves);}
function boostActive(boosts,key,wave){return Number.isInteger(boosts?.[key])&&boosts[key]>=wave;}
const maxRevives=3;
function assistPrice(kind){return kind==='revive-premium'?100:kind==='revive-ad'?0:/^spell-(lava|frost|aegis)$/.test(kind)?globalThis.ElementalCombat40?.SPELL_OFFER.premium??40:boosts[kind]?.price??null;}
function retryScale(wave){return Math.max(.45,Math.pow(.95,Math.min(10,Math.max(0,wave-1))));}
globalThis.ET344={maxRevives,chapters,boosts,protection,chapter,chapterUnlocked,boostActive,assistPrice,retryScale};})();
