"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Button, Card, Chip, Field, H2, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { welcomeText } from "@/lib/messages";
import { useStore } from "@/lib/store";
import type { AgeGroup, PayMethod } from "@/lib/types";
import { inr, monthKey, newToken, normalizePhone, planSaving, time12, todayISO, waLink } from "@/lib/utils";

const METHODS: { id: PayMethod | "none"; en: string; gu: string }[] = [
  { id: "none", en: "Not paid yet", gu: "હજી બાકી" },
  { id: "cash", en: "Cash", gu: "રોકડ" },
  { id: "gpay", en: "GPay", gu: "GPay" },
  { id: "paytm", en: "Paytm", gu: "Paytm" },
  { id: "upi", en: "UPI", gu: "UPI" },
];

export default function AddStudentForm() {
  const { t, lang, tx } = useLang();
  const { db, addStudent, addPayment, addPlanPayment, removeLead } = useStore();
  const [plan3, setPlan3] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const lead = db.leads.find((l) => l.id === params.get("lead"));
  const gu = lang === "gu";

  const firstProgram = db.programs.find((p) => lead && p.name.en.toLowerCase() === lead.interest.toLowerCase())?.id ?? db.programs[0]?.id ?? "";
  const [name, setName] = useState(lead?.name ?? "");
  const [phone, setPhone] = useState(lead ? lead.phone.replace(/^91/, "") : "");
  const [parent, setParent] = useState("");
  const [age, setAge] = useState<AgeGroup>("adult");
  const [programId, setProgramId] = useState(firstProgram);
  const batchesFor = (pid: string) => db.batches.filter((b) => b.programId === pid);
  const [batchId, setBatchId] = useState(batchesFor(firstProgram)[0]?.id ?? "");
  const [joinDate, setJoinDate] = useState(todayISO());
  const [fee, setFee] = useState(String(batchesFor(firstProgram)[0]?.fee ?? ""));
  const [dueDay, setDueDay] = useState(5);
  const [method, setMethod] = useState<PayMethod | "none">("none");
  const [notes, setNotes] = useState("");
  const [sendWelcome, setSendWelcome] = useState(true);
  const [error, setError] = useState("");

  function pickProgram(pid: string) {
    setProgramId(pid);
    const b = batchesFor(pid)[0];
    setBatchId(b?.id ?? "");
    setFee(String(b?.fee ?? ""));
  }
  function pickBatch(id: string) {
    setBatchId(id);
    const b = db.batches.find((x) => x.id === id);
    if (b) setFee(String(b.fee));
  }

  const selBatch = db.batches.find((x) => x.id === batchId);
  const fee3 = selBatch && planSaving(Number(fee.replace(/\D/g, "")) || 0, selBatch.fee3) ? selBatch.fee3 : 0;
  function save(e: React.FormEvent) {
    e.preventDefault();
    const digits = normalizePhone(phone);
    if (!name.trim()) return setError(gu ? "નામ જરૂરી છે" : "Name is required");
    if (digits.length < 12) return setError(gu ? "સાચો 10 અંકનો WhatsApp નંબર લખો" : "Enter a valid 10-digit WhatsApp number");
    if (!batchId) return setError(gu ? "બેચ પસંદ કરો" : "Pick a batch");
    const s = addStudent({
      token: newToken(),
      name: name.trim(),
      phone: digits,
      parentName: parent.trim() || undefined,
      ageGroup: age,
      batchId,
      joinDate,
      monthlyFee: Number(fee.replace(/\D/g, "")) || 0,
      dueDay,
      active: true,
      notes: notes.trim() || undefined,
    });
    if (method !== "none") {
      if (plan3 && fee3) addPlanPayment({ studentId: s.id, month: monthKey(), total: fee3, method, paidOn: todayISO() });
      else addPayment({ studentId: s.id, month: monthKey(), amount: s.monthlyFee, method, paidOn: todayISO() });
    }
    if (lead) removeLead(lead.id);
    if (sendWelcome) window.open(waLink(s.phone, welcomeText(db, s, lang)), "_blank", "noopener");
    router.push(`/admin/student?id=${s.id}`);
  }

  const previewStudent = { id: "x", token: "…", name: name || (gu ? "નામ" : "Name"), phone: "", ageGroup: age, batchId, joinDate, monthlyFee: Number(fee.replace(/\D/g, "")) || 0, dueDay, active: true };

  return (
    <form onSubmit={save} className="contents">
      <PageHeader title={t("addStudent")} sub={gu ? "ફક્ત નામ અને WhatsApp નંબર જરૂરી છે" : "Only name and WhatsApp number are required"} back="/admin/students" />
      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <H2>{t("student")}</H2>
            <div className="grid gap-3.5 md:grid-cols-2">
              <Field label={(gu ? "પૂરું નામ" : "Full name") + " *"}>
                <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Shah" autoComplete="off" />
              </Field>
              <Field label={(gu ? "WhatsApp નંબર" : "WhatsApp number") + " *"}>
                <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="98XXX XXXXX" />
              </Field>
              <Field label={gu ? "વાલીનું નામ (બાળકો માટે)" : "Parent or guardian (for kids)"}>
                <input className={inputCls} value={parent} onChange={(e) => setParent(e.target.value)} placeholder={gu ? "વૈકલ્પિક" : "Optional"} />
              </Field>
              <Field label={gu ? "ઉંમર જૂથ" : "Age group"}>
                <select className={inputCls} value={age} onChange={(e) => setAge(e.target.value as AgeGroup)}>
                  <option value="adult">{gu ? "પુખ્ત" : "Adult"}</option>
                  <option value="teen">{gu ? "ટીન (13–17)" : "Teen (13 to 17)"}</option>
                  <option value="kid">{gu ? "બાળક (5–12)" : "Kid (5 to 12)"}</option>
                </select>
              </Field>
            </div>
          </Card>
          <Card>
            <H2>{gu ? "પ્રોગ્રામ અને બેચ" : "Program and batch"}</H2>
            <div className="flex flex-wrap gap-2">
              {db.programs.map((p) => <Chip key={p.id} on={programId === p.id} onClick={() => pickProgram(p.id)}>{tx(p.name)}</Chip>)}
            </div>
            <p className="text-[13px] text-soft">{gu ? "બેચ" : "Batch"}</p>
            <div className="flex flex-wrap gap-2">
              {batchesFor(programId).map((b) => (
                <Chip key={b.id} on={batchId === b.id} onClick={() => pickBatch(b.id)}>
                  {tx(b.name)}{b.start ? ` · ${time12(b.start)}` : ""}
                </Chip>
              ))}
            </div>
            <div className="grid gap-3.5 md:grid-cols-2">
              <Field label={gu ? "જોડાવાની તારીખ" : "Joining date"}>
                <input type="date" className={inputCls} value={joinDate} onChange={(e) => setJoinDate(e.target.value)} />
              </Field>
              <Field label={gu ? "માસિક ફી (બેચ મુજબ, બદલી શકાય)" : "Monthly fee (from batch, can change)"}>
                <input className={inputCls} value={fee} onChange={(e) => setFee(e.target.value)} inputMode="numeric" placeholder="1200" />
              </Field>
              <Field label={gu ? "દર મહિને ફી તારીખ" : "Fee due every month on"}>
                <select className={inputCls} value={dueDay} onChange={(e) => setDueDay(Number(e.target.value))}>
                  {[1, 5, 10, 15].map((d) => <option key={d} value={d}>{d}{gu ? " તારીખ" : d === 1 ? "st" : "th"}</option>)}
                </select>
              </Field>
            </div>
          </Card>
          <Card>
            <H2>{gu ? "પહેલી ચૂકવણી" : "First payment"}</H2>
            {fee3 > 0 && (
              <div className="flex flex-wrap gap-2">
                <Chip on={!plan3} onClick={() => setPlan3(false)}>{gu ? "1 મહિનો" : "1 month"} · {inr(Number(fee.replace(/\D/g, "")) || 0)}</Chip>
                <Chip on={plan3} onClick={() => setPlan3(true)}>{gu ? "3 મહિના" : "3 months"} · {inr(fee3)}</Chip>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {METHODS.map((m) => <Chip key={m.id} on={method === m.id} onClick={() => setMethod(m.id)}>{gu ? m.gu : m.en}</Chip>)}
            </div>
            <Field label={gu ? "નોંધ" : "Notes"}>
              <textarea rows={3} className={`${inputCls} py-3`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={gu ? "આરોગ્ય, ધ્યેય, યાદ રાખવા જેવું" : "Health notes, goals, anything to remember"} />
            </Field>
          </Card>
        </div>
        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-8">
          <Card>
            <H2>{gu ? "સાચવ્યા પછી" : "After saving"}</H2>
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <input type="checkbox" checked={sendWelcome} onChange={(e) => setSendWelcome(e.target.checked)} className="mt-0.5 size-[22px] shrink-0 accent-gold" />
              <span>{gu ? "બેચ, ફી અને પર્સનલ લિંક સાથે WhatsApp પર સ્વાગત સંદેશ મોકલો" : "Send a welcome message on WhatsApp with their batch, fee and personal link"}</span>
            </label>
            {sendWelcome && <div className="rounded-xl border border-line bg-ink p-3.5 text-[13px] leading-relaxed text-soft">{welcomeText(db, previewStudent, lang)}</div>}
          </Card>
          {error && <p role="alert" className="rounded-xl bg-[#3a1520] p-3 text-sm font-semibold text-[#ff8fa3]">{error}</p>}
          <div className="flex gap-2.5">
            <Button kind="primary" type="submit" className="flex-1">{gu ? "વિદ્યાર્થી સાચવો" : "Save student"}</Button>
            <Button onClick={() => router.push("/admin/students")}>{t("cancel")}</Button>
          </div>
        </aside>
      </div>
    </form>
  );
}
