// V42UI_RUNTIME_BEGIN
// V42 — terrain adapté à chaque format. La zone utile (chemin, socles, portail, Nexus) est toujours entière ; le décor prolongé
// remplit le reste. Les trajectoires restent en coordonnées de carte (360 × 500) : identiques sur tous les téléphones.
const VIEW42={left:26,right:334,zoom:.9,top:.8},EXT42={px:440,over:52};
{const img=$('mapImg'),bg=img.parentElement,[iw]=boardDefinition.imageSize||[941,1672];
 for(const side of ['left','right']){const s=document.createElement('img');s.className='map-side42';s.alt='';s.decoding='async';s.draggable=false;s.src=boardDefinition.image.replace(/\.webp$/,'-'+side+'.webp');s.onerror=()=>s.remove();
  s.style.cssText=side+':'+(-EXT42.px/iw*100)+'%;width:'+((EXT42.px+EXT42.over)/iw*100)+'%';bg.append(s);}
 // Apparences de carte (Lagune, Ruines) : même teinte sur les bords que sur la carte.
 const tint=()=>{const f=getComputedStyle(img).filter;for(const s of bg.querySelectorAll('.map-side42'))s.style.filter=f==='none'?'':f;};tint();new MutationObserver(tint).observe(document.documentElement,{attributes:true,attributeFilter:['data-map-skin','data-board']});}
{const old=layoutStage;layoutStage=function(...a){const z=$('battleZone'),st=$('stage'),r=old(...a),zw=z?.clientWidth,zh=z?.clientHeight;if(!zw||!zh)return r;
 // Hauteur d'abord ; sur un écran très étroit, on dézoome jusqu'à ce que la zone utile tienne en largeur.
 const w=Math.min(zh*VIEW42.zoom*W/H,zw*W/(VIEW42.right-VIEW42.left)),h=w*H/W;st.style.width=w+'px';st.style.height=h+'px';st.style.left=(zw-w)/2+'px';st.style.top=(zh-h)*VIEW42.top+'px';z.style.setProperty('--stage-w',w+'px');
 try{n32Layout();v31Resize();v32Dirty=true;}catch{}return r;};}
// Une seule rangée d'actions de 42 px : Cases, Augment, Étoiles, Vague. La fiche du gardien touché recouvre les trois premières.
{const t=$('simple-reserve')?.parentElement,rank=document.querySelector('.selection-row28');if(t&&rank){t.classList.add('tools42');rank.classList.add('rank42');t.insertBefore(rank,$('waveNowBtn'));}}
// Deux peintres écrivaient tour à tour dans ce bouton (« Niv. 2 · XP » puis « Cases 3/8 ») : le libellé clignotait pendant la vague.
{const old=nexusPaint;nexusPaint=function(...a){if(!game||!chaosActive()||typeof paintSlots351!=='function')return old(...a);if(nexusXP.hidden)nexusXP.hidden=false;paintSlots351();};}
function ui42(){$('battle').classList.toggle('wave42',!!game?.waveActive);
 // Probabilités : seules celles qui peuvent sortir.
 for(const n of document.querySelectorAll('#drop-rates>span,#rank-rates>span')){const off=/^0\s*%$/.test(n.querySelector('b')?.textContent.trim()||'');if(n.hidden!==off)n.hidden=off;}}
{const old=updateHUD;updateHUD=function(...a){const r=old(...a);ui42();return r;};}
{const old=redraw;redraw=function(...a){const r=old(...a);ui42();return r;};}
// « Boutique » désignait deux choses : en haut les bonus de la partie, en bas les gardiens à recruter.
aid344.textContent='Bonus';
requestAnimationFrame(()=>{layoutStage();if(game)ui42();});
// La hauteur du terrain change aussi sans redimensionnement de fenêtre (feuille de style tardive, panneau, barre système).
// Cet observateur passe après celui qui met en cache les dimensions de la zone : l'échelle est donc calculée sur la bonne taille.
new ResizeObserver(()=>layoutStage()).observe($('battleZone'));
window.ElementalUi42={view:VIEW42,layout:layoutStage};
// V42UI_RUNTIME_END
