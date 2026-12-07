// Sate Senja 3D — cursor: a small amber dot in place of the system cursor,
// plus the "what answers back" label naming what a click will do.

import { hoverText } from './hotspots.js';

export function moveCursor(state, dotEl, labelEl) {
  const { x, y } = state.mouse;
  if (x < 0 || state.shotMode) {
    dotEl.hidden = true;
    labelEl.hidden = true;
    return;
  }
  dotEl.hidden = false;
  labelEl.hidden = false;
  dotEl.style.left = `${x}px`;
  dotEl.style.top = `${y}px`;
  labelEl.textContent = hoverText(state);
  labelEl.style.left = `${Math.min(x, 1280 - 260)}px`;
  labelEl.style.top = `${Math.min(y, 720 - 40)}px`;
}
