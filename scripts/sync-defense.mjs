import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url),sprites={};for(const id of ['volt','orage'])sprites[id]=await readFile(new URL('../meta/art/fantasy/'+id+'.svg',import.meta.url),'utf8');const runtime=(await readFile(new URL('./defense-runtime.inc.js',import.meta.url),'utf8')).replace('__DEFENSE_SPRITES__',JSON.stringify(sprites));let html=await readFile(file,'utf8');
const begin=html.indexOf('// DEFENSE_RUNTIME_BEGIN'),end=html.indexOf('// DEFENSE_RUNTIME_END');
if(begin>=0&&end>=begin)html=html.slice(0,begin)+runtime.trimEnd()+html.slice(end+'// DEFENSE_RUNTIME_END'.length);
else html=html.replace('// ---- GameBridge (côté moteur)',runtime+'\n// ---- GameBridge (côté moteur)');
if(!html.includes('src="./defense-rules.js"'))html=html.replace('</head>','<script src="./defense-rules.js"></script><link rel="stylesheet" href="./defense-combat.css"></head>');
html=html.replace('ENGINE_RULESET,CHAOS,onFusion','ENGINE_RULESET,DEFENSE,defenseTick,defensePaint,CHAOS,onFusion');
await writeFile(file,html);
