"use strict";

function createFish({ T, scene, obj, sphere, cone }, upper=false) {
  const fish = new T.Group();
  scene.add(fish);
  obj(sphere, upper?0x257eae:0xc36943, 0, 0, 0, 0.32, 0.33, 0.88, fish);
  let tail = obj(cone, upper?0x59bfc2:0xe1a15c, 0, 0.03, 0.94, 0.42, 0.62, 0.2, fish);
  tail.rotation.x = -Math.PI / 2;
  obj(cone, upper?0x95dae0:0xe7aa62, 0, 0.31, 0.1, 0.16, 0.39, 0.37, fish);
  return fish;
}
function moveFish(enemy, player, stage, wet, t, dt, fish) {
  const { x, z } = player;
  wet = wet && z >= enemy.minZ && z <= enemy.maxZ;
  let { fishX, fishZ, cool } = enemy;
  let tx = wet ? x : 2.8 * Math.sin(t * 0.8),
    tz = wet ? z : z - 5 + Math.cos(t * 0.7) * 1.7;
  tz = Math.max(enemy.minZ,Math.min(enemy.maxZ,tz));
  if (!wet) tx += channel(stage, tz);
  const fx = tx - fishX,
    fz = tz - fishZ,
    fl = Math.hypot(fx, fz) || 1,
    k = Math.min(1, (dt * (wet ? 3.7 : 2.7)) / fl);
  fishX += fx * k;
  fishZ += fz * k;
  fishX = Math.max(
    channel(stage, fishZ) - 6.6,
    Math.min(channel(stage, fishZ) + 6.6, fishX),
  );
  fish.rotation.y = Math.atan2(-fx, -fz);
  cool = Math.max(0, cool - dt);
  const hit = wet && fl < 1.05 && cool === 0;
  Object.assign(enemy, { fishX, fishZ, cool: hit ? 1.6 : cool });
  return hit ? 30 : 0;
}
