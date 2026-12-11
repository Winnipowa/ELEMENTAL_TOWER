// V343_RUNTIME_BEGIN
// Only families grant team bonuses; class IDs remain role metadata for intrinsic skills.
{const original=R.calculateSynergies;R.calculateSynergies=function(...args){const s=original(...args);return {...s,class_counts:Object.fromEntries(Object.keys(s.class_counts).map(k=>[k,0])),active:s.active.filter(x=>x.kind!=='class')};};}
{const original=R.buildAttackPlan;R.buildAttackPlan=function(id,syn,catalog){return original(id,{...syn,active:(syn.active||[]).filter(a=>a.kind!=='class')},catalog);};}
{const original=f30ClassTiers;f30ClassTiers=function(){return {};};}
{const original=traitEntries;traitEntries=function(syn){return original(syn).filter(x=>x.kind==='family');};}
{const original=renderFamilyModal;renderFamilyModal=function(...args){const r=original(...args);const body=$('familyBody');body?.querySelectorAll('[data-class-card]').forEach(e=>e.remove());body?.querySelectorAll('.fam-section').forEach(e=>{if(e.textContent.trim()==='CLASSES')e.remove();});return r;};}
window.ElementalV343={synergies:()=>currentSynergies()};
// V343_RUNTIME_END
