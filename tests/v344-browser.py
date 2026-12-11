"""Actual app/engine, offline srcdoc iframe transport fixture; origin checks use opaque null origin, API separately tested in Node."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os,base64,posixpath
root=Path(__file__).resolve().parents[1];meta=root/'meta';out=root/'docs/v0344';out.mkdir(parents=True,exist_ok=True)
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
checks=[];errors=[];OUT=out
def ok(name,condition=True):
 assert condition,name;checks.append(name);print('OK',name,flush=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
  page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=15000)
  def state():return page.evaluate("JSON.parse(localStorage.getItem('elemental-tower.journey.v1'))")
  page.locator('[data-credit343]').click();ok('Crédit de test réel de l’app',state()['premium']['balance']==1000)
  page.evaluate('location.hash="/play"');page.locator('[data-chapter344="1"]').wait_for();ok('4 chapitres, seuls les précédents gagnés déverrouillent les suivants',page.locator('[data-chapter344]').count()==4 and not page.locator('[data-chapter344="1"]').is_disabled() and page.locator('[data-chapter344="2"]').is_disabled());page.screenshot(path=str(OUT/'chapitres-390.png'))
  page.evaluate('location.hash="/home"');page.locator('[data-quick-play]').click();frame=page.frame_locator('iframe[title="Combat Elemental Tower"]');frame.locator('#battleZone').wait_for(timeout=20000);page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=20000)
  f=page.frames[-1];f.wait_for_function('window.ElementalV344 && ElementalTowerDebug.state');ok('GameBridge réel : iframe prête')
  def setup():
   f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);if(s.augmentPending?.kind==='emblem30')d.chooseAugment([s.augmentPending.ids[0],s.augmentPending.ids[0]]);s.augmentPending=null;document.querySelector('#augmentModal').classList.add('hidden');s.gold=999;s.prep=0;s.board=s.board.map((_,i)=>d.newUnit(d.gamebridge.roster[i%d.gamebridge.roster.length],3));s.chaosAugments=['power','overdrive','mana'].filter(id=>ElementalChaos.AUGMENT[id]);d.redraw();d.updateHUD();d.layoutStage();}''')
  setup()
  ok('Panneaux masqués au départ',not frame.locator('#defense-synergies').is_visible() and not frame.locator('#run-powers').is_visible())
  for w,h in [(320,568),(390,844),(430,932)]:
   page.set_viewport_size({'width':w,'height':h});frame.locator('#toggle-families344').click();frame.locator('#toggle-augments344').click();ok(f'Panneaux ouverts {w}px',frame.locator('#defense-synergies').is_visible() and frame.locator('#run-powers').is_visible());ok(f'Panneaux dans le terrain {w}px',f.evaluate('''()=>{const z=document.querySelector('#battleZone').getBoundingClientRect();return ['defense-synergies','run-powers'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.left>=z.left-1&&r.right<=z.right+1&&r.top>=z.top-1&&r.bottom<=z.bottom+1;})}'''));
   if w==390:page.screenshot(path=str(OUT/'panneaux-390.png'))
   frame.locator('#toggle-families344').click();frame.locator('#toggle-augments344').click();ok(f'Panneaux repliés {w}px',not frame.locator('#defense-synergies').is_visible() and not frame.locator('#run-powers').is_visible())
  page.set_viewport_size({'width':390,'height':844});frame.locator('#aid344').click();frame.locator('[data-boost344="damage"]').click();frame.locator('#assist344').wait_for(state='hidden');ok('Boost dégâts : débit exact par GameBridge',state()['premium']['balance']==920 and f.evaluate('ElementalTowerDebug.state.boost344.damage')==2)
  frame.locator('#aid344').click();ok('Même boost non cumulable',frame.locator('[data-boost344="damage"]').is_disabled());frame.locator('[data-boost344="gold"]').click();frame.locator('#assist344').wait_for(state='hidden');ok('Boost or : débit 60',state()['premium']['balance']==860)
  frame.locator('#aid344').click();frame.locator('[data-boost344="shield"]').click();frame.locator('#assist344').wait_for(state='hidden');ok('Boost bouclier : débit 50',state()['premium']['balance']==810)
  # start real wave, mutate after snapshot to simulate losing; check exact rollback on real defeat via updateEnemy
  f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.prep=0;d.startWave();s.paused=true;}''');ok('Boost shield : 25 PV temporaires',f.evaluate('ElementalTowerDebug.state.shield344')==25)
  damage=f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;d.spawnEnemy('normal');const e=s.enemies.at(-1);e.hp=e.maxHp=10000;ElementalV344.damage(e,100);return 10000-e.hp;}''');ok('Dégâts boostés réellement de 15 %',abs(damage-115)<.001)
  f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.paused=false;s.gold=1;s.kills=123;s.fusions=45;s.board[0]=null;s.life=0;d.finish(false);s.paused=true;}''');frame.locator('#revive-pay344').wait_for();ok('Pas de résultat définitif avant choix de résurrection',f.evaluate('ElementalV344.defeated()&&!ElementalTowerDebug.state.finished'))
  page.screenshot(path=str(OUT/'resurrection-390.png'));f.evaluate("window.addEventListener('message',e=>{if(e.data?.type==='elemental-tower:assist-result'&&e.data.ok)ElementalTowerDebug.state.paused=true},{once:true})");frame.locator('#revive-pay344').click();frame.locator('#assist344').wait_for(state='hidden');r=f.evaluate('''()=>{const s=ElementalTowerDebug.state;s.paused=true;return {gold:s.gold,kills:s.kills,fusions:s.fusions,life:s.life,wave:s.wave,board:s.board[0]?.type,used:s.reviveUsed344,assisted:s.assisted344};}''');print('restore',r,flush=True);ok('Résurrection premium : débit 100 et snapshot début de vague restauré',state()['premium']['balance']==710 and r['life']==100 and r['gold']==999 and r['kills']==0 and r['fusions']==0 and r['board']==f.evaluate('ElementalTowerDebug.gamebridge.roster[0]') and r['wave']==1 and r['used'] and r['assisted'])
  page.evaluate("window.__msg344=[];window.addEventListener('message',e=>{if(e.data?.type?.includes('run-completed'))window.__msg344.push(e.data)})");f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.life=0;s.paused=false;d.finish(false);}''');ok('Seconde résurrection impossible',f.evaluate('ElementalTowerDebug.state.finished'));page.wait_for_timeout(200);print('completion messages',page.evaluate('window.__msg344'),flush=True);
  frame.locator('#replayBtn').click();page.locator('.simple-result').wait_for();ok('Partie assistée exclue du classement',page.locator('.result21-rank').inner_text().find('hors classement')>=0)
  # New run and ad route, then chapter unlock fixture via real local career records.
  page.evaluate('location.hash="/home"');page.locator('[data-quick-play]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=20000);frame=page.frame_locator('iframe[title="Combat Elemental Tower"]');f=page.frames[-1];setup();f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;d.startWave();s.life=0;d.finish(false);}''');frame.locator('#revive-ad344').click();frame.locator('#ad-cancel344').click();ok('Annulation de publicité sans récompense',f.evaluate('!ElementalTowerDebug.state.reviveUsed344') and state()['premium']['balance']==710);frame.locator('#revive-ad344').click();frame.locator('#ad-ok344').wait_for(timeout=6000);f.evaluate("window.addEventListener('message',e=>{if(e.data?.type==='elemental-tower:assist-result'&&e.data.ok)ElementalTowerDebug.state.paused=true},{once:true})");frame.locator('#ad-ok344').click();frame.locator('#assist344').wait_for(state='hidden');ok('Publicité simulée : reprise gratuite après délai',f.evaluate('ElementalTowerDebug.state.reviveUsed344&&ElementalTowerDebug.state.life===100') and state()['premium']['balance']==710)
  f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;s.life=0;d.finish(false);}''');page.wait_for_timeout(200);
  frame.locator('#replayBtn').click();page.locator('.simple-result').wait_for();
  ok('Aucune erreur JavaScript',not errors);b.close()
finally:
 (OUT/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'Real app and engine in srcdoc, opaque origin fixture, API mocked for browser; actual API tests in Node.'},ensure_ascii=False,indent=2));print(len(checks),'checks; errors',errors,flush=True)
