import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as physics from '../dist/physics.mjs';
import {Recorder,frameAt,SPEED} from '../dist/replay.mjs';
const elements=new Map();const make=id=>({id,value:({bodySelect:'rubber',foodSelect:'beans',roomSelect:'lab',modeSelect:'campaign'})[id]||'',hidden:false,disabled:false,textContent:'',innerHTML:'',style:{},dataset:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},focus(){},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:1280,height:780};},showModal(){this.open=true;},close(){this.open=false;}});
const get=id=>{if(!elements.has(id))elements.set(id,make(id));return elements.get(id);};const stoolButtons=physics.STOOLS.map(s=>({...make(s.id),dataset:{stool:s.id}}));const local=new Map();
class Sound{constructor(){this.volume=.65;this.muted=false;}unlock(){}apply(){}startGas(){}updateGas(){}stopGas(){}effect(){}}
class Renderer{constructor(c,s){this.state=s;}forget(){}draw(){}}
const context=vm.createContext({...physics,Recorder,frameAt,SPEED,Sound,Renderer,pic:n=>n,openRun(){},runRecord:()=>"",KEYS:['a','b'],opts:{sfx:true,shake:true},setOpt(){},onOpts(f){f({sfx:true,shake:true})},loadSave:k=>JSON.parse(local.get(k)||'null'),storeSave:(k,v)=>!!local.set(k,JSON.stringify(v)),console,performance:{now:()=>0},setTimeout(){},requestAnimationFrame(){},navigator:{getGamepads:()=>[]},window:{addEventListener(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},document:{hidden:false,getElementById:get,querySelectorAll:q=>q==='[data-stool]'?stoolButtons:[],querySelector:q=>q.includes('bloody')?stoolButtons[5]:make('query'),createElement:()=>make('new'),addEventListener(){}}});
const src=fs.readFileSync(new URL('../dist/pilot.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');vm.runInContext(src+'\nglobalThis.api={state,begin,loadLevel,update,poop,toggleGas,stopGas,selectStool,clean,persist,win,lose,missionValue,reset,wipe};',context);const a=context.api;
const advance=(seconds)=>{for(let i=0;i<Math.ceil(seconds*120);i++)a.update(1/120);};
a.begin('sandbox');const y=a.state.body.y;advance(2);assert.equal(a.state.body.y,y,'anchored sandbox remains stable');
for(const spec of physics.STOOLS){a.loadLevel(0);a.selectStool(spec.id);a.poop();advance(5);assert(a.state.made>=spec.count,`${spec.id} emitted its complete payload`);assert(a.state.particles.length+a.state.stains.length>0,`${spec.id} leaves persistent evidence`);}
a.persist();const before=a.state.particles.length+a.state.stains.length;a.loadLevel(0,{restore:true});assert(a.state.particles.length+a.state.stains.length>0,'saved sandbox restores deposits');a.clean();assert.equal(a.state.particles.length+a.state.stains.length,0,'cleanup clears deposits');
a.begin('campaign');const initial=a.state.body.y;advance(3);assert.equal(a.state.body.y,initial,'trial waits for input');a.toggleGas();advance(.5);assert(a.state.body.x>245,'recoil moves right');assert(a.state.body.y<initial,'recoil moves up');a.stopGas();
// Find a real, unassisted first-flight trajectory using the shipped controller and collisions.
let landingSolution=null;for(const angle of [110,115,120,125,130,135]){for(let burn=.8;burn<4.5;burn+=.1){a.loadLevel(0);a.state.aim=angle;a.toggleGas();advance(burn);a.stopGas();advance(7);if(a.state.ended&&get('resultTitle').textContent==='A disgraceful success.'){landingSolution={angle,burn:burn.toFixed(1)};break;}}if(landingSolution)break;}assert(landingSolution,'first trial has a reachable landing');console.log('First-flight solution',landingSolution);
for(let i=0;i<12;i++){a.loadLevel(i);a.state.running=true;const l=physics.LEVELS[i];if(l.kind==='land'||l.kind==='final'){a.state.body.x=a.state.target.x;a.state.body.y=a.state.target.y-a.state.body.r-1;a.state.body.vy=90;if(l.kind==='final'){a.state.damage=3;a.state.score=5;}}else if(l.kind==='basket')a.state.score=l.goal;else if(l.kind==='damage')a.state.damage=l.goal;else if(l.kind==='stealth')a.state.quiet=l.goal;else if(l.kind==='clean'){a.state.made=l.goal;a.clean();}a.update(.02);assert(a.state.ended,`trial ${i+1} completion recognized`);}
console.log('Integration checks passed: eight stool types, persistence/cleanup, anchored specimen, trial start, recoil, reachable first flight, all twelve completion conditions.');
// Grime, fallback splatter and limited wipes.
a.loadLevel(1);a.selectStool('diarrhea');a.poop();advance(4);assert(a.state.grime>=40,'liquid stool soils the body');
const dirty=a.state.grime;a.wipe();assert(a.state.grime<dirty,'wipe removes grime');assert.equal(a.state.wipes,physics.WIPES-1);
for(let i=0;i<8;i++){a.state.ended=false;a.state.grime=90;a.wipe();advance(.8);}assert.equal(a.state.wipes,0,'wipes run out');a.state.ended=false;a.state.grime=90;a.wipe();assert(a.state.grime>=90,'no paper, no wipe');
a.loadLevel(1);assert.equal(a.state.wipes,physics.WIPES,'new trial refills wipes');assert.equal(a.state.grime,0);
a.begin('sandbox');a.clean();a.selectStool('regular');a.state.aim=270;a.state.power=.4;a.poop();advance(5);assert(a.state.bodySplats.length>2&&a.state.grime>3,'upward stool falls back on the body');
a.state.grime=90;a.wipe();assert.equal(a.state.wipes,physics.WIPES,'sandbox wipes are unlimited');console.log('Grime, fallback and wipe checks passed.');
a.begin('sandbox');a.toggleGas();advance(1);assert(Math.abs(a.state.springs[5].y)>.05,'gas makes the body wobble');a.stopGas();advance(12);assert(Math.abs(a.state.springs[5].y)<1,'wobble settles');console.log('Jiggle checks passed.');
