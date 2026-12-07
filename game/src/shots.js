// Sate Senja 3D — screenshot staging: deterministic states for ?shot=.
// Each stage sets flags, inventory, Dina's pose and the dialogue line, then
// renders at a fixed time so petals, flames and smoke are frozen mid-frame.

import { LINES } from './dialogue.js';

export const SHOT_TIME = 12.5;

function reset(state, dlg) {
  const f = state.flags;
  f.sackChecked = false;
  f.drySackOut = false;
  f.keyTaken = false;
  f.toolboxOpen = false;
  f.grillLit = false;
  f.monkeyFed = false;
  f.peanuts = false;
  f.sauceMade = false;
  f.won = false;
  state.inv = ['banana', 'plate'];
  state.selected = null;
  state.hint = false;
  state.dina.walking = false;
  state.dina.phase = 0;
  state.dina.facing = 1;
  state.time = SHOT_TIME;
  dlg.active = false;
}

export function stageShot(name, state, dlg) {
  state.shotMode = true;
  reset(state, dlg);
  const d = state.dina;
  if (name === 'cover') {
    // Dina mid-walk toward the cart, Pak Budi's opening line on screen.
    d.x = -6.0; d.z = 1.4; d.tx = -5.7; d.tz = 0.3;
    d.phase = 1.2; d.walking = true; d.facing = 1;
    dlg.sayFull(LINES.opening);
  } else if (name === 'grill') {
    state.flags.sackChecked = true;
    state.flags.drySackOut = true;
    state.flags.keyTaken = true;
    state.flags.toolboxOpen = true;
    state.flags.grillLit = true;
    state.inv = ['banana', 'plate', 'skewers'];
    d.x = -5.7; d.z = 0.3; d.facing = 1;
    dlg.sayFull(LINES.grillLit);
  } else if (name === 'monkey') {
    state.flags.sackChecked = true;
    state.flags.drySackOut = true;
    state.flags.keyTaken = true;
    state.flags.toolboxOpen = true;
    state.flags.grillLit = true;
    state.flags.monkeyFed = true;
    state.inv = ['plate', 'skewers', 'spoon'];
    d.x = 2.7; d.z = 0.4; d.facing = -1;
    dlg.sayFull(LINES.monkeyFed);
  } else if (name === 'win') {
    Object.assign(state.flags, {
      sackChecked: true, drySackOut: true, keyTaken: true, toolboxOpen: true,
      grillLit: true, monkeyFed: true, peanuts: true, sauceMade: true, won: true,
    });
    state.inv = [];
    d.x = 6.9; d.z = 0.2; d.facing = -1;
    dlg.sayFull(LINES.judgeWin);
  } else {
    return false;
  }
  return true;
}
