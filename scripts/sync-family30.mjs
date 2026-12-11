// V0.30 : injecte la couche FAMILY30 dans le moteur intégré (idempotent), après toutes les autres couches.
import{readFile,writeFile}from'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url);let html=await readFile(file,'utf8');
const source=(await readFile(new URL('./family30-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),begin='// FAMILY30_RUNTIME_BEGIN',end='// FAMILY30_RUNTIME_END',a=html.indexOf(begin),b=html.indexOf(end);
html=a>=0&&b>=a?html.slice(0,a)+source+html.slice(b+end.length):html.replace('// ---- GameBridge (côté moteur)',source+'\n// ---- GameBridge (côté moteur)');
if(!html.includes('src="./family-mechanics.js"'))html=html.replace('</head>','<script src="./family-mechanics.js"></script><link rel="stylesheet" href="./family30-combat.css"></head>');
await writeFile(file,html);
