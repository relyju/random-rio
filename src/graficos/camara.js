"use strict";

// Mouse look is active during play. If the browser denies pointer lock (for
// example, inside an embedded preview), ordinary movement over the canvas works.
function createRiverCamera(canvas, camera, terrain, playing, onUnlock) {
  const homePitch = 0.53;
  const focus = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const sight = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const hits = [];
  let yaw = 0;
  let pitch = homePitch;
  let locked = false;

  function center() {
    yaw = 0;
    pitch = homePitch;
  }

  function capture() {
    if (document.pointerLockElement === canvas) return;
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {
      // The canvas mousemove handler also works without a lock.
    }
  }

  function release() {
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  }

  document.addEventListener("pointerlockchange", () => {
    const previous = locked;
    locked = document.pointerLockElement === canvas;
    if (locked && !playing()) release();
    if (previous && !locked && playing()) onUnlock();
  });

  document.addEventListener("mousemove", (event) => {
    if (!playing() || (!locked && event.target !== canvas)) return;
    yaw = (yaw - event.movementX * 0.0026) % (2 * Math.PI);
    pitch = Math.max(0.04, Math.min(1.0, pitch + event.movementY * 0.002));
  });

  function update(x, height, z) {
    const horizontal = 12.5 * Math.cos(pitch);
    focus.set(x, height + 1.15, z);
    eye.set(
      x + horizontal * Math.sin(yaw),
      height + 1.15 + 12.5 * Math.sin(pitch),
      z + horizontal * Math.cos(yaw),
    );

    // Bring the camera in when a pine or cliff blocks the view of the frog.
    sight.subVectors(eye, focus);
    const distance = sight.length();
    ray.set(focus, sight.normalize());
    ray.far = distance;
    hits.length = 0;
    ray.intersectObjects(terrain.children, false, hits);
    if (hits.length) {
      eye.copy(focus).addScaledVector(sight, Math.max(0.7, hits[0].distance - 0.25));
    }
    camera.position.copy(eye);
    camera.lookAt(
      x - 4.5 * Math.sin(yaw),
      height + 1.2 + (homePitch - pitch) * 4,
      z - 4.5 * Math.cos(yaw),
    );
  }

  return { capture, release, center, update, get yaw() { return yaw; } };
}
