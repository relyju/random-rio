"use strict";

let seed = 250;
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
function makeWorld(stage, { T, scene, obj, mesh, rock, cone, box }) {
  const group = new T.Group();
  scene.add(group);
  const pads = [],
    foam = [],
    drops = [];
  const place = (g, c, x, y, z, a, b, d) => obj(g, c, x, y, z, a, b, d, group);
  // Split at each lip so the upstream and downstream pools stay level.
  const limits = [17, ...stage.steps, -78];
  function ribbon(near, far, left, right, height, color) {
    const count = Math.ceil((near - far) / 1.2),
      vertices = [],
      indices = [];
    for (let i = 0; i <= count; i++) {
      const z = near + ((far - near) * i) / count,
        mid = channel(stage, z);
      vertices.push(mid + left, height, z, mid + right, height, z);
      if (i < count) {
        const n = 2 * i;
        indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    mesh(g, color, 0, 0, 0, group);
  }
  for (let j = 1; j < limits.length; j++) {
    const near = limits[j - 1],
      far = limits[j],
      h = waterY(stage, (near + far) / 2);
    ribbon(near, far, -8, 8, h, 0x338f9a);
    ribbon(near, far, -34, -7, h + 0.34, 0x90ac6d);
    ribbon(near, far, 7, 34, h + 0.34, 0x90ac6d);
  }
  for (const lip of stage.steps) {
    const mid = channel(stage, lip),
      low = waterY(stage, lip);
    place(
      box,
      0x94dcd1,
      mid,
      low + stepHeight / 2,
      lip,
      15.8,
      stepHeight,
      0.14,
    );
    for (let i = 0; i < 23; i++) {
      const off = (i - 11) * 0.63;
      const m = place(
        box,
        0xc8efe0,
        mid + off,
        low + 0.4,
        lip + 0.09,
        0.1,
        0.26,
        0.07,
      );
      drops.push({ m, base: low, span: stepHeight, phase: rand() });
      place(
        rock,
        0xb5e4d8,
        mid + off,
        low + 0.03,
        lip + 0.24 + rand() * 0.22,
        0.33,
        0.085,
        0.24,
      );
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 58; i++) {
      const z = 15 - i * 1.6,
        h = 3 + rand() * 5,
        x = channel(stage, z) + side * (9 + rand() * 10),
        base = waterY(stage, z);
      place(cone, 0x366956, x, base + h * 0.53, z, h * 0.29, h, h * 0.29);
      place(
        cone,
        0x568869,
        x,
        base + h * 0.81,
        z,
        h * 0.21,
        h * 0.68,
        h * 0.21,
      );
      place(box, 0x584f3a, x, base + 0.9, z, 0.3, 1.5, 0.3);
    }
    for (let i = 0; i < 39; i++) {
      const z = 15 - i * 2.4;
      place(
        rock,
        i % 2 ? 0x799780 : 0x8da38c,
        channel(stage, z) + side * (7.5 + rand()),
        waterY(stage, z) + 0.2,
        z,
        1.3 + rand(),
        0.8 + rand(),
        1.55,
      );
    }
  }
  for (let i = -3; i <= 3; i++) {
    const h = 18 + rand() * 17,
      z = -85 - Math.abs(i) * 4;
    place(cone, 0x66878b, i * 12, h / 2 - 2, z, 17, h, 16);
    place(cone, 0xebf0db, i * 12, h * 0.87 - 2, z, 4.45, h * 0.26, 4.2);
  }
  const summit = waterY(stage, -61),
    cx = channel(stage, -61);
  place(rock, 0x637e78, cx, 5 + summit, -68, 14, 13, 7);
  place(box, 0x9ee1d9, cx, 7 + summit, -60.7, 3.1, 14, 0.55);
  for (let i = 0; i < 18; i++) {
    const m = place(
      box,
      0xd5f6ed,
      cx + (rand() - 0.5) * 2.8,
      summit,
      -60.36,
      0.075,
      0.7 + rand(),
      0.12,
    );
    drops.push({ m, base: summit, span: 14, phase: rand() });
  }
  for (let i = 0; i < 84; i++) {
    const z = 12 - rand() * 76,
      off = (rand() - 0.5) * 13.5;
    const m = place(
      box,
      i % 3 ? 0x79d0ce : 0xb2e0d9,
      channel(stage, z) + off,
      waterY(stage, z) + 0.024,
      z,
      0.06 + rand() * 0.11,
      0.018,
      0.26 + rand() * 0.64,
    );
    foam.push({ m, off });
  }
  for (let i = 0; i < 17; i++) {
    const z = -i * 3.6,
      x =
        channel(stage, z) +
        (i === 0 || i === 16 ? 0 : Math.sin(i * 1.36) * 1.45);
    const r = i === 16 ? 2.45 : 1.55 + rand() * 0.25,
      base = waterY(stage, z);
    mesh(
      new T.CylinderGeometry(r * 0.88, r, 1.18, 9),
      0x81928a,
      x,
      base + 0.02,
      z,
      group,
    );
    mesh(
      new T.CylinderGeometry(r * 0.86, r * 0.88, 0.08, 9),
      i === 16 ? 0xbed889 : 0xa6b197,
      x,
      base + 0.65,
      z,
      group,
    );
    pads.push({ x, z, r: r * 0.81, top: base + 0.69 });
  }
  return { group, foam, drops, pads };
}
function animateRiver(stage, world, t, dt) {
  for (const { m, off } of world.foam) {
    let fz = m.position.z + dt * 1.9;
    if (fz > 12) fz -= 76;
    m.position.set(channel(stage, fz) + off, waterY(stage, fz) + 0.024, fz);
  }
  for (const { m, base, span, phase } of world.drops)
    m.position.y =
      base + span * (1 - ((phase + t * (span > 2 ? 0.54 : 1.6)) % 1));
}
