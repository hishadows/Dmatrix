"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { MessageIcon } from "@/components/QuickMessages";
import { Avatar, Badge, Button, Card, Chip, Field, H2, cx, inputCls } from "@/components/ui";
import { messageLink } from "@/lib/messages";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Batch } from "@/lib/types";
import { dayNames, uid } from "@/lib/utils";
import { DanceLoader } from "@/components/DanceLoader";

type Draft = {
  programId: string;
  en: string;
  gu: string;
  days: number[];
  start: string;
  end: string;
  fee: string;
  fee3: string;
  capacity: string;
  visible: boolean;
};

const empty: Draft = { programId: "", en: "", gu: "", days: [], start: "", end: "", fee: "", fee3: "", capacity: "", visible: true };
const fromBatch = (b: Batch): Draft => ({
  programId: b.programId,
  en: b.name.en,
  gu: b.name.gu,
  days: [...b.days],
  start: b.start,
  end: b.end,
  fee: b.fee ? String(b.fee) : "0",
  fee3: b.fee3 ? String(b.fee3) : "",
  capacity: b.capacity ? String(b.capacity) : "",
  visible: b.visible,
});
const digits = (v: string) => v.replace(/\D/g, "");

export default function BatchForm() {
  const params = useSearchParams();
  const id = params.get("id");
  const { db, ready } = useStore();
  const { lang } = useLang();
  const gu = lang === "gu";
  const batch = id ? db.batches.find((b) => b.id === id) : undefined;

  if (id && !batch) {
    return (
      <>
        <PageHeader title={gu ? "બેચ" : "Batch"} back="/admin/batches" />
        {ready ? <p className="text-muted">{gu ? "આ બેચ મળી નથી." : "This batch was not found."}</p> : <DanceLoader />}
      </>
    );
  }
  return <Form key={batch?.id ?? "new"} batch={batch} />;
}

function Form({ batch }: { batch?: Batch }) {
  const router = useRouter();
  const { lang, tx } = useLang();
  const { db, saveBatch, removeBatch } = useStore();
  const gu = lang === "gu";
  const [d, setD] = useState<Draft>(batch ? fromBatch(batch) : empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const set = (patch: Partial<Draft>) => {
    setD((x) => ({ ...x, ...patch }));
    setErrors((e) => {
      const n = { ...e };
      for (const k of Object.keys(patch) as (keyof Draft)[]) delete n[k];
      return n;
    });
  };
  const toggleDay = (day: number) => set({ days: d.days.includes(day) ? d.days.filter((x) => x !== day) : [...d.days, day] });
  const members = batch ? db.students.filter((s) => s.active && s.batchId === batch.id) : [];
  const inBatch = members.length;

  function validate() {
    const e: Partial<Record<keyof Draft, string>> = {};
    if (!d.programId) e.programId = gu ? "પ્રોગ્રામ પસંદ કરો" : "Choose a program";
    if (d.en.trim().length < 2) e.en = gu ? "બેચનું નામ લખો" : "Enter the batch name";
    if (!d.days.length) e.days = gu ? "ઓછામાં ઓછો એક દિવસ પસંદ કરો" : "Pick at least one day";
    if (!d.start) e.start = gu ? "શરૂ થવાનો સમય" : "Enter the start time";
    if (!d.end) e.end = gu ? "પૂરો થવાનો સમય" : "Enter the end time";
    else if (d.start && d.end <= d.start) e.end = gu ? "પૂરો સમય શરૂ પછી હોવો જોઈએ" : "Must be after the start time";
    if (d.fee.trim() === "") e.fee = gu ? "માસિક ફી લખો (ભાવ મુજબ હોય તો 0)" : "Enter the monthly fee (0 if by quote)";
    const fee = Number(digits(d.fee)) || 0;
    const fee3 = Number(digits(d.fee3)) || 0;
    if (fee3 && fee && fee3 > fee * 3) e.fee3 = gu ? "3 મહિનાની ફી 3 × માસિક ફીથી વધુ છે" : "More than 3 × the monthly fee";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function save() {
    if (!validate()) return;
    saveBatch({
      id: batch?.id ?? uid("b"),
      programId: d.programId,
      name: { en: d.en.trim(), gu: d.gu.trim() || d.en.trim() },
      days: [...d.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)),
      start: d.start,
      end: d.end,
      fee: Number(digits(d.fee)) || 0,
      fee3: Number(digits(d.fee3)) || 0,
      capacity: Number(digits(d.capacity)) || 0,
      visible: d.visible,
    });
    router.push("/admin/batches");
  }

  const err = (k: keyof Draft) => errors[k] && <span className="text-xs font-semibold text-[#ff8fa3]">{errors[k]}</span>;
  const bad = (k: keyof Draft) => errors[k] && "border-[#ff8fa3]";
  const req = <span className="text-gold"> *</span>;

  return (
    <>
      <PageHeader
        title={batch ? (gu ? "બેચ બદલો" : "Edit batch") : (gu ? "નવી બેચ" : "New batch")}
        sub={batch ? tx(batch.name) : gu ? "નીચેની વિગતો ભરો" : "Fill in the details below"}
        back="/admin/batches"
      />
      <Card className="max-w-2xl">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{req} {gu ? "જરૂરી" : "Required"}</p>
            <Badge kind={d.visible ? "paid" : "off"}>{d.visible ? (gu ? "વેબસાઇટ પર" : "On website") : (gu ? "છુપાયેલ" : "Hidden")}</Badge>
          </div>
          <Field label={gu ? "પ્રોગ્રામ *" : "Program *"}>
            <select required className={cx(inputCls, bad("programId"))} value={d.programId} onChange={(e) => set({ programId: e.target.value })}>
              <option value="">{gu ? "પસંદ કરો…" : "Choose…"}</option>
              {db.programs.map((p) => <option key={p.id} value={p.id}>{tx(p.name)}</option>)}
            </select>
            {err("programId")}
          </Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label={gu ? "નામ (English) *" : "Name (English) *"}>
              <input required className={cx(inputCls, bad("en"))} value={d.en} onChange={(e) => set({ en: e.target.value })} placeholder="Morning" />
              {err("en")}
            </Field>
            <Field label={gu ? "નામ (ગુજરાતી)" : "Name (Gujarati, optional)"}>
              <input className={`${inputCls} font-gu`} value={d.gu} onChange={(e) => set({ gu: e.target.value })} placeholder="સવાર" />
            </Field>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-soft">{gu ? "દિવસ" : "Days"}{req}</p>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 0].map((day) => <Chip key={day} type="button" on={d.days.includes(day)} onClick={() => toggleDay(day)}>{dayNames(lang)[day]}</Chip>)}
            </div>
            {err("days")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={gu ? "શરૂ *" : "Starts *"}>
              <input required type="time" className={cx(inputCls, bad("start"))} value={d.start} onChange={(e) => set({ start: e.target.value })} />
              {err("start")}
            </Field>
            <Field label={gu ? "પૂરું *" : "Ends *"}>
              <input required type="time" className={cx(inputCls, bad("end"))} value={d.end} onChange={(e) => set({ end: e.target.value })} />
              {err("end")}
            </Field>
            <Field label={gu ? "માસિક ફી (₹) *" : "Monthly fee (₹) *"}>
              <input required className={cx(inputCls, bad("fee"))} inputMode="numeric" value={d.fee} onChange={(e) => set({ fee: digits(e.target.value) })} placeholder="1200" />
              {err("fee")}
            </Field>
            <Field label={gu ? "3 મહિનાની ફી (₹)" : "3-month price (₹)"}>
              <input className={cx(inputCls, bad("fee3"))} inputMode="numeric" value={d.fee3} onChange={(e) => set({ fee3: digits(e.target.value) })} placeholder={gu ? "ખાલી = પ્લાન નહીં" : "Blank = no plan"} />
              {err("fee3")}
            </Field>
            <Field label={gu ? "મહત્તમ વિદ્યાર્થી" : "Max students"}>
              <input className={inputCls} inputMode="numeric" value={d.capacity} onChange={(e) => set({ capacity: digits(e.target.value) })} placeholder={gu ? "ખાલી = મર્યાદા નહીં" : "Blank = no limit"} />
            </Field>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={d.visible} onChange={(e) => set({ visible: e.target.checked })} className="size-[22px] accent-gold" />
            {gu ? "આ બેચ વેબસાઇટ પર બતાવો" : "Show this batch on the public website"}
          </label>
          {Object.keys(errors).length > 0 && <p className="text-sm font-semibold text-[#ff8fa3]">{gu ? "લાલ નિશાનવાળી વિગતો સુધારો." : "Please fix the fields marked in red."}</p>}
          <div className="flex flex-wrap gap-2.5">
            <Button kind="primary" type="submit" className="flex-1">{batch ? (gu ? "સાચવો" : "Save changes") : (gu ? "બેચ ઉમેરો" : "Add batch")}</Button>
            <Button type="button" onClick={() => router.push("/admin/batches")}>{gu ? "રદ કરો" : "Cancel"}</Button>
            {batch && inBatch === 0 && (
              <Button
                type="button"
                onClick={() => {
                  if (!window.confirm(gu ? "આ બેચ કાઢી નાખવી છે?" : "Delete this batch?")) return;
                  removeBatch(batch.id);
                  router.push("/admin/batches");
                }}
              >
                <Icon name="trash" size={16} />{gu ? "કાઢો" : "Delete"}
              </Button>
            )}
          </div>
          {inBatch > 0 && <p className="text-xs text-muted">{gu ? `${inBatch} વિદ્યાર્થીઓ આ બેચમાં છે, એટલે કાઢી શકાય નહીં. જરૂર હોય તો છુપાવો.` : `${inBatch} students are in this batch, so it can't be deleted. Hide it instead.`}</p>}
        </form>
      </Card>
      {batch && members.length > 0 && (
        <Card className="max-w-2xl">
          <div className="flex items-center gap-3">
            <MessageIcon icon="megaphone" color="#38bdf8" />
            <div className="min-w-0">
              <H2>{gu ? "આ બેચને અપડેટ મોકલો" : "Send this batch an update"}</H2>
              <p className="text-[13px] text-muted">{gu ? "દરેક નામ પર ટેપ કરો, WhatsApp તૈયાર સંદેશ સાથે ખુલશે." : "Tap each name. WhatsApp opens with the update message ready."}</p>
            </div>
          </div>
          <ul className="flex flex-col">
            {members.map((s) => (
              <li key={s.id}>
                <a href={messageLink(db, s, lang, "update")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                  <Avatar name={s.name} size={36} photo={s.photoUrl} />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{s.name}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold" style={{ background: "#38bdf822", color: "#38bdf8" }}>
                    <Icon name="wa" size={14} strokeWidth={2.2} />{gu ? "મોકલો" : "Send"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
