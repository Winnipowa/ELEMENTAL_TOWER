"""Isolated Chromium smoke/logic tests. No network, inlined local JS/CSS, assets not loaded.
Run: python tests/v34-inline-browser.py --out audit/v34-browser.json [--baseline ZIP]
Requires Python playwright and a locally installed Chromium (CHROMIUM_EXECUTABLE).
"""
from pathlib import Path
import argparse, json, re, os, zipfile, posixpath, math, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
def fixture(z=None):
 if z:
  archive=zipfile.ZipFile(z);prefix=archive.namelist()[0].rstrip('/')+'/'
  read=lambda path:archive.read(prefix+posixpath.normpath(path)).decode('utf-8')
 else: read=lambda path:(ROOT/path).read_text()
 base='meta/engine/';html=read(base+'elemental-tower.html')
 html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+read(base+m[1])+'</script>',html)
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+read(base+m[1])+'</style>',html)
 return html.replace('<head>','<head><script>const mem=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)}});let rngState=34;Math.random=()=>{rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296};</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'],headless=True);page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.set_content(fixture(),wait_until='domcontentloaded');page.wait_for_function('window.ElementalV344');res=page.evaluate("""()=>{const d=ElementalTowerDebug,V=ElementalV344;const chapters=[];for(const id of [1,2,3,4]){d.newGame('story',{seed:344,chapter:id});const c=ET344.chapter(id);chapters.push({id,actual:V.waves(),lastBoss:V.spawns(c.waves).some(e=>e.kind==='boss'),bossWaves:Array.from({length:c.waves},(_,i)=>i+1).filter(w=>V.spawns(w).some(e=>e.kind==='boss'))});}d.newGame('endless',{seed:344});const s=d.state;s.wave=99;d.spawnEnemy('normal');const e=s.enemies.at(-1);e.hp=e.maxHp=10000;V.damage(e,100);const first=10000-e.hp;const i=Math.floor(d.PATH.length*.65);e.segment=i;e.progress=0;const p=d.pathFraction(e),before=e.hp;V.damage(e,100);const mid=before-e.hp;e.segment=0;e.progress=0;const hp=e.hp;V.damage(e,100);return {chapters,first,mid,p,recoil:hp-e.hp};}""");print(res,flush=True);assert [c['actual'] for c in res['chapters']]==[12,18,24,30] and all(c['lastBoss'] for c in res['chapters']);assert abs(res['first']-6)<.001 and res['p']>.5 and abs(res['mid']-100)<.001 and abs(res['recoil']-100)<.001;Path(ROOT/'docs/v0344/engine-rules.json').write_text(json.dumps(res,indent=2));b.close()
