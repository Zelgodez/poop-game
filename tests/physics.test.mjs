import assert from 'node:assert/strict';
import {exhaust,spring,bounceBall,landing,hitRect,LEVELS,STOOLS} from '../dist/physics.mjs';
const d=exhaust(135);assert(d.x<0&&d.y>0,'down-left exhaust');assert(-d.x>0&&-d.y<0,'recoil travels up-right');
let b={x:200,y:650,vx:100,vy:300,r:15,bounce:.3};assert(bounceBall(b,.02,380)>0);assert(b.y+b.r<=662);assert(b.vy<0);
let s={x:100,y:-80,vx:0,vy:0};for(let i=0;i<1200;i++)spring(s,1/120,.7);assert(Math.hypot(s.x,s.y)<.01,'spring settles');
assert(landing({x:900,y:500,r:50,vy:10},{x:900,y:550,w:120}));assert(!landing({x:700,y:500,r:50,vy:10},{x:900,y:550,w:120}));assert(!landing({x:900,y:500,r:50,vy:-10},{x:900,y:550,w:120}));
assert(hitRect({x:30,y:30,r:10},{x:40,y:40,w:20,h:20}));assert.equal(LEVELS.length,12);assert.equal(new Set(STOOLS.map(x=>x.id)).size,8);console.log('Physics checks passed: direction, recoil, floor collision, spring return, target landing, prop collision, content.');
import {flightPenalty,insideBody} from '../dist/physics.mjs';
assert(!flightPenalty(0,1,3).aim&&!flightPenalty(0,1,3).pull,"clean body flies true");assert(flightPenalty(100).drag>flightPenalty(20).drag,'grime adds drag');assert(flightPenalty(80,-1).pull<0&&flightPenalty(80,1).pull>0,'veers to dirty side');assert(insideBody({x:0,y:0},{x:0,y:0,r:50})&&!insideBody({x:0,y:-60},{x:0,y:0,r:50}));console.log('Grime checks passed.');
