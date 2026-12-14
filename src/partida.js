"use strict";

function game() {
  const graphics = createGraphics();
  const { camera, renderer, scene } = graphics;
  const worlds = levels.map((stage) => makeWorld(stage, graphics));
  let level = 0;
  function selectLevel(index) {
    level = index;
    worlds.forEach((w, i) => (w.group.visible = i === level));
  }
  selectLevel(0);
  const { frog, ring } = createFrog(graphics);
  const fish = createFish(graphics);
  const player = { x: 0, z: 0, y: 0.69, vy: 0, jumping: false };
  const enemy = { fishX: 3, fishZ: -7, cool: 0 };
  let state = "intro",
    life = 100,
    t = 0,
    last = 0,
    noticeTimer = 0,
    deadTimer = 0;
  const keys = new Set();
  let jumpRequest = false;
  function say(s, time) {
    $("notice").textContent = s;
    noticeTimer = time;
  }
  function reset() {
    Object.assign(player, { x: 0, z: 0, y: 0.69, vy: 0, jumping: false });
    Object.assign(enemy, { fishX: 3, fishZ: -7, cool: 0 });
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
      keys.clear();
      jumpRequest = false;
      panel("En pausa", "Tu ranita te espera en el río.", "Continuar");
    } else if (state === "pause") {
      state = "play";
      $("panel").hidden = true;
    }
  }
  $("info").textContent =
    "Sigue las curvas del río hasta la poza verde. Después te esperan tres saltos de agua en Las cascadas.";
  hud(life, player.z, level);
  $("go").onclick = () => {
    if (state === "pause") return pause();
    selectLevel(state === "between" ? 1 : 0);
    reset();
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
    if (state === "play") {
      keys.add(e.code);
      if (e.code === "Space" && !e.repeat) jumpRequest = true;
    }
  };
  onkeyup = (e) => keys.delete(e.code);
  onblur = () => {
    if (state === "play") pause();
  };
  function tick(dt) {
    const stage = levels[level],
      pad = moveFrog(
        player,
        keys,
        jumpRequest,
        worlds[level].pads,
        stage,
        frog,
        dt,
      );
    jumpRequest = false;
    const damage = moveFish(
      enemy,
      player,
      stage,
      !player.jumping && !pad,
      t,
      dt,
      fish,
    );
    if (damage) {
      life = Math.max(0, life - damage);
      say("¡El pez! Busca una roca · −" + damage + " puntos", 1.5);
      if (life === 0) {
        state = "dead";
        deadTimer = 1.4;
        say("Sin vida · Volviendo al inicio…", 2);
      }
    }
    if (pad && !player.jumping && player.z < -56 && state === "play") {
      if (level === 0) {
        state = "between";
        panel(
          "¡Primer tramo completo!",
          "Más arriba, tres cascadas cortan el cauce. Salta desde las rocas cercanas a cada caída.",
          "Jugar nivel 2",
        );
      } else {
        state = "win";
        panel(
          "¡Llegaste!",
          "La ranita alcanzó la poza de la cascada con " + life + " % de vida.",
          "Volver a jugar",
        );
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
    const { x, y, z, jumping } = player,
      { fishX, fishZ, cool } = enemy;
    frog.position.set(x, y + (jumping ? 0 : Math.sin(t * 4) * 0.025), z);
    frog.visible = !(cool > 0 && Math.sin(t * 32) > 0.65);
    const stage = levels[level],
      world = worlds[level],
      height = waterY(stage, z);
    fish.position.set(
      fishX,
      waterY(stage, fishZ) + 0.02 + Math.sin(t * 4) * 0.08,
      fishZ,
    );
    ring.position.set(x, height + 0.045, z);
    ring.visible = y < height + 0.18;
    if (state !== "pause") animateRiver(stage, world, t, dt);
    const ahead = channel(stage, z - 5),
      behind = channel(stage, z + 6);
    camera.position.set(x * 0.72 + behind * 0.28, height + 7.6, z + 10.8);
    camera.lookAt(x * 0.5 + ahead * 0.5, height + 1.2, z - 5.4);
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
