// Sate Senja 3D — the four low-poly characters: Dina, Pak Budi, Kiki the
// monkey and Ibu Ratna. Boxes, capsules and spheres, silhouette-readable,
// with a walk cycle for Dina and idle life for everyone else.

import { PALETTE as P } from './config.js';

function lam(color, emissive = 0x000000, ei = 1) {
  return new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei });
}

function part(parent, geo, color, x, y, z, emissive = 0x000000, ei = 1) {
  const m = new THREE.Mesh(geo, lam(color, emissive, ei));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function blobShadow(parent, r) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 16),
    new THREE.MeshBasicMaterial({ color: 0x140a20, transparent: true, opacity: 0.35 }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  parent.add(m);
  return m;
}

const SKIN = 0xe8b88a;
const SKIN_DARK = 0xc98a5a;

function buildDina() {
  const g = new THREE.Group();
  blobShadow(g, 0.42);
  // Legs pivot at the hip so the walk cycle can swing them.
  const legL = new THREE.Group();
  legL.position.set(-0.13, 0.86, 0);
  part(legL, new THREE.BoxGeometry(0.16, 0.86, 0.2), 0x2f3d55, 0, -0.43, 0);
  const legR = new THREE.Group();
  legR.position.set(0.13, 0.86, 0);
  part(legR, new THREE.BoxGeometry(0.16, 0.86, 0.2), 0x2f3d55, 0, -0.43, 0);
  g.add(legL, legR);
  // Red jacket, yellow apron, satchel on the hip.
  part(g, new THREE.BoxGeometry(0.52, 0.62, 0.32), P.dinaJacket, 0, 1.18, 0);
  part(g, new THREE.BoxGeometry(0.4, 0.5, 0.06), P.dinaApron, 0, 1.12, 0.17);
  part(g, new THREE.BoxGeometry(0.3, 0.34, 0.13), 0x8a5a34, -0.33, 1.02, 0);
  // Arms swing gently with the walk.
  const armL = new THREE.Group();
  armL.position.set(-0.32, 1.42, 0);
  part(armL, new THREE.BoxGeometry(0.13, 0.58, 0.16), P.dinaJacket, 0, -0.29, 0);
  const armR = new THREE.Group();
  armR.position.set(0.32, 1.42, 0);
  part(armR, new THREE.BoxGeometry(0.13, 0.58, 0.16), P.dinaJacket, 0, -0.29, 0);
  g.add(armL, armR);
  // Head, hair and the red headband.
  part(g, new THREE.SphereGeometry(0.21, 12, 10), SKIN, 0, 1.66, 0);
  const hair = part(g, new THREE.SphereGeometry(0.22, 12, 10), 0x2c2018, 0, 1.7, -0.04);
  hair.scale.set(1, 0.9, 1);
  const band = part(g, new THREE.CylinderGeometry(0.225, 0.225, 0.08, 12), 0xd94f3d, 0, 1.76, 0);
  band.material.emissive = new THREE.Color(0x000000);
  return { group: g, legL, legR, armL, armR };
}

function buildBudi() {
  const g = new THREE.Group();
  blobShadow(g, 0.45);
  part(g, new THREE.BoxGeometry(0.56, 0.66, 0.34), P.budiShirt, 0, 1.16, 0);
  part(g, new THREE.BoxGeometry(0.44, 0.55, 0.06), P.budiApron, 0, 1.1, 0.18);
  part(g, new THREE.BoxGeometry(0.18, 0.9, 0.22), 0x2f3d55, -0.15, 0.45, 0);
  part(g, new THREE.BoxGeometry(0.18, 0.9, 0.22), 0x2f3d55, 0.15, 0.45, 0);
  // Right arm holds the tongs, stirring slowly over the cart.
  const armR = new THREE.Group();
  armR.position.set(0.34, 1.42, 0);
  part(armR, new THREE.BoxGeometry(0.14, 0.5, 0.16), P.budiShirt, 0, -0.25, 0.1);
  const tongA = part(armR, new THREE.BoxGeometry(0.04, 0.42, 0.04), 0x8a8a96, 0.05, -0.55, 0.28);
  tongA.rotation.x = 0.7;
  const tongB = part(armR, new THREE.BoxGeometry(0.04, 0.42, 0.04), 0x8a8a96, -0.05, -0.55, 0.28);
  tongB.rotation.x = 0.7;
  armR.rotation.x = -0.5;
  g.add(armR);
  const armL = new THREE.Group();
  armL.position.set(-0.34, 1.42, 0);
  part(armL, new THREE.BoxGeometry(0.14, 0.5, 0.16), P.budiShirt, 0, -0.25, 0);
  g.add(armL);
  // Head, cap and brim.
  part(g, new THREE.SphereGeometry(0.22, 12, 10), SKIN_DARK, 0, 1.66, 0);
  part(g, new THREE.CylinderGeometry(0.23, 0.23, 0.12, 12), 0x4a5d7a, 0, 1.84, 0);
  part(g, new THREE.BoxGeometry(0.3, 0.04, 0.2), 0x4a5d7a, 0, 1.79, 0.24);
  return { group: g, armR };
}

function buildKiki() {
  const g = new THREE.Group();
  blobShadow(g, 0.34);
  // Round brown body, sitting up on the crate.
  const body = part(g, new THREE.SphereGeometry(0.3, 12, 10), P.monkeyBrown, 0, 0.42, 0);
  body.scale.set(1, 1.1, 0.9);
  part(g, new THREE.SphereGeometry(0.2, 12, 10), 0xd8b98a, 0, 0.36, 0.2);
  // Head with ears and a pale face.
  part(g, new THREE.SphereGeometry(0.24, 12, 10), P.monkeyBrown, 0, 0.86, 0);
  part(g, new THREE.SphereGeometry(0.17, 12, 10), 0xd8b98a, 0, 0.82, 0.1);
  part(g, new THREE.SphereGeometry(0.07, 8, 6), P.monkeyBrown, -0.23, 0.95, 0);
  part(g, new THREE.SphereGeometry(0.07, 8, 6), P.monkeyBrown, 0.23, 0.95, 0);
  part(g, new THREE.SphereGeometry(0.035, 6, 5), 0x1d1226, -0.07, 0.88, 0.2);
  part(g, new THREE.SphereGeometry(0.035, 6, 5), 0x1d1226, 0.07, 0.88, 0.2);
  // Arms, legs and the long tail curling up behind.
  part(g, new THREE.BoxGeometry(0.1, 0.4, 0.12), P.monkeyBrown, -0.3, 0.45, 0.05);
  part(g, new THREE.BoxGeometry(0.1, 0.4, 0.12), P.monkeyBrown, 0.3, 0.45, 0.05);
  part(g, new THREE.BoxGeometry(0.12, 0.3, 0.14), P.monkeyBrown, -0.16, 0.15, 0.12);
  part(g, new THREE.BoxGeometry(0.12, 0.3, 0.14), P.monkeyBrown, 0.16, 0.15, 0.12);
  const tail = new THREE.Group();
  tail.position.set(0, 0.3, -0.28);
  const t1 = part(tail, new THREE.CylinderGeometry(0.045, 0.045, 0.55, 6), P.monkeyBrown, 0, 0.25, 0);
  t1.rotation.x = 0.5;
  const t2 = part(tail, new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), P.monkeyBrown, 0, 0.6, 0.16);
  t2.rotation.x = -0.7;
  g.add(tail);
  // The stolen tasting spoon, gripped in one paw.
  const spoon = new THREE.Group();
  spoon.position.set(0.32, 0.62, 0.18);
  part(spoon, new THREE.SphereGeometry(0.07, 8, 6), 0xc9ccd6, 0, 0.12, 0);
  part(spoon, new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), 0xc9ccd6, 0, -0.06, 0);
  spoon.rotation.z = 0.6;
  g.add(spoon);
  return { group: g, spoon, nap: 0 };
}

function buildRatna() {
  const g = new THREE.Group();
  blobShadow(g, 0.45);
  // Seated at the low table: kebaya torso, folded legs under the table.
  part(g, new THREE.BoxGeometry(0.6, 0.6, 0.36), P.ratnaKebaya, 0, 0.72, 0);
  part(g, new THREE.BoxGeometry(0.5, 0.1, 0.3), 0xf2d8a0, 0, 0.95, 0.14);
  part(g, new THREE.BoxGeometry(0.55, 0.22, 0.5), 0x5d2a6b, 0, 0.32, 0.1);
  // Arms resting forward toward the table.
  const armR = new THREE.Group();
  armR.position.set(0.36, 0.95, 0);
  part(armR, new THREE.BoxGeometry(0.13, 0.45, 0.15), P.ratnaKebaya, 0, -0.18, 0.16);
  armR.rotation.x = -0.9;
  g.add(armR);
  const armL = new THREE.Group();
  armL.position.set(-0.36, 0.95, 0);
  part(armL, new THREE.BoxGeometry(0.13, 0.45, 0.15), P.ratnaKebaya, 0, -0.18, 0.16);
  armL.rotation.x = -0.9;
  g.add(armL);
  // Head with a neat hair bun.
  part(g, new THREE.SphereGeometry(0.21, 12, 10), SKIN, 0, 1.22, 0);
  part(g, new THREE.SphereGeometry(0.22, 12, 10), 0x2c2018, 0, 1.27, -0.05);
  part(g, new THREE.SphereGeometry(0.1, 8, 6), 0x2c2018, 0, 1.44, -0.08);
  // A small gold hairpin, so she reads as the judge at a glance.
  part(g, new THREE.BoxGeometry(0.03, 0.16, 0.03), 0xffd94a, 0.08, 1.42, -0.02);
  return { group: g, armR, headY: 1.22 };
}

export function buildCharacters(scene) {
  const dina = buildDina();
  dina.group.position.set(-9.6, 0, 1.9);
  scene.add(dina.group);

  const budi = buildBudi();
  budi.group.position.set(-2.0, 0, -2.9);
  scene.add(budi.group);

  const kiki = buildKiki();
  kiki.group.position.set(2.7, 0.95, -1.3);
  scene.add(kiki.group);

  const ratna = buildRatna();
  ratna.group.position.set(7.8, 0, -3.1);
  scene.add(ratna.group);

  return { dina, budi, kiki, ratna };
}

// Per-frame pose: Dina's walk cycle and bob, Budi's stirring tongs,
// Kiki curling up asleep once fed, Ratna tasting once the plate is served.
export function updateCharacters(refs, state, dt) {
  const t = state.time;
  const d = state.dina;
  const dina = refs.dina;
  dina.group.position.set(d.x, 0, d.z);
  dina.group.rotation.y = d.facing > 0 ? Math.PI / 2 : -Math.PI / 2;
  const swing = d.walking ? Math.sin(d.phase) * 0.55 : 0;
  dina.legL.rotation.x = swing;
  dina.legR.rotation.x = -swing;
  dina.armL.rotation.x = -swing * 0.6;
  dina.armR.rotation.x = swing * 0.6;
  dina.group.position.y = d.walking ? Math.abs(Math.sin(d.phase)) * 0.05 : Math.sin(t * 1.6) * 0.015;

  refs.budi.armR.rotation.x = -0.5 + Math.sin(t * 1.8) * 0.12;
  refs.budi.group.position.y = Math.sin(t * 1.4 + 2) * 0.015;

  const kiki = refs.kiki;
  const target = state.flags.monkeyFed ? 1 : 0;
  kiki.nap += (target - kiki.nap) * Math.min(1, dt * 2.5);
  kiki.group.rotation.z = kiki.nap * 1.35;
  kiki.group.position.y = 0.95 - kiki.nap * 0.28;
  kiki.group.position.x = 2.7 - kiki.nap * 0.1;
  kiki.spoon.visible = !state.flags.monkeyFed;

  const ratna = refs.ratna;
  if (state.flags.won) {
    ratna.armR.rotation.x = -0.9 + Math.sin(t * 2.4) * 0.25;
    ratna.group.position.y = Math.abs(Math.sin(t * 2.4)) * 0.02;
  } else {
    ratna.armR.rotation.x = -0.9;
    ratna.group.position.y = Math.sin(t * 1.2) * 0.012;
  }
}
