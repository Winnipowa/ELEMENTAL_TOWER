import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url),runtime=await readFile(new URL('./fantasy-runtime.inc.js',import.meta.url),'utf8');let html=await readFile(file,'utf8');
const begin=html.indexOf('// FANTASY_VISUALS_BEGIN'),end=html.indexOf('// FANTASY_VISUALS_END');
if(begin>=0&&end>=begin)html=html.slice(0,begin)+runtime.trimEnd()+html.slice(end+'// FANTASY_VISUALS_END'.length);
else html=html.replace('// ---- GameBridge (côté moteur)',runtime+'\n// ---- GameBridge (côté moteur)');
if(!html.includes('href="./fantasy-combat.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./fantasy-combat.css"></head>');await writeFile(file,html);
