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

out=Path(__file__).resolve().parents[1]/'docs/v0350';out.mkdir(exist_ok=True)
checks=[];errors=[]
def ok(name,value):
 assert value,name
 checks.append(name);print('OK',name,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=10000)
 ok('Narrative restored',page.locator('.home341-hero').inner_text().find('fragments de lumière')>=0)
 ok('Redundant quest links removed',page.locator('.daily345 .quest341-link').count()==0)
 page.evaluate('location.hash="/play"');page.locator('[data-start]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=15000);f=page.frames[-1];f.wait_for_function('window.ElementalTowerDebug && ElementalTowerDebug.state');
 r=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state,v=ElementalV35;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);if(s.augmentPending?.kind==='emblem30')d.chooseAugment(['givre','givre']);s.augmentPending=null;s.prep=0;s.chaosAugments=[];s.emblem30=null;s.board.fill(null);s.bench.fill(null);s.gold=1000;d.redraw();const initial=v.capacity();for(let i=0;i<4;i++){s.bench[i]=d.newUnit('aqua',1);d.attemptMove('bench',i,'board',i);}const blocked=s.board.filter(Boolean).length===3&&!!s.bench[3];const gold=s.gold;const visible=!!document.querySelector('#nexus-xp').getClientRects().length;const bought=v.upgrade();d.attemptMove('bench',3,'board',3);const fourth=s.board.filter(Boolean).length;const snap=d.chaosSnapshot();s.waveActive=true;const denied=!v.upgrade();s.waveActive=false;s.board.fill(null);s.bench.fill(null);s.board[0]=d.newUnit('mousse',1);s.board[1]=d.newUnit('ronce',1);d.redraw();const sylve=v.sylve(),range=d.currentSynergies().active.find(x=>x.trait_id==='sylve')?.effects;const tankHp=[d.DEFENSE.maxHp(d.newUnit('givre',1)),d.DEFENSE.maxHp(d.newUnit('ronce',1))];return {initial,blocked,bought,fourth,charge:gold-s.gold,visible,snapshot:snap.capacity35,denied,sylve,range,tankHp};}''');print(r,flush=True)
 ok('Initial capacity three',r['initial']==3);ok('Fourth placement blocked',r['blocked']);ok('Upgrade charges 40 and permits fourth',r['bought'] and r['fourth']==4 and r['charge']==40);ok('Capacity button visible',r['visible']);ok('Capacity persisted',r['snapshot']==4);ok('Combat upgrade blocked',r['denied']);ok('Sylve two-piece multiplier replaces range',r['sylve']==1.2 and not r['range']);ok('Two hybrid tanks HP',r['tankHp']==[420,440]);ok('No JS exceptions',not errors)
 f.locator('#nexus-xp').click();f.locator('#nexus-upgrade35').wait_for();ok('Upgrade price accessible via existing Nexus control',f.locator('#nexus-upgrade35').inner_text()=='+1 gardien · 80 or');f.locator('#nexus-upgrade35').click();ok('Actual upgrade button spends gold and increases capacity',f.evaluate('ElementalV35.capacity()===5 && ElementalTowerDebug.state.gold===880'));f.locator('#clarity-close').click();page.screenshot(path=str(out/'combat-390.png'));b.close()
(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print(len(checks),'checks',flush=True)
