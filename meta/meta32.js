// Elemental Tower V0.32 — composants partagés de la méta (hors combat).
// Une seule fabrique de cartes illustrées, de badges d'état et de fenêtres plein écran, réutilisée par la boutique des
// cartes (lot 3), l'accueil, les quêtes et le pass (lot 4) et la boutique de tokens de démonstration (lot 5).
import {MAPS,COSMETIC_GOODS} from './cosmetics.js';

export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num=n=>Number(n||0).toLocaleString('fr-FR');

// ---------------------------------------------------------------- FENÊTRE PLEIN ÉCRAN (générique)
// En-tête avec fermeture évidente, contenu défilant, pied fixe pour les actions ; zones de sécurité du téléphone ;
// Échap et appui sur le fond ferment ; le focus revient à l'élément d'origine.
let openSheet=null;
export function closeSheet(){if(!openSheet)return;const {el,back}=openSheet;openSheet=null;el.remove();document.documentElement.classList.remove('m32-locked');back?.isConnected&&back.focus({preventScroll:true});}
export function openSheetHTML({id='m32-sheet',ink='#ffd98a',label='',html,onAction}){closeSheet();const back=document.activeElement,el=document.createElement('div');
 el.className='m32-modal';el.id=id;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');if(label)el.setAttribute('aria-label',label);el.style.setProperty('--ink',ink);
 el.innerHTML='<div class="m32-sheet">'+html+'</div>';document.body.appendChild(el);document.documentElement.classList.add('m32-locked');openSheet={el,back};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-m32-close]'))return closeSheet();const b=e.target.closest('[data-m32-action]');if(b&&!b.disabled)onAction?.(b.dataset.m32Action,b,el);});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeSheet();}});
 (el.querySelector('[data-m32-focus]')||el.querySelector('[data-m32-close]'))?.focus({preventScroll:true});return el;}

// ---------------------------------------------------------------- BADGES D'ÉTAT (cartes, quêtes, pass, packs)
export const STATE_LABEL={equipped:'Équipée',owned:'Possédée',buy:'À acheter',free:'Offerte',locked:'Verrouillé',progress:'En cours',done:'Terminée',claim:'À récupérer',claimed:'Récupérée'};
export const stateBadge=(state,text)=>'<span class="m32-state s-'+state+'">'+esc(text||STATE_LABEL[state]||state)+'</span>';

// ---------------------------------------------------------------- CARTES DU MONDE
// Identité de couleur et ambiance (textes courts nouveaux : proposition éditoriale à valider, voir docs/V032-UX.md).
// Les cartes gratuites restent sobres (vue du plateau) ; les cartes achetables affichent leur illustration.
export const MAP32={
 night:{ink:'#8fe0b0',kicker:'Carte de base',mood:'Une clairière paisible où la mousse recouvre les vieilles pierres.'},
 dusk:{ink:'#c39bff',kicker:'Carte de base offerte',mood:'Le soleil s’éteint derrière les falaises ; un portail violet s’éveille.'},
 jade:{ink:'#5fe3d6',kicker:'Carte de collection',mood:'Des cascades d’étoiles tombent dans une lagune turquoise.'},
 dawn:{ink:'#f6c86b',kicker:'Carte de collection',mood:'Des arches dorées veillent sous la traîne d’une comète.'}
};
// Rendu en jeu : même cadrage que le moteur (hauteur 127,93 %, décalage « imageTop ») et même teinte que le combat.
const SKIN_FILTER={jade:'hue-rotate(290deg) saturate(.68) brightness(1.03)',dawn:'hue-rotate(335deg) saturate(.55) brightness(.95)'};
/** Liste des cartes avec leur état pour ce joueur (journey). Gratuites d'abord, puis par prix. */
export function mapEntries(j){const goods=Object.fromEntries(COSMETIC_GOODS.filter(g=>g.kind==='map').map(g=>[g.value,g]));
 return MAPS.map(m=>{const g=goods[m.id],cost=g?.cost||0,id=g?.id||'map-'+m.id,owned=!cost||j.owns?.(g)||j.state.cosmetics.includes(id),equipped=j.state.skin===m.id;
  return {...m,good:g,goodId:id,cost,owned,equipped,state:equipped?'equipped':owned?(cost?'owned':'free'):'buy',style:MAP32[m.id]||{ink:'#ffd98a',mood:''}};})
  .sort((a,b)=>(a.cost?1:0)-(b.cost?1:0)||a.cost-b.cost);}
const cover346=e=>e.id==='night'?'./art/galaxy/sanctuary-night.png':e.id==='dusk'?'./art/galaxy/sanctuary-dusk-cover.webp':e.image;
export function mapCard(e){const price=e.state==='buy'?'★ '+num(e.cost):e.state==='equipped'?'En jeu':e.cost?'Possédée':'Gratuite';
 return '<button type="button" class="map32-card s-'+e.state+(e.cost?' paid':' base')+'" data-map-preview="'+e.id+'" style="--ink:'+e.style.ink+'" aria-label="'+esc(e.name+' · '+STATE_LABEL[e.state]+(e.state==='buy'?' · '+e.cost+' Fragments':'')+' · ouvrir l’aperçu')+'">'+
  '<img class="map32-art" src="'+esc(cover346(e))+'" alt="" loading="lazy" decoding="async">'+stateBadge(e.state)+
  '<span class="map32-foot"><strong>'+esc(e.name)+'</strong><small><b>'+esc(price)+'</b></small></span></button>';}
export function mapsSection(j){return '<section class="shop23-category map32-section" id="maps32"><h2>Cartes du monde</h2><p>Des décors à collectionner. Aucun bonus de puissance.</p><div class="map32-grid">'+mapEntries(j).map(mapCard).join('')+'</div></section>';}

let boardsCache=null;
async function boards(){if(boardsCache)return boardsCache;try{boardsCache=await (await fetch('./data/boards.json')).json();}catch{boardsCache=[];}return boardsCache;}
/** Plateau de jeu réel : image cadrée comme en combat + tracé du chemin, socles et Nexus (coordonnées de boards.json). */
function terrainHTML(m,b){if(!b)return '';const top=typeof b.imageTop==='number'?b.imageTop*100:-9.181,img=String(b.image||'').replace(/^\.\.\//,'./'),f=SKIN_FILTER[m.id]||'none',
 pts=(b.path||[]).map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' '),slots=(b.slots||[]).map(s=>'<circle cx="'+s.x+'" cy="'+s.y+'" r="9"/>').join(''),n=b.nexus;
 return '<figure class="m32-terrain"><div class="m32-board"><img src="'+esc(img)+'" alt="" style="top:'+top+'%;filter:'+f+'"><svg viewBox="0 0 '+(b.width||360)+' '+(b.height||500)+'" aria-hidden="true">'+
  '<polyline class="m32-path" points="'+pts+'"/><polyline class="m32-path-dash" points="'+pts+'"/><g class="m32-slots">'+slots+'</g>'+(n?'<circle class="m32-nexus" cx="'+n.x+'" cy="'+n.y+'" r="12"/>':'')+'</svg></div>'+
  '<figcaption><b>Terrain en jeu</b>Tracé du chemin, '+(b.slots||[]).length+' socles et Nexus.</figcaption></figure>';}
function mapActions(e,j,confirm){const coins=j.state.coins||0,writable=j.writable!==false;
 if(e.equipped)return '<p class="m32-status">'+stateBadge('equipped')+' Cette carte est utilisée pour vos prochaines parties.</p><button type="button" class="m32-primary" disabled>Équipée</button>';
 if(e.owned)return '<p class="m32-status">'+stateBadge(e.cost?'owned':'free')+' Déjà dans votre collection.</p><button type="button" class="m32-primary" data-m32-action="equip" data-m32-focus'+(writable?'':' disabled')+'>Équiper cette carte</button>';
 if(coins<e.cost)return '<p class="m32-status">'+stateBadge('buy')+' Il vous manque <b>★ '+num(e.cost-coins)+'</b> (solde ★ '+num(coins)+').</p><button type="button" class="m32-primary" data-m32-action="topup">Ajouter des crédits</button><a class="m32-link" href="#/missions">Gagner des Fragments avec les quêtes ›</a>';
 if(confirm)return '<p class="m32-status warn">Confirmer l’achat ? <b>★ '+num(e.cost)+'</b> seront débitées (solde après achat : ★ '+num(coins-e.cost)+').</p><div class="m32-row"><button type="button" class="m32-secondary" data-m32-action="cancel">Annuler</button><button type="button" class="m32-primary" data-m32-action="confirm" data-m32-focus'+(writable?'':' disabled')+'>Confirmer · ★ '+num(e.cost)+'</button></div>';
 return '<p class="m32-status">'+stateBadge('buy')+' Solde : ★ '+num(coins)+'</p><button type="button" class="m32-primary" data-m32-action="buy" data-m32-focus'+(writable?'':' disabled')+'>Acheter · ★ '+num(e.cost)+'</button>';}
/**
 * Fiche illustrée d'une carte. ctx : {journey, onChange(kind,id)} ; achat en deux temps (Acheter → Confirmer),
 * une seule transaction possible (bouton désactivé dès la confirmation), équipement direct si possédée.
 */
export async function openMapPreview(mapId,ctx){const j=ctx.journey,list=await boards();let confirm=false,busy=false;
 const draw=()=>{const e=mapEntries(j).find(x=>x.id===mapId);if(!e)return closeSheet();const b=list.find(x=>x.id===e.board);
  return '<header class="m32-head"><span class="m32-kicker">'+esc(e.style.kicker)+'</span><h2 id="m32-title">'+esc(e.name)+'</h2><button type="button" class="m32-x" data-m32-close aria-label="Fermer l’aperçu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></header>'+
  '<div class="m32-scroll"><div class="m32-hero'+(e.cost?'':' base')+'"><img src="'+esc(e.image)+'" alt="Illustration de '+esc(e.name)+'"></div>'+
  '<p class="m32-mood">'+esc(e.style.mood)+'</p><p class="m32-text">'+esc(e.text)+'</p>'+terrainHTML(e,b)+
  '<p class="m32-note">Apparence uniquement : aucun bonus de puissance. Les positions des gardiens et des ennemis suivent le terrain affiché.</p></div>'+
  '<footer class="m32-actions">'+mapActions(e,j,confirm)+'</footer>';};
 const el=openSheetHTML({id:'map32-preview',ink:(MAP32[mapId]||{}).ink,label:'Aperçu de la carte',html:draw(),onAction:(action,btn,root)=>{if(busy)return;const e=mapEntries(j).find(x=>x.id===mapId);
  if(action==='topup'){ctx.topup?.(e.cost);return;}
  if(action==='buy'){confirm=true;}
  else if(action==='cancel'){confirm=false;}
  else if(action==='confirm'){busy=true;btn.disabled=true;const ok=j.buy(e.goodId);busy=false;confirm=false;ctx.onChange?.('buy',e.goodId,ok);if(!ok)ctx.notify?.(j.message||'Achat impossible.');}
  else if(action==='equip'){const ok=j.equip(e.goodId);ctx.onChange?.('equip',e.goodId,ok);if(!ok)ctx.notify?.(j.message||'Équipement impossible.');}
  const sheet=root.querySelector('.m32-sheet'),scroll=root.querySelector('.m32-scroll')?.scrollTop||0;sheet.innerHTML=draw();const sc=root.querySelector('.m32-scroll');if(sc)sc.scrollTop=scroll;(root.querySelector('[data-m32-focus]')||root.querySelector('[data-m32-close]'))?.focus({preventScroll:true});}});
 el.querySelector('.m32-sheet').setAttribute('aria-labelledby','m32-title');const refresh=()=>{if(el.isConnected)el.querySelector('.m32-sheet').innerHTML=draw();else document.removeEventListener('credit346-changed',refresh);};document.addEventListener('credit346-changed',refresh);return el;}
