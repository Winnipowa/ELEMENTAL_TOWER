// V40 — application installée (Capacitor). Elle est servie depuis l'appareil, donc d'une autre origine que l'API : un cookie
// SameSite=Strict n'y circule pas. Le même jeton passe par l'en-tête X-ET-Player, seulement pour ces deux origines.
const ORIGINS=['capacitor://localhost','https://localhost'];
export async function nativeBridge(req:Request,next:(r:Request)=>Promise<Response>){
 const origin=req.headers.get('Origin')||'';if(!ORIGINS.includes(origin))return next(req);
 const cors={'Access-Control-Allow-Origin':origin,Vary:'Origin','Access-Control-Expose-Headers':'X-ET-Player'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST','Access-Control-Allow-Headers':'Content-Type, X-ET-Player','Access-Control-Max-Age':'86400'}});
 const headers=new Headers(req.headers),token=headers.get('X-ET-Player')||'';headers.delete('Origin');headers.delete('X-ET-Player');headers.delete('Cookie');if(/^[a-f0-9-]{36}$/.test(token))headers.set('Cookie','et_player='+token);
 const res=await next(new Request(req.url,{method:req.method,headers,body:req.method==='GET'||req.method==='HEAD'?undefined:await req.arrayBuffer()})),out=new Headers(res.headers),fresh=/et_player=([a-f0-9-]{36})/.exec(out.get('Set-Cookie')||'')?.[1];
 out.delete('Set-Cookie');for(const [k,v]of Object.entries(cors))out.set(k,v);if(fresh)out.set('X-ET-Player',fresh);return new Response(res.body,{status:res.status,headers:out});}
