"use client";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { Badge, Button, Card, Chip, Field, H2, Toast, cx, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Batch } from "@/lib/types";
import { dayNames, daysLabel, inr, time12, uid } from "@/lib/utils";

export default function BatchesPage() {
  const { lang, tx } = useLang();
  const { db, saveBatch, removeBatch } = useStore();
  const gu = lang === "gu";
  const [selected, setSelected] = useState<string | null>(db.batches[0]?.id ?? null);
  const [draft, setDraft] = useState<Batch | null>(db.batches[0] ?? null);
  const [toast, setToast] = useState<string | null>(null);

  const pick = (b: Batch) => {
    setSelected(b.id);
    setDraft({ ...b });
  };
  const create = () => {
    const b: Batch = { id: uid("b"), programId: db.programs[0]?.id ?? "", name: { en: "", gu: "" }, days: [1, 2, 3, 4, 5, 6], start: "07:00", end: "08:00", fee: 1200, fee3: 3000, capacity: 20, visible: true };
    setSelected(b.id);
    setDraft(b);
  };
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2000);
  };
  const studentsIn = (id: string) => db.students.filter((s) => s.active && s.batchId === id).length;
  const set = (patch: Partial<Batch>) => draft && setDraft({ ...draft, ...patch });
  const toggleDay = (d: number) => draft && set({ days: draft.days.includes(d) ? draft.days.filter((x) => x !== d) : [...draft.days, d] });

  return (
    <>
      <PageHeader
        title={gu ? "પ્રોગ્રામ અને બેચ" : "Programs and batches"}
        sub={gu ? "વિદ્યાર્થીઓ અને વેબસાઇટ આ જુએ છે" : "What students and the website see"}
        actions={<Button kind="primary" onClick={create}><Icon name="plus" size={16} strokeWidth={2.4} />{gu ? "નવી બેચ" : "New batch"}</Button>}
      />
      <Button kind="primary" onClick={create} className="md:hidden"><Icon name="plus" size={16} strokeWidth={2.4} />{gu ? "નવી બેચ" : "New batch"}</Button>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="gap-5">
          {db.programs.map((p) => (
            <div key={p.id} className="flex flex-col gap-2">
              <p className="text-[13px] font-bold uppercase tracking-wider text-gold">{tx(p.name)}</p>
              {db.batches.filter((b) => b.programId === p.id).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => pick(b)}
                  aria-pressed={selected === b.id}
                  className={cx("flex items-center gap-3 rounded-xl border p-3 text-left", selected === b.id ? "border-gold bg-line" : "border-line hover:border-line-2")}
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[15px] font-semibold">{tx(b.name)} {!b.visible && <Badge kind="off">{gu ? "છુપાયેલ" : "Hidden"}</Badge>}</p>
                    <p className="truncate text-xs text-muted">{b.start ? `${daysLabel(b.days, lang)} · ${time12(b.start)} – ${time12(b.end)}` : daysLabel([], lang)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{b.fee ? inr(b.fee) : gu ? "ભાવ મુજબ" : "Quote"}</p>
                    {b.fee3 > 0 && <p className="text-xs font-semibold text-gold">3 {gu ? "મહિના" : "mo"} {inr(b.fee3)}</p>}
                    {b.capacity > 0 && <p className="text-xs text-muted">{studentsIn(b.id)} / {b.capacity}</p>}
                  </div>
                </button>
              ))}
            </div>
          ))}
        </Card>

        {draft && (
          <Card>
            <div className="flex items-center justify-between gap-2">
              <H2>{db.batches.some((b) => b.id === draft.id) ? (gu ? "બેચ બદલો" : "Edit batch") : (gu ? "નવી બેચ" : "New batch")}</H2>
              <Badge kind={draft.visible ? "paid" : "off"}>{draft.visible ? (gu ? "વેબસાઇટ પર" : "On website") : (gu ? "છુપાયેલ" : "Hidden")}</Badge>
            </div>
            <Field label={gu ? "પ્રોગ્રામ" : "Program"}>
              <select className={inputCls} value={draft.programId} onChange={(e) => set({ programId: e.target.value })}>
                {db.programs.map((p) => <option key={p.id} value={p.id}>{tx(p.name)}</option>)}
              </select>
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label={gu ? "નામ (English)" : "Name (English)"}><input className={inputCls} value={draft.name.en} onChange={(e) => set({ name: { ...draft.name, en: e.target.value } })} placeholder="Morning" /></Field>
              <Field label="નામ (ગુજરાતી)"><input className={`${inputCls} font-gu`} value={draft.name.gu} onChange={(e) => set({ name: { ...draft.name, gu: e.target.value } })} placeholder="સવાર" /></Field>
            </div>
            <p className="text-[13px] text-soft">{gu ? "દિવસ" : "Days"}</p>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => <Chip key={d} on={draft.days.includes(d)} onClick={() => toggleDay(d)}>{dayNames(lang)[d]}</Chip>)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={gu ? "શરૂ" : "Starts"}><input type="time" className={inputCls} value={draft.start} onChange={(e) => set({ start: e.target.value })} /></Field>
              <Field label={gu ? "પૂરું" : "Ends"}><input type="time" className={inputCls} value={draft.end} onChange={(e) => set({ end: e.target.value })} /></Field>
              <Field label={gu ? "માસિક ફી (₹)" : "Monthly fee (₹)"}><input className={inputCls} inputMode="numeric" value={draft.fee || ""} onChange={(e) => set({ fee: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder="0 = quote" /></Field>
              <Field label={gu ? "3 મહિનાની ફી (₹)" : "3-month price (₹)"}><input className={inputCls} inputMode="numeric" value={draft.fee3 || ""} onChange={(e) => set({ fee3: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder={gu ? "0 = પ્લાન નહીં" : "0 = no plan"} /></Field>
              <Field label={gu ? "મહત્તમ વિદ્યાર્થી" : "Max students"}><input className={inputCls} inputMode="numeric" value={draft.capacity || ""} onChange={(e) => set({ capacity: Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Field>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={draft.visible} onChange={(e) => set({ visible: e.target.checked })} className="size-[22px] accent-gold" />
              {gu ? "આ બેચ વેબસાઇટ પર બતાવો" : "Show this batch on the public website"}
            </label>
            <div className="flex flex-wrap gap-2.5">
              <Button
                kind="primary"
                className="flex-1"
                onClick={() => {
                  saveBatch({ ...draft, name: { en: draft.name.en || "Batch", gu: draft.name.gu || draft.name.en || "બેચ" } });
                  flash(gu ? "સાચવ્યું" : "Saved");
                }}
              >
                {gu ? "સાચવો" : "Save changes"}
              </Button>
              {db.batches.some((b) => b.id === draft.id) && studentsIn(draft.id) === 0 && (
                <Button
                  onClick={() => {
                    removeBatch(draft.id);
                    const next = db.batches.find((b) => b.id !== draft.id) ?? null;
                    setSelected(next?.id ?? null);
                    setDraft(next ? { ...next } : null);
                  }}
                >
                  <Icon name="trash" size={16} />{gu ? "કાઢો" : "Delete"}
                </Button>
              )}
            </div>
            {studentsIn(draft.id) > 0 && <p className="text-xs text-muted">{gu ? `${studentsIn(draft.id)} વિદ્યાર્થીઓ આ બેચમાં છે.` : `${studentsIn(draft.id)} students are in this batch. Hide it instead of deleting.`}</p>}
          </Card>
        )}
      </div>
      <Toast message={toast} />
    </>
  );
}
