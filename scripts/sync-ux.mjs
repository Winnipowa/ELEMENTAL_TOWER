import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url),runtime=await readFile(new URL('./simple-runtime.inc.js',import.meta.url),'utf8');let html=await readFile(file,'utf8');
const begin=html.indexOf('// SIMPLE_UI_BEGIN'),end=html.indexOf('// SIMPLE_UI_END');
if(begin>=0&&end>=begin)html=html.slice(0,begin)+runtime.trimEnd()+html.slice(end+'// SIMPLE_UI_END'.length);
else html=html.replace('// ---- GameBridge (côté moteur)',runtime+'\n// ---- GameBridge (côté moteur)');
if(!html.includes('href="./simple-combat.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./simple-combat.css"></head>');
await writeFile(file,html);
