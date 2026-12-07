// Sate Senja 3D — the festival square in low-poly 3D: sky, ground, the satay
// cart, props, lights and petals. All geometry is built from boxes, spheres
// and cylinders in code; no images, no network.

import { PALETTE as P } from './config.js';

function lam(color, emissive = 0x000000, emissiveIntensity = 1) {
  return new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity });
}

function box(w, h, d, color, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(color));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function cyl(rt, rb, h, color, x, y, z, parent, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), lam(color));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function sph(r, color, x, y, z, parent, emissive = 0x000000, ei = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), lam(color, emissive, ei));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// Deterministic pseudo-random: same square every run, every screenshot.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function skyDome(scene) {
  const cv = document.createElement('canvas');
  cv.width = 4;
  cv.height = 256;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1a0e33');
  grad.addColorStop(0.42, '#3a1c55');
  grad.addColorStop(0.72, '#8a3a55');
  grad.addColorStop(1, '#e07a35');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(42, 20, 14),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }),
  );
  scene.add(dome);
}

function ground(scene) {
  const rnd = seeded(7);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(34, 28),
    lam(P.ground),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -3);
  scene.add(floor);
  // A lighter warm plaza under the action, so the walk lane is never murky.
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(9.5, 28),
    lam(0x7a5a48),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.015, -1);
  scene.add(plaza);
  // Warm stone tiles scattered across the square, close to the ground tone.
  for (let i = 0; i < 42; i++) {
    const x = -13 + rnd() * 26;
    const z = -7.5 + rnd() * 9.5;
    const s = 0.5 + rnd() * 0.6;
    const tile = box(s, 0.05, s * 0.8, rnd() > 0.5 ? 0x6b4e42 : 0x52403a, x, 0.03, z, scene);
    tile.rotation.y = rnd() * Math.PI;
  }
  // Distant rooftops on the horizon, left and right, for depth.
  for (const [x, w, h] of [[-12.5, 4, 2.2], [-9, 3, 1.6], [12.8, 4.5, 2.4], [9.8, 3, 1.5]]) {
    box(w, h, 1.2, 0x2a1a38, x, h / 2, -8.5, scene);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.72, 1.1, 4),
      lam(0x3a2440),
    );
    roof.position.set(x, h + 0.55, -8.5);
    roof.rotation.y = Math.PI / 4;
    scene.add(roof);
  }
}

function lights(scene) {
  scene.add(new THREE.AmbientLight(0x9a86b8, 1.5));
  const sun = new THREE.DirectionalLight(0xffd9a0, 1.7);
  sun.position.set(6, 10, 7);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x7a6ab0, 0.6);
  fill.position.set(-7, 6, 4);
  scene.add(fill);
}

function buildCart(scene, refs) {
  const cart = new THREE.Group();
  cart.position.set(-4.4, 0, -2.4);
  scene.add(cart);
  // Counter and top slab.
  box(3.6, 1.0, 1.5, P.cartWood, 0, 0.5, 0, cart);
  box(3.8, 0.1, 1.65, P.cartWoodDark, 0, 1.05, 0, cart);
  box(3.6, 0.22, 0.06, P.awningCream, 0, 0.82, 0.78, cart);
  // Roof posts and striped awning.
  for (const [px, pz] of [[-1.7, -0.65], [1.7, -0.65], [-1.7, 0.65], [1.7, 0.65]]) {
    box(0.09, 1.6, 0.09, P.cartWoodDark, px, 1.85, pz, cart);
  }
  box(4.1, 0.12, 2.0, P.awningRed, 0, 2.68, 0, cart);
  for (let i = 0; i < 7; i++) {
    box(0.56, 0.42, 0.05, i % 2 ? P.awningCream : P.awningRed, -1.8 + i * 0.6, 2.42, 1.0, cart);
  }
  // Wheels with hubs.
  for (const wx of [-1.55, 1.55]) {
    const wheel = cyl(0.48, 0.48, 0.14, 0x2c2018, wx, 0.48, -0.82, cart, 14);
    wheel.rotation.x = Math.PI / 2;
    const hub = cyl(0.16, 0.16, 0.18, P.awningCream, wx, 0.48, -0.82, cart, 10);
    hub.rotation.x = Math.PI / 2;
  }
  // Two hanging lamps under the roof, warm and lit.
  for (const lx of [-1.2, 1.2]) {
    cyl(0.02, 0.02, 0.3, 0x1d1226, lx, 2.5, 0.8, cart, 6);
    sph(0.14, P.lanternCore, lx, 2.32, 0.8, cart, P.lanternGlow, 1.6);
  }
  // The grill on the counter's front-left, with coals, flames and smoke.
  const grill = new THREE.Group();
  grill.position.set(-1.3, 1.1, 0.55);
  cart.add(grill);
  box(1.15, 0.22, 0.75, 0x2c2c34, 0, 0.11, 0, grill);
  box(1.0, 0.1, 0.6, 0x4a4a56, 0, 0.24, 0, grill);
  refs.coals = [];
  for (let i = 0; i < 5; i++) {
    const coal = sph(0.09, 0x1d1d24, -0.36 + (i % 3) * 0.34, 0.3, (i < 3 ? -0.16 : 0.16), grill);
    coal.material = lam(0x1d1d24, P.flame, 0);
    refs.coals.push(coal);
  }
  refs.flames = [];
  for (let i = 0; i < 3; i++) {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.42, 8),
      lam(P.flame, P.flameCore, 1.4),
    );
    flame.position.set(-0.32 + i * 0.32, 0.5, 0);
    flame.visible = false;
    grill.add(flame);
    refs.flames.push(flame);
  }
  refs.smoke = [];
  for (let i = 0; i < 5; i++) {
    const puff = sph(0.14, 0xe8e8f2, -0.3 + i * 0.15, 0.7 + i * 0.22, 0, grill);
    puff.material.transparent = true;
    puff.material.opacity = 0.4;
    puff.visible = false;
    refs.smoke.push(puff);
  }
  // Sauce jar on the counter's right, cream jar with a red lid.
  const jar = new THREE.Group();
  jar.position.set(1.4, 1.1, 0.3);
  cart.add(jar);
  cyl(0.22, 0.24, 0.5, 0xf2e3c6, 0, 0.25, 0, jar, 12);
  cyl(0.23, 0.23, 0.08, P.awningRed, 0, 0.52, 0, jar, 12);
  cyl(0.2, 0.2, 0.06, 0x8a5a34, 0, 0.47, 0, jar, 12);
  // Skewer sticks leaning on the counter, a hint of what is being made.
  for (let i = 0; i < 3; i++) {
    const stick = cyl(0.02, 0.02, 0.7, 0xc98a4a, 0.7 + i * 0.12, 1.4, 0.45, cart, 5);
    stick.rotation.z = 0.35;
  }
}

function buildProps(scene, refs) {
  // Mortar table with the stone mortar and pestle.
  const table = new THREE.Group();
  table.position.set(-1.3, 0, -1.5);
  scene.add(table);
  box(0.95, 0.08, 0.75, P.cartWood, 0, 0.72, 0, table);
  for (const [lx, lz] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) {
    box(0.08, 0.72, 0.08, P.cartWoodDark, lx, 0.36, lz, table);
  }
  cyl(0.26, 0.2, 0.28, 0x6b5a52, 0, 0.9, 0, table, 12);
  cyl(0.22, 0.22, 0.05, 0x8a5a34, 0, 1.02, 0, table, 12);
  const pestle = cyl(0.05, 0.07, 0.4, 0x8a8a96, 0.18, 1.05, 0.05, table, 8);
  pestle.rotation.z = 0.5;

  // Toolbox on a low crate, lid hinged at the back.
  const crate = box(0.95, 0.5, 0.75, P.cartWood, 0.7, 0.25, -1.3, scene);
  const tool = new THREE.Group();
  tool.position.set(0.7, 0.5, -1.3);
  scene.add(tool);
  box(0.75, 0.3, 0.45, 0xb83a2e, 0, 0.15, 0, tool);
  const lid = new THREE.Group();
  lid.position.set(0, 0.3, -0.225);
  tool.add(lid);
  box(0.75, 0.09, 0.45, 0x8a2a20, 0, 0.045, 0.225, lid);
  box(0.2, 0.05, 0.05, 0x2c2c34, 0, 0.15, 0.24, tool);
  refs.toolboxLid = lid;

  // Monkey's crate, with a banana bunch waiting on top.
  const mcrate = new THREE.Group();
  mcrate.position.set(2.7, 0, -1.3);
  scene.add(mcrate);
  box(0.95, 0.9, 0.95, P.cartWood, 0, 0.45, 0, mcrate);
  box(1.0, 0.1, 1.0, P.cartWoodDark, 0, 0.92, 0, mcrate);
  box(0.98, 0.12, 0.1, P.cartWoodDark, 0, 0.45, 0.48, mcrate);
  for (let i = 0; i < 3; i++) {
    const b = sph(0.09, 0xf2c230, 0.3, 1.02, 0.28 + i * 0.1, mcrate);
    b.scale.set(1.4, 0.7, 0.7);
  }

  // Lantern pole with paper lanterns and the little gold key on a hook.
  const pole = new THREE.Group();
  pole.position.set(4.7, 0, -2.9);
  scene.add(pole);
  cyl(0.07, 0.09, 3.4, 0x2c2018, 0, 1.7, 0, pole, 8);
  box(0.9, 0.07, 0.07, 0x2c2018, 0, 3.3, 0, pole);
  refs.poleLanterns = [];
  for (const [lx, ly] of [[-0.4, 3.05], [0.4, 3.05], [0, 2.7]]) {
    const lamp = sph(0.26, 0xffb347, lx, ly, 0, pole, 0xff8c2e, 1.1);
    lamp.scale.y = 1.15;
    refs.poleLanterns.push(lamp);
  }
  const key = new THREE.Group();
  key.position.set(0.32, 1.9, 0);
  key.scale.setScalar(1.6);
  pole.add(key);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), lam(0xffd94a, 0xffd94a, 0.7));
  key.add(ring);
  box(0.05, 0.16, 0.03, 0xffd94a, 0.1, -0.08, 0, key);
  refs.keyMesh = key;
  const poleLight = new THREE.PointLight(0xffb347, 22, 9, 1.8);
  poleLight.position.set(4.7, 2.9, -2.4);
  scene.add(poleLight);
  refs.poleLight = poleLight;

  // The judge's low table with cushions and a small lantern.
  const judge = new THREE.Group();
  judge.position.set(7.8, 0, -1.7);
  scene.add(judge);
  box(1.7, 0.12, 0.95, P.cartWoodDark, 0, 0.42, 0, judge);
  for (const [lx, lz] of [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]]) {
    box(0.09, 0.42, 0.09, P.cartWood, lx, 0.21, lz, judge);
  }
  box(0.8, 0.16, 0.8, 0xb83a2e, -0.9, 0.08, 0.75, judge);
  box(0.8, 0.16, 0.8, 0x2e7f7a, 0.9, 0.08, 0.75, judge);
  const jl = sph(0.16, 0xffd98a, 0.5, 0.66, 0, judge, P.lanternGlow, 1.2);
  jl.scale.y = 1.15;

  // Charcoal sacks: the damp one out in the open, the dry one under the cart.
  const sackMat = lam(0x4a4a56);
  const damp = new THREE.Group();
  damp.position.set(-8.3, 0, -0.9);
  scene.add(damp);
  const dBody = sph(0.55, 0x4a4a56, 0, 0.42, 0, damp);
  dBody.scale.set(1, 0.8, 1);
  cyl(0.12, 0.3, 0.35, 0x3a3a44, 0, 0.85, 0, damp, 8);
  const dry = new THREE.Group();
  dry.position.set(-3.6, 0, -1.95);
  scene.add(dry);
  const dryBody = sph(0.55, 0x5a4a3a, 0, 0.42, 0, dry);
  dryBody.scale.set(1, 0.8, 1);
  cyl(0.12, 0.3, 0.35, 0x4a3a2c, 0, 0.85, 0, dry, 8);
  refs.drySack = dry;

  // Frangipani tree, far right, with white blossom blobs.
  const tree = new THREE.Group();
  tree.position.set(10.8, 0, -4.2);
  scene.add(tree);
  const trunk = cyl(0.22, 0.34, 3.2, 0x5d3620, 0, 1.6, 0, tree, 8);
  trunk.rotation.z = 0.12;
  const branch = cyl(0.1, 0.16, 1.8, 0x5d3620, -0.8, 3.1, 0, tree, 8);
  branch.rotation.z = 1.1;
  for (const [bx, by, bz, br] of [[0, 3.6, 0, 1.5], [-1.3, 3.1, 0.3, 1.1], [1.2, 3.3, -0.3, 1.2], [0.3, 4.1, 0.4, 1.0]]) {
    const blob = sph(br, P.frangipani, bx, by, bz, tree);
    blob.scale.y = 0.55;
  }
  // Falling petals, frozen mid-air in shot mode by the fixed time.
  refs.petals = [];
  const prnd = seeded(21);
  for (let i = 0; i < 14; i++) {
    const petal = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.1),
      new THREE.MeshBasicMaterial({ color: 0xf2ead8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    petal.userData.seed = { x: 9.2 + prnd() * 3.2, y: 0.5 + prnd() * 3.4, z: -3.6 + prnd() * 2.2, s: 0.25 + prnd() * 0.4, ph: prnd() * 6.28 };
    scene.add(petal);
    refs.petals.push(petal);
  }

  // String lights: cart roof -> pole -> tree, sagging a little.
  refs.bulbs = [];
  const spans = [[[-2.6, 2.7, -2.4], [4.7, 3.35, -2.9]], [[4.7, 3.35, -2.9], [10.4, 3.6, -4.0]]];
  for (const [a, b] of spans) {
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.55;
      const z = a[2] + (b[2] - a[2]) * t;
      const bulb = sph(0.07, i % 2 ? 0xffd98a : 0xff9a6a, x, y, z, scene, 0xffb347, 1.2);
      refs.bulbs.push(bulb);
    }
  }
  // A warm light over the cart itself.
  const cartLight = new THREE.PointLight(0xffb347, 16, 8, 1.8);
  cartLight.position.set(-4.4, 2.6, -1.2);
  scene.add(cartLight);
  refs.cartLight = cartLight;
}

export function buildWorld(scene) {
  const refs = {};
  skyDome(scene);
  ground(scene);
  lights(scene);
  buildCart(scene, refs);
  buildProps(scene, refs);
  return refs;
}

// Per-frame life: flames flicker, smoke rises, petals drift, the dry sack
// slides out from under the cart once it is found, the key vanishes when
// taken, the toolbox lid swings open, and the lanterns flare on the win.
export function updateWorld(refs, state, dt) {
  const t = state.time;
  const f = state.flags;
  for (let i = 0; i < refs.flames.length; i++) {
    const flame = refs.flames[i];
    flame.visible = f.grillLit;
    if (f.grillLit) {
      flame.scale.y = 0.85 + 0.3 * Math.sin(t * 9 + i * 2.1);
      flame.rotation.y = t * 2 + i;
    }
  }
  for (const coal of refs.coals) {
    coal.material.emissiveIntensity = f.grillLit ? 1.6 + 0.5 * Math.sin(t * 7 + coal.position.x * 9) : 0;
  }
  for (let i = 0; i < refs.smoke.length; i++) {
    const puff = refs.smoke[i];
    puff.visible = f.grillLit;
    if (f.grillLit) {
      const cyc = (t * 0.35 + i * 0.2) % 1;
      puff.position.y = 0.7 + cyc * 1.1;
      puff.position.x = -0.3 + i * 0.15 + Math.sin(t + i) * 0.08;
      puff.material.opacity = 0.4 * (1 - cyc);
      puff.scale.setScalar(0.7 + cyc * 1.1);
    }
  }
  for (const petal of refs.petals) {
    const s = petal.userData.seed;
    const fall = (t * s.s + s.ph) % 4;
    petal.position.set(s.x + Math.sin(t * 0.8 + s.ph) * 0.3, 3.6 - fall, s.z);
    petal.rotation.set(t * 0.7 + s.ph, s.ph, t * 0.5);
  }
  if (f.drySackOut) {
    if (dt === 0) refs.drySack.position.z = -0.7;
    else refs.drySack.position.z += (-0.7 - refs.drySack.position.z) * Math.min(1, dt * 3);
  }
  refs.keyMesh.visible = !f.keyTaken;
  refs.toolboxLid.rotation.x = f.toolboxOpen ? -1.9 : 0;
  const flare = f.won ? 1.8 : 1;
  refs.poleLight.intensity = 22 * flare;
  refs.cartLight.intensity = 16 * flare;
  for (const lamp of refs.poleLanterns) {
    lamp.material.emissiveIntensity = 1.1 * flare;
  }
}
