// V37_RUNTIME_BEGIN
// V37 — lot Éléments : ET-053 aura de Givre, ET-054 affichage des charges de poison, ET-055 chaînes encadrées, ET-056 Orage toxique.
const R37=window.ElementalRules37;
function v37Stats(){if(!game)return null;if(!game.v37Stats)game.v37Stats={auraSlowed:0,auraBoss:0,chainsClamped:0,toxicCharges:0,maxPoisonStacks:0};return game.v37Stats;}

// ---- ET-055 : toute chaîne (famille Foudre, Ricochets, surcharge) passe par les plafonds communs avant l'attaque.
{const old=augPlan;augPlan=function(plan){const r=old(plan);if(r&&r.chain){const c=R37.clampChain(r.chain);if(c.max_targets!==r.chain.max_targets||c.bounce_damage_multiplier!==r.chain.bounce_damage_multiplier||c.jump_range_board_width!==r.chain.jump_range_board_width){const st=v37Stats();if(st)st.chainsClamped++;}return {...r,chain:c};}return r;};}

// ---- ET-053 : aura de ralentissement des gardiens Givre (élément « ice ») ; la plus forte aura s'applique, jamais la somme.
function v37Auras(){if(!game||!R37.FROST_AURA.enabled)return [];const out=[];game.board.forEach((u,i)=>{if(!u||u.hp===0||ELEMENTS.type(u.type)!=='ice')return;const a=R37.frostAura(u.rank),p=SLOTS[i];if(p)out.push({x:p.x,y:p.y,radius:a.radius,slow:a.slow,i});});return out;}
{const old=updateBattle;updateBattle=function(dt){const r=old(dt);if(!game||!game.waveActive||game.finished||!chaosActive())return r;const auras=v37Auras();if(!auras.length)return r;const st=v37Stats();
 for(const e of game.enemies){if(e.hp<=0||e.reached)continue;const imm=ELEMENTS.immune(e),s=R37.auraSlowFor(e,auras,imm);if(s>0){const before=e.slowTime||0;applySlow(e,s,R37.FROST_AURA.linger);if(before<=0){st.auraSlowed++;if(imm)st.auraBoss++;}}}
 return r;};}
const v37AuraLayer=document.createElement('div');v37AuraLayer.id='frost-aura37';v37AuraLayer.setAttribute('aria-hidden','true');fx.before(v37AuraLayer);let v37AuraKey='';
function v37PaintAuras(){const auras=game&&chaosActive()?v37Auras():[],key=auras.map(a=>a.i+':'+a.radius).join(',');if(key===v37AuraKey)return;v37AuraKey=key;
 v37AuraLayer.innerHTML=auras.map(a=>'<i class="frost-aura37" style="left:'+a.x/W*100+'%;top:'+a.y/H*100+'%;width:'+2*a.radius/W*100+'%;height:'+2*a.radius/H*100+'%"></i>').join('');}
{const old=redraw;redraw=function(...a){const r=old(...a);v37PaintAuras();return r;};}

// ---- ET-054 : nombre de charges de poison visible sur l'ennemi (petit badge, seulement à partir de 2 charges).
{const old=renderElementStates;renderElementStates=function(){old();if(!game)return;const st=v37Stats();for(const e of game.enemies){const n=e.poison?.stacks||0;if(n>st.maxPoisonStacks)st.maxPoisonStacks=n;const node=enemyLayer.querySelector('[data-eid="'+e.id+'"]');if(!node)continue;let b=node.querySelector('.poison37');
 if(n>=2&&e.hp>0){if(!b){b=document.createElement('i');b.className='poison37';node.appendChild(b);}const t='×'+n;if(b.textContent!==t)b.textContent=t;}else if(b)b.remove();}};}

// ---- ET-056 : Orage toxique (Foudre + Sylve) : chaque impact d'attaque d'un gardien Foudre pose une charge de poison.
{const old=chaosAfterHit;chaosAfterHit=function(hit){const r=old(hit),src=f30Source;
 if(hit?.enemy&&hit.enemy.hp>0&&src?.kind==='attack'&&src.u&&f30Is(src.u,'foudre')&&f31Active('toxic-storm')){const cfg=f31Cfg('toxic-storm'),u=src.u,key=game.clock+'|'+hit.projectile;
  if(u.v37Chain?.key!==key)u.v37Chain={key,n:0};
  if(u.v37Chain.n<cfg.maxChargesPerChain){const dps=R37.toxicDps(hit.damage,cfg,ELEMENTS.immune(hit.enemy));if(dps>0&&ELEMENTS.poison(hit.enemy,dps,cfg.ttl,2)){u.v37Chain.n++;const st=v37Stats();st.toxicCharges++;const fs=f31Stat('toxic-storm');fs.triggers++;fs.targets++;
   if(f31FxOk()){f30Node('v37-toxic-hit',{x:hit.enemy.x,y:hit.enemy.y},420,1);}}}}
 return r;};}
window.ElementalV37={rules:R37,auras:()=>v37Auras(),stats:()=>game?.v37Stats||null};
// V37_RUNTIME_END
