// V43 — textures des sorts, peintes par calcul puis livrées en WebP : lave et glace qui suivent le tracé de chaque carte,
// cadre de givre, médaillons des trois sorts. À relancer seulement si un tracé change : node scripts/build-vfx43.mjs [dossier]
import {readFile,writeFile,mkdir} from 'node:fs/promises';import {serve,launch} from '../tests/v42-harness.mjs';
const out=process.argv[2]||new URL('../meta/art/engine/spells/',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1');await mkdir(out,{recursive:true});
const boards=JSON.parse(await readFile(new URL('../meta/data/boards.json',import.meta.url))),only=process.argv[3];
const s=await serve(),b=await launch();
const lib=()=>{const h=(x,y,k)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k|0,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
 const sm=t=>t*t*(3-2*t),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>sm(clamp((x-a)/(b-a))),mix=(a,b,t)=>a+(b-a)*t;
 const noise=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return mix(mix(h(i,j,k),h(i+1,j,k),u),mix(h(i,j+1,k),h(i+1,j+1,k),u),v);};
 const fbm=(x,y,k,o=4)=>{let a=.5,t=0;for(let i=0;i<o;i++){t+=a*noise(x,y,k+i);x*=2.03;y*=2.03;a*=.5;}return t/(1-Math.pow(.5,o));};
 const worley=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const q=h(i+m,j+n,k),r=h(i+m,j+n,k+7),d=Math.hypot(i+m+q-x,j+n+r-y);if(d<a){b=a;a=d;id=h(i+m,j+n,k+3);}else if(d<b)b=d;}return [a,b,id];};
 const ramp=(stops,t)=>{t=clamp(t);for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){const p=stops[i-1],q=stops[i],u=(t-p[0])/(q[0]-p[0]);return [mix(p[1],q[1],u),mix(p[2],q[2],u),mix(p[3],q[3],u)];}return stops.at(-1).slice(1);};
 const dense=path=>{const o=[];let s=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.round(L/1.5));for(let k=0;k<n;k++){const t=k/n;o.push([mix(a.x,b.x,t),mix(a.y,b.y,t),s+L*t]);}s+=L;}o.push([path.at(-1).x,path.at(-1).y,s]);return o;};
 // Champ de distance au chemin (d signé par le côté, s abscisse) — demi-résolution, puis lissage par interpolation.
 const field=(path,R)=>{const P=dense(path),G=8,g=new Map();P.forEach((p,i)=>{const k=(p[0]/G|0)+','+(p[1]/G|0);(g.get(k)||g.set(k,[]).get(k)).push(i);});const M=Math.ceil(R/G);
  return (x,y)=>{let best=1e9,bi=-1;const ci=x/G|0,cj=y/G|0;for(let m=-M;m<=M;m++)for(let n=-M;n<=M;n++){const l=g.get((ci+m)+','+(cj+n));if(l)for(const i of l){const d=(P[i][0]-x)**2+(P[i][1]-y)**2;if(d<best){best=d;bi=i;}}}if(bi<0||best>R*R)return null;const p=P[bi],q=P[Math.min(P.length-1,bi+1)],r=P[Math.max(0,bi-1)],tx=q[0]-r[0],ty=q[1]-r[1],l=Math.hypot(tx,ty)||1,along=((x-p[0])*tx+(y-p[1])*ty)/l,cross=((x-p[0])*ty-(y-p[1])*tx)/l;return [Math.sqrt(best),p[2]+along,cross,P.at(-1)[2]];};};
 const enc=async(c,q)=>{const bl=await new Promise(r=>c.toBlob(r,'image/webp',q)),u=new Uint8Array(await bl.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
 const LAVA=[[0,20,7,10],[.22,58,14,12],[.42,150,30,10],[.6,232,78,14],[.78,255,152,38],[.92,255,218,110],[1,255,246,205]];
 window.V={h,noise,fbm,worley,ramp,field,enc,ss,clamp,mix,LAVA,
  lava(path,phase){const S=2,W=360*S,H=500*S,c=new OffscreenCanvas(1,1)&&document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data,f=field(path,40);
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i/S,Y=j/S,q=f(X,Y);if(!q)continue;const [d,s0,cr,L]=q,edge=(fbm(X/9,Y/9,11,3)-.5)*7,R=16.5+edge,o=(j*W+i)*4;
    // Halo chaud projeté sur le sol autour du chemin.
    const spill=Math.pow(clamp(1-(d-R)/19),2.2);let r=255,g=98,b=28,a=.42*spill;
    if(d<R+1.2){const s=s0-phase,wx=(fbm(X/13+3,Y/13,21,3)-.5)*10,wy=(fbm(X/13,Y/13+9,31,3)-.5)*10;
     // Plaques de basalte qui dérivent avec la coulée, fissures incandescentes, veine centrale plus chaude.
     const [a1,b1,id]=worley((s+wx)/11.5,(cr+wy)/9.5,5),crack=b1-a1,center=1-ss(2,R,d),n=fbm((s+wx)/7,(cr)/7,41,4);
     const plate=ss(.07,.34,crack);let heat=mix(1-.30*ss(0,.07,crack)*1,.20+.22*n+.10*id,plate);
     heat=mix(heat,.62+.36*n,center*(.55+.45*ss(.45,.62,fbm(s/16,cr/8,51,3))));const rim=ss(R-5.5,R,d);heat=mix(heat,.10+.14*n,rim);
     // Liseré incandescent juste avant la croûte : donne du volume à la berge.
     heat+=.30*Math.exp(-Math.pow((d-(R-5.8))/1.5,2));
     // Relief peint : lumière venue du haut-gauche sur chaque plaque.
     const [a2,b2]=worley((s+wx+.9)/11.5,(cr+wy+.9)/9.5,5),bev=clamp(((b2-a2)-crack)*2.2,-1,1)*plate*(1-center*.7);
     const k=ramp(LAVA,heat),lit=1+bev*.38;const inA=1-ss(R-.6,R+1.2,d);r=mix(r,k[0]*lit+bev*16,inA);g=mix(g,k[1]*lit+bev*7,inA);b=mix(b,k[2]*lit+bev*8,inA);a=mix(a,1,inA);}
    const end=1-ss(L-6,L+8,s0)*1;D[o]=clamp(r,0,255);D[o+1]=clamp(g,0,255);D[o+2]=clamp(b,0,255);D[o+3]=255*a*end;}
   x.putImageData(im,0,0);return c;},
  ice(path){const S=2,W=360*S,H=500*S,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data,f=field(path,40);
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i/S,Y=j/S,q=f(X,Y);if(!q)continue;const [d,s,cr,L]=q,o=(j*W+i)*4;
    // Bord en éclats : le rayon suit des facettes anguleuses.
    const [e1,e2,eid]=worley(X/6.5,Y/6.5,71),R=15.5+eid*8-e1*4.5,halo=Math.pow(clamp(1-(d-R)/14),2.4);let r=150,g=214,b=255,a=.34*halo;
    if(d<R+.8){const wx=(fbm(X/15,Y/15,81,3)-.5)*8,[a1,b1,id]=worley((X+wx)/15,(Y-wx)/12,137),[a3,b3]=worley((X-wx)/6,(Y+wx)/6,95),cr1=1-ss(.015,.07,b1-a1),cr2=(1-ss(.01,.09,b3-a3))*.35,n=fbm(X/24,Y/18,101,4);
     const deep=clamp(.30+.46*n+(id-.5)*.26),k=ramp([[0,34,86,150],[.35,72,150,214],[.65,142,212,246],[1,226,248,255]],deep);const gl=Math.pow(clamp(1-Math.abs(((X*.8+Y)/26+n*1.6)%1-.5)*5.5),2)*.32,w=clamp(cr1*.9+cr2+gl);const fr=ss(R-6,R,d);
     const inA=1-ss(R-.5,R+.8,d);r=mix(r,mix(mix(k[0],255,w),236,fr*.75),inA);g=mix(g,mix(mix(k[1],255,w),248,fr*.75),inA);b=mix(b,mix(mix(k[2],255,w),255,fr*.75),inA);a=mix(a,.80+.18*Math.max(w,fr),inA);}
    const end=1-ss(L-6,L+8,s);D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=255*a*end;}
   x.putImageData(im,0,0);
   // Cristaux dressés sur les berges, en deux tons, base ancrée au sol.
   const P=dense(path);let k=0;for(let i=14;i<P.length-16;i+=9+(h(i,1,3)*13|0)){const p=P[i],q=P[i+1],tx=q[0]-p[0],ty=q[1]-p[1],l=Math.hypot(tx,ty)||1,side=k++%2?1:-1,off=15+h(i,2,3)*5,cx=(p[0]+ty/l*side*off)*S,cy=(p[1]-tx/l*side*off)*S,n=2+(h(i,3,3)*3|0);
    for(let m=0;m<n;m++){const hh=(9+h(i,m,5)*13)*S*(m?0.62:1),ww=hh*.17,lean=(m-(n-1)/2)*.42+(h(i,m,6)-.5)*.25,bx=cx+(m-(n-1)/2)*5*S;x.save();x.translate(bx,cy);x.rotate(lean);
     const gr=x.createLinearGradient(0,0,0,-hh);gr.addColorStop(0,'#4f9fdc');gr.addColorStop(.55,'#a9e0fb');gr.addColorStop(1,'#ffffff');x.fillStyle=gr;x.beginPath();x.moveTo(-ww,0);x.lineTo(-ww*.9,-hh*.7);x.lineTo(0,-hh);x.lineTo(0,2);x.fill();
     const g2=x.createLinearGradient(0,0,0,-hh);g2.addColorStop(0,'#245f9e');g2.addColorStop(1,'#7cc6f0');x.fillStyle=g2;x.beginPath();x.moveTo(ww,0);x.lineTo(ww*.9,-hh*.7);x.lineTo(0,-hh);x.lineTo(0,2);x.fill();x.strokeStyle='#ffffffb0';x.lineWidth=1;x.beginPath();x.moveTo(0,-hh);x.lineTo(0,0);x.stroke();x.restore();}}
   return c;},
  // Cadre de givre : plumes de glace qui poussent depuis les bords vers l'intérieur, sans jamais couvrir le terrain.
  frame(){const W=540,H=760,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const e=Math.min(i,W-1-i,j,H-1-j),n=fbm(i/70,j/70,7,4),t=clamp(1-e/(34+74*n)),o=(j*W+i)*4;D[o]=mix(150,236,t);D[o+1]=mix(205,248,t);D[o+2]=255;D[o+3]=255*Math.pow(t,1.8)*(.5+.35*fbm(i/9,j/9,17,3));}x.putImageData(im,0,0);
   const branch=(X,Y,A,L,w,dep)=>{const X2=X+Math.cos(A)*L,Y2=Y+Math.sin(A)*L,g=x.createLinearGradient(X,Y,X2,Y2);g.addColorStop(0,'rgba(255,255,255,'+(.5-.12*dep)+')');g.addColorStop(1,'rgba(190,232,255,0)');x.strokeStyle=g;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();if(dep<2){const n=dep?4:8;for(let k=1;k<n;k++){const f=k/n,l=L*(1-f)*.46;for(const sg of [-1,1])branch(X+(X2-X)*f,Y+(Y2-Y)*f,A+sg*1.02,l,w*.62,dep+1);}}};
   x.lineCap='round';let k=0;const per=2*(W+H);for(let q=0;q<per;q+=30+h(k,1,2)*34,k++){let X,Y,A;if(q<W){X=q;Y=0;A=Math.PI/2;}else if(q<W+H){X=W;Y=q-W;A=Math.PI;}else if(q<2*W+H){X=q-W-H;Y=H;A=-Math.PI/2;}else{X=0;Y=q-2*W-H;A=0;}const corner=1+.8*Math.pow(Math.max(0,1-Math.min(Math.hypot(X,Y),Math.hypot(W-X,Y),Math.hypot(X,H-Y),Math.hypot(W-X,H-Y))/170),1);branch(X,Y,A+(h(k,4,2)-.5)*.9,(26+h(k,5,2)*44)*corner,1.7,0);}
   return c;},
  // Médaillon d'un sort : scène peinte dans un orbe, sertie d'or.
  async medal(kind,base){const Z=256,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d'),R=106,m=Z/2,load=async(dir,file)=>{const i=new Image();i.src=base+dir+'/'+file+'.webp';await i.decode();const j=await (await fetch(base+dir+'/'+file+'.json')).json(),n=j.animations?Object.values(j.animations)[0]:Object.keys(j.frames);return [i,n.map(k=>j.frames[k].frame)];};
   const draw=([i,f],k,cx,cy,w,al=1)=>{const r=f[k];x.globalAlpha=al;x.drawImage(i,r.x,r.y,r.w,r.h,cx-w/2,cy-w*r.h/r.w/2,w,w*r.h/r.w);x.globalAlpha=1;},rad=(a,b,cc,cy=m)=>{const g=x.createRadialGradient(m,cy,0,m,cy,R*1.1);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,cc);x.fillStyle=g;x.fillRect(0,0,Z,Z);};
   x.save();x.beginPath();x.arc(m,m,R,0,7);x.clip();
   if(kind==='lava'){rad('#7a1f0c','#3a0c12','#14060e',150);const L=V.lava([{x:-40,y:14},{x:40,y:14},{x:140,y:14}],0);x.save();x.translate(m,190);x.scale(1.7,1);x.drawImage(L,0,0,200,62,-100,-22,200,86);x.restore();const e=await load('02_EmberCrescent','hit');
     const flame=(cx,by,w,hh,cols)=>{const g=x.createLinearGradient(0,by,0,by-hh);cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));x.fillStyle=g;x.beginPath();x.moveTo(cx,by);x.bezierCurveTo(cx-w*1.15,by-hh*.05,cx-w*.95,by-hh*.45,cx-w*.38,by-hh*.62);x.bezierCurveTo(cx-w*.42,by-hh*.46,cx-w*.2,by-hh*.44,cx-w*.16,by-hh*.5);x.bezierCurveTo(cx-w*.3,by-hh*.78,cx+w*.05,by-hh*.86,cx+w*.08,by-hh);x.bezierCurveTo(cx+w*.5,by-hh*.76,cx+w*.42,by-hh*.6,cx+w*.5,by-hh*.5);x.bezierCurveTo(cx+w*.62,by-hh*.54,cx+w*.62,by-hh*.62,cx+w*.6,by-hh*.68);x.bezierCurveTo(cx+w*1.15,by-hh*.4,cx+w*1.05,by-hh*.03,cx,by);x.fill();};
     x.shadowColor='#ff7a1e';x.shadowBlur=26;flame(m,206,62,166,['#ffb347','#ff7a18','#e8400f','#b3220c']);x.shadowBlur=10;flame(m+1,204,42,118,['#ffe08a','#ffb52e','#ff8a1c']);x.shadowBlur=8;x.shadowColor='#fff';flame(m+2,202,23,72,['#fffbe6','#fff0b0','#ffd257']);x.shadowBlur=0;}
   if(kind==='frost'){rad('#1d5f9e','#103058','#081326');const e=await load('01_FrostBurst','hit');x.globalCompositeOperation='lighter';draw(e,9,m,m+6,330,.5);x.globalCompositeOperation='source-over';
     const shard=(cx,by,w,hh,a)=>{x.save();x.translate(cx,by);x.rotate(a);const A=x.createLinearGradient(0,0,0,-hh);A.addColorStop(0,'#5fb2ea');A.addColorStop(.6,'#c3ecff');A.addColorStop(1,'#ffffff');const B=x.createLinearGradient(0,0,0,-hh);B.addColorStop(0,'#1f5fa8');B.addColorStop(1,'#83ccf5');x.shadowColor='#7fd0ff';x.shadowBlur=12;x.fillStyle=A;x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-hh*.68);x.lineTo(-w*.1,-hh);x.lineTo(w*.12,-hh*.6);x.lineTo(w*.12,0);x.fill();x.shadowBlur=0;x.fillStyle=B;x.beginPath();x.moveTo(w*.12,0);x.lineTo(w*.12,-hh*.6);x.lineTo(-w*.1,-hh);x.lineTo(w,-hh*.7);x.lineTo(w,0);x.fill();x.strokeStyle='#ffffffc0';x.lineWidth=1.500;x.beginPath();x.moveTo(-w*.1,-hh);x.lineTo(w*.12,-hh*.6);x.lineTo(w*.12,0);x.stroke();x.restore();};
     shard(m-34,212,13,92,-.62);shard(m+36,212,13,88,.64);shard(m-20,214,16,128,-.26);shard(m+24,214,15,118,.3);shard(m,218,22,172,.01);const G=x.createLinearGradient(0,176,0,226);G.addColorStop(0,'#bfeaff00');G.addColorStop(1,'#e8f8ff');x.fillStyle=G;x.fillRect(0,176,Z,60);}
   if(kind==='aegis'){rad('#1c6e62','#0f3b46','#071a2a');const e=await load('03_VerdantMend','full');x.globalCompositeOperation='lighter';draw(e,38,m,m-6,330);x.globalCompositeOperation='source-over';
     const P=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](m+a,m+b));x.closePath();x.fill();};x.shadowColor='#aaffdf';x.shadowBlur=22;P([[0,-82],[40,-24],[40,22],[0,80],[-40,22],[-40,-24]],'#5fd9c2');x.shadowBlur=0;P([[0,-82],[-40,-24],[-14,-30]],'#d6fff0');P([[0,-82],[-14,-30],[16,-30]],'#9ff5dc');P([[0,-82],[16,-30],[40,-24]],'#4fc4b4');P([[-40,-24],[-14,-30],[-14,32],[-40,22]],'#8cebd3');P([[-14,-30],[16,-30],[16,32],[-14,32]],'#c4fbe9');P([[16,-30],[40,-24],[40,22],[16,32]],'#37a69f');P([[-40,22],[-14,32],[0,80]],'#54c7b6');P([[-14,32],[16,32],[0,80]],'#3aa79f');P([[16,32],[40,22],[0,80]],'#1f7883');}
   // Ombre intérieure et reflet de verre.
   let g=x.createRadialGradient(m,m,R*.62,m,m,R);g.addColorStop(0,'#0000');g.addColorStop(1,'#040818d0');x.fillStyle=g;x.fillRect(0,0,Z,Z);g=x.createLinearGradient(0,m-R,0,m-R*.2);g.addColorStop(0,'#ffffff52');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.ellipse(m,m-R*.58,R*.7,R*.32,0,0,7);x.fill();x.restore();
   // Sertissage : filet sombre, anneau d'or biseauté, filet clair, quatre griffes.
   const ring=(r,w,st)=>{x.strokeStyle=st;x.lineWidth=w;x.beginPath();x.arc(m,m,r,0,7);x.stroke();};g=x.createLinearGradient(40,20,216,236);['#fff3c9','#e9bd6b','#9b6524','#f2cf86','#8a571d','#ffe7ab'].forEach((q,i)=>g.addColorStop(i/5,q));ring(112,18,'#1c0f2c');ring(112,12.5,g);ring(105.500,1.6,'#5a3412');ring(118.500,1.4,'#fff4cf');
   for(let i=0;i<4;i++){x.save();x.translate(m,m);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(0,-127);x.lineTo(9,-112);x.lineTo(0,-98);x.lineTo(-9,-112);x.closePath();x.fillStyle=g;x.strokeStyle='#1c0f2c';x.lineWidth=2.500;x.fill();x.stroke();x.restore();}
   return c;}};};
try{const p=await b.newPage();await p.route('**/v43-atelier',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await p.goto(s.base+'/v43-atelier');await p.evaluate(lib);
 const mk=p=>async(name,js,arg,q)=>{const d=await p.evaluate(async([js,arg,q])=>{const c=await Function('arg','return '+js)(arg);return V.enc(c,q);},[js,arg,q]);const buf=Buffer.from(d,'base64');await writeFile(out+'/'+name+'.webp',buf);console.log(name,(buf.length/1024|0)+' Ko');},save=mk(p);
 await Promise.all(boards.map(async bd=>{const p=await b.newPage();await p.route('**/v43-atelier',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await p.goto(s.base+'/v43-atelier');await p.evaluate(lib);const save=mk(p);if(only&&bd.id!==only)return;for(let i=0;i<3;i++)await save('lave-'+bd.id+'-'+i,'V.lava(arg.p,arg.f)',{p:bd.path,f:i*4.2},.8);await save('glace-'+bd.id,'V.ice(arg.p)',{p:bd.path},.82);}));
 if(only!=='icones')await save('givre-cadre','V.frame()',0,.5);
 for(const k of ['lava','frost','aegis'])await save('sort-'+k,'V.medal(arg.k,arg.b)',{k,b:s.base+'/meta/art/vfx/painted-spells/'},.9);
}finally{await b.close();s.close();}
