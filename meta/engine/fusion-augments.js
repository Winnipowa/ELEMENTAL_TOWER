// Elemental Tower V0.31 — registre des Augments de fusion entre familles (données pures, sans dépendance au moteur).
// Chargé AVANT chaos-rules.js : les fusions y rejoignent la liste des augments (identifiants stables, plafond 1).
// Le moteur (couche FUSION31) lit ce registre ; aucune condition de fusion n'est codée en dur ailleurs.
(()=>{'use strict';
const VERSION='fusion-augments-0.31.0';

// Règle d'éligibilité et de tirage (configurables).
const RULES={
 minPerFamily:2,          // gardiens DISTINCTS déployés par famille (un gardien bi-famille compte pour ses deux familles)
 countEmblem:false,       // l'Emblème des familles ne suffit pas à rendre une fusion éligible (vrais gardiens seulement)
 offerChance:.5,          // probabilité qu'un des trois choix soit une fusion éligible, quand au moins une est éligible
 maxFusionsPerOffer:1
};

// Chaque fusion : identité, conditions, rareté, description, réglages, effet visuel, compatibilités, plafonds.
// enabled:false = définie mais pas encore proposée (lot suivant, après validation).
const FUSIONS=[
 {id:'black-lightning',title:'Foudre noire',icon:'ϟ',color:'#9a6bff',tier:'prismatic',families:['foudre','crepuscule'],theme:'foudre',enabled:true,
  short:'Les chaînes Foudre deviennent des éclairs sombres : chaque rebond explose en ombre.',
  description:'Chaque rebond d’une chaîne Foudre libère une explosion d’ombre autour de la cible touchée. Plus la chaîne rebondit, plus les explosions sont fortes (plafonnées). Les explosions ne relancent jamais de chaîne.',
  config:{radius:34,base:.35,perBounce:.12,maxFactor:.8,maxExplosionsPerChain:4,maxTargets:4,bossFactor:.5},
  vfx:{kind:'shadow-burst',chain:'black'},
  compat:'Ricochets allonge les chaînes, donc le nombre d’explosions (plafond par chaîne inchangé). Supernova peut faire exploser une cible tuée, sans récursion.',
  caps:'{maxExplosionsPerChain} explosions au plus par chaîne, {maxTargets} cibles par explosion, boss et élites à {bossFactor%}.',
  details:[['Déclencheur','Chaque rebond d’une chaîne Foudre (pas le premier impact).'],['Puissance','{base%} des dégâts du rebond, +{perBounce%} par rebond supplémentaire, plafond {maxFactor%}.'],['Explosions','{maxExplosionsPerChain} au plus par chaîne.'],['Cibles','{maxTargets} au plus par explosion, rayon {radius}.'],['Boss et élites','Dégâts réduits à {bossFactor%}.'],['Interactions','Ricochets allonge les chaînes (plafond par chaîne inchangé). Supernova peut faire exploser une cible tuée, sans récursion.']]},
 {id:'thermal-shock',title:'Choc thermique',icon:'♨',color:'#ff9a6b',tier:'gold',families:['braise','givre'],theme:'braise',enabled:true,
  short:'Vapeur : dégâts selon les Braise déployés et les charges de brûlure.',
  description:'Quand une compétence, un éclat ou une fracture de Givre frappe un ennemi portant au moins {minCharges} charges de brûlure, une explosion de vapeur touche les ennemis proches. Elle consomme {consume} charges de brûlure ; une fois par ennemi toutes les {cooldown} s.',
  config:{minCharges:2,consume:2,radius:40,damage:1.6,perCharge:.2,maxTargets:6,cooldown:2.5,bossFactor:.5},
  vfx:{kind:'steam-burst'},
  compat:'Compétences, éclats et fractures de Givre (pas les attaques de base). Les clones Écho de Givre peuvent déclencher la vapeur, avec le même délai par ennemi.',
  caps:'1 explosion par ennemi toutes les {cooldown} s, {maxTargets} cibles, boss et élites à {bossFactor%}.',
  details:[['Déclencheur','Compétence, éclat ou fracture de Givre sur un ennemi portant au moins {minCharges} charges de brûlure (pas les attaques de base).'],['Puissance','{damage%} des dégâts d’attaque moyens des Braise distincts déployés, +{perCharge%} par charge de brûlure présente avant consommation.'],['Charges consommées','{consume} charges de brûlure par explosion.'],['Récupération','{cooldown} s par ennemi.'],['Cibles','{maxTargets} au plus, rayon {radius}.'],['Boss et élites','Dégâts réduits à {bossFactor%}.'],['Écho','Les clones Écho de Givre peuvent déclencher la vapeur, avec le même délai par ennemi.']]},
 {id:'mirror-constellation',title:'Constellation miroir',icon:'✧',color:'#ffe08a',tier:'gold',families:['aurore','echo'],theme:'aurore',enabled:true,
  short:'Les clones Écho nés sous une constellation deviennent astraux et laissent une étoile de soutien.',
  description:'Quand une compétence d’un gardien couvert par la constellation Aurore est copiée par Écho, le clone reçoit une bénédiction céleste (+{cloneBonus%} d’effet) et dépose une étoile de soutien sur l’allié le plus proche : +{haste%} de cadence pendant {hasteTime} s.',
  config:{cloneBonus:.3,haste:.2,hasteTime:3,starCooldown:1.5},
  vfx:{kind:'astral-clone'},
  compat:'Respecte toutes les règles Écho : pas de clone de clone, pas de mana gagné. L’étoile réutilise l’inspiration existante (pas de cumul de valeur).',
  caps:'1 étoile toutes les {starCooldown} s.',
  details:[['Déclencheur','Écho copie la compétence d’un gardien couvert par la constellation Aurore.'],['Clone astral','+{cloneBonus%} d’effet pour ce clone.'],['Étoile de soutien','+{haste%} de cadence pendant {hasteTime} s sur l’allié le plus proche ; une étoile toutes les {starCooldown} s.'],['Écho','Pas de clone de clone, pas de mana gagné. L’étoile réutilise l’inspiration existante (pas de cumul de valeur).']]},
 {id:'toxic-storm',title:'Orage toxique',icon:'☣',color:'#b6f27a',tier:'gold',families:['foudre','sylve'],theme:'foudre',enabled:true,
  short:'Chaque impact d’éclair des Foudre empoisonne sa cible.',
  description:'Chaque impact d’attaque d’un gardien Foudre (premier impact et rebonds) pose une charge de poison : {dps%} des dégâts de l’impact par seconde pendant {ttl} s, cumulable selon les règles du poison. Le poison ne relance jamais d’éclair.',
  config:{dps:.12,ttl:3,bossFactor:.5,maxChargesPerChain:6},
  vfx:{kind:'toxic-arc'},
  compat:'Se cumule avec le poison de Fougri et Ronce (mêmes charges, même plafond). Ricochets allonge les chaînes, donc le nombre de charges posées (plafond par chaîne).',
  caps:'{maxChargesPerChain} charges au plus par chaîne, boss et élites à {bossFactor%}.',
  details:[['Déclencheur','Chaque impact d’attaque d’un gardien Foudre, premier impact et rebonds.'],['Poison','{dps%} des dégâts de l’impact par seconde pendant {ttl} s ; une charge par impact.'],['Cumul','Mêmes règles que le poison : charges plafonnées, durée renouvelée.'],['Plafond','{maxChargesPerChain} charges au plus par chaîne.'],['Boss et élites','Poison réduit à {bossFactor%}.'],['Récursion','Le poison ne relance jamais d’éclair.']]},
 {id:'conductive-storm',title:'Orage conducteur',icon:'≋',color:'#7fd6ff',tier:'gold',families:['foudre','maree'],theme:'maree',enabled:false,
  short:'Les cibles mouillées par Marée conduisent la foudre : chaînes plus longues, impulsions aqueuses.',
  description:'À venir (lot D).',config:{},vfx:{kind:'conductive'},compat:'',caps:''},
 {id:'inferno-cyclone',title:'Cyclone infernal',icon:'🌀',color:'#ff7a3a',tier:'prismatic',families:['souffle','braise'],theme:'souffle',enabled:false,
  short:'Les tornades traversant une zone de chaleur s’enflamment et propagent la brûlure.',
  description:'À venir (lot D).',config:{},vfx:{kind:'fire-tornado'},compat:'',caps:''},
 {id:'frost-armor',title:'Armure de givre',icon:'❖',color:'#9fe4ff',tier:'gold',families:['maree','givre'],theme:'givre',enabled:false,
  short:'Les boucliers aqueux deviennent cristallins et éclatent en éclats de glace.',
  description:'À venir (lot D).',config:{},vfx:{kind:'crystal-shield'},compat:'',caps:''}
];
/** Remplit un texte à partir des réglages : {clé} → valeur (virgule décimale), {clé%} → pourcentage. Jamais de valeur recopiée à la main. */
function fill(text,config={}){return String(text||'').replace(/\{(\w+)(%?)\}/g,(m,k,pct)=>{const v=config[k];if(typeof v!=='number')return m;const n=pct?Math.round(v*1000)/10:v;return String(n).replace('.',',')+(pct?' %':'');});}
for(const f of FUSIONS){f.descriptionTemplate=f.description;f.capsTemplate=f.caps;f.description=fill(f.description,f.config);f.caps=fill(f.caps,f.config);f.details=(f.details||[]).map(([label,text])=>({label,text:fill(text,f.config),template:text}));}
const BY_ID=Object.fromEntries(FUSIONS.map(f=>[f.id,f]));

/** Comptes de gardiens DISTINCTS par famille à partir des identifiants déployés (un bi-famille compte pour ses deux familles). */
function familyCounts(deployed,catalog){const seen=new Set(),c={};for(const id of deployed||[]){if(!id||seen.has(id))continue;seen.add(id);const g=catalog?.guardian?.[id];if(!g)continue;for(const f of g.family_ids)c[f]=(c[f]||0)+1;}return c;}
/** La fusion est-elle active pour ces comptes ? */
function active(id,counts){const f=BY_ID[id];return !!f&&f.families.every(x=>(counts?.[x]||0)>=RULES.minPerFamily);}
/** Fusions proposables : activées dans le registre, conditions réunies, pas déjà obtenues. */
function eligible(counts,selected=[]){const own=new Set(selected||[]);return FUSIONS.filter(f=>f.enabled&&!own.has(f.id)&&active(f.id,counts)).map(f=>f.id);}
/** État lisible d'une fusion pour l'interface : « Foudre 3/2 · Crépuscule 1/2 ». */
function progress(id,counts,names={}){const f=BY_ID[id];if(!f)return '';return f.families.map(x=>(names[x]||x)+' '+(counts?.[x]||0)+'/'+RULES.minPerFamily).join(' · ');}
/** Entrées au format des augments du Chaos (pour chaos-rules.js). */
const AUGMENT_ENTRIES=FUSIONS.filter(f=>f.enabled).map(f=>({id:f.id,title:f.title,icon:f.icon,color:f.color,tier:f.tier,theme:f.theme,fusion:f.families.slice(),description:f.description}));

globalThis.ElementalFusions31=Object.freeze({VERSION,RULES,FUSIONS,BY_ID,AUGMENT_ENTRIES,familyCounts,active,eligible,progress,fill});
})();
