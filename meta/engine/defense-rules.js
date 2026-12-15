/* Experimental defense rules, shared by runtime and tests. */
(()=>{'use strict';
const SLOTS={power:{icon:'◆',name:'Puissance',text:'+10 % de dégâts',value:.1},haste:{icon:'»',name:'Cadence',text:'+10 % de cadence',value:.1},range:{icon:'⌖',name:'Portée',text:'+10 % de portée',value:.1},vitality:{icon:'♥',name:'Vitalité',text:'+15 % de PV max',value:.15},gold:{icon:'✦',name:'Revenu',text:'+1 or par vague si occupé',value:1},luck:{icon:'◇',name:'Chance',text:'+1 niveau de boutique si occupé',value:1},mend:{icon:'✚',name:'Régénération',text:'Rend 5 % des PV max toutes les 4 s',value:.05},ward:{icon:'⬡',name:'Protection',text:'Bouclier de 8 % des PV max toutes les 4 s',value:.08}};
const SHIELD_CAP=1;
const SUPPORT={corail:{shield:.28},bastion:{shield:.22},aegis:{shield:.26},mousse:{heal:.09,nexus:1},nema:{heal:.06,nexus:1},mira:{gold:3},sylvar:{heal:.12,nexus:2},elya:{luck:1}};
function slots(seed,count=8){const a=Object.keys(SLOTS),r=ElementalChaos.rng(seed^0x6d2b79f5);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return Array.from({length:count},(_,i)=>a[i%a.length]);}
const RANK_KINDS={pyra:'dot',flocon:'control',cristal:'control',cirrus:'control',helia:'dot',cendre:'dot',ronce:'dot',corail:'tank',givre:'control',alize:'control',bastion:'tank',aegis:'tank',mousse:'heal',nema:'heal',sylvar:'heal',fougri:'dot',solis:'dot',volt:'speed',raika:'speed',vigie:'speed',brume:'control',noctis:'control',zephyr:'control',mira:'gold',elya:'luck'};
function rankBonus(u){const kind=RANK_KINDS[u.type]||'damage',active=u.rank===5;return {kind,hp:active?(kind==='tank'?1.65:1.35):1,damage:active?(kind==='damage'?1.6:1.35):1,speed:active?(kind==='speed'?1.5:1.25):1,dot:active&&kind==='dot'?1.6:1,heal:active&&kind==='heal'?1.45:1,shield:active&&kind==='tank'?1.4:1,control:active&&kind==='control'?1.35:1,gold:active&&kind==='gold'?4/3:1,goldFlat:active&&kind==='luck'?4:0};}
function rankText(id){const kind=RANK_KINDS[id]||'damage',base='5★ : attaques et sorts +'+(kind==='damage'?60:35)+' %, cadence +'+(kind==='speed'?50:25)+' %, PV +'+(kind==='tank'?65:35)+' %.';return base+({tank:' Boucliers +40 %.',dot:' Poison et brûlure +60 %.',heal:' Soins +45 %.',control:' Contrôles +35 %.',gold:' Mira génère 20 or par vague.',luck:' Élya génère aussi 4 or par vague.'}[kind]||'');}
function maxHp(unit,slot){return Math.round((unit.type==='bastion'?620:unit.type==='aegis'?700:unit.type==='corail'?660:unit.type==='givre'?420:unit.type==='ronce'?440:unit.type==='pyra'?430:unit.type==='cirrus'||unit.type==='cristal'?420:['solis','fougri','nyx','brume','cendre'].includes(unit.type)?280:200)*1.6**(unit.rank-1)*(slot==='vitality'?1.15:1)*rankBonus(unit).hp);}
function damage(unit,amount,slot){const cap=maxHp(unit,slot);unit.hp=Math.min(cap,unit.hp??cap);unit.shield=Math.min(cap*SHIELD_CAP,unit.shield||0);const absorbed=Math.min(unit.shield,amount);unit.shield-=absorbed;if(unit.spawnShield)unit.spawnShield.remaining=Math.max(0,unit.spawnShield.remaining-absorbed);unit.hp=Math.max(0,unit.hp-(amount-absorbed));return unit.hp<=0;}
function heal(unit,fraction,slot){const cap=maxHp(unit,slot);unit.hp=Math.min(cap,(unit.hp??cap)+cap*fraction);}
function shield(unit,fraction,slot){const cap=maxHp(unit,slot);unit.shield=Math.min(cap*SHIELD_CAP,(unit.shield||0)+cap*fraction);}
function economy(board,bonuses){return board.reduce((r,u,i)=>{if(u){r.gold+=Math.round((SUPPORT[u.type]?.gold||0)*u.rank*rankBonus(u).gold)+rankBonus(u).goldFlat+(bonuses[i]==='gold'?1:0);r.luck+=(SUPPORT[u.type]?.luck||0)+(bonuses[i]==='luck'?1:0);}return r;},{gold:0,luck:0});}
function rejoin(path,e){const start=e.siegeReturn||e;let best=null;for(let i=Math.max(0,start.segment||0);i<path.length-1;i++){const a=path[i],b=path[i+1],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;if(!len)continue;const t=Math.max(i===(start.segment||0)?(start.progress||0):0,Math.min(1,((e.x-a.x)*dx+(e.y-a.y)*dy)/len)),x=a.x+t*dx,y=a.y+t*dy,d=Math.hypot(e.x-x,e.y-y);if(!best||d<best.distance)best={x,y,segment:i,progress:t,distance:d};}return best||{x:path[0].x,y:path[0].y,segment:0,progress:0};}
const SUPPORT_RADIUS=150;
function supportTargets(board,positions,sourceIndex){const p=positions[sourceIndex];if(!p)return [];return board.flatMap((u,i)=>u&&u.hp!==0&&positions[i]&&Math.hypot(positions[i].x-p.x,positions[i].y-p.y)<=SUPPORT_RADIUS?[i]:[]);}
function supportText(id){const s=SUPPORT[id]||{};return [s.heal?'À chaque compétence (100 mana) : soigne toutes les tourelles dans un rayon de 150, y compris soi-même, de '+Math.round(s.heal*100)+' % de leurs PV max ; Nexus +'+s.nexus+' PV, quelle que soit la distance.':'',s.shield?'À chaque compétence (100 mana) : bouclier de '+Math.round(s.shield*100)+' % des PV max sur les tourelles dans un rayon de 150, y compris soi-même ; se cumule avec les autres boucliers, jusqu’à 100 % des PV max.':'',s.gold?'Fin de vague : +'+s.gold+' or × rang.':'',s.luck?'Si déployé : +1 niveau de boutique, donc de meilleures chances de rareté.':''].filter(Boolean).join(' ');}
const METRIC_KEYS=['damageDealt','goldEarned','goldSpent','supportGold','towersHealed','nexusHealed','shieldGranted','skillsCast','augmentsBought','kills','fusions','highestRank','towersLost','goldRemaining','bossKills349','combatGold349','bestGold349','explosions','bounces','echoes'];
function emptyMetrics(){return Object.fromEntries(METRIC_KEYS.map(k=>[k,0]));}
function metrics(value){if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Statistiques invalides');const out=emptyMetrics();for(const k of METRIC_KEYS){if(value[k]!==undefined){if(!Number.isFinite(value[k])||value[k]<0||value[k]>1e18)throw Error('Statistique invalide : '+k);out[k]=value[k];}}return out;}
function forgeCost(n){if(!Number.isInteger(n)||n<0||n>1000)throw Error('Achats de forge invalides');return 120+80*n+20*n*n;}
function augmentSummary(id,selected=[],choose=true){const C=ElementalChaos,n=(C.counts(selected)[id]||0)+(choose?1:0),m=C.mods(choose?[...selected,id]:selected),pct=v=>Math.round(v*100),seconds=v=>Number(v.toFixed(1)).toLocaleString('fr-FR');return {
 emblem:'2 points à répartir : +2 dans une famille ou +1 dans deux · même sans gardien',
 'gale-force':'Recul du vent +'+Math.min(75,25*n)+' %',
 wildfire:'Poison et brûlure : dégâts continus +'+Math.min(60,20*n)+' %',
 prism:'Projectiles +'+Math.min(5,n)+' · dégâts par projectile ×'+Math.pow(.8,Math.min(5,n)).toFixed(2).replace('.',','),
 relay:'Rebonds : '+(m.chain?.max_targets||0)+' cibles · 78 % des dégâts par saut',
 frost:'Ralentissement 30 % pendant '+seconds(m.slow?.duration_seconds||0)+' s',
 shatter:'Dégâts contre les ennemis ralentis +'+pct(m.shatter)+' %',
 detonate:'Explosion : '+pct(m.explosion)+' % des PV max · boss : 3 % max',
 mana:'Mana +'+m.mana+' par cycle · plafond total 18',
 'echo-skill':'Deuxième frappe de compétence : '+pct(m.echo)+' % des dégâts',
 overdrive:'Vitesse d’attaque des tourelles +'+pct(m.speed-1)+' %',
 reach:'Portée des tourelles +'+pct(m.range-1)+' %',
 forge:'Une copie 1★ toutes les '+m.forge+' fusion'+(m.forge>1?'s':''),
 fortune:'Par vague : +'+m.gold+' or et '+m.rerolls+' relance'+(m.rerolls>1?'s':'')+' gratuite'+(m.rerolls>1?'s':'')+' (8 en réserve max.)',
 power:'Dégâts des attaques et compétences +'+(20*n)+' %',
 bounty:'Nexus : +'+Math.min(100,5*n)+' PV par vague'
 }[id]||(globalThis.ElementalFusions31?.BY_ID[id]?globalThis.ElementalFusions31.BY_ID[id].caps:'');}
// Au maximum cinq assaillants occupent des positions distinctes autour d’une tour.
const SIEGE=Object.freeze({attackers:5,stop:24,stopStep:5,waitStop:36,waitStep:7,waitMax:65});
// Taux de test aux vagues 1, 40, 50, 60, 70 et 80, puis pression V36.
function siegeAttackers(wave){
  return Math.min(SIEGE.attackers, 2 + Math.floor(Math.max(0, wave - 40) / 10));
}
function siegeMultiplier(wave){
  if (wave <= 1) return 0.5;
  if (wave < 40) return 0.5 + (wave - 1) / 390;
  return Math.min(1, (wave + 20) / 100);
}
globalThis.ElementalDefense=Object.freeze({SIEGE,siegeAttackers,siegeMultiplier,SHIELD_CAP,SLOTS,SUPPORT,RANK_KINDS,rankBonus,rankText,rejoin,SUPPORT_RADIUS,supportTargets,slots,maxHp,damage,heal,shield,economy,supportText,METRIC_KEYS,emptyMetrics,metrics,forgeCost,augmentSummary});
})();
