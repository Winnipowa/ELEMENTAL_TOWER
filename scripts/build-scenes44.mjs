// V44 — décors de l'accueil en WebP (deux à quatre fois plus légers que les PNG d'origine). Usage : node scripts/build-scenes44.mjs
import {readFile,writeFile} from 'node:fs/promises';import {launch} from '../tests/v42-harness.mjs';
const art=new URL('../meta/art/',import.meta.url),b=await launch(),p=await b.newPage();
for(const [id,src] of [['night','galaxy/sanctuary-night.png'],['jade','galaxy/sanctuary-jade.png'],['dawn','galaxy/sanctuary-dawn.png'],['dusk','fantasy/sanctuary-background.png']]){
 const data=(await readFile(new URL(src,art))).toString('base64');
 const out=await p.evaluate(async d=>{const i=new Image();i.src='data:image/png;base64,'+d;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',.9).split(',')[1];},data);
 const buf=Buffer.from(out,'base64');await writeFile(new URL('galaxy/scene44-'+id+'.webp',art),buf);console.log(id,buf.length);}
await b.close();
