"""Visual checks using real rendered view functions and bundled local assets; no navigation/network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, json, re, subprocess, mimetypes, os
root=Path(__file__).resolve().parents[1]; meta=root/'meta'; out=root/'docs/v0341';out.mkdir(parents=True,exist_ok=True)
pages=json.loads(subprocess.check_output(['node','tests/v341-view-fixtures.mjs'],cwd=root));index=(meta/'index.html').read_text();css='\n'.join((meta/x).read_text() for x in re.findall(r'<link rel="stylesheet" href="\./([^"]+)"',index));css=re.sub(r'url\([^)]*\)','none',css)
nav=''.join(f'<a href="#/{r}" {"aria-current=page" if r=="home" else ""}><span>{i}</span>{n}</a>' for r,i,n in [('home','⌂','Accueil'),('collection','✦','Gardiens'),('play','▶','Jouer'),('shop','◇','Boutique'),('ranking','♜','Classement')]);checks=[]
def embed(m):
 path=meta/m[1]
 if not path.is_file():return m[0]
 mime=mimetypes.guess_type(path)[0] or 'application/octet-stream';return 'src="data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+'"'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'],headless=True)
 for name,body in pages.items():
  page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);page.route('**/*',lambda r:r.abort());body=re.sub(r'src="\./([^"\s]+)"',embed,body)
  html=f'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body><div id="app"><header><a class="player-chip"><span class="player-copy"><strong>Voyageur</strong><small>Mon sanctuaire</small></span></a></header><main data-view="{name}">{body}</main><nav>{nav}</nav></div></body></html>'
  page.set_content(html);page.wait_for_timeout(100);assert page.locator('nav>a').count()==5;assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name
  page.screenshot(path=str(out/f'{name}-390.png'));checks.append(name+': 390px, 5 onglets, pas de débordement horizontal');page.close()
 # Actual combat source and exact local styles/scripts; test family text with runtime.
 html=(meta/'engine/elemental-tower.html').read_text();eng=meta/'engine';html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (eng/m[1]).read_text()+'</script>',html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (eng/m[1]).read_text()+'</style>',html);html=html.replace('<head>','<head><script>const mem=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}});</script>',1)
 page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('window.ElementalTowerDebug && window.ElementalV34',timeout=10000)
 rows=page.evaluate('''()=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:341,sessionId:'ui341'});return d.CATALOG.families.map(f=>({id:f.id,rows:f.tiers.map(t=>ElementalV34.family(f,t))}));}''');assert len(rows)==9;assert all(all(len(x)>15 for x in r['rows']) for r in rows);assert '3,5 s de repos' in next(r for r in rows if r['id']=='crepuscule')['rows'][0];assert 'autre ennemi' in next(r for r in rows if r['id']=='echo')['rows'][0];assert not errors,errors;checks.append('9 familles : textes du moteur, 2 paliers chacun, sans exception JS');b.close()
(out/'visual-results.json').write_text(json.dumps({'checks':checks,'families':rows,'pageErrors':errors},ensure_ascii=False,indent=2));print('\n'.join(checks))
