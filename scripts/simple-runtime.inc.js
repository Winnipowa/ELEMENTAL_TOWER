// SIMPLE_UI_BEGIN — presentation and input conveniences, no changes to combat numbers.
let simpleReserveExpanded=false;
const simpleFooter=document.querySelector('.battle-bottom');
document.querySelector('.toprow .coin').before($('sanctLife'));
const simpleHint=document.createElement('p');simpleHint.id='simple-hint';simpleHint.setAttribute('role','status');simpleHint.setAttribute('aria-live','polite');simpleFooter.prepend(simpleHint);
const simpleTools=document.createElement('div');simpleTools.className='simple-tools';simpleTools.innerHTML='<button id="simple-reserve" type="button" aria-controls="bench">Réserve</button><button id="simple-bonuses" type="button" aria-haspopup="dialog" aria-controls="familyModal">Équipe</button>';
bench.before(simpleTools);
$('simple-reserve').onclick=()=>{simpleReserveExpanded=!simpleReserveExpanded;simplePaint();};
$('simple-bonuses').onclick=()=>openSynergies();
const simplePause=document.querySelector('#pauseVeil .pause-card');
const simpleAugmentExit=document.createElement('button');simpleAugmentExit.id='simple-augment-exit';simpleAugmentExit.type='button';simpleAugmentExit.textContent='Quitter';simpleAugmentExit.onclick=()=>gbPost('elemental-tower:leave-request',{runId:GB?.runId});document.querySelector('#augmentModal header').appendChild(simpleAugmentExit);
simplePause.querySelector('strong').textContent='Une petite pause ?';simplePause.querySelector('span').textContent='Votre sanctuaire vous attend.';$('resumeBtn').textContent='Continuer';
const simplePauseActions=document.createElement('div');simplePauseActions.className='simple-pause-actions';simplePauseActions.innerHTML='<button id="simple-sound" type="button">Couper le son</button><details><summary>Comment jouer ?</summary><p>Achetez en bas. Touchez un gardien en réserve, puis un cercle libre pour le placer. Touchez une copie identique de même rang pour fusionner.</p></details><button id="simple-leave" type="button">Sauver et quitter</button>';
simplePause.appendChild(simplePauseActions);
try{setAudio(localStorage.getItem('elemental-tower.audio.enabled')!=='false');}catch{}
$('simple-sound').onclick=()=>{setAudio(!audioEnabled);try{localStorage.setItem('elemental-tower.audio.enabled',String(audioEnabled));}catch{}simplePaint();};
$('simple-leave').onclick=()=>gbPost('elemental-tower:leave-request',{runId:GB?.runId});
$('replayBtn').textContent='Voir mon résultat';$('replayBtn').onclick=()=>gbPost('elemental-tower:results-request',{runId:GB?.runId});
const simpleReserveAction=document.createElement('button');simpleReserveAction.id='simple-store';simpleReserveAction.type='button';simpleReserveAction.textContent='Réserve';$('coach').appendChild(simpleReserveAction);
simpleReserveAction.onclick=()=>{const s=game?.selected,i=game?.bench.findIndex(u=>!u);if(s?.kind==='board'&&i>=0&&!game.waveActive)attemptMove('board',s.index,'bench',i);};
function simplePaint(){
 if(!game)return;const benchCount=game.bench.filter(Boolean).length,boardCount=game.board.filter(Boolean).length,sel=game.selected;
 const reserveOpen=benchCount>0||simpleReserveExpanded;battle.classList.toggle('simple-empty-reserve',!reserveOpen);$('simple-reserve').textContent='Réserve '+benchCount+'/'+game.bench.length+(reserveOpen?' ▴':' ▾');$('simple-reserve').setAttribute('aria-expanded',String(reserveOpen));
 const active=currentSynergies().active.length;$('simple-bonuses').textContent='Équipe '+boardCount+'/8'+(active?' · '+active+' bonus':'');$('simple-bonuses').classList.toggle('has-bonus',active>0);
 let hint='Choisissez un gardien ci-dessous.';
 if(game.augmentPending)hint='Choisissez votre pouvoir.';
 else if(game.waveActive)hint='';
 else if(sel){const compatible=[...game.bench,...game.board].some(u=>u&&u.id!==sel.u.id&&u.type===sel.u.type&&u.rank===sel.u.rank&&u.rank<5);hint=compatible?'Touchez la copie illuminée pour fusionner.':sel.kind==='bench'?'Touchez un cercle libre pour le placer.':'Touchez un autre cercle pour le déplacer.';}
 else if(benchCount)hint='Touchez un gardien en réserve, puis un cercle.';
 else if(boardCount)hint='Votre équipe est prête. Lancez la vague.';
 if(simpleHint.textContent!==hint)simpleHint.textContent=hint;simpleHint.hidden=!hint;
 battle.classList.toggle('simple-placing',!!sel&&sel.kind==='bench'&&!game.waveActive);
 if(game.waveActive)board.querySelectorAll('.compatible').forEach(el=>el.classList.remove('compatible'));
 $('sanctuaryLabel').textContent='Boutique ⓘ';
 $('sanctLife').setAttribute('aria-label','Vie du sanctuaire : '+Math.max(0,Math.round(game.life))+' sur 100');
 $('simple-sound').textContent=audioEnabled?'Couper le son':'Activer le son';$('simple-sound').setAttribute('aria-pressed',String(audioEnabled));
 $('simple-leave').textContent=game.mode==='endless'?'‹ Retour à l’accueil':'‹ Quitter la partie';
 simpleReserveAction.hidden=!sel||sel.kind!=='board'||game.waveActive||benchCount===game.bench.length;
 if(sel){$('ficheBtn').textContent='Détails';$('sellBtn').textContent='Vendre +'+resaleValue(sel.u);}
}
{const original=updateHUD;updateHUD=function(){original();simplePaint();};}
{const original=redraw;redraw=function(){original();simplePaint();};}
{const original=newGame;newGame=function(...args){simpleReserveExpanded=false;return original(...args);};}
{const original=buyOffer;buyOffer=function(index){
 if(!game)return original(index);const owned=[...game.board,...game.bench].filter(Boolean),ids=new Set(owned.map(u=>u.id)),first=owned.length===0;original(index);
 if(game.finished||game.paused||game.waveActive)return;
 const i=game.bench.findIndex(u=>u&&!ids.has(u.id));if(i<0)return;
 if(first){attemptMove('bench',i,'board',0);toast('Votre premier gardien est en place.');}
 else select('bench',i);
};}
const simplePowerText={prism:'Un projectile en plus, avec 20 % de dégâts en moins.',relay:'Vos attaques rebondissent sur plusieurs ennemis.',frost:'Vos attaques ralentissent les ennemis.',shatter:'Frappez plus fort les ennemis ralentis.',detonate:'Les ennemis vaincus explosent sur leurs voisins.',mana:'Lancez vos compétences plus souvent.','echo-skill':'Vos compétences frappent une seconde fois.',overdrive:'Vos gardiens attaquent plus vite.',reach:'Vos gardiens attaquent de plus loin.',forge:'Vos fusions offrent des gardiens supplémentaires.',fortune:'Gagnez de l’or et des relances chaque vague.',power:'Vos attaques et compétences frappent plus fort.',bounty:'Récupérez de la vie après chaque vague.'};
{const original=chaosCard;chaosCard=function(id,choose){const a=CHAOS.AUGMENT[id],level=(CHAOS.counts(game.chaosAugments)[id]||0)+(choose?1:0);if(!choose)return `<details class="simple-owned-power"><summary>${a.icon} ${a.title}${level>1?' ×'+level:''}</summary><p>${a.description}</p></details>`;return `<article class="chaos-choice" style="--chaos-color:${a.color}"><button type="button" data-aug="${id}"><span class="simple-power-icon" aria-hidden="true">${a.icon}</span><strong>${a.title}${level>1?' · niv. '+level:''}</strong><span class="simple-power-benefit">${simplePowerText[id]}</span></button><details><summary>Détails</summary><p>${a.description}</p></details></article>`;};}
{const original=renderAugmentModal;renderAugmentModal=function(){original();if(chaosActive()){$('augmentTitle').textContent='Votre pouvoir';$('augmentSub').textContent=game.augmentPending?.afterWave===0?'Choisissez votre premier atout.':'Ajoutez un pouvoir à votre équipe.';}};}
// SIMPLE_UI_END
