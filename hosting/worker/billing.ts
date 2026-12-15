// V40 — achats d'étoiles premium : chaque achat est relu chez Apple ou Google avant d'être accordé. Le client n'envoie
// qu'un identifiant : ni le montant ni l'état ne viennent de lui. Repris des modules éprouvés de Chamagumi, avec des clés,
// produits et tables propres à Elemental Tower. Web Crypto seulement (Workers et Node).
import {PREMIUM} from './server-rules.mjs';
export type StoreEnv={APPSTORE_BUNDLE_ID?:string,APPSTORE_ISSUER_ID?:string,APPSTORE_KEY_ID?:string,APPSTORE_PRIVATE_KEY?:string,GOOGLE_PLAY_PACKAGE?:string,GOOGLE_PLAY_SERVICE_ACCOUNT?:string};
export type Verified={id:string,pack:string,amount:number,sandbox:boolean,done?:()=>Promise<void>};
export class BillingError extends Error{status:number;constructor(status:number,message:string){super(message);this.status=status;}}
/** Produit des magasins → pack. Mêmes identifiants chez Apple et Google. */
export const PRODUCTS:Record<string,string>={etoiles_300:'small',etoiles_700:'medium',etoiles_1600:'large'};
export const providers=(e:StoreEnv)=>({apple:!!(e.APPSTORE_BUNDLE_ID&&e.APPSTORE_ISSUER_ID&&e.APPSTORE_KEY_ID&&e.APPSTORE_PRIVATE_KEY),google:!!(e.GOOGLE_PLAY_PACKAGE&&e.GOOGLE_PLAY_SERVICE_ACCOUNT)});
const b64url=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),enc=new TextEncoder(),part=(v:unknown)=>b64url(enc.encode(JSON.stringify(v)));
const decode=(raw:string)=>/PRIVATE KEY|^\s*\{/.test(raw)?raw:atob(raw.trim());
async function jwt(header:object,claims:object,pem:string,rsa:boolean){
 const der=Uint8Array.from(atob(pem.replace(/-----(BEGIN|END) PRIVATE KEY-----/g,'').replace(/\\n/g,'').replace(/\s+/g,'')),c=>c.charCodeAt(0));
 const alg=rsa?{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'}:{name:'ECDSA',namedCurve:'P-256'},key=await crypto.subtle.importKey('pkcs8',der,alg,false,['sign']),body=part(header)+'.'+part(claims);
 return body+'.'+b64url(new Uint8Array(await crypto.subtle.sign(rsa?'RSASSA-PKCS1-v1_5':{name:'ECDSA',hash:'SHA-256'},key,enc.encode(body))));}
const digest=async(v:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(v)))].map(b=>b.toString(16).padStart(2,'0')).join('');
/** Identifiant transmis aux magasins avec l'achat : dérivé du joueur, sans révéler son jeton de session. */
export async function storeAccount(player:string){const h=await digest('elemental-tower-store:'+player);return h.slice(0,8)+'-'+h.slice(8,12)+'-5'+h.slice(13,16)+'-a'+h.slice(17,20)+'-'+h.slice(20,32);}
const grant=(product:unknown)=>{const pack=PRODUCTS[String(product)];if(!pack)throw new BillingError(400,'Produit inconnu');return {pack,amount:(PREMIUM.packs as Record<string,number>)[pack]};};
async function apple(e:StoreEnv,transaction:unknown,account:string):Promise<Verified>{
 if(!/^\d{1,30}$/.test(String(transaction)))throw new BillingError(400,'Transaction invalide');
 const now=Math.floor(Date.now()/1000),token=await jwt({alg:'ES256',kid:e.APPSTORE_KEY_ID,typ:'JWT'},{iss:e.APPSTORE_ISSUER_ID,iat:now,exp:now+1200,aud:'appstoreconnect-v1',bid:e.APPSTORE_BUNDLE_ID},decode(e.APPSTORE_PRIVATE_KEY!),false);
 // Production d'abord, puis bac à sable (TestFlight et examen d'Apple). La production répond 401 tant que l'app n'est pas publiée.
 let t:any=null,refused=false;for(const [i,base]of ['https://api.storekit.itunes.apple.com','https://api.storekit-sandbox.itunes.apple.com'].entries()){const r=await fetch(base+'/inApps/v1/transactions/'+transaction,{headers:{Authorization:'Bearer '+token}});if(r.status===404)continue;if(r.status===401&&i===0){refused=true;continue;}if(!r.ok)throw new BillingError(502,'App Store injoignable');
  const p=String((await r.json() as any).signedTransactionInfo).split('.')[1]||'';t=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));break;}
 if(!t)throw new BillingError(refused?502:404,refused?'App Store injoignable':'Achat inconnu');
 if(t.bundleId!==e.APPSTORE_BUNDLE_ID||String(t.transactionId)!==String(transaction))throw new BillingError(400,'Achat d’une autre application');if(t.revocationDate)throw new BillingError(409,'Achat remboursé');
 if(String(t.appAccountToken||'').toLowerCase()!==account)throw new BillingError(409,'Achat lié à un autre joueur');
 return {id:'apple:'+transaction,...grant(t.productId),sandbox:t.environment!=='Production'};}
async function google(e:StoreEnv,product:unknown,token:unknown,account:string):Promise<Verified>{
 const g=grant(product);if(typeof token!=='string'||!/^[\w.-]{20,1000}$/.test(token))throw new BillingError(400,'Transaction invalide');
 const sa=JSON.parse(decode(e.GOOGLE_PLAY_SERVICE_ACCOUNT!)),aud='https://oauth2.googleapis.com/token',now=Math.floor(Date.now()/1000);
 const a=await fetch(aud,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:await jwt({alg:'RS256',typ:'JWT'},{iss:sa.client_email,scope:'https://www.googleapis.com/auth/androidpublisher',aud,iat:now,exp:now+3600},sa.private_key,true)})}),bearer=((await a.json().catch(()=>({}))) as any).access_token;if(!bearer)throw new BillingError(502,'Google Play injoignable');
 const url='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'+e.GOOGLE_PLAY_PACKAGE+'/purchases/products/'+encodeURIComponent(String(product))+'/tokens/'+encodeURIComponent(token),headers={Authorization:'Bearer '+bearer},r=await fetch(url,{headers});
 if(r.status===404||r.status===410)throw new BillingError(404,'Achat inconnu');if(!r.ok)throw new BillingError(502,'Google Play injoignable');const p=await r.json() as any;
 if(p.purchaseState===2)throw new BillingError(425,'Paiement en attente');if(p.purchaseState!==0)throw new BillingError(409,'Achat annulé');if(p.obfuscatedExternalAccountId!==account)throw new BillingError(409,'Achat lié à un autre joueur');
 // Consommé seulement après l'écriture : un achat non consommé revient au prochain lancement, rien n'est perdu.
 return {id:'google:'+await digest(token),...g,sandbox:p.purchaseType===0,done:async()=>{if(p.consumptionState!==1){const c=await fetch(url+':consume',{method:'POST',headers});if(!c.ok)console.error('google consume',c.status);}}};}
export async function verifyPurchase(e:StoreEnv,body:any,player:string):Promise<Verified>{const on=providers(e),account=await storeAccount(player);
 if(body.store==='apple'&&on.apple)return apple(e,body.transaction,account);if(body.store==='google'&&on.google)return google(e,body.product,body.token,account);
 throw new BillingError(501,'Achats intégrés non configurés');}
