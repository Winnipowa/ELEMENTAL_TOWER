"""Isolated Chromium smoke/logic tests. No network, inlined local JS/CSS, assets not loaded.
Run: python tests/v34-inline-browser.py --out audit/v34-browser.json [--baseline ZIP]
Requires Python playwright and a locally installed Chromium (CHROMIUM_EXECUTABLE).
"""
from pathlib import Path
import argparse, json, re, os, zipfile, posixpath, math, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--out',default=str(ROOT/'audit/v34-browser.json'));parser.add_argument('--baseline');args=parser.parse_args()
WAVES=[60,80,81,99,100,101,111,150,200]
BOARDS={'legendary':['noctis','elya','sylvar','tempest','lyra','cendre','corail','nocturne'],'typical':['volt','pyra','flocon','aqua','luma','mousse','ombre','raika']}
AUGS=['power','overdrive','mana','prism','relay','reach','frost','shatter']
def fixture(z=None):
 if z:
  archive=zipfile.ZipFile(z);prefix=archive.namelist()[0].rstrip('/')+'/'
  read=lambda path:archive.read(prefix+posixpath.normpath(path)).decode('utf-8')
 else: read=lambda path:(ROOT/path).read_text()
 base='meta/engine/';html=read(base+'elemental-tower.html')
 html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+read(base+m[1])+'</script>',html)
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+read(base+m[1])+'</style>',html)
 return html.replace('<head>','<head><script>const mem=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}});let rngState=34;Math.random=()=>{rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296};</script>',1)
SIM='''({w,board,seed,augs})=>{rngState=seed;const d=ElementalTowerDebug,D=ElementalDiag33;D.enable();d.newGame('endless',{seed,sessionId:'perf-'+seed});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);const s=d.state;Object.assign(s,{gold:0,prep:0,wave:w-1,completedWaves:w-1,life:100,chaosAugments:augs.slice()});s.board=board.map(id=>d.newUnit(id,5));s.bench.fill(null);d.redraw();D.reset();d.startWave();let steps=0,peak=0;const t=performance.now();for(;steps<8000&&s.waveActive&&!s.finished;steps++){d.updateBattle(.05);peak=Math.max(peak,s.enemies.length);}return {wave:w,seed,seconds:Math.round(steps*5)/100,wallMs:Math.round(performance.now()-t),peak,life:Math.round(s.life),alive:s.board.filter(u=>u&&(u.hp??1)>0).length,cleared:!s.waveActive&&!s.finished,defeat:s.finished,spawnLeft:s.spawn.length};}'''
UI='''()=>{const d=ElementalTowerDebug,s0=()=>{d.newGame('endless',{seed:3401,sessionId:'ui34'});const s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.prep=0;s.board.fill(null);s.bench.fill(null);s.offers[0]='bastion';s.gold=10000;return s;};let s=s0(),out={};s.board[0]=d.newUnit('bastion',5);d.redraw();const card=()=>document.querySelector('[data-buy="0"]');out.boardOnlyHighlight=card().classList.contains('owned30');s.bench[0]=d.newUnit('bastion',1);d.redraw();out.reserveHighlight=card().classList.contains('owned30');const u=s.board[0],max=d.DEFENSE.maxHp(u,s.slotBonuses[0]);u.hp=max*.65;u.shield=max*.2;d.updateHUD();ElementalUx32Debug.vitalsSync();let original=document.querySelector('[data-drop="board:0"] .tower-health>b'),mirror=document.querySelector('[data-mirror="0"] .v32-p2');out.shield1={original:original.style.left,mirror:mirror.style.left};u.hp=max*.3;d.updateHUD();ElementalUx32Debug.vitalsSync();out.shield2={original:original.style.left,mirror:mirror.style.left};s.augmentPending={kind:'emblem30',afterWave:0,ids:d.CATALOG.families.map(f=>f.id)};d.renderAugmentModal();out.emblem=[...document.querySelectorAll('[data-emblem342]')].map(b=>{document.getElementById('emblem342-reset').click();b.click();b.click();return {id:b.dataset.emblem342,text:b.innerText,rows:document.querySelectorAll('#emblem342-details .v34-family-line').length};});s.augmentPending=null;document.querySelector('#augmentModal').classList.add('hidden');s.board=['helia','noctis','pyra','flocon','cendre','cristal','solis','brume'].map(id=>d.newUnit(id,3));s.chaosAugments=['thermal-shock'];d.redraw();out.thermal=ElementalV34.augment('thermal-shock');Cond32.open('thermal-shock');out.thermalFiche=document.querySelector('.v34-augment-numbers')?.textContent;Cond32.close();const btn=document.querySelector('[data-defense-trait="braise"]');btn.click();out.family=document.querySelector('#clarity-body').innerText;document.querySelector('#clarity-close').click();s.enemies=[];d.spawnEnemy('normal');const e=s.enemies[0];e.segment=30;e.progress=.6;const a=d.PATH[e.segment],b=d.PATH[e.segment+1];e.x=a.x+(b.x-a.x)*e.progress;e.y=a.y+(b.y-a.y)*e.progress;const before={x:e.x,y:e.y};const moved=d.ELEMENTS.push(e,35,d.PATH,s.clock);d.renderEnemies();const pos=()=>{const n=document.querySelector('[data-eid="'+e.id+'"]');return {x:parseFloat(n.style.left)*3.6,y:parseFloat(n.style.top)*5}};const p0=pos();s.clock+=.11;d.renderEnemies();const p1=pos();s.clock+=.12;d.renderEnemies();const p2=pos();out.push={before,moved,p0,p1,p2,logical:{x:e.x,y:e.y},expired:!e.push34};return out;}'''
results={};errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'],headless=True)
 for version,archive in ([('v34',None)]+([('v33',args.baseline)] if args.baseline else [])):
  page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1);page.route('**/*',lambda route:route.abort());page.on('pageerror',lambda e:errors.append({'version':version,'error':str(e)}));page.set_content(fixture(archive),wait_until='domcontentloaded');page.wait_for_function('window.ElementalTowerDebug',timeout=15000)
  if version=='v34':
   try:
    page.evaluate("""()=>{const d=ElementalTowerDebug;d.newGame('endless',{seed:3401,sessionId:'ui34'});const s=d.state;if(s.augmentPending)d.chooseAugment(s.augmentPending.ids[0]);s.prep=0;s.board.fill(null);s.board[0]=d.newUnit('bastion',5);d.redraw();d.layoutStage()}""")
    page.wait_for_timeout(300)
    ui=page.evaluate(UI);results['ui']=ui;print('UI',json.dumps(ui,ensure_ascii=False)[:2000],flush=True)
    assert not ui['boardOnlyHighlight'] and ui['reserveHighlight']
    assert all(x['original']==x['mirror'] for x in [ui['shield1'],ui['shield2']]) and ui['shield1']!=ui['shield2']
    assert len(ui['emblem'])==9 and all(x['rows']>=2 for x in ui['emblem'])
    assert '200 %' in ui['thermal'] and '260 %' in ui['thermal'] and ui['thermalFiche']==ui['thermal']
    assert '2/3' in ui['family'] and '3/3' in ui['family']
    push=ui['push'];dist=lambda a,b:math.hypot(a['x']-b['x'],a['y']-b['y']);assert push['moved']>0 and dist(push['p0'],push['before'])<.1 and dist(push['p2'],push['logical'])<.1 and push['expired'];assert dist(push['p1'],push['logical'])<dist(push['p0'],push['logical'])
    results['uiPassed']=True
   except Exception as e: results['uiPassed']=False;results['uiError']=str(e);print('UI ERROR',repr(e),flush=True)
  rows=[]
  for name,board in BOARDS.items():
   for w in WAVES:
    r=page.evaluate(SIM,{'w':w,'board':board,'seed':3300+w,'augs':AUGS});r['composition']=name;rows.append(r);print(version,name,r,flush=True)
  results[version]=rows;page.close()
 browser.close()
results['pageErrors']=errors;results['fixture']='local scripts and styles in memory; images and network disabled; isolated waves, not a complete playthrough; 390×844'
Path(args.out).write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n');print('UI passed',results.get('uiPassed'),'page errors',len(errors),flush=True)
