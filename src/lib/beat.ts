/**
 * Landing page music: a short garba/Bollywood-style loop (dhol, bass, flute, strings, sitar)
 * pre-rendered to public/sound/beat.mp3 (scripts/render-beat.py), plus marimba and dhol tap sounds
 * in public/sound/taps.mp3. Instrument samples: FluidR3 GM soundfont (CC BY 3.0).
 * Played with Web Audio so the loop is seamless; files load only after the first tap.
 */

type AudioSessionNav = Navigator & { audioSession?: { type: string } };

const LOOP_SECONDS = 15.483877551020408; // 8 bars at 124 BPM
const TAP_SLOT = 0.7; // each tap sound is 0.7 s in the sprite: 6 marimba notes, then a dhol hit

export class Beat {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private loop: AudioBuffer | null = null;
  private taps: AudioBuffer | null = null;
  private src: AudioBufferSourceNode | null = null;
  private loading: Promise<void> | null = null;
  private lastTap = 0;
  playing = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    // iOS 16.4+: play even when the silent switch is on (the visitor tapped to start it).
    try {
      const nav = navigator as AudioSessionNav;
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {}
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    return ctx;
  }

  private load() {
    if (this.loading) return this.loading;
    const ctx = this.ctx!;
    const get = (url: string) =>
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => new Promise<AudioBuffer>((ok, bad) => ctx.decodeAudioData(b, ok, bad)));
    this.loading = Promise.all([get("/sound/beat.mp3"), get("/sound/taps.mp3")]).then(([l, t]) => {
      this.loop = l;
      this.taps = t;
    });
    this.loading.catch(() => (this.loading = null));
    return this.loading;
  }

  /** Call from inside a tap handler: unlocks audio right away, then plays once the file is in. */
  async start() {
    const ctx = this.ensure();
    // Older iOS only unlocks audio after something plays inside the tap: play one silent sample.
    try {
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, 22050);
      s.connect(ctx.destination);
      s.start(0);
    } catch {}
    const resumed = ctx.state === "running" ? Promise.resolve() : ctx.resume();
    this.playing = true;
    await Promise.all([this.load(), resumed]);
    if (!this.playing || this.src || !this.loop) return;
    const src = ctx.createBufferSource();
    src.buffer = this.loop;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = Math.min(LOOP_SECONDS, this.loop.duration);
    src.connect(this.master!);
    const now = ctx.currentTime;
    const g = this.master!.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(0.0001, now);
    g.linearRampToValueAtTime(0.9, now + 0.8);
    src.start(now + 0.02);
    this.src = src;
  }

  stop() {
    this.playing = false;
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const g = this.master!.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.0001, now + 0.3);
    const src = this.src;
    this.src = null;
    window.setTimeout(() => {
      try { src?.stop(); } catch {}
      if (!this.playing) ctx.suspend().catch(() => {});
    }, 350);
  }

  private shot(slot: number, gain: number) {
    if (!this.ctx || !this.playing || !this.taps) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTap < 0.06) return; // no machine-gun taps
    this.lastTap = now;
    const s = this.ctx.createBufferSource();
    s.buffer = this.taps;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    s.connect(g).connect(this.ctx.destination);
    s.start(now, slot * TAP_SLOT, TAP_SLOT - 0.02);
  }

  /** A marimba note for taps. */
  tap() {
    this.shot(Math.floor(Math.random() * 6), 0.35);
  }

  /** A dhol hit for bigger taps (videos, cards). */
  hit() {
    this.shot(6, 0.6);
  }
}
