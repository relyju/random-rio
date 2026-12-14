"use strict";

function createGraphics() {
  const T = THREE,
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(51, 1, 0.1, 200);
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  document.body.prepend(renderer.domElement);
  scene.background = new T.Color(0xbbe4df);
  scene.fog = new T.FogExp2(0xbbe4df, 0.011);
  scene.add(new T.HemisphereLight(0xfff5d7, 0x799697, 2.25));
  const sun = new T.DirectionalLight(0xffe1b4, 2.1);
  sun.position.set(-14, 24, 12);
  scene.add(sun);
  const mat = (color) =>
    new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.86 });
  function mesh(geo, color, x, y, z, parent = scene) {
    const m = new T.Mesh(geo, mat(color));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const sphere = new T.SphereGeometry(1, 14, 10),
    rock = new T.DodecahedronGeometry(1),
    cone = new T.ConeGeometry(1, 1, 8),
    box = new T.BoxGeometry(1, 1, 1);
  function obj(g, c, x, y, z, a, b, d, parent) {
    const m = mesh(g, c, x, y, z, parent);
    m.scale.set(a, b, d);
    return m;
  }
  return { T, scene, camera, renderer, obj, mesh, sphere, rock, cone, box };
}
