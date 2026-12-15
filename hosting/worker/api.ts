// V40 — API seule (comptes, classement, achats), pour un Worker Cloudflare indépendant du site. Configuration : hosting/wrangler.api.toml.
import {scoreAPI} from './score-api.ts';
import type {StoreEnv} from './billing.ts';
export default {fetch(req:Request,env:StoreEnv&{DB:D1Database}){return new URL(req.url).pathname.startsWith('/api/')?scoreAPI(req,env.DB,env):new Response('Elemental Tower API',{status:req.url.endsWith('/')?200:404});}};
