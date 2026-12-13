// Procedural WebAudio bleeps — no external files, created on first input.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    const gain = ac.createGain();
    gain.gain.value = vol || 0.14;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    castWhoosh() { noiseBurst(0.28, 0.08, 1600); tone(320, 0.22, 'sine', 0.05, 640); },
    splash() { noiseBurst(0.32, 0.16, 800); tone(210, 0.18, 'sine', 0.07, 90); },
    biteDing() { tone(1180, 0.16, 'triangle', 0.16); tone(1560, 0.22, 'triangle', 0.12, null, 0.07); },
    strike() { tone(520, 0.12, 'square', 0.06, 880); },
    reelTick() { tone(1900, 0.03, 'square', 0.025); },
    surgeWarn() { tone(740, 0.14, 'sawtooth', 0.07, 980); },
    snap() { noiseBurst(0.16, 0.2, 2600); tone(900, 0.25, 'sawtooth', 0.1, 160); },
    escape() { tone(480, 0.3, 'sine', 0.1, 190); noiseBurst(0.25, 0.08, 700); },
    coin() { tone(1320, 0.1, 'triangle', 0.12); tone(1760, 0.16, 'triangle', 0.1, null, 0.06); },
    catchFanfare(big) {
      const notes = big ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.24, 'triangle', 0.13, null, i * 0.09));
    },
    buy() { tone(880, 0.09, 'triangle', 0.1); tone(1174, 0.14, 'triangle', 0.1, null, 0.06); },
    denied() { tone(220, 0.18, 'square', 0.06, 180); },
  };
}
