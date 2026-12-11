"""Real combat engine, DOM clicks, local CSS/JS inlined; no HTTP or external images."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os
root=Path(__file__).resolve().parents[1];eng=root/'meta/engine';out=root/'docs/v0348';out.mkdir(parents=True,exist_ok=True)
html=(eng/'elemental-tower.html').read_text();html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (eng/m[1]).read_text()+'</script>',html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (eng/m[1]).read_text()+'</style>',html);html=html.replace('<head>','<head><script>const mem=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}});</script>',1)
SETUP='''({gold=1757,active=false,where='bench',rank=1,targetRank=2,secondRank=1,free=false}={})=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:342,sessionId:'ui342'});const s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.prep=999;s.waveActive=active;s.gold=gold;s.board=['volt','bastion','aqua','orage','mousse','luma','solis','ombre'].map(id=>d.newUnit(id,3));s.bench=['cristal','cristal','flocon','flocon','fougri','nocturne','nocturne','nocturne'].map((id,i)=>d.newUnit(id,i<2?targetRank:2));if(where==='board'){s.bench[0]=d.newUnit('flocon',2);s.bench[1]=d.newUnit('flocon',2);s.board[0]=d.newUnit('cristal',targetRank);}if(where==='none'){s.bench[0]=d.newUnit('flocon',2);s.bench[1]=d.newUnit('flocon',2);}if(free)s.bench[7]=null;s.offers=['orage','ombre','zephyr','cristal','cristal'];s.offerRanks=[1,1,1,rank,secondRank];d.redraw();d.updateHUD();d.layoutStage();return {gold:s.gold,plan:ElementalV342.pairPlan(3),enabled:!document.querySelector('[data-buy="3"]').disabled,price:document.querySelector('[data-buy="3"] .offer-price').textContent};}'''
checks=[];errors=[]
def passed(x):checks.append(x);print(x,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'],headless=True)
 page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='domcontentloaded');page.wait_for_function('window.ElementalTowerDebug && window.ElementalV342')
 # Emblem acquisition and actual confirmation with absent Givre / Souffle.
 for w,h in [(320,568),(390,844),(430,932)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate(SETUP,{})
  page.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;s.chaosAugments=s.chaosAugments.filter(x=>x!=='emblem');s.augmentPending={afterWave:s.wave,ids:['emblem','power','reach']};d.renderAugmentModal();document.getElementById('augmentModal').classList.remove('hidden');}""")
  page.locator('[data-aug="emblem"]').click(timeout=5000);assert page.locator('[data-emblem342]').count()==9
  assert page.locator('#emblem342-confirm').is_disabled()
  page.locator('[data-emblem342="givre"]').click(timeout=4000)
  assert '0 → 1' in page.locator('[data-emblem342="givre"]').inner_text();assert page.locator('#emblem342-confirm').is_disabled()
  page.locator('[data-emblem342="souffle"]').click(timeout=4000);assert page.locator('#emblem342-confirm').is_enabled()
  if w==320:
   page.locator('#emblem342-reset').click();assert page.locator('#emblem342-confirm').is_disabled();page.locator('[data-emblem342="givre"]').click();page.locator('[data-emblem342="souffle"]').click()
  if w==430:
   page.locator('#emblem342-reset').click();page.locator('[data-emblem342="givre"]').click();page.locator('[data-emblem342="givre"]').click();assert '0 → 2' in page.locator('[data-emblem342="givre"]').inner_text()
  assert page.evaluate("""()=>{const b=document.getElementById('augmentBody'),r=[...b.querySelectorAll('.emblem342-grid button')].map(e=>e.getBoundingClientRect());return b.scrollWidth<=b.clientWidth+1&&r.every((a,i)=>r.slice(i+1).every(c=>Math.min(a.right,c.right)<=Math.max(a.left,c.left)+1||Math.min(a.bottom,c.bottom)<=Math.max(a.top,c.top)+1))}""")
  if w==390:page.screenshot(path=str(out/'embleme-390.png'))
  page.locator('#emblem342-confirm').click(timeout=4000)
  r=page.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state,sy=d.currentSynergies();return {points:s.emblem30,pending:s.augmentPending,counts:sy.family_counts,active:sy.active,save:d.chaosSnapshot()?.emblem30}}""")
  print('emblem',w,r,flush=True);assert r['pending'] is None and r['save']==r['points'];assert r['counts']['givre']==(2 if w==430 else 1);assert r['counts']['souffle']==(0 if w==430 else 1)
  page.locator('#toggle-families344').click(timeout=4000) if page.locator('#toggle-families344').get_attribute('aria-expanded')=='false' else None
  assert page.locator('[data-defense-trait="givre"]').is_visible();assert f"{r['counts']['givre']}/4" in page.locator('[data-defense-trait="givre"]').inner_text()
  passed(f'Emblème {w}×{h} : acquisition, 2 points, compteur famille absente, confirmation, snapshot, grille sans chevauchement')
  # Verify removal of all real guardians does not remove virtual points.
  assert page.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;const n=d.currentSynergies().family_counts.givre;s.board.fill(null);d.redraw();return d.currentSynergies().family_counts.givre===n}""")
  passed(f'Emblème {w} : points conservés sans gardien')
 # Real gold reward triggers and CSS presentation
 for w,h in [(320,568),(390,844),(430,932)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate(SETUP,{})
  result=page.evaluate("""()=>{const d=ElementalTowerDebug,s=d.state;document.getElementById('augmentModal').classList.add('hidden');s.augmentPending=null;s.board.fill(null);s.waveActive=true;s.spawn=[{at:99999,kind:'raider'}];s.spawnElapsed=0;const before=s.gold;for(const [x,y,award] of [[0,0,11],[360,0,123],[0,600,17],[360,600,19]]){d.spawnEnemy('raider');Object.assign(s.enemies.at(-1),{x,y,hp:0,award});}d.updateBattle(0);return {delta:s.gold-before,values:[...document.querySelectorAll('.gold-gain342')].map(n=>Number(n.dataset.gold))};}""");assert result['delta']==170 and sorted(result['values'])==[11,17,19,123],result
  assert page.evaluate("""()=>{const nodes=[...document.querySelectorAll('.gold-gain342')],r=document.getElementById('gold-feedback342').getBoundingClientRect();return nodes.length===4&&nodes.every(n=>{const s=getComputedStyle(n),b=n.getBoundingClientRect();return s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.borderTopWidth==='0px'&&b.top>=r.top-.5&&b.bottom<=r.bottom+.5&&b.left>=r.left-.5&&b.right<=r.right+.5})}""")
  if w==390:page.screenshot(path=str(out/'gold-390.png'))
  passed(f'Gains or {w}×{h} : sans fond ni bordure, montant exact et non coupé')
 assert not errors,errors;passed('Aucune exception JavaScript');b.close()
(out/'browser-results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'Moteur réel, JS/CSS intégrés, images externes bloquées'},ensure_ascii=False,indent=2));print(len(checks),'checks passed')
