from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,json,urllib.parse
root=Path(__file__).resolve().parents[1];out=root/'docs/v0347'; errors=[];checks=[]
def ok(name,condition):
 assert condition,name;checks.append(name);print('OK',name,flush=True)
def route(r):
 u=urllib.parse.urlsplit(r.request.url);path=u.path
 if path.startswith('/meta/'):
  p=(root/path.lstrip('/')).resolve()
  if root.resolve() not in p.parents or not p.is_file():return r.fulfill(status=404,body='missing')
  return r.fulfill(status=200,content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream',body=p.read_bytes() if r.request.method!='HEAD' else b'')
 if path.startswith('/api/'):
  body={'tag':'AABBCCDDEEFF','name':'Voyageur'} if path=='/api/player' else {'mode':'endless','mine':{'rank':None,'best':None},'rows':[],'recent':[],'neighbors':[],'players':0,'runs':0}
  return r.fulfill(status=200,content_type='application/json',body=json.dumps(body))
 return r.abort()
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True);page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.goto('https://elemental.test/meta/index.html',wait_until='domcontentloaded');page.locator('.home341-hero').wait_for(timeout=12000)
  page.evaluate('location.hash="/missions"');page.locator('details.econ343 summary').click();page.locator('[data-qa-unlock347]').click();ok('QA unlock button persistent and flagged',page.evaluate("JSON.parse(localStorage.getItem('elemental-tower.journey.v1')).qaRoster347===true"));page.evaluate('location.hash="/play"');page.locator('[data-start]').click();page.wait_for_function("document.querySelector('.engine-overlay')?.classList.contains('play-ready')",timeout=12000);f=page.frames[-1];f.wait_for_function('window.ElementalTowerDebug && ElementalTowerDebug.state');ok('Full collection at start after QA button',f.evaluate('ElementalTowerDebug.state.unlocked.length')==37)
  f.evaluate('''()=>{const d=ElementalTowerDebug,s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.board.fill(null);s.bench.fill(null);s.board[0]=d.newUnit('bastion',3);s.board[1]=d.newUnit('noctis',3);s.board[2]=d.newUnit('solis',3);s.board[3]=d.newUnit('mousse',3);s.wave=40;s.completedWaves=40;s.prep=0;s.augmentPending=null;d.redraw();d.startWave();}''')
  f.wait_for_function("document.querySelectorAll('.f30-sentinel.on').length>=2",timeout=10000);f.wait_for_function("[...document.querySelectorAll('.f30-sentinel img')].every(n=>n.complete&&n.naturalWidth>0)",timeout=10000)
  info=f.evaluate('''()=>[...document.querySelectorAll('.f30-sentinel.on')].map(n=>({z:Number(getComputedStyle(n).zIndex),src:n.querySelector('img').getAttribute('src'),top:parseFloat(n.style.top),width:n.getBoundingClientRect().width}))''');print('SENTINELS',info,flush=True);ok('Real sentinels created and use new SVG assets',all('sentinelle-alliee.svg' in n['src'] and n['width']>0 for n in info));ok('Real sentinels have depth aligned to y',all(abs(n['z']-(100+round(n['top']*10)))<=1 for n in info));page.screenshot(path=str(out/'sentinelles-390.png'));ok('No JavaScript errors',not errors);b.close()
finally:
 (out/'asset-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'Full assets via browser interception, mocked score API, actual app/iframe URLs'},ensure_ascii=False,indent=2));print(len(checks),'checks; errors',errors,flush=True)
