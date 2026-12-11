// V0.32 — textes dynamiques des Augments de fusion : chaque valeur chiffrée affichée vient des réglages du registre.
import test from 'node:test';import assert from 'node:assert/strict';
await import('../meta/engine/fusion-augments.js');const F=globalThis.ElementalFusions31;
const fr=v=>String(v).replace('.',',');
test('fill : {clé} → valeur à virgule, {clé%} → pourcentage, clé inconnue laissée telle quelle',()=>{
 assert.equal(F.fill('{a} s, {b%}, {z}',{a:2.5,b:.35}),'2,5 s, 35 %, {z}');});
test('Aucun texte affiché ne contient de modèle non rempli',()=>{for(const f of F.FUSIONS.filter(f=>f.enabled)){for(const t of [f.description,f.caps,...f.details.map(d=>d.text)])assert.doesNotMatch(t,/\{\w+%?\}/,f.id+' : '+t);}});
test('Choc thermique : charges, délai, cibles et plafond boss affichés = réglages du moteur',()=>{const f=F.BY_ID['thermal-shock'],c=f.config,all=[f.description,f.caps,...f.details.map(d=>d.text)].join(' ');
 assert.match(all,new RegExp('au moins '+c.minCharges+' charges'));assert.match(all,new RegExp('consomme '+c.consume+' charges'));assert.match(all,new RegExp(fr(c.cooldown)+' s'));assert.match(all,new RegExp(c.maxTargets+' cibles|'+c.maxTargets+' au plus'));assert.match(all,new RegExp(Math.round(c.bossFactor*100)+' %'));});
test('Foudre noire et Constellation miroir : plafonds et bonus affichés = réglages',()=>{const b=F.BY_ID['black-lightning'],m=F.BY_ID['mirror-constellation'];
 const tb=[b.caps,...b.details.map(d=>d.text)].join(' '),tm=[m.description,m.caps,...m.details.map(d=>d.text)].join(' ');
 assert.match(tb,new RegExp(b.config.maxExplosionsPerChain+' explosions'));assert.match(tb,new RegExp(Math.round(b.config.base*100)+' %'));assert.match(tb,new RegExp('plafond '+Math.round(b.config.maxFactor*100)+' %'));
 assert.match(tm,new RegExp('\\+'+Math.round(m.config.cloneBonus*100)+' %'));assert.match(tm,new RegExp(fr(m.config.starCooldown)+' s'));assert.match(tm,new RegExp(m.config.hasteTime+' s'));});
test('Un réglage modifié change le texte rendu (pas de valeur recopiée)',()=>{const f=F.BY_ID['thermal-shock'];assert.match(F.fill(f.descriptionTemplate,{...f.config,minCharges:3,cooldown:4}),/au moins 3 charges[^]*toutes les 4 s/);});
