(()=>{'use strict';
const UPGRADE_COSTS=[0,180,420,850,1450],RANK_ODDS=[[100,0,0],[85,15,0],[65,35,0],[55,35,10],[35,45,20]];
function tier(value){if(!Number.isInteger(value)||value<1||value>5)throw Error('Palier de boutique invalide');return value;}
function upgradeCost(value){tier(value);return value===5?null:UPGRADE_COSTS[value];}
function rankOdds(value){return RANK_ODDS[tier(value)-1].slice();}
function rollRank(random,value){const odds=rankOdds(value);if(value===1)return 1;const n=random()*100;return n<odds[0]?1:n<odds[0]+odds[1]?2:3;}
function nexusProgress(completed){if(!Number.isSafeInteger(completed)||completed<0||completed>1e6)throw Error('XP du Nexus invalide');const level=Math.min(6,1+Math.floor(completed/4));return {level,xp:level===6?4:completed%4,required:4,max:level===6,rankTier:[1,1,2,2,3,4][level-1]};}
function effectiveTier(paid=1,completed=0){return Math.max(tier(paid),nexusProgress(completed).rankTier);}
const NEXUS_RANK_ODDS=[[100,0,0],[95,5,0],[85,15,0],[75,25,0],[65,35,0],[55,35,10]];
function rankOddsFor(paid=1,completed=0){const a=NEXUS_RANK_ODDS[nexusProgress(completed).level-1],b=rankOdds(paid),one=Math.min(a[0],b[0]),three=Math.max(a[2],b[2]);return [one,100-one-three,three];}
function rollRankFor(random,paid=1,completed=0){const odds=rankOddsFor(paid,completed);if(odds[0]===100)return 1;const n=random()*100;return n<odds[0]?1:n<odds[0]+odds[1]?2:3;}
function offerPrice(base,rank){if(!Number.isFinite(base)||base<0||!Number.isInteger(rank)||rank<1||rank>3)throw Error('Prix de gardien invalide');return Math.round(base*2**(rank-1));}
function validate(state){const level=state.shopTier??1;tier(level);if(state.rankState!==undefined&&(!Number.isInteger(state.rankState)||state.rankState<0||state.rankState>4294967295))throw Error('Flux de rang invalide');if(state.offerRanks!==undefined&&(!Array.isArray(state.offerRanks)||state.offerRanks.length!==5||state.offerRanks.some(r=>!Number.isInteger(r)||r<1||r>3||rankOddsFor(level,state.completedWaves??state.wave??0)[r-1]===0)))throw Error('Rangs de boutique invalides');return true;}
globalThis.ElementalGalaxy=Object.freeze({UPGRADE_COSTS,RANK_ODDS,NEXUS_RANK_ODDS,rankOddsFor,rollRankFor,nexusProgress,effectiveTier,tier,upgradeCost,rankOdds,rollRank,offerPrice,validate});
})();
