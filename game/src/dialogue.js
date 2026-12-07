// Sate Senja 3D — dialogue: every spoken line, and the typewriter box that
// shows it. Pak Budi's lines change as Dina helps him: he remembers.

export const LINES = {
  opening: { who: 'Pak Budi', text: 'Dina! The judge comes at lantern-light. The plate is not ready.' },
  budiIdle: { who: 'Pak Budi', text: 'Charcoal damp, sauce jar empty, and Kiki has my spoon. Help, Dina.' },
  budiGrill: { who: 'Pak Budi', text: 'There it is — the smoke smells like festival night.' },
  budiMonkey: { who: 'Pak Budi', text: 'Kiki naps at last. Now the sauce, Dina — grind it while she dreams.' },
  budiPlate: { who: 'Pak Budi', text: "That is my daughter's plate. Take it to Ibu Ratna while it is hot." },
  sackDamp: { who: 'Dina', text: 'The charcoal is damp. The dry sack is under the cart.' },
  charcoalGot: { who: 'Dina', text: 'Dry charcoal, from under the cart. This will catch.' },
  sackEmpty: { who: 'Dina', text: 'Both sacks are spent. The grill eats well tonight.' },
  poleKey: { who: 'Dina', text: 'The toolbox key, hanging on the lantern pole. Of course.' },
  poleAgain: { who: 'Dina', text: 'The pole holds the lanterns now. The key is in my pocket.' },
  poleNoKey: { who: 'Dina', text: 'Lanterns, ready to light. Something small and gold hangs from the hook.' },
  boxLocked: { who: 'Dina', text: 'Locked. The key must be somewhere around the square.' },
  boxOpen: { who: 'Dina', text: 'Matches and skewers, right where Father left them.' },
  boxEmpty: { who: 'Dina', text: 'Empty now. The matches are spent, the skewers are mine.' },
  grillCold: { who: 'Dina', text: 'The grill is cold and empty. It needs charcoal first.' },
  grillNoMatch: { who: 'Dina', text: 'Charcoal in, but no spark. I need matches.' },
  grillLit: { who: 'Dina', text: 'The charcoal catches. It smells like festival night.' },
  grillHot: { who: 'Dina', text: 'The coals glow. The satay will sing on these.' },
  monkeyGuard: { who: 'Dina', text: 'Kiki guards the tasting spoon. She wants something sweet.' },
  monkeyFed: { who: 'Pak Budi', text: 'Ha! The thief trades her prize for a banana. Even monkeys pay their debts.' },
  monkeyAsleep: { who: 'Dina', text: 'Kiki dreams of bananas. She will steal no more tonight.' },
  mortarFetch: { who: 'Dina', text: 'Peanuts and pestle, from the crate by the tree. Now to grind.' },
  mortarGrind: { who: 'Dina', text: 'The mortar sings. Peanut sauce, thick and sweet.' },
  mortarDone: { who: 'Dina', text: 'The sauce is ready. Thick, sweet, and smelling of roasted peanuts.' },
  jarNoSauce: { who: 'Dina', text: 'The sauce jar is empty. Grind the peanuts in the mortar first.' },
  jarNoSkewer: { who: 'Dina', text: 'Sauce, yes — but no skewers yet. The toolbox holds them.' },
  jarNoSpoon: { who: 'Dina', text: 'Sauce and skewers, but no spoon. Kiki has it.' },
  jarPlate: { who: 'Pak Budi', text: "That is my daughter's plate. Take it to Ibu Ratna while it is hot." },
  judgeWaiting: { who: 'Ibu Ratna', text: 'One tasting plate, child. My lantern-light round starts when I have tasted.' },
  judgeWin: { who: 'Ibu Ratna', text: 'Ah — the satay of the festival. The lanterns may light now.' },
  judgeWon: { who: 'Ibu Ratna', text: 'Best satay in the square. Tell your father the judge is happy.' },
  bananaWrong: { who: 'Dina', text: 'A banana on that? Kiki would laugh. I would laugh too.' },
  plateWrong: { who: 'Dina', text: 'The empty plate is for the tasting, not for that.' },
  charcoalWrong: { who: 'Dina', text: 'Charcoal belongs in the grill, nowhere else.' },
  keyWrong: { who: 'Dina', text: 'This key opens one thing: the toolbox.' },
  matchesWrong: { who: 'Dina', text: 'No fire there. Matches are for the grill only.' },
  skewersWrong: { who: 'Dina', text: 'The skewers go on the plate, not there.' },
  spoonWrong: { who: 'Dina', text: 'The tasting spoon has one job, and it is not that.' },
  tasteWrong: { who: 'Dina', text: 'This plate is for Ibu Ratna, hot and whole.' },
};

// The dialogue box: typewriter text, one line at a time, rendered as DOM.
export class Dialogue {
  constructor(whoEl, textEl) {
    this.whoEl = whoEl;
    this.textEl = textEl;
    this.who = '';
    this.full = '';
    this.shown = 0;
    this.active = false;
  }

  say(line) {
    this.who = line.who;
    this.full = line.text;
    this.shown = 0;
    this.active = true;
    this.whoEl.textContent = line.who;
    this.textEl.textContent = '';
  }

  // Instant full text (used by screenshot staging).
  sayFull(line) {
    this.say(line);
    this.shown = this.full.length;
    this.textEl.textContent = this.full;
  }

  update(dt) {
    if (!this.active || this.shown >= this.full.length) return;
    // ~48 characters per second: fast enough to never feel like waiting.
    this.shown = Math.min(this.full.length, this.shown + dt * 48);
    this.textEl.textContent = this.full.slice(0, Math.floor(this.shown));
  }

  get done() {
    return this.active && this.shown >= this.full.length;
  }

  get text() {
    return this.full.slice(0, Math.floor(this.shown));
  }
}
