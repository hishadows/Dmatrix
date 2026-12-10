"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { Avatar, Badge, Button, ButtonLink, Card, Chip, ExtLink, FeeBadge, Field, H2, Toast, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { QuickMessages } from "@/components/QuickMessages";
import { reminderLink } from "@/lib/messages";
import { useStore } from "@/lib/store";
import type { PayMethod } from "@/lib/types";
import { PAY_METHODS, methodLabel, batchLong, batchOf, feeState, inr, planSaving, monthKey, monthName, prettyPhone, shiftMonth, shortDate, studentLink, telLink, todayISO, waLink } from "@/lib/utils";

export default function StudentDetail() {
  const { t, lang } = useLang();
  const { db, addPayment, addPlanPayment, updateStudent } = useStore();
  const id = useSearchParams().get("id");
  const s = db.students.find((x) => x.id === id);
  const gu = lang === "gu";
  const [month, setMonth] = useState(monthKey());
  const [method, setMethod] = useState<PayMethod>("cash");
  const [amount, setAmount] = useState<string | null>(null);
  const [months, setMonths] = useState<1 | 3>(1);
  const [paidOn, setPaidOn] = useState(todayISO());
  const [toast, setToast] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");
  const [draft, setDraft] = useState({ name: "", phone: "", fee: "", notes: "" });

  if (!s) {
    return (
      <>
        <PageHeader title={t("student")} back="/admin/students" />
        <Card><p className="text-muted">{gu ? "વિદ્યાર્થી મળ્યા નથી." : "Student not found."}</p><ButtonLink href="/admin/students">{t("students")}</ButtonLink></Card>
      </>
    );
  }

  const b = batchOf(db, s);
  const st = feeState(db, s, month);
  const history = db.payments.filter((p) => p.studentId === s.id).sort((a, b2) => b2.month.localeCompare(a.month));
  const link = studentLink(s.token);
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  const fee3 = b?.fee3 && planSaving(s.monthlyFee, b.fee3) ? b.fee3 : 0;
  const defaultAmount = months === 3 && fee3 ? fee3 : s.monthlyFee;

  function savePayment() {
    if (!s) return;
    const sid = s.id;
    const paid = (m: string) => db.payments.some((p) => p.studentId === sid && p.month === m);
    const span = months === 3 && fee3 ? [0, 1, 2].map((i) => shiftMonth(month, i)) : [month];
    const already = span.filter(paid);
    if (already.length) {
      flash(gu ? `${already.map((m) => monthName(m, lang)).join(", ")} ની ફી પહેલેથી ભરેલી છે` : `Already paid for ${already.map((m) => monthName(m, lang)).join(", ")}`);
      return;
    }
    if (months === 3 && fee3) {
      addPlanPayment({ studentId: s.id, month, total: Number((amount ?? String(fee3)).replace(/\D/g, "")) || fee3, method, paidOn });
      setAmount(null);
      setMonths(1);
      flash(gu ? "3 મહિનાની ચૂકવણી સાચવી" : "3-month payment saved");
      return;
    }
    addPayment({ studentId: s.id, month, amount: Number((amount ?? String(s.monthlyFee)).replace(/\D/g, "")) || s.monthlyFee, method, paidOn });
    setAmount(null);
    flash(gu ? "ચૂકવણી સાચવી" : "Payment saved");
  }
  function startEdit() {
    if (!s) return;
    setDraft({ name: s.name, phone: s.phone.replace(/^91/, ""), fee: String(s.monthlyFee), notes: s.notes ?? "" });
    setEditError("");
    setEditing(true);
  }
  function saveEdit() {
    if (!s) return;
    let digits = draft.phone.replace(/\D/g, "");
    if (digits.length === 10) digits = "91" + digits;
    const fee = Number(draft.fee.replace(/\D/g, ""));
    if (draft.name.trim().length < 2) return setEditError(gu ? "નામ જરૂરી છે" : "Name is required");
    if (!/^91[6-9]\d{9}$/.test(digits)) return setEditError(gu ? "સાચો 10 અંકનો WhatsApp નંબર લખો" : "Enter a valid 10-digit WhatsApp number");
    if (draft.fee.trim() === "" || Number.isNaN(fee)) return setEditError(gu ? "માસિક ફી લખો" : "Enter the monthly fee");
    updateStudent(s.id, {
      name: draft.name.trim(),
      phone: digits,
      monthlyFee: fee,
      notes: draft.notes.trim() || undefined,
    });
    setEditError("");
    setEditing(false);
    flash(gu ? "સાચવ્યું" : "Saved");
  }

  const sinceLabel = new Date(s.joinDate + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" });

  return (
    <>
      <PageHeader
        title={s.name}
        sub={`${b ? batchLong(db, b, lang) : ""} · ${gu ? "જોડાયા" : "joined"} ${sinceLabel}`}
        back="/admin/students"
        actions={<Button onClick={startEdit}>{gu ? "ફેરફાર" : "Edit"}</Button>}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <div className="flex items-center gap-3.5">
              <Avatar name={s.name} size={56} gold photo={s.photoUrl} />
              <div className="min-w-0">
                <p className="truncate text-[19px] font-bold">{s.name}</p>
                <p className="text-[13px] text-muted">{prettyPhone(s.phone)}{s.parentName ? ` · ${s.parentName}` : ""}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge kind="off">{b ? batchLong(db, b, lang) : "–"}</Badge>
              <Badge kind="off">{inr(s.monthlyFee)} / {gu ? "મહિનો" : "month"}, {gu ? `${s.dueDay} તારીખે` : `due ${s.dueDay}th`}</Badge>
              <Badge kind={s.active ? "paid" : "off"}>{s.active ? (gu ? "સક્રિય" : "Active") : t("inactive")}</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <ExtLink href={waLink(s.phone)} kind="wa" className="rounded-xl px-2 text-[13px]"><Icon name="wa" size={16} strokeWidth={2.2} />WhatsApp</ExtLink>
              <a href={telLink(s.phone)} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line-2 bg-panel px-2 text-[13px] font-bold"><Icon name="phone" size={16} />{gu ? "કૉલ" : "Call"}</a>
              <ButtonLink href={`/s/${s.token}`} className="px-2 text-[13px]"><Icon name="link" size={16} />{gu ? "લિંક" : "Link"}</ButtonLink>
            </div>
            <div className="md:hidden"><Button onClick={startEdit} className="w-full">{gu ? "ફેરફાર કરો" : "Edit details"}</Button></div>
          </Card>

          <Card>
            <H2>{gu ? "WhatsApp સંદેશ મોકલો" : "Send a WhatsApp message"}</H2>
            <p className="-mt-2 text-[13px] text-muted">{gu ? "સંદેશ તૈયાર લખાયેલો ખુલશે. મોકલતા પહેલાં બદલી શકો." : "Opens WhatsApp with the message written. You can change it before sending."}</p>
            <QuickMessages student={s} month={month} />
          </Card>

          {editing && (
            <Card className="border-gold">
              <H2>{gu ? "વિગતો બદલો" : "Edit details"}</H2>
              <Field label={gu ? "નામ *" : "Name *"}><input required className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
              <Field label="WhatsApp *"><input required className={inputCls} value={draft.phone} inputMode="tel" onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></Field>
              <Field label={`${t("monthlyFee")} *`}><input required className={inputCls} value={draft.fee} inputMode="numeric" onChange={(e) => setDraft({ ...draft, fee: e.target.value })} /></Field>
              <Field label={gu ? "નોંધ" : "Notes"}><textarea rows={3} className={`${inputCls} py-3`} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></Field>
              {editError && <p role="alert" className="rounded-xl bg-[#3a1520] p-3 text-sm font-semibold text-[#ff8fa3]">{editError}</p>}
              <div className="flex flex-wrap gap-2.5">
                <Button kind="primary" onClick={saveEdit} className="flex-1">{t("save")}</Button>
                <Button onClick={() => setEditing(false)}>{t("cancel")}</Button>
                <Button onClick={() => { updateStudent(s.id, { active: !s.active }); setEditing(false); }}>
                  {s.active ? (gu ? "નિષ્ક્રિય કરો" : "Mark inactive") : (gu ? "ફરી સક્રિય કરો" : "Make active")}
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <H2>{gu ? "પર્સનલ લિંક" : "Personal link"}</H2>
            <p className="text-[13px] text-muted">{gu ? "આ લિંકથી વિદ્યાર્થી બેચ, ફી જોઈ અને ચૂકવી શકે. લૉગિનની જરૂર નથી." : "They can see their batch and fees, and pay, from this link. No login needed."}</p>
            <div className="flex items-center gap-2 rounded-xl border border-line bg-ink py-1.5 pl-3 pr-1.5">
              <span className="min-w-0 flex-1 truncate text-sm text-soft">{link.replace(/^https?:\/\//, "")}</span>
              <Button className="min-h-9" onClick={() => navigator.clipboard?.writeText(link).then(() => flash(gu ? "કૉપી થયું" : "Copied"))}>
                <Icon name="copy" size={16} />{gu ? "કૉપી" : "Copy"}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <ExtLink kind="wa" className="min-h-9 text-[13px]" href={waLink(s.phone, link)}><Icon name="wa" size={14} strokeWidth={2.2} />{gu ? "લિંક મોકલો" : "Send link"}</ExtLink>
            </div>
          </Card>

          {s.notes && (
            <Card>
              <H2>{gu ? "નોંધ" : "Notes"}</H2>
              <p className="text-sm leading-relaxed text-soft">{s.notes}</p>
            </Card>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Card className="border-gold">
            <div className="flex items-center justify-between gap-2">
              <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))} className="flex size-10 items-center justify-center rounded-xl border border-line-2"><Icon name="back" size={16} /></button>
              <p className="text-sm font-semibold">{monthName(month, lang, true)}</p>
              <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))} className="flex size-10 items-center justify-center rounded-xl border border-line-2"><Icon name="chev" size={16} /></button>
            </div>
            <div className="flex items-start justify-between gap-2.5">
              <div>
                <p className="text-[13px] text-muted">{gu ? "ફી" : "Fee"}</p>
                <p className="font-display text-[30px] font-extrabold">{inr(st.kind === "paid" ? st.payment.amount : s.monthlyFee)}</p>
              </div>
              <FeeBadge state={st} />
            </div>
            {st.kind === "paid" ? (
              <p className="text-sm text-soft">
                {gu ? "ચૂકવેલ" : "Paid"} {shortDate(st.payment.paidOn)} · {methodLabel(st.payment.method, lang)}
              </p>
            ) : (
              <>
                {s.active && (st.kind === "late" || st.kind === "today") && (
                  <ExtLink kind="wa" className="min-h-9 self-start text-[13px]" href={reminderLink(db, s, lang, month)}>
                    <Icon name="wa" size={14} strokeWidth={2.2} />{gu ? "ફી યાદ કરાવો" : "Send fee reminder"}
                  </ExtLink>
                )}
                <p className="text-sm font-semibold">{gu ? "ચૂકવેલ ગણો" : "Mark as paid"}</p>
                {fee3 > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <Chip on={months === 1} onClick={() => { setMonths(1); setAmount(null); }}>{gu ? "1 મહિનો" : "1 month"} · {inr(s.monthlyFee)}</Chip>
                    <Chip on={months === 3} onClick={() => { setMonths(3); setAmount(null); }}>{gu ? "3 મહિના" : "3 months"} · {inr(fee3)}</Chip>
                  </div>
                )}
                {months === 3 && fee3 > 0 && <p className="text-xs text-muted">{gu ? `${monthName(month, lang)} થી ${monthName(shiftMonth(month, 2), lang)} સુધી ચૂકવેલ ગણાશે.` : `Covers ${monthName(month, lang)} to ${monthName(shiftMonth(month, 2), lang)}.`}</p>}
                <div className="flex flex-wrap gap-2">
                  {PAY_METHODS.map((m) => <Chip key={m} on={method === m} onClick={() => setMethod(m)}>{methodLabel(m, lang)}</Chip>)}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label={gu ? "રકમ" : "Amount"}><input className={inputCls} inputMode="numeric" value={amount ?? String(defaultAmount)} onChange={(e) => setAmount(e.target.value)} /></Field>
                  <Field label={gu ? "તારીખ" : "Paid on"}><input type="date" className={inputCls} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></Field>
                </div>
                <Button kind="primary" onClick={savePayment}>{gu ? "ચૂકવણી સાચવો" : "Save payment"}</Button>
              </>
            )}
          </Card>

          <Card>
            <H2>{gu ? "ચૂકવણી ઇતિહાસ" : "Payment history"}</H2>
            {history.length === 0 && <p className="text-sm text-muted">{gu ? "હજી કોઈ ચૂકવણી નથી." : "No payments yet."}</p>}
            <ul>
              {history.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{monthName(p.month, lang, true)}</p>
                    <p className="text-xs text-muted">{shortDate(p.paidOn)} · {methodLabel(p.method, lang)}</p>
                  </div>
                  <span className="text-sm font-bold">{inr(p.amount)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <Toast message={toast} />
    </>
  );
}
