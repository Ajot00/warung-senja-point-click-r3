// Sate Senja 3D — inventory: the DOM strip at the bottom, with hand-drawn
// inline-SVG icons. Click a slot to select it, then click a hotspot to use it.

const ICON = {
  banana: '<svg viewBox="0 0 30 30"><path d="M7 5 Q18 24 27 8 Q22 26 9 22 Q3 15 7 5 Z" fill="#f2c230" stroke="#8a6a1a" stroke-width="1.5"/><circle cx="8" cy="6" r="1.6" fill="#8a6a1a"/></svg>',
  plate: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#f2e3c6" stroke="#b83a2e" stroke-width="1.5"/><circle cx="15" cy="15" r="6" fill="#e8d0a0"/></svg>',
  charcoal: '<svg viewBox="0 0 30 30"><circle cx="11" cy="18" r="7" fill="#3a3a44"/><circle cx="20" cy="16" r="6" fill="#2c2c34"/><circle cx="15" cy="11" r="5" fill="#4a4a56"/></svg>',
  key: '<svg viewBox="0 0 30 30"><circle cx="10" cy="12" r="5" fill="none" stroke="#ffd94a" stroke-width="3"/><path d="M14 15 L26 25 M22 21 L25 18 M19 18 L22 15" stroke="#ffd94a" stroke-width="3" stroke-linecap="round"/></svg>',
  matches: '<svg viewBox="0 0 30 30"><path d="M8 24 L18 8 M14 25 L24 9" stroke="#c98a4a" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="7" r="3" fill="#b83a2e"/><circle cx="25" cy="8" r="3" fill="#b83a2e"/></svg>',
  skewers: '<svg viewBox="0 0 30 30"><path d="M6 24 L24 6 M8 26 L26 8" stroke="#c98a4a" stroke-width="2.5" stroke-linecap="round"/><rect x="12" y="12" width="5" height="5" fill="#a86a3a" transform="rotate(45 14 14)"/><rect x="17" y="17" width="5" height="5" fill="#a86a3a" transform="rotate(45 19 19)"/></svg>',
  spoon: '<svg viewBox="0 0 30 30"><ellipse cx="15" cy="9" rx="5" ry="6.5" fill="#c9ccd6" stroke="#8a8a96" stroke-width="1.5"/><path d="M15 15 L15 27" stroke="#c9ccd6" stroke-width="3" stroke-linecap="round"/></svg>',
  tastePlate: '<svg viewBox="0 0 30 30"><ellipse cx="15" cy="18" rx="12" ry="6" fill="#f2e3c6" stroke="#b83a2e" stroke-width="1.5"/><path d="M7 14 L23 14 M9 11 L21 11" stroke="#c98a4a" stroke-width="2" stroke-linecap="round"/><rect x="12" y="12" width="4" height="4" fill="#a86a3a" transform="rotate(45 14 14)"/><rect x="17" y="12" width="4" height="4" fill="#a86a3a" transform="rotate(45 19 14)"/></svg>',
};

export const ITEMS = {
  banana: { name: 'Banana', icon: ICON.banana },
  plate: { name: 'Empty plate', icon: ICON.plate },
  charcoal: { name: 'Dry charcoal', icon: ICON.charcoal },
  key: { name: 'Toolbox key', icon: ICON.key },
  matches: { name: 'Matches', icon: ICON.matches },
  skewers: { name: 'Skewers', icon: ICON.skewers },
  spoon: { name: 'Tasting spoon', icon: ICON.spoon },
  tastePlate: { name: 'Tasting plate', icon: ICON.tastePlate },
};

export function addItem(state, id) {
  if (!state.inv.includes(id)) state.inv.push(id);
}

export function removeItem(state, id) {
  state.inv = state.inv.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

// Rebuild the strip's slots from state.inv. onSelect fires on slot click.
export function renderInventory(state, slotsEl, emptyEl, onSelect) {
  slotsEl.innerHTML = '';
  emptyEl.hidden = state.inv.length > 0;
  for (const id of state.inv) {
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot' + (state.selected === id ? ' sel' : '');
    btn.innerHTML = `${item.icon}<span>${item.name}</span>`;
    btn.addEventListener('click', () => onSelect(id));
    slotsEl.appendChild(btn);
  }
}
