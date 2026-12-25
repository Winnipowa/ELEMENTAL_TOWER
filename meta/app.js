import {ask43} from './ui43.js';
import {home44,shown44,step44} from './home44.js';
import {pass346,credit346} from './experience346.js';
import {GOODS,PREMIUM_GOODS,PREMIUM_PRICE} from './journey.js';
import {play345} from './experience345.js';
import {wallet343,economy343,questQA343,packDialog343} from './economy343.js';
import {collection23,guardian23,taxonomy23} from './roster23.js';
import {ScoreClient} from './score-client.js';
import {scoreCard21} from './product-views.js';
import {MAPS} from './cosmetics.js';
import {shop40,quests40,ranking40,profileExtra40,avatar40,openBanner40,openPack40} from './views40.js';
import {CUR,VIRTUAL_RIVALS,guardianOffer} from './progress40.js';
import {showPremium40,adForFragments40,hasPremium40} from './host40.js';
import {Music40} from './music40.js';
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
import {startNative40} from './store40.js';
import {openMapPreview} from './meta32.js';
const main=document.querySelector('main'), nav=document.querySelector('nav'), dialog=document.querySelector('dialog');
const sections=[['home','⌂','Accueil'],['collection','✦','Gardiens'],['shop','◇','Boutique'],['ranking','♜','Classement']];
const VERSUS44=new URLSearchParams(location.search).get('versus')==='1';
const names={profile:'Profil',missions:'Quêtes','shop-demo':'Boutique · Maquette',augments:'Les pouvoirs du Chaos','missions-demo':'Missions · Maquette',product:'Cosmétique',demo:'Démonstration et outils QA',run:'GameBridge · Démonstration',settings:'Paramètres',pass:'Pass',challenges:'Défis',prepare:'Préparation',results:'Résultats',synergies:'Synergies',guardian:'Gardien'};
let viewRank=1,rosterTab="guardians",rankScope='global',rankBoard='all';
let data,loadState='loading',filter={family:'Toutes',classId:'Toutes',status:'Tous',query:''};
let scenario='victory',progression;let heroIndex=0,shopTab='map',startPending=false;
let catalogData;
function preferenceStorage(){try{return window.localStorage;}catch{return {getItem(){throw new Error('Stockage inaccessible');},setItem(){throw new Error('Stockage inaccessible');},removeItem(){throw new Error('Stockage inaccessible');}};}}
const career=new LocalCareer(preferenceStorage());
function hasLegacyProgress(){try{return career.state.runs.some(r=>r.rulesetVersion!==Chaos.VERSION)||!!(JSON.parse(preferenceStorage().getItem(Chaos.CHECKPOINT_KEY))?.rulesetVersion?.match(/0\.(?:[7-9]|1[0-9]|20)\./));}catch{return false;}}
const journey=new Journey(preferenceStorage(),{veteran:hasLegacyProgress()});journey.syncCareer(career.state.runs);
window.etRosterQA347=()=>journey.state.qaRoster347===true;
window.etUnlock347=wave=>{const ok=journey.unlockAtWave347(wave);if(ok&&data)projectProgression();return ok;};
if(globalThis.ETCommerce40)void startNative40(globalThis.ETCommerce40,journey,()=>{if(data)projectProgression();render();});window.etPremiumBalance346=()=>journey.state.premium.balance;window.etShowCredit346=cost=>credit346(journey,{currency:'premium',cost,changed:()=>{if(data)projectProgression();render();}});window.etAssist344=(session,kind,id,wave)=>journey.assist344(session,kind,id,wave);window.etWasAssisted344=session=>journey.isAssisted344(session);
// V40 — musique : un seul lecteur pour l'application et le combat (le moteur annonce la vague et la pause).
const music=window.etMusic40=new Music40();const MUSIC_ROUTES=()=>expedition.state==='running'?null:'home';
for(const ev of ['pointerdown','keydown'])window.addEventListener(ev,()=>music.unlock(),{capture:true});document.addEventListener('visibilitychange',()=>music.hidden(document.hidden));
window.etMusicState40=(state,paused)=>{music.unlock();music.play(state);music.pause(paused);};
const refreshAll40=()=>{if(data)projectProgression();render();};
// V40 — droits Premium et classement en direct, lus par le moteur. Il ne peut rien y écrire.
window.etPremium40=()=>hasPremium40(journey);window.etShowPremium40=()=>showPremium40(journey,{changed:refreshAll40,topup:cost=>window.etShowCredit346(cost)});
window.etRivals40=async()=>{const r=await scores.rivals();return {rows:r.rows,total:r.total,virtual:VIRTUAL_RIVALS};};
const ranking=()=>scores.refresh(rankBoard);
const scores=new ScoreClient(()=>{if(data&&['results','ranking','home',''].includes(location.hash.replace(/^#\//,'').split('/')[0]))render();});
const chaosSettings=loadChaosPreferences(preferenceStorage());chaosSettings.mode='endless';
if(journey.state.cosmetics.includes('map-'+chaosSettings.skin)&&journey.state.skin!==chaosSettings.skin)journey.equip('map-'+chaosSettings.skin);chaosSettings.skin=journey.state.skin;
const preferences=new DemoPreferences(preferenceStorage());
applyPreferences(preferences.values);
const products=new ProductScreens({preferences,onChange:()=>{const route=location.hash.replace(/^#\//,'').split('/')[0];if(['missions','shop','product','pass','demo'].includes(route))render();}});

const withProfile40=r=>({...r,profile:journey.snapshot40(data?.guardians||[])});
function projectProgression(){data={...catalogData,guardians:catalogData.guardians.map(g=>({...g,unlocked:!GATED.includes(g.id)||journey.state.guardians.includes(g.id)}))};bridge.setDemoCollection(data.guardians.filter(g=>g.unlocked).map(g=>g.id));}

const expedition=new ExpeditionSession(bridge,()=>{
 if(expedition.state==='completed'){try{journey.record(expedition.result);career.record(expedition.result);projectProgression();if(!versusRun41(expedition.result))scores.submit(withProfile40(expedition.result),career.state.name);}catch{career.status='Résultat incompatible : aucun historique modifié.';}if(expedition.result.restart){location.hash='/play';}else location.hash='/results';}
 else if(expedition.state==='running')location.hash='/run';
 render();
});
// V41 : un duel contre l'IA n'entre pas au classement (partie à envois, non comparable) ; il reste dans l'historique local.
function versusRun41(r){try{const v=JSON.parse(localStorage.getItem('elemental-tower.versus41.result')||'null');return !!v&&!!r&&v.session===(r.sessionId||r.runId);}catch{return false;}}
window.addEventListener('elemental-run-finished',async e=>{const r=e.detail;try{journey.record(r);career.record(r);projectProgression();}catch{}const receipt=versusRun41(r)?null:await scores.submit(withProfile40(r),career.state.name);document.querySelector('.engine-overlay iframe')?.contentWindow?.postMessage({type:'elemental-tower:rank',sessionId:r.sessionId,receipt:receipt?{...receipt,stars:journey.state.runs[r.sessionId||r.runId]?.stars||0}:null,assisted:!!r.assisted||r.chapter>1},location.origin);});
const outcomes={victory:'Victoire',defeat:'Défaite',abandoned:'Abandon'};
function preparation(){return play345(ui());}
function soundPanel40(){return `<section class="card simple-settings sound40"><h2>Musique</h2><label class="setting"><span>Activer la musique</span><input type="checkbox" id="music-on40" ${music.muted?'':'checked'}></label><label class="setting"><span>Volume</span><input type="range" id="music-vol40" min="0" max="100" value="${Math.round(music.volume*100)}"></label><small></small></section>`;}
function runView(){if(expedition.state==='running'&&bridge.engine==='real')return `<span class="pill">Combat · Chaos en cours</span>${card('Combat en cours','Le combat se joue au premier plan. En mode infini, la reprise conserve le dernier point de préparation.')}<button class="wide" data-abandon>Quitter le combat</button>`;return expedition.state==='running'?`<span class="pill">Démonstration · Connecteur fictif</span>${card('Session ouverte','Session de démonstration. Affichez son résultat fictif quand vous le souhaitez.')}<button class="primary wide" data-finish>Afficher le résultat simulé</button><button class="wide" data-abandon>Abandonner la démonstration</button><p>Quitter cet écran abandonne la session. Un rechargement efface cette session locale.</p>`:empty('Aucune session active','Retournez au monde pour préparer une démonstration.')+link('home','Retour au monde','primary wide');}
function resultsView(){const r=expedition.result,stars=journey.state.runs[r?.sessionId||r?.runId]?.stars||0;return (r?.outcome!=='suspended'?'<section class="card run-stars"><strong>'+CUR.Y.icon+' +'+stars+' '+CUR.Y.name+'</strong><p>Ajoutés à votre solde</p></section>':'')+scoreCard21(expedition.result,scores)+resultsPage(expedition.result,outcomes,ui())+journeyHome(journey);}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(route,text,cls='')=>`<a class="${cls}" href="#/${route}">${text}</a>`;
const empty=(title,copy)=>`<div class="empty"><h2>${title}</h2><p>${copy}</p></div>`;
const card=(title,copy)=>`<article class="card"><h3>${title}</h3><p>${copy}</p></article>`;
function portrait(g){if(g.id&&!g.id.startsWith('demo-')){if(g.portrait){const b=(g.portraitBounds||[0,0,512,512]).slice(),flip=g.id==='tempest';if(flip)b[0]=512-b[0]-b[2];return `<div class="portrait portrait-canonical"><svg viewBox="${b.join(' ')}" role="img" aria-label="${esc(g.name)}"><g ${flip?'transform="translate(512 0) scale(-1 1)"':''}><image href="${esc(g.portrait)}" width="512" height="512" filter="url(#portrait-clean-alpha)"/></g></svg></div>`;}return `<div class="portrait canonical-emblem" role="img" aria-label="${esc(g.name)} · illustration procédurale dans le moteur"><span>✦</span><strong>${esc(g.name)}</strong></div>`;}const visual=guardianVisual(g);if(visual)return visual;return g.portraitKey?`<div class="portrait"><img src="./portraits/${esc(g.portraitKey)}.svg" alt="Portrait provisoire de ${esc(g.name)}" loading="lazy"><span class="portrait-fallback" hidden aria-label="Portrait indisponible">✧</span></div>`:`<div class="portrait" aria-label="Portrait indisponible">✧</div>`;}
function ui(){return {viewRank,rosterTab,journey,scores,shopTab,heroIndex,preferences,starting:startPending||expedition.state==='starting',sessionError:expedition.error,chaos:chaosSettings,checkpoint:checkpointInfo(preferenceStorage(),(data?.guardians||[]).map(g=>g.id)),career,engine:bridge.engine,data,portrait,elementBadge,abilityArt,referenceStudy,codexArt,link,empty,tone:g=>({aurore:'light',sylve:'nature',crepuscule:'shadow',foudre:'light',echo:'shadow'})[g.familyId]||'neutral',chapterAvailable:ch=>chapterAvailable(ch,progression.state,data)};}
function codex(){return taxonomy23(data);}
function profileView(){const x=profileExtra40(journey,data);return x.top.replace('data-name40></strong>','>'+esc(career.state.name)+'</strong>')+x.mastery+profilePage(data,progression,completedChapters(progression.state,data),ui());}
function notice(title,copy,visual=''){document.querySelector('#dialog-preview').innerHTML=visual;document.querySelector('#dialog-title').textContent=title;document.querySelector('#dialog-copy').textContent=copy;dialog.showModal();bindArtFallbacks(dialog);}
document.querySelector('#close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right))dialog.close();});
function parent(route){return ({'shop-demo':'shop',augments:'home','missions-demo':'missions',product:'shop',demo:'settings',settings:'home',pass:'home',missions:'home',challenges:'home',prepare:'home',results:'home',synergies:'collection',guardian:'collection'})[route]||'home';}
function home(){return home44(data,ui());}
function collection(){return collection23(data,filter,ui());}
function content(route,id){switch(route){
 case 'home':return home();
 case 'play':return play345(ui());
 case 'augments':return augmentPage(ui());
 case 'collection':return collection();
 case 'guardian':{const g=data.guardians.find(g=>g.id===id);return g?guardian23(g,ui()):empty('Gardien introuvable','Revenez à la collection pour choisir un gardien.');}
 case 'missions':return quests40(journey)+(globalThis.ETCommerce40?.release?'':`<details class="card econ343"><summary>Outils de test des quêtes</summary>${questQA343(journey)}</details>`);
 case 'missions-demo':return products.render('missions');
 case 'shop':return shop40(data,ui(),journey)+'<details class="card"><summary>Crédits, échanges et historique</summary>'+economy343(journey)+'</details>';
 case 'ranking':return ranking40(scores,career,{scope:rankScope,board:rankBoard,guardians:data.guardians});
 case 'shop-demo':return products.render('shop');
 case 'settings':return soundPanel40()+settingsPage(ui());
 case 'pass':return pass346(journey);
 case 'product':return products.render(route,id);
 case 'profile':return profileView();
 case 'demo':return demoPage(data,progression,completedChapters(progression.state,data),scenario,expedition.result,ui())+products.qaView()+`<h2>Tester les états UI</h2><div class="row"><button data-state="empty">Catalogue vide</button><button data-state="error">Erreur catalogue</button><button data-reload>Recharger</button></div>`;
 case 'prepare':return preparation();
 case 'run':return runView();
 case 'results':return resultsView();
 case 'synergies':return codex();
 case 'challenges':return play345(ui());
 default:return empty('Page introuvable','');
}}
function render(focus=false){
 document.querySelector('#header-player-name').textContent=career.state.name;
 document.querySelector('#coins346').textContent=CUR.Y.icon+' '+journey.state.coins.toLocaleString('fr-FR');document.querySelector('#premium346').textContent=CUR.Z.icon+' '+journey.state.premium.balance.toLocaleString('fr-FR');
 document.querySelector('.player-chip').dataset.banner=journey.state.equipped;
 if(data)document.querySelector('.player-avatar').innerHTML=avatar40(journey,data.guardians);if(expedition.state!=='running'){music.play('home');music.pause(false);}
 if(dialog.open)dialog.close();
 let [route='home',id]=(location.hash.replace(/^#\//,'')||'home').split('/');if(['play','prepare','challenges'].includes(route)&&!VERSUS44)route='home'; // V44 : carte et lancement sur l'accueil
 const sameView=!focus&&main.dataset.view===route;
 const openPanels=sameView?[...main.querySelectorAll('details')].map((el,index)=>el.open?index:-1):[];
 const focused=sameView&&document.activeElement?.closest('main')?document.activeElement:null;
 const focusSelector=focused?.id?'#'+CSS.escape(focused.id):focused?[...focused.attributes].filter(a=>a.name.startsWith('data-')).map(a=>'['+a.name+']').join(''):'';
 let active=route;
 while(!sections.some(([r])=>r===active))active=parent(active);
 nav.innerHTML=sections.map(([r,icon,label])=>`<a href="#/${r}" ${r===active?'aria-current="page"':''}><span aria-hidden="true"><svg><use href="./art/brand28.svg#${r==='home'?'home':r==='play'?'play':r==='collection'?'guardians':r==='ranking'?'ranking':'shop'}"></use></svg></span>${label}</a>`).join('');
 const guardian=route==='guardian'&&loadState==='ready'?data.guardians.find(g=>g.id===id):null;
 const title=(route==='product'?products.title(id):null)||guardian?.name||sections.find(([r])=>r===route)?.[2]||names[route]||'Page introuvable';
 const destination=parent(route),destinationName=sections.find(([r])=>r===destination)?.[2]||names[destination]||'Monde';
 document.title=`${title} · Elemental Tower · Chaos`;
 main.dataset.view=route;
 main.setAttribute('aria-label',title);
 const back=sections.some(([r])=>r===route)?'':`<a class="back" href="#/${destination}" aria-label="Retour à ${esc(destinationName)}"><span>Retour</span></a>`;
 const standalone=['product','pass','settings','missions-demo','shop-demo'].includes(route);
 const body=standalone?content(route,id):loadState==='loading'?'<p role="status" class="loading">Chargement…</p>':loadState==='error'?empty('Catalogue indisponible','Réessayez pour retrouver le catalogue.')+'<button data-reload>Réessayer</button>':content(route,id);
 main.innerHTML=`${back}${route==='home'?'':`<h1>${esc(title)}</h1>`}${body}`;
 if(sameView){main.querySelectorAll('details').forEach((el,index)=>{if(openPanels.includes(index))el.open=true;});if(focusSelector)main.querySelector(focusSelector)?.focus({preventScroll:true});}
 if(focus){main.focus();main.scrollTop=0;window.scrollTo(0,0);}
 bind();
}
async function startChaos(resume){
  if(startPending||['starting','running'].includes(expedition.state))return;
  chaosSettings.mode='endless';chaosSettings.seed='';chaosSettings.skin=journey.state.skin;
  if(!resume&&bridge.engine==='real'&&chaosSettings.mode==='endless'){try{if(preferenceStorage().getItem(Chaos.CHECKPOINT_KEY)&&!await ask43('Écraser la partie en cours ?','Nouvelle partie'))return;}catch{}}
  const saved=resume?checkpointInfo(preferenceStorage(),data.guardians.map(g=>g.id)):null,sessionId=saved?.sessionId||'run-'+crypto.randomUUID();
  startPending=true;render();
  try{if(bridge.engine==='real')await scores.start(sessionId,chaosSettings.mode,career.state.name,saved?.boardId||MAPS.find(m=>m.id===chaosSettings.skin)?.board||'starlit-v1');bridge.configureDemo(scenario);await expedition.start({regionId:'demo-dawn',rulesetVersion:data.rulesetVersion,playerUnlockedGuardianIds:data.guardians.filter(g=>g.unlocked).map(g=>g.id),mode:chaosSettings.mode,chapter:0,skin:chaosSettings.skin,seed:chaosSettings.seed,resume,sessionId,settings:{reduceMotion:document.body.classList.contains('reduce-motion')}});}finally{startPending=false;render();}
 }
function bind(){
 const tx=()=>crypto.randomUUID();
 const each=(sel,fn)=>main.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b)),ctx40=currency=>({journey,data,ui:ui(),guardians:data?.guardians||[],name:career.state.name,changed:refreshAll40,topup:cost=>topup(currency,cost)});
 each('[data-banner-preview40]',b=>openBanner40(b.dataset.bannerPreview40,ctx40('game')));each('[data-pack-preview40]',b=>openPack40(b.dataset.packPreview40,ctx40('premium')));
 each('[data-premium40]',()=>showPremium40(journey,{changed:refreshAll40,topup:cost=>topup('premium',cost)}));each('[data-ad-fragments40]',()=>adForFragments40(journey,{changed:refreshAll40,notice}));
 each('[data-buy-guardian40]',b=>{const g=guardianOffer(b.dataset.buyGuardian40),c=b.dataset.cur;if((c==='Y'?journey.state.coins:journey.state.premium.balance)<g[c])return topup(c==='Y'?'game':'premium',g[c]);ask43('Débloquer '+g.name+' ?',CUR[c].icon+' '+g[c]).then(ok=>ok&&change(()=>journey.buyGuardian40(g.id,c,tx())));});
 each('[data-claim-mastery40]',b=>change(()=>journey.claimMastery40(b.dataset.claimMastery40,data.guardians)));each('[data-icon40]',b=>change(()=>journey.equipIcon40(b.dataset.icon40,data.guardians)));
 each('[data-soul-notice40]',()=>change(()=>journey.dismissSoulNotice()));each('[data-rank-board40]',b=>{rankBoard=b.dataset.rankBoard40;ranking();});each('[data-role40]',b=>{filter.role=filter.role===b.dataset.role40?'':b.dataset.role40;render();});
 const mon=main.querySelector('#music-on40'),mvol=main.querySelector('#music-vol40');if(mon)mon.onchange=()=>{music.unlock();music.setMuted(!mon.checked);};if(mvol)mvol.oninput=()=>{music.unlock();music.setVolume(mvol.value/100);};
 const topup=(currency='premium',cost=0)=>credit346(journey,{currency,cost,changed:()=>{if(data)projectProgression();render();}});
 document.querySelector('#wallet346').onclick=()=>topup();
 main.querySelector('[data-open-credit346]')?.addEventListener('click',()=>topup());
 main.querySelectorAll('[data-shop-jump346]').forEach(b=>b.onclick=e=>{e.preventDefault();document.getElementById(b.dataset.shopJump346)?.scrollIntoView({behavior:'smooth'});});
 const change=(fn)=>{const ok=fn();if(data)projectProgression();render();if(!ok)notice('Opération impossible',journey.message||'Vérifiez votre solde et vos récompenses.');};
 main.querySelector('[data-credit343]')?.addEventListener('click',()=>change(()=>journey.testCredit(tx())));
 main.querySelector('[data-buy-pass343]')?.addEventListener('click',()=>{if(journey.state.premium.balance<PREMIUM_PRICE)return topup('premium',PREMIUM_PRICE);ask43('Activer Premium ?',CUR.Z.icon+' '+PREMIUM_PRICE).then(ok=>ok&&change(()=>journey.buyPremiumPass(tx())));});
 main.querySelector('[data-claim-all346]')?.addEventListener('click',()=>change(()=>journey.claimPass346()));
 main.querySelectorAll('[data-claim-level346]').forEach(b=>b.onclick=()=>change(()=>journey.claimPass346(Number(b.dataset.claimLevel346))));
 main.querySelector('[data-premium-all343]')?.addEventListener('click',()=>change(()=>journey.claimAllPremium()));
 main.querySelectorAll('[data-premium-claim343]').forEach(b=>b.onclick=()=>change(()=>journey.claimPremium(Number(b.dataset.premiumClaim343))));
 main.querySelectorAll('[data-premium-good343]').forEach(b=>b.onclick=()=>{const g=PREMIUM_GOODS.find(x=>x.id===b.dataset.premiumGood343);if(g&&journey.state.premium.balance<g.price)return topup('premium',g.price);ask43(g?.label||'Confirmer ?',g?CUR.Z.icon+' '+g.price:'Confirmer').then(ok=>ok&&change(()=>journey.buyPremiumGood(tx(),b.dataset.premiumGood343)));});
 main.querySelectorAll('[data-refund343]').forEach(b=>b.onclick=()=>{ask43('Rembourser ce pack ?','Rembourser').then(ok=>ok&&change(()=>journey.refundPack(tx(),b.dataset.refund343)));});
 main.querySelector('[data-qa-unlock347]')?.addEventListener('click',()=>change(()=>journey.unlockAll347()));
 main.querySelector('[data-qa-run343]')?.addEventListener('click',()=>change(()=>journey.simulateQuestRun('qa-'+tx())));
 main.querySelectorAll('[data-pack343]').forEach(b=>b.onclick=()=>packDialog343(b.dataset.pack343,(status)=>change(()=>journey.purchasePack(tx(),b.dataset.pack343,status))));
 main.querySelector('[data-friend-add343]')?.addEventListener('click',async()=>{const tag=main.querySelector('#friend-tag343').value;await scores.changeFriend(tag,'add');render();});
 main.querySelectorAll('[data-friend-accept344]').forEach(b=>b.onclick=async()=>{await scores.changeFriend(b.dataset.friendAccept344,'accept');render();});
 main.querySelectorAll('[data-friend-remove343]').forEach(b=>b.onclick=async()=>{await scores.changeFriend(b.dataset.friendRemove343,'remove');render();});
 main.querySelector('[data-friends-refresh343]')?.addEventListener('click',()=>scores.refreshFriends());
 main.querySelectorAll('[data-friends-mode343]').forEach(b=>b.onclick=()=>scores.refreshFriends('endless'));

 main.querySelectorAll("[data-roster-tab]").forEach(b=>b.onclick=()=>{rosterTab=b.dataset.rosterTab;render();main.querySelector(`[data-roster-tab="${rosterTab}"]`)?.focus({preventScroll:true});});
 main.querySelectorAll('[data-shop-tab]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.shopTab;render();});
 main.querySelector('[data-pass-all]')?.addEventListener('click',()=>{journey.claimAllPass();projectProgression();render();});
 main.querySelectorAll('[data-view-rank]').forEach(b=>b.onclick=()=>{viewRank=Number(b.dataset.viewRank);render();});
 main.querySelectorAll('[data-family349]').forEach(b=>b.onclick=()=>{const id=b.dataset.family349,ids=filter.families||[];filter.families=ids.includes(id)?ids.filter(x=>x!==id):ids.length<2?[...ids,id]:ids;render();});
 main.querySelector('[data-family-clear349]')?.addEventListener('click',()=>{filter.families=[];filter.role='';render();});
 main.querySelectorAll('[data-family-open349]').forEach(b=>b.onclick=()=>{filter.families=[b.dataset.familyOpen349];rosterTab='guardians';render();});
 main.querySelectorAll('[data-pick-family]').forEach(b=>b.onclick=()=>{filter.family=b.dataset.pickFamily;render();});
 main.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.jump)?.scrollIntoView({behavior:'smooth'}));
 main.querySelectorAll('[data-rank-scope]').forEach(b=>b.onclick=()=>{rankScope=b.dataset.rankScope;render();if(rankScope==='friends')scores.refreshFriends();});
 main.querySelector('[data-quests-all]')?.addEventListener('click',()=>{journey.claimAllQuests();projectProgression();render();});
 main.querySelectorAll('[data-rank-mode]').forEach(b=>b.onclick=()=>ranking());
 main.querySelector('[data-refresh-ranking]')?.addEventListener('click',()=>ranking());
 main.querySelector('[data-retry-score]')?.addEventListener('click',()=>scores.submit(withProfile40(expedition.result),career.state.name));
 for(const [attr,action] of [['quest',id=>journey.claimQuest(id)],['pass',id=>journey.claimPass(Number(id))],['good',id=>journey.buy(id)],['equip',id=>journey.equip(id)]])main.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=async()=>{if(attr==='good'){const g=GOODS.find(x=>x.id===b.dataset.good);if(g&&journey.state.coins<g.cost)return topup('game',g.cost);if(g&&!await ask43('Acheter '+g.label+' ?',CUR.Y.icon+' '+g.cost))return;}const ok=action(b.dataset[attr]);if(ok&&attr==='equip'){chaosSettings.skin=journey.state.skin;saveChaosPreferences(preferenceStorage(),chaosSettings);}projectProgression();render();if(!ok)notice('Progression',journey.message);});
 main.querySelectorAll('.shop21-item[data-cosmetic]').forEach(el=>{el.onclick=e=>{if(!e.target.closest('button,a'))el.querySelector('[data-good]:not(:disabled)')?.click();};});
 main.querySelectorAll('[data-map-preview]').forEach(b=>b.onclick=()=>openMapPreview(b.dataset.mapPreview,{journey,topup:cost=>topup('game',cost),notify:m=>notice('Boutique',m),onChange:(kind,id,ok)=>{if(ok&&kind==='equip'){chaosSettings.skin=journey.state.skin;saveChaosPreferences(preferenceStorage(),chaosSettings);}projectProgression();render();}}));
 main.querySelector('[data-hero-prev]')?.addEventListener('click',()=>{heroIndex=(heroIndex+3)%4;render();});
 main.querySelector('[data-hero-next]')?.addEventListener('click',()=>{heroIndex=(heroIndex+1)%4;render();});
 products.bind(main,{render,preview:notice,confirmReset:()=>ask43('Réinitialiser les préférences ?','Réinitialiser')});
 bindArtFallbacks(main);
 main.querySelectorAll('[data-choose-skin]').forEach(b=>b.onclick=()=>{chaosSettings.skin=b.dataset.chooseSkin;saveChaosPreferences(preferenceStorage(),chaosSettings);render();});
 main.querySelector('[data-local-name]')?.addEventListener('click',async()=>{const value=main.querySelector('#local-name').value.trim().slice(0,24)||'Voyageur';if(!career.rename(value))return notice('Pseudo',career.status||'Enregistrement local impossible.');await scores.rename(value);render();});
 main.querySelector('[data-reset-career]')?.addEventListener('click',()=>{ask43('Effacer votre historique ?','Effacer').then(ok=>{if(ok){career.reset();render();}});});
 main.querySelector('[data-export-career]')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({source:'untrusted-local',...career.state},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='elemental-tower-carnet.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 main.querySelectorAll('.portrait img').forEach(img=>{img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false;};});
 main.querySelector('[data-save-profile]')?.addEventListener('click',()=>{progression.save({...progression.state,profile:{name:main.querySelector('#profile-name').value.trim()||'Voyageur · Démo'}});projectProgression();render();});
 main.querySelectorAll('[data-objective]').forEach(b=>b.onclick=()=>{try{progression.complete(b.dataset.objective);}catch(e){progression.status=e.message;}projectProgression();render();});
 main.querySelector('[data-save]')?.addEventListener('click',()=>{progression.save();render();});
 main.querySelector('[data-reread]')?.addEventListener('click',()=>{progression.read();projectProgression();render();});
 main.querySelector('[data-reset-save]')?.addEventListener('click',()=>{ask43('Effacer la progression de test ?','Effacer').then(ok=>{if(ok){progression.reset();projectProgression();render();}});});

 main.querySelector('#scenario')?.addEventListener('change',e=>{scenario=e.target.value;});
 main.querySelector('#engine')?.addEventListener('change',e=>{bridge.useEngine(e.target.value);render();});
 for(const selector of ['#game-mode','#map-skin'])main.querySelector(selector)?.addEventListener('change',e=>{chaosSettings.seed=main.querySelector('#seed-input')?.value||chaosSettings.seed;chaosSettings[e.target.id==='game-mode'?'mode':'skin']=e.target.value;if(e.target.id==='map-skin')journey.equip('map-'+e.target.value);saveChaosPreferences(preferenceStorage(),chaosSettings);render();});

 each('[data-start]',()=>{if(main.dataset.view==='home'){const m=shown44(journey);if(m.owned&&journey.state.skin!==m.id)journey.equip('map-'+m.id);}startChaos(false);});
 main.querySelector('[data-resume]')?.addEventListener('click',()=>startChaos(true));
 each('[data-map-step44]',b=>{const m=step44(journey,Number(b.dataset.mapStep44));if(m.owned&&journey.state.skin!==m.id&&journey.equip('map-'+m.id)){chaosSettings.skin=journey.state.skin;saveChaosPreferences(preferenceStorage(),chaosSettings);}render();main.querySelector(`[data-map-step44="${b.dataset.mapStep44}"]`)?.focus({preventScroll:true});});
 main.querySelectorAll('[data-map345]').forEach(b=>b.onclick=()=>change(()=>{const map=b.dataset.map345,id='map-'+map;const ok=journey.equip(id);if(ok&&map){chaosSettings.skin=journey.state.skin;saveChaosPreferences(preferenceStorage(),chaosSettings);}return ok;}));
 main.querySelector('[data-quick-resume]')?.addEventListener('click',()=>{chaosSettings.mode='endless';startChaos(true);});
 main.querySelector('[data-finish]')?.addEventListener('click',()=>expedition.finish());
 main.querySelector('[data-abandon]')?.addEventListener('click',()=>expedition.abandon());
main.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>{const r=data.regions.find(r=>r.id===b.dataset.region);if(r.status==='available')location.hash='/prepare';else notice(r.title,r.status==='locked'?'Région verrouillée dans cette démonstration. Condition définitive à valider.':'Région conceptuelle, indisponible dans cette démonstration.');});main.querySelector('[data-launch]')?.addEventListener('click',async()=>{notice('Moteur Chaos intégré','Le combat se lance depuis la préparation. La simulation reste disponible dans les outils de test.');});main.querySelectorAll('[data-reload]').forEach(b=>b.onclick=load);main.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{if(b.dataset.state==='error')loadState='error';else {data={...data,guardians:[]};loadState='ready';}location.hash='/collection';render();});main.querySelector('[data-reset]')?.addEventListener('click',()=>{filter={family:'Toutes',classId:'Toutes',status:'Tous',query:''};render();});for(const [selector,key] of [['#class-filter','classId'],['#family','family'],['#status','status'],['#search','query']])main.querySelector(selector)?.addEventListener('change',e=>{filter[key]=e.target.value;render();});}
async function load(){loadState='loading';render();try{catalogData=await bridge.getCatalog();let storage;try{storage=window.localStorage;}catch{storage={getItem(){throw new Error('Stockage inaccessible');}};}progression=new DemoProgression(storage,catalogData,{saveKey:"elemental-tower.chaos.meta.v1"});projectProgression();loadState='ready';}catch{loadState='error';}render();}
window.addEventListener('online',()=>scores.flush(career.state.name));window.addEventListener('hashchange',()=>{if(location.hash==='#/ranking'&&rankScope==='friends')scores.refreshFriends();if(['#/ranking','#/home',''].includes(location.hash))ranking();if(expedition.state==='running' && location.hash!=='#/run'){expedition.abandon();return;}render(true);});load();products.load();scores.flush(career.state.name);scores.api('player').then(p=>{scores.identity=p;}).catch(()=>{});if(location.hash==='#/ranking'&&rankScope==='friends')scores.refreshFriends();if(['#/ranking','#/home',''].includes(location.hash))ranking();
