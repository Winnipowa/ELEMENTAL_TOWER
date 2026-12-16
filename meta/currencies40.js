// V40 — les trois monnaies, strictement séparées. Noms et symboles provisoires : les changer ICI suffit pour tout le jeu.
// X : or de combat, remis à zéro à chaque partie. Y : gagnée en jouant, conservée. Z : premium, issue d'euros, conservée.
(()=>{globalThis.ET40Currencies=Object.freeze({provisional:true,
 X:Object.freeze({id:'X',icon:'✦',name:'Or',scope:'partie en cours'}),
 Y:Object.freeze({id:'Y',icon:'★',name:'Fragments',scope:'progression gratuite'}),
 Z:Object.freeze({id:'Z',icon:'❖',name:'Cristaux astraux',scope:'premium'})});})();
