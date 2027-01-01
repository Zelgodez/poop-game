import {drawAnus} from './anatomy.mjs?v=45';
// Opened from the game it sits in a frame of its own: Back and Escape only close that, and it keeps quiet if the game does.
const framed=parent!==window,leave=()=>parent.postMessage('lab:back','*');
if(framed){document.getElementById('back').addEventListener('click',e=>{e.preventDefault();leave();});addEventListener('keydown',e=>{if(e.key==='Escape')leave();});}
const $=s=>document.getElementById(s), canvas=$('canvas'),stage=$('stage');
const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
let master, audio,muted=location.hash==='#quiet',started=false,count=0,mode='stretch',rubber=.7,held=-1,pointer=null,last=0,time=0,captionTimer,gasCooldown=0,revealShown=0;
// Cheek gradient used by the lab body, shared with the perianal renderer so the
// anatomy is always derived from the same flesh tones that are on screen.
const LAB_TONE=['#eeb494','#d99679','#8f5540'];
if(muted){$('sound').textContent='♪ SOUND OFF';$('sound').setAttribute('aria-pressed','true');}
const nodes=Array.from({length:8},()=>({p:[0,0,0],d:[0,0,0],v:[0,0,0],active:false}));
for(const e of ['pointerup','touchend','click','keydown'])addEventListener(e,()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}if(audio&&audio.state!=='running')audio.resume();},true);
function unlock(){started=true;$('boot').classList.add('hidden');try{audio ||= new(window.AudioContext||window.webkitAudioContext)();audio.resume();if(!master){master=audio.createGain();master.connect(audio.destination);}master.gain.value=muted?0:1;}catch(e){$('toast').textContent='Audio unavailable in this browser.';}}
const playing=new Set();
function sound(kind,power=1,seconds){
 if(!started||muted)return;unlock();if(!audio)return;
 const t=audio.currentTime,duration=seconds??(kind==='fart'?9:kind==='wet'?.32:kind==='slap'?.18:.3),long=kind==='fart',wet=kind==='wet';
 const gain=audio.createGain(),filter=audio.createBiquadFilter(),osc=audio.createOscillator(),lfo=audio.createOscillator(),lg=audio.createGain();
 gain.connect(master);filter.connect(gain);filter.type='lowpass';filter.Q.value=long?4:wet?6:2;
 const volume=Math.min(.25,.16*power);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.02);
 osc.type=kind==='slap'||kind==='clunk'?'sine':'sawtooth';osc.connect(filter);osc.frequency.setValueAtTime(long?58:wet?95:kind==='clunk'?100:220,t);filter.frequency.setValueAtTime(wet?1400:700,t);
 if(long){for(let x=.15;x<duration-.35;x+=.15){osc.frequency.linearRampToValueAtTime(34+Math.random()*48,t+x);filter.frequency.linearRampToValueAtTime(260+Math.random()*850,t+x);gain.gain.linearRampToValueAtTime(volume*(.55+Math.random()*.45),t+x);}gain.gain.setValueAtTime(volume*.7,t+duration-.3);}else osc.frequency.exponentialRampToValueAtTime(wet?38:45,t+duration);
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration);lfo.frequency.value=long?27:wet?43:17;lg.gain.value=long?22:wet?35:8;lfo.connect(lg);lg.connect(osc.frequency);
 const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(wet?.8:long?.3:.5);
 const src=audio.createBufferSource();src.buffer=buf;src.connect(filter);const voice={stop(){for(const n of [src,osc,lfo]){try{n.stop();}catch{}}gain.disconnect();}};playing.add(voice);
 src.onended=()=>{playing.delete(voice);gain.disconnect();filter.disconnect();lg.disconnect();};for(const n of [src,osc,lfo]){n.start(t);n.stop(t+duration);}
}
function caption(s){$('bubble').textContent=s;$('bubble').classList.add('show');clearTimeout(captionTimer);captionTimer=setTimeout(()=>$('bubble').classList.remove('show'),1500);$('toast').textContent=s;}
function action(){count++;$('count').textContent=String(count).padStart(3,'0');}
function addNode(p){let i=nodes.findIndex(n=>!n.active);if(i<0){i=held===0?1:0;for(let j=0;j<nodes.length;j++)if(j!==held&&Math.hypot(...nodes[j].d)<Math.hypot(...nodes[i].d))i=j;}nodes[i]={p:p.slice(),d:[0,0,0],v:[0,0,0],active:true};return i;}
function jiggle(){unlock();action();for(let side of [-1,1]){const i=addNode([side*.65,-.15,.65]);nodes[i].d=[side*.45,.26,.22];nodes[i].v=[side*2,5,0];}sound('boing');caption(['THE CHEEKS HAVE SPOKEN.','STRUCTURAL INTEGRITY: NO.','A WOBBLE OF DISTINCTION.'][count%3]);}
let fartSeconds=9,gasEnd=0,lastPuff=0,emission=null,particles=[],stains=[];
function fart(){unlock();if(performance.now()<gasEnd)return;action();gasEnd=performance.now()+fartSeconds*1000;sound('fart',1,fartSeconds);caption('THE EXTENDED DIRECTOR’S CUT.');}
function poop(type){unlock();if(emission)return;action();emission={type,end:performance.now()+(type==='hard'?2600:4300),next:0};caption(type==='hard'?'BRICK DELIVERY. NO RETURNS.':'OH NO. IT’S A WEATHER EVENT.');}
$('hard').onclick=()=>poop('hard');$('liquid').onclick=()=>poop('liquid');
$('fartLength').oninput=e=>{fartSeconds=+e.target.value;$('fartVal').textContent=fartSeconds+' SECONDS';};
$('start').onclick=()=>{unlock();sound('boing',.5);};$('sound').onclick=()=>{unlock();muted=!muted;if(master)master.gain.value=muted?0:1;$('sound').textContent=muted?'♪ SOUND OFF':'♪ SOUND ON';$('sound').setAttribute('aria-pressed',String(muted));if(!muted)sound('boing',.5);};
$('toot').onclick=fart;$('jiggle').onclick=jiggle;$('reset').onclick=()=>{nodes.forEach(n=>{n.active=false;n.d.fill(0);n.v.fill(0)});held=-1;pointer=null;gasEnd=0;emission=null;particles=[];stains=[];for(const v of playing)v.stop();playing.clear();stage.querySelectorAll('.gas').forEach(e=>e.remove());caption('DIGNITY TEMPORARILY RESTORED.');};
for(const m of ['stretch','slap'])$(m).onclick=()=>{mode=m;for(const x of ['stretch','slap']){$(x).classList.toggle('active',x===m);$(x).setAttribute('aria-pressed',String(x===m));}$('hint').textContent=m==='stretch'?'Drag a cheek to stretch it.':'Tap a cheek to slap it.';};
$('rubber').oninput=e=>{rubber=+e.target.value/100;$('rubberVal').textContent=e.target.value+'%';};
window.addEventListener('keydown',e=>{if(e.target.matches('input,button')||e.repeat)return;const key=e.key.toLowerCase();if(key==='f')fart();if(key==='p')poop('hard');if(key==='d')poop('liquid');if(key==='j')jiggle();if(key==='r')$('reset').click();});
let aspect=1,scale=1;
function coord(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left-r.width/2)/scale,-(e.clientY-r.top-r.height/2)/scale];}
function hit(p){let best=null;for(const side of [-1,1]){let x=(p[0]-side*.63)/.84,y=(p[1]-.05)/1.05;let r=x*x+y*y;if(r<1){let z=.8*Math.sqrt(1-r);if(!best||z>best[2])best=[p[0],p[1],z];}}return best;}
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;unlock();let p=hit(coord(e));if(!p)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);action();let i=addNode(p);if(mode==='slap'){nodes[i].d=[0,-.12,-.36];nodes[i].v=[0,-2,1];sound('slap');caption(['THWAP.','THAT WAS PERSONAL.','CHEEKY.','PERFORMANCE REVIEW: OUCH.'][count%4]);}else{held=i;sound('boing',.35);$('hint').textContent='Let go. Physics will handle the embarrassment.';}e.preventDefault();});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||held<0)return;let p=coord(e),n=nodes[held];n.d=[Math.max(-1.6,Math.min(1.6,p[0]-n.p[0])),Math.max(-1.6,Math.min(1.6,p[1]-n.p[1])),.12];});
function release(e){if(e.pointerId!==pointer)return;if(held>=0){let n=nodes[held],d=Math.hypot(...n.d);sound('boing',Math.min(1.5,.4+d));if(d>.6)caption(['UNREASONABLY ELASTIC.','PLEASE DO NOT FEED THE CHEEKS.','CERTIFIED STRETCHY.'][count%3]);held=-1;}$('hint').textContent=mode==='stretch'?'Drag a cheek to stretch it.':'Tap a cheek to slap it.';pointer=null;}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
if(!gl){softwareRenderer();}else{
const vs=`precision highp float;
attribute vec3 position;attribute vec3 normal;uniform float aspect;uniform float zoom;uniform float clock;uniform vec4 anchors[8];uniform vec3 offsets[8];varying vec3 vN;varying vec3 vP;varying vec3 vRest;
vec3 deform(vec3 p){vec3 q=p;for(int i=0;i<8;i++){vec3 delta=p-anchors[i].xyz;float width=.52+length(offsets[i])*.95;float w=exp(-dot(delta,delta)/(width*width))*anchors[i].w;q+=offsets[i]*w;}return q;}
void main(){vec3 n=normal;vec3 tangent=normalize(cross(n,abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.)));vec3 bitangent=cross(n,tangent);vec3 p=deform(position);vec3 t=deform(position+tangent*.012)-p;vec3 b=deform(position+bitangent*.012)-p;vN=normalize(cross(t,b));vP=p;vRest=position;p.y+=sin(clock*1.4)*.025;gl_Position=vec4(p.x*zoom/aspect,p.y*zoom,-p.z*.15,1.);}`;
const fs=`precision highp float;varying vec3 vN;varying vec3 vP;varying vec3 vRest;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 n=normalize(vN);vec3 light=normalize(vec3(-.6,1.2,1.8));float diff=max(0.,dot(n,light));float rim=pow(1.-max(n.z,0.),2.);vec3 skin=vec3(.80,.43,.30);float blush=exp(-pow((abs(vRest.x)-.82)*2.,2.)-pow((vRest.y+.15)*2.,2.));skin=mix(skin,vec3(.86,.39,.30),blush*.28);float pore=hash(floor(vRest*230.));skin*=.965+.065*pore;float freckle=step(.985,hash(floor(vRest*48.)));skin*=1.-freckle*.15;float crease=1.-.4*exp(-abs(vP.x)*22.)*(1.-smoothstep(.35,.85,vP.y));vec3 col=skin*(.39+diff*.73)*crease;float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),35.);col+=vec3(1.,.78,.6)*spec*.23;col+=vec3(.44,.54,.25)*rim*.23;gl_FragColor=vec4(col,1.);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
let program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
let positions=[],normals=[],indices=[];const rows=64,cols=96;
for(let side of [-1,1]){const base=positions.length/3;for(let i=0;i<=rows;i++){const a=Math.PI*i/rows;for(let j=0;j<=cols;j++){let b=2*Math.PI*j/cols;let sy=Math.cos(a),sx=Math.sin(a)*Math.cos(b),sz=Math.sin(a)*Math.sin(b);let width=.81*(1-.13*Math.max(0,sy));positions.push(side*.63+sx*width,sy*1.05+.05,sz*.8);let nx=sx/width,ny=sy/1.05,nz=sz/.8,l=Math.hypot(nx,ny,nz);normals.push(nx/l,ny/l,nz/l);}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let a=base+i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);}}
for(const [name,data] of [['position',positions],['normal',normals]]){let buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);let loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
const locs={};for(let k of ['aspect','zoom','clock','anchors','offsets'])locs[k]=gl.getUniformLocation(program,k);
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);aspect=r.width/r.height;const zoom=Math.min(.65,aspect*.53);scale=r.height*zoom/2;gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(locs.aspect,aspect);gl.uniform1f(locs.zoom,zoom);}
new ResizeObserver(resize).observe(stage);resize();
function frame(now){const dt=Math.min((now-(last||now))/1000,.032);last=now;time+=dt;let an=[],off=[],dist=0;for(let i=0;i<nodes.length;i++){const n=nodes[i];if(n.active&&i!==held){const steps=3,h=dt/steps;for(let s=0;s<steps;s++)for(let a=0;a<3;a++){n.v[a]+=(-n.d[a]*(120-rubber*75)-n.v[a]*(13-rubber*10))*h;n.d[a]+=n.v[a]*h;}if(Math.hypot(...n.d)+Math.hypot(...n.v)<.002)n.active=false;}an.push(...n.p,n.active?1:0);off.push(...n.d);dist=Math.max(dist,Math.hypot(...n.d));}const frameRect=canvas.getBoundingClientRect(),fittedZoom=Math.min(.65,aspect*.53)/(1+dist*.5);scale=frameRect.height*fittedZoom/2;gl.uniform1f(locs.zoom,fittedZoom);gl.uniform4fv(locs.anchors,new Float32Array(an));gl.uniform3fv(locs.offsets,new Float32Array(off));gl.uniform1f(locs.clock,time);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);$('stretchNum').textContent=Math.round(dist*100)+'%';requestAnimationFrame(frame);}
requestAnimationFrame(frame);
}

function softwareRenderer(){
 const ctx=canvas.getContext('2d'),tex=document.createElement('canvas');tex.width=800;tex.height=650;const c=tex.getContext('2d');
 const tx=x=>400+x*250,ty=y=>325-y*250;
 for(const side of [-1,1]){const x=tx(side*.63),y=ty(.05);c.save();c.beginPath();c.ellipse(x,y,202,262,0,0,Math.PI*2);c.clip();let g=c.createRadialGradient(x-55,y-95,20,x,y+10,275);g.addColorStop(0,'#eeb494');g.addColorStop(.45,'#d99679');g.addColorStop(.78,'#b86e54');g.addColorStop(1,'#683f30');c.fillStyle=g;c.fillRect(0,0,800,650);let blush=c.createRadialGradient(x+side*35,y+35,0,x+side*35,y+35,165);blush.addColorStop(0,'#cb705335');blush.addColorStop(1,'#cb705300');c.fillStyle=blush;c.fillRect(0,0,800,650);for(let i=0;i<2400;i++){let px=x+(Math.random()-.5)*405,py=y+(Math.random()-.5)*525;c.fillStyle=i%23===0?'#703e2e40':'#6b3f2c0c';c.beginPath();c.arc(px,py,i%23===0?1.1:.6,0,7);c.fill();}c.restore();}
 let seam=c.createLinearGradient(375,0,425,0);seam.addColorStop(0,'#50302100');seam.addColorStop(.5,'#50302166');seam.addColorStop(1,'#50302100');c.fillStyle=seam;c.beginPath();c.ellipse(400,338,25,152,0,0,7);c.fill();
 function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,1.5);canvas.width=r.width*d;canvas.height=r.height*d;aspect=r.width/r.height;scale=r.height*Math.min(.65,aspect*.53)/2;ctx.setTransform(d,0,0,d,0,0);}
 new ResizeObserver(resize).observe(stage);resize();const cols=26,rows=24,verts=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let u=i/cols*800,v=j/rows*650;let x=(u-400)/250,y=(325-v)/250;let side=x<0?-1:1,r=((x-side*.63)/.81)**2+((y-.05)/1.05)**2;verts.push({u,v,p:[x,y,.8*Math.sqrt(Math.max(0,1-r))],x:0,y:0});}
 function triangle(a,b,d){let det=(b.u-a.u)*(d.v-a.v)-(d.u-a.u)*(b.v-a.v);let A=((b.x-a.x)*(d.v-a.v)-(d.x-a.x)*(b.v-a.v))/det,B=((b.y-a.y)*(d.v-a.v)-(d.y-a.y)*(b.v-a.v))/det,C=((d.x-a.x)*(b.u-a.u)-(b.x-a.x)*(d.u-a.u))/det,D=((d.y-a.y)*(b.u-a.u)-(b.y-a.y)*(d.u-a.u))/det;ctx.save();ctx.beginPath();let mx=(a.x+b.x+d.x)/3,my=(a.y+b.y+d.y)/3;for(const [i,q]of [a,b,d].entries()){let x=q.x+(q.x-mx)*.09,y=q.y+(q.y-my)*.09;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,a.x-A*a.u-C*a.v,a.y-B*a.u-D*a.v);ctx.drawImage(tex,0,0);ctx.restore();}
 function frame(now){const dt=Math.min((now-(last||now))/1000,.032);last=now;time+=dt;let dist=0;for(let i=0;i<nodes.length;i++){let n=nodes[i];if(n.active&&i!==held){for(let s=0;s<3;s++)for(let a=0;a<3;a++){n.v[a]+=(-n.d[a]*(120-rubber*75)-n.v[a]*(13-rubber*10))*dt/3;n.d[a]+=n.v[a]*dt/3;}if(Math.hypot(...n.d)+Math.hypot(...n.v)<.002)n.active=false;}dist=Math.max(dist,Math.hypot(...n.d));}let r=canvas.getBoundingClientRect();scale=r.height*Math.min(.65,aspect*.53)/(2*(1+dist*.5));ctx.clearRect(0,0,r.width,r.height);for(const v of verts){let x=v.p[0],y=v.p[1];for(const n of nodes)if(n.active){let ds=v.p.reduce((s,p,i)=>s+(p-n.p[i])**2,0),width=.52+Math.hypot(...n.d)*.95,w=Math.exp(-ds/(width*width));x+=n.d[0]*w;y+=n.d[1]*w+n.d[2]*w*.3;}v.x=r.width/2+x*scale;v.y=r.height/2-(y+Math.sin(time*1.4)*.025)*scale;}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;triangle(verts[a],verts[b],verts[a+1]);triangle(verts[b],verts[b+1],verts[a+1]);}$('stretchNum').textContent=Math.round(dist*100)+'%';requestAnimationFrame(frame);}requestAnimationFrame(frame);
}

// Renderer-independent cartoon anatomy and ballistic bathroom effects.
const mess=$('mess'),mx=mess.getContext('2d');let effectLast=0;
function effectResize(){let r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);mess.width=r.width*d;mess.height=r.height*d;mx.setTransform(d,0,0,d,0,0);}
new ResizeObserver(effectResize).observe(stage);effectResize();
function effects(now){
 const dt=Math.min((now-(effectLast||now))/1000,.04);effectLast=now;
 let r=stage.getBoundingClientRect(),cx=r.width/2,cy=r.height/2,unit=scale;
 mx.clearRect(0,0,r.width,r.height);
 let outward=0;
 for(const n of nodes)if(n.active)outward+=Math.max(0,Math.sign(n.p[0])*n.d[0]);
 const target=Math.max(0,Math.min(1,(outward-.14)/.45));
 revealShown+=((emission?1:target)-revealShown)*Math.min(1,dt*12);
 // Anatomy-local offsets (x right, y down from the body centre, in body units) are
 // warped through the same spring field that deforms the mesh, so the perianal
 // region moves and skews with the skin instead of being a layer scaled on top.
 const map=(lx,ly)=>{let wx=lx,wy=-ly;for(const n of nodes)if(n.active){const ds=(wx-n.p[0])**2+(wy-n.p[1])**2,width=.52+Math.hypot(...n.d)*.95,w=Math.exp(-ds/(width*width));wx+=n.d[0]*w;wy+=n.d[1]*w+n.d[2]*w*.3;}return {x:cx+wx*unit,y:cy-(wy+Math.sin(time*1.4)*.025)*unit};};
 const origin=map(0,.42),ax=origin.x,ay=origin.y;
 if(revealShown>.004)drawAnus(mx,{x:0,y:.42,r:.30,map,open:revealShown,clench:0,emit:emission?1:0,gas:now<gasEnd?1:0,time,seed:5,tone:LAB_TONE});
 if(now<gasEnd){$('toot').disabled=true;$('toot').textContent='Still going… '+Math.ceil((gasEnd-now)/1000)+'s';if(now-lastPuff>220){lastPuff=now;let el=document.createElement('div');el.className='gas';el.style.cssText=`width:150px;height:150px;left:${ax+(Math.random()-.5)*50}px;top:${ay}px`;stage.append(el);setTimeout(()=>el.remove(),2900);for(const side of [-1,1]){let i=addNode([side*.35,-.5,.5]);nodes[i].v=[side*1.8,.5,.5];}}}else{$('toot').disabled=false;$('toot').innerHTML='Release the gas <small>[F]</small>';}
 if(emission){if(now>emission.end)emission=null;else if(now>emission.next){let hard=emission.type==='hard';emission.next=now+(hard?520:65);sound(hard?'clunk':'wet',hard?.9:.42);for(let i=0;i<(hard?1:4);i++)particles.push({x:(ax-cx)/unit,y:(ay-cy)/unit,vx:(Math.random()-.5)*(hard?.6:2.6),vy:hard?.25:2.6+Math.random()*2,r:hard?.075+Math.random()*.03:.025+Math.random()*.045,hard,rot:Math.random()*6,spin:(Math.random()-.5)*5,bounces:0});}}
 $('hard').disabled=$('liquid').disabled=!!emission;
 const floor=(r.height*.85-cy)/unit;
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.vy+=4.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;if(p.y+p.r>floor){p.y=floor-p.r;if(p.hard&&p.bounces<2){p.vy=-Math.abs(p.vy)*.32;p.vx*=.65;p.bounces++;sound('clunk',.35);}else{stains.push({...p,y:floor,age:0});particles.splice(i,1);continue;}}if(Math.abs(p.x)*unit>r.width){particles.splice(i,1);continue;}}
 if(stains.length>160)stains.splice(0,stains.length-160);
 function draw(p,settled){let x=cx+p.x*unit,y=cy+p.y*unit,size=p.r*unit;mx.save();mx.translate(x,y);mx.rotate(p.hard?p.rot:0);if(p.hard){let g=mx.createLinearGradient(-size,-size,size,size);g.addColorStop(0,'#9a6b39');g.addColorStop(.45,'#694121');g.addColorStop(1,'#392616');mx.fillStyle=g;mx.beginPath();mx.ellipse(0,settled?-size:0,size,size*1.6,0,0,7);mx.fill();mx.strokeStyle='#ad804644';mx.lineWidth=2;mx.beginPath();mx.moveTo(-size*.4,-size*.8);mx.lineTo(-size*.4,size*.6);mx.stroke();}else{mx.fillStyle=settled?'#736020dd':'#876728';mx.beginPath();mx.ellipse(0,0,size*(settled?3:1),size*(settled?.35:1.8),0,0,7);mx.fill();if(settled){for(let k=0;k<5;k++){let a=k*2.4;mx.beginPath();mx.ellipse(Math.cos(a)*size*3.7,Math.sin(a)*size*.8,size*.3,size*.2,0,0,7);mx.fill();}}else{mx.fillStyle='#c3a44c88';mx.beginPath();mx.ellipse(-size*.25,-size*.4,size*.2,size*.5,0,0,7);mx.fill();}}mx.restore();}
 for(const p of stains)draw(p,true);for(const p of particles)draw(p,false);
 requestAnimationFrame(effects);
}
requestAnimationFrame(effects);
