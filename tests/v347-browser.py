"""Actual app/engine, offline srcdoc iframe transport fixture; origin checks use opaque null origin, API separately tested in Node."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os,base64,posixpath
root=Path(__file__).resolve().parents[1];meta=root/'meta';out=root/'docs/v0347';out.mkdir(parents=True,exist_ok=True)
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

for name in ["sentinelle-alliee.svg","sentinelle-alliee-tir.svg"]:
 index=index.replace("../art/crepuscule/"+name,"data:image/svg+xml;base64,"+base64.b64encode((meta/"art/crepuscule"/name).read_bytes()).decode())
checks=[];errors=[];results={}
def ok(name,cond):
 assert cond,name;checks.append(name);print('OK',name,flush=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
  page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=12000)
  page.evaluate('location.hash="/play"');page.locator('[data-start]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=12000);f=page.frames[-1];f.wait_for_function('window.ElementalTowerDebug && ElementalTowerDebug.state');
  res=f.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;const init=s.unlocked.slice();if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.augmentPending=null;s.board.fill(null);s.bench.fill(null);s.wave=4;s.completedWaves=3;s.waveActive=true;s.spawn=[];s.enemies=[];d.completeWave();const w4=s.unlocked.slice();s.wave=12;s.completedWaves=11;s.waveActive=true;s.spawn=[];s.enemies=[];d.completeWave();const w12=s.unlocked.slice();s.wave=46;s.completedWaves=45;s.waveActive=true;s.spawn=[];s.enemies=[];d.completeWave();s.shopTier=5;const w46=s.unlocked.slice(),counts={},rarities={};for(let i=0;i<10000;i++){for(const o of d.rollOffers().offers){counts[o.guardian_id]=(counts[o.guardian_id]||0)+1;rarities[o.rarity]=(rarities[o.rarity]||0)+1;}}return {init,w4,w12,w46,counts,rarities,odds:d.currentOdds()};}""");results['shop']=res;print('SHOP',res,flush=True)
  ok('Fresh collection lacks gated units', 'pyra' not in res['init'] and 'elya' not in res['init']);ok('Pyra unlocks in same run at completed wave 4','pyra' in res['w4']);ok('Élya unlocks in same run at completed wave 12','elya' in res['w12']);ok('All 37 IDs unlocked in same run at wave 46',len(res['w46'])==37);ok('All 37 guardians appear in 10,000 refreshes',len(res['counts'])==37);ok('Legendary odds within 1 percentage point of 15%',abs(res['rarities'].get('4',0)/sum(res['rarities'].values())-.15)<.01)
  page.wait_for_function("JSON.parse(localStorage.getItem('elemental-tower.journey.v1')).bestWave>=46",timeout=5000);state=page.evaluate("JSON.parse(localStorage.getItem('elemental-tower.journey.v1'))");ok('Parent received wave unlocks and persisted 17 gated guardians',len(state['guardians'])==17);ok('Unlock only: no XP duplicated',state['xp']==0)
  depth=f.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.augmentPending=null;s.board.fill(null);s.bench.fill(null);s.board[0]=d.newUnit('bastion',2);s.board[1]=d.newUnit('noctis',2);d.redraw();const slot=document.querySelector('#board [data-drop="board:0"]');const y=parseFloat(slot.style.top)*5,x=parseFloat(slot.style.left)*3.6;const z=n=>Number(getComputedStyle(n).zIndex);const base=z(slot);d.spawnEnemy('normal');const e=s.enemies.at(-1);e.x=x;e.y=y-15;d.renderEnemies();const en=document.querySelector('#enemies [data-eid="'+e.id+'"]'),behind=z(en);e.y=y+15;d.renderEnemies();const front=z(en);d.spawnEnemy('boss');const boss=s.enemies.at(-1);boss.x=x;boss.y=y+25;d.renderEnemies();const bossFront=z(document.querySelector('#enemies [data-eid="'+boss.id+'"]'));const sentinel=document.createElement('i');sentinel.className='f30-fx f30-sentinel on';sentinel.innerHTML='<img class="idle" src="../art/crepuscule/sentinelle-alliee.svg">';document.querySelector('#family30-fx').append(sentinel);window.ET347Debug.fxDepth(sentinel,{x,y:y-30});const sentBehind=z(sentinel);window.ET347Debug.fxDepth(sentinel,{x,y:y+30});const sentFront=z(sentinel);sentinel.remove();return {base,behind,front,bossFront,sentBehind,sentFront,parents:['board','enemies','family30-fx'].map(id=>{const c=getComputedStyle(document.getElementById(id));return [c.zIndex,c.transform,c.filter,c.isolation];}),vitals:z(document.querySelector('#vitals32')),gold:z(document.querySelector('#gold-feedback342'))};}""");results['depth']=depth;print('DEPTH',depth,flush=True)
  ok('All actor parents share stacking context',all(a==['auto','none','none','auto'] for a in depth['parents']));ok('Normal enemy behind and in front of guardian',depth['behind']<depth['base']<depth['front']);ok('Boss in front of guardian',depth['bossFront']>depth['base']);ok('Sentinel uses same depth scale',depth['sentBehind']<depth['base']<depth['sentFront']);ok('Vitals and gold remain above actors',depth['vitals']>1100 and depth['gold']>1100);ok('No JS errors',not errors)
  # Real game-generated sentinel nodes (not synthetic nodes), inline the new art for the offline fixture.
  f.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.board.fill(null);s.bench.fill(null);s.board[0]=d.newUnit('bastion',3);s.board[1]=d.newUnit('noctis',3);s.board[2]=d.newUnit('lyra',3);s.wave=46;s.completedWaves=46;s.waveActive=false;s.enemies=[];s.spawn=[];s.prep=0;s.augmentPending=null;d.redraw();d.startWave();}""")
  f.wait_for_function("document.querySelectorAll('.f30-sentinel.on').length>=2",timeout=10000)
  f.wait_for_function("[...document.querySelectorAll('.f30-sentinel img')].every(n=>n.complete&&n.naturalWidth>0)",timeout=10000)
  actual=f.evaluate("""()=>[...document.querySelectorAll('.f30-sentinel.on')].map(n=>({z:Number(getComputedStyle(n).zIndex),top:parseFloat(n.style.top),asset:n.querySelector('img').naturalWidth}))""");results['sentinels']=actual;print('ACTUAL SENTINELS',actual,flush=True);ok('Real sentinel sprites load and share the depth scale',len(actual)>=2 and all(x['asset']>0 and abs(x['z']-(100+round(x['top']*10)))<=1 for x in actual));page.screenshot(path=str(out/'sentinelles-390.png'))
  f.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;s.life=100;s.waveActive=false;d.finish(false);}""");page.wait_for_function("!document.querySelector('[data-engine-results]').hidden",timeout=8000);ok('Bridge accepts run result with dynamically unlocked guardian',True);f.locator('#replayBtn').click();page.wait_for_function("!document.querySelector('.engine-overlay')",timeout=8000)
  page.evaluate('location.hash="/missions"');page.locator('details.econ343 summary').click();page.locator('[data-qa-unlock347]').click();ok('QA unlock button writes distinct test flag',page.evaluate("JSON.parse(localStorage.getItem('elemental-tower.journey.v1')).qaRoster347===true"))
  ok('No JS errors after end-to-end unlock flow',not errors)
  b.close()
finally:
 (out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'results':results,'scope':'srcdoc application + engine, mocked score API, asset requests blocked except embedded sentinel'},ensure_ascii=False,indent=2));print(len(checks),'checks; errors',errors,flush=True)
