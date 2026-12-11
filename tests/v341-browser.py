from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,subprocess,time,urllib.request
root=Path(__file__).resolve().parents[1]; out=root/'docs/v0341';out.mkdir(parents=True,exist_ok=True)
port=4191; base=f'http://127.0.0.1:{port}'
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=root,env={**os.environ,'PORT':str(port),'SCORE_DB':':memory:'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 for i in range(50):
  try: urllib.request.urlopen(base+'/meta/index.html',timeout=.2);break
  except Exception:time.sleep(.1)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),headless=True,args=['--no-sandbox']); page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1);errors=[];checks=[];page.on('pageerror',lambda e:errors.append(str(e)))
  def check(name,cond):
   assert cond,name;checks.append(name);print('OK',name,flush=True)
  page.goto(base+'/meta/index.html',wait_until='domcontentloaded',timeout=10000);page.locator('.home341-hero').wait_for(timeout=10000)
  check('Five navigation tabs',page.locator('nav>a').count()==5);check('Center Play',page.locator('nav>a').nth(2).inner_text().strip()=='Jouer');page.screenshot(path=str(out/'accueil-390.png'))
  page.locator('nav>a[href="#/play"]').click();page.locator('[data-play-mode="story"]').wait_for();check('Both modes',page.locator('[data-play-mode]').count()==2);page.screenshot(path=str(out/'jouer-390.png'));page.locator('[data-play-mode="story"]').click();page.locator('[data-start]').wait_for();check('Expedition mode selected',page.locator('#game-mode').input_value()=='story')
  page.locator('nav>a[href="#/home"]').click();page.locator('a[href="#/missions"]').first.click();page.locator('.quest341').first.wait_for();check('11 quests across three groups',page.locator('.quest341').count()==11);check('Claim all disabled before rewards',page.locator('[data-quests-all]').is_disabled());page.screenshot(path=str(out/'quetes-390.png'))
  # Seed a real Journey result through its public API, not fabricated UI values. Reload to exercise persistence.
  page.evaluate('''async()=>{const {Journey}=await import('/meta/journey.js');const j=new Journey(localStorage);if(!j.record({verificationStatus:'local',runId:'browser-test',sessionId:'browser-test',outcome:'defeat',wavesCleared:30,runStats:{fusions:4}}))throw Error(j.message)}''');page.reload(wait_until='domcontentloaded');page.locator('.quest341').first.wait_for();check('Rewards unlocked by result',page.locator('[data-quests-all]').is_enabled());page.locator('[data-quests-all]').click();check('Claim all consumes rewards',page.locator('[data-quests-all]').is_disabled());check('Five rewards claimed',page.locator('.claimed341').count()==5);page.reload(wait_until='domcontentloaded');page.locator('.quest341').first.wait_for();check('Claims persist',page.locator('.claimed341').count()==5)
  page.locator('nav>a[href="#/home"]').click();page.locator('a[href="#/pass"]').click();page.locator('.pass341-preview').first.wait_for();check('Free pass and explicit premium preview',page.locator('.pass341-preview').count()==2);page.screenshot(path=str(out/'pass-390.png'))
  page.locator('nav>a[href="#/ranking"]').click();page.locator('[data-rank-scope="friends"]').click();check('Friends explicitly not connected','pas encore connecté' in page.locator('main').inner_text());page.locator('[data-rank-scope="global"]').click();page.locator('[data-rank-mode="story"]').click();page.locator('.ranking21-meta').wait_for(timeout=10000);check('Real ranking API story',page.locator('[data-rank-mode="story"]').get_attribute('aria-pressed')=='true');page.screenshot(path=str(out/'classement-390.png'))
  page.locator('nav>a[href="#/collection"]').click();page.locator('[data-roster-tab="guardians"]').wait_for();check('Class tab hidden',page.locator('[data-roster-tab="classes"]').count()==0)
  page.locator('nav>a[href="#/play"]').click();page.locator('[data-play-mode="story"]').click();page.locator('[data-start]').click();page.locator('.engine-overlay iframe').wait_for(timeout=15000);frame=page.frame_locator('.engine-overlay iframe');frame.locator('#battle').wait_for(state='attached',timeout=15000);check('Expedition engine loads',True)
  check('No page exceptions',not errors);(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));browser.close()
finally:server.terminate();server.wait(timeout=5)
