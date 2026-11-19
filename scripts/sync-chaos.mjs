import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../meta/engine/elemental-tower.html',import.meta.url),runtime=await readFile(new URL('./chaos-runtime.inc.js',import.meta.url),'utf8');
let html=await readFile(file,'utf8');const start=html.indexOf('// CHAOS_RUNTIME_BEGIN'),end=html.indexOf('// CHAOS_RUNTIME_END');
if(start<0||end<start)throw Error('Marqueurs du runtime Chaos absents');
html=html.slice(0,start)+runtime.trimEnd()+html.slice(end+'// CHAOS_RUNTIME_END'.length);await writeFile(file,html);
