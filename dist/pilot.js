import {trueAim,returnHit,W,H,FLOOR,clamp,exhaust,spring,bounceBall,hitRect,landing,STOOLS,LEVELS} from './physics.mjs';
import {Sound} from './audio.mjs';
import {Renderer} from './render.mjs';
const $=id=>document.getElementById(id),canvas=$('world'),sound=new Sound();
const SAVE='return-fire-v1';let saved={medals:{},achievements:[],settings:{volume:.65,anatomy:true,bloody:true,shake:true},sandbox:null,total:0};
try{const x=JSON.parse(localStorage.getItem(SAVE));if(x&&typeof x==='object')saved={...saved,...x,settings:{...saved.settings,...x.settings}};}catch{}
sound.volume=saved.settings.volume;
const ACHIEVEMENTS=[['first','License to spill','Finish your first trial.'],['mess','Environmental incident','Leave 100 pieces of mess in a room.'],['snake','Snake charmer','Deploy a snakey stool.'],['gas','Extended director’s cut','Sustain one gas burst for 10 seconds.'],['wreck','Load-bearing everything','Destroy 5 props in one room.'],['pilot','Porcelain pilot','Complete all 12 trials.'],['clean','Plausible deniability','Clean up at least 50 pieces of mess.'],['rainbow','Party foul','Deploy a rainbow stool.']];
let state={mode:'campaign',level:0,room:'lab',started:false,paused:false,elapsed:0,running:false,ended:false,stool:'regular',material:'rubber',food:'beans',aim:130,power:.65,duration:15,rubber:.7,pressure:100,gas:false,gasLeft:0,gasUsed:0,clench:false,emission:null,particles:[],stains:[],props:[],clouds:[],shards:[],score:0,damage:0,made:0,actions:0,suspicion:0,quiet:0,cleaned:0,peakMess:0,body:null,springs:[],held:-1,drag:null,target:{x:970,y:550,w:150},replay:null,history:[],recordClock:0,shake:0,caption:'Your application for indoor privileges is pending.',captionUntil:10,partyPlayer:1,partyScores:[],fountain:0,skinSeed:19,settings:saved.settings};
const renderer=new Renderer(canvas,state);let last=0,saveClock=0,uiClock=0,gasPuff=0,groupId=0,pausedByModal=false,padPrevious=[],simTime=0;const pointers=new Map();
function persist(){try{if(state.mode==='sandbox'&&(state.made||state.soil||state.damage||state.wipes<4||state.particles.length||state.stains.length))saved.sandbox={soil:state.soil,wipes:state.wipes,marks:state.marks,room:state.room,particles:state.particles.slice(-800),stains:state.stains.slice(-600),props:state.props,body:{x:state.body.x,y:state.body.y},made:state.made,damage:state.damage};localStorage.setItem(SAVE,JSON.stringify(saved));$('saveStatus').textContent='Progress and sandbox mess saved on this device.';}catch{$('saveStatus').textContent='Storage unavailable. This session still works.';}}
function award(id){if(!saved.achievements.includes(id)){saved.achievements.push(id);const a=ACHIEVEMENTS.find(a=>a[0]===id);say('FIELD RECORD: '+a[1].toUpperCase());persist();}}
function say(text,seconds=5){state.caption=text;state.captionUntil=simTime+seconds;$('caption').textContent=text;}
function setupProps(room){const kinds=['crate','vase','tank','bin','crate','fan','vase','tank'];return kinds.map((type,i)=>({type,x:400+i*98,y:FLOOR-(type==='tank'?85:50)/2,w:type==='vase'?34:type==='tank'?65:48,h:type==='tank'?85:50,vx:0,vy:0,hp:type==='tank'?2:1,broken:false,rot:0,id:i}));}
function stopGas(){state.gas=false;state.gasLeft=0;sound.stopGas();}
function loadLevel(index,{restore=false}={}){stopGas();state.level=clamp(index,0,11);const l=LEVELS[state.level];state.room=state.mode==='sandbox'?$('roomSelect').value:l.room;state.elapsed=0;state.lastSplat=-1;state.running=false;state.ended=false;state.paused=false;state.replay=null;state.history=[];state.recordClock=0;state.pressure=100;state.emission=null;state.particles=[];state.stains=[];state.marks=[];state.soil=0;state.wipes=4;state.wiping=0;state.clouds=[];state.shards=[];state.props=setupProps(state.room);state.score=0;state.damage=0;state.made=0;state.actions=0;state.suspicion=0;state.quiet=0;state.cleaned=0;state.peakMess=0;state.fountain=0;state.gasUsed=0;state.clench=false;state.anchored=state.mode==='sandbox';state.held=-1;state.opening=0;pointers.clear();$('releaseHolds').hidden=true;state.material=$('bodySelect').value;state.body={x:state.mode==='sandbox'?640:l.x,y:state.mode==='sandbox'?340:l.y,vx:0,vy:0,r:state.mode==='sandbox'?128:46,bounce:.25,angle:0,grounded:false};state.target=state.mode==='sandbox'?{x:970,y:550,w:150}:{x:l.target,y:l.ty,w:150};state.springs=Array.from({length:8},()=>({x:0,y:0,vx:0,vy:0,px:0,py:0}));if(restore&&saved.sandbox&&state.mode==='sandbox'){let a=saved.sandbox;state.soil=a.soil??0;state.wipes=a.wipes??4;state.marks=(a.marks||[]).slice(-64).map(m=>({...m,when:-4}));state.room=['lab','office','space'].includes(a.room)?a.room:'lab';state.particles=(a.particles||[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).slice(-800);state.stains=(a.stains||[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).slice(-600);state.props=Array.isArray(a.props)&&a.props.length===8?a.props:setupProps(state.room);state.made=a.made||0;state.damage=a.damage||0;groupId=Math.max(groupId,...state.particles.map(p=>p.group||0));}
 state.aim=l.kind==='basket'?45:130;if(state.mode==='sandbox')state.aim=90;$('aim').value=state.aim;$('roomSelect').value=state.room;$('roomSelect').disabled=state.mode!=='sandbox';$('result').hidden=true;$('replayBanner').hidden=true;$('clenchBtn').textContent='CLENCH / CHARGE';$('anchorBtn').hidden=state.mode!=='sandbox';$('anchorBtn').textContent='SPECIMEN: ANCHORED · TAP TO FLY';$('modeSelect').value=state.mode;say(state.mode==='sandbox'?'Free mess mode. Your mess stays until YOU clean it.':l.text,8);updateUI();}
function begin(mode){if(mode==='sandbox')$('roomSelect').value='lab';sound.unlock();state.started=true;state.mode=mode;$('intro').hidden=true;loadLevel(state.level);}
function action(){if(!state.started)begin(state.mode);if(state.ended||state.replay||state.paused)return false;state.running=true;state.actions++;saved.total++;sound.unlock();return true;}
function toggleGas(){if(state.gas){stopGas();return;}if(!action())return;if(state.pressure<6){say('Pressure too low. Clench to recharge.');return;}state.clench=false;state.gas=true;state.gasLeft=state.duration;state.gasUsed=0;sound.startGas();}
function foul(n){state.soil=Math.min(100,state.soil+n);}
function wipe(){
 if(state.emission||!state.soil||!state.wipes||state.replay||state.ended||state.wiping>0||state.paused)return;
 state.wipes--;state.wiping=.5;
 const before=state.soil;state.soil=Math.max(0,before-45);
 state.marks.splice(0,Math.ceil(state.marks.length*(1-state.soil/before)));
 sound.effect('boing',.35);say(state.soil?'Partial wipe. '+state.wipes+' left.':'Clean cheeks. Aim restored.',1.7);
 updateUI();persist();
}
$('wipe').onclick=wipe;
function nozzle(){const d=exhaust(trueAim(state)),b=state.body;return {x:b.x+d.x*b.r*.47,y:b.y+d.y*b.r*.47,d};}
function poop(){if(state.emission||!action())return;const spec=STOOLS.find(s=>s.id===state.stool);state.emission={spec,remaining:spec.count,next:0,group:++groupId,index:0,last:null};if(spec.id==='snake')award('snake');if(spec.id==='rainbow')award('rainbow');say(({snake:'A suspiciously long contribution to science.',bloody:'Containment team, please report to literally everywhere.',diarrhea:'An indoor weather event has been declared.',hard:'Brick delivery. No returns.',rainbow:'The party committee has resigned.'})[spec.id]||'Delivery in progress. Please stand irresponsibly close.');}
function emitPiece(em){const spec=em.spec;
 if(spec.id==='diarrhea')foul(.8);
 else if(spec.id==='bloody')foul(14/spec.count);
 const n=nozzle(),angle=(Math.random()-.5)*(spec.id==='diarrhea'?.65:spec.id==='pellets'?.9:.13)*(state.food==='chili'?1.5:1),a=trueAim(state)*Math.PI/180+angle*(1+state.soil*.006),velocity=(1-state.soil*.002)* (spec.id==='snake'?(n.d.y<-.8?285:95):160+state.power*340),mass=spec.mass*(state.food==='concrete'?1.7:1),color=spec.id==='rainbow'?['#df8297','#c2b641','#56a58a','#8b83cf','#d89953'][em.index%5]:spec.color;
 state.particles.push({id:state.made+1,x:n.x,y:n.y,vx:Math.cos(a)*velocity+state.body.vx*.35,vy:Math.sin(a)*velocity+state.body.vy*.35,r:spec.r*(.8+Math.random()*.4),mass,bounce:spec.bounce,type:spec.id,color,light:spec.light,rot:Math.random()*6,spin:(Math.random()-.5)*5,settled:false,age:0,group:em.group,index:em.index,hit:0,scored:false});state.made++;em.index++;sound.effect(spec.id==='diarrhea'||spec.id==='bloody'?'wet':'impact',spec.id==='diarrhea'?.35:.65);}
function splat(x,y,color,size,type='stain'){state.stains.push({x,y,color,size,seed:Math.random()*100,type});if(state.stains.length>1200)state.stains.splice(0,state.stains.length-1200);}
function damageProp(p,force){if(p.broken||force<130)return;p.hp-=force>300?2:1;if(p.hp>0){p.vx+=force*.1;return;}p.broken=true;state.damage++;state.shake=8;sound.effect('impact',1);for(let j=0;j<9;j++)state.shards.push({x:p.x,y:p.y,vx:(Math.random()-.5)*300,vy:-Math.random()*250,r:3+Math.random()*7,color:p.type==='crate'?'#a77a48':'#dce1cf',age:0});if(p.type==='tank'){state.fountain=8;say('That was a load-bearing pipe.');for(const other of state.props)if(!other.broken&&Math.abs(other.x-p.x)<160){other.vx+=(other.x-p.x)*3;other.vy=-160;}}if(state.damage>=5)award('wreck');}
function reset(){if(state.mode==='sandbox')persist();loadLevel(state.level);}
function clean(){if(!state.started||state.replay)return;const amount=state.particles.length+state.stains.length;if(amount>=50)award('clean');state.cleaned+=amount;state.particles=[];state.stains=[];state.clouds=[];state.shards=[];state.emission=null;state.fountain=0;stopGas();say(state.soil?'Room cleaned. Wipe to restore aim.':'Room cleaned.');if(state.mode!=='sandbox'&&LEVELS[state.level].kind==='clean'&&state.made>=LEVELS[state.level].goal)win();persist();}
function missionValue(){const l=LEVELS[state.level];return l.kind==='basket'?state.score:l.kind==='damage'?state.damage:l.kind==='clean'?Math.min(state.made,l.goal):l.kind==='stealth'?state.quiet:l.kind==='final'?Math.min(3,state.damage)+Math.min(5,state.score):0;}
function win(){if(state.ended||state.mode==='sandbox')return;state.ended=true;stopGas();sound.effect('win');const l=LEVELS[state.level],stars=state.elapsed<=l.par&&state.actions<=18?3:state.elapsed<=l.par*1.8?2:1;if(state.mode==='campaign'){saved.medals[state.level]=Math.max(saved.medals[state.level]||0,stars);award('first');if(Object.keys(saved.medals).length===12)award('pilot');}showResult(true,stars);persist();}
function lose(reason){state.ended=true;stopGas();showResult(false,0,reason);}
function showResult(success,stars,reason){$('result').hidden=false;$('resultLabel').textContent=state.mode==='versus'?'LOCAL DUEL · PLAYER '+state.partyPlayer:'INCIDENT REPORT / TRIAL '+String(state.level+1).padStart(2,'0');$('resultTitle').textContent=success?'A disgraceful success.':'Science requires a retry.';$('medals').textContent=success?'★'.repeat(stars)+'☆'.repeat(3-stars):'↺';$('resultText').textContent=reason||`${state.elapsed.toFixed(1)} seconds · ${state.made} deposits · ${state.damage} broken props. Your supervisor is unavailable for comment.`;$('nextBtn').textContent=state.level===11?'BACK TO SANDBOX':'NEXT TRIAL →';$('nextBtn').hidden=!success;if(state.mode==='versus'){state.partyScores[state.partyPlayer-1]=success?Math.max(0,Math.round(1000-state.elapsed*8+state.score*30+state.damage*20)):0;$('nextBtn').hidden=false;if(state.partyPlayer===1){$('nextBtn').textContent='PLAYER 2 →';}else{const [a,b]=state.partyScores;$('resultTitle').textContent=a===b?'A tie. Everyone loses dignity.':`Player ${a>b?1:2} wins.`;$('resultText').textContent=`Player 1: ${a} points · Player 2: ${b} points. Same trial, same physics.`;$('nextBtn').textContent='REMATCH';}}}
function splatter(p,h){
 const b=state.body,wet=p.type==='diarrhea',speed=Math.hypot(p.vx-b.vx,p.vy-b.vy);
 const radius=clamp((wet?.23:p.type==='hard'?.1:.17)*Math.sqrt(speed/250),.08,.34);
 const color=p.type==='bloody'?'#95222b':p.color;
 foul(wet?2.5:p.type==="hard"?3:6);state.marks.push({...h,radius,color,seed:Math.random()*100,when:state.elapsed,tilt:(90-trueAim(state))*Math.PI/180});
 if(state.marks.length>64)state.marks.shift();
 for(let i=0;i<(wet?9:5)&&state.shards.length<160;i++){
  state.shards.push({x:p.x,y:p.y,vx:(Math.random()-.5)*380,vy:-50-Math.random()*165,r:1+4*Math.random(),spray:true,color,age:0});
 }
 const n=state.springs.find((n,j)=>!n.held&&Math.abs(n.x)+Math.abs(n.y)<1);
 if(n){n.px=p.x-b.x;n.py=p.y-b.y;n.vy=Math.min(speed*.6,220);}
 if(state.elapsed-(state.lastSplat??-1)>.32){sound.effect('wet',.8);say('Return to sender!',1.3);state.lastSplat=state.elapsed;}
 p.vx=(p.x<b.x?-1:1)*(145+speed*.24);p.vy=-speed*.29;
}
function update(dt){if(!state.started||state.paused||state.ended||state.replay)return;simTime+=dt;
 const extension=state.springs.reduce((m,n)=>n.held?Math.max(m,Math.hypot(n.x,n.y)/state.body.r):m,0);
 const target=state.gas||state.emission?1:clamp((extension-.04)/.38,0,1);
 state.opening+=(target-state.opening)*(1-Math.exp(-dt*(target>state.opening?10:13)));
 state.wiping=Math.max(0,state.wiping-dt);if(state.running)state.elapsed+=dt;const b=state.body,l=LEVELS[state.level],space=state.room==='space',gravity=(space?70:300)*(state.material==='balloon'?.43:state.material==='stone'?1.5:1);let mass=state.material==='stone'?1.55:state.material==='balloon'?.65:1;
 if(state.gas){state.gasLeft-=dt;state.gasUsed+=dt;state.pressure=Math.max(0,state.pressure-dt*4.3);const d=exhaust(trueAim(state)),force=(760*state.power+90)*(state.food==='soda'?1.25:1)/mass;b.vx-=d.x*force*dt;b.vy-=d.y*force*dt;sound.updateGas(state.power,simTime,state.room);gasPuff-=dt;if(gasPuff<=0){gasPuff=.06;const n=nozzle();state.clouds.push({x:n.x,y:n.y,vx:d.x*(130+state.power*210)+(Math.random()-.5)*25,vy:d.y*(130+state.power*210)+(Math.random()-.5)*25,r:10,life:1.7,max:1.7});for(const p of state.props)if(!p.broken){const px=p.x-n.x,py=p.y-n.y,dot=px*d.x+py*d.y;if(dot>0&&dot<240&&Math.abs(px*d.y-py*d.x)<65){p.vx+=d.x*90;p.vy+=d.y*90;if(p.type==='vase'&&state.power>.8)damageProp(p,150);}}}if(state.gasUsed>=10)award('gas');if(state.gasLeft<=0||state.pressure<=0)stopGas();}else state.pressure=Math.min(100,state.pressure+dt*(state.clench?20:7));
 if(!state.running||state.held>=0||(state.mode==='sandbox'&&state.anchored)){b.vx=0;b.vy=0;}else{const prevY=b.y;b.vy+=gravity*dt;b.vx*=Math.exp(-dt*(.25+state.soil*.009));b.vy*=Math.exp(-dt*state.soil*.004);b.x+=b.vx*dt;b.y+=b.vy*dt;const t=state.target;if(l.moving&&state.mode!=='sandbox')t.x=l.target+Math.sin(state.elapsed*1.3)*115;if(landing(b,t)&&prevY+b.r<=t.y+12){b.y=t.y-b.r;b.vy=-Math.abs(b.vy)*.12;b.vx*=.65;b.grounded=true;if(state.mode!=='sandbox'&&(l.kind==='land'||(l.kind==='final'&&state.damage>=3&&state.score>=5))){win();}}if(b.y+b.r>FLOOR){const impact=b.vy;b.y=FLOOR-b.r;b.vy=-Math.abs(b.vy)*(state.material==='jelly'?.7:.2);let slippery=state.stains.some(s=>Math.abs(s.x-b.x)<60);b.vx*=slippery?.99:.88;if(slippery&&Math.abs(b.vx)>35&&Math.random()<dt*12)splat(b.x,FLOOR,'#78602f',10);if(impact>150)sound.effect('impact',.6);b.grounded=true;}else b.grounded=false;b.x=clamp(b.x,b.r*1.65,W-b.r*1.65);if(b.x<=b.r*1.65||b.x>=W-b.r*1.65)b.vx*=-.35;if(b.y<b.r*1.6){b.y=b.r*1.6;b.vy=Math.abs(b.vy)*.2;}}
 for(let i=0;i<state.springs.length;i++)if(!state.springs[i].held)spring(state.springs[i],dt,state.rubber);
 if(state.emission){state.emission.next-=dt;if(state.emission.next<=0){emitPiece(state.emission);state.emission.remaining--;state.emission.next=state.emission.spec.id==='diarrhea'?.065:state.emission.spec.id==='snake'?.07:state.emission.spec.id==='pellets'?.045:.23;if(state.emission.remaining<=0)state.emission=null;}}
 for(let i=state.particles.length-1;i>=0;i--){let p=state.particles[i];p.age+=dt;if(p.settled)continue;let oldY=p.y;p.hit=Math.max(0,p.hit-dt);let impact=bounceBall(p,dt,gravity,FLOOR);p.rot+=p.spin*dt;
 const contact=returnHit(p,b,trueAim(state),state.springs);
 if(contact){splatter(p,contact);if(p.type==='diarrhea'){state.particles.splice(i,1);continue;}}
 const t=state.target;if(!p.scored&&p.vy>0&&oldY<t.y+14&&p.y>=t.y-10&&Math.abs(p.x-t.x)<t.w*.36){state.score++;p.scored=true;p.settled=true;p.x=t.x+(Math.random()-.5)*60;p.y=t.y+20;splat(p.x,p.y,p.color,p.r*1.3);sound.effect('wet',.4);continue;}if(impact>15){if(p.type==='diarrhea'){splat(p.x,FLOOR-2,p.color,p.r*4);state.particles.splice(i,1);continue;}if(p.type==='bloody')splat(p.x,FLOOR-2,'#933d3a',p.r*2);else if(p.type==='regular'||p.type==='corn'||p.type==='rainbow')splat(p.x,FLOOR-2,p.color,p.r*1.5);sound.effect('impact',.25);}
 if(p.type==='diarrhea'&&(p.x<34||p.x>W-34)){splat(p.x,p.y,p.color,p.r*3,'wall');state.particles.splice(i,1);continue;}
 if(p.hit<=0)for(const prop of state.props)if(!prop.broken&&hitRect(p,prop)){damageProp(prop,Math.hypot(p.vx,p.vy)*p.mass);prop.vx+=p.vx*p.mass*.3;prop.vy+=p.vy*p.mass*.08;p.vx*=-.4;p.vy=-Math.abs(p.vy)*.35;p.hit=.3;if(p.type==='diarrhea'||p.type==='bloody')splat(prop.x,prop.y,p.color,p.r*2,'wall');break;}
 if(Math.abs(p.vx)+Math.abs(p.vy)<16&&p.y+p.r>=FLOOR-2){p.settled=true;p.vx=p.vy=0;}}
 // Snake links use constrained neighboring segments; they remain persistent after landing.
 const snakes=new Map();for(const p of state.particles)if(p.type==='snake'&&!p.scored){if(!snakes.has(p.group))snakes.set(p.group,[]);snakes.get(p.group).push(p);}for(const chain of snakes.values())for(let repeat=0;repeat<3;repeat++)for(let i=1;i<chain.length;i++){const a=chain[i-1],c=chain[i],dx=c.x-a.x,dy=c.y-a.y,len=Math.hypot(dx,dy),max=17;if(len>max){const factor=(len-max)/len*.5;if(!a.settled){a.x+=dx*factor;a.y+=dy*factor;}if(!c.settled){c.x-=dx*factor;c.y-=dy*factor;c.y=Math.min(c.y,FLOOR-c.r);}}}
 for(const p of state.props)if(!p.broken){p.vy+=gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*2);if(p.y+p.h/2>FLOOR){if(p.vy>250)damageProp(p,p.vy);p.y=FLOOR-p.h/2;p.vy=0;}p.x=clamp(p.x,p.w/2+25,W-p.w/2-25);if(hitRect(b,p)&&Math.hypot(b.vx,b.vy)>130){damageProp(p,Math.hypot(b.vx,b.vy)*mass);p.vx+=b.vx*.65;p.vy-=60;b.vx*=.85;}}
 if(state.fountain>0){state.fountain-=dt;if(Math.random()<dt*18){state.shards.push({x:640,y:550,vx:(Math.random()-.5)*220,vy:-220-Math.random()*100,r:3,color:'#7ed5d4',age:0,water:true});splat(640+(Math.random()-.5)*200,FLOOR,'#578c8b',8+Math.random()*12);}}
 for(const p of state.shards){bounceBall(p,dt,gravity);p.age+=dt;}state.shards=state.shards.filter(p=>p.age<(p.spray?.6:5));
 for(const c of state.clouds){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=Math.exp(-dt*1.3);c.vy*=Math.exp(-dt*1.3);c.vy-=15*dt;c.life-=dt;c.r+=dt*30;}state.clouds=state.clouds.filter(c=>c.life>0);if(state.particles.length>800){const cut=state.particles.findIndex(p=>p.settled);if(cut>=0){const p=state.particles[cut];splat(p.x,p.y,p.color,p.r*2);state.particles.splice(cut,1);}}
 const mess=state.particles.length+state.stains.length+state.marks.length;state.peakMess=Math.max(state.peakMess,mess);if(mess>=100)award('mess');state.shake*=Math.exp(-dt*8);
 if(state.mode!=='sandbox'&&state.running&&!state.ended){if(l.kind==='stealth'){const dryer=state.elapsed%7<3.5;if(state.gas){if(dryer)state.quiet+=dt;else state.suspicion+=dt*38;}else state.suspicion=Math.max(0,state.suspicion-dt*8);if(state.suspicion>=100)lose('The hand dryer stopped. You did not. Suspicion reached 100%.');}if(['basket','damage','stealth'].includes(l.kind)&&missionValue()>=l.goal)win();if(state.elapsed>=l.time)lose('Time expired. Adjust the exhaust angle and use shorter bursts. Your mess has been documented.');}
 if(!state.running)return;state.recordClock+=dt;if(state.recordClock>.1){state.recordClock=0;state.history.push(renderer.snapshot());if(state.history.length>80)state.history.shift();}
 saveClock+=dt;if(saveClock>5){saveClock=0;persist();}
}
function updateUI(){
 $('wipe').textContent='Wipe ×'+state.wipes;
 $('wipe').disabled=!!state.emission||!state.wipes||!state.soil||state.wiping>0||state.ended||!!state.replay;
 $('soil').textContent='Stain '+Math.ceil(state.soil)+'%';
 $('filth').style.width=state.soil+'%';
 const bias=Math.round(trueAim(state)-state.aim);
 $('drift').textContent='Drift '+(bias>0?'+':'')+bias+'°';
 const l=LEVELS[state.level],sandbox=state.mode==='sandbox';$('aimVal').textContent=Math.round(state.aim)+'° '+['→','↘','↓','↙','←','↖','↑','↗'][Math.round(state.aim/45)%8];$('powerVal').textContent=Math.round(state.power*100)+'%';$('durationVal').textContent=state.duration+'s';$('rubberVal').textContent=Math.round(state.rubber*100)+'%';$('pressureVal').textContent=Math.round(state.pressure)+'%';$('messVal').textContent=state.particles.length+state.stains.length+state.marks.length;$('damageVal').textContent=state.damage;$('location').textContent=({lab:'CHAMBER 01 / SANITATION LAB',office:'CHAMBER 02 / EXECUTIVE WASHROOM',space:'CHAMBER 03 / ORBITAL LAVATORY'})[state.room];$('timer').textContent=String(Math.floor(state.elapsed/60)).padStart(2,'0')+':'+String(Math.floor(state.elapsed%60)).padStart(2,'0');$('missionLabel').textContent=sandbox?'SANDBOX / PERMANENT CONSEQUENCES':state.mode==='versus'?'LOCAL DUEL · PLAYER '+state.partyPlayer:'FLIGHT SCHOOL · TRIAL '+String(state.level+1).padStart(2,'0');$('missionTitle').textContent=sandbox?'Leave your mark.':l.name;$('missionText').textContent=sandbox?'Aim, launch, experiment. Mess persists until you clean it.':l.kind==='stealth'?`Dryer ${state.elapsed%7<3.5?'ON — safe to toot':'OFF — hold it'} · suspicion ${Math.round(state.suspicion)}% · ${state.quiet.toFixed(1)} / 4s`:l.kind==='final'?`${Math.min(3,state.damage)}/3 props · ${Math.min(5,state.score)}/5 deliveries · then land.`:l.text;$('missionProgress').style.width=sandbox?'100%':Math.min(100,missionValue()/l.goal*100)+'%';$('gasLabel').textContent=state.gas?'STOP '+Math.ceil(state.gasLeft)+'s':'FART';$('gasBtn').classList.toggle('on',state.gas);$('fuel').style.width=state.pressure+'%';$('modes').textContent=(sandbox?'Sandbox':state.mode==='versus'?'Duel '+state.partyPlayer:'Trial '+(state.level+1))+' ▾';$('objective').hidden=sandbox;$('anchorBtn').textContent=state.anchored?'Pinned':'Flying';$('clenchBtn').textContent=state.clench?'Release':'Clench';$('caption').hidden=simTime>state.captionUntil||!!state.replay||(!sandbox&&state.caption===l.text);const d=exhaust(state.aim);$('knob').style.left=(50+30*d.x)+'%';$('knob').style.top=(50+30*d.y)+'%';$('stick').setAttribute('aria-valuenow',Math.round(state.aim));$('lob').disabled=$('poopBtn').disabled=!!state.emission||state.ended||!!state.replay;$('recordCount').textContent=Object.keys(saved.medals).length+' / 12 TRIALS CLEARED';$('caption').textContent=state.caption;$('replayBtn').disabled=state.history.length<5;$('replayResult').disabled=state.history.length<5;}
function openModal(html){releaseAll();if($('modal').open)$('modal').close();else pausedByModal=!state.paused;for(const section of document.querySelectorAll('#sheets>section'))section.classList.toggle('show',false);state.paused=true;sound.stopGas();$('modalContent').innerHTML=html;$('modal').showModal();}
function closeModal(){ $('modal').close();if(pausedByModal)state.paused=false;if(state.gas&&!state.ended)sound.startGas();}
$('closeModal').onclick=closeModal;$('modal').addEventListener('cancel',e=>{e.preventDefault();closeModal();});
function showLevels(){openModal('<h2>Flight school.</h2><p>Twelve increasingly irresponsible experiments. Every trial is available to practice.</p><div class="trial-grid">'+LEVELS.map((l,i)=>`<button class="trial-card" data-level="${i}"><span>TRIAL ${String(i+1).padStart(2,'0')} · ${'★'.repeat(saved.medals[i]||0)}</span><b>${l.name}</b><small>${l.room.toUpperCase()} · ${l.time}s limit</small></button>`).join('')+'</div>');document.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{closeModal();if(state.mode==='sandbox')persist();state.mode=$('modeSelect').value==='sandbox'?'campaign':$('modeSelect').value;state.partyPlayer=1;state.partyScores=[];loadLevel(+el.dataset.level);});}
function replay(){if(state.history.length<5||state.replay)return;releaseAll();stopGas();state.replay={frames:state.history.slice(),time:0,wasEnded:state.ended};$('result').hidden=true;$('replayBanner').hidden=false;say('Reconstructing your unfortunate decisions.');}
$('begin').onclick=()=>begin('campaign');$('beginSandbox').onclick=()=>begin('sandbox');$('gasBtn').onclick=toggleGas;$('poopBtn').onclick=poop;$('retryBtn').onclick=reset;$('retryResult').onclick=reset;$('cleanBtn').onclick=clean;$('replayBtn').onclick=replay;$('replayResult').onclick=replay;
$('nextBtn').onclick=()=>{if(state.mode==='versus'){if(state.partyPlayer===1)state.partyPlayer=2;else{state.partyPlayer=1;state.partyScores=[];}loadLevel(state.level);}else if(state.level===11){state.mode='sandbox';loadLevel(0);}else loadLevel(state.level+1);};
$('clenchBtn').onclick=()=>{if(!action())return;stopGas();state.clench=!state.clench;$('clenchBtn').textContent=state.clench?'RELEASE CLENCH':'CLENCH / CHARGE';say(state.clench?'Pressure building. This is probably fine.':'The specimen has relaxed. Nobody else has.');};
function slap(){if(!action())return;let s=state.springs.find(n=>!n.held);if(!s)return;s.px=-state.body.r*.7;s.py=0;s.vx=250;s.vy=-180;state.body.vy-=75;sound.effect('impact');say('That was personal.');}$('slapBtn').onclick=slap;
$('anchorBtn').onclick=()=>{
 if(state.replay)return;
 state.anchored=!state.anchored;
 if(state.anchored)Object.assign(state.body,{x:640,y:340,vx:0,vy:0});
 say(state.anchored?'Pinned. Pull either cheek.':'Aim gas opposite the direction you want to fly.');
 updateUI();
};
$('muteBtn').onclick=()=>{sound.unlock();sound.muted=!sound.muted;sound.apply();$('muteBtn').textContent='';$('muteBtn').innerHTML='<svg><use href="#sound"/></svg>';$('muteBtn').classList.toggle('off',sound.muted);$('muteBtn').setAttribute('aria-label',sound.muted?'Enable sound':'Mute sound');};
for(const [id,key,mul]of [['aim','aim',1],['power','power',.01],['duration','duration',1],['rubber','rubber',.01]])$(id).oninput=e=>{state[key]=+e.target.value*mul;updateUI();};document.querySelectorAll('[data-aim]').forEach(b=>b.onclick=()=>{state.aim=+b.dataset.aim;$('aim').value=state.aim;updateUI();});
$('modeSelect').onchange=e=>{if(state.mode==='sandbox')persist();state.mode=e.target.value;if(state.mode==='sandbox')$('roomSelect').value='lab';if($('modal').open)closeModal();state.partyPlayer=1;state.partyScores=[];loadLevel(state.level);};$('roomSelect').onchange=e=>{if(state.mode!=='sandbox')return;persist();state.room=e.target.value;loadLevel(state.level);state.paused=$('modal').open;};$('bodySelect').onchange=e=>{state.material=e.target.value;say('Material changed. Physics remains deeply questionable.');};$('foodSelect').onchange=e=>{state.food=e.target.value;say('Pre-flight meal approved by absolutely no one.');};$('levelBtn').onclick=showLevels;
function selectStool(id){if(id==='bloody'&&!state.settings.bloody)return;state.stool=id;const choice=STOOLS.find(s=>s.id===id);$('typeName').textContent=choice.name[0]+choice.name.slice(1).toLowerCase();$('typeIcon').textContent=choice.icon;document.querySelectorAll('[data-stool]').forEach(b=>{b.classList.toggle('active',b.dataset.stool===id);b.setAttribute('aria-pressed',String(b.dataset.stool===id));});$('stoolInfo').textContent=STOOLS.find(s=>s.id===id).desc;}
$('stools').innerHTML=STOOLS.map((s,i)=>`<button class="stool ${i===0?'active':''}" data-stool="${s.id}" aria-pressed="${i===0}"><span class="num">${i+1}</span><span class="icon">${s.icon}</span><strong>${s.name}</strong><small>${s.tag}</small></button>`).join('');document.querySelectorAll('[data-stool]').forEach(b=>b.onclick=()=>selectStool(b.dataset.stool));
$('achieveBtn').onclick=()=>openModal('<h2>Field records.</h2><p>'+Object.keys(saved.medals).length+' / 12 trials cleared · '+saved.total+' questionable actions.</p>'+ACHIEVEMENTS.map(([id,title,desc])=>`<div class="record ${saved.achievements.includes(id)?'':'locked'}">${saved.achievements.includes(id)?'★':'○'} <b>${title}</b><p>${desc}</p></div>`).join(''));
$('helpBtn').onclick=()=>openModal(`<h2>A highly irresponsible manual.</h2><p>Gas and stool follow the <b>green exhaust arrow</b>. Your body recoils in the opposite direction, shown by the blue arrow. Point gas down-left to fly up-right.</p><table><tr><td>Wipe / W</td><td>Four per run. Each clears up to 45% stain. Liquid shots and hits add drag and drift. The arrow shows actual aim. Clean only clears the room.</td></tr><tr><td>Drag a cheek</td><td>Pull with two fingers. On desktop, Shift-drag to hold one cheek, then drag the other. Press Escape or tap Release to let go.</td></tr><tr><td>Drag empty room</td><td>Aim the exhaust toward your pointer.</td></tr><tr><td>Space / gas button</td><td>Start or stop a sustained burst. Short bursts help you land.</td></tr><tr><td>← / →</td><td>Rotate exhaust direction.</td></tr><tr><td>P / 1–8</td><td>Deploy stool / choose a stool type.</td></tr><tr><td>C / S / R</td><td>Clench / slap / retry trial.</td></tr><tr><td>Gamepad</td><td>Left stick aims; A gas; B poop; X slap; Y clench; LB/RB choose stool.</td></tr><tr><td>Sandbox</td><td>Mess saves locally. Cleanup clears it; retry resets the room.</td></tr><tr><td>Local duel</td><td>Two players take turns on the same trial. Fast completion earns more points.</td></tr></table><p>Slippery puddles affect movement. Heavy stool breaks props. Broken tanks cause a water burst that knocks nearby props. Snake segments stay connected. There is no medical simulation here, only terrible judgment.</p>`);
$('settingsBtn').onclick=()=>{openModal(`<h2>Containment settings.</h2><label class="settings-row">Master volume <input id="volumeSet" type="range" min="0" max="100" value="${sound.volume*100}"></label><label class="settings-row">Show opening <input id="anatomySet" type="checkbox" ${state.settings.anatomy?'checked':''}></label><label class="settings-row">Red-streaked stool <input id="bloodSet" type="checkbox" ${state.settings.bloody?'checked':''}></label><label class="settings-row">Impact camera shake <input id="shakeSet" type="checkbox" ${state.settings.shake?'checked':''}></label><p>Progress and sandbox mess are stored in this browser. Clearing browser storage removes them.</p>`);$('volumeSet').oninput=e=>{sound.volume=+e.target.value/100;state.settings.volume=sound.volume;sound.apply();persist();};for(const [id,key]of [['anatomySet','anatomy'],['bloodSet','bloody'],['shakeSet','shake']])$(id).onchange=e=>{state.settings[key]=e.target.checked;if(key==='bloody'){document.querySelector('[data-stool="bloody"]').hidden=!e.target.checked;if(!e.target.checked&&state.stool==='bloody')selectStool('regular');}persist();};};
$('photoBtn').onclick=()=>{renderer.draw();const a=document.createElement('a');a.download='butt-simulator-incident.png';a.href=canvas.toDataURL('image/png');a.click();say('Photographic evidence acquired.');};
function worldPoint(e){const r=canvas.getBoundingClientRect(),v=renderer.view;return {x:(e.clientX-r.left-v.x)/v.k,y:(e.clientY-r.top-v.y)/v.k};}
function syncHolds(){
 state.held=state.springs.findIndex(n=>n.held);
 $('releaseHolds').hidden=!state.springs.some(n=>n.pinned);
}
function releaseAll(){
 pointers.clear();
 for(const n of state.springs){n.held=false;n.pinned=false;}
 syncHolds();
}
$('releaseHolds').onclick=releaseAll;
window.addEventListener('blur',releaseAll);
canvas.addEventListener('pointerdown',e=>{
 if(!renderer.view||pointers.has(e.pointerId)||!action())return;
 const p=worldPoint(e),b=state.body;
 const dx=p.x-b.x,dy=p.y-b.y,a=(trueAim(state)-90)*Math.PI/180;
 const x=dx*Math.cos(a)+dy*Math.sin(a),y=dy*Math.cos(a)-dx*Math.sin(a);
 const near=Math.abs(x)<b.r*1.6&&Math.abs(y)<b.r*1.2;
 const side=x<0?-1:1;
 if(!near&&state.held>=0)return;
 if(near){
  const candidates=state.springs.filter(n=>!n.held);
  if(!candidates.length)return;
  const n=candidates.reduce((a,b)=>Math.hypot(a.x,a.y)<=Math.hypot(b.x,b.y)?a:b);
  Object.assign(n,{held:true,pinned:false,side,px:dx,py:dy,x:0,y:0,vx:0,vy:0});
  pointers.set(e.pointerId,{n,pin:e.pointerType==='mouse'&&e.shiftKey});
  syncHolds();b.vx=b.vy=0;sound.effect('boing',.4);
 }else{
  pointers.set(e.pointerId,{aim:true});aimAt(p);
 }
 canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});e.preventDefault();
});
function aimAt(p){state.aim=(Math.atan2(p.y-state.body.y,p.x-state.body.x)*180/Math.PI+360)%360;$('aim').value=state.aim;}
canvas.addEventListener('pointermove',e=>{
 const rec=pointers.get(e.pointerId);if(!rec)return;
 const p=worldPoint(e);
 if(rec.aim){if(state.held<0)aimAt(p);return;}
 const n=rec.n,b=state.body,limit=b.r*1.48;
 n.x=clamp(p.x-b.x-n.px,-limit,limit);n.y=clamp(p.y-b.y-n.py,-limit,limit);
});
function release(e){
 const rec=pointers.get(e.pointerId);if(!rec)return;
 pointers.delete(e.pointerId);
 if(rec.n){
  const n=rec.n;
  n.held=n.pinned=!!(rec.pin&&e.type==='pointerup'&&Math.hypot(n.x,n.y)>3);
  if(!n.pinned)sound.effect('boing',.7);
  syncHolds();
 }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
window.addEventListener('keydown',e=>{if(e.target.matches('input,select')||$('modal').open)return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat&&e.code!=='ArrowLeft'&&e.code!=='ArrowRight')return;if(e.code==='Escape')releaseAll();if(e.code==='Space')toggleGas();if(e.key.toLowerCase()==='w')wipe();if(e.key.toLowerCase()==='p')poop();if(e.key.toLowerCase()==='r')reset();if(e.key.toLowerCase()==='s')slap();if(e.key.toLowerCase()==='c')$('clenchBtn').click();if(/^[1-8]$/.test(e.key))selectStool(STOOLS[+e.key-1].id);if(e.code==='ArrowLeft'||e.code==='ArrowRight'){state.aim=(state.aim+(e.code==='ArrowLeft'?-5:5)+360)%360;$('aim').value=state.aim;}});
function gamepad(){const pad=navigator.getGamepads?.()?.find(p=>p);if(!pad)return;if(Math.hypot(pad.axes[0],pad.axes[1])>.25){state.aim=(Math.atan2(pad.axes[1],pad.axes[0])*180/Math.PI+360)%360;$('aim').value=state.aim;}const actions=[toggleGas,poop,slap,()=>$('clenchBtn').click(),()=>selectStool(STOOLS[(STOOLS.findIndex(s=>s.id===state.stool)+7)%8].id),()=>selectStool(STOOLS[(STOOLS.findIndex(s=>s.id===state.stool)+1)%8].id)];for(let i=0;i<actions.length;i++)if(pad.buttons[i]?.pressed&&!padPrevious[i])actions[i]();padPrevious=pad.buttons.map(b=>b.pressed);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopGas();persist();}});window.addEventListener('pagehide',persist);
function frame(now){if(state.paused){last=now;requestAnimationFrame(frame);return;}const dt=Math.min((now-(last||now))/1000,.2);last=now;if(!$('modal').open)gamepad();if(state.replay){state.replay.time+=state.paused?0:dt*.5;const i=Math.floor(state.replay.time*10);if(i>=state.replay.frames.length){const was=state.replay.wasEnded;state.replay=null;$('replayBanner').hidden=true;if(was)$('result').hidden=false;}else renderer.draw(state.replay.frames[i]);}else{let remaining=dt;while(remaining>0){const step=Math.min(1/120,remaining);update(step);remaining-=step;}renderer.draw();}uiClock+=dt;if(uiClock>.1){updateUI();uiClock=0;}requestAnimationFrame(frame);}
function sheet(id){openModal('');$(id).classList.toggle('show',true);$('modal').scrollTop=0;}
$('menuBtn').onclick=$('modes').onclick=()=>sheet('menu');$('tuning').onclick=()=>sheet('adjust');$('payload').onclick=()=>sheet('loadout');$('applyTune').onclick=$('applyType').onclick=closeModal;
$('replayBanner').onclick=()=>{if(state.replay)state.replay.time=1000;};
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();}});
$('lob').onclick=()=>{if(state.emission||state.replay||state.ended)return;state.aim=270;$('aim').value=270;poop();updateUI();};
const stick=$('stick');let steering=null;
function steer(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<5)return;state.aim=(Math.atan2(y,x)*180/Math.PI+360)%360;$('aim').value=state.aim;updateUI();}
stick.onpointerdown=e=>{if(steering!==null)return;steering=e.pointerId;stick.setPointerCapture(steering);steer(e);};stick.onpointermove=e=>{if(e.pointerId===steering)steer(e);};stick.onlostpointercapture=()=>steering=null;
const prior=saved.sandbox;
$('resume').hidden=!prior;
$('resume').onclick=()=>{
 if(!prior)return;
 closeModal();state.mode='sandbox';saved.sandbox=prior;loadLevel(0,{restore:true});
 $('resume').hidden=true;say('Previous sandbox restored.');
};
state.started=true;state.mode='sandbox';loadLevel(0);
say('Spread with two fingers or Shift-drag to hold a cheek.',7);document.querySelector('[data-stool="bloody"]').hidden=!state.settings.bloody;requestAnimationFrame(frame);
