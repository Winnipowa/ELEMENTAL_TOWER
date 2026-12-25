// V38_RUNTIME_BEGIN
// V38 — ET-050 Sylve palier 4 « Floraison », ET-057 combinaisons élémentaires, ET-058 décor animé discret, ET-038 menu pause compact.
// (ET-051, rareté des Augments selon la vague : chaos-rules.js, appels CHAOS.offers(…, game.wave).)
const R38=window.ElementalRules38;
function v38Stats(){if(!game)return null;if(!game.v38Stats)game.v38Stats={bloomImpacts:0,combos:{},comboDamage:0,maxComboDepth:0};return game.v38Stats;}
let v38FamCache={key:'',counts:{}};
function v38Families(){const key=game?(game.clock+'|'+game.board.map(u=>u?u.type+u.rank:'-').join(',')):'';if(key!==v38FamCache.key){let counts={};try{counts=currentSynergies().family_counts||{};}catch{}v38FamCache={key,counts};}return v38FamCache.counts;}

// ---- ET-050 : Floraison (Sylve ×4). Chaque impact d'attaque d'un gardien poison ajoute une charge de plus et le poison se
// propage à un voisin de plus. Appliqué juste après la pose normale du poison (element-runtime).
{const old=chaosAfterHit;chaosAfterHit=function(hit){const r=old(hit);
 if(game&&chaosActive()&&elementContext&&hit?.enemy?.hp>0&&ELEMENTS.type(elementContext.type)==='poison'&&R38.floraison(v38Families().sylve||0,R38.FLORAISON)){const p=hit.enemy.poison,F=R38.FLORAISON;
  if(p){p.stacks=Math.min(p.cap||ELEMENTS.POISON.maxStacks,(p.stacks||1)+F.extraStacks);if(!p.bloom38){p.bloom38=true;p.spreadTargets=(p.spreadTargets||2)+F.extraSpread;}v38Stats().bloomImpacts++;}}
 return r;};}
{const old=v34Family;v34Family=function(f,t){const s=old(f,t);return f.id==='sylve'&&R38.floraison(t.required_distinct,R38.FLORAISON)?s+' Floraison : chaque impact de poison pose deux charges de plus et se propage à un ennemi de plus.':s;};}

// ---- ET-057 : combinaisons élémentaires (registre R38.COMBOS). Garde anti-récursion : le bonus passe par dealDamage
// directement, jamais par le pipeline d'impact ; et un impact déclenché pendant un bonus est ignoré.
let v38ComboDepth=0;
function v38ComboFx(e,combo){if(!f31FxOk())return;f30Node('v38-combo v38-'+combo.id,{x:e.x,y:e.y},520,1);}
{const old=chaosAfterHit;chaosAfterHit=function(hit){const r=old(hit);if(v38ComboDepth>0||!game||!chaosActive())return r;const src=f30Source,e=hit?.enemy;
 if(!e||e.hp<=0||src?.kind!=='attack'||!src.u)return r;const fams=f30Families(src.u),counts=v38Families();
 for(const combo of R38.COMBOS){if(!R38.comboAvailable(combo,counts)||!R38.comboMatches(combo,{attackerFamilies:fams,enemy:e,clock:game.clock}))continue;
  const amount=R38.comboBonus(combo,hit.damage,e,ELEMENTS.immune(e));if(amount<=0)continue;R38.armCooldown(combo,e,game.clock);
  v38ComboDepth++;const st=v38Stats();st.maxComboDepth=Math.max(st.maxComboDepth,v38ComboDepth);try{dealDamage(e,amount);}finally{v38ComboDepth--;}
  st.combos[combo.id]=(st.combos[combo.id]||0)+1;st.comboDamage+=amount;v38ComboFx(e,combo);if(e.hp<=0)break;}
 return r;};}

// ---- ET-058 : décor animé discret (halo du Nexus, lueurs des lanternes/cristaux, lucioles). Pur CSS (opacité/transform),
// figé en pause, coupé avec « effets : coupés » ou le mouvement réduit, sans lucioles en « effets : réduits » (économie).
const v38Env=(()=>{const stage=$('stage'),plan=R38.envPlan(boardDefinition.id,'full');if(!stage||!plan.nexus)return null;
 const L=document.createElement('div');L.id='env38';L.className='env38';L.setAttribute('aria-hidden','true');const id=boardDefinition.id,B={width:boardDefinition.width||360,height:boardDefinition.height||500};
 const at=(p,r,extra='')=>{const q=R38.envPoint(id,p,B),w=R38.envRadius(r)*2;return 'left:'+q.left.toFixed(2)+'%;top:'+q.top.toFixed(2)+'%;width:'+w.toFixed(2)+'%;'+extra;};
 let h='<i class="n38" style="'+at(plan.nexus.at,plan.nexus.r,'--c38:'+plan.nexus.color)+'"></i>';
 plan.lights.forEach((l,i)=>{h+='<i class="l38" style="'+at(l.at,l.r,'--c38:'+l.color+';--d38:'+(-(i*1.37)%4).toFixed(2)+'s;--t38:'+(2.6+(i*.73)%1.6).toFixed(2)+'s')+'"></i>';});
 let seed=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<plan.motes;i++){h+='<b class="m38" style="left:'+(6+rnd()*88).toFixed(1)+'%;top:'+(12+rnd()*80).toFixed(1)+'%;--c38:'+plan.color+';--d38:-'+(rnd()*9).toFixed(2)+'s;--t38:'+(7+rnd()*5).toFixed(2)+'s;--x38:'+((rnd()-.5)*26).toFixed(0)+'px"></b>';}
 L.innerHTML=h;const anchor=stage.querySelector('.decor30')||$('ambient30')||$('ambient');if(anchor&&anchor.parentNode===stage)anchor.after(L);else stage.prepend(L);return L;})();

// ---- ET-038 : menu pause compact. Grande touche « Reprendre », puis une grille d'icônes universelles avec libellé court.
// Les boutons d'origine restent (masqués) et gardent leur logique : les tuiles ne font que les déclencher.
// Recommencer et Accueil demandent une confirmation dans la carte avant d'agir.
const V38_ICONS={
 sound:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/><path class="off" d="M16 9l5 6M21 9l-5 6"/></svg>',
 help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1 1-1.1 1.8v.6"/><circle class="dot" cx="12" cy="17" r=".6"/></svg>',
 collection:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="11" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v13"/><path d="M7.5 10.5l2 2 3-3.5"/></svg>',
 restart:'<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4.5h4.5"/></svg>',
 home:'<svg viewBox="0 0 24 24"><path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v10h4.5v-6h3v6H18V10"/></svg>'};
const v38Pause=(()=>{const card=document.querySelector('#pauseVeil .pause-card'),actions=card?.querySelector('.simple-pause-actions');if(!card||!actions)return null;
 card.classList.add('pause38');const grid=document.createElement('div');grid.className='pause38-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Options');
 const help=document.createElement('p');help.className='pause38-help';help.hidden=true;help.id='pause38-help';help.textContent=actions.querySelector('details p')?.textContent||'';
 const confirm=document.createElement('div');confirm.className='pause38-confirm';confirm.hidden=true;confirm.setAttribute('role','alertdialog');confirm.setAttribute('aria-live','assertive');
 const tiles=[{k:'sound',target:'simple-sound',label:'Son'},{k:'help',label:'Aide'},{k:'collection',target:'galaxy-sanctuary',label:'Collection'},
  {k:'restart',target:'restart24',label:'Rejouer',confirm:'Rejouer',ask:'Tout recommencer ?'},{k:'home',target:'simple-leave',label:'Accueil',ask:'Quitter la partie ?',confirm:'Quitter'}];
 let pending=null;
 const closeConfirm=()=>{pending=null;confirm.hidden=true;grid.hidden=false;card.classList.remove('asking43');};
 const openConfirm=t=>{pending=t;confirm.innerHTML='<p>'+t.ask+'</p><div><button type="button" class="pause38-no">Annuler</button><button type="button" class="pause38-yes">'+(t.confirm||t.label)+'</button></div>';
  grid.hidden=true;help.hidden=true;confirm.hidden=false;card.classList.add('asking43');confirm.querySelector('.pause38-no').onclick=()=>{closeConfirm();grid.querySelector('[data-k="'+t.k+'"]')?.focus();};
  confirm.querySelector('.pause38-yes').onclick=()=>{const t2=pending;closeConfirm();$(t2.target)?.click();};confirm.querySelector('.pause38-no').focus();};
 for(const t of tiles){const b=document.createElement('button');b.type='button';b.className='pause38-tile';b.dataset.k=t.k;b.innerHTML='<span class="pause38-ico" aria-hidden="true">'+V38_ICONS[t.k]+'</span><span class="pause38-lbl">'+t.label+'</span>';
  if(t.k==='help'){b.setAttribute('aria-controls','pause38-help');b.setAttribute('aria-expanded','false');b.onclick=()=>{help.hidden=!help.hidden;b.setAttribute('aria-expanded',String(!help.hidden));};}
  else b.onclick=()=>{if(t.ask)openConfirm(t);else{$(t.target)?.click();v38PausePaint();}};grid.appendChild(b);}
 actions.before(grid);grid.after(help);help.after(confirm);actions.classList.add('pause38-legacy');
 return {grid,help,confirm,tiles,closeConfirm,get pending(){return pending;}};})();
function v38PausePaint(){if(!v38Pause)return;for(const t of v38Pause.tiles){const b=v38Pause.grid.querySelector('[data-k="'+t.k+'"]');if(!b)continue;
 if(t.target){const src=$(t.target);b.hidden=!src||src.hidden||src.style.display==='none';if(src){const lbl=src.getAttribute('aria-label')||src.textContent.trim();b.setAttribute('aria-label',t.k==='sound'?(audioEnabled?'Couper le son':'Rétablir le son'):lbl);}}
 if(t.k==='sound'){b.classList.toggle('muted',!audioEnabled);b.querySelector('.pause38-lbl').textContent=audioEnabled?'Son':'Muet';b.setAttribute('aria-pressed',String(!audioEnabled));}}}
{const old=setPaused;setPaused=function(v){const r=old(v);if(v38Pause){v38Pause.closeConfirm();v38Pause.help.hidden=true;v38Pause.grid.querySelector('[data-k="help"]')?.setAttribute('aria-expanded','false');v38PausePaint();}return r;};}
v38PausePaint();

window.ElementalV38={rules:R38,stats:()=>game?.v38Stats||null,env:v38Env,pause:v38Pause,paintPause:v38PausePaint,families:()=>v38Families()};
// V38_RUNTIME_END
