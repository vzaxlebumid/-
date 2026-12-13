// Synthesized SFX (WebAudio). Context is created only after the first user gesture.
const Sfx = (() => {
  let ctx = null, master = null, vol = +(localStorage.getItem('el_vol') ?? 0.4), muted = localStorage.getItem('el_mute') === '1', last = {};
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination); apply(); musicStart();
  }
  function apply() { if (master) master.gain.value = muted ? 0 : vol * 0.5; mApply(); }
  function tone(f, t0, dur, type = 'square', g = 0.15, f2) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, ctx.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, ctx.currentTime + t0 + dur);
    e.gain.setValueAtTime(g, ctx.currentTime + t0); e.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t0 + dur);
    o.connect(e); e.connect(master); o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.02);
  }
  function noise(dur, g = 0.08) {
    const n = ctx.sampleRate * dur, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 2500; e.gain.value = g; s.buffer = b; s.connect(f); f.connect(e); e.connect(master); s.start();
  }
  const bank = {
    hover: () => tone(880, 0, 0.04, 'square', 0.04),
    click: () => { tone(220, 0, 0.06, 'square', 0.12, 110); noise(0.03, 0.05); },
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18, 'triangle', 0.18)),
    bad: () => tone(160, 0, 0.3, 'sawtooth', 0.09, 90),
    ach: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.2, 'square', 0.1)),
    trans: () => tone(200, 0, 0.25, 'sine', 0.1, 600),
    move: () => tone(300 + Math.random() * 60, 0, 0.03, 'sine', 0.05),
    zap: () => noise(0.08, 0.04),
    blind: () => [0, 1, 2, 3, 4, 5].forEach(i => tone(380 + i * 70, i * 0.045, 0.05, 'square', 0.06)),
    crt: () => { tone(1000, 0, 0.28, 'square', 0.07, 90); noise(0.1, 0.03); },
    pulse: () => { tone(110, 0, 0.4, 'sine', 0.22, 720); noise(0.15, 0.03); },
    dis: () => { for (let i = 0; i < 8; i++) tone(500 + Math.random() * 900, i * 0.04, 0.03, 'square', 0.04); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.2, 'triangle', 0.18)),
  };
  function play(n, throttle = 0) {
    if (!ctx || muted) return;
    const t = performance.now(); if (throttle && t - (last[n] || 0) < throttle) return; last[n] = t; bank[n]();
  }
  // ---- Generative ambient music: slow pad + minor-pentatonic arpeggio with echo ----
  let mg, mbus, mOn = localStorage.getItem('el_music') !== '0', mVol = +(localStorage.getItem('el_mvol') ?? 0.4), mTimer, mStep = 0, mood = { root: 196, bpm: 62 };
  const MOODS = { menu: { root: 196, bpm: 62 }, theory: { root: 220, bpm: 56 }, lab: { root: 174.6, bpm: 70 }, practice: { root: 233.1, bpm: 78 }, ach: { root: 196, bpm: 62 } }, PENT = [0, 3, 5, 7, 10], PROG = [0, -4, -2, -5];
  function mApply() { if (mg) mg.gain.value = (muted || !mOn) ? 0 : mVol * 0.3; }
  function mnote(f, t, d, g, type) { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + 0.04); e.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(e); e.connect(mbus); o.start(t); o.stop(t + d + 0.05); }
  function musicTick() {
    if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime + 0.05, beat = 60 / mood.bpm;
    if (mStep % 8 === 0) { const r = mood.root * Math.pow(2, PROG[(mStep / 8 | 0) % 4] / 12); mnote(r / 2, t, beat * 8, 0.5, 'sine'); mnote(r, t, beat * 8, 0.18, 'triangle'); }
    if (Math.random() < 0.7) { const n = PENT[Math.random() * 5 | 0] + (Math.random() < 0.3 ? 12 : 0); mnote(mood.root * 2 * Math.pow(2, n / 12), t, beat * 1.5, 0.22, 'triangle'); }
    mStep++;
  }
  function schedule() { clearInterval(mTimer); mTimer = setInterval(musicTick, 30000 / mood.bpm); }
  function musicStart() {
    mg = ctx.createGain(); mg.connect(ctx.destination); mbus = ctx.createGain(); mbus.connect(mg);
    const d = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = 0.42; fb.gain.value = 0.4; lp.type = 'lowpass'; lp.frequency.value = 1800;
    mbus.connect(lp); lp.connect(d); d.connect(fb); fb.connect(lp); d.connect(mg); mApply(); schedule();
  }
  function setMood(n) { mood = MOODS[n] || mood; if (mg) schedule(); }
  function toggleMusic() { mOn = !mOn; localStorage.setItem('el_music', mOn ? '1' : '0'); mApply(); return mOn; }
  function setMusicVol(v) { mVol = v; localStorage.setItem('el_mvol', v); mApply(); }
  return {
    init, play, setMood, toggleMusic, setMusicVol, get musicOn() { return mOn }, get musicVol() { return mVol },
    setVol(v) { vol = v; localStorage.setItem('el_vol', v); apply(); },
    toggleMute() { muted = !muted; localStorage.setItem('el_mute', muted ? '1' : '0'); apply(); return muted; },
    get muted() { return muted }, get vol() { return vol }
  };
})();
