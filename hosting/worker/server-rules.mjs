// Règles serveur partagées par le serveur Node local (scripts/*-service.mjs) et le Worker Cloudflare (hosting/worker/*.ts).
// Ce fichier reste dans hosting/ : le site doit pouvoir être construit seul. node:crypto et Buffer : nodejs_compat côté Worker.
import {Buffer} from 'node:buffer';
import {randomBytes,scrypt as scryptCb,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(scryptCb);
export const ACCOUNT_RULES=Object.freeze({minPassword:8,maxPassword:200,maxProfileBytes:1_000_000,keyPrefix:'elemental-tower',excludedKeys:['elemental-tower.pending-scores.v1','elemental-tower.account39.v1'],attempts:10,windowMs:10*60_000});
export const PROVIDERS=Object.freeze({email:true,apple:false,google:false});
const EMAIL=/^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]{1,190}\.[a-z]{2,24}$/i;
export const normalizeEmail=e=>String(e||'').trim().toLowerCase();
export function validEmail(e){e=normalizeEmail(e);return e.length<=254&&EMAIL.test(e);}
export function validPassword(p){return typeof p==='string'&&p.length>=ACCOUNT_RULES.minPassword&&p.length<=ACCOUNT_RULES.maxPassword&&/[A-Za-zÀ-ÿ]/.test(p)&&/[0-9\W_]/.test(p);}
export async function hashSecret(secret,salt=randomBytes(16)){const key=await scrypt(String(secret).normalize('NFKC'),salt,64,{N:16384,r:8,p:1,maxmem:64*1024*1024});return salt.toString('base64')+':'+key.toString('base64');}
export async function verifySecret(secret,stored){const [s,k]=String(stored||'').split(':');if(!s||!k)return false;const salt=Buffer.from(s,'base64'),expect=Buffer.from(k,'base64');const got=await scrypt(String(secret).normalize('NFKC'),salt,expect.length,{N:16384,r:8,p:1,maxmem:64*1024*1024});return got.length===expect.length&&timingSafeEqual(got,expect);}
export function recoveryCode(){const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789',bytes=randomBytes(16);let s='';for(let i=0;i<16;i++)s+=alphabet[bytes[i]%alphabet.length];return s.match(/.{4}/g).join('-');}
// Profil : objet { clé : chaîne } limité aux clés du jeu, taille plafonnée.
export function cleanProfile(data){if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Profil invalide');const out={};
 for(const [k,v] of Object.entries(data)){if(typeof k!=='string'||!k.startsWith(ACCOUNT_RULES.keyPrefix)||ACCOUNT_RULES.excludedKeys.includes(k)||k.length>120)continue;if(typeof v!=='string')throw Error('Profil invalide');out[k]=v;}
 if(Buffer.byteLength(JSON.stringify(out))>ACCOUNT_RULES.maxProfileBytes)throw Error('Profil trop volumineux');return out;}

export class AccountError extends Error{constructor(status,message,extra={}){super(message);this.status=status;this.extra=extra;}}
// Haché factice : même coût de calcul quand l'e-mail est inconnu (pas d'indice sur l'existence d'un compte).
export const DUMMY='AAAAAAAAAAAAAAAAAAAAAA==:'+Buffer.alloc(64).toString('base64');

// ---- Classement : un résultat impossible est refusé. Ce n'est pas une preuve de jeu honnête : sans rejouer la partie côté
// serveur, un client modifié peut encore inventer un résultat plausible (docs/V040-FINALISATION.md).
export const SCORE_RULES=Object.freeze({minSecondsPerWave:4,killsPerWave:130,killsBase:200,fusionsPerWave:20,fusionsBase:50,maxSpeed:4,graceSeconds:30});
const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
export function scoreOf(r){const kills=r?.runStats?.kills??0,fusions=r?.runStats?.fusions??0;
 if(!whole(r?.wavesCleared,1e6)||!whole(r.durationSeconds,1e8)||!['victory','defeat','abandoned'].includes(r.outcome))throw Error('Résultat invalide');
 if(!whole(kills,1e9)||!whole(fusions,1e6))throw Error('Mesures invalides');
 if(r.assisted)throw Error('Partie assistée : hors classement');
 const S=SCORE_RULES,w=r.wavesCleared;
 if(r.durationSeconds<w*S.minSecondsPerWave||kills>w*S.killsPerWave+S.killsBase||fusions>w*S.fusionsPerWave+S.fusionsBase)throw Error('Résultat impossible');
 return w*10000+Math.min(9999,kills*10+fusions*20);}
/** Vrai si la partie a été ouverte en ligne assez tôt pour avoir réellement duré ce temps ; faux pour un envoi différé. */
export function openedInTime(result,startedAt,now){return (now-startedAt)/1000+SCORE_RULES.graceSeconds>=result.durationSeconds/SCORE_RULES.maxSpeed;}

// ---- Étoiles premium : le prix et le montant viennent toujours du serveur, jamais de la requête.
export const PREMIUM=Object.freeze({
 packs:Object.freeze({small:300,medium:700,large:1600}),
 goods:Object.freeze({'premium-pass':500,'exchange-500':100,'exchange-2500':400,'premium-comet':150,'premium-nebula':120}),
 once:Object.freeze(['premium-pass','premium-comet','premium-nebula'])});
