import {onOpts} from './options.mjs';
export class Sound{
 constructor(){this.ctx=null;this.master=null;this.volume=.65;this.muted=false;this.gasVoice=null;this.lastImpact=0;this.stuck=this.checking=false;this.song=null;this.songVolume=.65;this.player=null;this.hush=false;this.listen();onOpts(o=>{this.volume=o.sfxVol/100;this.hush=o.mute;this.muted=!o.sfx||o.mute;this.songVolume=o.musicVol/100;this.apply();});}
 // Phones suspend audio after a call, an app switch or a lock screen, and sometimes leave it stuck. Any touch or key brings it back.
 listen(){const wake=()=>this.unlock();for(const e of ['pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&this.ctx)this.ctx.resume().catch(()=>{});});}
 unlock(){try{
  if(this.stuck){this.stuck=false;this.gasVoice=null;this.ctx.close().catch(()=>{});this.ctx=this.master=this.song=null;this.lastImpact=this.lastWet=0;}
  // Ask iPhones to treat this as media, so the silent switch does not mute the game.
  try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
  this.ctx??=new(window.AudioContext||window.webkitAudioContext)();const c=this.ctx;
  if(!this.master){this.master=c.createGain();const comp=c.createDynamicsCompressor(),out=c.createGain();out.gain.value=1.9;this.master.connect(comp);this.song=c.createGain();this.song.gain.value=this.loud;this.out=comp;this.song.connect(comp);comp.connect(out);const lim=c.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.09;out.connect(lim);lim.connect(c.destination);}
  if(c.state!=='running')c.resume().catch(()=>{});this.apply();
  if(!this.checking){this.checking=true;const t=c.currentTime;setTimeout(()=>{this.checking=false;if(this.ctx===c&&!document.hidden&&c.currentTime===t)this.stuck=true;},400);}
 }catch{}}
 // How loud the music is: nothing when everything is muted, and the Audio Dump has a volume of its own.
 get loud(){return this.hush?0:this.player??this.songVolume;}
 apply(){if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.ctx.currentTime,.025);if(this.song)this.song.gain.setTargetAtTime(this.loud,this.ctx.currentTime,.025);}
 noise(seconds){const c=this.ctx,b=c.createBuffer(1,Math.ceil(c.sampleRate*seconds),c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return b;}
 // Buzzing source and noise are saturated, shaped by two body resonances, then chopped by a flutter LFO.
 startGas(){if(!this.ctx||this.gasVoice)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),noise=c.createBufferSource(),ng=c.createGain(),drive=c.createWaveShaper(),low=c.createBiquadFilter(),mid=c.createBiquadFilter(),mg=c.createGain(),flutter=c.createGain(),g=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(110,t);l.type='triangle';l.frequency.value=22;lg.gain.value=.4;flutter.gain.value=.6;l.connect(lg);lg.connect(flutter.gain);noise.buffer=this.noise(2);noise.loop=true;ng.gain.value=.12;
  drive.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*3));low.type='lowpass';low.Q.value=5;low.frequency.value=320;mid.type='bandpass';mid.Q.value=3;mid.frequency.value=750;mg.gain.value=.7;
  o.connect(drive);noise.connect(ng);ng.connect(drive);drive.connect(low);drive.connect(mid);mid.connect(mg);low.connect(flutter);mg.connect(flutter);flutter.connect(g);g.connect(this.master);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.03);for(const v of [o,l,noise])v.start();this.gasVoice={o,l,lg,noise,ng,drive,low,mid,mg,flutter,g,drift:0,next:0};}
 // Grime makes it wetter: slower flutter, more noise and occasional bubbles.
 updateGas(power,time,room,grime=0){const v=this.gasVoice;if(!v)return;const t=this.ctx.currentTime;if(t<v.next)return;v.next=t+.05;const wet=grime/100;v.drift=Math.max(-1,Math.min(1,v.drift*.9+(Math.random()-.5)*.7));v.o.frequency.setTargetAtTime(48+power*58+v.drift*24+Math.sin(time*3)*7,t,.03);v.l.frequency.setTargetAtTime(17+power*17-wet*7+v.drift*6,t,.04);v.low.frequency.setTargetAtTime((room==='office'?230:320)+power*260+v.drift*90,t,.05);v.mid.frequency.setTargetAtTime(600+power*500+v.drift*220,t,.05);v.ng.gain.setTargetAtTime(.1+wet*.5,t,.08);v.g.gain.setTargetAtTime(.1+power*.13,t,.05);if(Math.random()<wet*.35)this.bubble(t,.05);}
 stopGas(){const v=this.gasVoice;if(!v)return;this.gasVoice=null;const t=this.ctx.currentTime;v.o.frequency.setTargetAtTime(230,t,.07);v.g.gain.setTargetAtTime(.0001,t+.05,.04);for(const n of [v.o,v.l,v.noise])n.stop(t+.35);v.o.onended=()=>{for(const n of Object.values(v))n?.disconnect?.();};}
 bubble(t,level){const c=this.ctx,o=c.createOscillator(),g=c.createGain(),f=140+Math.random()*260;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.6,t+.06);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.08);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+.09);o.onended=()=>g.disconnect();}
 burst(t,dur,from,to,q,level){const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise(dur);f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);g.connect(this.master);n.start(t);n.onended=()=>{f.disconnect();g.disconnect();};}
 effect(kind,force=1){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime;if(kind==='impact'&&t-this.lastImpact<.08)return;if(kind==='impact')this.lastImpact=t;
  if(kind==='wet'){if(t-(this.lastWet||0)<.04)return;this.lastWet=t;this.burst(t,.16+Math.random()*.1,1500,260,1.6,Math.min(.5,force*.6));for(let i=0;i<3;i++)this.bubble(t+.02+Math.random()*.12,Math.min(.12,force*.13));return;}
  if(kind==='slap'){this.burst(t,.07,2600,900,.8,.8);this.burst(t+.006,.13,420,150,1.2,.9);return;}
  // New enemy: a short sneaky tune. Boss: the same tune played by a siren, with a boom on the reveal.
  if(kind==='alarm'||kind==='warn'){
    // Start, pitch and length of each note; a second pitch makes it slide. Mostly above 500 Hz so phone speakers can play it.
    const note=(at,f,len,level,type,to=f)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t+at);o.frequency.exponentialRampToValueAtTime(to,t+at+len*.8);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(level,t+at+.02);g.gain.exponentialRampToValueAtTime(level*(to===f?.45:.8),t+at+len*.6);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);o.connect(g);g.connect(this.master);o.start(t+at);o.stop(t+at+len);o.onended=()=>g.disconnect();};
    if(kind==='warn'){
      for(const [at,f,len] of [[0,587,.2],[.17,698,.2],[.34,880,.26],[.6,831,.2],[.77,698,.2],[.94,587,.24],[1.18,880,.75]]){note(at,f,len,.15,'triangle');note(at,f*2,len*.7,.035,'sine');}
      for(const [at,f] of [[0,294],[.34,349],[.6,277],[1.18,294]])note(at,f,.4,.08,'triangle');
      return;}
    for(const [at,f,len,to] of [[0,587,.36,880],[.36,880,.36,587],[.72,587,.36,880],[1.08,880,.36,554],[1.44,587,.18],[1.6,698,.18],[1.76,880,.24],[2,1047,.18],[2.16,932,.18],[2.32,880,.9,1175]]){note(at,f,len,.18,'triangle',to);note(at,f,len,.035,'square',to);}
    for(const [at,f] of [[0,294],[.36,277],[.72,294],[1.08,277],[1.44,294],[1.76,349],[2,233],[2.32,294]])note(at,f,.42,.1,'triangle');
    note(.8,190,.9,.28,'sine',42);this.burst(t+.8,.7,900,120,.7,.34);return;}
  const dur=kind==='win'?.6:kind==='wet'?.23:kind==='boing'?.35:.15;const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=kind==='win'?'triangle':kind==='wet'?'sawtooth':'sine';o.frequency.setValueAtTime(kind==='win'?330:kind==='boing'?260:kind==='wet'?110:260,t);o.frequency.exponentialRampToValueAtTime(kind==='win'?880:70,t+dur);f.type='lowpass';f.frequency.value=kind==='wet'?1100:1600;f.Q.value=kind==='wet'?5:1;o.connect(f);f.connect(g);g.connect(this.master);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.min(.2,force*.12),t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start();o.stop(t+dur);let n=c.createBufferSource();n.buffer=this.noise(dur);let ng=c.createGain();ng.gain.value=kind==='wet'?.65:.14;n.connect(ng);ng.connect(f);n.start();o.onended=()=>{g.disconnect();f.disconnect();ng.disconnect();};}
}
