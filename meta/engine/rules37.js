// Elemental Tower V37 — règles du lot « Éléments » (données pures, testables sans moteur).
// ET-053 aura de Givre · ET-055 encadrement des chaînes de foudre · ET-056 Orage toxique (Foudre + Poison).
// Les charges de poison (ET-054) sont dans element-rules.js (ElementalElements.POISON).
(()=>{'use strict';
const VERSION='elements-37.0.0';

// ET-055 : plafonds appliqués à TOUTE chaîne (familles, Ricochets, surcharge). Une chaîne ne touche jamais deux fois
// la même cible (moteur : ensemble « seen »), donc aucune boucle entre deux ennemis n'est possible.
const CHAIN=Object.freeze({maxTargets:8,maxBounce:.9,maxJumpBoardWidth:.28});
function clampChain(chain){if(!chain)return chain;return {...chain,max_targets:Math.max(1,Math.min(CHAIN.maxTargets,Math.floor(chain.max_targets||1))),bounce_damage_multiplier:Math.max(0,Math.min(CHAIN.maxBounce,chain.bounce_damage_multiplier??.75)),jump_range_board_width:Math.max(0,Math.min(CHAIN.maxJumpBoardWidth,chain.jump_range_board_width??.12))};}
/** Dégâts relatifs de chaque impact d'une chaîne (1 = premier impact). */
function chainProfile(chain){const c=clampChain(chain);return Array.from({length:c.max_targets},(_,i)=>Math.pow(c.bounce_damage_multiplier,i));}

// ET-053 : aura de ralentissement autour des gardiens de type Givre (élément « ice »).
// Non cumulable : un ennemi dans plusieurs auras subit seulement la plus forte. Boss et élites : effet réduit.
// Pas d'immobilisation : ralentissement plafonné et rafraîchi en continu, il disparaît dès la sortie de l'aura.
const FROST_AURA=Object.freeze({enabled:true,radius:[44,48,52,58,66],slow:[.10,.13,.16,.19,.24],maxSlow:.3,bossFactor:.5,linger:.25});
function frostAura(rank){const i=Math.max(0,Math.min(4,(rank|0)-1));return {radius:FROST_AURA.radius[i],slow:Math.min(FROST_AURA.maxSlow,FROST_AURA.slow[i])};}
/** Ralentissement d'aura subi par un ennemi : max des auras qui le couvrent (jamais la somme). */
function auraSlowFor(enemy,auras,isImmune=false){let s=0;for(const a of auras){if(Math.hypot(enemy.x-a.x,enemy.y-a.y)<=a.radius)s=Math.max(s,a.slow);}s=Math.min(FROST_AURA.maxSlow,s);return isImmune?s*FROST_AURA.bossFactor:s;}

// ET-056 : Orage toxique (Foudre + Sylve). Chaque impact d'attaque d'un gardien Foudre (premier impact et rebonds)
// pose une charge de poison selon les règles de cumul du poison. Le poison ne relance jamais de chaîne (pas de récursion).
// Réglages dans le registre des fusions (fusion-augments.js, id « toxic-storm »).
function toxicDps(hitDamage,cfg,isImmune=false){return Math.max(0,hitDamage||0)*cfg.dps*(isImmune?cfg.bossFactor:1);}

globalThis.ElementalRules37=Object.freeze({VERSION,CHAIN,clampChain,chainProfile,FROST_AURA,frostAura,auraSlowFor,toxicDps});
})();
