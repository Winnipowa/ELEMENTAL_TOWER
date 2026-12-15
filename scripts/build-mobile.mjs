// V40 — prépare mobile/www pour Capacitor (iOS et Android) : copie de meta/ en version « release » (sans outils de test).
// Le lecteur ouvre www/index.html ; aucune publication ni signature ici. Voir mobile/README.md.
import {cp,rm,readFile,writeFile,readdir,stat,mkdir} from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),out=join(root,'mobile','www'),SKIP=/(^|[\\/])(balance(28)?\.(html|js|css)|difficulty29\.(html|js|css)|design-system\.html|engine-source\.json|taxonomy-[^\\/]*\.json|balance-[^\\/]*\.json)$/;
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
await cp(join(root,'meta'),join(out,'meta'),{recursive:true,filter:p=>!SKIP.test(p)});
const page=join(out,'meta','index.html');let html=await readFile(page,'utf8');if(!html.includes('<html lang="fr"'))throw Error('index.html inattendu');// Valeurs publiques seulement (adresse de l'API, blocs AdMob) : mobile/config.json. ET_ADS=test utilise les blocs d'essai de Google.
const cfg=JSON.parse(await readFile(join(root,'mobile','config.json'),'utf8')),test=process.env.ET_ADS==='test',api=process.env.ET_API||cfg.api;if(api&&!/^https:\/\/[a-z0-9.-]+$/.test(api))throw Error('Adresse d’API invalide : https://domaine, sans chemin');
const ads=test?{ios:'ca-app-pub-3940256099942544/1712485313',android:'ca-app-pub-3940256099942544/5224354917'}:cfg.admob.rewarded,attrs=[' data-et-release',api&&` data-et-api="${api}"`,ads.ios&&` data-et-ad-ios="${ads.ios}"`,ads.android&&` data-et-ad-android="${ads.android}"`,test&&' data-et-ad-test'].filter(Boolean).join('');
html=html.replace('<html lang="fr"','<html lang="fr"'+attrs);if(!api)console.warn('Sans adresse d’API : application hors ligne (ni compte, ni classement, ni achat).');await writeFile(page,html);
const legal=join(out,'meta','legal.html');let text=await readFile(legal,'utf8');for(const [k,v]of Object.entries(cfg.legal))if(v)text=text.replace(new RegExp('(data-legal="'+k+'">)[^<]*'),(_,a)=>a+v.replace(/[<>&]/g,''));await writeFile(legal,text);
// Version destinée aux magasins : refusée tant qu'une valeur publique obligatoire manque.
if(process.env.ET_STORE){const missing=[!api&&'api',test&&'publicités d’essai',...Object.keys(cfg.legal).filter(k=>!cfg.legal[k]).map(k=>'legal.'+k),...['app','rewarded'].flatMap(g=>Object.keys(cfg.admob[g]).filter(k=>!cfg.admob[g][k]).map(k=>'admob.'+g+'.'+k))].filter(Boolean);if(missing.length)throw Error('mobile/config.json incomplet : '+missing.join(', '));}
await writeFile(join(out,'index.html'),'<!doctype html><meta charset="utf-8"><title>Elemental Tower</title><script>location.replace("./meta/index.html")</script>\n');
// Identifiants d'application AdMob : obligatoires au démarrage du module natif. Ceux d'essai de Google restent en place tant que les vrais manquent.
const APP={ios:cfg.admob.app.ios||'ca-app-pub-3940256099942544~1458002511',android:cfg.admob.app.android||'ca-app-pub-3940256099942544~3347511713'};
for(const [file,re,id]of [['ios/App/App/Info.plist',/(GADApplicationIdentifier<\/key>\s*<string>)[^<]*/,APP.ios],['android/app/src/main/res/values/strings.xml',/(name="admob_app_id">)[^<]*/,APP.android]]){const p=join(root,'mobile',file),s=await readFile(p,'utf8');if(!re.test(s))throw Error(file+' : identifiant AdMob introuvable');await writeFile(p,s.replace(re,'$1'+id));}
const size=async d=>{let n=0;for(const e of await readdir(d,{withFileTypes:true})){const p=join(d,e.name);n+=e.isDirectory()?await size(p):(await stat(p)).size;}return n;};
console.log('mobile/www prêt : '+(await size(out)/1048576).toFixed(1)+' Mo');
