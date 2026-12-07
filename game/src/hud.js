// Sate Senja 3D — DOM HUD wiring: the status line under the stage, the hint
// line, the mute toggle, and the win banner. The title and objective are
// static HTML; this module keeps the parts that change in sync with state.

import { nextHint } from './puzzles.js';

export function refreshStatus(statusEl, state) {
  const f = state.flags;
  statusEl.textContent = f.won
    ? 'The tasting plate is served. The festival can begin.'
    : f.sauceMade
      ? 'Sauce ready. Fill the tasting plate at the sauce jar.'
      : f.grillLit && f.monkeyFed
        ? 'Fire lit, monkey fed. Grind the sauce in the mortar.'
        : f.grillLit
          ? 'The smoke smells like festival night. Now, the spoon.'
          : f.toolboxOpen
            ? 'Matches and skewers in hand. Light the grill.'
            : 'The charcoal is damp. Pak Budi is waiting.';
}

export function refreshHint(hintEl, state) {
  hintEl.hidden = !state.hint;
  if (state.hint) hintEl.textContent = nextHint(state);
}

export function refreshMute(btnEl, state) {
  btnEl.textContent = state.muted ? 'Muted' : 'Sound';
}

export function refreshWin(winEl, state) {
  winEl.hidden = !state.flags.won;
}
