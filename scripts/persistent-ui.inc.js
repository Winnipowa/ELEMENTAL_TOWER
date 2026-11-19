// PERSISTENT_UI_BEGIN
storeToggle.remove();combatStore.hidden=false;
battlePaint=function(){if(!game)return;combatStore.hidden=false;storeToggle.hidden=true;};
const storeHeaderPersistent=document.querySelector('.shop-header');$('sanctuaryBtn').after(incomeInfo);
$('battleZone').appendChild(defenseSynergies);
$('stage').appendChild($('sanctLife'));
$('sanctLife').style.left=MAP15.sanctuary.x/W*100+'%';$('sanctLife').style.top=MAP15.sanctuary.y/H*100+'%';
simpleHint.remove();simpleTools.appendChild($('waveNowBtn'));
function persistentPaint(){if(!game)return;combatStore.hidden=false;const summary=incomeInfo.textContent;if(summary!=='ⓘ'){incomeInfo.title=summary;incomeInfo.setAttribute('aria-label',summary);}incomeInfo.textContent='ⓘ';const launch=$('waveNowBtn');launch.textContent=game.waveActive?'Vague '+game.wave:game.augmentPending?'Pouvoir':game.board.some(Boolean)?'Lancer'+(game.prep>0?' · '+Math.ceil(game.prep)+' s':''):'Placer';launch.setAttribute('aria-label',game.waveActive?'Vague en cours':'Lancer immédiatement la prochaine vague');$('sanctLife').setAttribute('role','meter');$('sanctLife').setAttribute('aria-valuemin','0');$('sanctLife').setAttribute('aria-valuemax','100');$('sanctLife').setAttribute('aria-valuenow',Math.max(0,Math.round(game.life)));}
{const original=updateHUD;updateHUD=function(){original();persistentPaint();};}
{const original=redraw;redraw=function(){original();persistentPaint();};}
// PERSISTENT_UI_END
