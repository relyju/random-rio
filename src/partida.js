"use strict";

function game() {
  const graphics = createGraphics();
  const { camera, renderer, scene } = graphics;
  const stage=route, world=makeWorld(stage,graphics);
  let level=0;
  const { frog, ring } = createFrog(graphics);
  const fishModels=[createFish(graphics),createFish(graphics,true)];
  const player = { x: 0, z: 0, y: 0.69, vy: 0, jumping: false };
  const enemies=[
    {home:-7,minZ:stage.launchZ+4,maxZ:2.7},
    {home:stage.checkpointZ-4,minZ:stage.finishZ+2,maxZ:stage.checkpointZ-1.8}
  ];
  function resetFish(){
    for(const e of enemies)Object.assign(e,{fishX:channel(stage,e.home)+2,fishZ:e.home,cool:0});
  }
  resetFish();
  let cameraHeight=.69;
  let state = "intro",
    life = 100,
    t = 0,
    last = 0,
    noticeTimer = 0,
    deadTimer = 0;
  world.group.updateWorldMatrix(true, true);
  const view = createRiverCamera(renderer.domElement, camera, world.group,
    () => state === "play" || state === "dead", () => { if (state === "play") pause(); });
  const keys = new Set();
  let jumpRequest = false;
  function say(s, time) {
    $("notice").textContent = s;
    noticeTimer = time;
  }
  function reset() {
    const spawn=level===0?world.pads[0]:world.checkpoint;
    Object.assign(player,{x:spawn.x,z:spawn.z,y:spawn.top,vy:0,jumping:false});
    cameraHeight=spawn.top;
    view.center();
    player.airYaw = 0;
    resetFish();
    life = 100;
    state = "play";
    keys.clear();
    jumpRequest = false;
    frog.rotation.y = 0;
    $("panel").hidden = true;
    say("", 0);
    hud(life, player.z, level);
  }
  function pause() {
    if (state === "play") {
      state = "pause";
      view.release();
      keys.clear();
      jumpRequest = false;
      panel("En pausa", "Tu ranita te espera en el río.", "Continuar");
    } else if (state === "pause") {
      state = "play";
      view.capture();
      $("panel").hidden = true;
    }
  }
  $("info").textContent =
    "Remonta el río hasta su naciente. Tres piedras en zigzag te llevarán sobre la gran cascada.";
  hud(life, player.z, level);
  $("go").onclick = () => {
    if (state === "pause") return pause();
    level=0;
    reset();
    view.capture();
    say("Nivel " + (level + 1) + " · " + levels[level].name, 2.5);
  };
  onkeydown = (e) => {
    if (
      ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
        e.code,
      ) &&
      state === "play"
    )
      e.preventDefault();
    if (e.code === "KeyP" && !e.repeat) pause();
    if (e.code === "Escape" && state === "play") { pause(); return; }
    if (state === "play") {
      if (e.code === "KeyC") view.center();
      keys.add(e.code);
      if (e.code === "Space" && !e.repeat) jumpRequest = true;
    }
  };
  onkeyup = (e) => keys.delete(e.code);
  onblur = () => {
    if (state === "play") pause();
  };
  function tick(dt) {
    const pad = moveFrog(
        player,
        keys,
        jumpRequest,
        world.pads,
        stage,
        frog,
        dt,
        level===1,
        view.yaw,
      );
    jumpRequest = false;
    let damage=0;
    enemies.forEach((enemy,i)=>{
      damage+=moveFish(enemy,player,stage,!player.jumping&&!pad,t,dt,fishModels[i]);
    });
    if (damage) {
      life = Math.max(0, life - damage);
      say("¡El pez! Busca una roca · −" + damage + " puntos", 1.5);
      if (life === 0) {
        state = "dead";
        deadTimer = 1.4;
        say("Sin vida · Volviendo al inicio…", 2);
      }
    }
    if(!player.jumping && state==="play"){
      if(level===0 && pad?.role==="checkpoint"){
        level=1;
        say("Nivel 2 · La naciente · Punto de control",3.5);
      }else if(pad?.role==="spring"){
        state="win";
        view.release();
        panel("¡La naciente!","Llegaste al manantial de la montaña con "+life+" % de vida.","Volver a jugar");
      }
    }
    hud(life, player.z, level);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.045, (now - last) / 1000);
    last = now;
    if (state !== "pause") t += dt;
    if (state === "play") tick(dt);
    if (state === "dead" && (deadTimer -= dt) <= 0) reset();
    if (state !== "pause" && noticeTimer > 0 && (noticeTimer -= dt) <= 0)
      $("notice").textContent = "";
    const {x,y,z,jumping}=player;
    const cool=Math.max(...enemies.map(e=>e.cool));
    frog.position.set(x, y + (jumping ? 0 : Math.sin(t * 4) * 0.025), z);
    frog.visible = !(cool > 0 && Math.sin(t * 32) > 0.65);
    const height=waterY(stage,z);
    enemies.forEach(({fishX,fishZ},i)=>fishModels[i].position.set(fishX,waterY(stage,fishZ)+.02+Math.sin(t*4)*.08,fishZ));
    ring.position.set(x, height + 0.045, z);
    ring.visible = y < height + 0.18;
    if (state !== "pause") animateRiver(stage, world, t, dt);
    const approach=Math.max(0,1-Math.abs(z-stage.launchZ)/10);
    const targetHeight=Math.max(height,y-(jumping?1:0))+approach*.85;
    cameraHeight+=(targetHeight-cameraHeight)*(1-Math.exp(-5*dt));
    view.update(x, cameraHeight, z);
    renderer.render(scene, camera);
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
}
try {
  game();
} catch (e) {
  document.getElementById("info").textContent =
    "Para jugar, abre esta página en un navegador con WebGL y aceleración gráfica activada.";
  document.getElementById("go").hidden = true;
  console.error(e);
}
