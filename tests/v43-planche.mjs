// V43 — planche contact : node tests/v43-planche.mjs <dossier images> <dossier sortie> nom=hauteur:img1,img2 ...
import {readFileSync,existsSync,readdirSync} from 'node:fs';import {launch} from './v42-harness.mjs';
const [dir,out,...specs]=process.argv.slice(2),b=await launch();
try{await Promise.all(specs.map(async sp=>{const [name,rest]=sp.split('='),[h,l]=rest.split(':'),files=l.split(',').flatMap(f=>f.includes('*')?readdirSync(dir).filter(x=>new RegExp('^'+f.replaceAll('*','.*')+'\\.jpg$').test(x)):[f+'.jpg']).filter(f=>existsSync(dir+'/'+f)),p=await b.newPage({viewport:{width:900,height:+h+20}});
 await p.setContent('<body style="margin:0;background:#777;display:inline-flex;gap:8px;font:11px Arial">'+files.map(f=>`<div>${f.slice(0,-4)}<br><img style="height:${h}px;display:block" src="data:image/jpeg;base64,${readFileSync(dir+'/'+f).toString('base64')}"></div>`).join('')+'</body>',{waitUntil:'load'});
 await p.locator('body').screenshot({path:`${out}/${name}.png`});}));}finally{await b.close();}
