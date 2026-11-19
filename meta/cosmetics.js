export const SOULS=[
 {id:'glint',name:'Étincelle',image:'./art/cosmetics/soul-glint.webp',text:'Une petite lumière pour veiller sur votre Nexus.'},
 {id:'azure',name:'Azurine',image:'./art/cosmetics/soul-azure.webp',text:'Une raie stellaire aux nageoires de cristal.'},
 {id:'bloom',name:'Pétaline',image:'./art/cosmetics/soul-bloom.webp',text:'Un esprit floral qui sème de petites étoiles.'},
 {id:'comet',name:'Comète',image:'./art/cosmetics/soul-comet.webp',text:'Une luciole dorée avec une queue de comète.'}
];
export const MAPS=[
 {id:'night',board:'starlit-v1',name:'Jardin stellaire',image:'./art/galaxy/sanctuary-night.png',text:'Le sanctuaire de départ. Huit emplacements dans une forêt bleutée.'},
 {id:'jade',board:'starlit-v1',name:'Lagune cosmique',image:'./art/galaxy/sanctuary-jade.png',text:'Une apparence turquoise du terrain de départ. Même parcours et mêmes règles.'},
 {id:'dawn',board:'starlit-v1',name:'Ruines de comète',image:'./art/galaxy/sanctuary-dawn.png',text:'Une apparence dorée sous un ciel d’azur. Même parcours et mêmes règles.'}
];
export const COSMETIC_GOODS=[
 {id:'soul-azure',cosmetic:'soul-azure',kind:'soul',value:'azure',cost:250,label:'Azurine',text:SOULS[1].text,image:SOULS[1].image},
 {id:'soul-bloom',cosmetic:'soul-bloom',kind:'soul',value:'bloom',cost:350,label:'Pétaline',text:SOULS[2].text,image:SOULS[2].image},
 {id:'soul-comet',cosmetic:'soul-comet',kind:'soul',value:'comet',cost:450,label:'Comète',text:SOULS[3].text,image:SOULS[3].image},
 {id:'map-jade',cosmetic:'map-jade',kind:'map',value:'jade',cost:650,label:'Lagune cosmique',text:MAPS[1].text,image:MAPS[1].image},
 {id:'map-dawn',cosmetic:'map-dawn',kind:'map',value:'dawn',cost:800,label:'Ruines de comète',text:MAPS[2].text,image:MAPS[2].image},
 {id:'banner-tide',cosmetic:'banner-tide',kind:'banner',value:'banner-tide',cost:250,label:'Marée astrale',text:'Une bannière bleu lagon pour votre profil.',image:'./art/cosmetics/banner-tide.svg'},
 {id:'banner-crown',cosmetic:'banner-crown',kind:'banner',value:'banner-crown',cost:450,label:'Couronne stellaire',text:'Une bannière de profil aux reflets dorés.',image:'./art/cosmetics/banner-crown.svg'},
{"id": "banner-moon", "cosmetic": "banner-moon", "kind": "banner", "value": "banner-moon", "cost": 300, "label": "Lune de nacre", "text": "Bannière de profil · lune de nacre.", "image": "./art/cosmetics/banner-moon.svg"},
{"id": "banner-grove", "cosmetic": "banner-grove", "kind": "banner", "value": "banner-grove", "cost": 300, "label": "Jardin des astres", "text": "Bannière de profil · jardin des astres.", "image": "./art/cosmetics/banner-grove.svg"},
{"id": "banner-frost", "cosmetic": "banner-frost", "kind": "banner", "value": "banner-frost", "cost": 350, "label": "Éclat polaire", "text": "Bannière de profil · éclat polaire.", "image": "./art/cosmetics/banner-frost.svg"},
{"id": "banner-ember", "cosmetic": "banner-ember", "kind": "banner", "value": "banner-ember", "cost": 350, "label": "Braise céleste", "text": "Bannière de profil · braise céleste.", "image": "./art/cosmetics/banner-ember.svg"},
{"id": "banner-nebula", "cosmetic": "banner-nebula", "kind": "banner", "value": "banner-nebula", "cost": 400, "label": "Nébuleuse", "text": "Bannière de profil · nébuleuse.", "image": "./art/cosmetics/banner-nebula.svg"},
{"id": "banner-dawn", "cosmetic": "banner-dawn", "kind": "banner", "value": "banner-dawn", "cost": 400, "label": "Première aurore", "text": "Bannière de profil · première aurore.", "image": "./art/cosmetics/banner-dawn.svg"}
];
export const UNLOCKS=[{"id": "pyra", "name": "Pyra", "wave": 4},{"id": "ondine", "name": "Ondine", "wave": 12},{"id": "cristal", "name": "Cristal", "wave": 6},{"id": "rune", "name": "Rune", "wave": 12},{"id": "nyma", "name": "Nyma", "wave": 8},{"id": "nocturne", "name": "Nocturne", "wave": 28},{"id": "cirrus", "name": "Cirrus", "wave": 16},{id:'elya',name:'Élya',wave:12},{id:'cendre',name:'Cendre',wave:16},{id:'corail',name:'Corail',wave:20},{id:'givre',name:'Givre',wave:24},{id:'alize',name:'Alizé',wave:28},{id:'ronce',name:'Ronce',wave:32},{id:'vigie',name:'Vigie',wave:6},{id:'helia',name:'Hélia',wave:12},{id:'sylvar',name:'Sylvar',wave:20},{id:'lyra',name:'Lyra',wave:30}];
export function nextUnlock(j){return [...UNLOCKS].sort((a,b)=>a.wave-b.wave).find(g=>!j.state.guardians.includes(g.id))||null;}
export const soulOf=j=>SOULS.find(s=>s.id===j.state.soul)||SOULS[0];
export const mapOf=j=>MAPS.find(m=>m.id===j.state.skin)||MAPS[0];
