// Lantern Duel — synthesized sound. One clear job: every beep, thud and
// pluck is made here with WebAudio oscillators, no audio files, no network.

const AudioSys = {
  ctx: null,
  musicOn: false,
  musicTimer: 0,
  musicStep: 0,

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, dur, type, vol, slideTo, delay) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },

  noise(dur, vol, lowpass) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = lowpass || 1200;
    const gain = ctx.createGain();
    gain.gain.value = vol || 0.2;
    src.connect(filt).connect(gain).connect(ctx.destination);
    src.start();
  },

  punch() { this.noise(0.09, 0.35, 900); this.tone(140, 0.1, 'square', 0.18, 60); },
  kick() { this.noise(0.14, 0.4, 600); this.tone(95, 0.16, 'square', 0.22, 45); },
  block() { this.tone(880, 0.07, 'triangle', 0.16, 660); this.tone(1320, 0.05, 'sine', 0.08); },
  whiff() { this.noise(0.08, 0.1, 2400); },
  bolt() { this.tone(520, 0.28, 'sawtooth', 0.1, 1400); this.noise(0.22, 0.12, 3200); },
  jump() { this.tone(300, 0.12, 'sine', 0.1, 520); },
  bell() { this.tone(1244, 0.5, 'sine', 0.22); this.tone(1866, 0.4, 'sine', 0.1, null, 0.02); },
  ko() { this.noise(0.5, 0.5, 400); this.tone(70, 0.6, 'sine', 0.3, 30); },
  ui() { this.tone(660, 0.07, 'triangle', 0.12, 880); },
  roundWin() { this.tone(523, 0.14, 'triangle', 0.16); this.tone(659, 0.14, 'triangle', 0.16, null, 0.13); this.tone(784, 0.3, 'triangle', 0.18, null, 0.26); },

  // A slow pentatonic pluck loop over a soft drone; started on first input.
  startMusic() {
    if (this.musicOn || !this.ensure()) return;
    this.musicOn = true;
    const drone = this.ctx.createOscillator();
    const drone2 = this.ctx.createOscillator();
    const dg = this.ctx.createGain();
    drone.type = 'sine'; drone.frequency.value = 110;
    drone2.type = 'sine'; drone2.frequency.value = 164.8;
    dg.gain.value = 0.035;
    drone.connect(dg); drone2.connect(dg); dg.connect(this.ctx.destination);
    drone.start(); drone2.start();
  },

  musicTick() {
    if (!this.musicOn) return;
    this.musicTimer++;
    if (this.musicTimer % 24 !== 0) return; // one pluck every ~24 frames
    const scale = [220, 261.6, 293.7, 329.6, 392, 440, 523.3];
    const note = scale[this.musicStep % scale.length];
    this.musicStep += (this.musicStep % 3 === 0) ? 2 : 1;
    this.tone(note, 0.5, 'triangle', 0.05);
    if (this.musicStep % 8 === 0) this.tone(note / 2, 0.8, 'sine', 0.05);
  },
};
