"use client";
import { useRef, useState } from "react";
import { MESSAGE_KINDS, MessageIcon } from "@/components/QuickMessages";
import { Button, Card, Chip, H2, cx, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import type { MessageKind } from "@/lib/messages";
import { baseDB } from "@/lib/seed";
import type { Lang, Settings } from "@/lib/types";

type Key = "feeReminder" | "batchUpdate" | "newBatch";
const KEY: Record<MessageKind, Key> = { fee: "feeReminder", update: "batchUpdate", newBatch: "newBatch" };
const WORDS: Record<Key, { w: string; en: string; gu: string }[]> = {
  feeReminder: [
    { w: "{name}", en: "first name", gu: "નામ" },
    { w: "{amount}", en: "fee", gu: "ફી" },
    { w: "{month}", en: "month", gu: "મહિનો" },
    { w: "{link}", en: "pay link", gu: "પે લિંક" },
  ],
  batchUpdate: [
    { w: "{name}", en: "first name", gu: "નામ" },
    { w: "{batch}", en: "batch and time", gu: "બેચ અને સમય" },
    { w: "{link}", en: "their page", gu: "તેમનું પેજ" },
  ],
  newBatch: [
    { w: "{name}", en: "first name", gu: "નામ" },
    { w: "{join}", en: "join link", gu: "જોડાવાની લિંક" },
  ],
};

/** Edit the three quick WhatsApp messages, in English and Gujarati. */
export function TemplateEditor({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const { lang } = useLang();
  const gu = lang === "gu";
  const [kind, setKind] = useState<MessageKind>("fee");
  const [tLang, setTLang] = useState<Lang>(lang);
  const [tpl, setTpl] = useState(settings.templates);
  const box = useRef<HTMLTextAreaElement>(null);
  const key = KEY[kind];
  const meta = MESSAGE_KINDS.find((k) => k.kind === kind)!;
  const value = tpl[key][tLang];
  const setValue = (v: string) => setTpl({ ...tpl, [key]: { ...tpl[key], [tLang]: v } });

  function insert(word: string) {
    const el = box.current;
    const at = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    setValue(value.slice(0, at) + word + value.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + word.length, at + word.length);
    });
  }

  return (
    <Card className="lg:col-span-2">
      <H2>{gu ? "WhatsApp સંદેશા" : "WhatsApp messages"}</H2>
      <p className="-mt-2 text-[13px] text-muted">
        {gu ? "વિદ્યાર્થીના પેજ પરના ત્રણ બટન આ સંદેશા વાપરે છે." : "The three message buttons on each student's page use these."}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {MESSAGE_KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            onClick={() => setKind(k.kind)}
            aria-pressed={kind === k.kind}
            className={cx("flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-center", kind === k.kind ? "bg-line" : "border-line")}
            style={kind === k.kind ? { borderColor: k.color } : undefined}
          >
            <MessageIcon icon={k.icon} color={k.color} size={36} />
            <span className="text-[13px] font-bold leading-tight">{gu ? k.gu : k.en}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-soft">{gu ? meta.hintGu : meta.hintEn}</p>
        <div className="flex gap-1.5">
          <Chip on={tLang === "en"} onClick={() => setTLang("en")}>English</Chip>
          <Chip on={tLang === "gu"} onClick={() => setTLang("gu")}>ગુજરાતી</Chip>
        </div>
      </div>
      <textarea
        ref={box}
        rows={6}
        className={cx(inputCls, "py-3 leading-relaxed", tLang === "gu" && "font-gu")}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-muted">{gu ? "આપમેળે ભરાતા શબ્દો (ટેપ કરીને ઉમેરો):" : "Fill-in words (tap to add):"}</p>
        <div className="flex flex-wrap gap-1.5">
          {WORDS[key].map((w) => (
            <button key={w.w} type="button" onClick={() => insert(w.w)} className="rounded-full border border-line-2 px-2.5 py-1 text-xs">
              <span className="font-mono font-semibold" style={{ color: meta.color }}>{w.w}</span> <span className="text-muted">{gu ? w.gu : w.en}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button kind="primary" className="flex-1" onClick={() => onSave({ ...settings, templates: tpl })}>{gu ? "સંદેશા સાચવો" : "Save messages"}</Button>
        <Button onClick={() => setValue(baseDB().settings.templates[key][tLang])}>{gu ? "મૂળ સંદેશ" : "Reset to default"}</Button>
      </div>
    </Card>
  );
}
