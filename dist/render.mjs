import * as T from './vendor/three.module.min.js';
import {Reflector} from './vendor/Reflector.mjs';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.mjs';
import {Renderer as Backup} from './fallback.mjs';
import {trueAim,clamp,FLOOR} from './physics.mjs';
const V=T.Vector3,pi=Math.PI,rand=Math.random;
const material=(color,roughness=.6,metalness=0,opts={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opts});
function mesh(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.receiveShadow=true;return o;
}
function block(p,m,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function oval(p,m,x,y,z,a,b,c){let o=mesh(p,new T.SphereGeometry(1,28,20),m,x,y,z);o.scale.set(a,b,c);return o}
function cylinder(p,m,x,y,z,r,h,rt=r){return mesh(p,new T.CylinderGeometry(rt,r,h,32),m,x,y,z)}
function pipe(p,m,points,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),24,r,12,false),m)}
function texture(n,draw){let a=document.createElement('canvas');a.width=a.height=n;draw(a.getContext('2d'),n);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
function surface(wood=false){
 let t=texture(512,(c,n)=>{
 c.fillStyle=wood?'#9e714f':'#c8c6be';c.fillRect(0,0,n,n);
 for(let i=0;i<30000;i++){c.fillStyle=rand()<.5?'#3125190e':'#fff9df0e';c.fillRect(rand()*n,rand()*n,rand()*4,wood?rand()*130:rand()*4)}
 if(!wood)for(let i=0;i<4;i++){c.fillStyle='#76746c';c.fillRect(128*i,0,2,n);c.fillRect(0,128*i,n,2);c.fillStyle='#ede7de';c.fillRect(128*i+2,0,1,n);c.fillRect(0,128*i+2,n,1)}
 });t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(wood?2:5,wood?1:3);return material(0xffffff,wood?.54:.33,0,{map:t,bumpMap:t,bumpScale:wood?.7:2});
}
const shade=texture(128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#130d09bf');g.addColorStop(.55,'#160f0b5a');g.addColorStop(1,'#180a0100');c.fillStyle=g;c.fillRect(0,0,128,128)});
function shadow(p,x,z,w,d){
 const o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,1,z);o.rotation.x=-pi/2;return o
}
function porcelain(p,white,chrome){
 block(p,white,0,43,-49,126,112,42,10);
 block(p,white,0,104,-49,130,11,47,4);cylinder(p,chrome,0,111,-49,11,4);
 cylinder(p,white,0,-74,0,49,78,36);const bowl=mesh(p,new T.LatheGeometry([[32,-75],[36,-57],[68,-36],[77,-14],[77,-4],[65,0],[56,-4],[46,-28],[20,-42],[1,-42]].map(([x,y])=>new T.Vector2(x,y)),48),white,0,0,15);bowl.scale.z=1.12;
 let rim=mesh(p,new T.TorusGeometry(67,9,12,48),white,0,0,19);rim.rotation.x=pi/2;rim.scale.y=1.13;
 oval(p,material(0x737d78,.15),0,-8,17,55,2,61);oval(p,material(0xa2bcc0,.09),0,-5,20,43,1,48);
}
function room(r){
 const p=r.scene,white=material(0xf5f3eb,.19),chrome=material(0xdddddd,.18,.94),dark=material(0x252421,.33,.45),oak=surface(true),tile=surface(),wall=material(0xddd8c9,.85);
 r.chrome=chrome;r.wall=wall;
 block(p,tile,0,-6,0,3600,12,3400);
 block(p,wall,0,580,-440,3600,1200,12);
 block(p,tile,0,168,-424,3200,336,14);
 const back=new T.TextureLoader().load('shower.png');back.colorSpace=T.SRGBColorSpace;
 const reverse=mesh(p,new T.PlaneGeometry(2450,1375),new T.MeshBasicMaterial({map:back,side:T.DoubleSide,toneMapped:false}),-274,907,1700);
 reverse.receiveShadow=false;
  block(p,oak,-127,146,-322,770,278,182,5);
 for(let i=0;i<4;i++){const x=-411+i*190;block(p,oak,x,151,-225,186,256,15,4);block(p,oak,x,147,-214,153,218,10,4);oval(p,chrome,x+(i%2?-61:61),234,-196,9,9,10)}
 block(p,white,-127,286,-316,805,24,224,8);block(p,white,-127,317,-410,805,52,14,4);
 oval(p,white,-120,300,-299,149,20,81);oval(p,material(0xadaea7,.15),-120,316,-299,121,5,57);
 pipe(p,chrome,[[-117,297,-376],[-117,358,-376],[-117,373,-350],[-117,366,-312],[-117,347,-309]],7);
 for(let d of [-1,1]){cylinder(p,chrome,-117+55*d,315,-374,13,36);block(p,chrome,-117+68*d,334,-374,43,8,12,3)}
 block(p,chrome,-120,563,-426,860,427,11,4);
 const mirror=new Reflector(new T.PlaneGeometry(847,414),{textureWidth:512,textureHeight:384,multisample:0,color:0x737672,clipBias:.002});
 mirror.position.set(-120,563,-417);p.add(mirror);r.mirror=mirror;if(!r.gpu.extensions.has('EXT_color_buffer_float'))mirror.getRenderTarget().texture.type=T.UnsignedByteType;
 for(const x of [-597,358]){
  block(p,chrome,x,565,-423,42,246,20,6);
  block(p,material(0xffe3bc,.34,0,{emissive:0xffdead,emissiveIntensity:2.5}),x,565,-393,26,216,35,12);
  const l=new T.PointLight(0xffc58a,34000,440,1.65);l.position.set(x,564,-348);p.add(l);
 }
 for(let i=0;i<6;i++){let x=i<3?-461+i*42:20+i*39,h=44+rand()*46;
 const m=material([0x4e3020,0xbba994,0xd8dfde,0xbcb6a8,0x48453e,0x45585a][i],.28);
 cylinder(p,m,x,298+h/2,-333,17,h);cylinder(p,m,x,298+h,-333,17,12,9);cylinder(p,chrome,x,310+h,-333,9,16);
 cylinder(p,white,x,295+h/2,-333,17.1,21);
 }
 block(p,chrome,594,549,-377,302,8,9);
 const specks=texture(512,(c,n)=>{for(let i=0;i<1100;i++){let x=rand()*n,y=n*Math.sqrt(rand()),a=rand()*1.6;c.strokeStyle='#fefae237';c.lineWidth=.65;c.beginPath();c.arc(x,y,a,0,pi*2);c.stroke()}});
 mesh(p,new T.PlaneGeometry(847,414),new T.MeshBasicMaterial({map:specks,transparent:true,opacity:.75,depthWrite:false}),-120,563,-416);
 const towel=block(p,material(0x526978,.98),569,409,-363,200,295,23,9);
 towel.rotation.z=.014;
 const fabric=new T.PlaneGeometry(207,298,65,28),fv=fabric.attributes.position;
 for(let i=0;i<fv.count;i++){const x=fv.getX(i),y=fv.getY(i);fv.setZ(i,Math.sin(x*.126+y*.006)*9+3*Math.sin(x*.31)+Math.sin(x*.047)*7);fv.setY(i,y+Math.cos(x*.04)*4)}
 fabric.computeVertexNormals();mesh(p,fabric,material(0x495e72,.94,0,{bumpMap:tile.map,bumpScale:.7}),569,411,-331);
 for(let i=0;i<3;i++)block(p,material(0x7e8d98),569,283+i*6,-350,198,2,2);
 const sun=new T.DirectionalLight(0xfff4e5,2.1);sun.position.set(-625,930,430);sun.target.position.set(0,270,-90);
 p.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-940,right:940,bottom:-900,top:900,near:1,far:2600});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=1.6;
 p.add(new T.HemisphereLight(0xe4efff,0xb09a7f,1.03));
 const env=new T.TextureLoader().load('day.png');env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;p.environment=env;p.environmentIntensity=.54;
 r.target=new T.Group();p.add(r.target);porcelain(r.target,white,chrome);r.target.traverse(o=>{if(o.isMesh)o.castShadow=true});
 shadow(p,-130,-207,1130,280);r.floorShadow=shadow(p,0,0,500,265);
}
function specimen(r){
 r.body=new T.Group();r.scene.add(r.body);r.lobes=[];
 const grain=texture(256,(c,n)=>{for(let i=0;i<40000;i++){const q=Math.floor(rand()*255);c.fillStyle='rgb('+q+','+q+','+q+')';c.fillRect(rand()*n,rand()*n,1.2,1.2)}});
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(5,5);grain.colorSpace=T.NoColorSpace;
 for(const side of [-1,1]){
  const g=new T.SphereGeometry(1,72,52),v=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=-v.getY(i),z=v.getZ(i);
   const t=y*(.90+.10*y*y)+.13*y*y*(1-y*y);
   const lower=.5+.5*t,inner=Math.max(0,-side*x);
   const span=Math.sqrt(Math.max(.000001,1-y*y)),w=Math.pow(span,y<0?-.52:-.15);
   const wide=.738+.11*lower+.045*Math.cos(t*3);
   const u=side*(.60+.065*lower-.51*Math.pow(Math.max(0,-y),3))+x*w*wide;
   const h=t*(.975+.035*t)+.06*side*x-.035*inner;
   const depth=z*w*(.67+.23*lower)*(1-.23*inner)*(1-.09*Math.pow(Math.max(0,t),3));
   v.setXYZ(i,u,-h,depth);
   uv.setXY(i,u/3.3+.5,.5-h/2.3);
  }
  const paint=texture(512,()=>{});paint.anisotropy=4;
  const m=new T.MeshPhysicalMaterial({map:paint,bumpMap:grain,bumpScale:.19,roughness:.5,clearcoat:.14,clearcoatRoughness:.42,sheen:.22,sheenColor:0xffead7});
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 pad=(vMapUv-0.5)*vec2(3.3,2.3);
    float crease=exp(-7.5*abs(pad.x))*(.65+.35*smoothstep(-.75,.2,pad.y));
    float detail=texture2D(bumpMap,vBumpMapUv*.24).r;
    float satin=smoothstep(.32,.78,detail);
    float wet=1.-smoothstep(.025,.11,diffuseColor.g);
    diffuseColor.rgb*=.975+.045*satin;
    float under=1.0-smoothstep(-.98,-.56,pad.y);
    float scatter=pow(1.0-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),3.0);
    diffuseColor.rgb*=1.0-.52*crease-.14*under;
    diffuseColor.rgb+=vec3(.11,.032,.015)*scatter*(1.-wet);
    diffuseColor.rgb*=1.-.09*smoothstep(.65,1.,abs(pad.x))*under;

`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor+.09*(satin-.5),.24,wet);');
  };
  const o=mesh(r.body,g,m);o.castShadow=true;o.frustumCulled=false;
  r.lobes.push({o,side,rest:v.array.slice(),paint});
 }
 r.valve=new T.Group();r.body.add(r.valve);
 const lip=new T.TorusGeometry(.12,.045,16,72),pos=lip.attributes.position;
 for(let i=0;i<pos.count;i++){
  const f=1+.07*Math.cos(12*Math.atan2(pos.getY(i),pos.getX(i)));
  pos.setXYZ(i,pos.getX(i)*f,pos.getY(i)*f,pos.getZ(i));
 }
 lip.computeVertexNormals();
 mesh(r.valve,lip,material(0xa3483a,.52));
 mesh(r.valve,new T.CircleGeometry(.097,48),new T.MeshBasicMaterial({color:0x180c11}),0,0,.006);
 mesh(r.valve,new T.TorusGeometry(.079,.012,12,48),material(0x59262a,.68),0,0,.014);
 r.valve.scale.setScalar(.48);
 r.valve.children.forEach((child,i)=>{child.material.transparent=true;child.material.depthWrite=false;child.renderOrder=i+4;});
 r.wipe=block(r.body,material(0xf8f4e8,.98),0,0,1,.82,1.24,.07,.032);
 r.arrow=new T.Group();r.scene.add(r.arrow);
 const arrowMat=new T.MeshBasicMaterial({color:0xffefc7});
 for(const d of [-1,1]){let arm=block(r.arrow,arrowMat,d*6,0,0,4,18,4,1);arm.rotation.z=-d*.72}
}
function repaint(r,s){
 const key=[s.material,s.marks.length,s.marks.at(-1)?.seed,Math.ceil(s.soil),r.atlas.complete].join();
 if(r.key===key)return;r.key=key;
 for(const {side,paint} of r.lobes){
  const c=paint.image.getContext('2d');c.fillStyle=({stone:'#949592',balloon:'#c18e49',jelly:'#775381',rubber:'#ce795e'})[s.material]||'#bf6746';c.fillRect(0,0,512,512);
  c.save();c.translate(256,256);c.scale(512/3.3,512/2.3);
  c.fillStyle='#382418a8';c.font='bold .069px monospace';
  if(side>0){c.save();c.translate(.86,-.39);c.rotate(.16);c.scale(.004,.004);c.font='bold 18px monospace';c.fillText('SIL • 04',-48,0);for(let a=0;a<16;a++)c.fillRect(-48+a*6,7,a%3+1,13);c.restore()}
  if(s.soil){const rad=.19+.007*s.soil,g=c.createRadialGradient(0,.43,0,0,.43,rad);g.addColorStop(0,'#391906');g.addColorStop(.53,'#68381be6');g.addColorStop(1,'#78421e00');c.globalAlpha=Math.sqrt(s.soil*.01);c.fillStyle=g;c.fillRect(-1,-1,2,2.2);c.globalAlpha=1}
  for(const m of s.marks)if(m.side===side){
   c.save();c.translate(m.u,m.v);c.rotate(m.tilt);
   const z=m.radius;c.scale(z,z);c.strokeStyle='#48230fee';c.lineCap='round';c.lineWidth=.18;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.15,.8,-.3,1,.11,1.55);c.stroke();
   c.rotate(m.seed);if(r.atlas.naturalWidth)c.drawImage(r.atlas,419,843,410,410,-1.65,-1.65,3.3,3.3);
   c.restore();
  }
  c.restore();paint.needsUpdate=true;
 }
}
function animateBody(r,s){
 const b=s.body,a=(trueAim(s)-90)*pi/180,cs=Math.cos(a),sn=Math.sin(a),pulse=s.gas?.039*Math.sin(s.elapsed*39):s.clench?-.075:.008*Math.sin(s.elapsed*4);
 r.body.position.set(b.x-640,FLOOR-b.y,0);r.body.rotation.z=-a;
 const springs=s.springs.filter(n=>Math.abs(n.x)+Math.abs(n.y)>.05);
 let fit=1,portX=0,portY=.47*(1-pulse),pull=0;
 for(const n of springs){
  const strength=Math.hypot(n.x,n.y)/b.r;
  pull=Math.max(pull,strength);
  const spread=b.r*(.65+strength*1.15);
  const f=Math.exp(-((-sn*.47*b.r-n.px)**2+(cs*.47*b.r-n.py)**2)/(spread*spread))/b.r;
  const anchor=n.side?.22:1;
  portX+=(n.x*cs+n.y*sn)*f*anchor;portY+=(n.y*cs-n.x*sn)*f*anchor;
 }
 const reveal=s.settings.anatomy?s.opening:0;
  let face=.34;
 for(const {o,rest,side} of r.lobes){
  let lateral=0;
  for(const n of springs)if(n.side===side)lateral+=side*(n.x*cs+n.y*sn)/b.r;
  const separation=.19*Math.tanh(lateral*1.7);
  const v=o.geometry.attributes.position;
  for(let i=0;i<rest.length;i+=3){
   let x=rest[i]*(1+pulse),y=-rest[i+1]*(1-pulse),z=rest[i+2];
   const blend=Math.min(1,Math.abs(x)*1.65);
   const sideWeight=blend*blend*(3-2*blend);
   const dx=(x*cs-y*sn)*b.r,dy=(x*sn+y*cs)*b.r;
   for(const n of springs){
    const spread=b.r*.65+Math.hypot(n.x,n.y)*1.15;
    const attach=n.side?.22+sideWeight*(n.side===side?.78:-.22):1;
    const f=attach*Math.exp(-((dx-n.px)**2+(dy-n.py)**2)/(spread*spread))/b.r;
    x+=(n.x*cs+n.y*sn)*f;y+=(n.y*cs-n.x*sn)*f;z*=1-.12*Math.hypot(n.x,n.y)*f;
   }
   // Guide the inner edge outwards while keeping the upper join intact.
   const center=Math.exp(-7*rest[i]*rest[i]);
   const lowerEdge=clamp((.62-rest[i+1])/.95,0,1);
   const join=Math.exp(-8*Math.max(0,-rest[i+1]-.47,rest[i+1]-.08)**2);
   x+=side*center*lowerEdge*separation*(1-.84*join);
   const lock=join*center*clamp(lateral*2,0,1);
   x+=(portX+rest[i]-x)*lock;
   y+=(portY-rest[i+1]-.47-y)*lock;
   if(reveal>0&&z>0){
    const d=Math.hypot(x-portX,y-portY);
    if(d<.28)face=Math.max(face,z-.38*d);
   }
   v.setXYZ(i/3,x,-y,z);
   if(springs.length){
    const u=x*cs-y*sn,t=x*sn+y*cs;
    fit=Math.min(fit,(u<0?b.x-r.bounds.left:r.bounds.right-b.x)/Math.max(.01,Math.abs(u)*b.r),(t<0?b.y-r.bounds.top:FLOOR-b.y)/Math.max(.01,Math.abs(t)*b.r));
   }
  }
  v.needsUpdate=true;o.geometry.computeVertexNormals();
 }
 r.body.scale.setScalar(b.r*clamp(fit,.3,1));
 r.valve.position.set(portX,-portY,face+.054);
 for(const child of r.valve.children)child.material.opacity=reveal;
 // Compensate for camera depth and the whole-body fit at the screen edges.
 const apparent=.48*(1-r.valve.position.z*r.body.scale.x/r.camera.position.z)/clamp(fit,.3,1);
 r.valve.scale.setScalar(apparent);
 r.valve.visible=reveal>.015;
 r.wipe.visible=s.wiping>0;r.wipe.position.x=1.5-s.wiping*6;
 r.arrow.rotation.z=-a;r.arrow.position.set(b.x-640-sn*b.r*1.22,FLOOR-b.y-cs*b.r*1.22,30);r.arrow.scale.setScalar(b.r>60?1:.7);
 r.floorShadow.position.x=b.x-640;r.floorShadow.scale.setScalar(b.r/128);
 repaint(r,s);
}
function props(r){
 r.props=[];const steel=material(0x98979a,.29,.8),white=material(0xe9e7df,.3),glass=material(0x693815,.17,.22);
 for(const type of ['crate','vase','tank','bin','crate','fan','vase','tank']){
  let g=new T.Group();r.props.push(g);r.scene.add(g);
  if(type==='tank'){block(g,glass,0,0,0,59,75,42,7);block(g,steel,0,43,0,23,12,23,3);block(g,white,0,3,22,44,31,1)}
  if(type==='crate'){block(g,white,0,0,0,49,45,46,6);block(g,steel,0,22,0,50,7,47,3)}
  if(type==='vase'){oval(g,white,0,-5,0,17,21,17);cylinder(g,white,0,18,0,9,18);for(let i=0;i<6;i++)oval(g,material(0x526137),Math.sin(i)*8,32,i*3-8,4,15,3).rotation.z=-Math.sin(i)*.72}
  if(type==='bin'){cylinder(g,steel,0,0,0,21,50,24);cylinder(g,material(0x282623),0,25,0,21,1)}
  if(type==='fan'){block(g,steel,0,-21,0,47,8,34,3);cylinder(g,steel,0,-9,0,4,22);const disc=cylinder(g,steel,0,8,0,24,13);disc.rotation.x=pi/2;for(let i=0;i<8;i++)block(g,white,0,8,9,1,47,2).rotation.z=i*pi/8}
  if(type==='tank'||type==='crate'){
   const print=texture(128,c=>{c.fillStyle='#e6e4dd';c.fillRect(0,0,128,128);c.fillStyle='#39362d';c.font='bold 19px serif';c.fillText(type==='tank'?'BATH Nº 4':'COTTON',11,48);for(let i=0;i<5;i++)c.fillRect(14,68+6*i,95-i*5,2)});
   mesh(g,new T.PlaneGeometry(type==='tank'?44:34,30),material(0xffffff,.7,0,{map:print}),0,2,24);
  }
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});shadow(g,0,0,110,105).position.y=type==='tank'?-41:-23;
 }
}
function effects(r){
 const rock=new T.IcosahedronGeometry(1,2),v=rock.attributes.position;
 for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i),z=v.getZ(i),f=1+.09*Math.sin(8*x+2*y)*Math.cos(9*y+z)+.038*Math.cos(z*22+x*30);v.setXYZ(i,x*f+.13*y*y,y*f,z*f)}rock.computeVertexNormals();
 const splat=texture(256,()=>{}),map=texture(256,()=>{});
 r.atlas=new Image();r.atlas.onload=()=>{
  for(const [t,x,y,w,h] of [[splat,419,843,410,410],[map,183,952,62,180]]){
   t.image.getContext('2d').drawImage(r.atlas,x,y,w,h,0,0,256,256);t.needsUpdate=true;
  }
 };r.atlas.src='surfaces.png';
 const make=(g,m,count)=>{const o=new T.InstancedMesh(g,m,count);r.scene.add(o);o.frustumCulled=false;o.count=0;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o};
 r.solid=make(rock,material(0xffffff,.32,0,{map,bumpMap:map,bumpScale:1.7}),1000);r.solid.castShadow=true;
 r.drops=make(new T.SphereGeometry(1,9,7),material(0xffffff,.14),1300);
 r.spots=make(new T.PlaneGeometry(),material(0xffffff,.25,0,{map:splat,transparent:true,alphaTest:.08,depthWrite:false}),1300);
 const vapor=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 st;varying float life;
    void main(){st=uv;life=instanceColor.r;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;varying float life;uniform float clock;
    float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
    void main(){vec2 q=st-.5;
    float n=noise(q*5.+vec2(clock*.6,life*4.))*.7+noise(q*11.-clock*.42)*.3;
    float a=(1.-smoothstep(.035,.49,length(q)+.22*(n-.5)))*smoothstep(0.,.58,life);
    gl_FragColor=vec4(mix(vec3(.13,.46,.035),vec3(.58,.93,.13),n),a*(.16+.31*n));}`
 });
 r.fog=make(new T.PlaneGeometry(),vapor,280);r.fog.setColorAt(0,new T.Color());r.fog.renderOrder=3;
}
const temp=new T.Object3D(),col=new T.Color();
function instance(o,x,y,z,w,h,d,rot,color,flat=false){
 if(o.count>=o.instanceMatrix.count)return;
 temp.position.set(x,y,z);temp.rotation.set(flat?-pi/2:0,0,rot);temp.scale.set(w,h,d);temp.updateMatrix();
 o.setMatrixAt(o.count,temp.matrix);o.setColorAt(o.count++,col.set(color));
}
function scatter(r,s){
 const sets=[r.solid,r.drops,r.spots,r.fog];for(const o of sets)o.count=0;
 let prev=null;
 for(const p of s.particles){
  if(p.type==='snake'&&prev?.group===p.group){
   const dx=p.x-prev.x,dy=p.y-prev.y;
   instance(r.solid,(p.x+prev.x)/2-640,FLOOR-(p.y+prev.y)/2,10,10,Math.hypot(dx,dy)*.65+3,10,Math.atan2(dx,dy),0xffffff);
  }
  prev=p;
  const liquid=p.type==='diarrhea',z=p.r,round=p.type==='pellets'||p.type==='snake';
  instance(liquid?r.drops:r.solid,p.x-640,FLOOR-p.y,10+Math.sin(p.id)*13,z,z*(round?1:1.6),z,-p.rot,liquid?'#634124':p.type==='rainbow'||p.type==='bloody'?p.color:0xffffff);
 }
 for(const p of s.shards)instance(r.drops,p.x-640,FLOOR-p.y,50,p.r,p.r*1.5,p.r,p.age*4,p.color);
 for(const p of s.stains){const wall=p.type==='wall';instance(r.spots,p.x-640,wall?FLOOR-p.y:1.3,wall?-200:Math.sin(p.seed)*48,p.size*3,p.size*3,1,p.seed,0xffffff,!wall)}
 r.fog.material.uniforms.clock.value=s.elapsed;
 for(const p of s.clouds){
  const life=p.life/p.max,d=p.r*3.4;
  instance(r.fog,p.x-640,FLOOR-p.y,s.body.r*.96,d,d,1,life*4,0xffffff);
  r.fog.setColorAt(r.fog.count-1,col.setRGB(life,1,1));
 }
 for(const o of sets){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
}
export class Renderer{
 constructor(canvas,state){
  this.canvas=canvas;this.state=state;
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  if(!gl){document.body.classList.add('compat');return new Backup(canvas,state)}
  const gpu=this.gpu=new T.WebGLRenderer({canvas,context:gl,antialias:true,preserveDrawingBuffer:true});
  gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=1.03;
  this.scene=new T.Scene();this.scene.background=new T.Color(0xbfb9aa);
  this.camera=new T.PerspectiveCamera(43,1,5,4600);
  room(this);specimen(this);props(this);effects(this);
  this.size();new ResizeObserver(()=>this.size()).observe(canvas.parentElement);
 }
 size(){const r=this.canvas.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);this.gpu.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1500000/(this.w*this.h))));this.gpu.setSize(this.w,this.h,false)}
 snapshot(){const s=this.state;return {opening:s.opening,held:s.held,soil:s.soil,wiping:s.wiping,marks:s.marks.slice(),anchored:s.anchored,body:{...s.body},springs:s.springs.map(n=>({...n})),aim:s.aim,gas:s.gas,room:s.room,material:s.material,clench:s.clench,target:{...s.target},particles:s.particles.slice(-220).map(p=>({...p})),stains:s.stains.slice(-350).map(p=>({...p})),props:s.props.map(p=>({...p})),clouds:s.clouds.map(p=>({...p})),shards:s.shards.map(p=>({...p})),emission:!!s.emission,settings:s.settings,elapsed:s.elapsed,level:s.level,mode:s.mode,shake:0};}
 draw(override){
  const s=override||this.state,w=this.w,h=this.h,close=s.mode==='sandbox'&&s.anchored;
  const k=close?Math.min(w/660,h/795):Math.min(w/1380,h/830);
  const mid=close?345:378,x=w/2-640*k,y=h/2-mid*k;
  this.view={k,x,y};this.bounds={left:-x/k+12,right:(w-x)/k-12,top:-y/k+18};
  const cam=this.camera;cam.aspect=w/h;
  const dist=close?980:1550;
  cam.fov=360/pi*Math.atan(h/(2*k*dist));cam.position.set(0,FLOOR-mid,dist);cam.updateProjectionMatrix();
  this.wall.color.set(s.room==='space'?0x566673:s.room==='office'?0x927e65:0xddd8c9);
  this.target.position.set(s.target.x-640,FLOOR-s.target.y,0);
  for(let i=0;i<this.props.length;i++){const o=this.props[i],p=s.props[i];o.visible=!p.broken;o.position.set(p.x-640,FLOOR-p.y,18);o.rotation.z=-p.rot||0}
  animateBody(this,s);scatter(this,s);this.gpu.render(this.scene,cam);
 }
}
