// V41 — Jouer › Duel contre l'IA. Carte ajoutée sous « Lancer la partie » : choix de la difficulté, rappel des règles,
// bilan des duels. Le lancement réutilise le flux normal (carte choisie, Chaos infini) : la demande de duel est déposée
// juste avant (lue une seule fois par le moteur, valable 5 minutes). Historique local ; pas de classement.
const NEXT='elemental-tower.versus41.next',RESULT='elemental-tower.versus41.result',HISTORY='elemental-tower.versus41.history.v1',PREF='elemental-tower.versus41.pref';
const LEVELS=[['facile','Facile','Pour découvrir les envois.'],['normal','Normal','L’IA contre vos familles dès qu’elle les voit.'],['difficile','Difficile','Envois fréquents, défense solide.']];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d;}catch{return d;}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
// Résultat d'un duel terminé → historique (une fois par partie).
function collect(){const r=read(RESULT,null);if(!r?.session)return;const h=read(HISTORY,[]);if(h.some(x=>x.session===r.session))return;h.unshift(r);write(HISTORY,h.slice(0,50));}
// V42 : le duel est gardé pour une version future, mais n'est plus proposé. Pour le rouvrir : ?versus=1, ou ENABLED=true.
const ENABLED=new URLSearchParams(location.search).get('versus')==='1';
function paint(){if(!ENABLED||location.hash!=='#/play')return;const screen=document.getElementById('screen'),launch=screen?.querySelector('.launch345,[data-start]');if(!screen||!launch||screen.querySelector('.versus41'))return;collect();
 const h=read(HISTORY,[]),wins=h.filter(x=>x.outcome==='victory').length,pref=read(PREF,'normal');const s=document.createElement('section');s.className='versus41 card';
 s.innerHTML='<div class="versus41-head"><span class="versus41-badge">NOUVEAU</span><h2>Duel contre l’IA</h2></div>'+
  '<p class="versus41-pitch"><b>Un seul sanctuaire peut y échapper, le vôtre peut-être ?</b></p><p class="versus41-sub">Défendez votre Nexus et envoyez des démons rouges sur le terrain de l’IA, jusqu’au boss. Observez son plateau à travers le brouillard, puis contre-attaquez.</p>'+
  '<div class="versus41-levels" role="radiogroup" aria-label="Difficulté de l’IA">'+LEVELS.map(([v,n,t])=>'<label><input type="radio" name="versus41" value="'+v+'"'+(v===pref?' checked':'')+'><span><b>'+n+'</b><small>'+t+'</small></span></label>').join('')+'</div>'+
  '<button type="button" class="primary wide versus41-go" data-versus41>Lancer le duel</button>'+
  (h.length?'<p class="versus41-record">Vos duels : <b>'+wins+'</b> victoire'+(wins>1?'s':'')+' sur '+h.length+'</p>':'<p class="versus41-record">30 vagues au plus · hors classement</p>');
 launch.after(s);
 s.addEventListener('change',e=>{if(e.target.name==='versus41')write(PREF,e.target.value);});
 s.querySelector('[data-versus41]').addEventListener('click',()=>{const difficulty=s.querySelector('input[name="versus41"]:checked')?.value||'normal';write(NEXT,{difficulty,at:Date.now()});
  // Partie normale lancée par le bouton habituel (même carte, même flux de chargement).
  const start=screen.querySelector('[data-start]');if(start&&!start.disabled)start.click();else localStorage.removeItem(NEXT);});}
new MutationObserver(paint).observe(document.getElementById('screen')||document.body,{childList:true});addEventListener('hashchange',()=>setTimeout(paint,0));paint();
addEventListener('elemental-run-finished',()=>setTimeout(collect,50));
globalThis.ElementalVersus41Meta={history:()=>read(HISTORY,[])};
