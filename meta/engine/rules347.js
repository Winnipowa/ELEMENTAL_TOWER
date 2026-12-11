(function(g){'use strict';
const UNLOCKS=Object.freeze([{"id": "pyra", "name": "Pyra", "wave": 4},{"id": "ondine", "name": "Ondine", "wave": 12},{"id": "cristal", "name": "Cristal", "wave": 6},{"id": "rune", "name": "Rune", "wave": 12},{"id": "nyma", "name": "Nyma", "wave": 8},{"id": "nocturne", "name": "Nocturne", "wave": 28},{"id": "cirrus", "name": "Cirrus", "wave": 16},{id:'elya',name:'Élya',wave:12},{id:'cendre',name:'Cendre',wave:16},{id:'corail',name:'Corail',wave:20},{id:'givre',name:'Givre',wave:24},{id:'alize',name:'Alizé',wave:28},{id:'ronce',name:'Ronce',wave:32},{id:'vigie',name:'Vigie',wave:6},{id:'helia',name:'Hélia',wave:12},{id:'sylvar',name:'Sylvar',wave:20},{id:'lyra',name:'Lyra',wave:30}].map(Object.freeze));
function eligible(ids,wave,known=null){const out=new Set(ids);for(const u of UNLOCKS)if(u.wave<=wave&&(!known||known.includes(u.id)))out.add(u.id);return [...out];}
function depth(y,h=500){return 100+Math.round(Math.max(0,Math.min(1,y/h))*1000);}
g.ET347=Object.freeze({UNLOCKS,eligible,depth});
})(globalThis);
