"use client";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { useLang } from "@/lib/i18n";
import type { FeeState } from "@/lib/utils";
import { initials } from "@/lib/utils";
import { Icon } from "./icons";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section className={cx("flex min-w-0 flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5", className)} {...rest}>
      {children}
    </section>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-[17px] font-bold">{children}</h2>;
}

const btn = {
  primary: "bg-gold text-ink font-extrabold hover:bg-gold-2",
  secondary: "bg-panel text-white border border-line-2 font-bold hover:border-soft",
  wa: "bg-wa text-ink font-bold rounded-full",
  dark: "bg-ink text-white font-bold",
};
type BtnKind = keyof typeof btn;
const btnBase = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-[15px] transition-colors disabled:opacity-50";

export function Button({ kind = "secondary", className, ...rest }: { kind?: BtnKind } & ComponentProps<"button">) {
  return <button type="button" className={cx(btnBase, btn[kind], className)} {...rest} />;
}
export function ButtonLink({ kind = "secondary", className, ...rest }: { kind?: BtnKind } & ComponentProps<typeof Link>) {
  return <Link className={cx(btnBase, btn[kind], className)} {...rest} />;
}
export function ExtLink({ kind = "secondary", className, ...rest }: { kind?: BtnKind } & ComponentProps<"a">) {
  return <a target="_blank" rel="noopener noreferrer" className={cx(btnBase, btn[kind], className)} {...rest} />;
}
export function WaButton({ href, label, compact }: { href: string; label?: string; compact?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label ?? "WhatsApp"}
      className={cx("inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-wa px-3 text-[13px] font-bold text-ink", compact && "px-2.5")}
    >
      <Icon name="wa" size={15} strokeWidth={2.2} />
      {!compact && label && <span className="hidden sm:inline">{label}</span>}
    </a>
  );
}

export function Chip({ on, className, ...rest }: { on?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cx(
        "min-h-10 rounded-full border px-3.5 text-sm font-semibold",
        on ? "border-gold bg-gold text-ink" : "border-line-2 bg-ink text-white hover:border-soft",
        className,
      )}
      {...rest}
    />
  );
}

const badgeKinds = {
  late: "bg-[#3a1520] text-[#ff8fa3]",
  due: "bg-[#3b2a00] text-gold-2",
  paid: "bg-[#0f2e22] text-[#6ee7b7]",
  new: "bg-[#10253a] text-[#93c5fd]",
  off: "bg-[#27272a] text-muted",
};
export function Badge({ kind, children }: { kind: keyof typeof badgeKinds; children: ReactNode }) {
  return <span className={cx("whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold", badgeKinds[kind])}>{children}</span>;
}

export function FeeBadge({ state }: { state: FeeState }) {
  const { t, lang } = useLang();
  switch (state.kind) {
    case "paid":
      return <Badge kind="paid">{t("paid")}</Badge>;
    case "late":
      return <Badge kind="late">{state.days} {t("daysLate")}</Badge>;
    case "today":
      return <Badge kind="due">{t("dueToday")}</Badge>;
    case "upcoming":
      return <Badge kind="off">{lang === "gu" ? `${state.days} ${t("days")}માં` : `${t("dueIn")} ${state.days} ${t("days")}`}</Badge>;
    default:
      return <Badge kind="off">{t("inactive")}</Badge>;
  }
}

export function Avatar({ name, size = 40, gold, photo }: { name: string; size?: number; gold?: boolean; photo?: string }) {
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- signed URL from private storage
    return <img src={photo} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <div
      className={cx("flex shrink-0 items-center justify-center rounded-full font-bold", gold ? "bg-gold text-ink" : "bg-line text-white")}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );
}

export function Stat({ label, value, sub, highlight }: { label: string; value: string; sub: string; highlight?: boolean }) {
  return (
    <div className={cx("flex min-w-0 flex-col gap-1 rounded-2xl border p-4", highlight ? "border-gold bg-gold text-ink" : "border-line bg-panel")}>
      <p className={cx("text-[13px]", highlight ? "font-semibold" : "text-muted")}>{label}</p>
      <p className="font-display text-2xl font-extrabold md:text-[28px]">{value}</p>
      <p className={cx("text-xs", highlight ? "font-semibold" : "text-muted")}>{sub}</p>
    </div>
  );
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("flex min-w-0 flex-col gap-1.5 text-[13px] font-medium text-soft", className)}>
      {label}
      {children}
    </label>
  );
}
export const inputCls =
  "w-full min-h-12 rounded-xl border border-line-2 bg-ink px-3 text-[15px] text-white placeholder:text-zinc-500 focus:border-gold focus:outline-none";

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={cx("flex rounded-full border border-line-2 bg-panel p-[3px]", className)} role="group" aria-label="Language">
      {(["en", "gu"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cx("min-h-9 rounded-full px-3 text-[13px] font-bold", lang === l ? "bg-gold text-ink" : "text-white")}
        >
          {l === "en" ? "EN" : "ગુજ"}
        </button>
      ))}
    </div>
  );
}

/** The DMatrix logo on a transparent background. `size` is the height in pixels; width follows the logo's shape. */
export function Logo({ size = 48, className }: { size?: number; className?: string }) {
  const width = Math.round((size * 757) / 271);
  // eslint-disable-next-line @next/next/no-img-element -- small static logo, no optimisation needed
  return <img src="/logo-mark.png" alt="DMatrix Dance Academy" width={width} height={size} className={cx("shrink-0 object-contain", className)} style={{ width, height: size }} />;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-ink shadow-lg md:bottom-8">
      {message}
    </div>
  );
}
