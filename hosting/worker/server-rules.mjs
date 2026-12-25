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
 const S=SCORE_RULES,w=r.wavesCleared;
 if(r.durationSeconds<w*S.minSecondsPerWave||kills>w*S.killsPerWave+S.killsBase||fusions>w*S.fusionsPerWave+S.fusionsBase)throw Error('Résultat impossible');
 return w*10000+Math.min(9999,kills*10+fusions*20);}
// V40 : le classement contient UNE entrée par partie valide. Chaque entrée garde l'identité du joueur au moment du score.
// Décision du 25/12 (MON-001 / MON-003) : une partie avec résurrection, renfort, publicité ou sort payé est classée comme les autres.
// Seul l'outil de test qui débloque tous les gardiens reste hors classement.
export const RANKING_RULES=Object.freeze({unranked:Object.freeze(['test-roster']),top:100,history:50,rivals:1000});
const ASSISTS=['revive-premium','revive-ad','boost-damage','boost-gold','boost-shield','ad-augment','ad-reroll','spell-ad','spell-premium','spell-pass','spell-euro','test-roster'];
const slug=(v,re)=>typeof v==='string'&&re.test(v)?v:'';
export function entryMeta(r){const listed=Array.isArray(r.assistance)?ASSISTS.filter(a=>r.assistance.includes(a)):[],assistance=r.assisted&&!listed.length?['autre']:listed,p=r.profile||{},icon=slug(p.icon,/^[a-z]-[a-z0-9-]{1,40}$/);
 return {banner:slug(p.banner,/^banner-[a-z0-9-]{1,30}$/),icon,iconLevel:icon&&Number.isInteger(p.iconLevel)?Math.max(0,Math.min(5,p.iconLevel)):0,assistance:assistance.join(','),ranked:assistance.some(a=>RANKING_RULES.unranked.includes(a))?0:1};}
const COLS='s.session,s.player,s.name,s.banner,s.icon,s.icon_level,s.score,s.waves,s.created,s.mode,s.board,s.assistance,s.ranked';
// Paramètres de chaque requête : mode, plateau, plateau (« all » = toutes les cartes), puis les suivants.
const RANKED=`WITH r AS (SELECT ${COLS},RANK() OVER (ORDER BY s.score DESC) AS rank FROM scores s WHERE s.mode=? AND s.ranked=1 AND (?='all' OR s.board=?))`;
export const RANK_SQL=Object.freeze({
 top:RANKED+` SELECT * FROM r ORDER BY score DESC,created,session LIMIT ${RANKING_RULES.top}`,
 mine:RANKED+' SELECT * FROM r WHERE player=? ORDER BY score DESC,created LIMIT 1',
 near:RANKED+' SELECT * FROM r WHERE rank BETWEEN ? AND ? ORDER BY score DESC,created,session LIMIT 25',
 friends:RANKED+" SELECT * FROM r WHERE player=? OR player IN (SELECT f.target FROM follows f JOIN follows b ON b.player=f.target AND b.target=f.player WHERE f.player=?) ORDER BY score DESC,created,session LIMIT 100",
 rivals:RANKED+` SELECT score,name,waves,player FROM r ORDER BY score DESC LIMIT ${RANKING_RULES.rivals}`,
 recent:`SELECT ${COLS} FROM scores s WHERE s.mode=? AND s.ranked=1 AND (?='all' OR s.board=?) ORDER BY s.created DESC,s.rowid DESC LIMIT 20`,
 history:`SELECT ${COLS} FROM scores s WHERE s.mode=? AND (?='all' OR s.board=?) AND s.player=? ORDER BY s.created DESC,s.rowid DESC LIMIT ${RANKING_RULES.history}`,
 counts:"SELECT COUNT(DISTINCT player) AS players,COUNT(*) AS runs FROM scores WHERE mode=? AND ranked=1 AND (?='all' OR board=?)",
 above:'SELECT COUNT(*) AS n FROM scores WHERE mode=? AND ranked=1 AND score>?',
 best:'SELECT MAX(score) AS score FROM scores WHERE player=? AND mode=? AND ranked=1'});
export const tagOf=id=>id.replaceAll('-','').slice(0,12).toUpperCase();
export const entryOf=(r,player)=>({...(r.rank?{rank:Number(r.rank)}:{}),name:r.name||'Voyageur',tag:tagOf(r.player),banner:r.banner||'',icon:r.icon||'',iconLevel:r.icon_level||0,score:r.score,waves:r.waves,created:r.created,mode:r.mode,board:r.board,assistance:r.assistance?r.assistance.split(','):[],ranked:!!r.ranked,mine:r.player===player});
/** Reçu d'une partie : rang du joueur (sa meilleure partie), rang de cette partie, places gagnées par rapport à son ancien record. */
export function receiptOf({sessionId,score,board,mode,ranked,previousBest,previousRank,rank,entryRank,assistance}){const newRecord=!!ranked&&(previousBest===null||score>previousBest),best=ranked?Math.max(score,previousBest??0):previousBest;
 return {sessionId,score,best,rank,entryRank:ranked?entryRank:null,previousBest,previousRank,newRecord,placesGained:newRecord&&previousRank!==null?Math.max(0,previousRank-rank):0,board,mode,ranked:!!ranked,assistance};}
/** Vrai si la partie a été ouverte en ligne assez tôt pour avoir réellement duré ce temps ; faux pour un envoi différé. */
export function openedInTime(result,startedAt,now){return (now-startedAt)/1000+SCORE_RULES.graceSeconds>=result.durationSeconds/SCORE_RULES.maxSpeed;}

// ---- Étoiles premium : le prix et le montant viennent toujours du serveur, jamais de la requête.
export const PREMIUM=Object.freeze({
 packs:Object.freeze({small:300,medium:700,large:1600}),
 goods:Object.freeze({'premium-pass':500,'exchange-500':100,'exchange-2500':400,'premium-nebula':120}),
 once:Object.freeze(['premium-pass','premium-nebula'])});
