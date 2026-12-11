// V0.30 — valeur de chaque famille : gain de temps de vague par rapport à la même composition SANS aucun bonus de cette famille.
// Entrées : audit/family30-legacy-ref.csv (anciens bonus), audit/family30-isolated.csv (0.30), audit/family30-isolated-off.csv (sans bonus).
import {readFile,writeFile} from 'node:fs/promises';
const read=async name=>{const [head,...rows]=(await readFile(new URL('../audit/'+name,import.meta.url),'utf8')).trim().split('\n');const cols=head.split(';');return rows.map(r=>{const v=r.split(';'),o={};cols.forEach((c,i)=>{const x=v[i];o[c]=x!==''&&!isNaN(Number(x))?Number(x):x;});return o;});};
const [legacy,v030,off]=await Promise.all(['family30-legacy-ref.csv','family30-isolated.csv','family30-isolated-off.csv'].map(read));
const key=x=>x.comp+'|'+x.wave+'|'+x.seed,L=new Map(legacy.map(x=>[key(x),x])),V=new Map(v030.map(x=>[key(x),x]));
const mean=a=>a.reduce((n,x)=>n+x,0)/Math.max(1,a.length),r1=x=>Math.round(x*10)/10;const out={};
for(const comp of [...new Set(off.map(x=>x.comp))]){const rows=off.filter(x=>x.comp===comp).map(o=>[o,L.get(key(o)),V.get(key(o))]).filter(([,l,v])=>l&&v);
 const t=k=>mean(rows.map(r=>r[k].seconds)),tw=k=>mean(rows.map(r=>r[k].towerDamage)),tOff=t(0),tLeg=t(1),tV=t(2);
 out[comp]={pairs:rows.length,secondsWithout:r1(tOff),secondsLegacy:r1(tLeg),secondsV030:r1(tV),valueLegacy:r1((1-tLeg/tOff)*100),valueV030:r1((1-tV/tOff)*100),towerDamageWithout:Math.round(tw(0)),towerDamageLegacy:Math.round(tw(1)),towerDamageV030:Math.round(tw(2))};}
await writeFile(new URL('../audit/family30-value.json',import.meta.url),JSON.stringify({method:'Valeur = baisse du temps de vague moyen par rapport à la même partie sans aucun bonus de la famille (mécanique neutralisée). Mêmes compositions, vagues 12-20, 30 graines.',results:out},null,1)+'\n');
console.table(out);
