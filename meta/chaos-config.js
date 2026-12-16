import './engine/board-registry.js';
import './engine/balance-rules.js';
import './engine/element-rules.js';
import './engine/fusion-augments.js';
import './engine/chaos-rules.js';
import './engine/defense-rules.js';
import './engine/galaxy-rules.js';
import './engine/combat40.js';
export const Chaos=globalThis.ElementalChaos;
export const CHAOS_PREF_KEY='elemental-tower.chaos.settings.v1';
export function checkpointInfo(storage,known){try{const raw=storage.getItem(Chaos.CHECKPOINT_KEY);if(raw===null)return null;return Chaos.checkpoint(JSON.parse(raw),known);}catch{return null;}}
export function loadChaosPreferences(storage){try{const p=JSON.parse(storage.getItem(CHAOS_PREF_KEY));return {mode:'endless',skin:Chaos.SKINS.some(s=>s.id===p?.skin)?p.skin:'night',seed:''};}catch{return{mode:'endless',skin:'night',seed:''};}}
export function saveChaosPreferences(storage,p){try{storage.setItem(CHAOS_PREF_KEY,JSON.stringify({mode:p.mode,skin:p.skin}));return true;}catch{return false;}}
