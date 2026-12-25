// V44PERF_RUNTIME_BEGIN
// V44 — charge graphique. Mesure (tests/gpu44-probe.mjs) : chaque éclair occupait une surface de la taille du terrain ; six éclairs
// valaient sept écrans complets à composer par image. Chaque éclair est maintenant recadré sur son tracé.
{const old=vividArc,MAX=()=>PERF41.level==='fluide'?6:16;vividArc=function(a,b,...r){if(fx.getElementsByClassName('combat-arc').length>=MAX()){cleanImpact(b,r[0]||'#93dcff',true);return;}const last=fx.lastElementChild,v=old(a,b,...r),el=fx.lastElementChild;if(!el||el===last||!el.classList.contains('combat-arc'))return v;
 const m=16,x=Math.min(a.x,b.x)-m,y=Math.min(a.y,b.y)-m,w=Math.abs(a.x-b.x)+2*m,h=Math.abs(a.y-b.y)+2*m;el.setAttribute('viewBox',x+' '+y+' '+w+' '+h);el.style.cssText+=';inset:auto;left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';return v;};}
// Les deux canevas de sorts couvrent tout le terrain : retirés de l’affichage tant qu’aucun sort n’est en cours.
{let on=null;const tick=()=>{requestAnimationFrame(tick);const v=VFX31.active.length>0;if(v===on)return;on=v;for(const c of [v31Back,v31Front])c.style.visibility=v?'visible':'hidden';};tick();}
// Traînées de perte de vie : chacune relisait la mise en page en plein combat. En Fluide, seules celles du Nexus restent.
{const old=healthSegment26;healthSegment26=function(bar,a,b,c,nexus=false){if(PERF41.level==='fluide'&&!nexus)return;return old(bar,a,b,c,nexus);};}
// V44PERF_RUNTIME_END
