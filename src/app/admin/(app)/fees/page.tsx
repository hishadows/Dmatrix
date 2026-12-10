"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { Avatar, Button, Card, Chip, FeeBadge, Stat, Toast, WaButton } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { reminderLink } from "@/lib/messages";
import { useStore } from "@/lib/store";
import type { PayMethod } from "@/lib/types";
import { PAY_METHODS, methodLabel, batchLabel, batchOf, feeState, inr, planSaving, monthKey, monthName, shiftMonth, todayISO } from "@/lib/utils";

type Tab = "due" | "paid" | "all";

export default function FeesPage() {
  const { t, lang } = useLang();
  const { db, addPayment, addPlanPayment } = useStore();
  const [plan3, setPlan3] = useState(false);
  const [month, setMonth] = useState(monthKey());
  const [tab, setTab] = useState<Tab>("due");
  const [paying, setPaying] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const gu = lang === "gu";

  const active = db.students.filter((s) => s.active);
  const rows = active.map((s) => ({ s, st: feeState(db, s, month) }));
  const dueRows = rows.filter((r) => r.st.kind !== "paid");
  const paidRows = rows.filter((r) => r.st.kind === "paid");
  const monthPayments = db.payments.filter((p) => p.month === month);
  const collected = monthPayments.reduce((n, p) => n + p.amount, 0);
  const expected = active.reduce((n, s) => n + s.monthlyFee, 0);
  const due = dueRows.reduce((n, r) => n + r.s.monthlyFee, 0);
  const pct = expected ? Math.min(100, Math.round((collected / expected) * 100)) : 0;
  const shown = tab === "due" ? dueRows : tab === "paid" ? paidRows : rows;

  function quickPay(studentId: string, amount: number, method: PayMethod, fee3 = 0) {
    if (fee3) addPlanPayment({ studentId, month, total: fee3, method, paidOn: todayISO() });
    else addPayment({ studentId, month, amount, method, paidOn: todayISO() });
    setPlan3(false);
    setPaying(null);
    setToast(gu ? "ચૂકવણી સાચવી" : "Payment saved");
    setTimeout(() => setToast(null), 2000);
  }

  const monthSwitch = (
    <div className="flex items-center gap-2">
      <Button aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))} className="px-3"><Icon name="back" size={16} /></Button>
      <p className="min-w-36 text-center font-bold">{monthName(month, lang, true)}</p>
      <Button aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))} className="px-3"><Icon name="chev" size={16} /></Button>
    </div>
  );

  return (
    <>
      <PageHeader title={t("fees")} sub={gu ? "દરેક મહિનાની ફી, કોણે ભરી અને કોણ બાકી" : "Who has paid and who still owes, month by month"} actions={monthSwitch} />
      <div className="md:hidden">{monthSwitch}</div>
      <div className="grid grid-cols-2 gap-2 md:gap-4">
        <Stat label={t("collected")} value={inr(collected)} sub={gu ? `${paidRows.length} ચૂકવેલ` : `${paidRows.length} paid`} />
        <Stat label={gu ? "બાકી" : "Due"} value={inr(due)} sub={gu ? `${dueRows.length} વિદ્યાર્થી` : `${dueRows.length} students`} highlight />
      </div>
      <div className="h-2.5 rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Collected">
        <div className="h-2.5 rounded-full bg-gold" style={{ width: `${pct}%` }} />
      </div>

      <div className="mx-auto w-full max-w-3xl">
        <Card className="gap-2 px-4 py-3 md:px-5">
          <div className="flex flex-wrap gap-2 pt-1.5">
            <Chip on={tab === "due"} onClick={() => setTab("due")}>{gu ? "બાકી" : "Due"} {dueRows.length}</Chip>
            <Chip on={tab === "paid"} onClick={() => setTab("paid")}>{t("paid")} {paidRows.length}</Chip>
          </div>
          {shown.length === 0 && <p className="py-6 text-center text-sm text-muted">{gu ? "અહીં કોઈ નથી." : "Nobody here."}</p>}
          <ul>
            {shown.map(({ s, st }) => (
              <li key={s.id} className="border-b border-line py-3 last:border-0">
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar name={s.name} photo={s.photoUrl} />
                  <Link href={`/admin/student?id=${s.id}`} className="min-w-0 flex-[1_1_160px]">
                    <p className="truncate text-[15px] font-semibold">{s.name}</p>
                    <p className="truncate text-xs text-muted">
                      {batchLabel(db, s, lang)} · {inr(st.kind === "paid" ? st.payment.amount : s.monthlyFee)}
                    </p>
                  </Link>
                  <FeeBadge state={st} />
                  {st.kind !== "paid" && (
                    <div className="flex items-center gap-2">
                      <WaButton href={reminderLink(db, s, lang, month)} label={`${t("remind")} ${s.name}`} compact />
                      <Button className="min-h-9 px-2.5 text-[13px]" onClick={() => setPaying(paying === s.id ? null : s.id)} aria-expanded={paying === s.id}>{t("markPaid")}</Button>
                    </div>
                  )}
                </div>
                {paying === s.id && (() => {
                  const b = batchOf(db, s);
                  const fee3 = b?.fee3 && planSaving(s.monthlyFee, b.fee3) ? b.fee3 : 0;
                  const use3 = plan3 && fee3 > 0;
                  return (
                    <div className="mt-3 flex flex-col gap-2.5 rounded-xl bg-ink p-3">
                      {fee3 > 0 && (
                        <div className="flex flex-wrap gap-2">
                          <Chip on={!use3} onClick={() => setPlan3(false)}>{gu ? "1 મહિનો" : "1 month"} · {inr(s.monthlyFee)}</Chip>
                          <Chip on={use3} onClick={() => setPlan3(true)}>{gu ? "3 મહિના" : "3 months"} · {inr(fee3)}</Chip>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] text-muted">{inr(use3 ? fee3 : s.monthlyFee)} {gu ? "કેવી રીતે?" : "paid by"}</span>
                        {PAY_METHODS.map((m) => <Chip key={m} onClick={() => quickPay(s.id, s.monthlyFee, m, use3 ? fee3 : 0)}>{methodLabel(m, lang)}</Chip>)}
                      </div>
                    </div>
                  );
                })()}
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Toast message={toast} />
    </>
  );
}
