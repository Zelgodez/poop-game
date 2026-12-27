import {trueAim,W,H,FLOOR,clamp,exhaust,LEVELS} from './physics.mjs';
const palettes={lab:{wall:'#52bacb',dark:'#256987',tile:'#a6ecda',floor:'#54a9b9',light:'#d6e1c8',accent:'#d8f978'},office:{wall:'#a79d82',dark:'#695f4b',tile:'#d3c6a4',floor:'#82765f',light:'#f0e2bc',accent:'#e5bd73'},space:{wall:'#5f7988',dark:'#2c4658',tile:'#9ab2b9',floor:'#405b69',light:'#b9d9d5',accent:'#7ae9df'}};
function rr(c,x,y,w,h,r=8){c.beginPath();c.roundRect(x,y,w,h,r);}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function text(c,t,x,y,size=14,color='#e7edd6',font='monospace'){c.font=`${size}px ${font}`;c.fillStyle=color;c.fillText(t,x,y);}
function line(c,x1,y1,x2,y2,color,width=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function box(c,x,y,w,h,front,depth=10){c.fillStyle=front;rr(c,x,y,w,h,3);c.fill();c.fillStyle='#ffffff21';c.beginPath();c.moveTo(x,y);c.lineTo(x+depth,y-depth);c.lineTo(x+w+depth,y-depth);c.lineTo(x+w,y);c.closePath();c.fill();c.fillStyle='#00000030';c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+depth,y-depth);c.lineTo(x+w+depth,y+h-depth);c.lineTo(x+w,y+h);c.fill();}
export class Renderer{
 constructor(canvas,state){this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.state=state;this.backgrounds={};this.size();new ResizeObserver(()=>this.size()).observe(canvas.parentElement);}
 size(){const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,1.8);this.width=r.width;this.height=r.height;this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);}
 background(room){if(this.backgrounds[room])return this.backgrounds[room];const bg=document.createElement('canvas');bg.width=W;bg.height=H;const c=bg.getContext('2d'),p=palettes[room];c.fillStyle=p.wall;c.fillRect(0,0,W,H);const wall=c.createLinearGradient(0,0,0,580);wall.addColorStop(0,p.dark);wall.addColorStop(.35,p.wall);wall.addColorStop(1,p.tile);c.fillStyle=wall;c.fillRect(0,0,W,575);
 for(let y=0;y<575;y+=65)for(let x=0;x<W;x+=95){c.strokeStyle='#23493c22';c.lineWidth=2;c.strokeRect(x,y,95,65);c.strokeStyle='#ffffff12';c.strokeRect(x+2,y+2,91,61);if(((x/95+y/65)*13)%11===0){c.fillStyle='#ffffff08';c.fillRect(x+4,y+4,87,57);}}
 c.fillStyle=p.dark;c.fillRect(0,570,W,15);const floor=c.createLinearGradient(0,580,0,H);floor.addColorStop(0,p.dark);floor.addColorStop(.25,p.floor);floor.addColorStop(1,'#263b30');c.fillStyle=floor;c.fillRect(0,585,W,H-585);for(let x=-W;x<W*2;x+=125)line(c,640+(x-640)*.55,585,x,H,'#d4dfbe25',2);for(const y of [600,630,672,725,780])line(c,0,y,W,y,'#c2d8c021',2);
 // Pipes, couplings, cast shadows, and ceramic fixtures are drawn locally.
 c.lineCap='round';line(c,66,95,66,560,'#132e2655',21);line(c,58,95,58,560,'#657f76',17);line(c,53,95,53,560,'#afc0a5',4);line(c,58,235,230,235,'#657f76',16);line(c,58,231,230,231,'#b7c7ae',3);for(const y of [160,330,490]){box(c,45,y,27,15,'#58736b',3);}ellipse(c,59,400,25,25,'#a8754b');ellipse(c,59,400,16,16,'#405c50');for(let a=0;a<6;a++)line(c,59,400,59+Math.cos(a)*23,400+Math.sin(a)*23,'#b68d62',5);
 // Back wall cabinet and mirror.
 box(c,835,118,270,215,'#405f56',11);const mirror=c.createLinearGradient(850,125,1100,330);mirror.addColorStop(0,'#b9d5ca');mirror.addColorStop(.4,'#7fa8a1');mirror.addColorStop(.45,'#d1e1d14f');mirror.addColorStop(.55,'#8db6b1');mirror.addColorStop(1,'#48746f');c.fillStyle=mirror;c.fillRect(845,128,250,192);line(c,970,128,970,320,'#456d61',4);line(c,950,230,950,264,'#d7e4ce',5);line(c,990,230,990,264,'#d7e4ce',5);
 box(c,1140,315,63,90,'#c4cebb',6);text(c,'DRY',1150,341,13,'#4f6857');c.fillStyle='#324d42';c.fillRect(1150,371,43,8);for(let i=0;i<4;i++)line(c,1150,350+i*4,1190,350+i*4,'#66806d',1);
 // Physical signage, vents, and a fluorescent ceiling light.
 box(c,390,50,500,14,'#e3e8d2',0);c.shadowColor='#f5ffd9';c.shadowBlur=25;c.fillStyle='#f3f5d7';c.fillRect(405,52,470,5);c.shadowBlur=0;
 c.save();c.translate(-35,-125);box(c,355,255,165,107,'#c2c49d',4);c.fillStyle='#304b3a';c.fillRect(363,263,149,91);text(c,room==='space'?'ORBITAL FACILITY':room==='office'?'EXECUTIVE USE ONLY':'SANITATION LAB',374,287,12,p.accent);text(c,'NO RUNNING.',374,311,11);text(c,'NO EXPLANATIONS.',374,330,11);line(c,374,341,498,341,p.accent,2);c.restore();
 box(c,175,310,115,75,'#697e6d',6);for(let i=0;i<7;i++)line(c,188,320+i*8,274,320+i*8,'#344f40',3);
 if(room==='office'){box(c,575,215,145,165,'#5a4736',8);c.fillStyle='#b8ad87';c.fillRect(584,224,127,147);text(c,'EMPLOYEE',608,252,12,'#4c4d35');text(c,'OF THE',617,270,12,'#4c4d35');text(c,'MONTH',620,288,12,'#4c4d35');ellipse(c,648,325,25,30,'#b57b59');text(c,'(VACANT)',616,361,11,'#4c4d35');}else if(room==='space'){c.fillStyle='#173141';rr(c,570,150,170,200,30);c.fill();c.strokeStyle='#9aadae';c.lineWidth=13;c.stroke();for(let i=0;i<45;i++){const x=584+(Math.sin(i*32.2)*.5+.5)*142,y=166+(Math.cos(i*13.6)*.5+.5)*166;ellipse(c,x,y,1.2,1.2,'#d0e4d7');}ellipse(c,685,275,39,39,'#577f9f');ellipse(c,676,269,33,35,'#658fa4');}else{box(c,590,238,126,85,'#aebca5',4);text(c,'PRESSURE',608,258,11,'#4b6453');ellipse(c,651,290,23,23,'#e8e5c5');line(c,651,290,663,277,'#af6c46',3);}
 const beam=c.createLinearGradient(0,60,0,570);
 beam.addColorStop(0,'#faffd532');beam.addColorStop(1,'#ffffff00');
 c.fillStyle=beam;c.beginPath();c.moveTo(400,64);c.lineTo(880,64);c.lineTo(1140,575);c.lineTo(140,575);c.fill();
// Baked pools of reflected light and subtle brushed surface grain.
 for(const x of [410,860]){
 const wash=c.createRadialGradient(x,100,5,x,145,355);
 wash.addColorStop(0,'#fffde154');wash.addColorStop(.5,'#93fff316');wash.addColorStop(1,'#96fcff00');
 c.fillStyle=wash;c.fillRect(x-360,0,720,510);
 }
 let seed=183;
 const grain=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<44000;i++){c.fillStyle=i%2?'#ffffff0e':'#0316260b';c.fillRect(grain()*W,grain()*H,1.3,1);}
 const vignette=c.createRadialGradient(640,400,150,640,400,800);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#081c1855');c.fillStyle=vignette;c.fillRect(0,0,W,H);this.backgrounds[room]=bg;return bg;}
 snapshot(){const s=this.state;return {opening:s.opening,held:s.held,soil:s.soil,wiping:s.wiping,marks:s.marks.slice(),anchored:s.anchored,body:{...s.body},springs:s.springs.map(n=>({...n})),aim:s.aim,gas:s.gas,room:s.room,material:s.material,clench:s.clench,target:{...s.target},particles:s.particles.slice(-220).map(p=>({...p})),stains:s.stains.slice(-350).map(p=>({...p})),props:s.props.map(p=>({...p})),clouds:s.clouds.map(p=>({...p})),shards:s.shards.map(p=>({...p})),emission:!!s.emission,settings:s.settings,elapsed:s.elapsed,level:s.level,mode:s.mode,shake:0};}
 draw(override){const s=override||this.state,c=this.c;if(!s.body)return;const w=this.width,h=this.height,close=s.mode==='sandbox'&&s.anchored&&Math.abs(s.body.x-640)<5&&Math.abs(s.body.y-340)<5;
 const k=close?Math.min(w/615,h/755):Math.min(w/W,h/780),x=(w-W*k)/2,y=close?(h-715*k)/2:(h-780*k)*.58;
 this.view={k,x,y};c.setTransform(this.canvas.width/w,0,0,this.canvas.height/h,0,0);c.fillStyle='#327f91';c.fillRect(0,0,w,h);c.save();c.translate(x,y);c.scale(k,k);
 const bg=this.background(s.room);if(y>0)c.drawImage(bg,0,0,W,45,0,-y/k,W,y/k+1);if(y+H*k<h)c.drawImage(bg,0,H-30,W,30,0,H-1,W,(h-y)/k-H+1);if(x>0){for(const side of [-1,1]){c.save();c.translate(side<0?0:2*W,0);c.scale(-1,1);c.drawImage(bg,0,0);c.restore();}}
 if(s.settings.shake&&s.shake>1)c.translate((Math.random()-.5)*s.shake,(Math.random()-.5)*s.shake);c.drawImage(this.background(s.room),0,0);
 // Target beacon and ground shadow.
 const t=s.target;ellipse(c,t.x,FLOOR+18,105,20,'#061f2244');const glow=c.createRadialGradient(t.x,t.y+20,10,t.x,t.y+20,120);glow.addColorStop(0,'#d8f97822');glow.addColorStop(1,'#d8f97800');c.fillStyle=glow;c.fillRect(t.x-120,t.y-100,240,240);this.toilet(c,t,s);
 for(const stain of s.stains)this.stain(c,stain);
 const height=Math.max(0,FLOOR-s.body.y);ellipse(c,s.body.x,FLOOR+8,Math.max(24,s.body.r*1.1-height*.035),Math.max(6,14-height*.012),`rgba(10,28,19,${clamp(.4-height*.0005,.08,.4)})`);
 for(const p of s.props)if(!p.broken)this.prop(c,p,s);
 // Connected snakes are rendered as shaded continuous ropes.
 const groups=new Map();for(const p of s.particles)if(p.type==='snake'){if(!groups.has(p.group))groups.set(p.group,[]);groups.get(p.group).push(p);}for(const chain of groups.values()){if(chain.length<2)continue;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(chain[0].x,chain[0].y);for(let i=1;i<chain.length;i++)c.lineTo(chain[i].x,chain[i].y);c.strokeStyle='#50331e';c.lineWidth=20;c.stroke();c.strokeStyle='#916537';c.lineWidth=16;c.stroke();c.strokeStyle='#ba945b';c.lineWidth=3;c.stroke();}
 for(const p of s.particles)if(p.type!=='snake')this.particle(c,p);
 for(const p of s.shards){c.save();c.translate(p.x,p.y);c.rotate(p.age*3);c.fillStyle=p.color;if(p.water||p.spray)ellipse(c,0,0,p.r,p.r*1.6,p.color);else c.fillRect(-p.r,-p.r,p.r*2,p.r*1.5);c.restore();}
 for(const cloud of s.clouds){let alpha=clamp(cloud.life/cloud.max,0,1)*.4;const g=c.createRadialGradient(cloud.x,cloud.y,0,cloud.x,cloud.y,cloud.r);g.addColorStop(0,`rgba(113,245,34,${alpha})`);g.addColorStop(.5,`rgba(49,186,23,${alpha*.6})`);g.addColorStop(1,'rgba(49,186,23,0)');c.fillStyle=g;c.fillRect(cloud.x-cloud.r,cloud.y-cloud.r,cloud.r*2,cloud.r*2);}
 this.butt(c,s);this.arrows(c,s);
 if(s.mode!=='sandbox'&&LEVELS[s.level].kind==='stealth'){const on=s.elapsed%7<3.5;c.fillStyle=on?'#d8f978':'#d18a68';c.fillRect(1155,327,35,7);if(on){for(let i=0;i<4;i++){const x=1154+i*12;line(c,x,403,x+Math.sin(s.elapsed*12+i)*6,430+Math.sin(i)*10,'#d8f97877',2);}}}
 c.restore();}
 toilet(c,t,s){const x=t.x,y=t.y;let base=FLOOR-y;c.save();c.translate(x,y);c.fillStyle='#00000022';c.fillRect(-40,48,85,base-45);box(c,-47,-100,90,95,'#c8d6c7',12);c.fillStyle='#eff0d9';rr(c,-53,-108,104,13,4);c.fill();box(c,18,-75,24,7,'#758f83',2);const g=c.createLinearGradient(-70,10,70,85);g.addColorStop(0,'#dfe6d7');g.addColorStop(.5,'#f2f2dc');g.addColorStop(1,'#8caaa0');c.fillStyle=g;c.beginPath();c.moveTo(-75,0);c.bezierCurveTo(-75,65,-45,80,-29,80);c.lineTo(-34,base);c.quadraticCurveTo(0,base+14,38,base);c.lineTo(30,78);c.bezierCurveTo(55,65,75,38,75,0);c.closePath();c.fill();ellipse(c,0,0,80,28,'#e9eddb');ellipse(c,0,0,59,18,'#496e64');ellipse(c,0,4,47,10,'#82b3a1');line(c,-40,-3,14,-3,'#cbe6cc66',2);c.strokeStyle='#d8f978';c.lineWidth=2;c.setLineDash([8,6]);c.beginPath();c.ellipse(0,0,90,35,0,0,Math.PI*2);c.stroke();c.setLineDash([]);if(s.mode!=='sandbox')text(c,'LAND / DELIVER',-55,-125,11,'#e7f6bd');c.restore();}
 prop(c,p,s){const x=p.x-p.w/2,y=p.y-p.h/2;ellipse(c,p.x,FLOOR+6,p.w*.65,8,'#10271b33');if(p.type==='crate'){box(c,x,y,p.w,p.h,s.room==='space'?'#7d9195':'#9b8052',7);c.strokeStyle='#5b603d';c.lineWidth=3;c.strokeRect(x+5,y+5,p.w-10,p.h-10);line(c,x+5,y+5,x+p.w-5,y+p.h-5,'#c2a574',4);line(c,x+p.w-5,y+5,x+5,y+p.h-5,'#6c6542',3);}else if(p.type==='vase'){const g=c.createLinearGradient(x,0,x+p.w,0);g.addColorStop(0,'#638f7b');g.addColorStop(.4,'#bcd4b6');g.addColorStop(1,'#58816f');c.fillStyle=g;c.beginPath();c.moveTo(x+8,y);c.lineTo(x+p.w-8,y);c.bezierCurveTo(x+p.w-12,y+20,x+p.w+7,y+24,x+p.w-2,y+p.h);c.lineTo(x+2,y+p.h);c.bezierCurveTo(x-7,y+24,x+12,y+20,x+8,y);c.fill();ellipse(c,p.x,y,12,4,'#385d47');for(let i=-1;i<=1;i++){line(c,p.x,y,p.x+i*13,y-32,'#567244',3);ellipse(c,p.x+i*13,y-30,10,5,'#6d8a47');}}else if(p.type==='tank'){box(c,x,y,p.w,p.h,'#98aea0',9);text(c,'H₂O',x+15,y+35,16,'#365c51');line(c,x+5,y+60,x+p.w-5,y+60,'#587e70',4);box(c,x+20,y-10,25,10,'#627d6e',3);}else if(p.type==='fan'){box(c,x,y+30,p.w,20,'#597c6a',6);line(c,p.x,y+40,p.x,y+5,'#91a88a',7);ellipse(c,p.x,y+4,26,26,'#385d50');c.save();c.translate(p.x,y+4);c.rotate(s.elapsed*9);for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);ellipse(c,0,-12,7,15,'#a6bc99');}ellipse(c,0,0,5,5,'#d7ddc3');c.restore();}else{box(c,x,y,p.w,p.h,'#5b7968',8);ellipse(c,p.x,y,p.w*.55,7,'#9bad8c');ellipse(c,p.x,y,p.w*.42,4,'#344f3d');for(let i=0;i<4;i++)line(c,x+8+i*9,y+8,x+8+i*9,y+p.h-5,'#92a17e',2);}ellipse(c,p.x,y-16,3,3,'#e7ce81');}
 stain(c,p){c.save();c.translate(p.x,p.y);c.fillStyle=p.color;const floor=p.type!=='wall';c.globalAlpha=.83;ellipse(c,0,0,p.size*(floor?1.4:1),p.size*(floor?.24:.8),p.color);for(let i=0;i<6;i++){const a=i*2.39+p.seed;ellipse(c,Math.cos(a)*p.size*1.6,Math.sin(a)*p.size*(floor?.38:1.2),p.size*.17,p.size*(floor?.08:.17),p.color);}line(c,-p.size*.6,-1,p.size*.3,-2,'#ead88b35',2);c.restore();}
 particle(c,p){c.save();c.translate(p.x,p.y);c.rotate(p.rot);const r=p.r;if(p.type==='diarrhea'){ellipse(c,0,0,r,r*1.7,p.color);ellipse(c,-r*.3,-r*.5,r*.2,r*.5,p.light);}else{const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,p.light);g.addColorStop(.35,p.color);g.addColorStop(1,'#39251d');c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,p.type==='pellets'?r:r*1.7,0,0,Math.PI*2);c.fill();if(p.type==='hard'){line(c,-r*.8,0,r*.4,-r*.4,'#37291b88',2);line(c,r*.3,-r*.4,r*.6,-r,'#37291b88',1);}if(p.type==='corn'){for(let i=0;i<5;i++)ellipse(c,Math.sin(i*4)*r*.65,Math.cos(i*3)*r*1.2,2.2,3.4,'#e5b84d');}if(p.type==='bloody'){c.strokeStyle='#b63c46';c.lineWidth=3;c.beginPath();c.moveTo(-r*.5,-r);c.bezierCurveTo(r*.6,-r*.2,-r*.6,r*.5,r*.4,r);c.stroke();}}c.restore();}
 decal(m){
  this.decals??=new WeakMap();
  if(this.decals.has(m))return this.decals.get(m);
  const tile=document.createElement('canvas');tile.width=tile.height=160;
  const c=tile.getContext('2d');c.translate(80,80);c.scale(40,40);
  let seed=m.seed*100000|0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const wet=c.createRadialGradient(-.3,-.4,.05,0,0,1.1);
  wet.addColorStop(0,m.color);wet.addColorStop(.65,m.color);wet.addColorStop(1,'#381e15');
  c.beginPath();
  for(let i=0;i<60;i++){
   const a=i*Math.PI/30,r=.6+rand()*.36+(i%6===0?rand()*.64:0);
   c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  c.closePath();c.fillStyle=wet;c.shadowColor='#28120699';c.shadowBlur=5;c.shadowOffsetY=4;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  for(let i=0;i<28;i++){
   const a=rand()*6.28,d=rand()*1.75,x=d*Math.cos(a),y=d*Math.sin(a),r=.035+rand()*.13;
   ellipse(c,x,y+r*.25,r,r*1.1,'#35170d99');ellipse(c,x,y,r,r*1.05,m.color);
   ellipse(c,x-r*.25,y-r*.5,r*.46,r*.18,'#fff4cc77');
  }
  for(let i=0;i<90;i++){const a=rand()*6.28,d=rand()*.65;ellipse(c,d*Math.cos(a),d*Math.sin(a),rand()*.06,.024,i%4?'#240e0b44':'#fff2ce70');}
  this.decals.set(m,tile);return tile;
 }
 butt(c,s){const b=s.body,r=b.r,ang=(trueAim(s)-90)*Math.PI/180,cs=Math.cos(ang),sn=Math.sin(ang);const toWorld=(x,y)=>({x:x*cs-y*sn,y:x*sn+y*cs});
 const deform=(x,y)=>{let p=toWorld(x,y),ox=p.x,oy=p.y;for(const n of s.springs){const spread=r*.65+Math.hypot(n.x,n.y)*1.15,d=((ox-n.px)**2+(oy-n.py)**2)/(spread*spread),w=Math.exp(-d)*(n.side?.22+Math.min(1,Math.abs(x)/r*1.65)*(n.side===Math.sign(x)?.78:-.22):1);p.x+=n.x*w;p.y+=n.y*w;}return p;};
 const pulse=s.gas?.045*Math.sin(s.elapsed*39):s.clench?-.07:.014*Math.sin(s.elapsed*4);
 let outlines=[];for(const side of [-1,1]){let points=[];for(let i=0;i<64;i++){let a=i/64*Math.PI*2,u=Math.sin(a),v=Math.cos(a),x=side*r*(.68+.07*u)+v*r*(.79+.06*u)*(1+pulse),y=u*r*(1.04-pulse);points.push(deform(x,y));}outlines.push(points);}
 const all=outlines.flat(),minX=Math.min(...all.map(p=>p.x)),maxX=Math.max(...all.map(p=>p.x)),minY=Math.min(...all.map(p=>p.y)),maxY=Math.max(...all.map(p=>p.y));let fit=Math.min(1,(b.x-16)/Math.max(1,-minX),(W-b.x-16)/Math.max(1,maxX),(b.y-56)/Math.max(1,-minY),(FLOOR+24-b.y)/Math.max(1,maxY));const v=this.view;fit=Math.min(fit,(b.x+v.x/v.k-10)/Math.max(1,-minX),((this.width-v.x)/v.k-b.x-10)/Math.max(1,maxX),(b.y+v.y/v.k-10)/Math.max(1,-minY),((this.height-v.y)/v.k-b.y-10)/Math.max(1,maxY));fit=clamp(fit,.04,1);c.save();c.translate(b.x,b.y);c.scale(fit,fit);
 for(let sideIndex=0;sideIndex<2;sideIndex++){let points=outlines[sideIndex],side=sideIndex===0?-1:1;c.beginPath();let start=points[0];c.moveTo(start.x,start.y);for(let i=1;i<=points.length;i++){let p=points[i%points.length],next=points[(i+1)%points.length];c.quadraticCurveTo(p.x,p.y,(p.x+next.x)/2,(p.y+next.y)/2);}c.closePath();const center=deform(side*r*.62,0);let g=c.createRadialGradient(center.x-r*.25,center.y-r*.45,r*.05,center.x,center.y,r*1.2);const colors=s.material==='jelly'?['#e0acd1','#b472b1','#6a447c']:s.material==='stone'?['#d2d0bd','#999e91','#555f55']:s.material==='balloon'?['#f2c79b','#dd9878','#985c46']:['#ffcab2','#fc886b','#992956'];g.addColorStop(0,colors[0]);g.addColorStop(.5,colors[1]);g.addColorStop(1,colors[2]);c.fillStyle=g;c.fill();c.strokeStyle='#762b48';c.lineWidth=r*.017;c.stroke();c.save();c.clip();
 const rim=c.createRadialGradient(center.x,center.y,0,center.x,center.y,r);
 rim.addColorStop(0,'#401c4700');rim.addColorStop(.63,'#401c4700');rim.addColorStop(.82,'#7120444f');rim.addColorStop(1,'#fff1b277');
 c.fillStyle=rim;c.fillRect(-r*4,-r*4,8*r,8*r);
 ellipse(c,center.x-r*.29,center.y-r*.52,r*.19,r*.085,'#fff5db75');ellipse(c,center.x-r*.04,center.y-r*.57,r*.045,r*.045,'#fff5db88');if(side===1&&r>60){
  const mark=deform(.97*r,-.34*r);
  c.save();c.translate(mark.x,mark.y);c.rotate(ang+.28);c.scale(r*.16,r*.16);
  c.fillStyle='#d64260';c.strokeStyle='#9d3454';c.lineWidth=.11;c.beginPath();c.moveTo(0,.86);
  c.bezierCurveTo(-2,-.5,-.52,-1.4,0,-.5);c.bezierCurveTo(.52,-1.4,2,-.5,0,.86);c.fill();c.stroke();
  ellipse(c,-.42,-.4,.15,.09,'#ffe2c9');c.restore();
 }
 for(let i=0;i<35;i++){let a=Math.sin(i*42.7+side)*r*.8,yy=Math.cos(i*29.3)*r;let p=deform(side*r*.62+a,yy);ellipse(c,p.x,p.y,r*.009,r*.009,'#a63e3e35');}
 if(s.soil){
   const smudge=deform(side*r*.12,r*.45),radius=r*(.22+s.soil*.0058);
   c.save();c.translate(smudge.x,smudge.y);c.rotate(ang);c.scale(1,1.25);
   const stain=c.createRadialGradient(0,0,0,0,0,radius);
   stain.addColorStop(0,'#593412');stain.addColorStop(.54,'#815221bb');stain.addColorStop(1,'#86542700');
   c.globalAlpha=Math.sqrt(s.soil/100);c.fillStyle=stain;c.fillRect(-radius,-radius,2*radius,2*radius);
   for(let j=1;j<=30;j++){const t=j*2.4,d=radius*Math.sqrt(j/30);ellipse(c,d*Math.cos(t),d*Math.sin(t),radius*.045,radius*.07,'#66361088');}
   c.restore();
 }
 for(const m of s.marks)if(m.side===side){
  const at=deform(m.u*r,m.v*r),age=Math.max(0,s.elapsed-m.when);
  c.save();c.translate(at.x,at.y);c.rotate(ang+m.tilt);
  const size=r*m.radius*(1+.2*Math.exp(-age*8)*Math.sin(age*28));c.scale(size,size);
  c.drawImage(this.decal(m),-2,-2,4,4);
  const drop=Math.min(1,age*.36);
  line(c,.14,.3,.14,.4+drop,m.color,.15);
  ellipse(c,.14,.4+drop,.12,.16,m.color);
  ellipse(c,.11,.36+drop,.03,.05,'#ffeed974');c.restore();
 }
 c.restore();}
 const reveal=s.opening;if(s.settings.anatomy&&reveal>.015){const p=deform(0,r*.47),size=r*.05;c.save();c.translate(p.x,p.y);c.rotate(ang);c.globalAlpha=reveal;ellipse(c,0,0,size*1.7,size*1.5,s.soil>55?'#754123':s.soil>8?'#a26540':'#bd8068');for(let i=0;i<8;i++){let a=i*Math.PI/4;line(c,Math.cos(a)*size*.2,Math.sin(a)*size*.2,Math.cos(a)*size,Math.sin(a)*size,'#7d463c',Math.max(1,size*.11));}ellipse(c,0,0,size*.22,size*.3,'#603c33');c.restore();}
 if(s.wiping>0){
   c.save();c.translate(r*(1.5-6*s.wiping),0);c.rotate(-.24);
   c.fillStyle='#fffdf2';rr(c,-r*.44,-r*.66,r*.88,r*1.32,r*.06);c.fill();
   for(let i=-4;i<=4;i++)line(c,-r*.36,i*r*.13,r*.36,i*r*.13,'#cbd7dc',1);
   c.restore();
 }
 if(s.clench){c.strokeStyle='#d8fa7088';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.ellipse(0,0,r*1.6,r*1.2,0,0,Math.PI*2);c.stroke();c.setLineDash([]);}c.restore();}
 arrows(c,s){const b=s.body,d=exhaust(trueAim(s)),n={x:b.x+d.x*b.r*.47,y:b.y+d.y*b.r*.47};function arrow(dx,dy,len,color,label){const x=n.x+dx*len,y=n.y+dy*len;c.save();c.strokeStyle=color;c.fillStyle=color;c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.moveTo(n.x,n.y);c.lineTo(x,y);c.stroke();c.setLineDash([]);const a=Math.atan2(dy,dx);c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a-.5)*10,y-Math.sin(a-.5)*10);c.lineTo(x-Math.cos(a+.5)*10,y-Math.sin(a+.5)*10);c.fill();text(c,label,x+8,y-3,10,color);c.restore();}if(s.anchored){let dist=b.r*1.12;const a=Math.atan2(d.y,d.x);c.save();c.translate(b.x+d.x*dist,b.y+d.y*dist);c.rotate(a);c.beginPath();c.moveTo(-6,-13);c.lineTo(12,0);c.lineTo(-6,13);c.lineWidth=9;c.strokeStyle='#123651';c.stroke();c.lineWidth=5;c.strokeStyle='#dbff61';c.stroke();c.restore();return;}arrow(d.x,d.y,95,'#d8f978','GAS');arrow(-d.x,-d.y,125,'#b0e8ec','FLIGHT');if(!s.gas){for(let i=1;i<8;i++){let t=i*.12,vel=(160+this.state.power*340)*(1-s.soil*.002),g=s.room==='space'?70:300;let x=n.x+d.x*vel*t,y=n.y+d.y*vel*t+.5*g*t*t;if(y>FLOOR||x<20||x>W-20)break;ellipse(c,x,y,2,2,'#efd29b66');}}}
}
