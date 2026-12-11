from pathlib import Path
from urllib.parse import urlparse
import mimetypes,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];out=root/'docs/v0350';errors=[];missing=[]
def route(r):
 u=urlparse(r.request.url);p=u.path
 if u.hostname!='elemental.test':return r.abort()
 if p.startswith('/meta/'):
  path=(root/p.lstrip('/')).resolve()
  if root not in path.parents or not path.is_file():missing.append(p);return r.fulfill(status=404,body='Missing')
  return r.fulfill(status=200,content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream',body=path.read_bytes())
 if p=='/api/player':body={'tag':'AABBCCDDEEFF','name':'Voyageur'}
 elif p=='/api/leaderboard':body={'mode':'endless','mine':{'rank':None,'best':None},'rows':[],'recent':[],'neighbors':[],'players':0,'runs':0}
 elif p=='/api/friends':body={'followed':[],'rows':[],'mode':'endless'}
 elif p in ['/api/runs','/api/scores']:body={'rank':1,'score':1,'best':1}
 else:missing.append(p);return r.fulfill(status=404,body='Missing')
 return r.fulfill(status=200,content_type='application/json',body=json.dumps(body))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True);page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto('https://elemental.test/meta/index.html',wait_until='domcontentloaded',timeout=12000);page.locator('.home341-hero').wait_for(timeout=10000);page.locator('.home341-hero img').evaluate('n=>n.decode()');page.screenshot(path=str(out/'accueil-assets-390.png'));page.evaluate('location.hash="/play"');page.locator('[data-start]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=12000);f=page.frames[-1];f.wait_for_function('window.ElementalTowerDebug && ElementalTowerDebug.state');
 f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);if(s.augmentPending?.kind==='emblem30')d.chooseAugment(['givre','givre']);s.augmentPending=null;s.prep=0;for(let i=0;i<3;i++){d.buyOffer(i);const j=s.bench.findIndex(Boolean);if(j>=0)d.attemptMove('bench',j,'board',i);}d.redraw();}''');f.locator('#mapImg').evaluate('n=>n.decode()');page.screenshot(path=str(out/'combat-assets-390.png'));print('actual assets: home and map decoded, exceptions',errors,'missing',missing[:10],flush=True);b.close()
(out/'assets-results.json').write_text(json.dumps({'errors':errors,'missing':missing},indent=2));assert not errors
