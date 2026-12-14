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
  const limits = [17, ...stage.steps, stage.finishZ-6];
  function ribbon(near, far, left, right, offset, color) {
    const count = Math.ceil((near - far) / 1.2),
      vertices = [],
      indices = [];
    for (let i = 0; i <= count; i++) {
      const z = near + ((far - near) * i) / count,
        mid = channel(stage, z);
      const height = offset + waterY(stage, Math.max(far + .0001, Math.min(near - .0001, z)));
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
      far = limits[j];
    ribbon(near, far, -8, 8, 0, 0x338f9a);
    ribbon(near, far, -34, -7, 0.34, 0x90ac6d);
    ribbon(near, far, 7, 34, 0.34, 0x90ac6d);
  }
  for (const lip of stage.steps) {
    const mid = channel(stage, lip),
      low = waterY(stage, lip), fallHeight = lip === stage.lipZ ? stage.rise : stepHeight;
    place(
      box,
      0x94dcd1,
      mid,
      low + fallHeight / 2,
      lip,
      15.8,
      fallHeight,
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
      drops.push({ m, base: low, span: fallHeight, phase: rand() });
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
  // Granite shoulders frame the central curtain and leave the jumping lane open.
  for (const sign of [-1,1]) {
    for (let j=0;j<5;j++) {
      const z=stage.lipZ-1+j*.24;
      place(rock,j%2?0x617a73:0x7a8b80,channel(stage,stage.lipZ)+sign*(6.3+j*.94),
        1.6+j*.53,z,1.45,2.1+j*.62,1.65);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 91; i++) {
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
    for (let i = 0; i < 62; i++) {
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
      z = stage.finishZ - 36 - Math.abs(i) * 4;
    place(cone, 0x66878b, i * 12, h / 2 - 2, z, 17, h, 16);
    place(cone, 0xebf0db, i * 12, h * 0.87 - 2, z, 4.45, h * 0.26, 4.2);
  }
  // Alpine spring emerging from the summit ridge, directly above the final pool.
  const sourceZ=stage.finishZ-3.5, sx=channel(stage,stage.finishZ), sy=waterY(stage,sourceZ);
  place(cone,0x627d79,sx,sy-12,sourceZ-2,24,30,17);
  place(rock,0x889b91,sx,sy+.8,sourceZ-1.8,3.6,2.5,1.7);
  place(rock,0xe0ead7,sx,sy+2.65,sourceZ-2,2.1,.9,1.2);
  place(box,0xace7dc,sx,sy+.72,sourceZ,1.45,1.5,.25);
  for (let i = 0; i < 145; i++) {
    const z = 12 - rand() * (16-stage.finishZ),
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
  function addStone(x,z,r,top,role="river"){
    const bottom=waterY(stage,z)-.58;
    mesh(new T.CylinderGeometry(r*.88,r,top-bottom-.08,9),0x81928a,x,(top+bottom-.08)/2,z,group);
    mesh(new T.CylinderGeometry(r*.86,r*.88,.08,9),role==="river"?0xa6b197:0xb8c785,x,top-.04,z,group);
    const pad={x,z,r:r*.81,top,role}; pads.push(pad);return pad;
  }
  for(let i=0;i<=16;i++){
    const z=-3.6*i,offset=i===0||i===16?0:Math.sin(i*1.36)*1.45;
    addStone(channel(stage,z)+offset,z,i===16?1.85:1.55+rand()*.25,.69,i===16?"launch":"river");
  }
  const mid=channel(stage,stage.launchZ);
  let checkpoint;
  for(let i=1;i<=3;i++){
    const z=stage.launchZ-2.4*i;
    checkpoint=addStone(mid+(i===2?1.35:-1.35),z,1.32,.69+stage.rise*i/3,i===3?"checkpoint":"ledge");
  }
  for(let i=1;i<=16;i++){
    const z=stage.checkpointZ-i*3.6,goal=i===16;
    addStone(channel(stage,z)+(goal?0:Math.sin(i*1.36)*1.45),z,goal?2.45:1.65,waterY(stage,z)+.69,goal?"spring":"river");
  }
  return {group,foam,drops,pads,checkpoint};
}
function animateRiver(stage, world, t, dt) {
  for (const { m, off } of world.foam) {
    let fz = m.position.z + dt * 1.9;
    if (fz > 12) fz -= 16-stage.finishZ;
    m.position.set(channel(stage, fz) + off, waterY(stage, fz) + 0.024, fz);
  }
  for (const { m, base, span, phase } of world.drops)
    m.position.y =
      base + span * (1 - ((phase + t * (span > 2 ? 0.54 : 1.6)) % 1));
}
