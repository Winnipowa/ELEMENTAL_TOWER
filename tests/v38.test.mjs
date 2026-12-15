// V38 — règles pures : ET-051 rareté des Augments selon la vague, ET-050 Floraison, ET-057 combinaisons, ET-058 décor.
import test from 'node:test';import assert from 'node:assert/strict';
import '../meta/engine/chaos-rules.js';import '../meta/engine/rules38.js';import '../meta/engine/family-mechanics.js';
const C=globalThis.ElementalChaos,R=globalThis.ElementalRules38,FM=globalThis.ElementalFamilies30,catalog={guardian:{}};

test('ET-051 : poids 55/35/10 sans vague et jusqu’à la vague 10, puis glissement monotone et plafonné',()=>{
 assert.deepEqual(C.augmentWeights(),{silver:55,gold:35,prismatic:10});assert.deepEqual(C.augmentWeights(10),{silver:55,gold:35,prismatic:10});
 let prev=C.augmentWeights(10);for(let w=11;w<=150;w++){const cur=C.augmentWeights(w);assert.ok(cur.silver<=prev.silver&&cur.gold>=prev.gold&&cur.prismatic>=prev.prismatic,'vague '+w);
  assert.ok(Math.abs(cur.silver+cur.gold+cur.prismatic-100)<.05);prev=cur;}
 assert.deepEqual(C.augmentWeights(90),C.AUGMENT_CURVE.end);assert.deepEqual(C.augmentWeights(200),C.AUGMENT_CURVE.end);});

test('ET-051 : tirage déterministe et fréquences conformes à la vague',()=>{for(const wave of [5,50,90]){const a=C.rng(77),b=C.rng(77),counts={silver:0,gold:0,prismatic:0};
 for(let n=0;n<6000;n++){const o=C.offers(a,[],[],catalog,[],wave);assert.deepEqual(o,C.offers(b,[],[],catalog,[],wave));assert.equal(new Set(o).size,3);for(const id of o)counts[C.AUGMENT[id].tier]++;}
 const w=C.augmentWeights(wave);for(const k of Object.keys(counts))assert.ok(Math.abs(counts[k]/18000-w[k]/100)<.02,wave+' '+k+' '+counts[k]/18000);}});

test('ET-050 : Floraison au palier 4 de Sylve seulement, texte du palier à jour',()=>{assert.equal(R.floraison(2),false);assert.equal(R.floraison(3),false);assert.equal(R.floraison(4),true);assert.equal(R.floraison(6),true);
 assert.equal(R.floraison(4,{...R.FLORAISON,enabled:false}),false);assert.match(FM.TEXT.sylve.tier(4),/Floraison/);assert.doesNotMatch(FM.TEXT.sylve.tier(2),/Floraison/);});

test('ET-057 : registre extensible, conditions, plafonds, délai par cible',()=>{assert.ok(R.COMBOS.length>=2);const ids=new Set();
 for(const c of R.COMBOS){assert.ok(!ids.has(c.id));ids.add(c.id);assert.ok(R.STATUS[c.status],c.id);assert.ok(c.requires.includes(c.attacker));assert.ok(c.maxBonus<=.25&&c.cooldown>=.5,'bonus modeste');assert.ok(c.text.length>20);}
 const cond=R.comboById('conduction'),seve=R.comboById('seve-ardente');
 assert.equal(R.comboAvailable(cond,{foudre:1}),false);assert.equal(R.comboAvailable(cond,{foudre:1,givre:2}),true);
 const e={hp:10,slowTime:.5};assert.equal(R.comboMatches(cond,{attackerFamilies:['foudre'],enemy:e,clock:3}),true);
 assert.equal(R.comboMatches(cond,{attackerFamilies:['braise'],enemy:e,clock:3}),false);assert.equal(R.comboMatches(cond,{attackerFamilies:['foudre'],enemy:{hp:10},clock:3}),false);
 R.armCooldown(cond,e,3);assert.equal(R.comboMatches(cond,{attackerFamilies:['foudre'],enemy:e,clock:3.5}),false);assert.equal(R.comboMatches(cond,{attackerFamilies:['foudre'],enemy:e,clock:4.3}),true);
 assert.equal(R.comboBonus(cond,100,e),12);assert.equal(R.comboBonus(cond,100,e,true),6);
 assert.equal(R.comboBonus(seve,100,{poison:{stacks:2,ttl:1}}),6);assert.equal(R.comboBonus(seve,100,{poison:{stacks:6,ttl:1}}),18);assert.equal(R.comboBonus(seve,100,{poison:{stacks:6,ttl:1}},true),9);
 assert.equal(R.comboMatches({...cond,enabled:false},{attackerFamilies:['foudre'],enemy:{hp:1,slowTime:1},clock:0}),false);});

test('ET-058 : positions du décor dans le terrain, niveaux d’effets',()=>{for(const id of Object.keys(R.ENV.boards)){const b=R.envBoard(id);
 for(const p of [b.nexus,...b.lights]){const q=R.envPoint(id,p.at);assert.ok(q.left>0&&q.left<100&&q.top>-5&&q.top<110,id+' '+p.at);}
 assert.equal(R.envPlan(id,'off').lights.length,0);assert.equal(R.envPlan(id,'reduced').motes,0);assert.ok(R.envPlan(id,'full').motes>0&&R.envPlan(id,'full').motes<=16);}
 // Nexus de la forêt : même point que celui du terrain (171 ; 467) à quelques unités près.
 const q=R.envPoint('foret-v1',R.envBoard('foret-v1').nexus.at);assert.ok(Math.abs(q.left*3.6-171)<12&&Math.abs(q.top*5-467)<25,JSON.stringify(q));
 assert.equal(R.envPlan('inconnu').nexus,null);});
