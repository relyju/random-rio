'use strict';
const $=id=>document.getElementById(id);
function game(){
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(51,1,.1,200);
const renderer=new T.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));document.body.prepend(renderer.domElement);
scene.background=new T.Color(0xbbe4df);scene.fog=new T.FogExp2(0xbbe4df,.011);
scene.add(new T.HemisphereLight(0xfff5d7,0x799697,2.25));const sun=new T.DirectionalLight(0xffe1b4,2.1);sun.position.set(-14,24,12);scene.add(sun);
const mat=(color)=>new T.MeshStandardMaterial({color,flatShading:true,roughness:.86});
function mesh(geo,color,x,y,z,parent=scene){const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);parent.add(m);return m}
const sphere=new T.SphereGeometry(1,14,10), rock=new T.DodecahedronGeometry(1), cone=new T.ConeGeometry(1,1,8), box=new T.BoxGeometry(1,1,1);
function obj(g,c,x,y,z,a,b,d,parent){const m=mesh(g,c,x,y,z,parent);m.scale.set(a,b,d);return m}
let seed=250;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const levels = [
  {name:'Los meandros', bend:5.4, frequency:.083, steps:[]},
  {name:'Las cascadas', bend:4.7, frequency:.105, steps:[-16.2,-30.6,-45]}
];
const stepHeight=.88;
function channel(stage,z){return stage.bend*Math.sin(z*stage.frequency)}
function waterY(stage,z){return stage.steps.filter(lip=>z<lip).length*stepHeight}
function makeWorld(stage){
  const group=new T.Group(); scene.add(group);
  const pads=[], foam=[], drops=[];
  const place=(g,c,x,y,z,a,b,d)=>obj(g,c,x,y,z,a,b,d,group);
  // Split at each lip so the upstream and downstream pools stay level.
  const limits=[17,...stage.steps,-78];
  function ribbon(near,far,left,right,height,color){
    const count=Math.ceil((near-far)/1.2), vertices=[],indices=[];
    for(let i=0;i<=count;i++){
      const z=near+(far-near)*i/count,mid=channel(stage,z);
      vertices.push(mid+left,height,z,mid+right,height,z);
      if(i<count){const n=2*i;indices.push(n,n+1,n+2,n+1,n+3,n+2)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices);g.computeVertexNormals();mesh(g,color,0,0,0,group);
  }
  for(let j=1;j<limits.length;j++){
    const near=limits[j-1],far=limits[j],h=waterY(stage,(near+far)/2);
    ribbon(near,far,-8,8,h,0x338f9a);
    ribbon(near,far,-34,-7,h+.34,0x90ac6d);
    ribbon(near,far,7,34,h+.34,0x90ac6d);
  }
  for(const lip of stage.steps){
    const mid=channel(stage,lip),low=waterY(stage,lip);
    place(box,0x94dcd1,mid,low+stepHeight/2,lip,15.8,stepHeight,.14);
    for(let i=0;i<23;i++){
      const off=(i-11)*.63;
      const m=place(box,0xc8efe0,mid+off,low+.4,lip+.09,.10,.26,.07);
      drops.push({m,base:low,span:stepHeight,phase:rand()});
      place(rock,0xb5e4d8,mid+off,low+.03,lip+.24+rand()*.22,.33,.085,.24);
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<58;i++){
      const z=15-i*1.6,h=3+rand()*5,x=channel(stage,z)+side*(9+rand()*10),base=waterY(stage,z);
      place(cone,0x366956,x,base+h*.53,z,h*.29,h,h*.29);
      place(cone,0x568869,x,base+h*.81,z,h*.21,h*.68,h*.21);
      place(box,0x584f3a,x,base+.9,z,.3,1.5,.3);
    }
    for(let i=0;i<39;i++){
      const z=15-i*2.4;
      place(rock,i%2?0x799780:0x8da38c,channel(stage,z)+side*(7.5+rand()),waterY(stage,z)+.2,z,1.3+rand(),.8+rand(),1.55);
    }
  }
  for(let i=-3;i<=3;i++){
    const h=18+rand()*17,z=-85-Math.abs(i)*4;
    place(cone,0x66878b,i*12,h/2-2,z,17,h,16);
    place(cone,0xebf0db,i*12,h*.87-2,z,4.45,h*.26,4.2);
  }
  const summit=waterY(stage,-61),cx=channel(stage,-61);
  place(rock,0x637e78,cx,5+summit,-68,14,13,7);
  place(box,0x9ee1d9,cx,7+summit,-60.7,3.1,14,.55);
  for(let i=0;i<18;i++){
    const m=place(box,0xd5f6ed,cx+(rand()-.5)*2.8,summit,-60.36,.075,.7+rand(),.12);
    drops.push({m,base:summit,span:14,phase:rand()});
  }
  for(let i=0;i<84;i++){
    const z=12-rand()*76,off=(rand()-.5)*13.5;
    const m=place(box,i%3?0x79d0ce:0xb2e0d9,channel(stage,z)+off,waterY(stage,z)+.024,z,.06+rand()*.11,.018,.26+rand()*.64);
    foam.push({m,off});
  }
  for(let i=0;i<17;i++){
    const z=-i*3.6,x=channel(stage,z)+(i===0||i===16?0:Math.sin(i*1.36)*1.45);
    const r=i===16?2.45:1.55+rand()*.25,base=waterY(stage,z);
    mesh(new T.CylinderGeometry(r*.88,r,1.18,9),0x81928a,x,base+.02,z,group);
    mesh(new T.CylinderGeometry(r*.86,r*.88,.08,9),i===16?0xbed889:0xa6b197,x,base+.65,z,group);
    pads.push({x,z,r:r*.81,top:base+.69});
  }
  return {group,foam,drops,pads};
}
const worlds=levels.map(makeWorld);
let level=0;
function selectLevel(index){level=index;worlds.forEach((w,i)=>w.group.visible=i===level)}
selectLevel(0);
const frog=new T.Group();scene.add(frog);obj(sphere,0x8fc346,0,.49,0,.62,.46,.72,frog);obj(sphere,0xabda59,0,.73,-.39,.64,.40,.47,frog);
for(let sign of [-1,1]){obj(sphere,0x689d38,sign*.51,.24,.27,.32,.22,.45,frog);obj(sphere,0xbbdb62,sign*.50,.15,-.41,.21,.12,.31,frog);obj(sphere,0xe9f3bd,sign*.34,1.03,-.43,.23,.25,.21,frog);obj(sphere,0x182c27,sign*.34,1.06,-.59,.12,.15,.085,frog);obj(sphere,0xffffff,sign*.34-.035,1.12,-.65,.045,.05,.032,frog)}
const fish=new T.Group();scene.add(fish);obj(sphere,0xc36943,0,0,0,.32,.33,.88,fish);let tail=obj(cone,0xe1a15c,0,.03,.94,.42,.62,.2,fish);tail.rotation.x=-Math.PI/2;obj(cone,0xe7aa62,0,.31,.10,.16,.39,.37,fish);
let ring=new T.Mesh(new T.RingGeometry(.72,.78,36),new T.MeshBasicMaterial({color:0xbbead8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
let state='intro',x=0,z=0,y=.69,vy=0,jumping=false,life=100,cool=0,t=0,last=0,noticeTimer=0,fishX=3,fishZ=-7,deadTimer=0;
const keys=new Set();let jumpRequest=false;
function surface(){return worlds[level].pads.find(p=>(x-p.x)**2+(z-p.z)**2<p.r*p.r)}
function hud(){ $('life').textContent=life+' %';$('health').value=life;$('dist').textContent='Nivel '+(level+1)+'/2 · '+Math.min(58,Math.round(Math.max(0,-z)))+' / 58 m · '+levels[level].name}
function say(s,time){$('notice').textContent=s;noticeTimer=time}
function reset(){x=z=0;y=.69;vy=0;jumping=false;life=100;cool=0;fishX=3;fishZ=-7;state='play';keys.clear();jumpRequest=false;frog.rotation.y=0;$('panel').hidden=true;say('',0);hud()}
function panel(h,msg,button){$('panel').hidden=false;$('title').textContent=h;$('info').textContent=msg;$('go').textContent=button}
function pause(){if(state==='play'){state='pause';keys.clear();jumpRequest=false;panel('En pausa','Tu ranita te espera en el río.','Continuar')}else if(state==='pause'){state='play';$('panel').hidden=true}}
$('info').textContent='Sigue las curvas del río hasta la poza verde. Después te esperan tres saltos de agua en Las cascadas.';
hud();
$('go').onclick=()=>{
  if(state==='pause')return pause();
  selectLevel(state==='between'?1:0); reset();
  say('Nivel '+(level+1)+' · '+levels[level].name,2.5);
};
onkeydown=e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&state==='play')e.preventDefault();if(e.code==='KeyP'&&!e.repeat)pause();if(state==='play'){keys.add(e.code);if(e.code==='Space'&&!e.repeat)jumpRequest=true}};
onkeyup=e=>keys.delete(e.code);onblur=()=>{if(state==='play')pause()};
function tick(dt){
const onRock=surface(),swim=!jumping&&!onRock;
let dx=+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft')),dz=+(keys.has('KeyS')||keys.has('ArrowDown'))-+(keys.has('KeyW')||keys.has('ArrowUp'));let len=Math.hypot(dx,dz);
if(len){dx/=len;dz/=len;frog.rotation.y=Math.atan2(-dx,-dz)}
if(jumpRequest&&!jumping){vy=swim?6.1:7.2;jumping=true}jumpRequest=false;
const speed=jumping?5.9:swim?3.9:4.4;const prevX=x,prevZ=z;
z=Math.max(-59,Math.min(2.7,z+(dz*speed+(swim?.35:0))*dt));
const stage=levels[level],mid=channel(stage,z);
x=Math.max(mid-6.7,Math.min(mid+6.7,x+dx*speed*dt));
const landing=surface(),pool=waterY(stage,z);
if((landing&&landing!==onRock&&y<landing.top-.13)||(pool>waterY(stage,prevZ)&&y<pool-.18)){x=prevX;z=prevZ}
const ground=surface()?.top??(waterY(stage,z)-.22);
if(jumping||y>ground+.04){jumping=true;vy-=14*dt;y+=vy*dt;if(y<=ground&&vy<0){y=ground;vy=0;jumping=false}}else y=ground;
const wet=!jumping&&!surface();let tx=wet?x:2.8*Math.sin(t*.8),tz=wet?z:z-5+Math.cos(t*.7)*1.7;
if(!wet)tx+=channel(stage,tz);
const fx=tx-fishX,fz=tz-fishZ,fl=Math.hypot(fx,fz)||1,k=Math.min(1,dt*(wet?3.7:2.7)/fl);fishX+=fx*k;fishZ+=fz*k;fishX=Math.max(channel(stage,fishZ)-6.6,Math.min(channel(stage,fishZ)+6.6,fishX));fish.rotation.y=Math.atan2(-fx,-fz);
cool=Math.max(0,cool-dt);if(wet&&fl<1.05&&cool===0){life=Math.max(0,life-30);cool=1.6;say('¡El pez! Busca una roca · −30 puntos',1.5);if(life===0){state='dead';deadTimer=1.4;say('Sin vida · Volviendo al inicio…',2)}}
if(surface()&&!jumping&&z<-56&&state==='play'){if(level===0){state='between';panel('¡Primer tramo completo!','Más arriba, tres cascadas cortan el cauce. Salta desde las rocas cercanas a cada caída.','Jugar nivel 2')}else{state='win';panel('¡Llegaste!','La ranita alcanzó la poza de la cascada con '+life+' % de vida.','Volver a jugar')}}
hud()}
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.045,(now-last)/1000);last=now;if(state!=='pause')t+=dt;if(state==='play')tick(dt);if(state==='dead'&&(deadTimer-=dt)<=0)reset();
if(state!=='pause'&&noticeTimer>0&&(noticeTimer-=dt)<=0)$('notice').textContent='';
frog.position.set(x,y+(jumping?0:Math.sin(t*4)*.025),z);frog.visible=!(cool>0&&Math.sin(t*32)>.65);
const stage=levels[level],world=worlds[level],height=waterY(stage,z);
fish.position.set(fishX,waterY(stage,fishZ)+.02+Math.sin(t*4)*.08,fishZ);
ring.position.set(x,height+.045,z);ring.visible=y<height+.18;
if(state!=='pause'){
  for(const {m,off} of world.foam){
    let fz=m.position.z+dt*1.9;if(fz>12)fz-=76;
    m.position.set(channel(stage,fz)+off,waterY(stage,fz)+.024,fz);
  }
  for(const {m,base,span,phase} of world.drops)m.position.y=base+span*(1-(phase+t*(span>2?.54:1.6))%1);
}
const ahead=channel(stage,z-5),behind=channel(stage,z+6);
camera.position.set(x*.72+behind*.28,height+7.6,z+10.8);
camera.lookAt(x*.50+ahead*.50,height+1.2,z-5.4);renderer.render(scene,camera)}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();requestAnimationFrame(frame)}
try{game()}catch(e){document.getElementById('info').textContent='Para jugar, abre esta página en un navegador con WebGL y aceleración gráfica activada.';document.getElementById('go').hidden=true;console.error(e)}