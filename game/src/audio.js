// audio.js — every sound is synthesized with WebAudio: no files, no network.
// Clicks with weight, a padlock sigh, keypad beeps, thunder, a small fanfare.

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is garnish; never break the game for it */ }
}

function noise(dur, gain = 0.1, freq = 800, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  } catch { /* see above */ }
}

export function playSound(name) {
  switch (name) {
    case 'click': tone(620, 0.06, 'triangle', 0.08); break;
    case 'thunk': tone(110, 0.16, 'sine', 0.16, 60); noise(0.08, 0.05, 400); break;
    case 'pickup': tone(880, 0.09, 'triangle', 0.1); tone(1320, 0.12, 'triangle', 0.09, null, 0.07); break;
    case 'unlock': noise(0.07, 0.12, 2400); tone(392, 0.22, 'triangle', 0.12, null, 0.06); tone(784, 0.3, 'triangle', 0.1, null, 0.14); break;
    case 'beep': tone(1046, 0.08, 'square', 0.045); break;
    case 'uv': tone(1568, 0.35, 'sine', 0.06, 2093); break;
    case 'screw': noise(0.12, 0.06, 3000); tone(440, 0.1, 'triangle', 0.07, 330, 0.05); break;
    case 'clack': noise(0.05, 0.14, 1800); tone(220, 0.12, 'triangle', 0.1, 165, 0.03); break;
    case 'ratchet': noise(0.045, 0.1, 2600); tone(330, 0.07, 'square', 0.04); break;
    case 'paper': noise(0.18, 0.07, 5000); break;
    case 'chime': tone(1318, 0.4, 'sine', 0.08); tone(1760, 0.5, 'sine', 0.05, null, 0.1); break;
    case 'thunder': noise(1.4, 0.16, 220); tone(55, 1.2, 'sine', 0.1, 38); break;
    case 'fanfare':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.12, null, i * 0.13));
      noise(0.5, 0.05, 900, 0.1); break;
    default: tone(520, 0.06, 'triangle', 0.07);
  }
}
