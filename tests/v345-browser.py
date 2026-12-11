"""Actual app/engine, offline srcdoc iframe transport fixture; origin checks use opaque null origin, API separately tested in Node."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os,base64,posixpath
root=Path(__file__).resolve().parents[1];meta=root/'meta';out=root/'docs/v0345';out.mkdir(parents=True,exist_ok=True)
mods={}
def add(name):
 if name in mods:return
 mods[name]=''
 src=(meta/name).read_text()
 if name=='real-bridge.js':
  src=src.replace('r.origin=url.origin',"r.origin='null'").replace('frame.src=url.href',"frame.srcdoc=globalThis.__fixtureEngine344.replace('__GB_QUERY__',encodeURIComponent(url.search))").replace('},r.origin);return;',"},'*');return;")
 if name=='app.js':src=src.replace('},location.origin);',"},'*');")
 def sub(m):
  dep=posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2]));add(dep);return m[1]+"'et/"+dep+"'"
 src=re.sub(r"((?:\bfrom\s*|\bimport\s*)[ \t]*)(?:'|\")(\.[^'\"\n]+)(?:'|\")",sub,src)
 src=src.replace('import.meta.url',json.dumps('https://elemental.test/meta/'+name))
 mods[name]='data:text/javascript;base64,'+base64.b64encode(src.encode()).decode()
add('app.js')
index=(meta/'index.html').read_text();css='\n'.join((meta/x).read_text() for x in re.findall(r'<link rel="stylesheet" href="\./([^\"]+)"',index));css=re.sub(r'url\([^)]*\)','none',css)
index=re.sub(r'<link rel="stylesheet"[^>]*>','',index)
index=index.replace('<script type="module" src="./app.js"></script>','<script type="module">import "et/app.js";</script>')
files={str(p.relative_to(meta)):json.loads(p.read_text()) for p in meta.rglob('*.json') if 'data' in p.parts or 'products' in p.parts}
shim='''const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}});if(!crypto.randomUUID)crypto.randomUUID=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');const files=FILES;const follow=[];window.fetch=async (raw,opts={})=>{const u=new URL(String(raw),'https://elemental.test/meta/index.html');let body;if(u.pathname.startsWith('/meta/'))body=files[u.pathname.slice(6)];else if(u.pathname==='/api/player')body={tag:'AABBCCDDEEFF',name:'Voyageur'};else if(u.pathname==='/api/leaderboard')body={mode:u.searchParams.get('mode')||'endless',mine:{rank:null,best:null},rows:[],recent:[],neighbors:[],players:0,runs:0};else if(u.pathname==='/api/friends'){if(opts.method==='POST'){const b=JSON.parse(opts.body);if(b.action==='add')follow.push({name:'Test joueur',tag:b.tag,score:20000});else follow.splice(0);body={ok:true};}else body={followed:[...follow],rows:follow.map(x=>({...x,rank:1})),mode:u.searchParams.get('mode')};}return {ok:body!==undefined,json:async()=>body};};'''.replace('FILES',json.dumps(files,ensure_ascii=False).replace('</','<\\/'))
# link relative assets inlined only for screenshots where possible; no outbound requests.
index=index.replace('</head>','<style>'+css+'</style><script>'+shim+'</script><script type="importmap">'+json.dumps({'imports':{'et/'+k:v for k,v in mods.items()}})+'</script></head>')

eng=meta/'engine';engine=(eng/'elemental-tower.html').read_text();engine=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (eng/m[1]).read_text()+'</script>',engine);engine=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (eng/m[1]).read_text()+'</style>',engine)
engine=engine.replace('location.search',"decodeURIComponent('__GB_QUERY__')").replace("new URL(location.href).searchParams", "new URLSearchParams(decodeURIComponent('__GB_QUERY__'))").replace('},GB.origin)',"},'*')")
# All replacements use same query, fill every placeholder before assigning srcdoc.
# change first placeholder into a global test-only value and the subsequent references use it.
engine=engine.replace("decodeURIComponent('__GB_QUERY__')",'globalThis.__query344')
engine=engine.replace('<head>', '<head><script>globalThis.__query344=decodeURIComponent("__GB_QUERY__");Object.defineProperty(window,"localStorage",{value:parent.localStorage});if(!crypto.randomUUID)crypto.randomUUID=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");</script>',1)
index=index.replace('</head>','<script>globalThis.__fixtureEngine344='+json.dumps(engine,ensure_ascii=False).replace('</','<\\/')+';const f344=window.fetch;window.fetch=async(raw,opts={})=>{const u=new URL(String(raw),"https://elemental.test/meta/index.html");if(u.pathname==="/meta/engine/elemental-tower.html"&&opts.method==="HEAD")return {ok:true};if(u.pathname==="/api/runs"||u.pathname==="/api/scores")return {ok:true,json:async()=>({rank:1,score:1,best:1})};return f344(raw,opts);};</script></head>')
checks=[];errors=[]
def ok(name,cond):
 assert cond,name;checks.append(name);print('OK',name,flush=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
  page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=12000)
  ok('3 quêtes quotidiennes',page.locator('.daily345-row').count()==3);page.screenshot(path=str(out/'accueil-390.png'))
  page.locator('[data-quick-play]').click();page.locator('.setup345').wait_for(timeout=5000)
  ok('Carte et âme, sans campagne',page.locator('.maps345 .choice345').count()==4 and page.locator('.souls345 .choice345').count()==4 and page.locator('[data-play-mode],[data-chapter344],#game-mode').count()==0)
  ok('Possession vérifiée',page.locator('[data-map345]').count()==2 and page.locator('[data-soul345]').count()==1)
  for w,h in [(320,568),(390,844),(430,932)]:
   page.set_viewport_size({'width':w,'height':h});ok(f'Préparation sans débordement {w}',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector("main").scrollWidth<=document.querySelector("main").clientWidth+1'))
  page.set_viewport_size({'width':390,'height':844});page.locator('[data-map345="dusk"]').click();page.screenshot(path=str(out/'preparation-390.png'))
  page.locator('[data-start]').click();frame=page.frame_locator('iframe[title="Combat Elemental Tower"]');frame.locator('#battleZone').wait_for(timeout=12000);page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=12000);f=page.frames[-1];f.wait_for_function('window.ElementalV344 && ElementalTowerDebug.state');print(f.evaluate('({mode:ElementalTowerDebug.state.mode,skin:ElementalTowerDebug.state.skin,soul:ElementalTowerDebug.state.soul345,gold:ElementalTowerDebug.state.gold})'),flush=True)
  ok('Moteur infini, carte choisie, âme active',f.evaluate("ElementalTowerDebug.state.mode==='endless'&&ElementalTowerDebug.state.skin==='dusk'&&ElementalTowerDebug.state.soul345==='glint'&&ElementalTowerDebug.state.gold===130"))
  for w,h in [(320,568),(390,844),(430,932)]:
   page.set_viewport_size({'width':w,'height':h});ok(f'Modale sans panneaux ni retour {w}',frame.locator('#augmentModal').is_visible() and not frame.locator('.side344').is_visible() and not frame.locator('#simple-augment-exit').is_visible());
   if w==390:page.screenshot(path=str(out/'augment-390.png'))
  f.evaluate("document.getElementById('augmentModal').classList.add('hidden')");ok('Panneaux réapparaissent',frame.locator('.side344').is_visible());frame.locator('#toggle-families344').click();frame.locator('#toggle-augments344').click();ok('Panneaux ouverts',frame.locator('#defense-synergies').is_visible() and frame.locator('#run-powers').is_visible());f.evaluate("document.getElementById('augmentModal').classList.remove('hidden')");ok('Panneaux ouverts masqués pendant modale',not frame.locator('#defense-synergies').is_visible() and not frame.locator('#run-powers').is_visible());f.evaluate("document.getElementById('augmentModal').classList.add('hidden')");ok('État ouvert conservé',frame.locator('#defense-synergies').is_visible() and frame.locator('#run-powers').is_visible());ok('Aucune erreur JS',not errors)
  outcomes=f.evaluate("""()=>{const d=ElementalTowerDebug;const result={};for(const soul of ['glint','azure','bloom','comet']){d.newGame('endless',{seed:27,soul,sessionId:'soul-'+soul,skin:'night'});const s=d.state;result[soul]={gold:s.gold,rerolls:s.freeRerolls,soul:s.soul345};s.augmentPending=null;s.chaosAugments=[];s.wave=1;s.completedWaves=0;s.life=70;s.gold=100;s.waveActive=true;d.completeWave();result[soul].afterGold=s.gold;result[soul].afterLife=s.life;}return result;}""");print('Soul effects',outcomes,flush=True)
  ok('Quatre bonus réellement appliqués',outcomes['glint']['gold']==outcomes['azure']['gold']+20 and outcomes['azure']['rerolls']==outcomes['glint']['rerolls']+2 and outcomes['bloom']['afterLife']==outcomes['glint']['afterLife']+5 and outcomes['comet']['afterGold']==outcomes['glint']['afterGold']+8)
  ok('Âme conservée dans le checkpoint',f.evaluate("ElementalTowerDebug.chaosSnapshot().soul345==='comet'"))
  b.close()
finally:
 (out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'srcdoc app and engine, API mocked, assets blocked'},ensure_ascii=False,indent=2));print(len(checks),'checks; errors',errors,flush=True)
