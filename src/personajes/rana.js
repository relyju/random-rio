"use strict";

function createFrog({ T, scene, obj, sphere }) {
  const frog = new T.Group();
  scene.add(frog);
  obj(sphere, 0x8fc346, 0, 0.49, 0, 0.62, 0.46, 0.72, frog);
  obj(sphere, 0xabda59, 0, 0.73, -0.39, 0.64, 0.4, 0.47, frog);
  for (let sign of [-1, 1]) {
    obj(sphere, 0x689d38, sign * 0.51, 0.24, 0.27, 0.32, 0.22, 0.45, frog);
    obj(sphere, 0xbbdb62, sign * 0.5, 0.15, -0.41, 0.21, 0.12, 0.31, frog);
    obj(sphere, 0xe9f3bd, sign * 0.34, 1.03, -0.43, 0.23, 0.25, 0.21, frog);
    obj(sphere, 0x182c27, sign * 0.34, 1.06, -0.59, 0.12, 0.15, 0.085, frog);
    obj(
      sphere,
      0xffffff,
      sign * 0.34 - 0.035,
      1.12,
      -0.65,
      0.045,
      0.05,
      0.032,
      frog,
    );
  }
  let ring = new T.Mesh(
    new T.RingGeometry(0.72, 0.78, 36),
    new T.MeshBasicMaterial({ color: 0xbbead8, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  return { frog, ring };
}
function moveFrog(player, keys, jumpRequest, pads, stage, frog, dt, reachedUpper, viewYaw = 0) {
  let { x, y, z, vy, jumping } = player;
  const surface = () =>
    pads.find((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r);
  const onRock = surface(),
    swim = !jumping && !onRock;
  let dx =
      +(keys.has("KeyD") || keys.has("ArrowRight")) -
      +(keys.has("KeyA") || keys.has("ArrowLeft")),
    dz =
      +(keys.has("KeyS") || keys.has("ArrowDown")) -
      +(keys.has("KeyW") || keys.has("ArrowUp"));
  // Turning the camera in midair must not rotate a jump already underway.
  if (!jumping) player.airYaw = viewYaw;
  const heading = player.airYaw ?? viewYaw;
  const cos = Math.cos(heading), sin = Math.sin(heading);
  const localX = dx;
  dx = localX * cos + dz * sin;
  dz = dz * cos - localX * sin;
  const len = Math.hypot(dx, dz);
  if (len) {
    dx /= len;
    dz /= len;
    frog.rotation.y = Math.atan2(-dx, -dz);
  }
  if (jumpRequest && !jumping) {
    vy = swim ? 6.1 : 7.2;
    jumping = true;
  }
  const speed = jumping ? 5.9 : swim ? 3.9 : 4.4;
  const prevX = x,
    prevZ = z;
  z = Math.max(stage.finishZ-1.4, Math.min(2.7, z + (dz * speed + (swim ? (z < stage.launchZ && z >= stage.lipZ ? 2.0 : 0.35) : 0)) * dt));
  const mid = channel(stage, z);
  x = Math.max(mid - 6.7, Math.min(mid + 6.7, x + dx * speed * dt));
  const landing = surface(),
    pool = waterY(stage, z);
  if (
    (!reachedUpper && prevZ >= stage.lipZ && z < stage.lipZ && landing?.role !== "checkpoint") ||
    (landing && landing !== onRock && y < landing.top - 0.13) ||
    (pool > waterY(stage, prevZ) && y < pool - 0.18)
  ) {
    x = prevX;
    z = prevZ;
  }
  const ground = surface()?.top ?? waterY(stage, z) - 0.22;
  if (jumping || y > ground + 0.04) {
    jumping = true;
    vy -= 14 * dt;
    y += vy * dt;
    if (y <= ground && vy < 0) {
      y = ground;
      vy = 0;
      jumping = false;
    }
  } else y = ground;
  Object.assign(player, { x, y, z, vy, jumping });
  return surface();
}
