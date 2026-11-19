import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4178';
function client(){let cookie='';return async(path,body)=>{const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie;const value=await r.json();assert.equal(r.status,200,JSON.stringify(value));return value;};}
const a=client(),b=client(),prefix=crypto.randomUUID(),baseline=await a('leaderboard'),identity=await a('player',{name:'Test A'});await b('player',{name:'Test B'});
async function run(c,id,waves){await c('runs',{sessionId:prefix+id,board:'starlit-v1',mode:'endless'});return c('scores',{sessionId:prefix+id,wavesCleared:waves,durationSeconds:300,outcome:'defeat',runStats:{kills:10,fusions:2}});}
const first=await run(a,'a',10),second=await run(b,'b',15),third=await run(a,'c',5),fourth=await run(a,'d',20);
assert.equal(first.newRecord,true);assert.equal(second.newRecord,true);assert.equal(third.newRecord,false);assert.equal(third.best,first.best);assert.equal(fourth.newRecord,true);assert.equal(fourth.placesGained,third.rank-fourth.rank);
const duplicate=await a('scores',{sessionId:prefix+'d',wavesCleared:900,durationSeconds:1,outcome:'defeat'});assert.deepEqual(duplicate,fourth);
const list=await a('leaderboard');assert.equal(list.runs,baseline.runs+4);assert.equal(list.players,baseline.players+2);assert.equal(list.recent.length,Math.min(20,baseline.runs+4));assert.equal(list.mine.rank,1);assert.equal(list.rows[0].mine,true);assert.ok(list.rows.every(r=>!r.id));
const renamed=await a('player',{name:'Nova renommée'});assert.equal(renamed.tag,identity.tag);const updated=await a('leaderboard');assert.equal(updated.rows.find(r=>r.mine).name,'Nova renommée');assert.ok(updated.recent.filter(r=>r.tag.toUpperCase()===identity.tag).every(r=>r.name==='Nova renommée'));
console.log('PASS D1 : deux joueurs anonymes, quatre parties, record conservé, gain de places et doublon sans effet');
