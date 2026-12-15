// V39 — ET-059 comptes joueur : règles et API HTTP du serveur local.
import test from 'node:test';import assert from 'node:assert/strict';
import {createAppServer} from '../scripts/serve.mjs';
import {validEmail,validPassword,hashSecret,verifySecret,recoveryCode,cleanProfile,ACCOUNT_RULES} from '../scripts/account-service.mjs';

test('règles : e-mail, mot de passe, hachage, code de récupération, profil filtré',async()=>{
 assert.ok(validEmail('Joueur.Test@exemple.fr'));for(const e of ['','a@b','a b@c.fr','<x>@y.fr','x@y'])assert.equal(validEmail(e),false,e);
 assert.ok(validPassword('sanctuaire7'));for(const p of ['court1','12345678','motdepasse',undefined])assert.equal(validPassword(p),false,String(p));
 const h=await hashSecret('sanctuaire7');assert.ok(!h.includes('sanctuaire7'));assert.ok(await verifySecret('sanctuaire7',h));assert.equal(await verifySecret('autre-mot1',h),false);assert.notEqual(await hashSecret('sanctuaire7'),h,'sel aléatoire');
 const c=recoveryCode();assert.match(c,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);assert.notEqual(c,recoveryCode());
 assert.deepEqual(cleanProfile({'elemental-tower.journey.v1':'{}','autre.cle':'x','elemental-tower.pending-scores.v1':'[]'}),{'elemental-tower.journey.v1':'{}'});
 assert.throws(()=>cleanProfile({'elemental-tower.x':{}}));assert.throws(()=>cleanProfile({'elemental-tower.big':'x'.repeat(ACCOUNT_RULES.maxProfileBytes+10)}));});

async function withServer(fn){const server=createAppServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const client=()=>({cookie:'',async call(path,body,method){const r=await fetch(base+'/api/'+path,{method:method||(body?'POST':'GET'),headers:{...(body?{'Content-Type':'application/json'}:{}),...(this.cookie?{Cookie:this.cookie}:{})},body:body?JSON.stringify(body):undefined});const c=r.headers.get('set-cookie');if(c)this.cookie=c.split(';')[0];return {status:r.status,json:await r.json()};}});
 try{await fn(client);}finally{server.close();}}

test('API : inscription avec migration du profil local, connexion sur un autre appareil, synchronisation et conflit',()=>withServer(async client=>{
 const phone=client(),tablet=client();
 assert.deepEqual((await phone.call('account')).json.signedIn,false);
 // Score anonyme avant l'inscription : il reste attaché au joueur devenu compte.
 await phone.call('player',{name:'Aster'});await phone.call('runs',{sessionId:'acc-run',mode:'endless',board:'foret-v1'});await phone.call('scores',{sessionId:'acc-run',outcome:'defeat',wavesCleared:12,durationSeconds:300,runStats:{kills:40,fusions:2}});
 const local={'elemental-tower.journey.v1':JSON.stringify({coins:650,premium:3}),'elemental-tower.chaos.career.v1':'{"best":12}'};
 assert.equal((await phone.call('account/register',{email:'aster@exemple.fr',password:'court',profile:local})).status,400,'mot de passe faible refusé');
 const reg=await phone.call('account/register',{email:'Aster@Exemple.fr',password:'sanctuaire7',profile:local});assert.equal(reg.status,201);assert.match(reg.json.recoveryCode,/^[A-Z2-9]{4}-/);assert.equal(reg.json.email,'aster@exemple.fr');assert.equal(reg.json.revision,1);
 assert.equal((await client().call('account/register',{email:'aster@exemple.fr',password:'sanctuaire7'})).status,409,'adresse unique');
 assert.equal((await tablet.call('account/login',{email:'aster@exemple.fr',password:'mauvais-mdp1'})).status,401);
 const log=await tablet.call('account/login',{email:'ASTER@exemple.fr',password:'sanctuaire7'});assert.equal(log.status,200);assert.deepEqual(log.json.profile.data,local,'profil migré récupéré');assert.equal(log.json.tag,reg.json.tag,'même identité de jeu');
 const lb=await tablet.call('leaderboard?board=foret-v1&mode=endless');assert.ok(lb.json.rows.some(r=>r.mine&&r.score===120440),'le score anonyme suit le compte');
 const save=await tablet.call('account/profile',{data:{...local,'elemental-tower.journey.v1':'{"coins":900}'},baseRevision:1});assert.equal(save.json.revision,2);
 const stale=await phone.call('account/profile',{data:local,baseRevision:1});assert.equal(stale.status,409,'conflit détecté');assert.equal(stale.json.revision,2);
 assert.equal((await phone.call('account/profile')).json.data['elemental-tower.journey.v1'],'{"coins":900}');
 const forced=await phone.call('account/profile',{data:local,baseRevision:1,force:true});assert.equal(forced.json.revision,3);
 // Déconnexion : nouvelle identité anonyme
 const out=await phone.call('account/logout',{});assert.equal(out.json.signedIn,false);assert.equal((await phone.call('account')).json.signedIn,false);
}));

test('API : récupération par code, changement de mot de passe, suppression du compte et de ses données, limites d’essais',()=>withServer(async client=>{
 const a=client(),reg=(await a.call('account/register',{email:'nova@exemple.fr',password:'sanctuaire7',profile:{}})).json;
 const b=client();assert.equal((await b.call('account/recover',{email:'nova@exemple.fr',recoveryCode:'AAAA-BBBB-CCCC-DDDD',newPassword:'nouveau-mdp2'})).status,401);
 const rec=await b.call('account/recover',{email:'nova@exemple.fr',recoveryCode:reg.recoveryCode.toLowerCase(),newPassword:'nouveau-mdp2'});assert.equal(rec.status,200);assert.notEqual(rec.json.recoveryCode,reg.recoveryCode,'code renouvelé');
 assert.equal((await b.call('account/recover',{email:'nova@exemple.fr',recoveryCode:reg.recoveryCode,newPassword:'encore-mdp3'})).status,401,'ancien code invalide');
 assert.equal((await b.call('account/password',{password:'faux-mdp9',newPassword:'troisieme-mdp4'})).status,401);
 assert.equal((await b.call('account/password',{password:'nouveau-mdp2',newPassword:'troisieme-mdp4'})).status,200);
 assert.equal((await b.call('account/delete',{password:'nouveau-mdp2'})).status,401,'suppression protégée');
 const del=await b.call('account/delete',{password:'troisieme-mdp4'});assert.equal(del.json.deleted,true);
 assert.equal((await client().call('account/login',{email:'nova@exemple.fr',password:'troisieme-mdp4'})).status,401,'compte supprimé');
 assert.equal((await a.call('account')).json.signedIn,false,'l’ancien appareil est déconnecté');
 const c=client();let last=0;for(let i=0;i<12;i++)last=(await c.call('account/login',{email:'nova@exemple.fr',password:'x-mauvais-'+i})).status;assert.equal(last,429,'trop d’essais');
}));
