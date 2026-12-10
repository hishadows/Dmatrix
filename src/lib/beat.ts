/**
 * A tiny garba-style groove made live with the Web Audio API: no audio files to download.
 * Dhol (low + high), dandiya clicks, a shaker and a plucky pentatonic tune.
 * Only ever started from a user tap, as mobile browsers require.
 */

type AudioSessionNav = Navigator & { audioSession?: { type: string } };

const BPM = 116;
const STEP = 60 / BPM / 4; // 16th notes
const LOOKAHEAD = 0.12;

// C major pentatonic (Sa Re Ga Pa Dha), two octaves.
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
// 4-bar tune: scale index per 8th note, -1 = rest.
const TUNE = [
  [5, -1, 4, 5, 7, -1, 5, 4],
  [3, -1, 4, 3, 2, -1, 0, -1],
  [5, -1, 7, 8, 7, -1, 5, 4],
  [3, 4, 5, -1, 3, -1, -1, -1],
];
const DHOL_LOW = [0, 3, 8, 11];
const DHOL_HIGH = [6, 14];
const DANDIYA = [4, 12];

export class Beat {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  playing = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    // iOS 16.4+: "playback" lets the music play even when the phone's silent switch is on
    // (the visitor tapped to start it). The default would mute it in silent mode.
    try {
      const nav = navigator as AudioSessionNav;
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {}
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp).connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.ctx = ctx;
    this.master = master;
    this.noise = buf;
    return ctx;
  }

  /** Call from inside a tap handler. Everything that unlocks audio happens synchronously here. */
  start() {
    const ctx = this.ensure();
    // Older iOS only unlocks audio after something plays inside the tap: play one silent sample.
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch {}
    const resumed = ctx.state === "running" ? Promise.resolve() : ctx.resume();
    if (!this.playing) {
      this.playing = true;
      this.step = 0;
      this.nextTime = ctx.currentTime + 0.06;
      const g = this.master!.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(0.0001, ctx.currentTime);
      g.linearRampToValueAtTime(1, ctx.currentTime + 0.6);
      this.timer = window.setInterval(() => this.schedule(), 25);
    }
    // When the context really starts, restart the clock so the first notes aren't in the past.
    resumed.then(() => {
      if (this.playing && this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    }).catch(() => {});
  }

  stop() {
    if (!this.ctx || !this.playing) return;
    this.playing = false;
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
    window.setTimeout(() => {
      if (!this.playing) ctx.suspend().catch(() => {});
    }, 300);
  }

  /** A short marimba-like note for taps. Works while the beat plays. */
  tap(index?: number) {
    if (!this.ctx || !this.playing) return;
    const n = index ?? Math.floor(Math.random() * 5) + 5;
    this.pluck(this.ctx.currentTime + 0.005, SCALE[n % SCALE.length] * 2, 0.22, "sine", 0.35);
  }

  /** A dhol hit for bigger taps (videos, cards). */
  hit() {
    if (!this.ctx || !this.playing) return;
    const t = this.ctx.currentTime + 0.005;
    this.dholLow(t, 0.9);
    this.dholHigh(t + STEP, 0.6);
  }

  private schedule() {
    const ctx = this.ctx!;
    if (ctx.state !== "running") return;
    if (this.nextTime < ctx.currentTime - 0.2) this.nextTime = ctx.currentTime + 0.05; // skip after a stall
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.play(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step = (this.step + 1) % 64;
    }
  }

  private play(step: number, t: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16);
    if (DHOL_LOW.includes(s)) this.dholLow(t, s === 0 ? 1 : 0.75);
    if (DHOL_HIGH.includes(s)) this.dholHigh(t, 0.8);
    if (bar === 3 && s >= 12) this.dholHigh(t, 0.5 + (s - 12) * 0.12); // little fill
    if (DANDIYA.includes(s)) this.click(t, 0.5);
    if (s % 2 === 1) this.shaker(t, s % 4 === 3 ? 0.16 : 0.09);
    if (s % 2 === 0) {
      const note = TUNE[bar][s / 2];
      if (note >= 0) this.pluck(t, SCALE[note], 0.32, "triangle", 0.22);
    }
    if (s === 0) this.pluck(t, SCALE[bar % 2 ? 3 : 0] / 2, 1.6, "sine", 0.18); // bass drone
  }

  private env(t: number, peak: number, dur: number) {
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.master!);
    return g;
  }

  private dholLow(t: number, v: number) {
    const o = this.ctx!.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.22);
    o.connect(this.env(t, 0.9 * v, 0.32));
    o.start(t);
    o.stop(t + 0.35);
  }

  private dholHigh(t: number, v: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.08);
    o.connect(this.env(t, 0.35 * v, 0.14));
    o.start(t);
    o.stop(t + 0.16);
    this.noiseBurst(t, 1800, "bandpass", 0.25 * v, 0.06);
  }

  private click(t: number, v: number) {
    this.noiseBurst(t, 3200, "highpass", 0.4 * v, 0.03);
    const o = this.ctx!.createOscillator();
    o.type = "square";
    o.frequency.value = 1750;
    o.connect(this.env(t, 0.06 * v, 0.03));
    o.start(t);
    o.stop(t + 0.04);
  }

  private shaker(t: number, v: number) {
    this.noiseBurst(t, 7000, "highpass", v, 0.045);
  }

  private noiseBurst(t: number, freq: number, type: BiquadFilterType, v: number, dur: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    src.connect(f).connect(this.env(t, v, dur));
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  private pluck(t: number, freq: number, dur: number, type: OscillatorType, v: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(freq * 6, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
    o.connect(f).connect(this.env(t, v, dur));
    o.start(t);
    o.stop(t + dur + 0.02);
  }
}
