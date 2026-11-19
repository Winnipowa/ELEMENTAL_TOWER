import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../meta/engine/chaos-rules.js';
import '../meta/engine/defense-rules.js';
const C=globalThis.ElementalChaos,D=globalThis.ElementalDefense;
test('bonuses are a seeded permutation, independent from the shop stream',()=>{const a=D.slots(17);assert.equal(new Set(a).size,8);assert.deepEqual(a,D.slots(17));assert.notDeepEqual(a,D.slots(18));const r=C.rng(17);for(let i=0;i<100;i++)r();assert.deepEqual(a,D.slots(17));});
test('shield absorbs before HP, caps at 100%, healing caps at maximum HP',()=>{const u={type:'luma',rank:1,hp:100};D.shield(u,5);assert.equal(u.shield,200);assert.equal(D.damage(u,210),false);assert.equal(u.shield,0);assert.equal(u.hp,90);D.heal(u,1);assert.equal(u.hp,200);assert.equal(D.damage(u,999),true);assert.equal(u.hp,0);});
test('support economy only counts occupied slots and deployed support guardians',()=>{const board=Array(8).fill(null),slots=D.slots(7);assert.deepEqual(D.economy(board,slots),{gold:0,luck:0});board[0]={type:'mira',rank:3};board[1]={type:'elya',rank:1};const e=D.economy(board,slots);assert.equal(e.gold,9+([0,1].some(i=>slots[i]==='gold')?1:0));assert.equal(e.luck,1+([0,1].some(i=>slots[i]==='luck')?1:0));});
test('all enemy archetypes have faster speeds, finite growth and raiders remain bounded',()=>{for(const [kind,speed] of Object.entries({normal:30,fast:46,tank:21,boss:18,raider:28})){assert.equal(C.stats(kind,1).speed,speed);assert.ok(C.stats(kind,10000).speed<=65);assert.ok(Number.isFinite(C.stats(kind,10000).hp));}});
