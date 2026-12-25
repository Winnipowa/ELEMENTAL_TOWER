// V43UI_RUNTIME_BEGIN
// V43 — composants communs des fenêtres de combat et effets peints des trois sorts. Purement visuel : aucune règle de jeu ici.
const ICO43={play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',crown:'<path d="M4 8l4.200 3.800L12 5l3.800 6.800L20 8l-1.800 10H5.800z"/>',bag:'<path d="M6 8h12l1 12H5z"/><path d="M9 8a3 3 0 0 1 6 0"/>'};
function ico43(name){return '<svg class="ico43" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICO43[name]||'<use href="#ico-'+name+'"/>')+'</svg>';}
/** Ligne d'achat : illustration, nom, effet court, prix. Toute la ligne se touche. */
function row43({id='',attr='',icon='',art=false,name,sub='',tag='',price='',kind='x',off=false}){return '<button type="button" class="row43'+(art?' art43':'')+'" '+(id?'id="'+id+'" ':'')+attr+(off?' disabled':'')+'><i>'+icon+(tag?'<u>'+tag+'</u>':'')+'</i><span><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><em class="k43-'+kind+'">'+price+'</em></button>';}

// ---- Sorts : textures peintes par carte, chargées quand le sort devient utile, jamais au lancement.
const ART43='../art/engine/spells/',BOARD43=boardDefinition.id,CARD43=document.createElement('div');CARD43.id='cast43';CARD43.setAttribute('role','status');CARD43.setAttribute('aria-live','polite');$('battleZone').append(CARD43);
const ICE43=document.createElement('div');ICE43.id='glace43';ICE43.setAttribute('aria-hidden','true');f30Ground.before(ICE43);
const RIM43=document.createElement('div');RIM43.id='givre43';RIM43.setAttribute('aria-hidden','true');$('battleZone').append(RIM43);
const AEG43=document.createElement('div');AEG43.id='nexus43';AEG43.setAttribute('aria-hidden','true');$('stage').append(AEG43);
const loaded43=new Map();
function spellPreload43(id){if(loaded43.has(id))return;const files=id==='lava'?[0,1,2].map(i=>'lave-'+BOARD43+'-'+i):id==='frost'?['glace-'+BOARD43,'givre-cadre']:[];
 loaded43.set(id,files.map(f=>{const i=new Image();i.src=ART43+f+'.webp';i.decode?.().catch(()=>{});return i;}));if(id==='frost')v31Sheet('frost','full');if(id==='aegis'){v31Sheet('mend','full');const i=new Image();i.src='../art/engine/vfx_skills_sunflare_beam.webp';loaded43.get(id).push(i);}}
{const old=spellPaint40;spellPaint40=function(...a){if(game?.spells40)for(const id in game.spells40)if(game.spells40[id].charges>0)spellPreload43(id);return old(...a);};}
/** Nom du sort : apparaît brièvement au centre, avec son médaillon. */
let cardTimer43=0;function cast43(s){CARD43.innerHTML='<i>'+SPELL_ART42[s.id]+'</i><b>'+s.name+'</b>';CARD43.className='';void CARD43.offsetWidth;CARD43.className='on c43-'+s.id;clearTimeout(cardTimer43);cardTimer43=setTimeout(()=>{CARD43.className='';CARD43.replaceChildren();},1500);}
// Lave : la coulée descend du portail vers le Nexus. Trois états de la même coulée se fondent l'un dans l'autre (opacité seule,
// donc sans recalcul de la page) ; des braises montent du chemin.
function lavaShow43(){spellPreload43('lava');const n=PATH.length;let h='';for(let i=0;i<3;i++)h+='<img src="'+ART43+'lave-'+BOARD43+'-'+i+'.webp" alt="" style="--i:'+i+'">';
 for(let i=0;i<16;i++){const p=PATH[Math.min(n-1,Math.round((i+.5)/16*n))];h+='<b style="left:'+(p.x/W*100+(i%3-1)*2).toFixed(1)+'%;top:'+(p.y/H*100).toFixed(1)+'%;--d:'+(i*.37%1.9).toFixed(2)+'s;--x:'+((i*7)%19-9)+'px"></b>';}lavaLayer40.innerHTML=h;}
// Gel : le chemin se prend en glace depuis le Nexus, un cristal éclate sur chaque ennemi, le givre gagne les bords de l'écran.
let ice43=0;function frostShow43(s){spellPreload43('frost');ice43=(game.clock||0)+s.freeze+s.slow;ICE43.innerHTML='<img src="'+ART43+'glace-'+BOARD43+'.webp" alt="">';ICE43.className='on';RIM43.className='on';
 game.enemies.filter(e=>e.hp>0&&!e.reached).slice(0,10).forEach((e,i)=>v31Play('frost',{x:e.x,y:e.y-8},null,{delay:.05*i,scale:e.kind==='boss'?1.25:.8,noCharge:true}));}
{const old=updateBattle;updateBattle=function(...a){const r=old(...a);if(ice43&&(!game||!game.waveActive||game.finished||game.clock>=ice43))iceOff43();else if(ice43&&game.clock>=ice43-C40.SPELLS.frost.slow&&!ICE43.classList.contains('melt')){ICE43.classList.add('melt');RIM43.classList.add('melt');}return r;};}
function iceOff43(){ice43=0;ICE43.className='';RIM43.className='';}
// Souffle du Nexus : un pilier d'or s'élève du Nexus, l'onde part vers chaque gardien, qui s'épanouit à son passage.
let aegis43=0;function aegisShow43(){spellPreload43('aegis');const n=boardDefinition.nexus;AEG43.style.left=n.x/W*100+'%';AEG43.style.top=n.y/H*100+'%';AEG43.innerHTML='<img src="../art/engine/vfx_skills_sunflare_beam.webp" alt=""><s></s><s></s>';AEG43.className='';void AEG43.offsetWidth;AEG43.className='on';clearTimeout(aegis43);aegis43=setTimeout(()=>{AEG43.className='';AEG43.replaceChildren();},1700);
 game.board.map((u,i)=>u&&{s:SLOTS[i],d:Math.hypot(SLOTS[i].x-n.x,SLOTS[i].y-n.y)}).filter(Boolean).sort((a,b)=>a.d-b.d).slice(0,10).forEach(({s,d})=>{v31Link({x:n.x,y:n.y-24},v31Body(s),'#ffe39a',{delay:.12+d/900,dur:.55});v31Play('mend',{x:s.x,y:s.y+4},null,{delay:.3+d/700,scale:.8,noCharge:true});});}
{const old=newGame;newGame=function(...a){iceOff43();clearTimeout(aegis43);AEG43.className='';AEG43.replaceChildren();CARD43.className='';CARD43.replaceChildren();return old(...a);};}

// ---- Fenêtres : une seule façon de fermer, en bas. Les croix du haut disparaissent (Échap et l'appui sur le fond restent).
$('forgeClose43')?.remove();for(const id of ['familyModal','sanctuaryModal','ficheModal'])$(id).addEventListener('click',e=>{if(e.target===$(id))$(id).querySelector('footer button')?.click();});
modal344.addEventListener('click',e=>{if(e.target===modal344)($('cancel-boost344')||$('close42'))?.click();});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||modal344.classList.contains('hidden'))return;const b=$('cancel-boost344')||$('close42');if(b){e.preventDefault();b.click();}});
window.ElementalUi43={cast:cast43,preload:spellPreload43,get frozen(){return !!ice43;}};
// V43UI_RUNTIME_END
