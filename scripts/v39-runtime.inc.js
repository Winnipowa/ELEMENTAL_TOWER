// V39_RUNTIME_BEGIN
// V39 — ET-051 : taux de rareté affichés dans la fenêtre d'Augments (selon la vague) ; décor : teinte de l'apparence appliquée
// aux cascades animées (v39.css).
function v39Odds(){if(!game||!chaosActive()||!CHAOS.augmentWeights)return null;const w=CHAOS.augmentWeights(game.wave),total=Object.values(w).reduce((a,b)=>a+b,0)||1;
 return Object.entries(CHAOS.AUGMENT_RARITIES||{silver:{name:'Argent'},gold:{name:'Or'},prismatic:{name:'Prismatique'}}).map(([k,r])=>({tier:k,name:r.name,pct:Math.round(w[k]/total*100)}));}
{const old=renderAugmentModal;renderAugmentModal=function(...a){const r=old(...a);const p=game?.augmentPending,head=document.querySelector('#augmentModal header');if(!head)return r;let line=head.querySelector('.aug-odds39');
 const show=p&&!p.kind&&chaosActive();if(!show){line?.remove();return r;}const odds=v39Odds();if(!odds)return r;
 if(!line){line=document.createElement('p');line.className='aug-odds39';head.appendChild(line);}
 line.setAttribute('aria-label','Chances à la vague '+game.wave+' : '+odds.map(o=>o.name+' '+o.pct+' pour cent').join(', '));
 line.innerHTML='<span>Chances · vague '+game.wave+'</span>'+odds.map(o=>'<b class="odds39-'+o.tier+'">'+o.name+' '+o.pct+' %</b>').join('');return r;};}
window.ElementalV39={odds:v39Odds};
// V39_RUNTIME_END
