// V40 — ET-059 : le vrai code du Worker (hosting/worker/*.ts), exécuté sur SQLite derrière l'interface D1, avec les vraies migrations.
import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync,readdirSync} from 'node:fs';
import {scoreAPI,BOARDS} from '../hosting/worker/score-api.ts';
const dir=new URL('../hosting/drizzle/',import.meta.url);
function d1(){const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');for(const f of readdirSync(dir).filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync(new URL(f,dir),'utf8'));
 const stmt=(sql,v=[])=>({bind:(...x)=>stmt(sql,x),exec(){return db.prepare(sql).run(...v);},async first(){return db.prepare(sql).get(...v)??null;},async all(){return {results:db.prepare(sql).all(...v)};},async run(){return {meta:{changes:Number(db.prepare(sql).run(...v).changes)}};}});
 return {raw:db,prepare:sql=>stmt(sql),async batch(list){db.exec('BEGIN');try{for(const s of list)s.exec();db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}};}
let ip=0;
function setup(){const db=d1(),client=()=>({cookie:'',ip:'10.0.0.'+(++ip),async call(path,body,headers={}){const r=await scoreAPI(new Request('https://jeu.test/api/'+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),Cookie:this.cookie,'CF-Connecting-IP':this.ip,...headers},body:body?JSON.stringify(body):undefined}),db);const c=r.headers.get('set-cookie');if(c)this.cookie=c.split(';')[0];return {status:r.status,json:await r.json(),set:c};}});return {db,client};}
const run=(sessionId,waves=12,x={})=>({sessionId,outcome:'defeat',wavesCleared:waves,durationSeconds:waves*25,runStats:{kills:waves*10,fusions:2},...x});
const account={email:'Aster@Exemple.fr',password:'sanctuaire7'};

test('Worker : mêmes plateaux que le jeu',()=>{const b=JSON.parse(readFileSync(new URL('../meta/data/boards.json',import.meta.url),'utf8'));assert.deepEqual([...BOARDS].sort(),(Array.isArray(b)?b:b.boards).map(x=>x.id).sort());});
test('Worker : inscription, migration du profil et du score, second appareil, conflit de révision',async()=>{const {client}=setup(),phone=client(),tablet=client();
 const first=await phone.call('account');assert.equal(first.json.signedIn,false);assert.match(first.set,/HttpOnly; Secure; SameSite=Strict/);
 await phone.call('runs',{sessionId:'r1'});assert.equal((await phone.call('scores',run('r1'))).json.score,120000+1240);
 const local={'elemental-tower.journey.v1':'{"coins":650}','autre.cle':'x'};assert.equal((await phone.call('account/register',{...account,password:'court'})).status,400);
 const reg=await phone.call('account/register',{...account,profile:local,name:'Aster'});assert.equal(reg.status,201);assert.equal(reg.json.email,'aster@exemple.fr');assert.equal(reg.json.name,'Aster');assert.match(reg.json.recoveryCode,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
 assert.equal((await client().call('account/register',account)).status,409);assert.equal((await tablet.call('account/login',{...account,password:'mauvais-mdp1'})).status,401);
 const log=await tablet.call('account/login',account);assert.equal(log.status,200);assert.deepEqual(log.json.profile.data,{'elemental-tower.journey.v1':'{"coins":650}'});
 const lb=(await tablet.call('leaderboard')).json;assert.ok(lb.rows[0].mine);assert.ok(lb.neighbors.some(r=>r.mine));
 assert.equal((await tablet.call('account/profile',{data:{'elemental-tower.a':'1'},baseRevision:1})).json.revision,2);
 const stale=await phone.call('account/profile',{data:local,baseRevision:1});assert.equal(stale.status,409);assert.equal(stale.json.revision,2);
 const both=await Promise.all([phone.call('account/profile',{data:local,baseRevision:2}),tablet.call('account/profile',{data:local,baseRevision:2})]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409],'une seule écriture gagne');
 assert.equal((await phone.call('account/profile',{data:local,baseRevision:0,force:true})).json.revision,4);assert.equal((await phone.call('account/logout',{})).json.signedIn,false);assert.equal((await phone.call('account/profile')).status,401);});
test('Worker : récupération à usage unique, mot de passe, suppression complète, limites d’essais',async()=>{const {db,client}=setup(),a=client(),reg=(await a.call('account/register',account)).json,b=client();
 const rec=await b.call('account/recover',{email:account.email,recoveryCode:reg.recoveryCode.toLowerCase(),newPassword:'nouveau-mdp2'});assert.equal(rec.status,200);assert.equal((await client().call('account/recover',{email:account.email,recoveryCode:reg.recoveryCode,newPassword:'encore-mdp3'})).status,401);
 assert.equal((await b.call('account/password',{password:'faux-mdp9',newPassword:'x-mdp-4444'})).status,401);assert.equal((await b.call('account/password',{password:'nouveau-mdp2',newPassword:'troisieme-mdp4'})).status,200);
 await b.call('runs',{sessionId:'d1'});await b.call('scores',run('d1'));assert.equal((await b.call('account/delete',{password:'troisieme-mdp4'})).json.deleted,true);
 for(const t of ['accounts','account_profiles','scores','sessions','score_checks','wallet_ledger','follows'])assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM '+t).get().n,0,t);
 const c=client();let last;for(let i=0;i<12;i++)last=await c.call('account/login',{email:'x'+i+'@exemple.fr',password:'mauvais-'+i});assert.equal(last.status,429);});
test('Worker : scores impossibles ou étrangers refusés ; envoi différé signalé ; reçu inchangé',async()=>{const {db,client}=setup(),a=client(),b=client();
 for(const [i,bad]of [{wavesCleared:500,durationSeconds:60},{runStats:{kills:1e6}},{durationSeconds:-5},{wavesCleared:-1}].entries()){await a.call('runs',{sessionId:'b'+i});assert.equal((await a.call('scores',run('b'+i,10,bad))).status,400);}
 await a.call('runs',{sessionId:'ok'});assert.equal((await b.call('scores',run('ok'))).status,400,'session d’un autre joueur');
 const r=await a.call('scores',run('ok',50));assert.equal(r.status,200);assert.deepEqual((await a.call('scores',run('ok',90))).json,r.json);assert.equal(db.raw.prepare("SELECT online FROM score_checks WHERE session='ok'").get().online,0);
 assert.equal((await a.call('scores',run('ok'),{Origin:'https://ailleurs.test'})).status,403);});
test('Worker : amis réciproques et filtrés par classement',async()=>{const {client}=setup(),a=client(),b=client();await a.call('player',{name:'Alice'});const bob=(await b.call('player',{name:'Bob'})).json,alice=(await a.call('player')).json;
 for(const [c,s,w]of[[a,'fa',5],[b,'fb',20]]){await c.call('runs',{sessionId:s});await c.call('scores',run(s,w));}
 await a.call('friends',{tag:bob.tag,action:'add'});assert.equal((await b.call('friends')).json.incoming.length,1);assert.equal((await b.call('friends',{tag:alice.tag,action:'accept'})).status,200);assert.deepEqual((await a.call('friends')).json.rows.map(r=>r.name),['Bob','Alice']);assert.equal((await a.call('friends',{tag:alice.tag,action:'add'})).status,400);});
test('Worker : le solde premium vient du serveur ; ni crédit ni prix envoyés par le client',async()=>{const {db,client}=setup(),a=client();await a.call('account/register',account);const id=db.raw.prepare('SELECT id FROM accounts').get().id;
 assert.equal((await a.call('purchases/verify',{platform:'apple',receipt:'faux'})).status,501);assert.equal((await a.call('wallet')).json.balance,0);assert.equal((await a.call('wallet/spend',{id:'achat-0001',item:'exchange-500',price:0})).status,409);
 db.raw.prepare('INSERT INTO wallet_ledger VALUES(?,?,?,?,?,?)').run('credit',id,'credit','small',300,1);
 const two=await Promise.all(['achat-0002','achat-0003'].map(i=>a.call('wallet/spend',{id:i,item:'premium-nebula'})));assert.deepEqual(two.map(r=>r.status).sort(),[200,409],'article unique');
 const won=two[0].status===200?'achat-0002':'achat-0003';assert.equal((await a.call('wallet/spend',{id:won,item:'premium-nebula'})).json.repeated,true);const w=(await a.call('wallet')).json;assert.equal(w.balance,180);assert.deepEqual(w.owned,['premium-nebula']);assert.equal((await a.call('wallet/spend',{id:'achat-0004',item:'inconnu'})).status,400);});
test('Worker : une entrée par partie, instantané figé, partie assistée non classée, rivaux',async()=>{const {client}=setup(),a=client(),b=client();await a.call('player',{name:'Alice'});await b.call('player',{name:'Bob'});
 const play=async(c,id,w,x={},board='foret-v1')=>{await c.call('runs',{sessionId:id,board});return (await c.call('scores',run(id,w,x))).json;};await play(a,'e1',10,{profile:{banner:'banner-tide',icon:'g-luma',iconLevel:2}});await a.call('player',{name:'Alice II'});await play(a,'e2',5,{},'starlit-v1');await play(b,'e3',8);const up=await play(b,'e4',20);assert.equal(up.previousRank,2);assert.equal(up.rank,1);assert.equal(up.placesGained,1);
 const aided=await play(b,'e5',60,{assisted:true,assistance:['boost-gold']});assert.equal(aided.ranked,false);assert.equal(aided.rank,1);const l=(await a.call('leaderboard')).json;assert.equal(l.runs,4);assert.equal(l.players,2);assert.deepEqual(l.rows.map(r=>[r.rank,r.name,r.waves]),[[1,'Bob',20],[2,'Alice',10],[3,'Bob',8],[4,'Alice II',5]]);assert.equal(l.rows[1].banner,'banner-tide');assert.equal(l.rows[1].iconLevel,2);
 assert.equal((await b.call('leaderboard')).json.mine.history.length,3);assert.equal((await a.call('leaderboard?board=starlit-v1')).json.runs,1);const r=(await a.call('rivals')).json;assert.equal(r.total,4);assert.equal(r.rows.filter(x=>x.mine).length,2);assert.equal((await a.call('runs',{sessionId:'e9',board:'all'})).status,400);});
