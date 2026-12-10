/**
 * Landing page music: "Patan Pulse", DMatrix's own theme song (public/sound/patan-pulse.mp3,
 * 96 kbps, streams as it plays, loops). Tap sounds tap0-6.mp3 (6 marimba notes, then a dhol hit)
 * were made by scripts/render-beat.py from FluidR3 GM soundfont samples (CC BY 3.0).
 *
 * Uses plain <audio> elements, not Web Audio: on iPhones that plays even with the silent switch on
 * and never interrupts the page's muted videos. Files load only after the first tap.
 */

const POOL = 2; // copies of each tap sound so quick taps can overlap

export class Beat {
  private loop: HTMLAudioElement | null = null;
  private taps: HTMLAudioElement[][] = [];
  private lastTap = 0;
  playing = false;

  /** Call from inside a tap handler (browsers only allow sound after a tap). */
  async start() {
    if (!this.loop) {
      const a = new Audio("/sound/patan-pulse.mp3");
      a.loop = true;
      a.preload = "auto";
      a.setAttribute("playsinline", "");
      a.volume = 1;
      this.loop = a;
      this.taps = Array.from({ length: 7 }, (_, i) =>
        Array.from({ length: POOL }, () => {
          const t = new Audio(`/sound/tap${i}.mp3`);
          t.preload = "auto";
          t.volume = i === 6 ? 0.55 : 0.3;
          return t;
        }),
      );
    }
    this.playing = true;
    await this.loop.play();
  }

  stop() {
    this.playing = false;
    this.loop?.pause();
  }

  private shot(i: number) {
    if (!this.playing) return;
    const now = performance.now();
    if (now - this.lastTap < 60) return; // no machine-gun taps
    this.lastTap = now;
    const set = this.taps[i];
    const a = set.find((x) => x.paused || x.ended) ?? set[0];
    try {
      a.currentTime = 0;
    } catch {}
    a.play().catch(() => {});
  }

  /** A marimba note for taps. */
  tap() {
    this.shot(Math.floor(Math.random() * 6));
  }

  /** A dhol hit for bigger taps (videos, cards). */
  hit() {
    this.shot(6);
  }
}
