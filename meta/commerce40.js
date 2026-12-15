// V40 — MON-009 et préparation des achats intégrés (Apple, Google) et des publicités récompensées.
// Par défaut (playtest) : rien ne change, les achats et la publicité restent simulés. Une version « release » (posée par
// scripts/build-mobile.mjs sur <html data-et-release>) retire toute simulation : sans fournisseur branché, rien n'est vendu.
// Brancher un fournisseur : ETCommerce40.useStore({products,purchase}) et ETCommerce40.useAds({rewarded}).
const KEY='et-funnel40.v1'; // hors préfixe « elemental-tower » : jamais synchronisé ni envoyé
const STEPS=['boutique-vue','pass-vu','offre-choisie','achat-confirme','achat-refuse','achat-annule','achat-attente','pass-premium','article-premium','pub-proposee','pub-terminee','indisponible'];
const day=()=>new Date().toISOString().slice(0,10);
export class Funnel{
 constructor(storage){this.storage=storage;this.data=this.read();}
 read(){try{const v=JSON.parse(this.storage.getItem(KEY)||'null');return v&&v.schema===1&&v.days&&typeof v.days==='object'?v:{schema:1,days:{}};}catch{return {schema:1,days:{}};}}
 /** Compteurs par jour, étape et offre. Aucun identifiant, aucune adresse, aucun envoi réseau. */
 track(step,offer=''){if(!STEPS.includes(step))return false;const id=step+(offer?':'+String(offer).replace(/[^a-z0-9-]/gi,'').slice(0,40):''),d=this.data.days[day()]??={};d[id]=(d[id]||0)+1;const keys=Object.keys(this.data.days).sort();for(const k of keys.slice(0,Math.max(0,keys.length-90)))delete this.data.days[k];try{this.storage.setItem(KEY,JSON.stringify(this.data));return true;}catch{return false;}}
 totals(){const out={};for(const d of Object.values(this.data.days))for(const [k,n] of Object.entries(d)){const s=k.split(':')[0];out[s]=(out[s]||0)+n;}return out;}
 /** Taux de passage de chaque étape à la suivante, ou null sans donnée. */
 rates(){const t=this.totals(),r=(a,b)=>t[a]?Math.round((t[b]||0)/t[a]*1000)/10:null;return {vueVersOffre:r('boutique-vue','offre-choisie'),offreVersAchat:r('offre-choisie','achat-confirme'),pubTerminee:r('pub-proposee','pub-terminee')};}
 clear(){this.data={schema:1,days:{}};try{this.storage.removeItem(KEY);}catch{}}
}
export class Commerce{
 constructor({storage,release=false}){this.release=release;this.funnel=new Funnel(storage);this.store=null;this.ads=null;}
 useStore(store){if(typeof store?.purchase!=='function')throw Error('Fournisseur d’achats invalide');this.store=store;}
 useAds(ads){if(typeof ads?.rewarded!=='function')throw Error('Fournisseur de publicité invalide');this.ads=ads;}
 get canBuy(){return !this.release||!!this.store;}
 get canWatch(){return !this.release||!!this.ads;}
 /** Vrai si le fournisseur réel doit prendre la main à la place de la simulation. */
 get live(){return !!this.store;}
 async purchase(pack){this.funnel.track('offre-choisie',pack);if(!this.store){this.funnel.track('indisponible',pack);return {status:'unavailable'};}
  let r;try{r=await this.store.purchase(pack);}catch{r={status:'declined'};}const status=['confirmed','cancelled','declined','pending'].includes(r?.status)?r.status:'declined';this.funnel.track({confirmed:'achat-confirme',cancelled:'achat-annule',declined:'achat-refuse',pending:'achat-attente'}[status],pack);return {...r,status};}
 async rewarded(placement){this.funnel.track('pub-proposee',placement);if(!this.ads)return false;let ok=false;try{ok=await this.ads.rewarded(placement)===true;}catch{}if(ok)this.funnel.track('pub-terminee',placement);return ok;}
}
if(typeof document!=='undefined'){
 const commerce=globalThis.ETCommerce40=new Commerce({storage:localStorage,release:document.documentElement.hasAttribute('data-et-release')}),{funnel}=commerce;
 const route=()=>{const r=location.hash.replace(/^#\//,'').split('/')[0];if(r==='shop')funnel.track('boutique-vue');if(r==='pass')funnel.track('pass-vu');};addEventListener('hashchange',route);route();
 let last='';
 const say=t=>{const d=document.createElement('dialog');d.className='card';d.innerHTML='<h2>Boutique</h2><p></p><button class="primary wide">Fermer</button>';d.querySelector('p').textContent=t;d.querySelector('button').onclick=()=>{d.close();d.remove();};document.body.append(d);d.showModal();};
 // Écoute en phase de capture : compte les étapes et, si besoin, remplace la simulation par le vrai fournisseur.
 document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-pack343],[data-credit-pack346],[data-status343],[data-buy-pass343],[data-premium-good343],[data-credit343],[data-test346],[data-qa-run343],[data-qa-unlock347],[data-ad-choices40]');if(!b)return;if('adChoices40'in b.dataset)return void commerce.ads?.choices?.()?.catch?.(()=>{});const d=b.dataset,pack=d.pack343||d.creditPack346;
  if(pack){last=pack;if(!commerce.release&&!commerce.live){funnel.track('offre-choisie',pack);return;}e.preventDefault();e.stopImmediatePropagation();const r=await commerce.purchase(pack);if(r.status==='unavailable')say('Les achats ne sont pas encore disponibles.');else if(r.status==='declined')say('L’achat n’a pas abouti. Aucun débit n’a été effectué par le jeu.');else if(r.status==='pending')say('Paiement en cours de validation. Vos étoiles arriveront dès la confirmation.');else if(r.status==='confirmed')say('Achat confirmé. Vos étoiles premium sont disponibles.');return;}
  if(d.status343)return void funnel.track({confirmed:'achat-confirme',cancelled:'achat-annule',declined:'achat-refuse'}[d.status343],last);
  if('buyPass343'in d)return void funnel.track('pass-premium');if(d.premiumGood343)return void funnel.track('article-premium',d.premiumGood343);
  if(commerce.release){e.preventDefault();e.stopImmediatePropagation();}},true);
}
