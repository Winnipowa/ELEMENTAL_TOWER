// V39 — ET-051 offre pertinente garantie ; cascades du Jardin stellaire (données et fichiers).
import test from 'node:test';import assert from 'node:assert/strict';import {readFile,access} from 'node:fs/promises';
import '../meta/engine/chaos-rules.js';
const C=globalThis.ElementalChaos;
const catalog={guardian:{volt:{family_ids:['foudre','echo'],class_id:'mage'},noctis:{family_ids:['givre','crepuscule'],class_id:'mage'}}};

test('ET-051 : avec une composition, au moins une offre en lien avec elle (si possible) ; tirage toujours déterministe',()=>{let relevantAll=0;
 for(let seed=1;seed<=400;seed++){for(const wave of [3,40,95]){const a=C.offers(C.rng(seed),[],['volt','noctis'],catalog,[],wave),b=C.offers(C.rng(seed),[],['volt','noctis'],catalog,[],wave);assert.deepEqual(a,b);assert.equal(new Set(a).size,3);
  const tags=new Set(['foudre','echo','givre','crepuscule','mage']);if(a.some(id=>tags.has(C.AUGMENT[id].theme)))relevantAll++;}}
 assert.equal(relevantAll,1200);assert.equal(C.RELEVANCE.guaranteeOne,true);});

test('ET-051 : sans composition, aucun tirage supplémentaire (mêmes offres qu’un générateur témoin)',()=>{for(let seed=1;seed<=200;seed++){const r1=C.rng(seed),o=C.offers(r1,[],[],catalog,[],30),next=r1();
  const r2=C.rng(seed);C.offers(r2,[],[],catalog,[],30);assert.equal(r2(),next);assert.equal(o.length,3);}});

test('Cascades du Jardin stellaire : 3 cascades déclarées, fichiers présents, rideau et bassin dans leur cadre',async()=>{const boards=JSON.parse(await readFile(new URL('../meta/data/boards.json',import.meta.url),'utf8')),b=boards.find(x=>x.id==='starlit-v1');
 assert.deepEqual(b.imageSize,[941,1672]);assert.equal(b.decor30.falls.length,3);
 for(const f of b.decor30.falls){const [x,y,w,h]=f.box,c=f.curtain,p=f.pool;assert.ok(c.left>=x&&c.right<=x+w&&c.top>=y&&c.bottom<=y+h,f.id+' rideau');assert.ok(p.impact[0]>x&&p.impact[0]<x+w&&p.impact[1]>y&&p.impact[1]<y+h,f.id+' bassin');
  for(const src of [c.base,c.mask,p.base,p.mask])await access(new URL('../meta/engine/'+src,import.meta.url));}});
