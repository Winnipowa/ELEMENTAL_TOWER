// V41 — étalonnage de l'IA du duel : l'IA seule contre les vraies vagues (chaos-rules), carte Clairière, sans envois
// (ou avec envois d'un adversaire fictif). Usage : node scripts/versus41-calibrate.mjs [difficulté] [graines]
import '../meta/engine/chaos-rules.js';import '../meta/engine/board-registry.js';import '../meta/engine/versus41.js';import {readFileSync} from 'node:fs';
const C=globalThis.ElementalChaos,V=globalThis.ElementalVersus41,reg=globalThis.ElementalBoards||globalThis.ElementalBoardRegistry||globalThis.BOARDS;
const cat=JSON.parse(readFileSync(new URL('../meta/data/catalog.integrated.json',import.meta.url))).guardians;
const boards=reg?.list?.()||reg?.definitions||Object.values(reg||{});const forest=(Array.isArray(boards)?boards:[]).find(b=>b.id==='foret-v1');
if(!forest)throw Error('carte introuvable : '+Object.keys(globalThis).filter(k=>/board/i.test(k)));
export function waveSpecs(seed,n,boss=3){const w=C.wave(seed,n);return w.spawns.map(s=>{const st=C.stats(s.kind,n);return {at:s.at,kind:s.kind,hp:st.hp*(s.kind==='boss'?boss:1),speed:st.speed,leak:s.kind==='boss'?C.bossDamage(n):1,award:st.award};});}
export function run({difficulty='normal',seed=1,waves=30,incoming=()=>[]}={}){const ai=V.createAI({seed,difficulty,catalog:cat,slots:forest.slots,path:forest.path});const log=[];
 for(let n=1;n<=waves;n++){V.aiPlan(ai,n);const extra=incoming(n,ai).map((x,i)=>{const s=V.SIZES[x.size],b=C.stats(s.base,n),st=V.sentStats(x.size,b);return {at:2+i*.8,kind:s.base,...st,type:x.type,size:x.size,sent:true};});
  V.laneStart(ai,[...waveSpecs(seed*7+1,n),...extra]);let guard=0;while(!V.laneStep(ai,.05).done&&guard++<40000);V.aiWaveEnd(ai,60+n*8);
  log.push({n,life:ai.life,leak:ai.lane.leaked,power:Math.round(V.aiPower(ai)),gold:ai.gold,units:ai.board.filter(Boolean).map(u=>u.id+u.rank).join(' '),sent:ai.stats.sent});if(ai.life<=0)break;}
 return {ai,log};}
if(import.meta.url===`file://${process.argv[1]}`){const diff=process.argv[2]||'normal',seeds=+process.argv[3]||5;
 for(let s=1;s<=seeds;s++){const {log}=run({difficulty:diff,seed:s});const first=log.find(l=>l.leak>0),end=log.at(-1);console.log(diff,'graine',s,'1re fuite vague',first?.n??'-','· fin vague',end.n,'vie',end.life,'· envois',end.sent,'· plateau',end.units);}}
