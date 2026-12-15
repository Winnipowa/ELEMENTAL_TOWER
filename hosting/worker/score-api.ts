import {scoreOf,openedInTime} from './server-rules.mjs';
import {accountAPI} from './account-api.ts';
import type {StoreEnv} from './billing.ts';
import {nativeBridge} from './native.ts';
import {friendsAPI} from './friends-api.ts';
// Plateaux : même liste que meta/data/boards.json (vérifiée par tests/worker40.test.mjs). Copie volontaire : le Worker se construit seul.
export const BOARDS=['starlit-v1', 'foret-v1', 'crepuscule-v1'];
const nameOf=(s:unknown)=>String(s||'Voyageur').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,24)||'Voyageur';
const limits=new Map<string,{at:number,n:number}>();
export const scoreAPI=(req:Request,db:D1Database,env:StoreEnv={})=>nativeBridge(req,r=>routes(r,db,env));
async function routes(req:Request,db:D1Database,env:StoreEnv){
 const url=new URL(req.url);let cookie='';
 if(url.pathname.startsWith('/api/account')||url.pathname.startsWith('/api/wallet')||url.pathname.startsWith('/api/purchases'))return accountAPI(req,db,env);
 const send=(status:number,value:unknown)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});
 try{
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return send(403,{error:'Origine refusée'});
  if(!['GET','POST'].includes(req.method))return send(405,{error:'Méthode refusée'});
  const id=/et_player=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.get('Cookie')||'')?.[1];
  let p=id?await db.prepare('SELECT id,name FROM players WHERE id=?').bind(id).first<{id:string,name:string}>():null;
  if(!p){p={id:crypto.randomUUID(),name:'Voyageur'};await db.prepare('INSERT INTO players VALUES(?,?,?)').bind(p.id,p.name,Date.now()).run();cookie='et_player='+p.id+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=31536000';}
  const now=Date.now(),bucket=limits.get(p.id)||{at:now,n:0};if(now-bucket.at>60000){bucket.at=now;bucket.n=0;}bucket.n++;limits.set(p.id,bucket);if(limits.size>10000)limits.delete(limits.keys().next().value!);if(bucket.n>180)return send(429,{error:'Trop de requêtes'});
  const valid=(board:string,mode:string)=>BOARDS.includes(board)&&['endless','story'].includes(mode);
  const best=async(player:string,board:string,mode:string)=>(await db.prepare('SELECT MAX(score) AS value FROM scores WHERE player=? AND board=? AND mode=?').bind(player,board,mode).first<{value:number|null}>())!.value;
  const rank=async(score:number|null,board:string,mode:string)=>score===null?null:1+Number((await db.prepare('SELECT COUNT(*) AS n FROM (SELECT MAX(score) AS best FROM scores WHERE board=? AND mode=? GROUP BY player) WHERE best>?').bind(board,mode,score).first<{n:number}>())!.n);
  if(req.method==='GET'){
   if(url.pathname==='/api/player')return send(200,{...p,tag:p.id.replaceAll('-','').slice(0,12).toUpperCase()});
   if(url.pathname==='/api/friends')return send(200,await friendsAPI.list(db,p.id,url.searchParams.get('board')||'starlit-v1',url.searchParams.get('mode')||'endless',valid));
   if(url.pathname!=='/api/leaderboard')return send(404,{error:'Introuvable'});
   const board=url.searchParams.get('board')||'starlit-v1',mode=url.searchParams.get('mode')||'endless';if(!valid(board,mode))throw Error();
   const rows=(await db.prepare('SELECT s.player AS id,p.name,MAX(s.score) AS score FROM scores s JOIN players p ON p.id=s.player WHERE board=? AND mode=? GROUP BY s.player ORDER BY score DESC,s.player LIMIT 50').bind(board,mode).all<{id:string,name:string,score:number}>()).results;
   const ranked=await Promise.all(rows.map(async r=>({name:r.name,tag:r.id.replaceAll('-','').slice(0,12).toUpperCase(),score:r.score,mine:r.id===p!.id,rank:await rank(r.score,board,mode)})));
   const recent=(await db.prepare("SELECT p.name,substr(replace(p.id,'-',''),1,12) AS tag,s.score,s.waves,s.created FROM scores s JOIN players p ON p.id=s.player WHERE board=? AND mode=? ORDER BY s.created DESC,s.rowid DESC LIMIT 20").bind(board,mode).all()).results;
   const mine=await best(p.id,board,mode),counts=await db.prepare('SELECT COUNT(DISTINCT player) AS players,COUNT(*) AS runs FROM scores WHERE board=? AND mode=?').bind(board,mode).first();
   const myRank=await rank(mine,board,mode);
   const neighbors=myRank===null?[]:(await db.prepare('WITH bests AS (SELECT s.player AS id,p.name,MAX(s.score) AS score FROM scores s JOIN players p ON p.id=s.player WHERE board=? AND mode=? GROUP BY s.player), ranked AS (SELECT *,RANK() OVER (ORDER BY score DESC) AS rank FROM bests) SELECT * FROM ranked WHERE rank BETWEEN ? AND ? ORDER BY score DESC,id LIMIT 25').bind(board,mode,Math.max(1,myRank-2),myRank+2).all<{id:string,name:string,score:number,rank:number}>()).results.map(r=>({name:r.name,tag:r.id.replaceAll('-','').slice(0,12).toUpperCase(),score:r.score,rank:r.rank,mine:r.id===p!.id}));
   return send(200,{scope:'server',board,mode,rows:ranked,recent,neighbors,mine:{best:mine,rank:myRank},...counts});
  }
  if(!req.headers.get('Content-Type')?.startsWith('application/json'))return send(415,{error:'JSON requis'});
  if(Number(req.headers.get('Content-Length'))>16384)return send(413,{error:'Requête trop grande'});
  const text=await req.text();if(new TextEncoder().encode(text).length>16384)return send(413,{error:'Requête trop grande'});const body=JSON.parse(text||'{}');
  if(url.pathname==='/api/player'){p.name=nameOf(body.name);await db.prepare('UPDATE players SET name=? WHERE id=?').bind(p.name,p.id).run();return send(200,{...p,tag:p.id.replaceAll('-','').slice(0,12).toUpperCase()});}
  if(url.pathname==='/api/friends')return send(200,await friendsAPI.change(db,p.id,body));
  if(url.pathname==='/api/runs'){
   const {sessionId,board='starlit-v1',mode='endless'}=body;if(typeof sessionId!=='string'||!/^[a-zA-Z0-9-]{1,120}$/.test(sessionId)||!valid(board,mode))throw Error();
   await db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?,?,?,?)').bind(sessionId,p.id,board,mode,Date.now()).run();
   const s=await db.prepare('SELECT * FROM sessions WHERE id=?').bind(sessionId).first();if(s?.player!==p.id||s.board!==board||s.mode!==mode)throw Error();return send(200,{sessionId,board,mode});
  }
  if(url.pathname!=='/api/scores')return send(404,{error:'Introuvable'});
  const s=await db.prepare('SELECT * FROM sessions WHERE id=? AND player=?').bind(body.sessionId,p.id).first<{id:string,board:string,mode:string,created:number}>();if(!s)throw Error();
  const kills=body.runStats?.kills??0,score=scoreOf(body);
  await db.prepare('INSERT OR IGNORE INTO score_checks VALUES(?,?)').bind(s.id,openedInTime(body,s.created,Date.now())?1:0).run();
  // Previous best and rank are captured in the same atomic insert as the result.
  await db.prepare(`INSERT OR IGNORE INTO scores(session,player,board,mode,score,waves,kills,duration,outcome,created,previous_best,previous_rank,receipt)
   SELECT ?,?,?,?,?,?,?,?,?,?,old.best,CASE WHEN old.best IS NULL THEN NULL ELSE 1+(SELECT COUNT(*) FROM (SELECT MAX(score) AS best FROM scores WHERE board=? AND mode=? GROUP BY player) WHERE best>old.best) END,''
   FROM (SELECT MAX(score) AS best FROM scores WHERE player=? AND board=? AND mode=?) old`).bind(s.id,p.id,s.board,s.mode,score,body.wavesCleared,kills,body.durationSeconds,body.outcome,Date.now(),s.board,s.mode,p.id,s.board,s.mode).run();
  const saved=await db.prepare('SELECT * FROM scores WHERE session=?').bind(s.id).first<{receipt:string,previous_best:number|null,previous_rank:number|null,score:number}>();if(!saved)throw Error();if(saved.receipt)return send(200,JSON.parse(saved.receipt));
  const personalBest=Math.max(saved.score,saved.previous_best??0),position=await rank(personalBest,s.board,s.mode),newRecord=saved.previous_best===null||saved.score>saved.previous_best;
  const receipt={sessionId:s.id,score:saved.score,best:personalBest,rank:position,previousBest:saved.previous_best,newRecord,placesGained:newRecord&&saved.previous_rank!==null?Math.max(0,saved.previous_rank-position!):0,board:s.board,mode:s.mode};
  await db.prepare("UPDATE scores SET receipt=? WHERE session=? AND receipt=''").bind(JSON.stringify(receipt),s.id).run();
  const final=await db.prepare('SELECT receipt FROM scores WHERE session=?').bind(s.id).first<{receipt:string}>();return send(200,JSON.parse(final!.receipt));
 }catch(error){console.error('score-api',error instanceof Error?error.message:'invalid request');return send(400,{error:'Requête ou résultat invalide'});}
}
