import './engine/rules347.js';
import './engine/souls345.js';
export const SOULS=[
 {id:'glint',name:'Étincelle',image:'./art/cosmetics/soul-glint.webp',text:ET345.get('glint').description},
 {id:'azure',name:'Azurine',image:'./art/cosmetics/soul-azure.webp',text:ET345.get('azure').description},
 {id:'bloom',name:'Pétaline',image:'./art/cosmetics/soul-bloom.webp',text:ET345.get('bloom').description},
 {id:'comet',name:'Comète',image:'./art/cosmetics/soul-comet.webp',text:ET345.get('comet').description}
];
export const MAPS=[
 {id:'night',board:'foret-v1',name:'Clairière des gardiens',image:'./art/galaxy/sanctuary-forest.png',text:'La carte de base. Une clairière sobre, huit socles le long d’un chemin de pierre.'},
 {id:'jade',board:'starlit-v1',name:'Lagune cosmique',image:'./art/galaxy/sanctuary-jade.png',text:'Une apparence turquoise de l’ancien terrain (Jardin stellaire), avec son propre parcours.'},
 {id:'dawn',board:'starlit-v1',name:'Ruines de comète',image:'./art/galaxy/sanctuary-dawn.png',text:'Une apparence dorée de l’ancien terrain (Jardin stellaire), avec son propre parcours.'},
 {id:'dusk',board:'crepuscule-v1',name:'Vallée du crépuscule',image:'./art/galaxy/sanctuary-dusk.png',text:'La seconde carte de base. Une vallée de pierre violette au crépuscule, offerte.'}
];
export const COSMETIC_GOODS=[
 {id:'soul-azure',cosmetic:'soul-azure',kind:'soul',value:'azure',cost:250,label:'Azurine',text:SOULS[1].text,image:SOULS[1].image},
 {id:'soul-bloom',cosmetic:'soul-bloom',kind:'soul',value:'bloom',cost:350,label:'Pétaline',text:SOULS[2].text,image:SOULS[2].image},
 {id:'soul-comet',cosmetic:'soul-comet',kind:'soul',value:'comet',cost:450,label:'Comète',text:SOULS[3].text,image:SOULS[3].image},
 {id:'map-jade',cosmetic:'map-jade',kind:'map',value:'jade',cost:650,label:'Lagune cosmique',text:MAPS[1].text,image:MAPS[1].image},
 {id:'map-dawn',cosmetic:'map-dawn',kind:'map',value:'dawn',cost:800,label:'Ruines de comète',text:MAPS[2].text,image:MAPS[2].image},
 {id:'map-dusk',cosmetic:'map-dusk',kind:'map',value:'dusk',cost:0,label:'Vallée du crépuscule',text:MAPS[3].text,image:MAPS[3].image},
 {id:'banner-tide',cosmetic:'banner-tide',kind:'banner',value:'banner-tide',cost:250,label:'Marée astrale',text:'Une bannière bleu lagon pour votre profil.',image:'./art/cosmetics/banner-tide.svg'},
 {id:'banner-crown',cosmetic:'banner-crown',kind:'banner',value:'banner-crown',cost:450,label:'Couronne stellaire',text:'Une bannière de profil aux reflets dorés.',image:'./art/cosmetics/banner-crown.svg'},
{"id": "banner-moon", "cosmetic": "banner-moon", "kind": "banner", "value": "banner-moon", "cost": 300, "label": "Lune de nacre", "text": "Bannière de profil · lune de nacre.", "image": "./art/cosmetics/banner-moon.svg"},
{"id": "banner-grove", "cosmetic": "banner-grove", "kind": "banner", "value": "banner-grove", "cost": 300, "label": "Jardin des astres", "text": "Bannière de profil · jardin des astres.", "image": "./art/cosmetics/banner-grove.svg"},
{"id": "banner-frost", "cosmetic": "banner-frost", "kind": "banner", "value": "banner-frost", "cost": 350, "label": "Éclat polaire", "text": "Bannière de profil · éclat polaire.", "image": "./art/cosmetics/banner-frost.svg"},
{"id": "banner-ember", "cosmetic": "banner-ember", "kind": "banner", "value": "banner-ember", "cost": 350, "label": "Braise céleste", "text": "Bannière de profil · braise céleste.", "image": "./art/cosmetics/banner-ember.svg"},
{"id": "banner-nebula", "cosmetic": "banner-nebula", "kind": "banner", "value": "banner-nebula", "cost": 400, "label": "Nébuleuse", "text": "Bannière de profil · nébuleuse.", "image": "./art/cosmetics/banner-nebula.svg"},
{"id": "banner-dawn", "cosmetic": "banner-dawn", "kind": "banner", "value": "banner-dawn", "cost": 400, "label": "Première aurore", "text": "Bannière de profil · première aurore.", "image": "./art/cosmetics/banner-dawn.svg"}
];
export const UNLOCKS=globalThis.ET347.UNLOCKS;
export function nextUnlock(j){return [...UNLOCKS].sort((a,b)=>a.wave-b.wave).find(g=>!j.state.guardians.includes(g.id))||null;}
export const soulOf=j=>SOULS.find(s=>s.id===j.state.soul)||SOULS[0];
export const mapOf=j=>MAPS.find(m=>m.id===j.state.skin)||MAPS[0];
