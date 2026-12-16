// V40 (ET-038) — musique adaptative. Quatre états : accueil, vagues 1–50, 51–100, 101 et plus.
// Les pistes ci-dessous sont PROVISOIRES : générées par le navigateur, sans fichier ni droit d'auteur. Pour brancher une vraie
// piste, donner `src` à un état dans TRACKS ; le fondu, la boucle, le volume et la pause restent gérés ici.
const KEY='elemental-tower.music40.v1',FADE=2.2;
export const TRACKS={
 home:{label:'Accueil',src:'',bpm:56,root:220,scale:[0,3,7,10,12,15],bass:[0,-4,-7,-2],density:.3,drive:0},
 'combat-1':{label:'Vagues 1 à 50',src:'',bpm:76,root:196,scale:[0,2,3,7,9,12],bass:[0,-5,-3,-7],density:.45,drive:.25},
 'combat-51':{label:'Vagues 51 à 100',src:'',bpm:92,root:174.6,scale:[0,2,3,7,8,12],bass:[0,0,-4,-2],density:.6,drive:.55},
 'combat-101':{label:'Vagues 101 et plus',src:'',bpm:108,root:155.6,scale:[0,1,3,7,8,12],bass:[0,0,1,-2],density:.75,drive:.9}};
export class Music40{
 constructor({storage=globalThis.localStorage,Audio=globalThis.AudioContext||globalThis.webkitAudioContext}={}){this.storage=storage;this.Audio=Audio;this.ctx=null;this.state=null;this.deck=null;this.paused=false;this.unlocked=false;let v=null;try{v=JSON.parse(storage.getItem(KEY));}catch{}this.volume=Number.isFinite(v?.volume)?Math.max(0,Math.min(1,v.volume)):.35;this.muted=v?.muted===true;}
 save(){try{this.storage.setItem(KEY,JSON.stringify({volume:this.volume,muted:this.muted}));}catch{}}
 get level(){return this.muted||this.paused?0:this.volume;}
 /** Les navigateurs exigent un geste du joueur avant tout son. */
 unlock(){if(this.unlocked||!this.Audio)return;this.unlocked=true;try{this.ctx=new this.Audio();this.master=this.ctx.createGain();this.master.gain.value=this.level;this.master.connect(this.ctx.destination);if(this.state){const s=this.state;this.state=null;this.play(s);}}catch{this.ctx=null;}}
 setVolume(v){this.volume=Math.max(0,Math.min(1,Number(v)||0));this.save();this.apply();}
 setMuted(v){this.muted=!!v;this.save();this.apply();}
 pause(v){if(this.paused===!!v)return;this.paused=!!v;this.apply(.4);}
 hidden(v){if(this.ctx)(v?this.ctx.suspend():this.ctx.resume())?.catch?.(()=>{});}
 apply(t=.15){if(this.ctx){const g=this.master.gain,n=this.ctx.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(this.level,n+t);}}
 /** Change d'état : fondu croisé, puis arrêt complet de l'ancienne piste. Redemander l'état en cours ne relance rien. */
 play(state){if(!TRACKS[state]||state===this.state)return false;this.state=state;if(!this.ctx)return true;const n=this.ctx.currentTime,old=this.deck;if(old){old.gain.gain.cancelScheduledValues(n);old.gain.gain.setValueAtTime(old.gain.gain.value,n);old.gain.gain.linearRampToValueAtTime(0,n+FADE);clearInterval(old.timer);setTimeout(()=>old.stop(),FADE*1000+60);}
  this.deck=this.start(TRACKS[state]);this.deck.gain.gain.setValueAtTime(0,n);this.deck.gain.gain.linearRampToValueAtTime(1,n+(old?FADE:1));return true;}
 start(t){const c=this.ctx,gain=c.createGain();gain.connect(this.master);if(t.src){const a=new globalThis.Audio(t.src);a.loop=true;const node=c.createMediaElementSource(a);node.connect(gain);a.play().catch(()=>{});return {gain,timer:0,stop(){a.pause();node.disconnect();gain.disconnect();}};}
  const beat=60/t.bpm,seed={v:7};let step=0,next=c.currentTime+.05;const rnd=()=>(seed.v=(seed.v*16807)%2147483647)/2147483647;
  const note=(f,at,dur,type,vol)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.4,dur*.25));g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(gain);o.start(at);o.stop(at+dur+.05);};
  const schedule=()=>{if(c.state!=='running')return;if(next<c.currentTime)next=c.currentTime+.05;while(next<c.currentTime+.7){const bar=Math.floor(step/8)%t.bass.length,f=n=>t.root*2**(n/12);if(step%8===0){note(f(t.bass[bar]-12),next,beat*8,'triangle',.16);note(f(t.bass[bar]+7),next,beat*8,'sine',.05);note(f(t.bass[bar]+(t.scale[1]===1?3:t.scale[2])),next,beat*8,'sine',.045);}
   if(rnd()<t.density)note(f(t.scale[Math.floor(rnd()*t.scale.length)]+12),next,beat*2.2,'sine',.05);if(t.drive&&step%2===0)note(f(t.bass[bar]-24),next,beat*.6,'triangle',.12*t.drive);if(t.drive>.5&&step%2===1)note(f(t.bass[bar]-12),next,beat*.3,'sawtooth',.018*t.drive);step++;next+=beat/ (t.drive>.5?2:1);}};
  schedule();return {gain,timer:setInterval(schedule,250),stop(){gain.disconnect();}};}
}
