// V42 — prolonge les cartes à gauche et à droite pour les écrans larges ou courts, à partir de leur propre décor.
// Raccord de morceaux (image quilting) : on recopie des morceaux de forêt ou de roche pris à la même hauteur, loin du chemin et
// des socles, et on cherche la coupe la moins visible. Sortie : arena-*-left.webp / -right.webp (bandes de E pixels, plus O pixels de raccord posés sur le bord de la carte).
// Usage : node scripts/extend-maps42.mjs
import {readFile,writeFile} from 'node:fs/promises';import {launch} from '../tests/v42-harness.mjs';
const E=440,O=52,dir=new URL('../meta/art/engine/',import.meta.url);await import('../meta/engine/board-registry.js');const boards=globalThis.ElementalBoards.list(),b=await launch();
try{await Promise.all(boards.map(async B=>{const file=B.image.split('/').pop(),src='data:image/webp;base64,'+(await readFile(new URL(file,dir))).toString('base64'),p=await b.newPage();
 const top=typeof B.imageTop==='number'?B.imageTop:-.09181;
 const out=await p.evaluate(async({src,E,O,path,slots,nexus,top,seed})=>{
  const im=new Image();im.src=src;await im.decode();const w=im.naturalWidth,h=im.naturalHeight,W=w+2*E,c=Object.assign(document.createElement('canvas'),{width:W,height:h}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,E,0);
  const S=x.getImageData(E,0,w,h).data,D=x.getImageData(0,0,W,h),d=D.data;let sd=seed;const rnd=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
  // Zones interdites comme source : chemin, socles, portail, Nexus.
  const Y=v=>(v/500-top)/1.2793*h,X=v=>v/360*w,G=16,gw=Math.ceil(w/G),gh=Math.ceil(h/G),bad=new Uint8Array(gw*gh),pts=[...path.map(q=>[X(q.x),Y(q.y),66]),...slots.map(q=>[X(q.x),Y(q.y)-8,82]),[X(path[0].x),Y(path[0].y)-60,150],[X(nexus.x),Y(nexus.y),190]];
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if(pts.some(([a,b,r])=>Math.hypot(i*G+8-a,j*G+8-b)<r))bad[j*gw+i]=1;
  const free=(sx,sy,s)=>{for(let j=sy/G|0;j<=(sy+s-1)/G;j++)for(let i=sx/G|0;i<=(sx+s-1)/G;i++)if(j>=gh||i>=gw||bad[j*gw+i])return false;return true;};
  const P=112,V=40,step=P-V;
  for(const side of [-1,1]){const cols=Math.ceil(E/step);
   for(let k=0;k<cols;k++){const x0=side<0?E-(k+1)*step:E+w+k*step-V; // le bloc recouvre V px de ce qui existe déjà vers la carte
    for(let y0=0;y0<h;y0+=step){const ph=Math.min(P,h-y0);let best=null,bc=Infinity;
     for(let t=0;t<900;t++){const s=P,edge=rnd()<.6,flip=rnd()<.5;let sx=edge?(rnd()<.5?rnd()*90:w-P-rnd()*90):rnd()*(w-P),sy=y0+(rnd()-.5)*260;sx|=0;sy=Math.max(0,Math.min(h-P,sy|0));if(!free(sx,sy,s))continue;let cost=0,n=0;
      for(let j=0;j<ph;j+=5)for(let i=0;i<P;i+=5){const inX=side<0?i>=P-V:i<V,inY=y0>0&&j<V;if(!inX&&!inY)continue;const X1=x0+i;if(X1<0||X1>=W)continue;const q=((y0+j)*W+X1)*4,r=((sy+j)*w+sx+(flip?P-1-i:i))*4;cost+=Math.abs(d[q]-S[r])+Math.abs(d[q+1]-S[r+1])+Math.abs(d[q+2]-S[r+2]);n++;}
      cost/=n||1;if(cost<bc){bc=cost;best={sx,sy,flip};}}
     if(!best)continue;const at=(i,j)=>((best.sy+j)*w+best.sx+(best.flip?P-1-i:i))*4,err=(i,j)=>{const X1=x0+i;if(X1<0||X1>=W)return 0;const q=((y0+j)*W+X1)*4,r=at(i,j);return (d[q]-S[r])**2+(d[q+1]-S[r+1])**2+(d[q+2]-S[r+2])**2;};
     // Coupes minimales verticale (côté carte) puis horizontale (bloc du dessus).
     const seam=(len,cost)=>{const M=[];for(let a=0;a<len;a++){M[a]=new Float64Array(V);for(let q=0;q<V;q++)M[a][q]=cost(a,q)+(a?Math.min(M[a-1][q],q?M[a-1][q-1]:Infinity,q<V-1?M[a-1][q+1]:Infinity):0);}const cut=new Int16Array(len);let q=M[len-1].indexOf(Math.min(...M[len-1]));for(let a=len-1;a>=0;a--){cut[a]=q;if(a){let bq=q;for(const z of [q-1,q+1])if(z>=0&&z<V&&M[a-1][z]<M[a-1][bq])bq=z;q=bq;}}return cut;};
     const cv=seam(ph,(a,q)=>err(side<0?P-1-q:q,a)),ch=y0>0?seam(P,(a,q)=>err(a,q)):null,F=7;
     for(let j=0;j<ph;j++)for(let i=0;i<P;i++){const X1=x0+i;if(X1<0||X1>=W)continue;const dx=(side<0?P-1-i:i)-cv[j],dy=ch?j-ch[i]:99,m=Math.max(0,Math.min(1,(Math.min(dx,dy)+F/2)/F));if(!m)continue;const q=((y0+j)*W+X1)*4,r=at(i,j);for(let z=0;z<3;z++)d[q+z]=d[q+z]*(1-m)+S[r+z]*m;d[q+3]=255;}
    }}}
  // Ombre progressive vers l'extérieur : le regard reste sur la zone jouable.
  for(let j=0;j<h;j++)for(let i=0;i<W;i++){const o=i<E?E-i:i>=E+w?i-E-w+1:0;if(!o)continue;const v=1-.62*Math.min(1,Math.max(0,o-40)/(E-60))**.8,q=(j*W+i)*4;d[q]*=v;d[q+1]*=v;d[q+2]*=v;}
  x.putImageData(D,0,0);const cut=(sx,sw)=>{const k=Object.assign(document.createElement('canvas'),{width:sw,height:h});k.getContext('2d').drawImage(c,-sx,0);return k.toDataURL('image/webp',.82);};
  return {left:cut(0,E+O),right:cut(E+w-O,E+O),full:c.toDataURL('image/webp',.8),w,h};
 },{src,E,O,path:B.path,slots:[...B.slots,...(B.soul?[B.soul]:[])],nexus:B.nexus,top,seed:[...B.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)});
 for(const side of ['left','right'])await writeFile(new URL(file.replace('.webp','-'+side+'.webp'),dir),Buffer.from(out[side].split(',')[1],'base64'));
 if(process.env.PREVIEW)await writeFile(process.env.PREVIEW+'-'+B.id+'.webp',Buffer.from(out.full.split(',')[1],'base64'));console.log(B.id,out.w,out.h);await p.close();}));}finally{await b.close();}
