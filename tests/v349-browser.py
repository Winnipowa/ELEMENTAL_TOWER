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

out=Path(__file__).resolve().parents[1]/'docs/v0349';out.mkdir(exist_ok=True)
checks=[];errors=[]
def ok(name,value):
 assert value,name
 checks.append(name);print('OK',name,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=10000)
 page.evaluate('location.hash="/collection"');page.locator('[data-family349="foudre"]').wait_for();ok('Nine family filters',page.locator('[data-family349]').count()==9);page.locator('[data-family349="foudre"]').click();ok('One filter returns matching guardians',page.locator('.guardian').count()>0);page.locator('[data-family349="souffle"]').click();ok('Pair matches first, no duplicates',page.locator('h2').filter(has_text='Les deux familles').count()==1 and page.locator('.guardian[href="#/guardian/raika"]').count()==1);ok('Third family disabled',page.locator('[data-family349="givre"]').is_disabled());page.screenshot(path=str(out/'familles-390.png'));page.locator('[data-family-clear349]').click();ok('All 37 after clearing',page.locator('.guardian').count()==37)
 page.locator('[data-roster-tab="families"]').click();ok('Family memberships include secondary family',page.locator('.family-group').count()==9 and page.locator('.guardian[href="#/guardian/raika"]').count()==2)
 page.evaluate('location.hash="/missions"');page.get_by_text('Vaincre 20 boss',exact=True).wait_for();ok('Explicit quests exist',page.get_by_text('Posséder 10 000 or en une partie',exact=True).count()==1 and page.get_by_text('Gagner 100 000 or au total cette semaine',exact=True).count()==1);page.screenshot(path=str(out/'quetes-390.png'))
 page.evaluate('location.hash="/play"');page.locator('[data-start]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=15000);f=page.frames[-1];f.wait_for_function('window.ElementalTowerDebug && ElementalTowerDebug.state');
 r=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);if(s.augmentPending?.kind==='emblem30')d.chooseAugment(['givre','givre']);s.augmentPending=null;s.board.fill(null);s.bench.fill(null);s.board[0]=d.newUnit('aqua',1);s.wave=9;s.completedWaves=8;s.waveActive=true;s.enemies=[];s.spawn=[];d.redraw();const n=document.querySelector('#board [data-drop="board:0"]'),y=parseFloat(n.style.top)*5,x=parseFloat(n.style.left)*3.6;d.spawnEnemy('raider');d.spawnEnemy('raider');const [a,b]=s.enemies;for(const e of [a,b])Object.assign(e,{x:x+28,y,siegeTargetId:s.board[0].id,strikeCD:0});const u=s.board[0];u.hp=d.DEFENSE.maxHp(u);u.shield=0;const before=u.hp;d.updateEnemy(a,.05);const hp1=u.hp;d.updateEnemy(b,.05);const hp2=u.hp;for(let i=0;i<40&&s.board[0];i++){d.updateEnemy(a,.25);d.updateEnemy(b,.25);}return {before,hp1,hp2,removed:s.board[0]===null};}''');print(r,flush=True);ok('Two simultaneous sappers independently damage Aqua',r['before']>r['hp1']>r['hp2']);ok('Aqua is destroyed without support',r['removed'])
 depth=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.board.fill(null);s.board[0]=d.newUnit('bastion',2);s.enemies=[];d.redraw();const slot=document.querySelector('#board [data-drop="board:0"]'),y=parseFloat(slot.style.top)*5,x=parseFloat(slot.style.left)*3.6;d.spawnEnemy('boss');const e=s.enemies.at(-1);e.x=x;e.y=y-65;d.renderEnemies();const n=document.querySelector('#enemies [data-eid="'+e.id+'"]');const z=n=>Number(getComputedStyle(n).zIndex),behind=z(n);e.y=y+8;d.renderEnemies();const front=z(n),base=z(slot),c=getComputedStyle(n),p=slot.getBoundingClientRect();return {base,behind,front,parents:['board','enemies','family30-fx'].map(id=>{let c=getComputedStyle(document.getElementById(id));return [c.zIndex,c.transform,c.filter,c.contain,c.willChange]}),sprite:n.querySelector('img')?.complete,impact:getComputedStyle(document.getElementById('nexus-impact346')).display};}''');print(depth,flush=True);ok('Boss ahead and behind using common depth',depth['behind']<depth['base']<depth['front']);ok('No nexus impact title',depth['impact']=='none');page.screenshot(path=str(out/'profondeur-390.png'))
 # test membership in combat via a real family button
 f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.waveActive=false;s.board[1]=d.newUnit('aqua',2);d.redraw();}''');f.locator('#toggle-families344').click();f.locator('#defense-synergies [data-defense-trait]').first.click();f.locator('.family-planner349').wait_for();ok('Combat family planner renders',f.locator('.family-grid349 button').count()==9);ok('No JS exceptions',not errors)
 b.close()
(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print(len(checks),'checks',flush=True)
