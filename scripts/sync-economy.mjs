import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url),runtime=await readFile(new URL('./economy-runtime.inc.js',import.meta.url),'utf8');let html=await readFile(file,'utf8');
const begin=html.indexOf('// ECONOMY_RUNTIME_BEGIN'),end=html.indexOf('// ECONOMY_RUNTIME_END');
if(begin>=0&&end>=begin)html=html.slice(0,begin)+runtime.trimEnd()+html.slice(end+'// ECONOMY_RUNTIME_END'.length);
else html=html.replace('// ---- GameBridge (côté moteur)',runtime+'\n// ---- GameBridge (côté moteur)');
if(!html.includes('href="./economy-combat.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./economy-combat.css"></head>');
html=html.replace(/chaosStats:game\.chaosStats\|\|\{\},(?:runStats:[^,]+,metricsPartial:!!game\.metricsPartial,)*/,'chaosStats:game.chaosStats||{},runStats:chaosActive()?runMetricsResult():undefined,metricsPartial:!!game.metricsPartial,');
html=html.replace('ENGINE_RULESET,DEFENSE,defenseTick,','ENGINE_RULESET,ECONOMY,openForge,cancelForge,runMetricsResult,DEFENSE,defenseTick,');
await writeFile(file,html);
