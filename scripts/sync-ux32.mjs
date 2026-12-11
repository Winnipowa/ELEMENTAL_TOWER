// V0.32 : injecte la couche UX32 (après VFX31) et sa feuille de style (idempotent).
import{readFile,writeFile}from'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url);let html=await readFile(file,'utf8');
const source=(await readFile(new URL('./ux32-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),begin='// UX32_RUNTIME_BEGIN',end='// UX32_RUNTIME_END',a=html.indexOf(begin),b=html.indexOf(end);
if(a>=0&&b>=a)html=html.slice(0,a)+source+html.slice(b+end.length);
else{const anchor='// VFX31_RUNTIME_END',i=html.indexOf(anchor);if(i<0)throw Error('Couche VFX31 introuvable');html=html.slice(0,i+anchor.length)+'\n'+source+html.slice(i+anchor.length);}
const diag=(await readFile(new URL('./diag33-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),db='// DIAG33_RUNTIME_BEGIN',de='// DIAG33_RUNTIME_END',da=html.indexOf(db),dz=html.indexOf(de);
if(da>=0&&dz>=da)html=html.slice(0,da)+diag+html.slice(dz+de.length);else{const i=html.indexOf('// UX32_RUNTIME_END');html=html.slice(0,i+'// UX32_RUNTIME_END'.length)+'\n'+diag+html.slice(i+'// UX32_RUNTIME_END'.length);}
if(!html.includes('href="./ux32.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./ux32.css"></head>');
await writeFile(file,html);
