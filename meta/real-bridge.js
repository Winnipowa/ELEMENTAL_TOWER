import './engine/rules344.js';
import {MAPS} from './cosmetics.js';
import {Chaos,checkpointInfo} from './chaos-config.js';
import {loadIntegratedCatalog} from './catalog.js';
export const ENGINE_URL=new URL('./engine/elemental-tower.html',import.meta.url);
export function toEngineIds(ids){return [...new Set((ids||[]).map(id=>String(id).replace(/^demo-/,'' )).filter(id=>/^[a-z0-9-]+$/.test(id)))];}
export class RealGameBridge{
 #runs=new Map();#handlers=new Set();#catalog;#loader;#unlocked;#engineUrl;#doc;#timeout;
 constructor(loader=loadIntegratedCatalog,{engineUrl=ENGINE_URL,doc=globalThis.document,readyTimeout=12000}={}){this.#loader=loader;this.#engineUrl=engineUrl;this.#doc=doc;this.#timeout=readyTimeout;}
 get kind(){return 'real';}
 setDemoCollection(ids){this.#unlocked=[...ids];}
 configureDemo(){}
 async getCatalog(){this.#catalog=await this.#loader();return structuredClone(this.#catalog);}
 async engineAvailable(){try{return (await fetch(this.#engineUrl,{method:'HEAD',cache:'no-store'})).ok;}catch{return false;}}
 async startRun(request){
  const c=this.#catalog||await this.getCatalog();
  if(!request||request.rulesetVersion!==c.rulesetVersion)throw Error('Version du catalogue incompatible.');
  if(!c.regions.some(r=>r.id===request.regionId&&r.status==='available'))throw Error('Région indisponible.');
  const ids=request.playerUnlockedGuardianIds;
  if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!c.guardians.some(g=>g.id===id&&(this.#unlocked?this.#unlocked.includes(id):g.unlocked))))throw Error('Collection admissible invalide.');
  if(request.selectedDoctrineId)throw Error('Doctrine non disponible.');
  if([...this.#runs.values()].some(r=>r.status!=='done'))throw Error('Un combat est déjà en cours.');
  if(!await this.engineAvailable())throw Error('Moteur indisponible. Vérifiez les fichiers et réessayez.');
  if(request.mode&&!['story','endless'].includes(request.mode))throw Error('Mode inconnu.');
  const runId='engine-'+crypto.randomUUID();
  const saved=request.resume?checkpointInfo(globalThis.localStorage,ids):null;if(request.resume&&!saved)throw Error('Aucun point de reprise compatible.');
  request={...request,chapter:request.mode==='endless'?0:ET344.chapter(request.chapter).id,mode:request.mode||'story',seed:saved?.shopSeed??(request.seed?Chaos.seed(request.seed):crypto.getRandomValues(new Uint32Array(1))[0]||7),skin:saved?.skin??(Chaos.SKINS.some(s=>s.id===request.skin)?request.skin:'night'),boardId:saved?.boardId||MAPS.find(m=>m.id===request.skin)?.board||'foret-v1',sessionId:saved?.sessionId||request.sessionId||runId};
  this.#runs.set(runId,{request:structuredClone(request),roster:toEngineIds(ids),assisted:!!globalThis.etRosterQA347?.(),status:'created'});return {runId};
 }
 async openRun(runId,mountTarget){
  const r=this.#runs.get(runId);if(!r||r.status!=='created')throw Error('Session indisponible.');
  r.status='loading';const doc=this.#doc,host=doc.createElement('section');r.host=host;r.previousFocus=doc.activeElement;
  host.className='engine-overlay';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','Combat Elemental Tower');
  host.innerHTML='<header><span class="pill" role="status">Chargement du combat…</span><button type="button" data-engine-quit>Quitter</button><button type="button" class="primary" data-engine-results hidden>Voir les résultats ▸</button></header><iframe title="Combat Elemental Tower" allow="autoplay"></iframe>';
  const frame=host.querySelector('iframe'),url=new URL(this.#engineUrl);r.frame=frame;r.origin=url.origin;
  url.search=new URLSearchParams({gamebridge:'1',run:runId,roster:r.roster.join(','),origin:location.origin,mode:r.request.mode,chapter:String(r.request.chapter||1),seed:String(r.request.seed),skin:r.request.skin,board:r.request.boardId,resume:r.request.resume?'1':'0',session:r.request.sessionId,reduceMotion:r.request.settings?.reduceMotion?'1':'0'}).toString();
  r.listener=e=>this.#onMessage(runId,e);globalThis.addEventListener('message',r.listener);
  host.querySelector('[data-engine-quit]').textContent=r.request.mode==='endless'?'Sauver et quitter':'Quitter';
  host.querySelector('[data-engine-quit]').onclick=()=>this.stopRun(runId);
  host.querySelector('[data-engine-results]').onclick=()=>this.#deliver(runId);
  host.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...host.querySelectorAll('button:not([hidden]),iframe')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&doc.activeElement===first){last.focus();e.preventDefault();}else if(!e.shiftKey&&doc.activeElement===last){first.focus();e.preventDefault();}});
  const app=doc.querySelector('#app');if(app){r.app=app;r.wasInert=app.inert;app.inert=true;}
  (mountTarget?.appendChild?mountTarget:doc.body).appendChild(host);host.querySelector('button').focus();
  const ready=new Promise((resolve,reject)=>{r.resolveReady=resolve;r.rejectReady=reject;r.timer=setTimeout(()=>this.#fail(runId,'Le moteur ne répond pas. Réessayez de lancer le combat.'),this.#timeout);});
  frame.src=url.href;return ready;
 }
 #onMessage(runId,e){
  const r=this.#runs.get(runId),m=e.data;
  if(!r||r.status==='done'||e.source!==r.frame?.contentWindow||e.origin!==r.origin||!m||m.runId!==runId)return;
  if(m.type==='elemental-tower:wave-cleared347'&&r.status==='open'&&!r.pending&&r.request.mode==='endless'&&Number.isInteger(m.wave)&&m.wave>=0&&m.wave<=1000000&&m.wave>(r.unlockWave347||0)){r.unlockWave347=m.wave;r.roster=globalThis.ET347.eligible(r.roster,m.wave,toEngineIds(this.#catalog.guardians.map(g=>g.id)));try{globalThis.etUnlock347?.(m.wave);}catch{}return;}
  if(m.type==='elemental-tower:assist-request'&&r.status==='open'&&!r.pending){let ok=false;try{if(typeof m.id==='string'&&m.id.length<=120&&m.sessionId===r.request.sessionId&&globalThis.etAssist344)ok=!!globalThis.etAssist344(r.request.sessionId,m.kind,m.id,m.wave);}catch{}if(ok)r.assisted=true;r.frame.contentWindow.postMessage({type:'elemental-tower:assist-result',runId,id:m.id,ok},r.origin);return;}
  if(m.type==='elemental-tower:restart-request'&&r.status==='open'){this.stopRun(runId,{restart:true});return;}
  if(m.type==='elemental-tower:leave-request'&&r.status==='open'){this.stopRun(runId);return;}
  if(m.type==='elemental-tower:results-request'&&r.status==='open'){this.#deliver(runId);return;}
  if(m.type==='elemental-tower:error'){this.#fail(runId,String(m.message||'Moteur indisponible.'));return;}
  if(m.type==='elemental-tower:ready'&&r.status==='loading'){
   if(m.rulesetVersion!==r.request.rulesetVersion||!Array.isArray(m.roster)||m.roster.length!==r.roster.length||new Set(m.roster).size!==r.roster.length||m.roster.some(id=>!r.roster.includes(id))){this.#fail(runId,'Catalogue moteur incompatible avec la collection.');return;}
   clearTimeout(r.timer);r.status='open';r.host.classList.add('play-ready');r.host.querySelector('[role="status"]').textContent=r.request.mode==='endless'?'Chaos infini':'Expédition · '+ET344.chapter(r.request.chapter).waves+' vagues';r.resolveReady();r.rejectReady=null;return;
  }
  if(m.type==='elemental-tower:run-completed'&&r.status==='open'&&!r.pending&&['victory','defeat'].includes(m.outcome)){
   if(m.rulesetVersion!==r.request.rulesetVersion||!Number.isInteger(m.wavesCleared)||m.wavesCleared<0||m.wavesCleared>(r.request.mode==='endless'?1000000:ET344.chapter(r.request.chapter).waves)||!Number.isInteger(m.durationSeconds)||m.durationSeconds<0||m.durationSeconds>1e8)return;
   if(r.request.mode==='endless'){r.roster=globalThis.ET347.eligible(r.roster,m.wavesCleared,toEngineIds(this.#catalog.guardians.map(g=>g.id)));}
   if(!Array.isArray(m.compositionSummary)||m.compositionSummary.length>(globalThis.ElementalBoards?.get(r.request.boardId)?.slots.length||8)||m.compositionSummary.some(c=>!r.roster.includes(c.guardianId)||!Number.isInteger(c.rank)||c.rank<1||c.rank>5))return;
   if(m.mode!==undefined&&m.mode!==r.request.mode)return;
   if(m.chaosAugments&&(!Array.isArray(m.chaosAugments)||m.chaosAugments.length>5000||m.chaosAugments.some(id=>!Chaos.AUGMENT[id])))return;
   let runStats;try{runStats=m.runStats===undefined?undefined:globalThis.ElementalDefense.metrics(m.runStats);}catch{return;}
   const C40=globalThis.ElementalCombat40,assistance=C40?C40.cleanAssists([...(Array.isArray(m.assistance)?m.assistance:[]),...(globalThis.etRosterQA347?.()?['test-roster']:[])]):[],tally40=C40&&m.tally40?C40.cleanTally(m.tally40):undefined;
   r.pending={runStats,metricsPartial:!!m.metricsPartial,...this.#base(runId,r),outcome:m.outcome,chaosAugments:m.chaosAugments||[],chaosStats:m.chaosStats||{},wavesCleared:m.wavesCleared,durationSeconds:m.durationSeconds,compositionSummary:structuredClone(m.compositionSummary),assistance,assisted:this.#base(runId,r).assisted||assistance.length>0,...(tally40?{tally40}:{}),overtaken40:Number.isSafeInteger(m.overtaken40)?Math.max(0,m.overtaken40):0};
   if(typeof globalThis.dispatchEvent==='function'&&typeof CustomEvent==='function')globalThis.dispatchEvent(new CustomEvent('elemental-run-finished',{detail:structuredClone(r.pending)}));
   r.host.querySelector('[data-engine-quit]').hidden=true;r.host.querySelector('[data-engine-results]').hidden=false;r.host.querySelector('[role="status"]').textContent=m.outcome==='victory'?'Victoire !':'Partie terminée';
  }
 }
 #base(runId,r){return {chapter:r.request.chapter||0,assisted:!!r.assisted||!!globalThis.etWasAssisted344?.(r.request.sessionId),mode:r.request.mode,seed:r.request.seed,boardId:r.request.boardId,sessionId:r.request.sessionId,runId,rulesetVersion:r.request.rulesetVersion,regionId:r.request.regionId,outcome:'abandoned',wavesCleared:0,durationSeconds:0,compositionSummary:[],earnedUnlocks:[],verificationStatus:'local'};}
 #close(r){clearTimeout(r.timer);globalThis.removeEventListener('message',r.listener);r.host?.remove();r.frame=null;if(r.app)r.app.inert=r.wasInert;if(r.previousFocus?.isConnected)r.previousFocus.focus({preventScroll:true});}
 #fail(runId,message){const r=this.#runs.get(runId);if(!r||r.status==='done')return;const reject=r.rejectReady;r.status='done';this.#close(r);if(reject){r.rejectReady=null;reject(Error(message));}else this.#emit({...this.#base(runId,r),error:message});}
 #emit(result){for(const fn of this.#handlers)fn(structuredClone(result));}
 #deliver(runId){const r=this.#runs.get(runId);if(!r||r.status==='done'||!r.pending)return;r.status='done';this.#close(r);this.#emit(r.pending);}
 async completeDemo(runId){this.#deliver(runId);}
 async stopRun(runId,{restart=false}={}){const r=this.#runs.get(runId);if(!r||r.status==='done')return;if(r.pending){this.#deliver(runId);return;}if(r.status==='loading'){this.#fail(runId,'Chargement annulé.');return;}const saved=r.request.mode==='endless'?checkpointInfo(globalThis.localStorage,r.roster):null;const suspended=saved&&saved.sessionId===r.request.sessionId;r.status='done';this.#close(r);if(restart){try{globalThis.localStorage.removeItem(Chaos.CHECKPOINT_KEY);}catch{}this.#emit({...this.#base(runId,r),restart:true,wavesCleared:suspended?saved.completedWaves:0,runStats:suspended?saved.runStats:undefined});return;}this.#emit(suspended?{...this.#base(runId,r),outcome:'suspended',wavesCleared:saved.completedWaves,chaosAugments:saved.chaosAugments,runStats:saved.runStats,...(saved.tally40&&globalThis.ElementalCombat40?{tally40:globalThis.ElementalCombat40.cleanTally(saved.tally40)}:{}),metricsPartial:!!saved.metricsPartial}:this.#base(runId,r));}
 subscribeRunCompleted(fn){this.#handlers.add(fn);return()=>this.#handlers.delete(fn);}
}
export class EngineSwitch{
 #adapters;#current='real';#owner=new Map();#handlers=new Set();
 constructor(adapters){this.#adapters=adapters;for(const a of Object.values(adapters))a.subscribeRunCompleted(r=>{for(const h of this.#handlers)h(r);});}
 get engine(){return this.#current;}
 useEngine(kind){if(!this.#adapters[kind])throw Error('Moteur inconnu');this.#current=kind;}
 #a(){return this.#adapters[this.#current];}
 #of(id){return this.#adapters[this.#owner.get(id)]||this.#a();}
 setDemoCollection(ids){for(const a of Object.values(this.#adapters))a.setDemoCollection?.(ids);}
 configureDemo(s){this.#adapters.mock?.configureDemo(s);}
 getCatalog(){return this.#a().getCatalog();}
 async startRun(req){const kind=this.#current,{runId}=await this.#adapters[kind].startRun(req);this.#owner.set(runId,kind);return{runId};}
 openRun(id,t){return this.#of(id).openRun(id,t);}
 completeDemo(id){return this.#of(id).completeDemo(id);}
 stopRun(id){return this.#of(id).stopRun?.(id);}
 subscribeRunCompleted(fn){this.#handlers.add(fn);return()=>this.#handlers.delete(fn);}
}
