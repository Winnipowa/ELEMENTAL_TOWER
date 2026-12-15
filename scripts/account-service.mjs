// V39 — ET-059 comptes joueur (serveur local Node, même base SQLite que le classement).
// Un compte relie un e-mail + mot de passe à l'identité de jeu (cookie et_player). Le profil du compte est l'instantané des
// sauvegardes du jeu (clés « elemental-tower* » du navigateur) : progression, monnaies, achats, partie en cours, préférences.
// Sécurité : mots de passe hachés avec scrypt (sel aléatoire, comparaison à temps constant) ; code de récupération affiché
// une seule fois et stocké haché ; limites d'essais par adresse IP et par e-mail ; cookie HttpOnly SameSite=Strict.
// Fournisseurs Apple / Google : emplacement prévu (PROVIDERS), non branché sans identifiants de production.
import {randomUUID} from 'node:crypto';
// Règles communes au serveur local et au Worker Cloudflare (hosting/worker).
import {ACCOUNT_RULES,PROVIDERS,AccountError,DUMMY,normalizeEmail,validEmail,validPassword,hashSecret,verifySecret,recoveryCode,cleanProfile} from '../hosting/worker/server-rules.mjs';
export {ACCOUNT_RULES,PROVIDERS,AccountError,normalizeEmail,validEmail,validPassword,hashSecret,verifySecret,recoveryCode,cleanProfile};
export class AccountStore{
 constructor(store){this.store=store;this.db=store.db;this.db.exec(`CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,pass TEXT NOT NULL,recovery TEXT NOT NULL,player TEXT NOT NULL UNIQUE REFERENCES players(id),created INTEGER NOT NULL,updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS account_profiles(account TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,data TEXT NOT NULL,revision INTEGER NOT NULL,updated INTEGER NOT NULL);`);}
 byPlayer(player){return this.db.prepare('SELECT * FROM accounts WHERE player=?').get(player)||null;}
 byEmail(email){return this.db.prepare('SELECT * FROM accounts WHERE email=?').get(normalizeEmail(email))||null;}
 summary(a){if(!a)return {signedIn:false,providers:PROVIDERS};const p=this.db.prepare('SELECT id,name FROM players WHERE id=?').get(a.player),prof=this.db.prepare('SELECT revision,updated FROM account_profiles WHERE account=?').get(a.id);
  const [user,domain]=a.email.split('@');return {signedIn:true,email:a.email,emailHint:user.slice(0,2)+'•••@'+domain,name:p?.name||'Voyageur',tag:a.player.replaceAll('-','').slice(0,12).toUpperCase(),created:a.created,revision:prof?.revision??0,updated:prof?.updated??null,providers:PROVIDERS};}
 async register(player,email,password,profile){email=normalizeEmail(email);if(!validEmail(email))throw new AccountError(400,'Adresse e-mail invalide');if(!validPassword(password))throw new AccountError(400,'Mot de passe trop faible : 8 caractères au moins, avec une lettre et un chiffre ou un symbole');
  if(this.byPlayer(player))throw new AccountError(409,'Cet appareil est déjà connecté à un compte');if(this.byEmail(email))throw new AccountError(409,'Un compte existe déjà avec cette adresse');
  const data=profile?cleanProfile(profile):{},code=recoveryCode(),now=Date.now(),id=randomUUID();
  this.db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?,?,?)').run(id,email,await hashSecret(password),await hashSecret(code.replaceAll('-','')),player,now,now);
  this.db.prepare('INSERT INTO account_profiles VALUES(?,?,?,?)').run(id,JSON.stringify(data),1,now);return {account:this.byEmail(email),recoveryCode:code};}
 async login(email,password){const a=this.byEmail(email);const ok=await verifySecret(password,a?.pass||DUMMY);if(!a||!ok)throw new AccountError(401,'E-mail ou mot de passe incorrect');return a;}
 profile(a){const r=this.db.prepare('SELECT data,revision,updated FROM account_profiles WHERE account=?').get(a.id);return r?{data:JSON.parse(r.data),revision:r.revision,updated:r.updated}:{data:{},revision:0,updated:null};}
 saveProfile(a,data,baseRevision,force=false){const cur=this.profile(a);if(!force&&baseRevision!==cur.revision)throw new AccountError(409,'La progression du compte a changé sur un autre appareil',{revision:cur.revision,updated:cur.updated});
  const clean=cleanProfile(data),now=Date.now(),revision=cur.revision+1;this.db.prepare('INSERT INTO account_profiles VALUES(?,?,?,?) ON CONFLICT(account) DO UPDATE SET data=excluded.data,revision=excluded.revision,updated=excluded.updated').run(a.id,JSON.stringify(clean),revision,now);
  this.db.prepare('UPDATE accounts SET updated=? WHERE id=?').run(now,a.id);return {revision,updated:now};}
 async changePassword(a,password,next){if(!await verifySecret(password,a.pass))throw new AccountError(401,'Mot de passe actuel incorrect');if(!validPassword(next))throw new AccountError(400,'Nouveau mot de passe trop faible');this.db.prepare('UPDATE accounts SET pass=?,updated=? WHERE id=?').run(await hashSecret(next),Date.now(),a.id);}
 async recover(email,code,next){const a=this.byEmail(email);const ok=await verifySecret(String(code||'').replaceAll('-','').toUpperCase(),a?.recovery||DUMMY);if(!a||!ok)throw new AccountError(401,'Code de récupération incorrect');if(!validPassword(next))throw new AccountError(400,'Nouveau mot de passe trop faible');
  const fresh=recoveryCode();this.db.prepare('UPDATE accounts SET pass=?,recovery=?,updated=? WHERE id=?').run(await hashSecret(next),await hashSecret(fresh.replaceAll('-','')),Date.now(),a.id);return {account:a,recoveryCode:fresh};}
 async remove(a,password){if(!await verifySecret(password,a.pass))throw new AccountError(401,'Mot de passe incorrect');const p=a.player;
  this.db.exec('BEGIN');try{this.db.prepare('DELETE FROM account_profiles WHERE account=?').run(a.id);this.db.prepare('DELETE FROM accounts WHERE id=?').run(a.id);
   this.db.prepare('DELETE FROM score_checks WHERE session IN (SELECT id FROM sessions WHERE player=?)').run(p);this.db.prepare('DELETE FROM scores WHERE player=?').run(p);this.db.prepare('DELETE FROM sessions WHERE player=?').run(p);this.db.prepare('DELETE FROM follows WHERE player=? OR target=?').run(p,p);this.db.prepare('DELETE FROM players WHERE id=?').run(p);this.db.exec('COMMIT');}catch(e){this.db.exec('ROLLBACK');throw e;}}
}

async function body(req,max=ACCOUNT_RULES.maxProfileBytes*2){let size=0;const parts=[];for await(const c of req){size+=c.length;if(size>max)throw new AccountError(413,'Requête trop volumineuse');parts.push(c);}if(!parts.length)return {};try{const v=JSON.parse(Buffer.concat(parts).toString('utf8'));return v&&typeof v==='object'?v:{};}catch{throw new AccountError(400,'Requête invalide');}}
const cookieFor=(id,secure)=>'et_player='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000'+(secure?'; Secure':'');

// Routeur /api/account/* (à placer avant l'API du classement).
export function accountAPI(store){const accounts=new AccountStore(store),attempts=new Map();
 const limited=(key)=>{const now=Date.now(),b=attempts.get(key);if(!b||now-b.at>ACCOUNT_RULES.windowMs){attempts.set(key,{at:now,n:1});if(attempts.size>20000)attempts.delete(attempts.keys().next().value);return false;}b.n++;return b.n>ACCOUNT_RULES.attempts;};
 const handler=async(req,res,url)=>{if(!url.pathname.startsWith('/api/account'))return false;let cookie=null;
  const send=(status,value)=>{const h={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};if(cookie)h['Set-Cookie']=cookie;res.writeHead(status,h);res.end(JSON.stringify(value));return true;};
  try{if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(403,{error:'Origine refusée'});if(!['GET','POST'].includes(req.method))return send(405,{error:'Méthode refusée'});
   const secure=!!req.socket.encrypted,raw=/et_player=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.cookie||'')?.[1]||'',p=store.player(raw);if(p.id!==raw)cookie=cookieFor(p.id,secure);
   const me=accounts.byPlayer(p.id),path=url.pathname.replace(/\/$/,''),ip=req.socket.remoteAddress||'?';
   if(req.method==='GET'&&path==='/api/account')return send(200,accounts.summary(me));
   if(req.method==='GET'&&path==='/api/account/profile'){if(!me)return send(401,{error:'Non connecté'});return send(200,accounts.profile(me));}
   if(req.method!=='POST')return send(404,{error:'Introuvable'});
   const b=await body(req);
   if(['/api/account/register','/api/account/login','/api/account/recover'].includes(path)&&(limited('ip:'+ip)||limited('mail:'+normalizeEmail(b.email))))return send(429,{error:'Trop d’essais. Réessayez dans quelques minutes.'});
   if(path==='/api/account/register'){const {account,recoveryCode}=await accounts.register(p.id,b.email,b.password,b.profile);if(typeof b.name==='string'&&b.name.trim())store.player(p.id,b.name);return send(201,{...accounts.summary(account),recoveryCode});}
   if(path==='/api/account/login'){if(me)return send(409,{error:'Déjà connecté'});const a=await accounts.login(b.email,b.password);cookie=cookieFor(a.player,secure);return send(200,{...accounts.summary(a),profile:accounts.profile(a)});}
   if(path==='/api/account/recover'){const {account,recoveryCode}=await accounts.recover(b.email,b.recoveryCode,b.newPassword);cookie=cookieFor(account.player,secure);return send(200,{...accounts.summary(accounts.byEmail(account.email)),recoveryCode,profile:accounts.profile(account)});}
   if(!me)return send(401,{error:'Non connecté'});
   if(path==='/api/account/logout'){cookie=cookieFor(randomUUID(),secure);return send(200,{signedIn:false,providers:PROVIDERS});}
   if(path==='/api/account/profile')return send(200,accounts.saveProfile(me,b.data,b.baseRevision,b.force===true));
   if(path==='/api/account/password'){await accounts.changePassword(me,b.password,b.newPassword);return send(200,{ok:true});}
   if(path==='/api/account/delete'){await accounts.remove(me,b.password);cookie=cookieFor(randomUUID(),secure);return send(200,{deleted:true,signedIn:false});}
   return send(404,{error:'Introuvable'});
  }catch(e){if(e instanceof AccountError)return send(e.status,{error:e.message,...e.extra});return send(400,{error:'Requête invalide'});}};
 handler.accounts=accounts;return handler;}
