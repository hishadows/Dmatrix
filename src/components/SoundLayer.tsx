"use client";
import { useEffect, useRef, useState } from "react";
import { Beat } from "@/lib/beat";
import { cx } from "./ui";

const KEY = "dm-sound";

/** Give any on-screen video that got paused a nudge to keep playing (phones can pause them when sound starts). */
function nudgeVideos() {
  for (const delay of [250, 1200]) {
    window.setTimeout(() => {
      document.querySelectorAll("video").forEach((v) => {
        const r = v.getBoundingClientRect();
        if (v.paused && v.currentSrc && r.bottom > 0 && r.top < window.innerHeight) v.play().catch(() => {});
      });
    }, delay);
  }
}

/**
 * Playful sound for the public landing page: a floating "Play the beat" button, a garba groove,
 * and little notes on every tap while the music is on. Off until the visitor taps (mobile rules);
 * the choice is remembered, and it pauses when the tab is hidden.
 */
export function SoundLayer({ gu }: { gu: boolean }) {
  const beat = useRef<Beat | null>(null);
  const [on, setOn] = useState(false);
  const [wantsOn, setWantsOn] = useState(false); // remembered "on": starts at the first tap anywhere

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved choice once on mount
    if (localStorage.getItem(KEY) === "on") setWantsOn(true);
  }, []);

  // Remembered "on": browsers still need a tap, so start on the first one anywhere on the page.
  useEffect(() => {
    if (!wantsOn || on) return;
    const go = () => {
      beat.current ??= new Beat();
      beat.current.start().catch(() => {});
      setOn(true);
      nudgeVideos();
    };
    // iPhones only unlock audio on a finished tap (touchend/click), not on touch start.
    const opts = { once: true } as const;
    window.addEventListener("touchend", go, opts);
    window.addEventListener("click", go, opts);
    return () => {
      window.removeEventListener("touchend", go);
      window.removeEventListener("click", go);
    };
  }, [wantsOn, on]);

  // Tap notes while the beat plays: a dhol hit on videos and cards, a little note on anything else.
  useEffect(() => {
    if (!on) return;
    const tap = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || el.closest("[data-sound-toggle]")) return;
      if (el.closest("video, article, figure, [data-media]")) beat.current?.hit();
      else beat.current?.tap();
    };
    window.addEventListener("pointerdown", tap);
    return () => window.removeEventListener("pointerdown", tap);
  }, [on]);

  // Pause when the page is hidden (phone locked, tab switched), resume when back.
  useEffect(() => {
    if (!on) return;
    const vis = () => {
      if (document.hidden) beat.current?.stop();
      else beat.current?.start().catch(() => {});
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [on]);

  useEffect(() => () => beat.current?.stop(), []);

  const toggle = () => {
    beat.current ??= new Beat();
    if (on) {
      beat.current.stop();
      nudgeVideos();
      setOn(false);
      setWantsOn(false);
      try { localStorage.setItem(KEY, "off"); } catch {}
    } else {
      beat.current.start().catch(() => {});
      setOn(true);
      nudgeVideos();
      setWantsOn(true);
      try { localStorage.setItem(KEY, "on"); } catch {}
    }
  };

  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (on || wantsOn) return;
    const a = window.setTimeout(() => setHint(true), 2500);
    const b = window.setTimeout(() => setHint(false), 9000);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [on, wantsOn]);

  const label = on ? (gu ? "સંગીત બંધ કરો" : "Turn music off") : gu ? "સંગીત ચાલુ કરો" : "Play the beat";
  return (
    <>
    {hint && !on && !wantsOn && (
      <span aria-hidden className="beat-hint pointer-events-none fixed bottom-[calc(max(14px,env(safe-area-inset-bottom))+58px)] right-3 z-50 rounded-xl bg-gold px-3 py-2 text-[13px] font-extrabold text-on-gold shadow-lg md:hidden">
        {gu ? "સંગીત માટે ટેપ કરો 🎶" : "Tap for music 🎶"}
        <span className="absolute -bottom-1.5 right-5 size-3 rotate-45 bg-gold" />
      </span>
    )}
    <button
      type="button"
      data-sound-toggle
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      className={cx(
        "fixed z-50 flex items-center justify-center gap-2 border font-extrabold shadow-lg backdrop-blur",
        // Phone: a square button at the right end of the bottom contact bar.
        "bottom-[max(14px,env(safe-area-inset-bottom))] right-3 size-12 rounded-xl",
        // Desktop: a labelled pill, bottom left.
        "md:bottom-6 md:left-6 md:right-auto md:h-auto md:w-auto md:rounded-full md:px-4 md:py-3 md:text-[14px]",
        on ? "border-gold bg-gold text-on-gold" : "beat-nudge border-gold/70 bg-panel text-gold",
      )}
    >
      {!on && <span className="text-[20px] leading-none md:hidden" aria-hidden>♪</span>}
      <span className={cx("h-4 items-end gap-[3px]", on ? "flex" : "hidden md:flex")} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cx("w-[3px] rounded-full bg-current", on ? "beat-bar" : "beat-idle")} style={{ animationDelay: `${i * 0.13}s`, height: on ? undefined : [6, 11, 8, 13][i] }} />
        ))}
      </span>
      <span className="hidden md:inline">{on ? (gu ? "સંગીત ચાલુ" : "Music on") : gu ? "બીટ વગાડો" : "Play the beat"}</span>
    </button>
    </>
  );
}
