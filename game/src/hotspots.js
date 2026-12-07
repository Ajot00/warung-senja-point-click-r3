// Sate Senja 3D — hotspots: raycast picking against invisible pick boxes,
// pulsing rings that mark usable things in a still frame, and the small
// floating labels that name each hotspot beside its object, never on it.

import { HOTSPOTS, COVER_RINGS, W, H } from './config.js';
import { ITEMS } from './inventory.js';

// Pick-box half-sizes per hotspot, in world units. Generous on purpose: no
// pixel-hunting, and no two boxes overlap each other in screen space.
const PICK = {
  sack: [0.75, 0.8, 0.75],
  grill: [0.75, 0.55, 0.55],
  father: [0.65, 1.2, 0.6],
  jar: [0.45, 0.5, 0.45],
  mortar: [0.55, 0.6, 0.55],
  toolbox: [0.6, 0.55, 0.55],
  monkey: [0.65, 0.75, 0.65],
  pole: [0.65, 1.8, 0.65],
  judge: [0.85, 1.1, 0.65],
};

export function buildHotspots(scene, camera, labelsEl) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickMeshes = [];
  const rings = [];
  const labelDivs = {};

  for (const h of HOTSPOTS) {
    // Invisible pick box at the anchor, so clicks land on the object.
    const [hx, hy, hz] = PICK[h.id];
    const pick = new THREE.Mesh(
      new THREE.BoxGeometry(hx * 2, hy * 2, hz * 2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    pick.position.set(h.anchor[0], h.anchor[1], h.anchor[2]);
    pick.userData.hotspotId = h.id;
    scene.add(pick);
    pickMeshes.push(pick);
    h._pick = pick;

    // A flat amber ring on the ground where Dina stops to use the hotspot:
    // visible in a still frame, never covering the object itself.
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(h.ring, 0.035, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffc86e, transparent: true, opacity: 0.7,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(h.stand[0], 0.06, h.stand[1]);
    scene.add(ring);
    rings.push({ mesh: ring, def: h, strong: COVER_RINGS.includes(h.id) });

    // Floating side label: a DOM pill, positioned each frame from the anchor.
    const div = document.createElement('div');
    div.className = 'hotlabel';
    div.textContent = h.label;
    labelsEl.appendChild(div);
    labelDivs[h.id] = div;
  }

  // The dry sack shares the sack hotspot: a second pick box that only turns
  // on once the sack has slid out from under the cart.
  const dryPick = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.4, 1.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  dryPick.position.set(-3.5, 0.7, -0.7);
  dryPick.userData.hotspotId = 'sack';
  dryPick.userData.needsDrySack = true;
  scene.add(dryPick);
  pickMeshes.push(dryPick);

  return { raycaster, pointer, pickMeshes, rings, labelDivs, dryPick };
}

// Which hotspot (if any) sits under screen pixel (x, y)?
export function pickAt(sys, state, x, y) {
  sys.pointer.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
  sys.raycaster.setFromCamera(sys.pointer, state.camera);
  const hits = sys.raycaster.intersectObjects(sys.pickMeshes, false);
  for (const hit of hits) {
    const mesh = hit.object;
    if (mesh.userData.needsDrySack && !state.flags.drySackOut) continue;
    const id = mesh.userData.hotspotId;
    return HOTSPOTS.find((h) => h.id === id) ?? null;
  }
  return null;
}

export function hoverText(state) {
  if (state.selected) {
    const name = ITEMS[state.selected]?.name ?? state.selected;
    if (state.hover) return `Use ${name} on ${state.hover.label}`;
    return `Use ${name} on…`;
  }
  if (state.hover) return state.hover.verb;
  return 'Walk here';
}

const _v = { x: 0, y: 0, z: 0 };

// Pulse the rings and re-project the side labels every frame.
export function updateHotspots(sys, state, camera) {
  const t = state.time;
  for (let i = 0; i < sys.rings.length; i++) {
    const r = sys.rings[i];
    const pulse = 0.55 + 0.3 * Math.sin(t * 2.4 + i * 1.3);
    r.mesh.material.opacity = r.strong ? Math.min(0.95, pulse + 0.3) : pulse * 0.75;
    const s = 1 + 0.06 * Math.sin(t * 2.4 + i * 1.3);
    r.mesh.scale.setScalar(s);
  }
  for (const h of HOTSPOTS) {
    _v.x = h.anchor[0];
    _v.y = h.anchor[1];
    _v.z = h.anchor[2];
    const p = _v;
    const vec = new THREE.Vector3(p.x, p.y, p.z).project(camera);
    const div = sys.labelDivs[h.id];
    if (!div) continue;
    const sx = (vec.x * 0.5 + 0.5) * W + h.ldx;
    const sy = (-vec.y * 0.5 + 0.5) * H + h.ldy;
    div.style.left = `${sx.toFixed(1)}px`;
    div.style.top = `${sy.toFixed(1)}px`;
    div.style.display = state.flags.won ? 'none' : '';
  }
  sys.dryPick.visible = state.flags.drySackOut;
}
