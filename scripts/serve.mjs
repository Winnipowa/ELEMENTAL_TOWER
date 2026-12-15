import {ScoreStore,scoreAPI} from './score-service.mjs';
import {accountAPI} from './account-service.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'};
export function createAppServer({scoreFile=':memory:'}={}){const scores=new ScoreStore(scoreFile),api=scoreAPI(scores),accounts=accountAPI(scores);const server=createServer(async(req,res)=>{
 try{
  if(await accounts(req,res,new URL(req.url,'http://localhost')))return;
  if(await api(req,res,new URL(req.url,'http://localhost')))return;
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/'){res.writeHead(302,{Location:'/meta/index.html'});return res.end();}
  if(!pathname.startsWith('/meta/')||pathname.split('/').some(p=>p.startsWith('.'))){res.writeHead(404);return res.end();}
  const path=resolve(root,'.'+pathname);
  if(!path.startsWith(resolve(root,'meta')+sep)){res.writeHead(404);return res.end();}
  const body=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404);res.end('Fichier introuvable');}
});server.on('close',()=>scores.close());return server;}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||4199),server=createAppServer({scoreFile:process.env.SCORE_DB||fileURLToPath(new URL('../server-data/scores-v351.sqlite',import.meta.url))});
 server.on('error',e=>{console.error(e.message);process.exitCode=1;});
 server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`Elemental Tower : http://127.0.0.1:${server.address().port}/meta/index.html`));
}
