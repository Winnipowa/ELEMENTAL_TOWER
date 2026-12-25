// V41 — Paramètres › Graphismes : Automatique (Fluide sur téléphone ou si le combat ralentit), Fluide, Détaillé.
// Le choix est lu par le moteur (même stockage local) ; il s'applique aussi pendant une partie en cours.
const KEY='elemental-tower.quality41.v1',CHOICES=[['auto','Automatique','Recommandé'],['fluide','Fluide','Effets réduits, plus fluide'],['detaille','Détaillé','Tous les effets']];
const read=()=>{try{return localStorage.getItem(KEY)||'auto';}catch{return 'auto';}};
function write(v){try{localStorage.setItem(KEY,v);}catch{}const f=document.querySelector('.engine-overlay iframe');try{f?.contentWindow?.ElementalPerf41?.set(v);}catch{}}
// Compteur d'images par seconde (réglage) : la mesure du téléphone, visible aussi en combat.
const FKEY='elemental-tower.fps44.v1',fpsOn=()=>{try{return localStorage.getItem(FKEY)==='1';}catch{return false;}};let fpsBox=null;
function fps44(){if(!fpsOn()){fpsBox?.remove();fpsBox=null;return;}if(fpsBox)return;fpsBox=document.createElement('output');fpsBox.id='fps44';fpsBox.setAttribute('aria-hidden','true');document.body.append(fpsBox);const box=fpsBox;let n=0,t0=0;const tick=t=>{if(!box.isConnected)return;requestAnimationFrame(tick);t0||=t;n++;if(t-t0>=1000){box.textContent=Math.round(n*1000/(t-t0))+' i/s';n=0;t0=t;}};requestAnimationFrame(tick);}
fps44();
function paint(){if(location.hash!=='#/settings')return;const screen=document.getElementById('screen');if(!screen||screen.querySelector('section.gfx41'))return;
 const cur=read(),s=document.createElement('section');s.className='card simple-settings gfx41';
 s.innerHTML='<h2>Graphismes</h2><div class="gfx41-choices" role="radiogroup" aria-label="Qualité graphique">'+CHOICES.map(([v,n,t])=>'<label class="gfx41-choice"><input type="radio" name="gfx41" value="'+v+'"'+(v===cur?' checked':'')+'><span><b>'+n+'</b><small>'+t+'</small></span></label>').join('')+'</div><label class="setting"><span>Afficher les images par seconde</span><input type="checkbox" id="fps-on44"'+(fpsOn()?' checked':'')+'></label>';
 s.addEventListener('change',e=>{if(e.target.name==='gfx41')write(e.target.value);if(e.target.id==='fps-on44'){try{localStorage.setItem(FKEY,e.target.checked?'1':'0');}catch{}fps44();}});
 const sound=screen.querySelector('.sound40');const anchor=sound||screen.lastElementChild;if(anchor)anchor.after(s);else screen.append(s);}
new MutationObserver(paint).observe(document.getElementById('screen')||document.body,{childList:true});
addEventListener('hashchange',()=>setTimeout(paint,0));paint();
globalThis.ElementalGraphics41={read,write};
