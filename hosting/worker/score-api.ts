import {scoreOf,openedInTime,entryMeta,entryOf,receiptOf,RANK_SQL as Q,tagOf} from './server-rules.mjs';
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
  const valid=(board:string,mode:string)=>(board==='all'||BOARDS.includes(board))&&['endless','story'].includes(mode);
  const best=async(mode:string)=>(await db.prepare(Q.best).bind(p!.id,mode).first<{score:number|null}>())!.score;
  const rank=async(score:number|null,mode:string)=>score===null?null:1+Number((await db.prepare(Q.above).bind(mode,score).first<{n:number}>())!.n);
  if(req.method==='GET'){
   if(url.pathname==='/api/player')return send(200,{...p,tag:tagOf(p.id)});
   if(url.pathname==='/api/friends')return send(200,await friendsAPI.list(db,p.id,url.searchParams.get('board')||'all',url.searchParams.get('mode')||'endless',valid));
   const mode=url.searchParams.get('mode')||'endless';
   if(url.pathname==='/api/rivals'){if(!valid('all',mode))throw Error();const rows=(await db.prepare(Q.rivals).bind(mode,'all','all').all<{score:number,name:string,waves:number,player:string}>()).results,c=await db.prepare(Q.counts).bind(mode,'all','all').first<{runs:number}>();
    return send(200,{total:c!.runs,rows:rows.map(r=>({score:r.score,name:r.name,waves:r.waves,...(r.player===p!.id?{mine:true}:{})}))});}
   if(url.pathname!=='/api/leaderboard')return send(404,{error:'Introuvable'});
   const board=url.searchParams.get('board')||'all';if(!valid(board,mode))throw Error();
   const all=async(q:string,...x:unknown[])=>(await db.prepare(q).bind(mode,board,board,...x).all()).results.map((r:unknown)=>entryOf(r,p!.id));
   const mine=(await all(Q.mine,p.id))[0],counts=await db.prepare(Q.counts).bind(mode,board,board).first();
   return send(200,{scope:'server',board,mode,rows:await all(Q.top),recent:await all(Q.recent),neighbors:mine?await all(Q.near,Math.max(1,mine.rank-3),mine.rank+3):[],mine:{best:mine?.score??null,rank:mine?.rank??null,history:await all(Q.history,p.id)},...counts});
  }
  if(!req.headers.get('Content-Type')?.startsWith('application/json'))return send(415,{error:'JSON requis'});
  if(Number(req.headers.get('Content-Length'))>16384)return send(413,{error:'Requête trop grande'});
  const text=await req.text();if(new TextEncoder().encode(text).length>16384)return send(413,{error:'Requête trop grande'});const body=JSON.parse(text||'{}');
  if(url.pathname==='/api/player'){p.name=nameOf(body.name);await db.prepare('UPDATE players SET name=? WHERE id=?').bind(p.name,p.id).run();return send(200,{...p,tag:tagOf(p.id)});}
  if(url.pathname==='/api/friends')return send(200,await friendsAPI.change(db,p.id,body));
  if(url.pathname==='/api/runs'){
   const {sessionId,board='starlit-v1',mode='endless'}=body;if(typeof sessionId!=='string'||!/^[a-zA-Z0-9-]{1,120}$/.test(sessionId)||board==='all'||!valid(board,mode))throw Error();
   await db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?,?,?,?)').bind(sessionId,p.id,board,mode,Date.now()).run();
   const s=await db.prepare('SELECT * FROM sessions WHERE id=?').bind(sessionId).first();if(s?.player!==p.id||s.board!==board||s.mode!==mode)throw Error();return send(200,{sessionId,board,mode});
  }
  if(url.pathname!=='/api/scores')return send(404,{error:'Introuvable'});
  const s=await db.prepare('SELECT * FROM sessions WHERE id=? AND player=?').bind(body.sessionId,p.id).first<{id:string,board:string,mode:string,created:number}>();if(!s)throw Error();
  const kills=body.runStats?.kills??0,score=scoreOf(body),m=entryMeta(body);
  await db.prepare('INSERT OR IGNORE INTO score_checks VALUES(?,?)').bind(s.id,openedInTime(body,s.created,Date.now())?1:0).run();
  // L'ancien record, son rang et l'instantané du profil sont figés dans la même insertion atomique que le résultat.
  await db.prepare(`INSERT OR IGNORE INTO scores(session,player,board,mode,score,waves,kills,duration,outcome,created,previous_best,previous_rank,receipt,name,banner,icon,icon_level,assistance,ranked)
   SELECT ?,?,?,?,?,?,?,?,?,?,old.best,CASE WHEN old.best IS NULL THEN NULL ELSE 1+(SELECT COUNT(*) FROM scores WHERE mode=? AND ranked=1 AND score>old.best) END,'',?,?,?,?,?,?
   FROM (SELECT MAX(score) AS best FROM scores WHERE player=? AND mode=? AND ranked=1) old`).bind(s.id,p.id,s.board,s.mode,score,body.wavesCleared,kills,body.durationSeconds,body.outcome,Date.now(),s.mode,p.name,m.banner,m.icon,m.iconLevel,m.assistance,m.ranked,p.id,s.mode).run();
  const saved=await db.prepare('SELECT * FROM scores WHERE session=?').bind(s.id).first<{receipt:string,previous_best:number|null,previous_rank:number|null,score:number,ranked:number,assistance:string}>();if(!saved)throw Error();if(saved.receipt)return send(200,JSON.parse(saved.receipt));
  const receipt=receiptOf({sessionId:s.id,score:saved.score,board:s.board,mode:s.mode,ranked:saved.ranked,previousBest:saved.previous_best,previousRank:saved.previous_rank,rank:await rank(await best(s.mode),s.mode),entryRank:await rank(saved.score,s.mode),assistance:saved.assistance});
  await db.prepare("UPDATE scores SET receipt=? WHERE session=? AND receipt=''").bind(JSON.stringify(receipt),s.id).run();
  const final=await db.prepare('SELECT receipt FROM scores WHERE session=?').bind(s.id).first<{receipt:string}>();return send(200,JSON.parse(final!.receipt));
 }catch(error){console.error('score-api',error instanceof Error?error.message:'invalid request');return send(400,{error:'Requête ou résultat invalide'});}
}
