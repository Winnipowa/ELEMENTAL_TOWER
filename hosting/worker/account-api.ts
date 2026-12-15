// V40 — ET-059 : comptes joueur sur Cloudflare Worker + D1. Même contrat HTTP que scripts/account-service.mjs (meta/account39.js
// fonctionne sans changement), plus le portefeuille premium tenu par le serveur. Règles communes : server-rules.mjs.
import {ACCOUNT_RULES,PROVIDERS,AccountError,DUMMY,PREMIUM,normalizeEmail,validEmail,validPassword,hashSecret,verifySecret,recoveryCode,cleanProfile} from './server-rules.mjs';
import {providers,storeAccount,verifyPurchase,BillingError,type StoreEnv} from './billing.ts';
type Account={id:string,email:string,pass:string,recovery:string,player:string,created:number,updated:number};
type Player={id:string,name:string};
const nameOf=(s:unknown)=>String(s||'Voyageur').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,24)||'Voyageur';
const cookieFor=(id:string)=>'et_player='+id+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=31536000';

export async function accountAPI(req:Request,db:D1Database,env:StoreEnv={}){
 const purchaseProviders=providers(env);
 const url=new URL(req.url),path=url.pathname.replace(/\/$/,'');let cookie='';
 const send=(status:number,value:unknown)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});
 const one=<T>(sql:string,...v:unknown[])=>db.prepare(sql).bind(...v).first<T>(),run=(sql:string,...v:unknown[])=>db.prepare(sql).bind(...v).run();
 const byEmail=(e:unknown)=>one<Account>('SELECT * FROM accounts WHERE email=?',normalizeEmail(e as string));
 const profile=async(a:Account)=>{const r=await one<{data:string,revision:number,updated:number}>('SELECT data,revision,updated FROM account_profiles WHERE account=?',a.id);return r?{data:JSON.parse(r.data),revision:r.revision,updated:r.updated}:{data:{},revision:0,updated:null};};
 const summary=async(a:Account|null)=>{if(!a)return {signedIn:false,providers:PROVIDERS};const [p,f]=await Promise.all([one<Player>('SELECT id,name FROM players WHERE id=?',a.player),one<{revision:number,updated:number}>('SELECT revision,updated FROM account_profiles WHERE account=?',a.id)]);
  const [user,domain]=a.email.split('@');return {signedIn:true,email:a.email,emailHint:user.slice(0,2)+'•••@'+domain,name:p?.name||'Voyageur',tag:a.player.replaceAll('-','').slice(0,12).toUpperCase(),created:a.created,revision:f?.revision??0,updated:f?.updated??null,providers:PROVIDERS};};
 // Compteur partagé entre toutes les instances du Worker (une Map en mémoire ne le serait pas).
 const limited=async(key:string)=>{const now=Date.now(),r=await one<{n:number}>('INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN ?-at>? THEN 1 ELSE n+1 END,at=CASE WHEN ?-at>? THEN ? ELSE at END RETURNING n',key,now,now,ACCOUNT_RULES.windowMs,now,ACCOUNT_RULES.windowMs,now);return r!.n>ACCOUNT_RULES.attempts;};
 const balance=async(a:Account)=>(await one<{b:number}>('SELECT COALESCE(SUM(delta),0) AS b FROM wallet_ledger WHERE account=?',a.id))!.b;
 try{
  const origin=req.headers.get('Origin');if(origin&&origin!==url.origin)return send(403,{error:'Origine refusée'});
  if(!['GET','POST'].includes(req.method))return send(405,{error:'Méthode refusée'});
  const raw=/et_player=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.get('Cookie')||'')?.[1]||'';
  let p=raw?await one<Player>('SELECT id,name FROM players WHERE id=?',raw):null;
  if(!p){p={id:crypto.randomUUID(),name:'Voyageur'};await run('INSERT INTO players VALUES(?,?,?)',p.id,p.name,Date.now());cookie=cookieFor(p.id);}
  const me=await one<Account>('SELECT * FROM accounts WHERE player=?',p.id);
  if(req.method==='GET'){
   if(path==='/api/account')return send(200,await summary(me));
   if(path==='/api/purchases')return send(200,{account:await storeAccount(p.id),providers:purchaseProviders});
   if(!me)return send(401,{error:'Non connecté'});
   if(path==='/api/account/profile')return send(200,await profile(me));
   if(path==='/api/wallet')return send(200,{balance:await balance(me),owned:(await db.prepare("SELECT DISTINCT item FROM wallet_ledger WHERE account=? AND kind='achat'").bind(me.id).all<{item:string}>()).results.map(r=>r.item),purchases:purchaseProviders});
   return send(404,{error:'Introuvable'});
  }
  if(!req.headers.get('Content-Type')?.startsWith('application/json'))return send(415,{error:'JSON requis'});
  const max=ACCOUNT_RULES.maxProfileBytes*2;if(Number(req.headers.get('Content-Length'))>max)throw new AccountError(413,'Requête trop volumineuse');
  const text=await req.text();if(new TextEncoder().encode(text).length>max)throw new AccountError(413,'Requête trop volumineuse');
  const parsed=JSON.parse(text||'{}'),b=parsed&&typeof parsed==='object'?parsed:{};
  if(['/api/account/register','/api/account/login','/api/account/recover'].includes(path)){
   const ip=req.headers.get('CF-Connecting-IP')||'?';
   // Deux compteurs, toujours incrémentés tous les deux.
   const [a,m]=[await limited('ip:'+ip),await limited('mail:'+normalizeEmail(b.email).slice(0,254))];if(a||m)return send(429,{error:'Trop d’essais. Réessayez dans quelques minutes.'});
  }
  if(path==='/api/account/register'){
   const email=normalizeEmail(b.email);if(!validEmail(email))throw new AccountError(400,'Adresse e-mail invalide');
   if(!validPassword(b.password))throw new AccountError(400,'Mot de passe trop faible : 8 caractères au moins, avec une lettre et un chiffre ou un symbole');
   if(me)throw new AccountError(409,'Cet appareil est déjà connecté à un compte');if(await byEmail(email))throw new AccountError(409,'Un compte existe déjà avec cette adresse');
   const data=b.profile?cleanProfile(b.profile):{},code=recoveryCode(),now=Date.now(),id=crypto.randomUUID(),pass=await hashSecret(b.password),rec=await hashSecret(code.replaceAll('-',''));
   try{await db.batch([db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?,?,?)').bind(id,email,pass,rec,p.id,now,now),db.prepare('INSERT INTO account_profiles VALUES(?,?,?,?)').bind(id,JSON.stringify(data),1,now)]);}
   catch(e){if(/UNIQUE/i.test(String(e)))throw new AccountError(409,'Un compte existe déjà avec cette adresse');throw e;}
   if(typeof b.name==='string'&&b.name.trim())await run('UPDATE players SET name=? WHERE id=?',nameOf(b.name),p.id);
   return send(201,{...await summary(await byEmail(email)),recoveryCode:code});
  }
  if(path==='/api/account/login'){
   if(me)return send(409,{error:'Déjà connecté'});const a=await byEmail(b.email),ok=await verifySecret(b.password,a?.pass||DUMMY);
   if(!a||!ok)throw new AccountError(401,'E-mail ou mot de passe incorrect');cookie=cookieFor(a.player);return send(200,{...await summary(a),profile:await profile(a)});
  }
  if(path==='/api/account/recover'){
   const a=await byEmail(b.email),ok=await verifySecret(String(b.recoveryCode||'').replaceAll('-','').toUpperCase(),a?.recovery||DUMMY);
   if(!a||!ok)throw new AccountError(401,'Code de récupération incorrect');if(!validPassword(b.newPassword))throw new AccountError(400,'Nouveau mot de passe trop faible');
   // Le code n'est utilisable qu'une fois, même si deux demandes arrivent ensemble : la mise à jour exige l'ancien haché.
   const fresh=recoveryCode(),r=await run('UPDATE accounts SET pass=?,recovery=?,updated=? WHERE id=? AND recovery=?',await hashSecret(b.newPassword),await hashSecret(fresh.replaceAll('-','')),Date.now(),a.id,a.recovery);
   if(!r.meta.changes)throw new AccountError(401,'Code de récupération incorrect');
   cookie=cookieFor(a.player);return send(200,{...await summary(a),recoveryCode:fresh,profile:await profile(a)});
  }
  // Sans compte aussi : Apple refuse une inscription obligatoire avant un achat. L'achat est lié au joueur de l'appareil.
  if(path==='/api/purchases/verify'){
   const v=await verifyPurchase(env,b,p.id);await run('INSERT OR IGNORE INTO store_purchases VALUES(?,?,?,?,?,?)',v.id,p.id,v.pack,v.amount,v.sandbox?1:0,Date.now());
   const kept=await one<{player:string}>('SELECT player FROM store_purchases WHERE id=?',v.id);if(kept?.player!==p.id)throw new AccountError(409,'Achat déjà utilisé');
   await v.done?.();return send(200,{id:v.id,pack:v.pack,amount:v.amount});
  }
  if(!me)return send(401,{error:'Non connecté'});
  if(path==='/api/account/logout'){cookie=cookieFor(crypto.randomUUID());return send(200,{signedIn:false,providers:PROVIDERS});}
  if(path==='/api/account/profile'){
   const clean=JSON.stringify(cleanProfile(b.data)),now=Date.now(),cur=await one<{revision:number,updated:number}>('SELECT revision,updated FROM account_profiles WHERE account=?',me.id);
   const base=b.force===true?cur?.revision??0:b.baseRevision;
   // Écriture conditionnelle : si un autre appareil a enregistré entre-temps, aucune ligne ne change et le joueur choisit.
   const r=cur?await run('UPDATE account_profiles SET data=?,revision=revision+1,updated=? WHERE account=? AND revision=?',clean,now,me.id,Number.isSafeInteger(base)?base:-1):await run('INSERT OR IGNORE INTO account_profiles VALUES(?,?,1,?)',me.id,clean,now);
   if(!r.meta.changes){const x=await one<{revision:number,updated:number}>('SELECT revision,updated FROM account_profiles WHERE account=?',me.id);throw new AccountError(409,'La progression du compte a changé sur un autre appareil',{revision:x?.revision,updated:x?.updated});}
   await run('UPDATE accounts SET updated=? WHERE id=?',now,me.id);return send(200,{revision:(cur?base:0)+1,updated:now});
  }
  if(path==='/api/account/password'||path==='/api/account/delete'){
   if(await limited('pass:'+me.id))return send(429,{error:'Trop d’essais. Réessayez dans quelques minutes.'});
   if(!await verifySecret(b.password,me.pass))throw new AccountError(401,path.endsWith('delete')?'Mot de passe incorrect':'Mot de passe actuel incorrect');
   if(path.endsWith('password')){if(!validPassword(b.newPassword))throw new AccountError(400,'Nouveau mot de passe trop faible');await run('UPDATE accounts SET pass=?,updated=? WHERE id=?',await hashSecret(b.newPassword),Date.now(),me.id);return send(200,{ok:true});}
   const q=(sql:string,...v:unknown[])=>db.prepare(sql).bind(...v);
   await db.batch([q('DELETE FROM score_checks WHERE session IN (SELECT id FROM sessions WHERE player=?)',p.id),q('DELETE FROM scores WHERE player=?',p.id),q('DELETE FROM sessions WHERE player=?',p.id),q('DELETE FROM follows WHERE player=? OR target=?',p.id,p.id),q('DELETE FROM wallet_ledger WHERE account=?',me.id),q("UPDATE store_purchases SET player='' WHERE player=?",p.id),q('DELETE FROM account_profiles WHERE account=?',me.id),q('DELETE FROM accounts WHERE id=?',me.id),q('DELETE FROM players WHERE id=?',p.id)]);
   cookie=cookieFor(crypto.randomUUID());return send(200,{deleted:true,signedIn:false});
  }
  if(path==='/api/wallet/spend'){
   const goods=PREMIUM.goods as Record<string,number>,item=String(b.item);if(!/^[a-zA-Z0-9-]{8,120}$/.test(String(b.id))||!Object.hasOwn(goods,item))throw new AccountError(400,'Achat inconnu');
   const price=goods[item],once=PREMIUM.once.includes(item)?1:0,key=me.id+':'+b.id;
   const old=await one<{item:string}>('SELECT item FROM wallet_ledger WHERE id=?',key);if(old){if(old.item!==item)throw new AccountError(409,'Transaction déjà utilisée');return send(200,{ok:true,repeated:true,balance:await balance(me)});}
   // Solde, unicité et débit dans une seule instruction : deux achats simultanés ne peuvent pas dépasser le solde.
   const r=await run("INSERT OR IGNORE INTO wallet_ledger SELECT ?,?,'achat',?,?,? WHERE (SELECT COALESCE(SUM(delta),0) FROM wallet_ledger WHERE account=?)>=? AND (?=0 OR NOT EXISTS(SELECT 1 FROM wallet_ledger WHERE account=? AND kind='achat' AND item=?))",key,me.id,item,-price,Date.now(),me.id,price,once,me.id,item);
   if(!r.meta.changes)throw new AccountError(409,'Solde insuffisant ou article déjà possédé',{balance:await balance(me)});return send(200,{ok:true,balance:await balance(me)});
  }
  return send(404,{error:'Introuvable'});
 }catch(e){if(e instanceof BillingError)return send(e.status,{error:e.message});if(e instanceof AccountError)return send((e as any).status,{error:(e as Error).message,...(e as any).extra});console.error('account-api',e instanceof Error?e.message:'invalid request');return send(400,{error:'Requête invalide'});}
}
