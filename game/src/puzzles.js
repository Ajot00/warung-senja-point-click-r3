// Sate Senja 3D — the puzzle chain: a small state machine over eight flags.
// Every click resolves to a line, an item change, or the win — never silence.

import { LINES } from './dialogue.js';
import { addItem, removeItem } from './inventory.js';

export function newGameState() {
  return {
    flags: {
      sackChecked: false, drySackOut: false, keyTaken: false,
      toolboxOpen: false, grillLit: false, monkeyFed: false,
      peanuts: false, sauceMade: false, won: false,
    },
    inv: ['banana', 'plate'],
    selected: null,
    dina: { x: -8.0, z: 1.9, tx: -8.0, tz: 1.9, walking: false, phase: 0, facing: 1 },
    hover: null,
    mouse: { x: -1, y: -1 },
    hint: false,
    muted: false,
    time: 0,
  };
}

// The "?" hint names the next step of the chain, plainly.
export function nextHint(state) {
  const f = state.flags;
  if (f.won) return 'Served! Play again, or enjoy the lanterns.';
  if (state.inv.includes('tastePlate')) return 'Take the tasting plate to Ibu Ratna at the judge’s table.';
  if (f.sauceMade) return 'Fill the tasting plate at the sauce jar — skewers, spoon, and plate.';
  if (f.peanuts) return 'Grind the sauce in the mortar.';
  if (f.monkeyFed) return 'Grind the peanut sauce in the mortar by the cart.';
  if (f.grillLit) return 'The monkey has the spoon. Offer her the banana.';
  if (f.toolboxOpen) return 'Use the matches on the grill — with the dry charcoal.';
  if (f.keyTaken) return 'Use the key on the toolbox.';
  if (state.inv.includes('charcoal')) return 'Take the key from the lantern pole.';
  if (f.sackChecked) return 'The dry sack is under the cart — click it.';
  return 'Talk to Pak Budi, then check the charcoal sack.';
}

const WRONG = {
  banana: 'bananaWrong', plate: 'plateWrong', charcoal: 'charcoalWrong',
  key: 'keyWrong', matches: 'matchesWrong', skewers: 'skewersWrong',
  spoon: 'spoonWrong', tastePlate: 'tasteWrong',
};

function lightGrill(state, dlg) {
  const f = state.flags;
  if (f.grillLit) { dlg.say(LINES.grillHot); return 'sizzle'; }
  if (!state.inv.includes('charcoal')) { dlg.say(LINES.grillCold); return 'blip'; }
  if (!state.inv.includes('matches')) { dlg.say(LINES.grillNoMatch); return 'blip'; }
  f.grillLit = true;
  removeItem(state, 'charcoal');
  removeItem(state, 'matches');
  dlg.say(LINES.grillLit);
  return 'sizzle';
}

function openToolbox(state, dlg) {
  const f = state.flags;
  if (f.toolboxOpen) { dlg.say(LINES.boxEmpty); return 'blip'; }
  f.toolboxOpen = true;
  removeItem(state, 'key');
  addItem(state, 'matches');
  addItem(state, 'skewers');
  dlg.say(LINES.boxOpen);
  return 'blip';
}

function serveJudge(state, dlg) {
  const f = state.flags;
  if (f.won) { dlg.say(LINES.judgeWon); return 'jingle'; }
  if (state.inv.includes('tastePlate')) {
    f.won = true;
    removeItem(state, 'tastePlate');
    dlg.say(LINES.judgeWin);
    return 'jingle';
  }
  dlg.say(LINES.judgeWaiting);
  return 'blip';
}

// Use `item` on hotspot `id`. Returns the sound to play.
export function useItemOn(state, item, id, dlg) {
  const f = state.flags;
  state.selected = null;
  if (item === 'matches' && id === 'grill') return lightGrill(state, dlg);
  if (item === 'banana' && id === 'monkey' && !f.monkeyFed) {
    f.monkeyFed = true;
    removeItem(state, 'banana');
    addItem(state, 'spoon');
    dlg.say(LINES.monkeyFed);
    return 'chatter';
  }
  if (item === 'key' && id === 'toolbox') return openToolbox(state, dlg);
  if (item === 'tastePlate' && id === 'judge') return serveJudge(state, dlg);
  if (item === 'charcoal' && id === 'grill') return lightGrill(state, dlg);
  dlg.say(LINES[WRONG[item] ?? 'bananaWrong']);
  return 'blip';
}

// Click a hotspot with nothing selected. Returns the sound to play.
export function useHotspot(state, id, dlg) {
  const f = state.flags;
  switch (id) {
    case 'father':
      if (!f.grillLit) dlg.say(LINES.budiIdle);
      else if (!f.monkeyFed) dlg.say(LINES.budiGrill);
      else if (!f.sauceMade) dlg.say(LINES.budiMonkey);
      else dlg.say(LINES.budiPlate);
      return 'blip';
    case 'sack':
      if (!f.sackChecked) {
        f.sackChecked = true;
        f.drySackOut = true;
        dlg.say(LINES.sackDamp);
      } else if (state.inv.includes('charcoal') || f.grillLit) {
        dlg.say(LINES.sackEmpty);
      } else {
        addItem(state, 'charcoal');
        dlg.say(LINES.charcoalGot);
      }
      return 'blip';
    case 'pole':
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem(state, 'key');
        dlg.say(LINES.poleKey);
      } else {
        dlg.say(LINES.poleAgain);
      }
      return 'blip';
    case 'toolbox':
      if (f.toolboxOpen) { dlg.say(LINES.boxEmpty); return 'blip'; }
      if (state.inv.includes('key')) return openToolbox(state, dlg);
      dlg.say(LINES.boxLocked);
      return 'blip';
    case 'grill':
      return lightGrill(state, dlg);
    case 'monkey':
      if (f.monkeyFed) { dlg.say(LINES.monkeyAsleep); return 'blip'; }
      dlg.say(LINES.monkeyGuard);
      return 'blip';
    case 'mortar':
      if (f.sauceMade) { dlg.say(LINES.mortarDone); return 'blip'; }
      if (!f.peanuts) { f.peanuts = true; dlg.say(LINES.mortarFetch); return 'blip'; }
      f.sauceMade = true;
      dlg.say(LINES.mortarGrind);
      return 'blip';
    case 'jar': {
      if (!f.sauceMade) { dlg.say(LINES.jarNoSauce); return 'blip'; }
      if (!state.inv.includes('skewers')) { dlg.say(LINES.jarNoSkewer); return 'blip'; }
      if (!state.inv.includes('spoon')) { dlg.say(LINES.jarNoSpoon); return 'blip'; }
      if (!state.inv.includes('plate')) { dlg.say(LINES.jarPlate); return 'blip'; }
      removeItem(state, 'skewers');
      removeItem(state, 'spoon');
      removeItem(state, 'plate');
      addItem(state, 'tastePlate');
      dlg.say(LINES.jarPlate);
      return 'blip';
    }
    case 'judge':
      return serveJudge(state, dlg);
    default:
      return 'blip';
  }
}
