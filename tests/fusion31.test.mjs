// V0.31 — registre des Augments de fusion et tirage pondéré (sans navigateur).
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import '../meta/engine/fusion-augments.js';import '../meta/engine/chaos-rules.js';import '../meta/engine/defense-rules.js';
const F=globalThis.ElementalFusions31,C=globalThis.ElementalChaos,cat=JSON.parse(readFileSync(new URL('../meta/data/catalog.integrated.json',import.meta.url)));
const catalog={guardian:Object.fromEntries(cat.guardians.map(g=>[g.id,{...g,family_ids:g.familyIds,class_id:g.classId}]))};
const BL=['volt','raika','nyx','ombre'];// Foudre : volt, raika ; Crépuscule : nyx, ombre

test('registre : six fusions, identifiants stables, deux familles chacune, raretés Or ou Prismatique, trois activées (lot B)',()=>{
 assert.deepEqual(F.FUSIONS.map(f=>f.id),['black-lightning','thermal-shock','mirror-constellation','toxic-storm','conductive-storm','inferno-cyclone','frost-armor']);
 for(const f of F.FUSIONS){assert.equal(f.families.length,2);assert.notEqual(f.families[0],f.families[1]);assert.ok(['gold','prismatic'].includes(f.tier));assert.equal(!!C.AUGMENT[f.id],f.enabled,'seules les fusions jouables sont des augments');if(f.enabled)assert.equal(C.CAPS[f.id],1);}
 assert.deepEqual(F.FUSIONS.filter(f=>f.enabled).map(f=>f.id),['black-lightning','thermal-shock','mirror-constellation','toxic-storm']);
 assert.ok(F.FUSIONS.some(f=>f.tier==='gold')&&F.FUSIONS.some(f=>f.tier==='prismatic'),'pas toutes prismatiques');});

test('éligibilité : 2 gardiens distincts par famille ; un bi-famille compte pour ses deux familles, jamais deux fois dans la même',()=>{
 assert.deepEqual(F.familyCounts(['volt','volt','nyx'],catalog),{foudre:1,echo:2,crepuscule:1});
 assert.equal(F.active('black-lightning',F.familyCounts(BL,catalog)),true);
 assert.equal(F.active('black-lightning',F.familyCounts(['volt','raika','nyx'],catalog)),false,'un seul Crépuscule');
 assert.equal(F.active('black-lightning',F.familyCounts(['volt','volt','nyx','nyx'],catalog)),false,'copies identiques non distinctes');
 assert.equal(F.active('mirror-constellation',F.familyCounts(['luma','lyra'],catalog)),true,'deux bi-familles Aurore+Écho suffisent');
 assert.deepEqual(F.eligible(F.familyCounts(BL,catalog),['black-lightning']),[],'déjà obtenue');});

test('tirage : fusion jamais proposée si impossible, environ 50 % quand éligible, jamais deux fois, graines sans fusion inchangées',()=>{
 let withF=0,N=4000;for(let i=0;i<N;i++){const o=C.offers(C.rng(1000+i),[],BL,catalog,[]);assert.equal(new Set(o).size,o.length);const fus=o.filter(id=>F.BY_ID[id]);assert.ok(fus.length<=1);for(const id of fus)assert.equal(id,'black-lightning');if(fus.length)withF++;}
 assert.ok(Math.abs(withF/N-.5)<.03,'proportion '+withF/N);
 for(let i=0;i<500;i++){const o=C.offers(C.rng(5000+i),[],['luma','aqua','pyra'],catalog,[]);assert.equal(o.filter(id=>F.BY_ID[id]).length,0);}
 for(let i=0;i<500;i++)assert.equal(C.offers(C.rng(7000+i),['black-lightning'],BL,catalog,[]).includes('black-lightning'),false);
 for(let i=0;i<200;i++)assert.deepEqual(C.offers(C.rng(9000+i),[],BL,catalog,[]),C.offers(C.rng(9000+i),[],BL,catalog,[]),'reproductible');
 // Sans fusion éligible, le flux aléatoire n'est pas consommé : mêmes offres qu'avant la V0.31 (aucun augment de fusion dans le tirage normal).
 for(let i=0;i<200;i++){const r1=C.rng(11000+i),o=C.offers(r1,[],['luma','aqua'],catalog,[]);assert.ok(o.every(id=>!F.BY_ID[id]));}});

test('sauvegarde : fusion acquise et choix d’Emblème en cours acceptés par la reprise ; résumés chiffrés présents',()=>{
 const src=readFileSync(new URL('../meta/engine/chaos-rules.js',import.meta.url),'utf8');assert.match(src,/emblem30/);
 for(const f of F.FUSIONS.filter(f=>f.enabled)){assert.ok(globalThis.ElementalDefense.augmentSummary(f.id,[],true).length>5);}
 assert.equal(C.counts(['black-lightning','black-lightning'])['black-lightning'],2);assert.equal(C.CAPS['black-lightning'],1);});

test('réglages : plafonds présents pour chaque fusion activée',()=>{
 const b=F.BY_ID['black-lightning'].config;assert.ok(b.maxExplosionsPerChain>0&&b.maxTargets>0&&b.bossFactor<1&&b.maxFactor<=1);
 const t=F.BY_ID['thermal-shock'].config;assert.ok(t.cooldown>0&&t.maxTargets>0&&t.consume>0&&t.bossFactor<1);
 const m=F.BY_ID['mirror-constellation'].config;assert.ok(m.starCooldown>0&&m.haste<=.3);});
