// V411LATE_RUNTIME_BEGIN
// V41.1 — Invocations des boss aussi résistantes que les démons de la vague. Les démons de base reçoivent, après la vague 40,
// un supplément de PV à l'apparition (couche V34.4, spawnEnemy) ; les invocations, créées directement par le boss (b30Spawn),
// ne passaient pas par là et restaient à la résistance de la vague 40. Même supplément ici (formule de v344-runtime, cas
// « démon de base »), plus la hausse de la vague 50 déjà incluse dans CHAOS.stats (late41).
function late411Factor(w){if(w<40)return 1;const extra=Math.min(.20,Math.max(0,(w-40)/25)*.20),late=1+Math.min(1.2,Math.max(0,w-40)*.008)+Math.min(2,Math.max(0,w-100)*.012);return (1+Math.min(.65,(w-40)*.009))*(1+extra)*late;}
{const old=b30Spawn;b30Spawn=function(...a){const e=old(...a);if(e&&game&&chaosActive()){const f=late411Factor(game.wave);if(f!==1){e.hp*=f;e.maxHp*=f;}}return e;};}
window.ElementalLate411={factor:late411Factor};
// V411LATE_RUNTIME_END
