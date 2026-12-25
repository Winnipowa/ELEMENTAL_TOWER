// V44 — accueil sans défilement : la carte choisie est le décor, le gardien se tient au centre, tout se lance d'ici.
import {MAPS,COSMETIC_GOODS} from './cosmetics.js';
import {QUESTS} from './journey.js';
import {challengeById} from './progress40.js';
import {records40,notices40} from './views40.js';
import {esc,num} from './meta32.js';
const FREE=['night','dusk'];
const owns=(j,id)=>FREE.includes(id)||j.state.cosmetics.includes('map-'+id);
const info=(j,m)=>({...m,owned:owns(j,m.id),cost:COSMETIC_GOODS.find(g=>g.id==='map-'+m.id)?.cost||0});
// Carte regardée : elle peut différer de la carte équipée tant qu'elle n'est pas achetée.
let peek=null;
export function shown44(j){if(peek&&peek.skin!==j.state.skin)peek=null;const m=MAPS.find(m=>m.id===(peek?.id||j.state.skin))||MAPS[0];return info(j,m);}
export function step44(j,d){const i=MAPS.findIndex(m=>m.id===shown44(j).id),m=info(j,MAPS[(i+d+MAPS.length)%MAPS.length]);peek=m.owned?null:{id:m.id,skin:j.state.skin};return m;}
/** Le gardien affiché est celui de l'icône de maîtrise portée ; Luma sinon. */
function hero(j,guardians){const s=j.snapshot40(guardians),c=challengeById(s.icon,guardians),g=c?.guardian&&guardians.find(g=>g.id===c.guardian),lv=Math.max(1,Math.min(5,s.iconLevel||5));return g?.rankImages?.[lv]?{name:g.name,image:g.rankImages[lv]}:{name:'Luma',image:'./art/galaxy/luma-r5.webp'};}
const arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;
const ICON={quests:'<path d="M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h9v1a3 3 0 0 0 3 3M7 4v12M10.500 8.500h4.500M10.500 12h4.500"/>',pass:'<path d="M12 3.500l2.600 5.600 6 .7-4.400 4.200 1.200 6-5.400-3-5.400 3 1.200-6L3.400 9.800l6-.7z"/>'};
const OCT='M30 2l20 9 8 19-8 19-20 9-20-9-8-19 8-19z';
function medal(id,href,label,n,total,ready){const p=Math.round(Math.min(1,n/total)*100);return `<a class="medal44 m-${id}" href="${href}" aria-label="${label}, ${n} sur ${total}${ready?', '+ready+' à récupérer':''}"><span><svg viewBox="0 0 60 60" aria-hidden="true"><path class="b" d="${OCT}"/><path class="p" d="${OCT}" pathLength="100" stroke-dasharray="${p} 100"/></svg><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>${ready?`<b>${ready}</b>`:''}</span><small>${label} ${n}/${total}</small></a>`;}
export function home44(data,ui){const j=ui.journey;j.refresh();const m=shown44(j),h=hero(j,data.guardians),{ranked,assisted}=records40(ui.career.state.runs),q=QUESTS.map(q=>[q,j.questStatus(q)]),day=q.filter(([x])=>x.period==='day'),ready=q.filter(([,s])=>s.ready).length,level=Math.min(12,Math.floor(j.state.xp/100)),saved=ui.checkpoint,busy=ui.starting?'disabled':'';
 const sub=!m.owned?'Nouvelle carte':ranked?`Record ${num(ranked.score)} · vague ${num(ranked.waves)}`:assisted?'Aucune partie classée':'Aucun record';
 const cta=!m.owned?`<button class="go44" data-map-preview="${m.id}" aria-label="Acheter ${esc(m.name)}, ${num(m.cost)} Étoiles"><span>★ ${num(m.cost)}</span></button>`
  :`<button class="go44 home341-quick" ${saved?'data-quick-resume':'data-start'} ${busy}><span>${ui.starting?'Chargement…':saved?'Reprendre · vague '+(saved.wave+1):'Jouer'}</span></button>`;
 return `<section class="home44" data-scene="${m.id}"><img class="scene44" src="./art/galaxy/scene44-${m.id}.webp" alt="" draggable="false">
 <h1>Elemental Tower</h1>
 <a class="hero44" href="#/collection" aria-label="${esc(h.name)}, vos gardiens"><img src="${esc(h.image)}" alt="" draggable="false"></a>
 ${medal('quests','#/missions','Quêtes',day.filter(([,s])=>s.claimed||s.ready).length,day.length,ready)}${medal('pass','#/pass','Pass',level,12,0)}
 <div class="deck44"><div class="map44"><button data-map-step44="-1" aria-label="Carte précédente">${arrow(-1)}</button><div role="status"><h2>${esc(m.name)}</h2><p>${sub}</p></div><button data-map-step44="1" aria-label="Carte suivante">${arrow(1)}</button></div>
 ${ui.sessionError?'<p role="alert">Lancement impossible. Réessayez.</p>':''}${cta}${saved&&m.owned?`<button class="again44" data-start ${busy}>Nouvelle partie</button>`:''}</div>
 ${notices40(j)}</section>`;}
