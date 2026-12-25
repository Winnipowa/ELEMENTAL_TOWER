// V43 — composants de l'application : confirmation, pictogrammes des éléments et des rôles.
import './icons43.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHAPES=globalThis.ET43Icons;
export const pic43=id=>SHAPES[id]?`<svg class="pic43" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SHAPES[id]}</svg>`:'';
/** Question courte, réponse sous le pouce. Remplace window.confirm. Résout à true seulement sur le bouton d'action. */
export function ask43(title,yes='Confirmer',text=''){return new Promise(resolve=>{const d=document.createElement('dialog'),back=document.activeElement;d.className='ask43';d.setAttribute('aria-labelledby','ask43-title');
 d.innerHTML=`<h2 id="ask43-title">${esc(title)}</h2>${text?`<p>${esc(text)}</p>`:''}<footer class="foot43"><button type="button" data-ask43="no">Annuler</button><button type="button" class="primary" data-ask43="yes">${esc(yes)}</button></footer>`;
 let done=false;const end=v=>{if(done)return;done=true;d.close();d.remove();if(back?.isConnected)back.focus?.({preventScroll:true});resolve(v);};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-ask43]');if(b)end(b.dataset.ask43==='yes');else if(e.target===d)end(false);});d.addEventListener('cancel',e=>{e.preventDefault();end(false);});document.body.append(d);d.showModal();});}
