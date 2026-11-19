import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url);let html=await readFile(file,'utf8');
for(const [fileName,marker] of [['galaxy-runtime.inc.js','GALAXY_RUNTIME'],['clean-fx.inc.js','CLEAN_FX']]){const source=(await readFile(new URL('./'+fileName,import.meta.url),'utf8')).trimEnd(),start='// '+marker+'_BEGIN',end='// '+marker+'_END',a=html.indexOf(start),b=html.indexOf(end);html=a>=0&&b>=a?html.slice(0,a)+source+html.slice(b+end.length):html.replace('// ---- GameBridge (côté moteur)',source+'\n// ---- GameBridge (côté moteur)');}
if(!html.includes('src="./galaxy-rules.js"'))html=html.replace('</head>','<script src="./galaxy-rules.js"></script><link rel="stylesheet" href="./galaxy-combat.css"></head>');
html=html.replace('ENGINE_RULESET,ECONOMY,','ENGINE_RULESET,GALAXY,upgradeShop,galaxyPaint,FX_LIMIT,ECONOMY,');
await writeFile(file,html);
