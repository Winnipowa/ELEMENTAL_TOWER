"""Isolated Chromium smoke/logic tests. No network, inlined local JS/CSS, assets not loaded.
Run: python tests/v34-inline-browser.py --out audit/v34-browser.json [--baseline ZIP]
Requires Python playwright and a locally installed Chromium (CHROMIUM_EXECUTABLE).
"""
from pathlib import Path
import argparse, json, re, os, zipfile, posixpath, math, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--out',default=str(ROOT/'audit/v34-browser.json'));parser.add_argument('--baseline');args=parser.parse_args()
WAVES=[40,65,99,125,150]
BOARDS={'legendary':['noctis','elya','sylvar','tempest','lyra','cendre','corail','nocturne'],'typical':['volt','bastion','aqua','orage','mousse','luma','solis','ombre']}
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
SIM='''({w,board,seed,augs})=>{rngState=seed;const d=ElementalTowerDebug,D=ElementalDiag33;D.enable();d.newGame('endless',{seed,sessionId:'perf-'+seed});if(d.state.augmentPending)d.chooseAugment(d.state.augmentPending.ids[0]);if(d.state.augmentPending?.kind==='emblem30')d.chooseAugment(['givre','givre']);const s=d.state;Object.assign(s,{gold:0,prep:0,wave:w-1,completedWaves:w-1,life:100,chaosAugments:augs.slice()});s.board=board.map(id=>d.newUnit(id,5));s.bench.fill(null);d.redraw();D.reset();d.startWave();let steps=0,peak=0;const progress=new Map();const t=performance.now();for(;steps<8000&&s.waveActive&&!s.finished;steps++){d.updateBattle(.05);peak=Math.max(peak,s.enemies.length);for(const e of s.enemies)progress.set(e.id,Math.max(progress.get(e.id)||0,d.pathFraction(e)));}return {wave:w,seed,seconds:Math.round(steps*5)/100,wallMs:Math.round(performance.now()-t),peak,life:Math.round(s.life),alive:s.board.filter(u=>u&&(u.hp??1)>0).length,cleared:!s.waveActive&&!s.finished,defeat:s.finished,spawnLeft:s.spawn.length,observed:progress.size,beyond10:[...progress.values()].filter(p=>p>=.1).length,beyond50:[...progress.values()].filter(p=>p>=.5).length};}'''
results={};errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True)
 for version,archive in [('v349',None),('v348',args.baseline)]:
  page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(fixture(archive),wait_until='domcontentloaded');page.wait_for_function('window.ElementalTowerDebug')
  rows=[]
  for name,board in BOARDS.items():
   for w in WAVES:
    r=page.evaluate(SIM,{'w':w,'board':board,'seed':3300+w,'augs':AUGS});r['composition']=name;rows.append(r);print(version,r,flush=True)
  results[version]=rows;page.close()
 b.close()
results['errors']=errors;Path(args.out).write_text(json.dumps(results,indent=2));print(errors,flush=True)
