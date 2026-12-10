"use client";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/media";
import { Icon } from "./icons";
import { cx } from "./ui";

/**
 * A muted looping clip that only downloads and plays while it is on screen (saves mobile data),
 * showing its poster until then. Falls back to a styled placeholder when there is no media.
 */
export function MediaTile({ media, label, className, eager }: { media?: Pick<Media, "src" | "video" | "poster">; label: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(!!eager);

  useEffect(() => {
    const v = ref.current;
    if (!v || !media?.video) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [media?.video, media?.src]);

  if (media?.src) {
    return media.video ? (
      <video
        ref={ref}
        src={near ? media.src : undefined}
        poster={media.poster}
        muted
        loop
        playsInline
        autoPlay={near}
        preload={near ? "auto" : "none"}
        aria-label={label}
        className={cx("size-full bg-[#1f1f23] object-cover", className)}
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- user-supplied media in /public
      <img src={media.src} alt={label} loading="lazy" className={cx("size-full object-cover", className)} />
    );
  }
  return (
    <div
      className={cx("flex size-full flex-col items-center justify-center gap-2 bg-[#1f1f23] text-center text-[13px] text-muted", className)}
      style={{ backgroundImage: "radial-gradient(circle at 30% 20%, rgba(245,184,0,0.10), transparent 60%)" }}
    >
      <span className="flex size-10 items-center justify-center rounded-full border border-line-2 text-gold">
        <Icon name={media?.video ? "play" : "plus"} size={18} />
      </span>
      <span className="px-3">{label}</span>
    </div>
  );
}

/** Hero clip: landscape on wider screens, portrait on phones. Only the one that fits is downloaded. */
export function HeroVideo({ wide, tall, label }: { wide: Media; tall: Media; label: string }) {
  const [pick, setPick] = useState<Media | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-aspect-ratio: 1/1)");
    const choose = () => setPick(mq.matches ? wide : tall);
    choose();
    mq.addEventListener("change", choose);
    return () => mq.removeEventListener("change", choose);
  }, [wide, tall]);
  return (
    <>
      {/* Posters show at once (server-rendered); the clip replaces them after load. */}
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet={wide.poster} />
        <img src={tall.poster} alt="" className="absolute inset-0 size-full object-cover" />
      </picture>
      {pick && (
        <video key={pick.src} src={pick.src} poster={pick.poster} autoPlay muted loop playsInline aria-label={label} className="absolute inset-0 size-full object-cover" />
      )}
    </>
  );
}
