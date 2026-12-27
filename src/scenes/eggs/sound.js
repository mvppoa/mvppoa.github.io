// Short, quiet sounds, made here and not loaded. They only play after a key press or a tap.
let audio;
function tone(type, from, to, seconds, { at = 0, gain = 0.05, low = 0 } = {}) {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.05, seconds / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    let end = o;
    if (low) { const f = audio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low; o.connect(f); end = f; }
    end.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + seconds + 0.05);
  } catch { /* no sound here */ }
}
export const moo = (pitch = 1) => { tone('sawtooth', 150 * pitch, 190 * pitch, 0.18, { low: 700 }); tone('sawtooth', 190 * pitch, 105 * pitch, 0.6, { at: 0.16, low: 560 }); };
export const arrive = () => [220, 330, 294, 440].forEach((f, i) => tone('triangle', f, f * 1.02, 0.14, { at: i * 0.12 }));
export const charge = () => tone('sine', 110, 660, 0.95, { gain: 0.06 });
export const beam = () => { tone('sawtooth', 900, 140, 0.8, { low: 1800 }); tone('triangle', 90, 50, 0.8, { gain: 0.08 }); };
export const leave = () => [440, 392, 523, 784].forEach((f, i) => tone('sine', f, f * 1.5, 0.2, { at: i * 0.09 }));
