// Sate Senja 3D — shared constants: canvas size, dusk palette, camera,
// and the hotspot table every other module agrees on.

export const W = 1280;
export const H = 720;

// Dusk palette: deep purple sky, teal horizon, warm amber lantern light.
export const PALETTE = {
  skyTop: 0x2b1d4e,
  skyMid: 0x5b2a63,
  skyLow: 0xc96f4a,
  ground: 0x5c4038,
  groundDark: 0x4a342e,
  stone: 0x6b5a52,
  cartWood: 0x7a4a2b,
  cartWoodDark: 0x5d3620,
  awningRed: 0xb83a2e,
  awningCream: 0xf2d8a0,
  lanternGlow: 0xffb347,
  lanternCore: 0xffd98a,
  flame: 0xff9a2e,
  flameCore: 0xffe066,
  frangipani: 0xf2ead8,
  frangipaniGreen: 0x4a7a4a,
  dinaJacket: 0xd94f3d,
  dinaApron: 0xf2c230,
  budiApron: 0xf2e3c6,
  budiShirt: 0x3d6b8a,
  monkeyBrown: 0x8a5a34,
  ratnaKebaya: 0x7a3d8a,
  text: '#f7ead0',
  textDim: '#d8b98a',
};

// Camera: fixed, slightly above the square, looking at the cart row.
export const CAMERA = {
  pos: [0, 5.0, 10.4],
  look: [0, 1.0, -2.4],
  fov: 44,
};

// Hotspots. `anchor` is the 3D point the pulse ring and side label hang from;
// `stand` is where Dina stops on the ground to use it; `ldx`/`ldy` nudge the
// floating label in screen pixels so it never sits on its own object.
export const HOTSPOTS = [
  { id: 'sack', label: 'Charcoal sack', verb: 'Check the charcoal sack', anchor: [-8.3, 0.9, -0.9], stand: [-8.3, 0.7], ldx: 75, ldy: -80, ring: 0.55 },
  { id: 'grill', label: 'Grill', verb: 'Fan the grill', anchor: [-5.7, 1.35, -1.55], stand: [-5.7, 0.3], ldx: 0, ldy: 70, ring: 0.5 },
  { id: 'father', label: 'Pak Budi', verb: 'Talk to Pak Budi', anchor: [-2.0, 2.1, -2.9], stand: [-4.4, -0.5], ldx: 0, ldy: -80, ring: 0.55 },
  { id: 'jar', label: 'Sauce jar', verb: 'Fill the tasting plate', anchor: [-3.0, 1.45, -1.7], stand: [-3.0, 0.1], ldx: 150, ldy: -45, ring: 0.5 },
  { id: 'mortar', label: 'Mortar', verb: 'Grind the peanut sauce', anchor: [-1.3, 1.15, -1.5], stand: [-1.3, 0.2], ldx: 85, ldy: -30, ring: 0.5 },
  { id: 'toolbox', label: 'Toolbox', verb: 'Open the toolbox', anchor: [0.7, 0.85, -1.3], stand: [0.7, 0.4], ldx: 0, ldy: 75, ring: 0.5 },
  { id: 'monkey', label: 'Kiki the monkey', verb: 'Talk to Kiki', anchor: [2.7, 1.6, -1.3], stand: [2.7, 0.4], ldx: 0, ldy: -50, ring: 0.55 },
  { id: 'pole', label: 'Lantern pole', verb: 'Look at the lantern pole', anchor: [4.7, 2.4, -2.9], stand: [4.7, -0.9], ldx: 40, ldy: -100, ring: 0.5 },
  { id: 'judge', label: 'Ibu Ratna', verb: 'Talk to Ibu Ratna', anchor: [7.8, 1.9, -3.1], stand: [7.8, 0.1], ldx: 0, ldy: -100, ring: 0.55 },
];

// The three hotspots whose rings glow brightest on the cover shot.
export const COVER_RINGS = ['grill', 'toolbox', 'monkey'];

// Dina's start spot on the square, front-left.
export const DINA_START = { x: -8.0, z: 1.9 };

// Walk speed in world units per second: a short walk, never a wait.
export const WALK_SPEED = 3.4;
