import {etFetch} from './net40.js';
// V39 — ET-059 compte joueur (client). Carte « Compte » ajoutée en haut de Mon carnet (#/profile) et des Paramètres
// (#/settings). Créer un compte envoie la progression locale (migration) ; se connecter sur un autre appareil la récupère ;
// ensuite chaque sauvegarde du jeu est synchronisée (après 3 s de calme, et à la fermeture de la page).
// En cas de modification sur un autre appareil : choix explicite entre la progression du compte et celle de cet appareil.
const PREFIX='elemental-tower',META_KEY='elemental-tower.account39.v1',EXCLUDED=new Set(['elemental-tower.pending-scores.v1',META_KEY]);
const ROUTES=new Set(['#/profile','#/settings']);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawSet=Storage.prototype.setItem,rawRemove=Storage.prototype.removeItem;
const tracked=k=>typeof k==='string'&&k.startsWith(PREFIX)&&!EXCLUDED.has(k);

export function snapshot(storage=localStorage){const out={};for(let i=0;i<storage.length;i++){const k=storage.key(i);if(tracked(k))out[k]=storage.getItem(k);}return out;}
export function applySnapshot(data,storage=localStorage){const keep=new Set(Object.keys(data||{}));const drop=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(tracked(k)&&!keep.has(k))drop.push(k);}
 for(const k of drop)rawRemove.call(storage,k);for(const [k,v] of Object.entries(data||{}))if(tracked(k))rawSet.call(storage,k,v);}
const same=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const meaningful=d=>Object.keys(d).length>0;

export class AccountClient{
 constructor(onChange=()=>{}){this.onChange=onChange;this.info=null;this.state='idle';this.error='';this.notice='';this.recovery=null;this.conflict=null;this.form=null;this.timer=0;this.meta=this.readMeta();}
 readMeta(){try{return JSON.parse(localStorage.getItem(META_KEY)||'null')||{};}catch{return {};}}
 writeMeta(m){this.meta={...this.meta,...m};try{rawSet.call(localStorage,META_KEY,JSON.stringify(this.meta));}catch{}}
 clearMeta(){this.meta={};try{rawRemove.call(localStorage,META_KEY);}catch{}}
 async api(path,body){const r=await etFetch('/api/account'+(path?'/'+path:''),{method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,keepalive:!!body&&JSON.stringify(body).length<60000,signal:AbortSignal.timeout(8000)});
  const json=await r.json().catch(()=>({}));if(!r.ok){const e=Error(json.error||'Service de comptes indisponible');e.status=r.status;e.body=json;throw e;}return json;}
 async refresh(){try{this.info=await this.api('');if(!this.info.signedIn&&this.meta.email)this.clearMeta();this.error='';}catch{this.info=null;this.error='Service de comptes indisponible. Le jeu reste jouable hors ligne.';}this.onChange();return this.info;}
 get signedIn(){return !!this.info?.signedIn;}
 async register(email,password,name){this.state='busy';this.onChange();try{const r=await this.api('register',{email,password,name,profile:snapshot()});this.info=r;this.recovery=r.recoveryCode;this.writeMeta({email:r.email,revision:r.revision,syncedAt:Date.now()});this.form=null;this.notice='Compte créé. Votre progression est sauvegardée.';this.error='';}
  catch(e){this.error=e.message;}finally{this.state='idle';this.onChange();}}
 async login(email,password){this.state='busy';this.onChange();try{const r=await this.api('login',{email,password});this.info=r;this.form=null;this.error='';const local=snapshot(),remote=r.profile.data||{};
   this.writeMeta({email:r.email,revision:r.profile.revision});
   if(meaningful(local)&&meaningful(remote)&&!same(local,remote)){this.conflict={reason:'login',remote:r.profile};this.notice='';}
   else if(meaningful(remote)){applySnapshot(remote);this.writeMeta({syncedAt:Date.now()});this.notice='Progression du compte chargée.';this.reload();}
   else{await this.push(true);this.notice='Connecté. La progression de cet appareil est sauvegardée.';}}
  catch(e){this.error=e.message;}finally{this.state='idle';this.onChange();}}
 async recover(email,code,newPassword){this.state='busy';this.onChange();try{const r=await this.api('recover',{email,recoveryCode:code,newPassword});this.info=r;this.recovery=r.recoveryCode;this.form=null;this.error='';this.writeMeta({email:r.email,revision:r.profile.revision});
   const local=snapshot(),remote=r.profile.data||{};if(meaningful(local)&&meaningful(remote)&&!same(local,remote))this.conflict={reason:'login',remote:r.profile};else if(meaningful(remote)){applySnapshot(remote);this.writeMeta({syncedAt:Date.now()});}
   this.notice='Mot de passe réinitialisé. Notez votre nouveau code de récupération.';}catch(e){this.error=e.message;}finally{this.state='idle';this.onChange();}}
 async logout(){try{await this.push();}catch{}try{await this.api('logout',{});}catch{}this.clearMeta();this.info={signedIn:false,providers:this.info?.providers};this.notice='Déconnecté. La progression reste aussi sur cet appareil.';this.onChange();}
 async changePassword(password,newPassword){try{await this.api('password',{password,newPassword});this.notice='Mot de passe modifié.';this.error='';this.form=null;}catch(e){this.error=e.message;}this.onChange();}
 async remove(password){try{await this.api('delete',{password});this.clearMeta();this.info={signedIn:false,providers:this.info?.providers};this.form=null;this.notice='Compte supprimé, avec ses scores et sa sauvegarde en ligne. La progression locale de cet appareil est conservée.';this.error='';}catch(e){this.error=e.message;}this.onChange();}
 // Synchronisation : envoie l'instantané local avec la révision connue ; 409 = modifiée ailleurs → choix du joueur.
 schedule(){if(!this.signedIn||this.conflict)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.push().catch(()=>{}),3000);}
 async push(force=false){if(!this.signedIn&&!force)return;try{const r=await this.api('profile',{data:snapshot(),baseRevision:this.meta.revision??0,force});this.writeMeta({revision:r.revision,syncedAt:r.updated});this.error='';}
  catch(e){if(e.status===409){const remote=await this.api('profile').catch(()=>null);if(remote&&same(remote.data,snapshot()))this.writeMeta({revision:remote.revision,syncedAt:remote.updated});else this.conflict={reason:'sync',remote};}else this.error='Synchronisation en attente (hors ligne ?).';}
  this.onChange();}
 async resolve(choice){const c=this.conflict;if(!c)return;this.conflict=null;if(choice==='remote'){const remote=c.remote||await this.api('profile');applySnapshot(remote.data);this.writeMeta({revision:remote.revision,syncedAt:Date.now()});this.notice='Progression du compte chargée.';this.reload();}
  else{await this.push(true);this.notice='La progression de cet appareil remplace celle du compte.';}this.onChange();}
 reload(){setTimeout(()=>location.reload(),400);}
}

// ---------------------------------------------------------------- Interface
const client=new AccountClient(()=>paint());
function since(t){if(!t)return 'jamais';const s=Math.round((Date.now()-t)/1000);return s<60?'à l’instant':s<3600?'il y a '+Math.round(s/60)+' min':'il y a '+Math.round(s/3600)+' h';}
function field(id,label,type,auto,extra=''){return `<label class="acc39-field" for="${id}"><span>${label}</span><input id="${id}" name="${id}" type="${type}" autocomplete="${auto}" required ${extra}></label>`;}
function formHTML(kind){
 if(kind==='register')return `<form class="acc39-form" data-acc39-submit="register"><h3>Créer un compte</h3>${field('acc39-email','E-mail','email','email','maxlength="254"')}${field('acc39-pass','Mot de passe','password','new-password','minlength="8" maxlength="200"')}${field('acc39-pass2','Confirmer le mot de passe','password','new-password','minlength="8"')}<p class="acc39-hint">8 caractères au moins, avec une lettre et un chiffre ou un symbole. Votre progression actuelle sera rattachée au compte.</p><div class="acc39-row"><button type="button" data-acc39="cancel">Annuler</button><button class="primary" type="submit">Créer le compte</button></div></form>`;
 if(kind==='login')return `<form class="acc39-form" data-acc39-submit="login"><h3>Se connecter</h3>${field('acc39-email','E-mail','email','username')}${field('acc39-pass','Mot de passe','password','current-password')}<div class="acc39-row"><button type="button" data-acc39="cancel">Annuler</button><button class="primary" type="submit">Se connecter</button></div><button type="button" class="acc39-link" data-acc39="recover">Mot de passe oublié ?</button></form>`;
 if(kind==='recover')return `<form class="acc39-form" data-acc39-submit="recover"><h3>Récupérer le compte</h3>${field('acc39-email','E-mail','email','username')}${field('acc39-code','Code de récupération','text','one-time-code','placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="19"')}${field('acc39-pass','Nouveau mot de passe','password','new-password','minlength="8"')}<div class="acc39-row"><button type="button" data-acc39="cancel">Annuler</button><button class="primary" type="submit">Valider</button></div></form>`;
 if(kind==='password')return `<form class="acc39-form" data-acc39-submit="password"><h3>Changer le mot de passe</h3>${field('acc39-pass','Mot de passe actuel','password','current-password')}${field('acc39-pass2','Nouveau mot de passe','password','new-password','minlength="8"')}<div class="acc39-row"><button type="button" data-acc39="cancel">Annuler</button><button class="primary" type="submit">Enregistrer</button></div></form>`;
 if(kind==='delete')return `<form class="acc39-form acc39-danger" data-acc39-submit="delete" role="alertdialog" aria-labelledby="acc39-del-title"><h3 id="acc39-del-title">Supprimer le compte ?</h3><p>Le compte, sa sauvegarde en ligne et ses scores au classement seront effacés définitivement. La progression locale de cet appareil reste disponible.</p>${field('acc39-pass','Mot de passe','password','current-password')}<div class="acc39-row"><button type="button" data-acc39="cancel">Annuler</button><button class="acc39-delete" type="submit">Supprimer définitivement</button></div></form>`;
 return '';}
function cardHTML(){const i=client.info,p=i?.providers||{};let h='<span class="eyebrow">COMPTE JOUEUR</span>';
 if(client.notice)h+=`<p class="acc39-notice" role="status">${esc(client.notice)}</p>`;if(client.error)h+=`<p class="acc39-error" role="alert">${esc(client.error)}</p>`;
 if(client.recovery)h+=`<div class="acc39-recovery" role="alert"><strong>Votre code de récupération</strong><code>${esc(client.recovery)}</code><p>Il remplace l’e-mail de récupération : notez-le en lieu sûr. Il ne sera plus affiché.</p><div class="acc39-row"><button type="button" data-acc39="copy">Copier</button><button class="primary" type="button" data-acc39="recovery-ok">C’est noté</button></div></div>`;
 else if(client.conflict)h+=`<div class="acc39-conflict" role="alertdialog" aria-labelledby="acc39-cf"><strong id="acc39-cf">Deux progressions différentes</strong><p>${client.conflict.reason==='login'?'Cet appareil et votre compte ont chacun une progression.':'La progression du compte a changé sur un autre appareil.'} Laquelle garder ?</p><div class="acc39-row"><button type="button" data-acc39="keep-remote">Celle du compte</button><button type="button" data-acc39="keep-local">Celle de cet appareil</button></div></div>`;
 else if(client.form)h+=formHTML(client.form);
 else if(!i)h+=`<h2>Compte</h2><p class="acc39-hint">Vérification…</p>`;
 else if(!i.signedIn)h+=`<h2>Sauvegardez votre progression</h2><p class="acc39-hint">Un compte garde vos gardiens, monnaies, achats et records, et les retrouve sur un autre appareil.</p><div class="acc39-row"><button class="primary" type="button" data-acc39="register">Créer un compte</button><button type="button" data-acc39="login">Se connecter</button></div><div class="acc39-row acc39-providers"><button type="button" disabled title="Bientôt disponible">Apple · bientôt</button><button type="button" disabled title="Bientôt disponible">Google · bientôt</button></div>`;
 else h+=`<h2>${esc(i.name)}</h2><p class="acc39-hint">Connecté : ${esc(i.emailHint)} · code joueur ${esc(i.tag)}<br>Synchronisé ${since(client.meta.syncedAt)}</p><div class="acc39-row"><button type="button" data-acc39="sync">Synchroniser</button><button type="button" data-acc39="password">Mot de passe</button><button type="button" data-acc39="logout">Se déconnecter</button></div><button type="button" class="acc39-link acc39-link-danger" data-acc39="delete">Supprimer le compte</button>`;
 return h;}
function paint(){const screen=document.getElementById('screen');if(!screen||!ROUTES.has(location.hash||'#/'))return;let card=screen.querySelector('section.account39');
 if(!card){card=document.createElement('section');card.className='card account39';card.setAttribute('aria-live','polite');const anchor=screen.querySelector('h1')?.parentElement===screen?screen.querySelector('h1'):null;
  const first=screen.querySelector('.card');(first?.parentElement||screen).insertBefore(card,first||null);if(anchor&&!first)anchor.after(card);}
 const focus=document.activeElement?.id;card.innerHTML=cardHTML();if(focus&&card.querySelector('#'+focus))card.querySelector('#'+focus).focus();else card.querySelector('form input')?.focus();}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-acc39]');if(!b)return;const a=b.dataset.acc39;client.error='';if(a!=='copy')client.notice='';
 if(['register','login','recover','password','delete'].includes(a)){client.form=a;return paint();}
 if(a==='cancel'){client.form=null;return paint();}
 if(a==='copy'){try{await navigator.clipboard.writeText(client.recovery);client.notice='Code copié.';}catch{client.notice='Copie impossible : notez le code à la main.';}return paint();}
 if(a==='recovery-ok'){client.recovery=null;return paint();}
 if(a==='sync'){client.notice='';await client.push();if(!client.error&&!client.conflict)client.notice='Progression synchronisée.';return paint();}
 if(a==='logout')return client.logout();
 if(a==='keep-remote')return client.resolve('remote');if(a==='keep-local')return client.resolve('local');});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-acc39-submit]');if(!f)return;e.preventDefault();const v=id=>f.querySelector('#'+id)?.value||'',kind=f.dataset.acc39Submit;
 if(kind==='register'){if(v('acc39-pass')!==v('acc39-pass2')){client.error='Les deux mots de passe sont différents.';return paint();}client.register(v('acc39-email'),v('acc39-pass'),document.getElementById('header-player-name')?.textContent||undefined);}
 if(kind==='login')client.login(v('acc39-email'),v('acc39-pass'));
 if(kind==='recover')client.recover(v('acc39-email'),v('acc39-code'),v('acc39-pass'));
 if(kind==='password')client.changePassword(v('acc39-pass'),v('acc39-pass2'));
 if(kind==='delete')client.remove(v('acc39-pass'));});

// Sauvegardes du jeu → synchronisation différée ; fermeture de page → envoi immédiat.
Storage.prototype.setItem=function(k,v){const r=rawSet.call(this,k,v);if(this===localStorage&&tracked(k))client.schedule();return r;};
Storage.prototype.removeItem=function(k){const r=rawRemove.call(this,k);if(this===localStorage&&tracked(k))client.schedule();return r;};
addEventListener('pagehide',()=>{if(client.signedIn&&!client.conflict&&client.timer){clearTimeout(client.timer);client.push().catch(()=>{});}});
new MutationObserver(()=>{if(ROUTES.has(location.hash)&&!document.querySelector('#screen section.account39'))paint();}).observe(document.getElementById('screen')||document.body,{childList:true});
addEventListener('hashchange',()=>setTimeout(paint,0));
client.refresh().then(paint);
globalThis.ElementalAccount39=client;
