import{readFile,writeFile}from'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url);let html=await readFile(file,'utf8');
const source=(await readFile(new URL('./journey-runtime.inc.js',import.meta.url),'utf8')).trimEnd(),a=html.indexOf('// JOURNEY_RUNTIME_BEGIN'),b=html.indexOf('// JOURNEY_RUNTIME_END');
html=a>=0&&b>=a?html.slice(0,a)+source+html.slice(b+'// JOURNEY_RUNTIME_END'.length):html.replace('// ---- GameBridge (côté moteur)',source+'\n// ---- GameBridge (côté moteur)');
const old='AB.base_mana_gain_per_completed_basic_attack_cycle*manaHits+manaBonus+(chaosActive()?chaosMods().mana:0)';
html=html.replace(old,'Math.min(18,Math.min(12,6*manaHits)+Math.min(3,manaBonus)+(chaosActive()?chaosMods().mana:0))');
html=html.replace('${AB.base_mana_gain_per_completed_basic_attack_cycle} / impact · bonus de cycle','6 / impact · maximum 12 des tirs, 18 au total / cycle · bonus de cycle');
if(!html.includes('href="./journey-combat.css"'))html=html.replace('</head>','<link rel="stylesheet" href="./journey-combat.css"></head>');
await writeFile(file,html);
