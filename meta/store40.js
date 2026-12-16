// V40 — magasins et publicités réels dans l'application installée. Modules natifs : mobile/native (achats) et AdMob (publicité).
// Rien n'est crédité sans la réponse du serveur, qui relit l'achat chez Apple ou Google (hosting/worker/billing.ts).
import {etFetch,native,apiBase} from './net40.js';
export const PRODUCTS={small:'etoiles_300',medium:'etoiles_700',large:'etoiles_1600'},IDS=Object.values(PRODUCTS),packOf=id=>Object.keys(PRODUCTS).find(k=>PRODUCTS[k]===id);
const post=async body=>{const r=await etFetch('/api/purchases/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error||'Vérification impossible'),{status:r.status});return j;};
/** cap : objet Capacitor ; grant({id,pack}) crédite une seule fois par identifiant et renvoie vrai si l'achat est enregistré. */
export async function connectStore(cap,grant){
 const ios=cap.getPlatform()==='ios',plugin=ios?'AppStoreBilling':'PlayBilling',call=(m,o={})=>cap.nativePromise(plugin,m,o);
 const info=await (await etFetch('/api/purchases')).json();if(!info.providers?.[ios?'apple':'google'])return null;
 const list=(await call('products',ios?{ids:IDS}:{subs:[],inapp:IDS})).products||[],prices={};for(const p of list){const pack=packOf(p.id||p.productId);if(pack)prices[pack]=p.price;}if(!Object.keys(prices).length)return null;
 const settle=async t=>{const v=ios?await post({store:'apple',transaction:t.id}):await post({store:'google',product:t.products[0],token:t.token});if(!await grant(v))throw Error('Crédit non enregistré');if(ios)await call('finish',{id:t.id});return v;};
 const open=t=>ios?!t.revoked&&!t.subscription:t.state===1;
 // Achats payés mais pas encore crédités (coupure réseau, paiement différé) : repris à chaque lancement.
 const resume=async()=>{const r=await call('purchases').catch(()=>({})),all=(ios?r.transactions:r.purchases)||[];let n=0;for(const t of all.filter(open))try{await settle(t);n++;}catch(e){console.warn('achat en attente',e.message);}return n;};
 cap.addListener?.(plugin,ios?'transactionUpdated':'purchasesUpdated',()=>{if(!busy)void resume();});let busy=false;
 return {prices,resume,async purchase(pack){busy=true;try{const r=await call('purchase',{productId:PRODUCTS[pack],accountId:info.account});
  if(ios?r.code==='annule':r.code===1)return {status:'cancelled'};const t=ios?r.transaction:r.purchases?.find(p=>p.products.includes(PRODUCTS[pack]));if(!t||!open(t))return {status:'pending'};
  // Payé mais serveur muet : l'achat reste ouvert et sera repris, il ne faut pas l'annoncer comme refusé.
  try{const v=await settle(t);return {status:'confirmed',id:v.id,pack:v.pack};}catch{return {status:'pending'};}}finally{busy=false;}}};}
/** Publicité récompensée AdMob, non personnalisée, après le consentement demandé par Google (UMP). Vrai seulement si la récompense est acquise. */
export async function connectAds(cap,adId,testing=false){
 const call=(m,o={})=>cap.nativePromise('AdMob',m,o);await call('initialize',{initializeForTesting:testing});
 let c=await call('requestConsentInfo').catch(()=>null);if(c?.isConsentFormAvailable&&c.status==='REQUIRED')c=await call('showConsentForm');if(!c||c.canRequestAds===false)return null;
 return {choices:()=>call('showPrivacyOptionsForm'),rewarded:()=>new Promise(resolve=>{let won=false,subs=[];const end=()=>{for(const s of subs)s?.remove?.();resolve(won);},on=(e,f)=>subs.push(cap.addListener('AdMob',e,f));
  on('onRewardedVideoAdReward',()=>{won=true;});on('onRewardedVideoAdDismissed',()=>setTimeout(end,150));on('onRewardedVideoAdFailedToShow',end);on('onRewardedVideoAdFailedToLoad',end);
  call('prepareRewardVideoAd',{adId,isTesting:testing,npa:true}).then(()=>call('showRewardVideoAd')).catch(end);})};}
export async function startNative40(commerce,journey,changed){
 if(!native())return;await null; // laisse app.js finir son initialisation avant le premier rendu
 const cap=globalThis.Capacitor,d=document.documentElement.dataset;
 const grant=async v=>{if(journey.hasTransaction40(v.id))return true;const ok=journey.storePack40(v.id,v.pack);if(ok)changed();return ok;};
 if(apiBase())try{const s=await connectStore(cap,grant);if(s){commerce.useStore(s);await s.resume();}}catch(e){console.warn('Boutique indisponible',e?.message||e);}
 const ad=cap.getPlatform()==='ios'?d.etAdIos:d.etAdAndroid;if(ad)try{const a=await connectAds(cap,ad,'etAdTest'in d);if(a)commerce.useAds(a);}catch(e){console.warn('Publicité indisponible',e?.message||e);}
 changed();}
