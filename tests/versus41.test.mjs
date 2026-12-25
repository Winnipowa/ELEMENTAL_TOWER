// V41 — règles du duel contre l'IA (meta/engine/versus41.js) et étalonnage de l'IA sur les vraies vagues.
import test from 'node:test';import assert from 'node:assert/strict';import '../meta/engine/versus41.js';import {run} from '../scripts/versus41-calibrate.mjs';
const V=globalThis.ElementalVersus41;
test('V41 : cycle des types — chaque famille bat la suivante, une résistance et une faiblesse par type',()=>{
 assert.equal(V.CYCLE.length,6);for(const t of V.CYCLE){assert.equal(V.resistTo(t),t);assert.notEqual(V.weakTo(t),t);assert.ok(V.CYCLE.includes(V.weakTo(t)));}
 assert.equal(new Set(V.CYCLE.map(V.weakTo)).size,6,'chaque famille est la faiblesse d’un seul type');
 assert.equal(V.weakTo('maree'),'foudre');assert.equal(V.weakTo('foudre'),'sylve');});
test('V41 : multiplicateur selon les familles du gardien',()=>{
 assert.equal(V.multiplier('braise',['braise','aurore']),V.RESIST);assert.equal(V.multiplier('braise',[V.weakTo('braise')]),V.WEAK);
 assert.equal(V.multiplier('braise',['braise',V.weakTo('braise')]),1,'les deux familles : neutre');
 for(const f of ['aurore','crepuscule','echo'])for(const t of V.CYCLE)assert.equal(V.multiplier(t,[f]),1,f+' neutre');
 assert.equal(V.multiplier('inconnu',['braise']),1);assert.equal(V.multiplier('braise',[]),1);});
test('V41.1 : envois — démons du jeu (fragile → boss), coût, déblocage, file limitée, revenu',()=>{
 assert.deepEqual(Object.keys(V.SIZES),['fragile','demon','resistant','saboteur','boss']);
 assert.deepEqual(Object.values(V.SIZES).map(s=>s.base),['fast','normal','tank','raider','boss'],'les démons de base du jeu');
 assert.ok(V.canSend({gold:20,queue:[],wave:0,size:'fragile',type:'braise'}).ok);
 assert.equal(V.canSend({gold:19,queue:[],wave:0,size:'fragile',type:'braise'}).ok,false);
 assert.equal(V.canSend({gold:9999,queue:[],wave:0,size:'boss',type:'braise'}).ok,false,'boss verrouillé au début');
 assert.ok(V.canSend({gold:9999,queue:[],wave:V.SIZES.boss.unlock-1,size:'boss',type:'braise'}).ok);
 assert.equal(V.canSend({gold:9999,queue:Array(V.RULES.maxQueue).fill({size:'fragile',type:'braise'}),wave:5,size:'fragile',type:'braise'}).ok,false);
 assert.equal(V.canSend({gold:999,queue:[],wave:5,size:'fragile',type:'aurore'}).ok,false,'élément hors cycle refusé');
 assert.equal(V.incomeOf([{size:'fragile'},{size:'boss'}]),V.SIZES.fragile.income+V.SIZES.boss.income);
 for(const s of Object.values(V.SIZES))assert.ok(s.cost/s.income>=8&&s.cost/s.income<=14,s.id+' : rentabilisé en 8 à 14 vagues');});
test('V41.1 : plus cher = plus rouge et plus dangereux ; saboteur et boss chers',()=>{const L=Object.values(V.SIZES);
 for(let i=1;i<L.length;i++){assert.ok(L[i].cost>L[i-1].cost);assert.ok(L[i].tint>=L[i-1].tint);}
 assert.ok(V.SIZES.saboteur.cost>=100&&V.SIZES.saboteur.siege);assert.ok(V.SIZES.boss.cost>=3*V.SIZES.saboteur.cost);
 const st=V.sentStats('demon',{hp:100,speed:30,award:3});assert.equal(st.hp,100*V.SIZES.demon.hp);assert.equal(st.leak,V.SIZES.demon.leak);
 assert.equal(V.sentStats('boss',{hp:5000,speed:18,award:9,leak:15}).leak,15,'le boss envoyé fait les dégâts du boss de la vague');});
test('V41.1 : Démon résistant — protège les démons de base, non cumulable',()=>{const base={hp:10},r={hp:10,vs41:{size:'resistant'}};
 assert.equal(V.guardFactor([base]),1);assert.equal(V.guardFactor([base,r]),1-V.GUARD.protection);assert.equal(V.guardFactor([base,r,{...r},{...r}]),1-V.GUARD.protection,'non cumulable');
 assert.equal(V.guardFactor([base,{...r,hp:0}]),1,'mort : plus de protection');
 // Sur le chemin de l'IA : 1 Démon résistant par vague dès la vague 6 fait plus de dégâts que 2 Démons (même coût).
 const g=run({difficulty:'normal',seed:1,incoming:n=>n>=6?[{size:'resistant',type:'braise'}]:[]}).log.at(-1),d=run({difficulty:'normal',seed:1,incoming:n=>n>=6?[{size:'demon',type:'braise'},{size:'demon',type:'braise'}]:[]}).log.at(-1);
 assert.ok(g.n*1000+g.life<d.n*1000+d.life,JSON.stringify([g.life,d.life]));});
test('V41.1 : Saboteur — bloque un gardien de l’IA',()=>{const r=run({difficulty:'normal',seed:2,waves:8}).ai;V.laneStart(r,[{at:0,kind:'raider',hp:1e9,speed:30,leak:1,award:1,type:'braise',size:'saboteur',sent:true}]);
 let jammed=0;for(let i=0;i<400;i++){V.laneStep(r,.05);if(r.board.some(u=>u&&u.jam>0))jammed++;}assert.ok(jammed>0,'au moins un gardien bloqué');});
test('V41 : brouillard — seuls les emplacements proches des monstres envoyés sont révélés, et restent en mémoire',()=>{
 const slots=[{x:0,y:0},{x:100,y:0},{x:300,y:0}],board=[{id:'solis',rank:2,families:['braise']},null,{id:'aqua',rank:1}],fog=V.fogCreate(3);
 V.fogUpdate(fog,board,slots,[{x:10,y:0,r:50}],3);assert.deepEqual([...fog.visible],[0]);assert.equal(fog.seen[0].id,'solis');assert.equal(fog.seen[0].wave,3);assert.equal(fog.seen[2],null);
 V.fogUpdate(fog,board,slots,[{x:100,y:10,r:20}],4);assert.deepEqual([...fog.visible],[1]);assert.equal(fog.seen[1].empty,true);assert.equal(fog.seen[0].id,'solis','souvenir conservé');
 V.fogUpdate(fog,board,slots,[],5);assert.equal(fog.visible.size,0);});
test('V41 : issue du duel',()=>{assert.equal(V.outcome({playerLife:0,aiLife:10,wave:3}),'defeat');assert.equal(V.outcome({playerLife:5,aiLife:0,wave:3}),'victory');
 assert.equal(V.outcome({playerLife:5,aiLife:6,wave:3}),null);assert.equal(V.outcome({playerLife:50,aiLife:50,wave:V.RULES.maxWaves}),'victory');assert.equal(V.outcome({playerLife:49,aiLife:50,wave:V.RULES.maxWaves}),'defeat');});
test('V41 : IA reproductible pour une même graine',()=>{const a=run({difficulty:'normal',seed:3,waves:12}).log,b=run({difficulty:'normal',seed:3,waves:12}).log;assert.deepEqual(a,b);});
test('V41 : IA contre les familles qu’elle a vues',()=>{const ai=run({difficulty:'normal',seed:2,waves:1}).ai;for(let i=0;i<6;i++)V.aiObserve(ai,['givre','souffle'],2);
 const sends=[];for(let n=2;n<12;n++){sends.push(...V.aiPlan(ai,n));ai.gold+=200;}assert.ok(sends.length>0,'l’IA envoie');const hits=sends.filter(s=>s.type==='givre').length;assert.ok(hits/sends.length>=.6,'surtout Givre (famille la plus vue) : '+JSON.stringify(sends.map(s=>s.type)));});
test('V41 : étalonnage — difficultés ordonnées, sans envois l’IA tient au moins 20 vagues en Normal',()=>{
 const life=d=>[1,2,3].map(seed=>run({difficulty:d,seed}).log).map(l=>l.at(-1).n*1000+l.at(-1).life).reduce((a,b)=>a+b,0);
 const f=life('facile'),n=life('normal'),h=life('difficile');assert.ok(f<=n&&n<=h,[f,n,h].join(' '));
 for(const seed of [1,2,3]){const l=run({difficulty:'normal',seed}).log;assert.ok(l.at(-1).n>=20,'graine '+seed+' : vague '+l.at(-1).n);}
 // Envois répétés de soldats Braise dès la vague 3 : l'IA Normal souffre nettement plus.
 const hit=run({difficulty:'normal',seed:1,incoming:n=>n>=3?Array(4).fill({size:'demon',type:'braise'}):[]}).log.at(-1),calm=run({difficulty:'normal',seed:1}).log.at(-1);
 assert.ok(hit.n*1000+hit.life<calm.n*1000+calm.life);});
