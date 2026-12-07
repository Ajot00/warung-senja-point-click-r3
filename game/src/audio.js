// Sate Senja 3D — sound: WebAudio synth only, no audio files, no network.
// Every sound is a few oscillators; the mute button silences them all.

let audioCtx = null;

function ctxFor(state) {
  if (state.muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function note(c, freq, dur, type, vol, delay = 0, glide = null) {
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSound(state, name) {
  const c = ctxFor(state);
  if (!c) return;
  try {
    if (name === 'blip') {
      note(c, 700, 0.08, 'sine', 0.12);
    } else if (name === 'sizzle') {
      // Grill catching: a low roar rising into a bright crackle.
      note(c, 200, 0.55, 'sawtooth', 0.05, 0, 55);
      note(c, 460, 0.45, 'sine', 0.09, 0.06, 920);
      note(c, 1200, 0.2, 'triangle', 0.05, 0.3, 1800);
    } else if (name === 'chatter') {
      // Kiki's happy monkey chatter: quick high hops.
      note(c, 880, 0.09, 'sine', 0.11);
      note(c, 1100, 0.09, 'sine', 0.11, 0.1);
      note(c, 990, 0.14, 'sine', 0.11, 0.2);
      note(c, 130, 0.45, 'triangle', 0.07, 0, 95);
    } else if (name === 'jingle') {
      [523, 659, 784, 1047].forEach((f, i) => note(c, f, 0.35, 'triangle', 0.14, i * 0.13));
      note(c, 262, 0.9, 'sine', 0.06, 0);
    } else if (name === 'step') {
      note(c, 170, 0.05, 'triangle', 0.04);
    }
  } catch {
    // Sound is garnish; a failed blip never stops the game.
  }
}
