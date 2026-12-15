// V40 — amis du classement sur D1 : mêmes règles que scripts/score-service.mjs.
const tagOf=(id:string)=>id.replaceAll('-','').slice(0,12).toUpperCase();
type Row={id:string,name:string,mutual?:number};
export const friendsAPI={
 async list(db:D1Database,player:string,board:string,mode:string,valid:(b:string,m:string)=>boolean){
  if(!valid(board,mode))throw Error('Classement inconnu');
  const best=async(id:string)=>(await db.prepare('SELECT MAX(score) AS v FROM scores WHERE player=? AND board=? AND mode=?').bind(id,board,mode).first<{v:number|null}>())!.v;
  const row=async(p:Row)=>({tag:tagOf(p.id),name:p.name,score:await best(p.id)});
  const out=(await db.prepare('SELECT p.id,p.name,EXISTS(SELECT 1 FROM follows r WHERE r.player=p.id AND r.target=?) AS mutual FROM follows f JOIN players p ON p.id=f.target WHERE f.player=? ORDER BY p.name,p.id').bind(player,player).all<Row>()).results;
  const inc=(await db.prepare('SELECT p.id,p.name FROM follows f JOIN players p ON p.id=f.player WHERE f.target=? AND NOT EXISTS(SELECT 1 FROM follows r WHERE r.player=? AND r.target=f.player) ORDER BY p.name,p.id').bind(player,player).all<Row>()).results;
  const followed=await Promise.all(out.filter(p=>p.mutual).map(row)),outgoing=await Promise.all(out.filter(p=>!p.mutual).map(row)),incoming=await Promise.all(inc.map(row));
  const me=await db.prepare('SELECT id,name FROM players WHERE id=?').bind(player).first<Row>();
  const rows=[...followed.map(r=>({...r,mine:undefined as true|undefined})),{...await row(me!),mine:true as const}].filter(r=>r.score!==null).sort((a,b)=>b.score!-a.score!);
  return {board,mode,followed,outgoing,incoming,rows:rows.map(r=>({...r,rank:1+rows.filter(x=>x.score!>r.score!).length}))};
 },
 async change(db:D1Database,player:string,body:{tag?:unknown,action?:unknown}){
  const tag=String(body.tag||'').replace(/^#/,'').trim().toUpperCase(),action=String(body.action);
  if(!/^[A-F0-9]{12}$/.test(tag)||!['add','accept','remove'].includes(action))throw Error('Code invalide');
  const m=(await db.prepare("SELECT id FROM players WHERE upper(substr(replace(id,'-',''),1,12))=?").bind(tag).all<{id:string}>()).results;
  if(m.length!==1||m[0].id===player)throw Error('Joueur introuvable');const target=m[0].id;
  if(action==='remove'){await db.prepare('DELETE FROM follows WHERE (player=? AND target=?) OR (player=? AND target=?)').bind(player,target,target,player).run();return {ok:true};}
  const reverse=await db.prepare('SELECT 1 AS x FROM follows WHERE player=? AND target=?').bind(target,player).first();
  if(action==='accept'&&!reverse)throw Error('Invitation inexistante');if(action==='add'&&reverse)throw Error('Acceptez l’invitation reçue');
  if((await db.prepare('SELECT COUNT(*) AS n FROM follows WHERE player=?').bind(player).first<{n:number}>())!.n>=100)throw Error('Limite');
  await db.prepare('INSERT OR IGNORE INTO follows VALUES(?,?)').bind(player,target).run();return {ok:true};
 }};
