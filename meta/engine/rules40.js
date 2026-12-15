/* V40 — règles pures : rythme des vagues avancées, mini-boss / boss majeurs. Sans DOM ni hasard, partagées par le moteur et les tests.
 * Toutes les valeurs sont des réglages à valider en playtest (docs/V040-FINALISATION.md). */
(()=>{'use strict';
// Boss majeur : il marchait à vitesse fixe (16), soit environ 85 s de traversée quelle que soit la vague.
// `pace` accélère sa marche et réduit ses PV du même facteur : même puissance demandée au joueur, combat plus court.
const PACE=Object.freeze({from:20,to:80,max:1.6});
function pace(wave){return 1+(PACE.max-1)*Math.max(0,Math.min(1,(wave-PACE.from)/(PACE.to-PACE.from)));}
// Protection de début de parcours : elle dépend du chemin parcouru. Un ennemi arrêté contre une tourelle n'avançait plus et la
// gardait sans limite. Elle s'éteint désormais après quelques secondes de siège.
const SIEGE_FADE=Object.freeze({seconds:3});
function siegeProtection(protection,engagedSeconds){return protection*Math.max(0,1-Math.max(0,engagedSeconds||0)/SIEGE_FADE.seconds);}
// Rage de siège (ET-011) : un rempart soigné et protégé pouvait tenir indéfiniment devant un assiégeant isolé. Après `from`
// secondes d'engagement, les coups de cet assiégeant augmentent jusqu'à finir par céder le passage. Un siège court est inchangé.
const SIEGE_RAGE=Object.freeze({from:20,perSecond:.15,max:25});
function siegeRage(engagedSeconds){return Math.min(SIEGE_RAGE.max,1+SIEGE_RAGE.perSecond*Math.max(0,(engagedSeconds||0)-SIEGE_RAGE.from));}
// Épuisement : garde-fou contre les fins de vague interminables. Au-delà de `from` secondes de combat, les ennemis restants
// subissent de plus en plus de dégâts (plafonné). Une vague de durée normale n'est pas concernée.
const FATIGUE=Object.freeze({from:45,perSecond:.05,max:3});
function fatigue(seconds){return Math.min(FATIGUE.max,1+FATIGUE.perSecond*Math.max(0,(seconds||0)-FATIGUE.from));}
const ELITE_PACE=1.25; // marche du mini-boss de siège (vagues 105, 115…)
// Calendrier : mini-boss aux vagues 5, 15, 25… avec la vague normale ; boss majeur invocateur aux vagues 10, 20, 30…
const BOSSES=Object.freeze({mini:5,major:10,miniLeak:15,miniHp:Object.freeze({from:15,to:45,min:.65})});
function tier(wave){if(!Number.isInteger(wave)||wave<1)return null;return wave%BOSSES.major===0?'major':wave%BOSSES.mini===0?'mini':null;}
function miniHpFactor(wave){const m=BOSSES.miniHp,t=Math.max(0,Math.min(1,(wave-m.from)/(m.to-m.from)));return 1-(1-m.min)*t;}
function next(wave){const at=(Math.floor(Math.max(0,wave)/BOSSES.mini)+1)*BOSSES.mini;return {wave:at,tier:tier(at),in:at-wave};}
const LABEL=Object.freeze({mini:'Mini-boss',major:'Boss majeur'});
/** Texte d'annonce : vague en cours (active) ou prochaine échéance pendant la préparation. */
function announce(completed,active){if(active&&tier(active))return LABEL[tier(active)]+' en approche';
 const n=next(active||completed);return LABEL[n.tier]+(n.in===1?' à la prochaine vague':' dans '+n.in+' vagues');}
globalThis.ElementalRules40=Object.freeze({PACE,pace,SIEGE_FADE,siegeProtection,SIEGE_RAGE,siegeRage,FATIGUE,fatigue,ELITE_PACE,BOSSES,tier,miniHpFactor,next,LABEL,announce});
})();
