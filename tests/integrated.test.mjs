import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadIntegratedCatalog} from '../meta/catalog.js';
import {LocalCareer,CAREER_KEY,careerStats,normalizeResult} from '../meta/local-career.js';
import {RealGameBridge,toEngineIds,EngineSwitch} from '../meta/real-bridge.js';
import {createAppServer} from '../scripts/serve.mjs';
const data=await loadIntegratedCatalog();
function storage(){const map=new Map([['elemental-tower.meta-demo.v2','old-save']]);return{map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};}
const result=(patch={})=>({runId:'run-1',outcome:'victory',wavesCleared:12,durationSeconds:550,rulesetVersion:data.rulesetVersion,regionId:'demo-dawn',verificationStatus:'local',...patch});
test('catalogue généré et moteur : même empreinte, 37 IDs et données de combat',async()=>{
 const engine=await readFile(new URL('../meta/engine/elemental-tower.html',import.meta.url));assert.equal(data.engineHash,createHash('sha256').update(engine).digest('hex'));
 const raw=JSON.parse(await readFile(new URL('../meta/data/engine-source.json',import.meta.url),'utf8'));
 assert.equal(data.guardians.length,37);assert.equal(data.families.length,9);assert.equal(data.classes.length,6);
 for(const g of data.guardians){const source=raw.guardians.find(s=>s.id===g.id);assert.ok(source);for(const key of ['cost','attack_damage','attack_cooldown_seconds'])assert.equal(g[key],source[key]);assert.deepEqual(g.familyIds,source.family_ids);assert.equal(g.classId,source.class_id);}
 assert.deepEqual(data.guardians.find(g=>g.id==='raika').familyIds,['foudre','souffle']);
});
test('assets des fiches présents et locaux',async()=>{for(const g of data.guardians){for(const src of [g.portrait,g.skillArt,...Object.values(g.rankImages)].filter(Boolean)){assert.match(src,/^\.\/art\/(engine|fantasy|galaxy)\/[a-z0-9_-]+\.(webp|svg|png)$/);assert.ok((await readFile(new URL('../meta/'+src.slice(2),import.meta.url))).length>0);}}});
test('historique local : résultat idempotent, relecture et statistiques',()=>{const s=storage(),c=new LocalCareer(s);assert.equal(c.record(result()),true);assert.equal(c.record(result()),false);assert.equal(c.state.runs.length,1);assert.deepEqual(new LocalCareer(s).state,c.state);assert.equal(careerStats(c.state).victories,1);assert.equal(c.rename('  Aventurier  '),true);assert.equal(c.state.name,'Aventurier');assert.equal(s.getItem('elemental-tower.meta-demo.v2'),'old-save');});
test('simulation et erreur de chargement exclues du carnet',()=>{const c=new LocalCareer(storage());assert.equal(c.record(result({verificationStatus:'mock'})),false);assert.equal(c.record(result({error:'failed'})),false);assert.equal(c.state.runs.length,0);});
test('résultats invalides et versions étrangères refusés',()=>{for(const patch of [{runId:''},{wavesCleared:13},{durationSeconds:-1},{durationSeconds:NaN},{outcome:'other'},{rulesetVersion:'unknown'}])assert.throws(()=>normalizeResult(result(patch)));});
test('quota, historique corrompu/futur et conflit entre onglets préservent les données',()=>{
 for(const raw of ['{bad',JSON.stringify({schemaVersion:9})]){const s=storage();s.setItem(CAREER_KEY,raw);const c=new LocalCareer(s);assert.equal(c.writable,false);assert.equal(c.record(result()),false);assert.equal(s.getItem(CAREER_KEY),raw);}
 const s=storage(),a=new LocalCareer(s),b=new LocalCareer(s);a.record(result());assert.equal(b.record(result({runId:'run-2'})),false);assert.equal(JSON.parse(s.getItem(CAREER_KEY)).runs.length,1);
 const quota=new LocalCareer({getItem:()=>null,setItem(){throw Error('quota');}});assert.equal(quota.record(result()),false);assert.equal(quota.state.runs.length,0);
});
test('historique borné et réinitialisation isolée',()=>{const s=storage(),c=new LocalCareer(s);for(let n=0;n<205;n++)c.record(result({runId:'run-'+n}));assert.equal(c.state.runs.length,200);assert.equal(c.state.runs[0].runId,'run-204');assert.equal(c.reset(),true);assert.equal(c.state.runs.length,0);assert.equal(s.getItem('elemental-tower.meta-demo.v2'),'old-save');});
test('adaptateur réel refuse collection et règles incompatibles avant le montage',async()=>{const b=new RealGameBridge(async()=>data);for(const patch of [{rulesetVersion:'bad'},{playerUnlockedGuardianIds:[]},{playerUnlockedGuardianIds:['unknown']},{playerUnlockedGuardianIds:['luma','luma']},{regionId:'demo-forest'},{selectedDoctrineId:'x'}])await assert.rejects(b.startRun({rulesetVersion:data.rulesetVersion,regionId:'demo-dawn',playerUnlockedGuardianIds:['luma'],...patch}));assert.deepEqual(toEngineIds(['demo-luma','luma','../x']),['luma']);});
test('serveur : entrée, types MIME, lecture seule et dépôt non exposé',async()=>{
 const server=createAppServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 try{assert.equal((await fetch(base+'/')).status,200);assert.match((await fetch(base+'/meta/app.js')).headers.get('content-type'),/javascript/);assert.equal((await fetch(base+'/package.json')).status,404);assert.equal((await fetch(base+'/meta/..%5Cpackage.json')).status,404);assert.equal((await fetch(base+'/meta/index.html',{method:'POST'})).status,405);}finally{await new Promise(resolve=>server.close(resolve));}
});

