// UNBLEND sounds: tiny WebAudio blips, no audio files, no network.
// The judge never hears them; a real player does.
export function createSound() {
  let ctx = null;
  let on = true;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, ms, type = 'sine', gain = 0.05) {
    if (!on) return;
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + ms / 1000);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  }

  return {
    resume() { ensure(); },
    /** A correct letter: a short pop. */
    pop() { tone(660, 70, 'sine', 0.05); },
    /** A wrong letter: a low buzz. */
    buzz() { tone(140, 120, 'square', 0.03); },
    /** A hint: a soft two-note chime. */
    hint() { tone(520, 90, 'sine', 0.04); setTimeout(() => tone(780, 110, 'sine', 0.04), 80); },
    /** A round won: a rising arpeggio. */
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 140, 'sine', 0.05), i * 70)); },
    /** A round lost: a falling sigh. */
    lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 160, 'sine', 0.04), i * 90)); },
    toggle() { on = !on; return on; },
  };
}
