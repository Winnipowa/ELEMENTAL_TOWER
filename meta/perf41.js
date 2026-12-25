// V41 — Paramètres › Graphismes : Automatique (Fluide sur téléphone ou si le combat ralentit), Fluide, Détaillé.
// Le choix est lu par le moteur (même stockage local) ; il s'applique aussi pendant une partie en cours.
const KEY='elemental-tower.quality41.v1',CHOICES=[['auto','Automatique','Recommandé'],['fluide','Fluide','Effets réduits, plus fluide'],['detaille','Détaillé','Tous les effets']];
const read=()=>{try{return localStorage.getItem(KEY)||'auto';}catch{return 'auto';}};
function write(v){try{localStorage.setItem(KEY,v);}catch{}const f=document.querySelector('.engine-overlay iframe');try{f?.contentWindow?.ElementalPerf41?.set(v);}catch{}}
function paint(){if(location.hash!=='#/settings')return;const screen=document.getElementById('screen');if(!screen||screen.querySelector('section.gfx41'))return;
 const cur=read(),s=document.createElement('section');s.className='card simple-settings gfx41';
 s.innerHTML='<h2>Graphismes</h2><div class="gfx41-choices" role="radiogroup" aria-label="Qualité graphique">'+CHOICES.map(([v,n,t])=>'<label class="gfx41-choice"><input type="radio" name="gfx41" value="'+v+'"'+(v===cur?' checked':'')+'><span><b>'+n+'</b><small>'+t+'</small></span></label>').join('')+'</div>';
 s.addEventListener('change',e=>{if(e.target.name==='gfx41')write(e.target.value);});
 const sound=screen.querySelector('.sound40');const anchor=sound||screen.lastElementChild;if(anchor)anchor.after(s);else screen.append(s);}
new MutationObserver(paint).observe(document.getElementById('screen')||document.body,{childList:true});
addEventListener('hashchange',()=>setTimeout(paint,0));paint();
globalThis.ElementalGraphics41={read,write};
