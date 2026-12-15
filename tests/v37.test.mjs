// V37 — lot Éléments : règles pures (aura de Givre, chaînes encadrées, Orage toxique, charges de poison).
import test from 'node:test';import assert from 'node:assert/strict';
import '../meta/engine/element-rules.js';import '../meta/engine/rules37.js';import '../meta/engine/fusion-augments.js';import '../meta/engine/chaos-rules.js';import '../meta/engine/family-mechanics.js';
const R=globalThis.ElementalRules37,E=globalThis.ElementalElements,F=globalThis.ElementalFusions31,C=globalThis.ElementalChaos,FM=globalThis.ElementalFamilies30;

test('ET-055 : toutes les sources de chaîne restent sous les plafonds communs',()=>{const k=R.CHAIN;
 const sources=[C.mods(Array(20).fill('relay')).chain];for(const rarity of [1,2,3,4])for(const rank of [1,2,3,4,5])for(const t of [2,4])for(const over of (t<4?[false,true]:[false]))sources.push(FM.foudreChain(rarity,rank,t,over));
 for(const s of sources){const c=R.clampChain(s);assert.ok(c.max_targets>=1&&c.max_targets<=k.maxTargets);assert.ok(c.bounce_damage_multiplier<=k.maxBounce);assert.ok(c.jump_range_board_width<=k.maxJumpBoardWidth);}
 const worst=sources.reduce((m,s)=>Math.max(m,s.max_targets),0);assert.ok(worst<=k.maxTargets,'aucune source actuelle ne dépasse le plafond ('+worst+')');
 assert.equal(R.clampChain({max_targets:40,bounce_damage_multiplier:1.5,jump_range_board_width:2}).max_targets,k.maxTargets);
 const prof=R.chainProfile({max_targets:5,bounce_damage_multiplier:.8,jump_range_board_width:.2});assert.equal(prof.length,5);for(let i=1;i<prof.length;i++)assert.ok(prof[i]<prof[i-1],'dégâts décroissants à chaque rebond');
 assert.ok(prof.reduce((a,b)=>a+b,0)<1/(1-.8),'somme bornée');});

test('ET-053 : aura de Givre selon le rang, non cumulable, plafonnée, réduite sur boss et élites',()=>{const a1=R.frostAura(1),a5=R.frostAura(5);
 assert.ok(a5.radius>a1.radius&&a5.slow>a1.slow,'portée et intensité croissent avec le rang');for(let r=1;r<=5;r++)assert.ok(R.frostAura(r).slow<=R.FROST_AURA.maxSlow);
 const e={x:0,y:0},auras=[{x:0,y:0,radius:50,slow:.2},{x:10,y:0,radius:50,slow:.15},{x:5,y:5,radius:50,slow:.24}];
 assert.equal(R.auraSlowFor(e,auras),.24,'la plus forte, jamais la somme');assert.equal(R.auraSlowFor(e,auras,true),.24*R.FROST_AURA.bossFactor);
 assert.equal(R.auraSlowFor({x:500,y:0},auras),0,'hors de portée : aucun effet');assert.ok(R.FROST_AURA.maxSlow<1,'jamais d’immobilisation');});

test('ET-056 : Orage toxique enregistré (Foudre + Sylve), proposé comme augment, textes remplis',()=>{const f=F.BY_ID['toxic-storm'];
 assert.ok(f&&f.enabled);assert.deepEqual(f.families,['foudre','sylve']);assert.ok(C.AUGMENT['toxic-storm'],'rejoint les augments du Chaos');
 for(const t of [f.description,f.caps,...f.details.map(d=>d.text)])assert.doesNotMatch(t,/\{\w+%?\}/);
 assert.equal(R.toxicDps(100,f.config),12);assert.equal(R.toxicDps(100,f.config,true),6);
 const e={id:1,hp:1e6,x:0,y:0};for(let i=0;i<f.config.maxChargesPerChain;i++)E.poison(e,R.toxicDps(100,f.config),f.config.ttl,2);
 assert.equal(e.poison.stacks,Math.min(E.POISON.maxStacks,f.config.maxChargesPerChain));const r=E.poisonTick([e,{id:2,hp:10,x:1,y:0}],1);assert.equal(r.spread.length,0,'le poison toxique ne se propage pas');});
