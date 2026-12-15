// V40 — accès à l'API. Sur le site : même origine et cookie, comme avant. Dans l'application installée : adresse complète du
// serveur (<html data-et-api>, posée par scripts/build-mobile.mjs) et jeton de joueur en en-tête, gardé sur l'appareil.
const KEY='et-player40.v1',root=typeof document==='undefined'?null:document.documentElement;
export const native=()=>!!globalThis.Capacitor?.isNativePlatform?.();
export const apiBase=()=>root?.dataset.etApi||'';
export async function etFetch(path,init={}){
 const base=apiBase();if(!base){if(native())throw Error('Serveur non configuré');return fetch(path,init);}
 const token=localStorage.getItem(KEY),r=await fetch(base+path,{...init,credentials:'omit',headers:{...init.headers,...(token?{'X-ET-Player':token}:{})}}),fresh=r.headers.get('X-ET-Player');
 if(fresh)localStorage.setItem(KEY,fresh);return r;}
