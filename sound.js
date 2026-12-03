/* Dźwięki generowane w przeglądarce (Web Audio), bez plików */
const Sound = (function () {
  let ctx = null, master = null, noiseBuf = null, enabled = true;

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // iOS: dźwięk można włączyć dopiero po dotknięciu ekranu
  function unlock() {
    const c = init();
    if (c && c.state === 'suspended') c.resume();
    if (c && !unlock.done) { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(master); s.start(0); unlock.done = true; }
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));

  function tone(freq, t, dur, type = 'sine', vol = 0.15, glide) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, ftype, f1, f2, vol, attack = 0.008, q = 0.9) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  const SFX = {
    click: t => { tone(1700, t, 0.035, 'sine', 0.07); tone(850, t, 0.05, 'sine', 0.05); },
    ok: t => { tone(784, t, 0.14, 'sine', 0.13); tone(1047, t + 0.08, 0.16, 'sine', 0.13); tone(1319, t + 0.16, 0.32, 'sine', 0.14); tone(2637, t + 0.16, 0.2, 'sine', 0.03); },
    bad: t => { tone(330, t, 0.2, 'triangle', 0.14, 260); tone(262, t + 0.15, 0.32, 'triangle', 0.13, 196); },
    deal: t => { noise(t, 0.16, 'bandpass', 1400, 650, 0.07, 0.035, 0.6); tone(190, t + 0.11, 0.07, 'sine', 0.025); },
    flip: t => { noise(t, 0.07, 'bandpass', 1800, 1100, 0.045, 0.012, 0.7); tone(880, t + 0.01, 0.06, 'sine', 0.022, 660); },
    chip: t => { for (let i = 0; i < 3; i++) { const tt = t + i * 0.055 + Math.random() * 0.02; tone(2300 + Math.random() * 700, tt, 0.09, 'sine', 0.07); tone(3500 + Math.random() * 900, tt, 0.06, 'sine', 0.04); } },
    cash: t => { for (let i = 0; i < 7; i++) { const tt = t + i * 0.045 + Math.random() * 0.02; tone(2200 + Math.random() * 1200, tt, 0.12, 'sine', 0.06); } SFX.ok(t + 0.3); },
    fold: t => { noise(t, 0.14, 'lowpass', 1200, 400, 0.12); }
  };

  function play(name, delay = 0) {
    if (!enabled) return;
    const c = init();
    if (!c || !SFX[name]) return;
    if (c.state === 'suspended') c.resume();
    try { SFX[name](c.currentTime + 0.01 + delay); } catch (e) { }
  }
  function many(name, n, step, start = 0) { for (let k = 0; k < n; k++) play(name, start + k * step); }

  return { play, many, setEnabled: v => { enabled = !!v; }, isEnabled: () => enabled };
})();
