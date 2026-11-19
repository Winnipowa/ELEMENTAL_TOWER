// CLEAN_FX_BEGIN
const FX_LIMIT=32,fxHits=new Map();let fxLastLabel=-10;
function cleanFxAllowed(){return !document.documentElement.classList.contains('reduce-motion')&&!ART_REDUCED&&fx.childElementCount<FX_LIMIT;}
function cleanFxNode(cls,p,color,life=300){if(!cleanFxAllowed())return null;const el=document.createElement('i');el.className='clean-fx '+cls;el.style.left=p.x/W*100+'%';el.style.top=p.y/H*100+'%';el.style.setProperty('--fx-color',color||'#a4e8ff');el.setAttribute('aria-hidden','true');fx.appendChild(el);setTimeout(()=>el.remove(),life);return el;}
function cleanImpact(p,color,strong=false){if(!game||!cleanFxAllowed())return null;const key=Math.round(p.x/12)+':'+Math.round(p.y/12),time=game.clock||0;if(time-(fxHits.get(key)??-10)<.09)return null;fxHits.set(key,time);if(fxHits.size>128)fxHits.delete(fxHits.keys().next().value);return cleanFxNode(strong?'clean-impact skill':'clean-impact',p,color,strong?420:230);}
function cleanShot(a,b,color,chain=false){const el=cleanFxNode(chain?'clean-chain':'clean-projectile',a,color,chain?190:240);if(!el)return;const activeGame=game,dx=(b.x-a.x)/W*zone.clientWidth,dy=(b.y-a.y)/H*zone.clientHeight;el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');el.style.setProperty('--distance',Math.hypot(dx,dy)+'px');if(!chain)setTimeout(()=>{if(game===activeGame)cleanImpact(b,color);},140);}
shot=cleanShot;artShot=function(type,a,b,color,chain){cleanShot(a,b,color||UNITS[type]?.color,chain);};
hitSpark=(p,color)=>cleanImpact(p,color);ripple=(p,color,big)=>cleanImpact(p,color,!!big);boltStrike=(p,color)=>cleanImpact(p,color,true);
artImpact=(key,p)=>cleanImpact(p,'#b9e9ff');artSkill=function(type,slot,targets){cleanImpact(slot,UNITS[type]?.color,true);targets.slice(0,2).forEach(p=>cleanImpact(p,UNITS[type]?.color,true));};
artSprite=function(cls,key,p,size,life,force){return cleanImpact(p,cls.includes('rankup')?'#ffe19a':'#a8dfff',cls.includes('skill')||force);};
skillLabel=function(p,label){if(!game||!cleanFxAllowed()||game.clock-fxLastLabel<.8)return;fxLastLabel=game.clock;const el=cleanFxNode('clean-label',p,'#fff0bd',700);if(el)el.textContent=label;};
{const original=effect;effect=function(content,p){if(game?.waveActive&&(content==='✦'||content==='✧'))return;return cleanImpact(p,content==='✕'?'#ff9da9':'#ffe5a4');};}
{const original=newGame;newGame=function(...args){fxHits.clear();fxLastLabel=-10;return original(...args);};}
{const original=updateBattle;updateBattle=function(dt){original(dt);if(document.documentElement.classList.contains('reduce-motion')||ART_REDUCED)fx.replaceChildren();else while(fx.childElementCount>FX_LIMIT)fx.firstElementChild.remove();};}
// CLEAN_FX_END
