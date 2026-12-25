// V41.1 — difficulté relevée à partir de la vague 50 (incluse) et boss de palier qui invoquent toujours plus.
import test from 'node:test';import assert from 'node:assert/strict';import '../meta/engine/chaos-rules.js';import '../meta/engine/family-mechanics.js';
const C=globalThis.ElementalChaos,F=globalThis.ElementalFamilies30;
test('V41.1 : rien ne change avant la vague 50 ; +2,5 % de PV par vague ensuite, pour tous les démons',()=>{
 for(let w=1;w<50;w++)assert.equal(C.late41(w),1);assert.equal(C.late41(50),1.025);assert.equal(C.late41(60),1.275);assert.ok(Math.abs(C.late41(100)-2.275)<1e-9);
 for(let w=51;w<=300;w++)assert.ok(C.late41(w)>C.late41(w-1));
 for(const k of ['normal','fast','tank','raider','boss']){const a=C.stats(k,49).hp,b=C.stats(k,50).hp;assert.ok(b/a>1.04,k+' : marche à la vague 50 ('+(b/a).toFixed(3)+')');}});
test('V41.1 : chaque boss de palier invoque plus que le précédent (vague 50 → 130, plafond de 26 ensuite)',()=>{let prev=null;
 for(let w=50;w<=130;w+=10){const p=F.summonPlan(w);if(prev){assert.ok(p.perCast>prev.perCast,'vague '+w+' : '+p.perCast+' par invocation');assert.ok(p.maxAlive>prev.maxAlive||p.maxAlive===F.CONFIG.bossWaves.summon.scale.aliveMax,'vivantes '+w);}prev=p;}
 assert.ok(F.summonPlan(50).perCast>F.summonPlan(40).perCast+1,'saut à la vague 50');
 assert.equal(F.bossSummons(.5,60).length,F.summonPlan(60).perCast);
 // Avant 50 : inchangé (V35).
 assert.deepEqual([10,20,30,40].map(w=>F.summonPlan(w).perCast),[5,5,6,7]);});
