"use client";
import { Icon } from "@/components/icons";
import { useLang } from "@/lib/i18n";
import { messageLink, type MessageKind } from "@/lib/messages";
import { useStore } from "@/lib/store";
import type { Student } from "@/lib/types";

/** Colour, icon and label for each quick WhatsApp message. */
export const MESSAGE_KINDS: { kind: MessageKind; icon: "rupee" | "megaphone" | "sparkle"; color: string; en: string; gu: string; hintEn: string; hintGu: string }[] = [
  { kind: "fee", icon: "rupee", color: "#f5b800", en: "Fee reminder", gu: "ફી યાદ", hintEn: "Amount, month and pay link", hintGu: "રકમ, મહિનો અને પે લિંક" },
  { kind: "update", icon: "megaphone", color: "#38bdf8", en: "Batch update", gu: "બેચ અપડેટ", hintEn: "Time change, holiday, class off", hintGu: "સમય બદલાયો, રજા, ક્લાસ બંધ" },
  { kind: "newBatch", icon: "sparkle", color: "#e879f9", en: "New batch", gu: "નવી બેચ", hintEn: "Announce it, with the join link", hintGu: "જાહેરાત, જોડાવાની લિંક સાથે" },
];

export function MessageIcon({ icon, color, size = 40 }: { icon: (typeof MESSAGE_KINDS)[number]["icon"]; color: string; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: `${color}22`, color }}>
      <Icon name={icon} size={size * 0.5} strokeWidth={2.2} />
    </span>
  );
}

/** Three tidy buttons that open WhatsApp with a ready message for this student. */
export function QuickMessages({ student, month, only }: { student: Student; month?: string; only?: MessageKind[] }) {
  const { lang } = useLang();
  const { db } = useStore();
  const gu = lang === "gu";
  const kinds = only ? MESSAGE_KINDS.filter((k) => only.includes(k.kind)) : MESSAGE_KINDS;
  return (
    <div className="grid grid-cols-3 gap-2">
      {kinds.map((k) => (
        <a
          key={k.kind}
          href={messageLink(db, student, lang, k.kind, month)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-ink px-2 py-3 text-center transition-colors hover:border-line-2"
        >
          <MessageIcon icon={k.icon} color={k.color} />
          <span className="text-[13px] font-bold leading-tight">{gu ? k.gu : k.en}</span>
        </a>
      ))}
    </div>
  );
}
