import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../meta/engine/chaos-rules.js';
import {normalizeResult,LocalCareer,careerStats} from '../meta/local-career.js';
const C=globalThis.ElementalChaos;
test('same seed and stream state reproduce draws; different streams remain independent',()=>{
 const a=C.rng(C.seed('chaos')),b=C.rng(C.seed('chaos'));assert.deepEqual(Array.from({length:30},()=>a()),Array.from({length:30},()=>b()));
 const checkpoint=a.getState(),next=a();assert.equal(C.rng(7,checkpoint)(),next);assert.notEqual(C.seed('alpha'),C.seed('beta'));assert.equal(C.seed('12345'),12345);
 const wave=C.wave(456,18);const shop=C.rng(456);for(let n=0;n<500;n++)shop();assert.deepEqual(C.wave(456,18),wave);
});
test('infinite waves continue beyond 12, have periodic bosses and bounded entity counts',()=>{
 for(const n of [1,4,5,10,12,13,15,20,25,40,400,1000]){const w=C.wave(4321,n);assert.ok(w.spawns.length<=81);assert.equal(w.spawns.some(s=>s.kind==='boss'),n%5===0);assert.ok(w.spawns.every((s,i,a)=>i===0||s.at>=a[i-1].at));for(const e of w.spawns){const s=C.stats(e.kind,n);assert.ok(Number.isFinite(s.hp)&&s.hp>0);assert.ok(s.speed<=65);}}
 assert.ok(C.stats('normal',40).hp>C.stats('normal',20).hp);
 const variations=new Set(Array.from({length:20},(_,n)=>JSON.stringify(C.wave(n+1,8))));assert.ok(variations.size>10);
});
test('augment offers are three distinct, valid options across empty and developed boards',()=>{
 const catalog={guardian:{luma:{family_ids:['aurore'],class_id:'arcaniste'}}};
 for(let n=1;n<=100;n++){const rng=C.rng(n),a=C.offers(rng,Array(10).fill('prism'),n%2?['luma']:[],catalog);assert.equal(a.length,3);assert.equal(new Set(a).size,3);assert.ok(a.every(id=>C.AUGMENT[id]));}
 const exhausted=Object.entries(C.CAPS).flatMap(([id,max])=>Array(max).fill(id));assert.deepEqual(C.offers(C.rng(7),exhausted,[],catalog).slice().sort(),['fortune','power','shatter']);
});
test('prism and relay combine projectiles with chains; control and spell builds accumulate',()=>{
 const base={projectile_count:2,chain:null,attack_damage_multiplier:1,attack_speed_multiplier:1,range_multiplier:1,on_hit_statuses:[]};
 const plan=C.plan(base,['prism','relay','relay','overdrive','reach']);assert.equal(plan.projectile_count,3);assert.equal(plan.chain.max_targets,4);assert.ok(plan.attack_speed_multiplier>1);assert.equal(base.chain,null);
 const m=C.mods(['frost','shatter','mana','echo-skill','detonate']);assert.ok(m.slow&&m.shatter>0&&m.mana>0&&m.echo>0&&m.explosion>0);
 const capped=C.plan(base,Array(100).fill('prism').concat(Array(100).fill('relay'),Array(100).fill('overdrive')));assert.equal(capped.projectile_count,6);assert.equal(capped.chain.max_targets,8);assert.ok(capped.attack_speed_multiplier<=3);
});
function saved(){return{schemaVersion:1,rulesetVersion:C.VERSION,mode:'endless',wave:16,completedWaves:16,gold:200,life:70,board:Array(8).fill(null),bench:Array(8).fill(null),offers:['luma',null,null,null,null],unlocked:['luma'],shopSeed:7,shopState:123,augmentState:456,chaosAugments:['relay'],pending:null,skin:'jade',sessionId:'test-session',clock:200,highest:1,fusions:0,kills:12,freeRerolls:2,forgeCount:0,stats:{explosions:0,bounces:3,echoes:0}};}
test('checkpoint validation rejects corrupt data, foreign IDs, duplicate units and bad pending choices',()=>{
 const s=saved();assert.deepEqual(C.checkpoint(s,['luma']),s);
 for(const patch of [{rulesetVersion:'old'},{life:0},{wave:13},{gold:NaN},{skin:'paid-power'},{chaosAugments:['fake']},{offers:['unknown',null,null,null,null]},{pending:{afterWave:16,ids:['relay','relay','prism']}},{freeRerolls:NaN}])assert.throws(()=>C.checkpoint({...s,...patch},['luma']));
 const u={id:1,type:'luma',rank:1,invested:32};s.board[0]=u;s.bench[0]={...u};assert.throws(()=>C.checkpoint(s,['luma']));
});
test('endless results above 12 persist, suspended sessions do not count and classic records stay separate',()=>{
 const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},career=new LocalCareer(store);
 const result={runId:'chaos-test',rulesetVersion:C.VERSION,regionId:'demo-dawn',mode:'endless',seed:7,chaosAugments:['prism','relay'],verificationStatus:'local',outcome:'defeat',wavesCleared:23,durationSeconds:900};
 assert.equal(career.record({...result,outcome:'suspended'}),false);assert.equal(career.record(result),true);assert.equal(career.record(result),false);assert.equal(careerStats(career.state).bestEndless,23);assert.equal(careerStats(career.state).bestAugments,2);assert.throws(()=>normalizeResult({...result,mode:'story'}));assert.equal(new LocalCareer(store).state.runs.length,1);
});
