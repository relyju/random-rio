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
const water=obj(box,0x329eae,0,-.29,-27,17,.58,116);
for(let side of [-1,1]){
obj(box,0x93b975,side*19,-.65,-28,24,2.5,121);
for(let i=0;i<60;i++){let z=14-i*1.5,x=side*(9+rand()*10),h=3+rand()*5;obj(cone,0x366956,x,h*.53,z,h*.29,h,h*.29);obj(cone,0x568869,x,h*.81,z,h*.21,h*.68,h*.21);obj(box,0x584f3a,x,.9,z,.3,1.5,.3)}
for(let i=0;i<34;i++)obj(rock,i%2?0x799780:0x8da38c,side*(7.4+rand()),.2,13-i*2.6,1.2+rand(),.9+rand(),1.7);
}
for(let i=-3;i<=3;i++){const h=18+rand()*17;obj(cone,0x66878b,i*12,h/2-2,-85-Math.abs(i)*4,17,h,16);obj(cone,0xebf0db,i*12,h*.87-2,-85-Math.abs(i)*4,4.45,h*.26,4.2)}
obj(rock,0x637e78,0,5,-68,14,13,7);obj(box,0x9ee1d9,0,7,-60.7,3.1,14,.55);
const foam=[];for(let i=0;i<74;i++){let m=obj(box, i%3?0x79d0ce:0xb2e0d9,(rand()-.5)*14,.023,10-rand()*76,.045+rand()*.13,.018,.23+rand()*.77);foam.push(m)}
const drops=[];for(let i=0;i<18;i++)drops.push(obj(box,0xd5f6ed,(rand()-.5)*2.8,rand()*14,-60.36,.075,.7+rand(),.12));
const pads=[];for(let i=0;i<17;i++){let z=-i*3.6,x=i===0||i===16?0:Math.sin(i*1.47)*2.1,r=i===16?2.4:1.48+rand()*.29;
let g=new T.CylinderGeometry(r*.88,r,1.18,9);mesh(g,i===16?0x9eb778:0x81928a,x,.02,z);mesh(new T.CylinderGeometry(r*.86,r*.88,.08,9),i===16?0xb9d589:0xa7b19b,x,.65,z);pads.push({x,z,r:r*.81})}
const frog=new T.Group();scene.add(frog);obj(sphere,0x8fc346,0,.49,0,.62,.46,.72,frog);obj(sphere,0xabda59,0,.73,-.39,.64,.40,.47,frog);
for(let sign of [-1,1]){obj(sphere,0x689d38,sign*.51,.24,.27,.32,.22,.45,frog);obj(sphere,0xbbdb62,sign*.50,.15,-.41,.21,.12,.31,frog);obj(sphere,0xe9f3bd,sign*.34,1.03,-.43,.23,.25,.21,frog);obj(sphere,0x182c27,sign*.34,1.06,-.59,.12,.15,.085,frog);obj(sphere,0xffffff,sign*.34-.035,1.12,-.65,.045,.05,.032,frog)}
const fish=new T.Group();scene.add(fish);obj(sphere,0xc36943,0,0,0,.32,.33,.88,fish);let tail=obj(cone,0xe1a15c,0,.03,.94,.42,.62,.2,fish);tail.rotation.x=-Math.PI/2;obj(cone,0xe7aa62,0,.31,.10,.16,.39,.37,fish);
let ring=new T.Mesh(new T.RingGeometry(.72,.78,36),new T.MeshBasicMaterial({color:0xbbead8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
let state='intro',x=0,z=0,y=.69,vy=0,jumping=false,life=100,cool=0,t=0,last=0,noticeTimer=0,fishX=3,fishZ=-7,deadTimer=0;
const keys=new Set();let jumpRequest=false;
function surface(){return pads.some(p=>(x-p.x)**2+(z-p.z)**2<p.r*p.r)}
function hud(){ $('life').textContent=life+' %';$('health').value=life;$('dist').textContent=Math.min(58,Math.round(Math.max(0,-z)))+' / 58 m'}
function say(s,time){$('notice').textContent=s;noticeTimer=time}
function reset(){x=z=0;y=.69;vy=0;jumping=false;life=100;cool=0;fishX=3;fishZ=-7;state='play';keys.clear();jumpRequest=false;frog.rotation.y=0;$('panel').hidden=true;say('',0);hud()}
function panel(h,msg,button){$('panel').hidden=false;$('title').textContent=h;$('info').textContent=msg;$('go').textContent=button}
function pause(){if(state==='play'){state='pause';keys.clear();jumpRequest=false;panel('En pausa','Tu ranita te espera en el río.','Continuar')}else if(state==='pause'){state='play';$('panel').hidden=true}}
$('go').onclick=()=>state==='pause'?pause():reset();
onkeydown=e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&state==='play')e.preventDefault();if(e.code==='KeyP'&&!e.repeat)pause();if(state==='play'){keys.add(e.code);if(e.code==='Space'&&!e.repeat)jumpRequest=true}};
onkeyup=e=>keys.delete(e.code);onblur=()=>{if(state==='play')pause()};
function tick(dt){
const onRock=surface(),swim=!jumping&&!onRock;
let dx=+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft')),dz=+(keys.has('KeyS')||keys.has('ArrowDown'))-+(keys.has('KeyW')||keys.has('ArrowUp'));let len=Math.hypot(dx,dz);
if(len){dx/=len;dz/=len;frog.rotation.y=Math.atan2(-dx,-dz)}
if(jumpRequest&&!jumping){vy=swim?6.1:7.2;jumping=true}jumpRequest=false;
const speed=jumping?5.9:swim?3.9:4.4;const prevX=x,prevZ=z;
x=Math.max(-6.7,Math.min(6.7,x+dx*speed*dt));z=Math.max(-59,Math.min(2.7,z+(dz*speed+(swim?.35:0))*dt));
if(!onRock&&surface()&&y<.55){x=prevX;z=prevZ}
const ground=surface()?.69:-.22;
if(jumping||y>ground+.04){jumping=true;vy-=14*dt;y+=vy*dt;if(y<=ground&&vy<0){y=ground;vy=0;jumping=false}}else y=ground;
const wet=!jumping&&!surface();let tx=wet?x:2.8*Math.sin(t*.8),tz=wet?z:z-5+Math.cos(t*.7)*1.7;
const fx=tx-fishX,fz=tz-fishZ,fl=Math.hypot(fx,fz)||1,k=Math.min(1,dt*(wet?3.7:2.7)/fl);fishX+=fx*k;fishZ+=fz*k;fish.rotation.y=Math.atan2(-fx,-fz);
cool=Math.max(0,cool-dt);if(wet&&fl<1.05&&cool===0){life=Math.max(0,life-30);cool=1.6;say('¡El pez! Busca una roca · −30 puntos',1.5);if(life===0){state='dead';deadTimer=1.4;say('Sin vida · Volviendo al inicio…',2)}}
if(surface()&&!jumping&&z<-56&&state==='play'){state='win';panel('¡Llegaste!','La ranita alcanzó la poza de la cascada con '+life+' % de vida.','Volver a jugar')}
hud()}
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.045,(now-last)/1000);last=now;if(state!=='pause')t+=dt;if(state==='play')tick(dt);if(state==='dead'&&(deadTimer-=dt)<=0)reset();
if(state!=='pause'&&noticeTimer>0&&(noticeTimer-=dt)<=0)$('notice').textContent='';
frog.position.set(x,y+(jumping?0:Math.sin(t*4)*.025),z);frog.visible=!(cool>0&&Math.sin(t*32)>.65);
fish.position.set(fishX,.02+Math.sin(t*4)*.08,fishZ);ring.position.set(x,.045,z);ring.visible=y<.18;
if(state!=='pause'){for(const m of foam){m.position.z+=dt*1.9;if(m.position.z>12)m.position.z-=76}for(const m of drops){m.position.y-=dt*7;if(m.position.y<0)m.position.y+=14}}
camera.position.set(x*.48,7.6,z+10.8);camera.lookAt(x*.46,1.2,z-5.4);renderer.render(scene,camera)}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();requestAnimationFrame(frame)}
try{game()}catch(e){document.getElementById('info').textContent='Para jugar, abre esta página en un navegador con WebGL y aceleración gráfica activada.';document.getElementById('go').hidden=true;console.error(e)}