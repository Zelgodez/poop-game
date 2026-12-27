export const W=1280,H=780,FLOOR=662;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function exhaust(degrees){const a=degrees*Math.PI/180;return {x:Math.cos(a),y:Math.sin(a)};}
export function spring(n,dt,rubber){for(let k=0;k<3;k++){const h=dt/3;for(const a of ['x','y']){n['v'+a]+=(-n[a]*(130-rubber*90)-n['v'+a]*(14-rubber*10))*h;n[a]+=n['v'+a]*h;}}}
export function bounceBall(b,dt,gravity,floor=FLOOR){b.vy+=gravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let impact=0;if(b.y+b.r>floor){b.y=floor-b.r;impact=Math.abs(b.vy);b.vy=-b.vy*(b.bounce??.28);b.vx*=.73;if(Math.abs(b.vy)<14)b.vy=0;}if(b.x-b.r<25){b.x=25+b.r;b.vx=Math.abs(b.vx)*.45;}if(b.x+b.r>W-25){b.x=W-25-b.r;b.vx=-Math.abs(b.vx)*.45;}return impact;}
export function hitRect(b,p){let x=clamp(b.x,p.x-p.w/2,p.x+p.w/2),y=clamp(b.y,p.y-p.h/2,p.y+p.h/2);return Math.hypot(b.x-x,b.y-y)<b.r;}
export function landing(body,target){return Math.abs(body.x-target.x)<target.w*.5+12&&body.y+body.r>=target.y-18&&body.y+body.r<=target.y+35&&body.vy>0;}
export const STOOLS=[
 {id:'regular',name:'REGULAR',tag:'THE CLASSIC',color:'#80502e',light:'#b88950',r:13,mass:1,bounce:.15,count:3,icon:'💩',desc:'The reliable classic. Moderate weight, reliable splat.'},
 {id:'hard',name:'HARD STOOL',tag:'HEAVY IMPACT',color:'#593b25',light:'#9c7751',r:16,mass:2.5,bounce:.42,count:3,icon:'🪨',desc:'Dense, chunky projectiles. Big prop damage and satisfying bounces.'},
 {id:'pellets',name:'PELLETS',tag:'SCATTERSHOT',color:'#68432b',light:'#b59160',r:7,mass:.5,bounce:.65,count:15,icon:'🟤',desc:'A scattershot of little troublemakers. Bouncy and difficult to contain.'},
 {id:'snake',name:'SNAKEY',tag:'BENDY NOODLE',color:'#875b30',light:'#bc9258',r:9,mass:1.2,bounce:.12,count:16,icon:'〰️',desc:'A connected, floppy stool snake. It bends, coils, and stays where it lands.'},
 {id:'diarrhea',name:'DIARRHEA',tag:'LIQUID DISASTER',color:'#807030',light:'#c6aa53',r:5,mass:.3,bounce:0,count:45,icon:'💦',desc:'A sustained spray. Makes puddles, slippery floors, and extremely poor decisions.'},
 {id:'bloody',name:'BLOODY',tag:'RED-STREAKED',color:'#803d31',light:'#be6753',r:12,mass:1,bounce:.12,count:5,icon:'🩸',desc:'Cartoon red-streaked stool with crimson splashes. Optional in Settings.'},
 {id:'corn',name:'CORN',tag:'TEXTURED CLASSIC',color:'#896033',light:'#c99a53',r:14,mass:1.2,bounce:.25,count:4,icon:'🌽',desc:'The chunky classic with bright corn bits. Every collision leaves evidence.'},
 {id:'rainbow',name:'RAINBOW',tag:'PARTY FOUL',color:'#b875b7',light:'#edb2e5',r:11,mass:.8,bounce:.35,count:8,icon:'🌈',desc:'Absurd multicolor stool and confetti-like stains. Surprisingly festive.'}
];
export const LEVELS=[
 {name:'First flight',room:'lab',kind:'land',text:'Fly right and land on the glowing toilet. Aim gas down-left; tap gas again to brake.',x:245,y:560,target:970,ty:550,goal:1,time:65,par:22},
 {name:'Special delivery',room:'lab',kind:'basket',text:'Land 5 stool pieces in the bowl. Aim toward it and experiment with pressure.',x:760,y:390,target:1030,ty:550,goal:5,time:75,par:28},
 {name:'Load-bearing toilet',room:'lab',kind:'damage',text:'Break 4 marked props. Heavy stool and body impacts both count.',x:235,y:550,target:1030,ty:550,goal:4,time:80,par:32},
 {name:'The inspection',room:'lab',kind:'clean',text:'Make at least 35 pieces of mess, then clean the room before time runs out.',x:570,y:380,target:1040,ty:550,goal:35,time:65,par:24},
 {name:'Executive departure',room:'office',kind:'land',text:'Land on the high executive throne. Watch the swinging office fan.',x:240,y:550,target:990,ty:450,goal:1,time:70,par:25},
 {name:'A quiet resignation',room:'office',kind:'stealth',text:'Accumulate 4 seconds of gas while the hand dryer is ON. Stay below 100 suspicion.',x:520,y:540,target:1030,ty:550,goal:4,time:75,par:30},
 {name:'Quarterly damages',room:'office',kind:'damage',text:'Destroy 6 office props. The finance department would like a word.',x:235,y:550,target:1030,ty:550,goal:6,time:90,par:35},
 {name:'Moving target',room:'office',kind:'basket',text:'Deliver 8 stool pieces into the roaming executive toilet.',x:630,y:360,target:1000,ty:550,goal:8,time:90,par:35,moving:true},
 {name:'Orbital insertion',room:'space',kind:'land',text:'Land on the orbital toilet in low gravity. Short bursts are your friend.',x:250,y:490,target:1020,ty:480,goal:1,time:80,par:30},
 {name:'Debris field',room:'space',kind:'basket',text:'Put 10 pieces in the bowl. Everything drifts in low gravity.',x:720,y:350,target:1040,ty:550,goal:10,time:90,par:35},
 {name:'Containment breach',room:'space',kind:'damage',text:'Break 7 cargo props. Recoil and ricochets are encouraged.',x:240,y:500,target:1040,ty:550,goal:7,time:95,par:40},
 {name:'The final flush',room:'space',kind:'final',text:'Break 3 props, deliver 5 pieces into the toilet, then land on it to escape.',x:260,y:480,target:1030,ty:530,goal:9,time:120,par:55}
];

// Invert the rubber displacement in world coordinates before testing the two lobes.
export function returnHit(p,b,aim,springs){
 if(p.spent||p.settled)return;
 const theta=(aim-90)*Math.PI/180,co=Math.cos(theta),si=Math.sin(theta);
 const dx=p.x-b.x,dy=p.y-b.y;
 if(Math.hypot(dx,dy)>b.r*2.5){p.clear=true;return;}
 let x=dx,y=dy;
 for(let pass=0;pass<3;pass++){
   let sx=0,sy=0;
   for(const n of springs){
     if(Math.abs(n.x)+Math.abs(n.y)<.05)continue;
     const spread=b.r*.65+Math.hypot(n.x,n.y)*1.15;
     const local=(x*co+y*si)/b.r;
     const t=Math.min(1,Math.abs(local)*1.65);
     const attach=n.side?.22+t*t*(3-2*t)*(n.side===Math.sign(local)?.78:-.22):1;
     const w=attach*Math.exp(-((x-n.px)**2+(y-n.py)**2)/(spread*spread));
     sx+=n.x*w;sy+=n.y*w;
   }
   x=dx-sx;y=dy-sy;
 }
 const u=(x*co+y*si)/b.r,v=(y*co-x*si)/b.r;
 const side=u<0?-1:1,mid=side*(.68+.07*v);
 const dist=Math.hypot((u-mid)/Math.max(.5,.79+.06*v),v/1.04);
 if(dist>1.05+p.r/b.r){p.clear=true;return;}
 if(!p.clear||p.vy<=0||p.vy-b.vy<10||dist>1+p.r/b.r)return;
 p.spent=true;
 const scale=Math.min(1,.76/Math.max(dist,.01));
 return {u:mid+(u-mid)*scale,v:v*scale,side};
}

export function trueAim(s){
 const f=(s.soil||0)/100;
 return s.aim+f*(10+8*Math.sin(s.elapsed*2.3)+3*Math.sin(s.elapsed*5.1));
}
