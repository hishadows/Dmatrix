import type { Media } from "@/lib/media";
import { Icon } from "./icons";
import { cx } from "./ui";

/** Shows a photo or muted looping video; falls back to a styled placeholder until media is added. */
export function MediaTile({ media, label, className }: { media?: Pick<Media, "src" | "video">; label: string; className?: string }) {
  if (media?.src) {
    return media.video ? (
      <video src={media.src} autoPlay muted loop playsInline aria-label={label} className={cx("size-full object-cover", className)} />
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
