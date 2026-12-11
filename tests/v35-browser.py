"""Actual app/engine, offline srcdoc iframe transport fixture; origin checks use opaque null origin, API separately tested in Node."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os,base64,posixpath
root=Path(__file__).resolve().parents[1];meta=root/'meta';out=root/'docs/v0351';out.mkdir(parents=True,exist_ok=True)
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

out=Path(__file__).resolve().parents[1]/'docs/v0351';out.mkdir(exist_ok=True)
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
 r=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state,v=ElementalV35;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);if(s.augmentPending?.kind==='emblem30')d.chooseAugment(['givre','givre']);s.augmentPending=null;s.prep=0;s.chaosAugments=[];s.emblem30=null;s.board.fill(null);s.bench.fill(null);s.gold=1000;d.redraw();const initial=v.slots();s.bench[0]=d.newUnit('aqua',1);d.attemptMove('bench',0,'board',0);const blocked=!s.board[0]&&!!s.bench[0];d.attemptMove('bench',0,'board',2);d.attemptMove('board',2,'board',0);const moveBlocked=!!s.board[2]&&!s.board[0];d.redraw();return {initial,blocked,moveBlocked,locked:document.querySelectorAll('.locked351').length,gold:s.gold};}''');print(r,flush=True)
 ok('Initial three specific slots',r['initial']==[2,3,4]);ok('Five locked pads visible',r['locked']==5);ok('Reserve to locked blocked even below cap',r['blocked']);ok('Move from unlocked to locked blocked',r['moveBlocked']);ok('No automatic charge for attempted placement',r['gold']==1000)
 f.locator('[data-drop="board:0"] .slot-price351').wait_for();ok('Price displayed directly on pad',f.locator('[data-drop="board:0"] .slot-price351').inner_text()=='40 or');f.locator('[data-drop="board:0"]').click();ok('Specific pad purchased with exact charge',f.evaluate('ElementalV35.slots().join() === "0,2,3,4" && ElementalTowerDebug.state.gold===960'));ok('Other pad remains locked at next price',f.locator('[data-drop="board:1"] .slot-price351').inner_text()=='80 or');ok('Purchased pad loses price tag',f.locator('[data-drop="board:0"] .slot-price351').count()==0)
 r=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state,v=ElementalV35;d.attemptMove('board',2,'board',0);const placed=!!s.board[0]&&!s.board[2];const gold=s.gold;const duplicate=!v.buySlot(0);s.waveActive=true;const during=!v.buySlot(1);s.waveActive=false;s.paused=true;const paused=!v.buySlot(1);s.paused=false;s.gold=0;const poor=!v.buySlot(1);s.gold=gold;d.redraw();const saved=d.chaosSnapshot();s.board[0]=null;d.redraw();return {placed,duplicate,during,paused,poor,gold:s.gold,slots:saved.slots351,emptyOpen:!document.querySelector('[data-drop="board:0"]').classList.contains('locked351')};}''');print(r,flush=True)
 ok('Can move onto purchased pad',r['placed']);ok('No duplicate purchase',r['duplicate']);ok('No purchase during combat',r['during']);ok('No purchase while paused',r['paused']);ok('No purchase with insufficient gold',r['poor']);ok('Exact slot identities persisted',r['slots']==[0,2,3,4]);ok('Empty purchased pad stays open',r['emptyOpen']);ok('Rejected purchases do not spend gold',r['gold']==960);ok('No JS exceptions',not errors)
 page.screenshot(path=str(out/'combat-390.png'));b.close()
(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print(len(checks),'checks',flush=True)
