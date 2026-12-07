// Sate Senja 3D — boot and loop: renderer, input, walking, and one render
// pass per frame. Click = walk + use in one answer: Dina walks to the
// hotspot, then the queued action fires the moment she arrives. No waiting.

import { W, H, CAMERA, HOTSPOTS, WALK_SPEED } from './config.js';
import { buildWorld, updateWorld } from './world3d.js';
import { buildCharacters, updateCharacters } from './characters3d.js';
import { buildHotspots, pickAt, updateHotspots } from './hotspots.js';
import { Dialogue, LINES } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { newGameState, useHotspot, useItemOn } from './puzzles.js';
import { playSound } from './audio.js';
import { moveCursor } from './cursor.js';
import { refreshStatus, refreshHint, refreshMute, refreshWin } from './hud.js';
import { stageShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x3a2440, 20, 40);
const camera = new THREE.PerspectiveCamera(CAMERA.fov, W / H, 0.1, 100);
camera.position.set(...CAMERA.pos);
camera.lookAt(...CAMERA.look);

const worldRefs = buildWorld(scene);
const charRefs = buildCharacters(scene);
const hotSys = buildHotspots(scene, camera, document.getElementById('labels'));

const state = newGameState();
state.camera = camera;
const dlg = new Dialogue(
  document.getElementById('who'),
  document.getElementById('dlgText'),
);
// Exposed for local play-testing only; the game itself never reads it back.
window.__game = { state, dlg, hotSys, camera };

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) stageShot(shotName, state, dlg);

const slotsEl = document.getElementById('slots');
const emptyEl = document.getElementById('invEmpty');
const statusEl = document.getElementById('status');
const hintEl = document.getElementById('hintLine');
const winEl = document.getElementById('win');
const muteBtn = document.getElementById('muteBtn');
const hintBtn = document.getElementById('hintBtn');
const dotEl = document.getElementById('cursorDot');
const cursorLabelEl = document.getElementById('cursorLabel');

function refreshAll() {
  renderInventory(state, slotsEl, emptyEl, onSlot);
  refreshStatus(statusEl, state);
  refreshHint(hintEl, state);
  refreshMute(muteBtn, state);
  refreshWin(winEl, state);
}

function onSlot(id) {
  state.selected = state.selected === id ? null : id;
  playSound(state, 'blip');
  refreshAll();
}

muteBtn.addEventListener('click', () => {
  state.muted = !state.muted;
  refreshMute(muteBtn, state);
});

hintBtn.addEventListener('click', () => {
  state.hint = !state.hint;
  refreshHint(hintEl, state);
  playSound(state, 'blip');
});

document.getElementById('againBtn').addEventListener('click', () => location.reload());

// The action Dina owes once she reaches her target: { kind, id, item }.
let pending = null;
let lastStepAt = 0;

function walkTo(x, z, then) {
  const d = state.dina;
  d.tx = Math.max(-11, Math.min(11, x));
  d.tz = Math.max(-1.2, Math.min(2.6, z));
  d.facing = d.tx >= d.x ? 1 : -1;
  d.walking = true;
  pending = then;
}

function firePending() {
  if (!pending) return;
  const p = pending;
  pending = null;
  let sound = 'blip';
  if (p.kind === 'use') sound = useItemOn(state, p.item, p.id, dlg);
  else if (p.kind === 'hotspot') sound = useHotspot(state, p.id, dlg);
  playSound(state, sound);
  refreshAll();
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}

const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _ray = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _hit = new THREE.Vector3();

function groundPoint(x, y) {
  _ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
  _ray.setFromCamera(_ndc, camera);
  if (_ray.ray.intersectPlane(groundPlane, _hit)) return { x: _hit.x, z: _hit.z };
  return null;
}

canvas.addEventListener('pointermove', (e) => {
  const p = canvasPos(e);
  state.mouse = p;
  state.hover = pickAt(hotSys, state, p.x, p.y);
});

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  if (state.flags.won) return;
  const hs = pickAt(hotSys, state, p.x, p.y);
  if (hs) {
    const target = state.selected
      ? { kind: 'use', item: state.selected, id: hs.id }
      : { kind: 'hotspot', id: hs.id };
    walkTo(hs.stand[0], hs.stand[1], target);
  } else {
    // Empty square: just walk there.
    const gp = groundPoint(p.x, p.y);
    if (gp) walkTo(gp.x, gp.z, null);
  }
  playSound(state, 'blip');
});

function step(dt) {
  state.time += dt;
  dlg.update(dt);
  const d = state.dina;
  if (d.walking) {
    const dx = d.tx - d.x;
    const dz = d.tz - d.z;
    const dist = Math.hypot(dx, dz);
    const stepLen = WALK_SPEED * dt;
    if (dist <= stepLen) {
      d.x = d.tx;
      d.z = d.tz;
      d.walking = false;
      firePending();
    } else {
      d.x += (dx / dist) * stepLen;
      d.z += (dz / dist) * stepLen;
      d.phase += dt * 9;
      if (state.time - lastStepAt > 0.3) {
        lastStepAt = state.time;
        playSound(state, 'step');
      }
    }
  }
}

function renderFrame(dt) {
  updateWorld(worldRefs, state, dt);
  updateCharacters(charRefs, state, dt);
  updateHotspots(hotSys, state, camera);
  renderer.render(scene, camera);
  moveCursor(state, dotEl, cursorLabelEl);
}

let last = performance.now();
function frame(now) {
  // Clamped at 0.5s so the game still runs in real time on a slow software
  // renderer (where a frame can take ~0.4s); on a real GPU dt is ~0.016.
  const dt = Math.min(0.5, (now - last) / 1000);
  last = now;
  step(dt);
  renderFrame(dt);
  requestAnimationFrame(frame);
}

// Shot mode: freeze the time, render twice, then signal readiness.
if (shotName) {
  state.time = SHOT_TIME;
  refreshAll();
  renderFrame(0);
  renderFrame(0);
  window.__shotReady = true;
} else {
  dlg.say(LINES.opening);
  refreshAll();
  requestAnimationFrame(frame);
}
