// V39 — ET-060 écran de chargement. Script classique (pas de module) chargé dans <head> : il s'exécute avant l'app.
// 1) Lancement : l'écran est dans le HTML (aucun écran blanc). La progression suit des étapes réelles :
//    page analysée, app démarrée (premier écran rendu), polices prêtes, puis les images de l'écran d'accueil terminées.
// 2) Avant un combat : sur le calque du combat, la progression suit le document du moteur (scripts, feuilles, images)
//    jusqu'au message « prêt » du moteur, qui retire l'écran.
// Durée minimale courte (350 ms) pour éviter un clignotement ; plafond de sécurité 8 s ; mouvement réduit respecté par le CSS.
(()=>{'use strict';
const MIN_MS=350,MAX_MS=8000,t0=performance.now();
const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
function paint(root,pct,label){if(!root)return;pct=clamp(pct);root.setAttribute('aria-valuenow',String(pct));const bar=root.querySelector('.load39-bar i');if(bar)bar.style.transform='scaleX('+pct/100+')';
 const txt=root.querySelector('.load39-pct');if(txt)txt.textContent=(label?label+' · ':'')+pct+' %';}
function imagesProgress(scope){const imgs=[...scope.querySelectorAll('img')].filter(i=>i.getAttribute('src'));if(!imgs.length)return 1;return imgs.filter(i=>i.complete).length/imgs.length;}

// ---- Lancement de l'application
function boot(){const root=document.getElementById('load39');if(!root)return;let state={parsed:true,app:false,fonts:false},done=false;
 document.fonts?.ready?.then(()=>{state.fonts=true;},()=>{state.fonts=true;});if(!document.fonts)state.fonts=true;
 const tick=()=>{if(done)return;const screen=document.getElementById('screen');if(screen&&screen.childElementCount>0)state.app=true;
  const img=state.app?imagesProgress(document.getElementById('app')||document.body):0;
  const pct=10+(state.app?35:0)+(state.fonts?15:0)+40*img;
  paint(root,pct,!state.app?'Démarrage':img<1?'Illustrations':'Prêt');
  const elapsed=performance.now()-t0;
  if((state.app&&state.fonts&&img>=1&&elapsed>=MIN_MS)||elapsed>=MAX_MS){done=true;paint(root,100,'Prêt');root.classList.add('load39-out');document.documentElement.classList.remove('load39-busy');
   setTimeout(()=>root.remove(),320);return;}
  requestAnimationFrame(tick);};
 requestAnimationFrame(tick);}

// ---- Avant un combat : calque .engine-overlay créé par real-bridge.js
function panel(){const d=document.createElement('div');d.className='load39 load39-engine';d.setAttribute('role','progressbar');d.setAttribute('aria-label','Chargement du combat');d.setAttribute('aria-valuemin','0');d.setAttribute('aria-valuemax','100');
 d.innerHTML='<div class="load39-card"><div class="load39-crystal" aria-hidden="true"></div><strong>Le sanctuaire s’éveille</strong><div class="load39-bar"><i></i></div><span class="load39-pct">0 %</span></div>';return d;}
function watchEngine(host){if(host.dataset.load39)return;host.dataset.load39='1';const frame=host.querySelector('iframe');if(!frame)return;const p=panel();frame.after(p);const start=performance.now();let loaded=false,best=0;
 frame.addEventListener('load',()=>{loaded=true;});
 const tick=()=>{if(!host.isConnected)return;if(host.classList.contains('play-ready')){paint(p,100,'Prêt');p.classList.add('load39-out');setTimeout(()=>p.remove(),320);return;}
  // Étapes réelles : ouverture → document du moteur en lecture → moteur analysé → ressources (images) → prêt.
  // Jamais de recul ; pendant la lecture (taille inconnue), la barre montre un reflet plutôt qu'un pourcentage inventé.
  let pct=5,label='Ouverture',busy=false;try{const doc=frame.contentDocument;if(doc&&doc.URL!=='about:blank'){
   if(doc.readyState==='loading'){pct=25;label='Lecture du moteur';busy=true;}else if(doc.readyState==='interactive'){pct=55;label='Moteur prêt';}else{pct=70+25*imagesProgress(doc);label='Illustrations';}}}catch{pct=loaded?80:25;label='Moteur';}
  if(loaded)pct=Math.max(pct,70);best=Math.max(best,Math.min(95,pct));p.classList.toggle('load39-busy',busy);paint(p,best,label);
  if(performance.now()-start>30000)return;requestAnimationFrame(tick);};
 requestAnimationFrame(tick);}
function observeEngine(){new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList?.contains('engine-overlay'))watchEngine(n);}).observe(document.body,{childList:true,subtree:true});}

// Le script suit immédiatement l'écran dans <body> : la progression démarre pendant l'analyse de la page.
boot();
if(document.body)observeEngine();else document.addEventListener('DOMContentLoaded',observeEngine,{once:true});
globalThis.ElementalLoading39={paint,imagesProgress,watchEngine};
})();
