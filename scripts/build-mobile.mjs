// V40 — prépare mobile/www pour Capacitor (iOS et Android) : copie de meta/ en version « release » (sans outils de test).
// Le lecteur ouvre www/index.html ; aucune publication ni signature ici. Voir mobile/README.md.
import {cp,rm,readFile,writeFile,readdir,stat,mkdir} from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),out=join(root,'mobile','www'),SKIP=/(^|[\\/])(balance(28)?\.(html|js|css)|difficulty29\.(html|js|css)|design-system\.html|engine-source\.json|taxonomy-[^\\/]*\.json|balance-[^\\/]*\.json)$/;
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
await cp(join(root,'meta'),join(out,'meta'),{recursive:true,filter:p=>!SKIP.test(p)});
const page=join(out,'meta','index.html');let html=await readFile(page,'utf8');if(!html.includes('<html lang="fr"'))throw Error('index.html inattendu');html=html.replace('<html lang="fr"','<html lang="fr" data-et-release');await writeFile(page,html);
await writeFile(join(out,'index.html'),'<!doctype html><meta charset="utf-8"><title>Elemental Tower</title><script>location.replace("./meta/index.html")</script>\n');
const size=async d=>{let n=0;for(const e of await readdir(d,{withFileTypes:true})){const p=join(d,e.name);n+=e.isDirectory()?await size(p):(await stat(p)).size;}return n;};
console.log('mobile/www prêt : '+(await size(out)/1048576).toFixed(1)+' Mo');
