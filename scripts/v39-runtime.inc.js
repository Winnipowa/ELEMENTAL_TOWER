// V39_RUNTIME_BEGIN
// V39 — ET-051 : taux de rareté affichés dans toutes les fenêtres d'Augments (début, toutes les 4 vagues, forge, publicité) ;
// V40 : ce sont les chances réelles du tirage affiché (CHAOS.offerOdds). L'Emblème des familles n'a pas de rareté.
function v39Odds(){if(!game||!chaosActive())return null;const p=game.augmentPending,wave=p?.kind==='forge'?(game.forgeOffer?.wave??game.wave):game.wave;return CHAOS.offerOdds(game.chaosAugments,boardIds(),CATALOG,journeyAugments(),wave);}
{const old=renderAugmentModal;renderAugmentModal=function(...a){const r=old(...a);const p=game?.augmentPending,head=document.querySelector('#augmentModal header');if(!head)return r;let line=head.querySelector('.aug-odds39');
 const show=p&&p.kind!=='emblem30'&&chaosActive();if(!show){line?.remove();return r;}const odds=v39Odds();if(!odds)return r;
 if(!line){line=document.createElement('p');line.className='aug-odds39';head.appendChild(line);}
 const where=odds.wave?'vague '+odds.wave:'début de partie';line.setAttribute('aria-label','Chances de rareté, '+where+' : '+odds.tiers.map(o=>o.name+' '+o.pct+' pour cent').join(', '));
 line.innerHTML='<span>Chances par choix · '+where+'</span>'+odds.tiers.map(o=>'<b class="odds39-'+o.tier+'">'+o.name+' '+o.pct+' %</b>').join('')+(odds.fusion?'<b class="odds39-fusion">Fusion possible '+Math.round(odds.fusion*100)+' %</b>':'');return r;};}
window.ElementalV39={odds:v39Odds};
// V39_RUNTIME_END
