// VFX31_RUNTIME_BEGIN
// ---------------------------------------------------------------- V0.31 — LABORATOIRE VFX « Painted Spells »
// Animations peintes (spritesheets WebP + atlas JSON recalculés) déclenchées par les VRAIS événements du moteur
// (lancement de compétence, boucliers Marée de début de vague). Purement visuelles : aucune incidence sur les calculs.
// Mode : ?vfx31=complet (défaut depuis la V0.31) | ancien (rendu précédent) | impact (clip d'impact sur la cible) | complet (animation entière) |
//        calques (calque arrière + calque avant, profondeur 2.5D). ?vfx31speed=0.25 pour un ralenti d'observation.
// Temps : celui du jeu (pause et vitesse ×2 respectées) ; 30 i/s dans les atlas, la durée est toujours préservée.
// Mouvement réduit ou effets coupés : aucune animation lancée. Au plus VFX31.max effets simultanés.
const VFX31={mode:'complet',speed:1,max:16,active:[],t:0,sheets:{},stats:{played:0,skipped:0,drawMs:0,frames:0,cues:0,waitDropped:0},
 base:'../art/vfx/painted-spells/',
 // Échelle : unités de terrain (360 de large) par pixel du canevas d'origine. Chaque sort est découpé en phases :
 // charge (sur le lanceur), vol (projectile réorienté du gardien vers SA vraie cible, trajectoire mesurée image par image
 // dans la planche), impact (sur la cible). Les images vides du début des planches sont sautées (réactivité).
 spells:{
  frost:{dir:'01_FrostBurst',fps:30,canvas:[1280,768],scale:.18,travelScale:.75,impact:78,color:'#9fdcff',
   travel:{from:9,track:[[.159,.491],[.185,.494],[.219,.497],[.264,.501],[.319,.506],[.382,.511],[.454,.518],[.573,.524]]},hitAt:17,end:55,anchor:[.64,.51]},
  ember:{dir:'02_EmberCrescent',fps:30,canvas:[1264,720],scale:.17,travelScale:.55,impact:80,color:'#ff9a4a',
   travel:{from:10,track:[[.223,.623],[.277,.611],[.322,.599],[.359,.594],[.402,.588],[.444,.584],[.485,.582],[.526,.582],[.568,.583],[.612,.577],[.645,.572]]},hitAt:21,end:46,anchor:[.66,.56],
   // La fin de planche vire au violet (cristaux, plus proche de Crépuscule) : ramenée vers les braises orangées.
   tail:{from:24,full:28,hue:118,sat:1.25}},
  mend:{dir:'03_VerdantMend',fps:30,canvas:[784,800],scale:.15,impact:0,color:'#8dff9e',start:1,end:83,anchor:[.48214,.675]},
  gilded:{dir:'04_GildedDeflection',fps:30,canvas:[1120,672],scale:.15,travelScale:.8,impact:70,color:'#6fd0ff',tint:'maree',
   charge:{from:2,to:25,step:2,at:[.2,.39]},travel:{from:26,track:[[.23,.365],[.248,.357],[.297,.331],[.326,.335],[.36,.347],[.397,.372],[.592,.419]]},hitAt:33,end:57,anchor:[.634,.504]}}};
try{const q=new URLSearchParams(location.search),m=q.get('vfx31');if(['ancien','impact','complet','calques'].includes(m))VFX31.mode=m;const sp=Number(q.get('vfx31speed'));if(sp>0&&sp<=1)VFX31.speed=sp;}catch{}
document.documentElement.dataset.vfx31=VFX31.mode;
/** Rotation de teinte + saturation (matrice feColorMatrix de la spécification CSS), appliquée une fois aux pixels. */
function v31Recolor(ctx,x,y,w,h,deg,sat=1){const d=ctx.getImageData(x,y,w,h),p=d.data,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const m=[.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928,.213-c*.213+s*.143,.715+c*.285+s*.140,.072-c*.072-s*.283,.213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072];
 for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const R=p[i],G=p[i+1],B=p[i+2];let r=m[0]*R+m[1]*G+m[2]*B,g=m[3]*R+m[4]*G+m[5]*B,b=m[6]*R+m[7]*G+m[8]*B;if(sat!==1){const l=.2126*r+.7152*g+.0722*b;r=l+(r-l)*sat;g=l+(g-l)*sat;b=l+(b-l)*sat;}p[i]=r;p[i+1]=g;p[i+2]=b;}
 ctx.putImageData(d,x,y);}
/** Planche : image décodée, préchauffée ; teintée une fois si le sort l'exige (Marée) ; fin de planche recolorée à part (Braise). */
function v31Sheet(key,layer){const k=key+'/'+layer;if(VFX31.sheets[k])return VFX31.sheets[k];const s=VFX31.spells[key],o={img:new Image(),src:null,tail:null,frames:null,ready:false};VFX31.sheets[k]=o;
 let decoded=false;const finish=()=>{if(!decoded||!o.frames||o.src)return;try{const im=o.img;
   if(s.tint==='maree'){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);v31Recolor(x,0,0,c.width,c.height,165,1.15);o.src=c;}
   else o.src=im;
   if(s.tail&&layer!=='hit'){const fr=o.frames.slice(s.tail.from,s.end+1),fw=Math.max(...fr.map(f=>f.w)),fh=Math.max(...fr.map(f=>f.h)),c=document.createElement('canvas');c.width=fw*fr.length;c.height=fh;const x=c.getContext('2d',{willReadFrequently:true});
    o.tail=fr.map((f,i)=>{x.drawImage(im,f.x,f.y,f.w,f.h,i*fw,0,f.w,f.h);return {x:i*fw,y:0,w:f.w,h:f.h};});v31Recolor(x,0,0,c.width,c.height,s.tail.hue,s.tail.sat);o.tailSrc=c;}
   const w=document.createElement('canvas');w.width=w.height=2;w.getContext('2d').drawImage(o.src,0,0,64,64,0,0,2,2);o.ready=true;}catch(e){console.warn(e);o.src=o.img;o.ready=true;}};
 o.img.decoding='async';o.img.src=VFX31.base+s.dir+'/'+layer+'.webp';(o.img.decode?o.img.decode():new Promise(r=>o.img.onload=r)).then(()=>{decoded=true;finish();}).catch(()=>{o.failed=true;});
 fetch(VFX31.base+s.dir+'/'+layer+'.json').then(r=>r.json()).then(j=>{const names=j.animations?Object.values(j.animations)[0]:Object.keys(j.frames);o.frames=names.map(n=>j.frames[n].frame);finish();}).catch(()=>{o.failed=true;});return o;}
// Familles → sorts : on ne charge que les planches utiles à la composition (mémoire et décodage limités).
const V31_FAMILY={givre:'frost',braise:'ember',sylve:'mend',maree:'gilded'};
function v31Needed(){const fams=new Set();for(const u of game?.board||[])if(u)for(const f of UNITS[u.type].family_ids)fams.add(f);const out=Object.entries(V31_FAMILY).filter(([f])=>fams.has(f)).map(([,k])=>k);return game?.lab31||!out.length?Object.keys(VFX31.spells):out;}
function v31Preload(){if(VFX31.mode==='ancien')return;const layers=VFX31.mode==='impact'?['hit','full']:VFX31.mode==='calques'?['back','front','hit']:['full'];for(const k of v31Needed())for(const l of layers)if(l!=='hit'||VFX31.spells[k].impact)v31Sheet(k,l);}
// Deux canevas : arrière (sous gardiens et démons) et avant (au-dessus). Ils couvrent TOUTE la zone de combat, pas
// seulement le terrain : un effet près d'un bord (portail, bas de carte, carte dézoomée) n'est plus coupé.
const v31Back=document.createElement('canvas'),v31Front=document.createElement('canvas');v31Back.className='vfx31 vfx31-back';v31Front.className='vfx31 vfx31-front';
const V31_VIEW={k:1,ox:0,oy:0};
function v31Resize(){const st=$('stage'),z=$('battleZone');if(!st||!z)return;const s=st.getBoundingClientRect(),zr=z.getBoundingClientRect();if(!s.width)return;const dpr=Math.min(1.5,window.devicePixelRatio||1);
 for(const c of [v31Back,v31Front]){Object.assign(c.style,{inset:'auto',left:(zr.left-s.left)+'px',top:(zr.top-s.top)+'px',width:zr.width+'px',height:zr.height+'px'});c.width=Math.max(1,Math.round(zr.width*dpr));c.height=Math.max(1,Math.round(zr.height*dpr));}
 V31_VIEW.k=s.width/W*dpr;V31_VIEW.ox=(s.left-zr.left)*dpr;V31_VIEW.oy=(s.top-zr.top)*dpr;}
{const st=$('stage'),z=$('battleZone');if(st){st.insertBefore(v31Back,$('board'));st.appendChild(v31Front);const ro=new ResizeObserver(()=>v31Resize());ro.observe(st);if(z)ro.observe(z);}}
{const old=layoutStage;layoutStage=function(...a){const r=old(...a);v31Resize();return r;};}
function v31Allowed(){return VFX31.mode!=='ancien'&&f30FxLevel!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
/** Corps d'un gardien posé sur l'emplacement (le socle est au point de l'emplacement, le gardien au-dessus). */
function v31Body(slot){return {x:slot.x,y:slot.y-18};}
/** Suite des images à jouer : [{f, phase}] — charge, vol, impact. */
function v31Seq(s,{charge=true,travel=true}={}){const q=[];
 if(s.charge&&charge)for(let f=s.charge.from;f<=s.charge.to;f+=s.charge.step)q.push({f,phase:'charge'});
 if(s.travel&&travel)s.travel.track.forEach((_,i)=>q.push({f:s.travel.from+i,phase:'travel',i}));
 const a=s.hitAt??s.start??0;for(let f=a;f<=s.end;f++)q.push({f,phase:'impact'});return q;}
/**
 * Lance un sort peint. key : sort ; to : point visé (unités de terrain) ; from : corps du lanceur (null = sur place).
 * opts : delay (s), scale (taille), noCharge (la charge est déjà jouée par un autre effet), tint.
 */
function v31Play(key,to,from,opts={}){if(!v31Allowed()||!to)return false;if(VFX31.active.filter(a=>a.key).length>=VFX31.max){VFX31.stats.skipped++;return false;}const s=VFX31.spells[key];
 const mode=VFX31.mode==='impact'&&!s.impact?'complet':VFX31.mode,layers=mode==='impact'?['hit']:mode==='calques'?['back','front']:['full'];
 const far=!!from&&Math.hypot(to.x-from.x,to.y-from.y)>12,seq=mode==='impact'?null:v31Seq(s,{charge:!!from&&!opts.noCharge,travel:far});
 VFX31.active.push({key,to:{x:to.x,y:to.y},from:from?{x:from.x,y:from.y}:null,flip:!!from&&from.x>to.x+2,mode,layers,sh:layers.map(l=>v31Sheet(key,l)),seq,t0:VFX31.t+(opts.delay||0),wait:0,scale:opts.scale||1,tint:opts.tint??s.tint});VFX31.stats.played++;return true;}
/** Repère du lanceur : anneau au sol + halo, couleur du sort. Indique QUI lance, avant que l'effet ne parte. */
function v31Cue(at,color,opts={}){if(!v31Allowed()||!at)return;if(VFX31.active.length>=40)return;VFX31.active.push({cue:true,at:{x:at.x,y:at.y},color,t0:VFX31.t+(opts.delay||0),dur:opts.dur||.55,r:opts.r||22});VFX31.stats.cues++;}
/** Lien lumineux lanceur → allié (soins) : un fil courbe et une lueur qui le parcourt. */
function v31Link(from,to,color,opts={}){if(!v31Allowed())return;if(VFX31.active.length>=40)return;VFX31.active.push({link:true,from:{...from},to:{...to},color,t0:VFX31.t+(opts.delay||0),dur:opts.dur||.6});}
function v31Ctx(c){const ctx=c.getContext('2d');ctx.setTransform(V31_VIEW.k,0,0,V31_VIEW.k,V31_VIEW.ox,V31_VIEW.oy);return ctx;}
function v31DrawCue(a,now){const el=now-a.t0;if(el<0)return false;if(el>a.dur)return true;const p=el/a.dur,ctx=v31Ctx(v31Back);ctx.save();ctx.globalCompositeOperation='lighter';
 const r=a.r*(.45+.75*p),al=(1-p)*.9;ctx.globalAlpha=al;ctx.strokeStyle=a.color;ctx.lineWidth=2.2*(1-p)+.6;ctx.beginPath();ctx.ellipse(a.at.x,a.at.y,r,r*.42,0,0,Math.PI*2);ctx.stroke();
 const g=ctx.createRadialGradient(a.at.x,a.at.y-14,0,a.at.x,a.at.y-14,a.r*1.1);g.addColorStop(0,a.color);g.addColorStop(1,'transparent');ctx.globalAlpha=al*.55*(p<.25?p/.25:1);ctx.fillStyle=g;ctx.fillRect(a.at.x-a.r*1.2,a.at.y-14-a.r*1.2,a.r*2.4,a.r*2.4);ctx.restore();return false;}
function v31DrawLink(a,now){const el=now-a.t0;if(el<0)return false;if(el>a.dur)return true;const p=el/a.dur,ctx=v31Ctx(v31Front),mx=(a.from.x+a.to.x)/2,my=Math.min(a.from.y,a.to.y)-22;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=a.color;ctx.globalAlpha=.55*(1-p);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(a.from.x,a.from.y);ctx.quadraticCurveTo(mx,my,a.to.x,a.to.y);ctx.stroke();
 const q=Math.min(1,p*1.6),u=1-q,x=u*u*a.from.x+2*u*q*mx+q*q*a.to.x,y=u*u*a.from.y+2*u*q*my+q*q*a.to.y,g=ctx.createRadialGradient(x,y,0,x,y,7);g.addColorStop(0,'#fff');g.addColorStop(.35,a.color);g.addColorStop(1,'transparent');ctx.globalAlpha=1-p*.6;ctx.fillStyle=g;ctx.fillRect(x-7,y-7,14,14);ctx.restore();return false;}
function v31DrawOne(a,now){if(a.cue)return v31DrawCue(a,now);if(a.link)return v31DrawLink(a,now);const s=VFX31.spells[a.key];let el=now-a.t0;if(el<0)return false;
 // Planche pas encore prête : l'effet attend (il ne démarre jamais amputé de son début) ; abandon après 0,6 s.
 if(a.sh.some(o=>!o.failed&&!o.ready)){a.wait+=Math.max(0,el);a.t0=now;if(a.wait>.6){VFX31.stats.waitDropped++;return true;}return false;}
 const k=Math.floor(el*s.fps*(a.mode==='impact'?1:1));let done=true;
 a.sh.forEach((o,i)=>{if(o.failed)return;const layer=a.layers[i],ctx=v31Ctx(layer==='back'?v31Back:v31Front);
  if(layer==='hit'){const n=o.frames.length;if(k>=n)return;done=false;const fr=o.frames[k],w=s.impact*a.scale;ctx.drawImage(o.src,fr.x,fr.y,fr.w,fr.h,a.to.x-w/2,a.to.y-w*.62,w,w);return;}
  const st=a.seq[k];if(!st)return;done=false;const fr=o.frames[st.f];if(!fr)return;const sc=a.scale*(st.phase==='travel'?(s.travelScale||1):1),w=s.canvas[0]*s.scale*sc,h=s.canvas[1]*s.scale*sc;
  // Fin de planche Braise : fondu enchaîné entre l'original et la version recolorée (pas de filtre par image).
  let alt=null;if(o.tail&&st.f>=s.tail.from)alt=st.f>=s.tail.full?1:(st.f-s.tail.from+1)/(s.tail.full-s.tail.from+1);
  const draw=(src,f,al)=>{ctx.save();ctx.globalAlpha=al;
   if(st.phase==='travel'){const T=s.travel.track,p0=T[0],pt=T[st.i],span=(s.anchor[0]-p0[0])||1,p=Math.max(0,Math.min(1,(pt[0]-p0[0])/span)),dx=a.to.x-a.from.x,dy=a.to.y-a.from.y,
     x=a.from.x+dx*p,y=a.from.y+dy*p;ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));if(dx<0)ctx.scale(1,-1);ctx.drawImage(src,f.x,f.y,f.w,f.h,-pt[0]*w,-pt[1]*h,w,h);}
   else{const pin=st.phase==='charge'?s.charge.at:s.anchor,at=st.phase==='charge'?a.from:a.to;ctx.translate(at.x,at.y);if(a.flip)ctx.scale(-1,1);ctx.drawImage(src,f.x,f.y,f.w,f.h,-pin[0]*w,-pin[1]*h,w,h);}
   ctx.restore();};
  if(alt===null)draw(o.src,fr,1);else{const tf=o.tail[st.f-s.tail.from];if(alt<1)draw(o.src,fr,1-alt);if(tf)draw(o.tailSrc,tf,alt);}});
 return done;}
{let last=null,lastWall=0,dirty=false;function tick(now){requestAnimationFrame(tick);if(!game)return;const clk=game.clock;if(typeof clk==='number'){if(last!==null){const dt=clk-last;if(dt>0&&dt<.5)VFX31.t+=dt*VFX31.speed;}last=clk;}
  if(!VFX31.active.length){if(dirty){for(const c of [v31Back,v31Front]){const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);}dirty=false;}return;}
  if(now-lastWall<1000/30-2)return;lastWall=now;const t0=performance.now();for(const c of [v31Back,v31Front]){const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);}
  VFX31.active=VFX31.active.filter(a=>!v31DrawOne(a,VFX31.t));dirty=true;VFX31.stats.frames++;VFX31.stats.drawMs+=performance.now()-t0;}requestAnimationFrame(tick);}
// Déclencheurs : événements réels du moteur, dans TOUS les modes de jeu (histoire, bac à sable, infini/Chaos).
const V31_COLORS={frost:'#9fdcff',ember:'#ff9a4a',mend:'#8dff9e',gilded:'#6fd0ff'};
function v31Allies(index,max){const src=SLOTS[index];return (DEFENSE.supportTargets?DEFENSE.supportTargets(game.board,SLOTS,index):game.board.map((u,i)=>u&&i)).filter(i=>i!=null&&i!==false&&i!==index&&game.board[i]).sort((a,b)=>{const ua=game.board[a],ub=game.board[b],ra=ua.hp/Math.max(1,DEFENSE.maxHp(ua,0)),rb=ub.hp/Math.max(1,DEFENSE.maxHp(ub,0));return ra-rb||Math.hypot(SLOTS[a].x-src.x,SLOTS[a].y-src.y)-Math.hypot(SLOTS[b].x-src.x,SLOTS[b].y-src.y);}).slice(0,max);}
/** Soin Sylve : grand Verdant Mend sur le soigneur, fils verts vers les alliés soignés, petit soin sur les plus blessés. */
function v31Heal(index){const slot=SLOTS[index],me=v31Body(slot);v31Cue(slot,V31_COLORS.mend,{r:24});v31Play('mend',{x:slot.x,y:slot.y+4},null);
 const allies=v31Allies(index,8);allies.forEach((i,n)=>{const b=v31Body(SLOTS[i]);v31Link(me,b,V31_COLORS.mend,{delay:.12+n*.04});if(n<3)v31Play('mend',{x:SLOTS[i].x,y:SLOTS[i].y+4},null,{delay:.35+n*.05,scale:.7,noCharge:true});else v31Cue(SLOTS[i],V31_COLORS.mend,{delay:.45,r:16,dur:.45});});}
/** Bouclier Marée : l'orbe se forme sur le lanceur, puis vole vers chaque allié protégé (4 au plus) et éclate sur lui. */
function v31Shield(index,targets){const slot=SLOTS[index],me=v31Body(slot),s=VFX31.spells.gilded,charge=s.charge?((s.charge.to-s.charge.from)/s.charge.step+1)/s.fps:0;v31Cue(slot,V31_COLORS.gilded,{r:24});
 const list=(targets||v31Allies(index,4)).filter(i=>i!==index).slice(0,4);v31Play('gilded',me,me);
 list.forEach((i,n)=>v31Play('gilded',v31Body(SLOTS[i]),me,{delay:charge+n*.06,noCharge:true}));}
{const old=castSkill;castSkill=function(u,slot){let target=null;try{const sk=CATALOG.skill[UNITS[u.type].skill_id];target=R.selectSkillTargets(sk,slot,game.enemies,{pathFraction})[0];target=target&&{x:target.x,y:target.y};}catch{}
 const ok=old(u,slot);if(ok&&game&&VFX31.mode!=='ancien'){try{const fam=UNITS[u.type].family_ids,sup=DEFENSE.SUPPORT[u.type],index=Math.max(0,game.board.indexOf(u)),body=v31Body(slot);
  if(fam.includes('givre')&&target){v31Cue(slot,V31_COLORS.frost);v31Play('frost',target,body);}else if(fam.includes('braise')&&target){v31Cue(slot,V31_COLORS.ember);v31Play('ember',target,body);}
  if(fam.includes('sylve')&&sup?.heal)v31Heal(index);if(fam.includes('maree')&&sup?.shield)v31Shield(index);}catch(e){console.warn(e);}}
 return ok;};}
// Boucliers Marée de début de vague (bonus de famille) : l'orbe part du gardien Marée le plus proche de chaque protégé.
{const old=f30MareeShields;f30MareeShields=function(fraction,targets){const r=old(fraction,targets);if(VFX31.mode!=='ancien'&&game){const casters=game.board.map((u,i)=>u&&UNITS[u.type].family_ids.includes('maree')?i:-1).filter(i=>i>=0);
  (targets||[]).slice(0,4).forEach(({i},n)=>{const c=casters.slice().sort((a,b)=>Math.hypot(SLOTS[a].x-SLOTS[i].x,SLOTS[a].y-SLOTS[i].y)-Math.hypot(SLOTS[b].x-SLOTS[i].x,SLOTS[b].y-SLOTS[i].y))[0],to=v31Body(SLOTS[i]);v31Play('gilded',to,c==null?null:v31Body(SLOTS[c]),{delay:n*.08,noCharge:c!==i});});}return r;};}
{const old=newGame;newGame=function(...a){VFX31.active=[];const r=old(...a);v31Preload();return r;};}
// Préchargement entre les vagues, selon la composition déployée (jamais pendant le combat).
{const old=startWave;startWave=function(...a){v31Preload();return old(...a);};}
// Laboratoire : ?vfx31lab=1 — gardiens réels (Givre, Braise, soin Sylve, bouclier Marée), démons immobiles sur le chemin ;
// les boutons lancent la vraie compétence (castSkill) : l'ancien rendu reste celui du moteur, le nouveau s'y ajoute.
const V31_LAB={frost:{id:'noctis',slot:2,name:'Givre · Frost Burst'},ember:{id:'cendre',slot:3,name:'Braise · Ember Crescent'},mend:{id:'mousse',slot:6,name:'Soin Sylve · Verdant Mend'},gilded:{id:'corail',slot:7,name:'Bouclier Marée · Gilded Deflection'}};
function v31Lab(){newGame('endless',{seed:31,sessionId:'vfx31-lab'});if(game.augmentPending)chooseAugment(game.augmentPending.ids[0]);Object.assign(game,{wave:5,completedWaves:5,prep:0,life:100,gold:0});
 game.board=Array(SLOTS.length).fill(null);for(const k in V31_LAB){const L=V31_LAB[k];game.board[L.slot]=newUnit(L.id,3);}game.board[4]=newUnit('volt',2);game.board[5]=newUnit('luma',2);for(const u of game.board)if(u){u.hp=DEFENSE.maxHp(u,0)*.55;}
 game.bench.fill(null);redraw();startWave();game.spawn=[];game.enemies=[];const pts=[.18,.34,.5,.66,.8];for(const f of pts){spawnEnemy(f>.6?'tank':'normal');const e=game.enemies.at(-1),total=PATH_CUM[PATH_CUM.length-1];const p=F30.pointAt(PATH,PATH_CUM,total*f);Object.assign(e,{x:p.x,y:p.y,segment:p.segment,progress:0,speed:0,hp:1e12,maxHp:1e12});}
 game.spawn=[{at:1e9,kind:'normal'}];game.lab31=true;redraw();
 const panel=document.createElement('div');panel.id='vfx31-lab';panel.innerHTML='<b>Laboratoire VFX</b><div class="row" data-k="spell">'+Object.entries(V31_LAB).map(([k,L])=>'<button data-spell="'+k+'">'+L.name+'</button>').join('')+'</div><div class="row">'+['ancien','impact','complet','calques'].map(m=>'<button data-mode="'+m+'">'+m+'</button>').join('')+'</div><div class="row">'+[1,.5,.25].map(v=>'<button data-speed="'+v+'">×'+v+'</button>').join('')+'<button data-all>Tout lancer</button></div>';document.body.appendChild(panel);
 const paint=()=>{panel.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===VFX31.mode));panel.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===(game.labSpeed||1)));};
 const cast=v31LabCast;
 panel.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.spell)cast(b.dataset.spell);if(b.dataset.mode){window.ElementalVfx31Debug.mode=b.dataset.mode;}if(b.dataset.speed){game.labSpeed=+b.dataset.speed;}if(b.dataset.all)Object.keys(V31_LAB).forEach(cast);paint();};paint();}
{const old=updateBattle;updateBattle=function(dt){if(game?.labSpeed&&game.labSpeed!==1)dt*=game.labSpeed;if(game?.lab31)for(const u of game.board)if(u){u.cd=99;if(!u.lab31Cast)u.mana=0;}return old(dt);};}
try{if(new URLSearchParams(location.search).get('vfx31lab')==='1')setTimeout(()=>{try{v31Lab();}catch(e){console.warn(e);}},60);}catch{}
function v31LabCast(k){const L=V31_LAB[k],u=game?.board[L.slot];if(!u)return false;u.mana=100;u.lab31Cast=true;setTimeout(()=>{u.lab31Cast=false;},0);if(k==='mend')game.board.forEach(x=>{if(x)x.hp=DEFENSE.maxHp(x,0)*.5;});return castSkill(u,SLOTS[L.slot]);}
window.ElementalVfx31Debug={lab:v31Lab,cast:v31LabCast,set labSpeed(v){if(game)game.labSpeed=+v||1;},LAB:V31_LAB,get mode(){return VFX31.mode},set mode(m){if(['ancien','impact','complet','calques'].includes(m)){VFX31.mode=m;VFX31.active=[];document.documentElement.dataset.vfx31=m;v31Preload();}},set speed(v){VFX31.speed=+v||1;},play:v31Play,clear(){VFX31.active=[];},target(u,slot){const sk=CATALOG.skill[UNITS[u.type].skill_id],t=R.selectSkillTargets(sk,slot,game.enemies,{pathFraction})[0];return t&&{x:t.x,y:t.y};},get stats(){return {...VFX31.stats,active:VFX31.active.length}},get active(){return VFX31.active.map(a=>({key:a.key,cue:!!a.cue,link:!!a.link,from:a.from,to:a.to||a.at,t0:a.t0}))},view:V31_VIEW,get time(){return VFX31.t},spells:VFX31.spells};
// VFX31_RUNTIME_END
