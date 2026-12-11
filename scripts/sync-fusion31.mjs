// V0.31 : injecte la couche FUSION31 (après FAMILY30) et charge le registre des fusions avant les règles du Chaos (idempotent).
import{readFile,writeFile}from'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url);let html=await readFile(file,'utf8');
const source=(await readFile(new URL('./fusion31-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),begin='// FUSION31_RUNTIME_BEGIN',end='// FUSION31_RUNTIME_END',a=html.indexOf(begin),b=html.indexOf(end);
if(a>=0&&b>=a)html=html.slice(0,a)+source+html.slice(b+end.length);
else{const anchor='// FAMILY30_RUNTIME_END',i=html.indexOf(anchor);if(i<0)throw Error('Couche FAMILY30 introuvable');html=html.slice(0,i+anchor.length)+'\n'+source+html.slice(i+anchor.length);}
const vfx=(await readFile(new URL('./vfx31-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),vb='// VFX31_RUNTIME_BEGIN',ve='// VFX31_RUNTIME_END',va=html.indexOf(vb),vz=html.indexOf(ve);
if(va>=0&&vz>=va)html=html.slice(0,va)+vfx+html.slice(vz+ve.length);else{const i=html.indexOf('// FUSION31_RUNTIME_END');html=html.slice(0,i+'// FUSION31_RUNTIME_END'.length)+'\n'+vfx+html.slice(i+'// FUSION31_RUNTIME_END'.length);}
if(!html.includes('src="./fusion-augments.js"'))html=html.replace('<script src="./chaos-rules.js">','<script src="./fusion-augments.js"></script><script src="./chaos-rules.js">');
if(!html.includes('href="./fusion31.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./fusion31.css"></head>');
await writeFile(file,html);
