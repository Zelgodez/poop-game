import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as physics from '../dist/physics.mjs';
const elements=new Map();const make=id=>({id,value:({bodySelect:'rubber',foodSelect:'beans',roomSelect:'lab',modeSelect:'campaign'})[id]||'',hidden:false,disabled:false,textContent:'',innerHTML:'',style:{},dataset:{},classList:{toggle(){}},setAttribute(){},addEventListener(name,fn){this[name]=fn},focus(){},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:1280,height:780};},showModal(){this.open=true;},close(){this.open=false;}});
const get=id=>{if(!elements.has(id))elements.set(id,make(id));return elements.get(id);};const stoolButtons=physics.STOOLS.map(s=>({...make(s.id),dataset:{stool:s.id}}));const local=new Map();
class Sound{constructor(){this.volume=.65;this.muted=false;}unlock(){}apply(){}startGas(){}updateGas(){}stopGas(){}effect(){}}
class Renderer{constructor(c,s){this.view={x:0,y:0,k:1};this.state=s;}snapshot(){return {body:{...this.state.body}};}draw(){}}
const context=vm.createContext({...physics,Sound,Renderer,console,performance:{now:()=>0},setTimeout(){},requestAnimationFrame(){},navigator:{getGamepads:()=>[]},window:{addEventListener(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},document:{hidden:false,getElementById:get,querySelectorAll:q=>q==='[data-stool]'?stoolButtons:[],querySelector:q=>q.includes('bloody')?stoolButtons[5]:make('query'),createElement:()=>make('new'),addEventListener(){}}});
const src=fs.readFileSync(new URL('../dist/pilot.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');vm.runInContext(src+'\nglobalThis.api={state,begin,loadLevel,update,poop,toggleGas,stopGas,selectStool,clean,persist,win,lose,missionValue,reset};',context);const a=context.api;
const advance=(seconds)=>{for(let i=0;i<Math.ceil(seconds*120);i++)a.update(1/120);};
a.begin('sandbox');const y=a.state.body.y;advance(2);assert.equal(a.state.body.y,y,'anchored sandbox remains stable');
for(const spec of physics.STOOLS){a.loadLevel(0);a.selectStool(spec.id);a.poop();advance(5);assert(a.state.made>=spec.count,`${spec.id} emitted its complete payload`);assert(a.state.particles.length+a.state.stains.length>0,`${spec.id} leaves persistent evidence`);}
a.persist();const before=a.state.particles.length+a.state.stains.length;a.loadLevel(0,{restore:true});assert(a.state.particles.length+a.state.stains.length>0,'saved sandbox restores deposits');a.clean();assert.equal(a.state.particles.length+a.state.stains.length,0,'cleanup clears deposits');
a.begin('campaign');const initial=a.state.body.y;advance(3);assert.equal(a.state.body.y,initial,'trial waits for input');a.toggleGas();advance(.5);assert(a.state.body.x>245,'recoil moves right');assert(a.state.body.y<initial,'recoil moves up');a.stopGas();
// Find a real, unassisted first-flight trajectory using the shipped controller and collisions.
let landingSolution=null;for(const angle of [110,115,120,125,130,135]){for(let burn=.8;burn<4.5;burn+=.1){a.loadLevel(0);a.state.aim=angle;a.toggleGas();advance(burn);a.stopGas();advance(7);if(a.state.ended&&get('resultTitle').textContent==='A disgraceful success.'){landingSolution={angle,burn:burn.toFixed(1)};break;}}if(landingSolution)break;}assert(landingSolution,'first trial has a reachable landing');console.log('First-flight solution',landingSolution);
for(let i=0;i<12;i++){a.loadLevel(i);a.state.running=true;const l=physics.LEVELS[i];if(l.kind==='land'||l.kind==='final'){a.state.body.x=a.state.target.x;a.state.body.y=a.state.target.y-a.state.body.r-1;a.state.body.vy=90;if(l.kind==='final'){a.state.damage=3;a.state.score=5;}}else if(l.kind==='basket')a.state.score=l.goal;else if(l.kind==='damage')a.state.damage=l.goal;else if(l.kind==='stealth')a.state.quiet=l.goal;else if(l.kind==='clean'){a.state.made=l.goal;a.clean();}a.update(.02);assert(a.state.ended,`trial ${i+1} completion recognized`);}
console.log('Integration checks passed: eight stool types, persistence/cleanup, anchored specimen, trial start, recoil, reachable first flight, all twelve completion conditions.');
a.begin('sandbox');a.selectStool('regular');get('lob').onclick();advance(.45);
assert.equal(a.state.marks.length,0,'outgoing shot leaves clean cheeks');
advance(3);assert(a.state.marks.length>0,'returning shot splashes cheek');
const count=a.state.marks.length;advance(3);assert.equal(a.state.marks.length,count,'no repeated self hits');
a.persist();a.loadLevel(0,{restore:true});assert.equal(a.state.marks.length,count);
a.clean();assert(a.state.marks.length>0);get('wipe').onclick();assert.equal(a.state.marks.length,0);
a.loadLevel(0);a.poop();advance(4);assert.equal(a.state.marks.length,0,'downward shot misses');
console.log('Lob, return splatter, restore, cleanup and miss passed');
a.loadLevel(0);a.selectStool('diarrhea');a.poop();advance(4);
assert(a.state.soil>=35);assert.notEqual(physics.trueAim(a.state),a.state.aim);
a.state.soil=100;
for(let i=3;i>=0;i--){
 a.state.soil=100;get('wipe').onclick();advance(.6);assert.equal(a.state.wipes,i);assert.equal(a.state.soil,55);
}
get('wipe').onclick();assert.equal(a.state.soil,55);a.persist();a.loadLevel(0,{restore:true});assert.equal(a.state.wipes,0);assert.equal(a.state.soil,55);
a.reset();assert.equal(a.state.wipes,4);assert.equal(a.state.soil,0);
console.log('Liquid buildup, drift, four-wipe limit, reload and restart passed');
a.loadLevel(0);
const world=get('world');
function touch(type,id,x,y,mouse=false){
 world[type]({type,pointerId:id,clientX:x,clientY:y,pointerType:mouse?'mouse':'touch',shiftKey:mouse,preventDefault(){}});
}
touch('pointerdown',1,550,340);touch('pointerdown',2,730,340);
advance(.2);assert.equal(a.state.opening,0);
touch('pointermove',1,440,340);touch('pointermove',2,840,340);
advance(.02);assert(a.state.opening<.25);
advance(.6);assert(a.state.opening>.99);
const grips=a.state.springs.filter(n=>n.held);
assert.equal(grips.length,2);assert.equal(grips[0].x,-110);assert.equal(grips[1].x,110);
touch('pointercancel',1);advance(.3);assert.equal(grips[1].x,110);assert(grips[1].held);assert(!grips[0].held);
touch('pointerup',2);
for(let i=0;i<120;i++){let old=a.state.opening;advance(1/120);assert(a.state.opening<=old);}
assert(a.state.opening<.001);
touch('pointerdown',3,550,340,true);touch('pointermove',3,420,340,true);touch('pointerup',3,420,340,true);
touch('pointerdown',3,720,340);touch('pointermove',3,800,340);
assert.equal(a.state.springs.filter(n=>n.held).length,2);get('releaseHolds').onclick();assert.equal(a.state.held,-1);
local.set('return-fire-v1',JSON.stringify({sandbox:{soil:85,wipes:1,marks:[{seed:1}],particles:[],stains:[],room:'lab'}}));
vm.runInContext('(()=>{'+src+';globalThis.startup={state,persist};})()',context);
const startup=context.startup;startup.persist();
assert.equal(startup.state.soil,0);assert.equal(startup.state.wipes,4);assert.equal(startup.state.marks.length,0);
assert.equal(JSON.parse(local.get('return-fire-v1')).sandbox.soil,85);
get('resume').onclick();assert.equal(startup.state.soil,85);assert.equal(startup.state.wipes,1);
console.log('Two pointers, cancel, gradual reveal, monotonic fade, Shift hold, clean startup and saved resume passed.');
