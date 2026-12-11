"""Real app JS modules + CSS inlined with import map. Static catalogue/API fixtures only (HTTP separately tested in Node)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os,base64,posixpath
root=Path(__file__).resolve().parents[1];meta=root/'meta';out=root/'docs/v0343';out.mkdir(parents=True,exist_ok=True)
mods={}
def add(name):
 if name in mods:return
 mods[name]=''
 src=(meta/name).read_text()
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
checks=[];errors=[]
def check(name,cond):
 assert cond,name;checks.append(name);print('OK',name,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'],headless=True)
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.route('**/*',lambda r:r.abort());page.set_content(index,wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=10000)
 def state():return page.evaluate("JSON.parse(localStorage.getItem('elemental-tower.journey.v1'))")
 def go(route,selector):page.evaluate('(r)=>location.hash="/"+r',route);page.locator(selector).first.wait_for(timeout=5000)
 page.locator('[data-credit343]').click();check('Crédit test : 1 000 + 1 000',state()['premium']['balance']==1000 and state()['coins']==1000)
 go('shop','[data-pack343]');page.locator('[data-pack343="small"]').click();page.locator('[data-status343="declined"]').click();check('Refus : aucun crédit',state()['premium']['balance']==1000)
 page.locator('[data-pack343="small"]').click();page.locator('[data-status343="cancelled"]').click();check('Annulation : aucun crédit',state()['premium']['balance']==1000)
 page.locator('[data-pack343="small"]').click();page.locator('[data-status343="confirmed"]').click();check('Achat fictif pack : +300',state()['premium']['balance']==1300)
 page.locator('[data-premium-good343="premium-comet"]').click();check('Cosmétique acheté : inventaire et débit',state()['premium']['balance']==1150 and 'soul-comet' in state()['cosmetics']);page.locator('details.econ343').last.locator('summary').click();page.locator('details.econ343').last.locator('[data-equip="soul-comet"]').click();check('Cosmétique équipé',state()['soul']=='comet');page.screenshot(path=str(out/'boutique-390.png'))
 go('missions','.quest341');page.locator('details.econ343 summary').click();page.locator('[data-qa-run343]').click();check('Simulation expédition : XP réel',state()['xp']==116);page.locator('[data-quests-all]').click();check('Quêtes récupérées en groupe',page.locator('.claimed341').count()==4);check('Double récupération impossible',page.locator('[data-quests-all]').is_disabled());page.screenshot(path=str(out/'quetes-390.png'))
 go('pass','[data-buy-pass343]');check('12 paliers premium',page.locator('[data-premium-claim343]').count()==12);page.locator('[data-buy-pass343]').click();check('Activation premium : débit 500',state()['premium']['balance']==650 and state()['premium']['pass']);page.locator('[data-premium-all343]').click();page.locator('[data-pass-all]').click();check('Récompenses gratuites et premium indépendantes',state()['claims']==[1] and state()['premium']['claims']==[1]);check('Double réclamation bloquée',page.locator('[data-premium-all343]').is_disabled());page.evaluate('document.querySelector("main").scrollTop=0');page.screenshot(path=str(out/'pass-390.png'))
 for w,h in [(320,568),(390,844),(430,932)]:
  page.set_viewport_size({'width':w,'height':h})
  for route,sel in [('home','.wallet343'),('shop','.pack343'),('pass','.pass343-row'),('missions','.quest341'),('play','.exp343-grid')]:
   go(route,sel);check(f'{route} {w}px : pas de débordement horizontal',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector("main").scrollWidth<=document.querySelector("main").clientWidth+1'))
 go('play','.exp343-grid');page.locator('[data-expedition-map343="dusk"]').click();page.locator('#game-mode').wait_for(state="attached");check('Choix du terrain expédition',page.locator('#game-mode').input_value()=='story' and state()['skin']=='dusk')
 go('ranking','[data-rank-scope="friends"]');page.locator('[data-rank-scope="friends"]').click();page.locator('#friend-tag343').fill('123456789ABC');page.locator('[data-friend-add343]').click();page.locator('[data-friend-remove343]').wait_for();check('Interface Amis : suivi par code (API simulée)',page.locator('.friend343-row').count()==1);page.locator('[data-friend-remove343]').click();page.locator('.friend343-row').wait_for(state='detached');check('Interface Amis : retrait',page.locator('.friend343-row').count()==0)
 check('Aucune exception JS',not errors);b.close()
(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'Modules app réels intégrés, catalogue local et API simulée; API HTTP réelle couverte par tests Node.'},ensure_ascii=False,indent=2));print(len(checks),'checks')
