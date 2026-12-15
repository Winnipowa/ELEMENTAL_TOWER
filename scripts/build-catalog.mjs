import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const meta=new URL('../meta/',import.meta.url),engine=await readFile(new URL('engine/elemental-tower.html',meta),'utf8');
function jsonAfter(token){const start=engine.indexOf(token);if(start<0)throw Error('Marqueur moteur absent : '+token);const tail=engine.slice(start+token.length);let depth=0,string=false,escape=false;for(let i=0;i<tail.length;i++){const c=tail[i];if(string){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')string=false;}else if(c==='"')string=true;else if(c==='{'||c==='[')depth++;else if(c==='}'||c===']'){if(--depth===0)return JSON.parse(tail.slice(0,i+1));}}throw Error('JSON moteur incomplet');}
const raw=jsonAfter('CATALOG=R.buildCatalog('),art=jsonAfter('const ART17='),map=jsonAfter('const MAP15=');
const fallbackStart=engine.indexOf('const FALLBACK_TOP='),fallbackEnd=engine.indexOf('// ---- v0.15 : ÉVOLUTIONS',fallbackStart);
if(fallbackStart<0||fallbackEnd<0)throw Error('Export SVG procédural incompatible avec ce moteur');
const procedural=runInNewContext('let artSeq=0;'+engine.slice(fallbackStart,fallbackEnd)+';fallbackArt',{UNITS:Object.fromEntries(raw.guardians.map(g=>[g.id,g]))},{timeout:1000});
await mkdir(new URL('art/engine/',meta),{recursive:true});
const mapMime=map.assets.map.match(/^data:image\/(webp|png);base64,/);if(!mapMime)throw Error('Carte embarquée absente');
const mapPreview='./art/engine/arena-map.'+mapMime[1];await writeFile(new URL(mapPreview.slice(2),meta),Buffer.from(map.assets.map.split(',')[1],'base64'));
const exported=new Map();
async function asset(key){if(!key)return null;if(exported.has(key))return exported.get(key);const data=art.img[key];if(!data?.startsWith('data:image/webp;base64,'))throw Error('Asset moteur absent : '+key);const filename=key.replaceAll('/','_');await writeFile(new URL('art/engine/'+filename,meta),Buffer.from(data.split(',')[1],'base64'));const path='./art/engine/'+filename;exported.set(key,path);return path;}
const pct=x=>Math.round(x*100)+' %';
function effect(e){switch(e.type){case 'attack_speed_multiplier':return `Cadence ×${e.multiplier}`;case 'range_multiplier':return `Portée ×${e.multiplier}`;case 'on_hit_status':return `Ralentissement ${pct(e.magnitude)} pendant ${e.duration_seconds} s`;case 'attack_chain':return `Rebonds : ${e.max_targets} cibles maximum, dégâts ×${e.bounce_damage_multiplier}`;case 'attack_projectiles':return `${e.count} projectiles par attaque`;case 'damage_vs_enemy_multiplier':return `Dégâts contre ${e.enemy_kind==='boss'?'les boss':'les rapides'} ×${e.multiplier}`;default:return e.type;}}
const families=raw.families.map(f=>({...f,description:f.short_description+' · '+f.tiers.map(t=>`${t.required_distinct} gardiens distincts : ${t.effects.map(effect).join(' ; ')}`).join(' / ')}));
const classes=raw.classes.map(c=>({...c,description:c.role+' · '+c.tiers.map(t=>`${t.required_distinct} gardiens distincts : ${t.effects.map(effect).join(' ; ')}`).join(' / ')}));
const guardians=[];
for(const g of raw.guardians){
 const ext=raw.extensions.find(x=>x.guardian_id===g.id),skill=raw.abilities.skills.find(s=>s.id===ext.skill_id),passive=raw.abilities.passives.find(p=>p.id===ext.passive_id),visual=art.guardians[g.id];
 const ranks={};for(const [rank,p] of Object.entries(visual.ranks||{}))ranks[rank]=await asset(p.key);
 let portrait=await asset(visual.ranks?.['1']?.key||visual.base?.key);
 if(!portrait){const filename='guardians_'+g.id+'_rank1.svg';await writeFile(new URL('art/engine/'+filename,meta),procedural(g.id,1).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));portrait='./art/engine/'+filename;}
 guardians.push({...g,familyId:g.family_ids[0],familyIds:g.family_ids,classId:g.class_id,traitIds:[...g.family_ids.map(id=>'family-'+id),'class-'+g.class_id],unlocked:true,portraitKey:g.id,description:`${sentence(ext.role)} Point faible : ${ext.weakness.replace(/\.+$/,'')}.`,abilitySummary:`${skill.name} · ${skill.mana_cost} mana. ${skill.effects.map(e=>e.type==='damage'?`${e.base} dégâts de base à 1★`:e.type==='apply_slow'?`Ralentissement ${pct(e.magnitude)} pendant ${e.duration_seconds} s`:e.type).join(' ; ')}.`,unlockHint:'Disponible dans la collection de test complète. Déblocages définitifs à concevoir.',rarity:ext.rarity,role:ext.role,passiveName:passive?.name||'',skill,portrait,rankImages:ranks,skillArt:await asset(visual.skill_vfx?.key)});
}
function sentence(t){const x=String(t).trim().replace(/\.+$/,'');return x.charAt(0).toUpperCase()+x.slice(1)+'.';}
const catalog={schemaVersion:1,catalogVersion:'chaos-0.7.0',source:'local-prototype',rulesetVersion:'elemental-tower-chaos-0.21.0',engineHash:createHash('sha256').update(engine).digest('hex'),regions:[{id:'demo-dawn',title:'Aurore',status:'available',objective:`Défendre le sanctuaire pendant ${raw.game.waves.count} vagues.`},{id:'demo-forest',title:'Sylve',status:'coming_soon'},{id:'demo-flux',title:'Sanctuaire des Flux',status:'coming_soon'},{id:'demo-shadow',title:'Crépuscule',status:'coming_soon'}],families,classes,synergies:[...families.map(f=>({id:'family-'+f.id,name:f.name,description:f.description})),...classes.map(c=>({id:'class-'+c.id,name:c.name,description:c.description}))],guardians,chapters:[],objectives:[],game:raw.game};
catalog.mapPreview=mapPreview;
await writeFile(new URL('data/catalog.integrated.json',meta),JSON.stringify(catalog,null,2)+'\n');
await writeFile(new URL('data/engine-source.json',meta),JSON.stringify(raw,null,2)+'\n');
console.log(`Catalogue généré : ${guardians.length} gardiens, ${families.length} familles, ${classes.length} classes, ${exported.size} assets WebP extraits du moteur.`);
