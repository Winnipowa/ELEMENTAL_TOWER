(()=>{'use strict';
const COSTS=Object.freeze([40,80,150,280,500]);
function initial(max){return Math.min(3,max)}
function cost(cap,max){return cap>=max?null:COSTS[Math.min(COSTS.length-1,Math.max(0,cap-3))]}
function restored(value,board){const max=board.length,occupied=board.filter(Boolean).length;return Number.isSafeInteger(value)&&value>=initial(max)&&value<=max?Math.max(value,occupied):max;}
function canDeploy(board,cap,src,dst,index){return !(src==='bench'&&dst==='board'&&!board[index]&&board.filter(Boolean).length>=cap)}
// V35.1: specific physical pads, not an interchangeable unit quota.
function initialSlots(max){return (max>=5?[2,3,4]:Array.from({length:initial(max)},(_,i)=>i));}
function restoredSlots(value,board,legacyCapacity){
 const max=board.length,occupied=board.flatMap((u,i)=>u?[i]:[]);
 const valid=Array.isArray(value)&&value.length>=initial(max)&&value.length<=max&&new Set(value).size===value.length&&value.every(i=>Number.isSafeInteger(i)&&i>=0&&i<max);
 if(valid)return [...new Set([...value,...occupied])].sort((a,b)=>a-b);
 const target=restored(legacyCapacity,board),slots=new Set(occupied);
 for(const i of [...initialSlots(max),...Array.from({length:max},(_,i)=>i)])if(slots.size<target)slots.add(i);
 return [...slots].sort((a,b)=>a-b);
}
function slotCost(slots,max,index){return Number.isSafeInteger(index)&&index>=0&&index<max&&!slots.includes(index)?cost(slots.length,max):null;}
function canPlace(slots,src,dst,index){return dst!=='board'||slots.includes(index);}
function sylve(n){return n>=4?1.4:n>=2?1.2:1;}
const tanks=Object.freeze({givre:420,ronce:440});
globalThis.ET35=Object.freeze({COSTS,initial,cost,restored,canDeploy,initialSlots,restoredSlots,slotCost,canPlace,sylve,tanks});
})();
