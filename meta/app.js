import {collection23,guardian23,shop23,ranking23,taxonomy23} from './roster23.js';
import {ScoreClient} from './score-client.js';
import {home21,shop21,guardian21,ranking21,scoreCard21} from './product-views.js';
import {soulOf,MAPS} from './cosmetics.js';
import {Journey,GATED} from './journey.js';
import {questPage,passPage,storePage,journeyHome} from './journey-views.js';
import {Chaos,checkpointInfo,loadChaosPreferences,saveChaosPreferences} from './chaos-config.js';
import {settingsPage,skinPage,homePage,augmentPage} from './fantasy-views.js';
import {LocalCareer} from './local-career.js';
import {ProductScreens} from './products/screens.js';
import {bindArtFallbacks} from './mobile-assets.js';
import {DemoPreferences,applyPreferences} from './products/preferences.js';
import {missionsPage,guardianPage,collectionPage,codexPage,profilePage,demoPage,preparationPage,resultsPage} from './fantasy-views.js';
import {guardianVisual,elementBadge,referenceStudy,abilityArt,codexArt,GUARDIAN_ART} from './art.js';
import {DemoProgression,completedChapters,chapterAvailable} from './progression.js';
import { bridge } from './bridge.js';
import { ExpeditionSession } from './expedition.js';
const main=document.querySelector('main'), nav=document.querySelector('nav'), dialog=document.querySelector('dialog');
const sections=[['home','⌂','Jouer'],['collection','✦','Gardiens'],['shop','◇','Boutique'],['ranking','♜','Classement']];
const names={profile:'Mon carnet',missions:'Objectifs','shop-demo':'Boutique · Maquette',augments:'Les pouvoirs du Chaos','missions-demo':'Missions · Maquette',product:'Cosmétique',demo:'Démonstration et outils QA',run:'GameBridge · Démonstration',settings:'Paramètres',pass:'Pass',challenges:'Défis',prepare:'Préparation',results:'Résultats',synergies:'Synergies',guardian:'Gardien'};
let viewRank=1,rosterTab="guardians";
let data,loadState='loading',filter={family:'Toutes',classId:'Toutes',status:'Tous',query:''};
let scenario='victory',progression;let heroIndex=0,shopTab='soul',startPending=false;
let catalogData;
function preferenceStorage(){try{return window.localStorage;}catch{return {getItem(){throw new Error('Stockage inaccessible');},setItem(){throw new Error('Stockage inaccessible');},removeItem(){throw new Error('Stockage inaccessible');}};}}
const career=new LocalCareer(preferenceStorage());
function hasLegacyProgress(){try{return career.state.runs.some(r=>r.rulesetVersion!==Chaos.VERSION)||!!(JSON.parse(preferenceStorage().getItem(Chaos.CHECKPOINT_KEY))?.rulesetVersion?.match(/0\.(?:[7-9]|1[0-9]|20)\./));}catch{return false;}}
const journey=new Journey(preferenceStorage(),{veteran:hasLegacyProgress()});journey.syncCareer(career.state.runs);
const scores=new ScoreClient(()=>{if(data&&['results','ranking'].includes(location.hash.replace(/^#\//,'').split('/')[0]))render();});
const chaosSettings=loadChaosPreferences(preferenceStorage());
if(journey.state.cosmetics.includes('map-'+chaosSettings.skin)&&journey.state.skin!==chaosSettings.skin)journey.equip('map-'+chaosSettings.skin);chaosSettings.skin=journey.state.skin;
const preferences=new DemoPreferences(preferenceStorage());
applyPreferences(preferences.values);
const products=new ProductScreens({preferences,onChange:()=>{const route=location.hash.replace(/^#\//,'').split('/')[0];if(['missions','shop','product','pass','demo'].includes(route))render();}});

function projectProgression(){data={...catalogData,guardians:catalogData.guardians.map(g=>({...g,unlocked:!GATED.includes(g.id)||journey.state.guardians.includes(g.id)}))};bridge.setDemoCollection(data.guardians.filter(g=>g.unlocked).map(g=>g.id));}

const expedition=new ExpeditionSession(bridge,()=>{
 if(expedition.state==='completed'){try{journey.record(expedition.result);career.record(expedition.result);projectProgression();scores.submit(expedition.result,career.state.name);}catch{career.status='Résultat incompatible : aucun historique modifié.';}if(expedition.result.restart){setTimeout(()=>startChaos(false),0);}else location.hash='/results';}
 else if(expedition.state==='running')location.hash='/run';
 render();
});
window.addEventListener('elemental-run-finished',async e=>{const r=e.detail;try{journey.record(r);career.record(r);projectProgression();}catch{}const receipt=await scores.submit(r,career.state.name);document.querySelector('.engine-overlay iframe')?.contentWindow?.postMessage({type:'elemental-tower:rank',sessionId:r.sessionId,receipt:receipt?{...receipt,stars:journey.state.runs[r.sessionId||r.runId]?.stars||0}:null},location.origin);});
const outcomes={victory:'Victoire',defeat:'Défaite',abandoned:'Abandon'};
function preparation(){return preparationPage(data,scenario,expedition,ui());}
function runView(){if(expedition.state==='running'&&bridge.engine==='real')return `<span class="pill">Combat · Chaos en cours</span>${card('Combat en cours','Le combat se joue au premier plan. En mode infini, la reprise conserve le dernier point de préparation.')}<button class="wide" data-abandon>Quitter le combat</button>`;return expedition.state==='running'?`<span class="pill">Démonstration · Connecteur fictif</span>${card('Session ouverte','Session de démonstration. Affichez son résultat fictif quand vous le souhaitez.')}<button class="primary wide" data-finish>Afficher le résultat simulé</button><button class="wide" data-abandon>Abandonner la démonstration</button><p>Quitter cet écran abandonne la session. Un rechargement efface cette session locale.</p>`:empty('Aucune session active','Retournez au monde pour préparer une démonstration.')+link('home','Retour au monde','primary wide');}
function resultsView(){const r=expedition.result,stars=journey.state.runs[r?.sessionId||r?.runId]?.stars||0;return (r?.outcome!=='suspended'?'<section class="card run-stars"><strong>★ +'+stars+' étoiles</strong><p>Ajoutées à votre solde · utilisables dans la boutique.</p></section>':'')+scoreCard21(expedition.result,scores)+resultsPage(expedition.result,outcomes,ui())+journeyHome(journey);}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(route,text,cls='')=>`<a class="${cls}" href="#/${route}">${text}</a>`;
const empty=(title,copy)=>`<div class="empty"><b aria-hidden="true">✧</b><h2>${title}</h2><p>${copy}</p></div>`;
const card=(title,copy)=>`<article class="card"><h3>${title}</h3><p>${copy}</p></article>`;
function portrait(g){if(g.id&&!g.id.startsWith('demo-')){if(g.portrait){const b=(g.portraitBounds||[0,0,512,512]).slice(),flip=g.id==='tempest';if(flip)b[0]=512-b[0]-b[2];return `<div class="portrait portrait-canonical"><svg viewBox="${b.join(' ')}" role="img" aria-label="${esc(g.name)}"><g ${flip?'transform="translate(512 0) scale(-1 1)"':''}><image href="${esc(g.portrait)}" width="512" height="512" filter="url(#portrait-clean-alpha)"/></g></svg></div>`;}return `<div class="portrait canonical-emblem" role="img" aria-label="${esc(g.name)} · illustration procédurale dans le moteur"><span>✦</span><strong>${esc(g.name)}</strong></div>`;}const visual=guardianVisual(g);if(visual)return visual;return g.portraitKey?`<div class="portrait"><img src="./portraits/${esc(g.portraitKey)}.svg" alt="Portrait provisoire de ${esc(g.name)}" loading="lazy"><span class="portrait-fallback" hidden aria-label="Portrait indisponible">✧</span></div>`:`<div class="portrait" aria-label="Portrait indisponible">✧</div>`;}
function ui(){return {viewRank,rosterTab,journey,scores,shopTab,heroIndex,preferences,starting:startPending||expedition.state==='starting',sessionError:expedition.error,chaos:chaosSettings,checkpoint:checkpointInfo(preferenceStorage(),(data?.guardians||[]).map(g=>g.id)),career,engine:bridge.engine,data,portrait,elementBadge,abilityArt,referenceStudy,codexArt,link,empty,tone:g=>({aurore:'light',sylve:'nature',crepuscule:'shadow',foudre:'light',echo:'shadow'})[g.familyId]||'neutral',chapterAvailable:ch=>chapterAvailable(ch,progression.state,data)};}
function codex(){return taxonomy23(data);}
function profileView(){return profilePage(data,progression,completedChapters(progression.state,data),ui());}
function notice(title,copy,visual=''){document.querySelector('#dialog-preview').innerHTML=visual;document.querySelector('#dialog-title').textContent=title;document.querySelector('#dialog-copy').textContent=copy;dialog.showModal();bindArtFallbacks(dialog);}
document.querySelector('#close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right))dialog.close();});
function parent(route){return ({'shop-demo':'shop',augments:'home','missions-demo':'missions',product:'shop',demo:'settings',settings:'home',pass:'shop',challenges:'home',prepare:'home',results:'home',synergies:'collection',guardian:'collection'})[route]||'home';}
function home(){return home21(data,ui())+journeyHome(journey);}
function collection(){return collection23(data,filter,ui());}
function content(route,id){switch(route){
 case 'home':return home();
 case 'augments':return augmentPage(ui());
 case 'collection':return collection();
 case 'guardian':{const g=data.guardians.find(g=>g.id===id);return g?guardian23(g,ui()):empty('Gardien introuvable','Revenez à la collection pour choisir un gardien.');}
 case 'missions':return questPage(journey);
 case 'missions-demo':return products.render('missions');
 case 'shop':return shop23(data,ui(),journey);
 case 'ranking':return ranking23(scores,career);
 case 'shop-demo':return products.render('shop');
 case 'settings':return settingsPage(ui());
 case 'pass':return passPage(journey);
 case 'product':return products.render(route,id);
 case 'profile':return profileView();
 case 'demo':return demoPage(data,progression,completedChapters(progression.state,data),scenario,expedition.result,ui())+products.qaView()+`<h2>Tester les états UI</h2><div class="row"><button data-state="empty">Catalogue vide</button><button data-state="error">Erreur catalogue</button><button data-reload>Recharger</button></div>`;
 case 'prepare':return preparation();
 case 'run':return runView();
 case 'results':return resultsView();
 case 'synergies':return codex();
 case 'challenges':return `${card('Défis d’expédition · Concept','Comparaison future avec la collection personnelle réellement débloquée. Règles et vérification serveur à concevoir.')}${empty('Aucun défi disponible','Aucun adversaire ni classement connecté.')}`;
 default:return empty('Page introuvable','Utilisez la navigation pour retrouver le monde.');
}}
function render(focus=false){
 document.querySelector('#header-player-name').textContent=career.state.name;
 document.querySelector('.player-chip').dataset.banner=journey.state.equipped;
 document.querySelector('.player-avatar img').src=soulOf(journey).image;document.querySelector('.player-avatar img').alt=soulOf(journey).name;
 if(dialog.open)dialog.close();
 const [route='home',id]=(location.hash.replace(/^#\//,'')||'home').split('/');
 const sameView=!focus&&main.dataset.view===route;
 const openPanels=sameView?[...main.querySelectorAll('details')].map((el,index)=>el.open?index:-1):[];
 const focused=sameView&&document.activeElement?.closest('main')?document.activeElement:null;
 const focusSelector=focused?.id?'#'+CSS.escape(focused.id):focused?[...focused.attributes].filter(a=>a.name.startsWith('data-')).map(a=>'['+a.name+']').join(''):'';
 let active=route;
 while(!sections.some(([r])=>r===active))active=parent(active);
 nav.innerHTML=sections.map(([r,icon,label])=>`<a href="#/${r}" ${r===active?'aria-current="page"':''}><span aria-hidden="true"><svg><use href="./art/fantasy/icons.svg#${r==='home'?'home':r==='collection'?'guardians':r==='ranking'?'crown':'crystal'}"></use></svg></span>${label}</a>`).join('');
 const guardian=route==='guardian'&&loadState==='ready'?data.guardians.find(g=>g.id===id):null;
 const title=(route==='product'?products.title(id):null)||guardian?.name||sections.find(([r])=>r===route)?.[2]||names[route]||'Page introuvable';
 const destination=parent(route),destinationName=sections.find(([r])=>r===destination)?.[2]||names[destination]||'Monde';
 document.title=`${title} · Elemental Tower · Chaos`;
 main.dataset.view=route;
 main.setAttribute('aria-label',title);
 const back=['home'].includes(route)?'':`<a class="back" href="#/${destination}" aria-label="Retour à ${esc(destinationName)}">‹ Retour</a>`;
 const standalone=['product','pass','settings','missions-demo','shop-demo'].includes(route);
 const body=standalone?content(route,id):loadState==='loading'?'<p role="status" class="loading">Chargement…</p>':loadState==='error'?empty('Catalogue indisponible','Réessayez pour retrouver le catalogue.')+'<button data-reload>Réessayer</button>':content(route,id);
 main.innerHTML=`${back}${route==='home'?'':`<h1>${esc(title)}</h1>`}${body}`;
 if(sameView){main.querySelectorAll('details').forEach((el,index)=>{if(openPanels.includes(index))el.open=true;});if(focusSelector)main.querySelector(focusSelector)?.focus({preventScroll:true});}
 if(focus){main.focus();main.scrollTop=0;window.scrollTo(0,0);}
 bind();
}
async function startChaos(resume){
  if(startPending||['starting','running'].includes(expedition.state))return;
  chaosSettings.seed=main.querySelector('#seed-input')?.value||'';
  if(!resume&&bridge.engine==='real'&&chaosSettings.mode==='endless'){try{if(preferenceStorage().getItem(Chaos.CHECKPOINT_KEY)&&!window.confirm('Une partie est sauvegardée. La remplacer par une nouvelle partie ?'))return;}catch{}}
  const saved=resume?checkpointInfo(preferenceStorage(),data.guardians.map(g=>g.id)):null,sessionId=saved?.sessionId||'run-'+crypto.randomUUID();
  startPending=true;render();
  try{if(bridge.engine==='real')await scores.start(sessionId,chaosSettings.mode,career.state.name,saved?.boardId||MAPS.find(m=>m.id===chaosSettings.skin)?.board||'starlit-v1');bridge.configureDemo(scenario);await expedition.start({regionId:'demo-dawn',rulesetVersion:data.rulesetVersion,playerUnlockedGuardianIds:data.guardians.filter(g=>g.unlocked).map(g=>g.id),mode:chaosSettings.mode,skin:chaosSettings.skin,seed:chaosSettings.seed,resume,sessionId,settings:{reduceMotion:document.body.classList.contains('reduce-motion')}});}finally{startPending=false;render();}
 }
function bind(){
 main.querySelectorAll("[data-roster-tab]").forEach(b=>b.onclick=()=>{rosterTab=b.dataset.rosterTab;render();main.querySelector(`[data-roster-tab="${rosterTab}"]`)?.focus({preventScroll:true});});
 main.querySelectorAll('[data-shop-tab]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.shopTab;render();});
 main.querySelector('[data-pass-all]')?.addEventListener('click',()=>{journey.claimAllPass();projectProgression();render();});
 main.querySelectorAll('[data-view-rank]').forEach(b=>b.onclick=()=>{viewRank=Number(b.dataset.viewRank);render();});
 main.querySelectorAll('[data-pick-family]').forEach(b=>b.onclick=()=>{filter.family=b.dataset.pickFamily;render();});
 main.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.jump)?.scrollIntoView({behavior:'smooth'}));
 main.querySelectorAll('[data-rank-mode]').forEach(b=>b.onclick=()=>scores.refresh('starlit-v1',b.dataset.rankMode));
 main.querySelector('[data-refresh-ranking]')?.addEventListener('click',()=>scores.refresh(MAPS.find(m=>m.id===chaosSettings.skin)?.board||'starlit-v1'));
 main.querySelector('[data-retry-score]')?.addEventListener('click',()=>scores.submit(expedition.result,career.state.name));
 for(const [attr,action] of [['quest',id=>journey.claimQuest(id)],['pass',id=>journey.claimPass(Number(id))],['good',id=>journey.buy(id)],['equip',id=>journey.equip(id)]])main.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>{const ok=action(b.dataset[attr]);if(ok&&attr==='equip'){chaosSettings.skin=journey.state.skin;saveChaosPreferences(preferenceStorage(),chaosSettings);}projectProgression();render();if(!ok)notice('Progression',journey.message);});
 main.querySelector('[data-hero-prev]')?.addEventListener('click',()=>{heroIndex=(heroIndex+3)%4;render();});
 main.querySelector('[data-hero-next]')?.addEventListener('click',()=>{heroIndex=(heroIndex+1)%4;render();});
 products.bind(main,{render,preview:notice,confirmReset:()=>window.confirm('Effacer uniquement les préférences de démonstration sur cet appareil ?')});
 bindArtFallbacks(main);
 main.querySelectorAll('[data-choose-skin]').forEach(b=>b.onclick=()=>{chaosSettings.skin=b.dataset.chooseSkin;saveChaosPreferences(preferenceStorage(),chaosSettings);render();});
 main.querySelector('[data-local-name]')?.addEventListener('click',async()=>{const value=main.querySelector('#local-name').value.trim().slice(0,24)||'Voyageur';if(!career.rename(value))return notice('Pseudo',career.status||'Enregistrement local impossible.');await scores.rename(value);render();});
 main.querySelector('[data-reset-career]')?.addEventListener('click',()=>{if(window.confirm('Effacer le nom et les résultats de cette version unifiée sur cet appareil ?')){career.reset();render();}});
 main.querySelector('[data-export-career]')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({source:'untrusted-local',...career.state},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='elemental-tower-carnet.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 main.querySelectorAll('.portrait img').forEach(img=>{img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false;};});
 main.querySelector('[data-save-profile]')?.addEventListener('click',()=>{progression.save({...progression.state,profile:{name:main.querySelector('#profile-name').value.trim()||'Voyageur · Démo'}});projectProgression();render();});
 main.querySelectorAll('[data-objective]').forEach(b=>b.onclick=()=>{try{progression.complete(b.dataset.objective);}catch(e){progression.status=e.message;}projectProgression();render();});
 main.querySelector('[data-save]')?.addEventListener('click',()=>{progression.save();render();});
 main.querySelector('[data-reread]')?.addEventListener('click',()=>{progression.read();projectProgression();render();});
 main.querySelector('[data-reset-save]')?.addEventListener('click',()=>{if(window.confirm('Effacer uniquement la progression fictive META-03 sur cet appareil ?')){progression.reset();projectProgression();render();}});

 main.querySelector('#scenario')?.addEventListener('change',e=>{scenario=e.target.value;});
 main.querySelector('#engine')?.addEventListener('change',e=>{bridge.useEngine(e.target.value);render();});
 for(const selector of ['#game-mode','#map-skin'])main.querySelector(selector)?.addEventListener('change',e=>{chaosSettings.seed=main.querySelector('#seed-input')?.value||chaosSettings.seed;chaosSettings[e.target.id==='game-mode'?'mode':'skin']=e.target.value;if(e.target.id==='map-skin')journey.equip('map-'+e.target.value);saveChaosPreferences(preferenceStorage(),chaosSettings);render();});

 main.querySelector('[data-start]')?.addEventListener('click',()=>startChaos(false));
 main.querySelector('[data-resume]')?.addEventListener('click',()=>startChaos(true));
 main.querySelector('[data-quick-play]')?.addEventListener('click',()=>{chaosSettings.mode='endless';chaosSettings.seed='';saveChaosPreferences(preferenceStorage(),chaosSettings);startChaos(false);});
 main.querySelector('[data-quick-resume]')?.addEventListener('click',()=>{chaosSettings.mode='endless';startChaos(true);});
 main.querySelector('[data-finish]')?.addEventListener('click',()=>expedition.finish());
 main.querySelector('[data-abandon]')?.addEventListener('click',()=>expedition.abandon());
main.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>{const r=data.regions.find(r=>r.id===b.dataset.region);if(r.status==='available')location.hash='/prepare';else notice(r.title,r.status==='locked'?'Région verrouillée dans cette démonstration. Condition définitive à valider.':'Région conceptuelle, indisponible dans cette démonstration.');});main.querySelector('[data-launch]')?.addEventListener('click',async()=>{notice('Moteur Chaos intégré','Le combat se lance depuis la préparation. La simulation reste disponible dans les outils de test.');});main.querySelectorAll('[data-reload]').forEach(b=>b.onclick=load);main.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{if(b.dataset.state==='error')loadState='error';else {data={...data,guardians:[]};loadState='ready';}location.hash='/collection';render();});main.querySelector('[data-reset]')?.addEventListener('click',()=>{filter={family:'Toutes',classId:'Toutes',status:'Tous',query:''};render();});for(const [selector,key] of [['#class-filter','classId'],['#family','family'],['#status','status'],['#search','query']])main.querySelector(selector)?.addEventListener('change',e=>{filter[key]=e.target.value;render();});}
async function load(){loadState='loading';render();try{catalogData=await bridge.getCatalog();let storage;try{storage=window.localStorage;}catch{storage={getItem(){throw new Error('Stockage inaccessible');}};}progression=new DemoProgression(storage,catalogData,{saveKey:"elemental-tower.chaos.meta.v1"});projectProgression();loadState='ready';}catch{loadState='error';}render();}
window.addEventListener('hashchange',()=>{if(location.hash==='#/ranking')scores.refresh(MAPS.find(m=>m.id===chaosSettings.skin)?.board||'starlit-v1');if(expedition.state==='running' && location.hash!=='#/run'){expedition.abandon();return;}render(true);});load();products.load();scores.flush(career.state.name);scores.api('player').then(p=>{scores.identity=p;}).catch(()=>{});if(location.hash==='#/ranking')scores.refresh(MAPS.find(m=>m.id===chaosSettings.skin)?.board||'starlit-v1');
