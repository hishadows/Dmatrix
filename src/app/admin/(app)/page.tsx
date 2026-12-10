"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { SignupQRButton } from "@/components/SignupQR";
import { Icon } from "@/components/icons";
import { Avatar, ButtonLink, Card, FeeBadge, H2, Stat, WaButton } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { reminderLink } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { batchLabel, feeState, inr, monthKey, monthName, time12 } from "@/lib/utils";

export default function AdminHome() {
  const { t, lang, tx } = useLang();
  const { db } = useStore();
  const [now] = useState(() => new Date());
  const month = monthKey(now);
  const active = db.students.filter((s) => s.active);
  const states = active.map((s) => ({ s, st: feeState(db, s, month) }));
  const due = states.filter((x) => x.st.kind === "late" || x.st.kind === "today").sort((a, b) => (b.st.kind === "late" ? b.st.days : 0) - (a.st.kind === "late" ? a.st.days : 0));
  const collected = db.payments.filter((p) => p.month === month).reduce((n, p) => n + p.amount, 0);
  const dueAmount = due.reduce((n, x) => n + x.s.monthlyFee, 0);
  const dow = now.getDay();
  const today = db.batches.filter((b) => b.days.includes(dow)).sort((a, b) => a.start.localeCompare(b.start));
  const gu = lang === "gu";
  const dateLabel = now.toLocaleDateString(gu ? "gu-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <PageHeader
        title={t("namaste")}
        sub={dateLabel}
        actions={
          <>
            <SignupQRButton />
            <ButtonLink href="/admin/students/new" kind="primary">
              <Icon name="plus" size={18} strokeWidth={2.4} />
              {t("addStudent")}
            </ButtonLink>
            <ButtonLink href="/admin/fees">
              <Icon name="check" size={18} />
              {t("markPaid")}
            </ButtonLink>
          </>
        }
      />
      <SignupQRButton className="w-full md:hidden" />
      <div className="flex gap-2.5 md:hidden">
        <ButtonLink href="/admin/students/new" kind="primary" className="flex-1">
          <Icon name="plus" size={18} strokeWidth={2.4} />
          {t("addStudent")}
        </ButtonLink>
        <ButtonLink href="/admin/fees" className="flex-1">
          <Icon name="check" size={18} />
          {t("markPaid")}
        </ButtonLink>
      </div>

      <div className="grid grid-cols-3 gap-2.5 md:gap-4">
        <Stat label={t("activeStudents")} value={String(active.length)} sub={gu ? `${db.batches.length} બેચમાં` : `in ${db.batches.length} batches`} />
        <Stat label={t("collected")} value={inr(collected)} sub={monthName(month, lang)} />
        <Stat label={t("feesDue")} value={inr(dueAmount)} sub={gu ? `${due.length} વિદ્યાર્થીઓ` : `${due.length} students`} highlight />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <H2>{t("feesDue")}</H2>
            <Link href="/admin/fees" className="text-sm font-semibold text-gold">{t("seeAll")}</Link>
          </div>
          {due.length === 0 && <p className="text-sm text-muted">{gu ? "બધાએ ફી ભરી દીધી છે." : "Everyone has paid. Nice!"}</p>}
          <ul>
            {due.slice(0, 6).map(({ s, st }) => (
              <li key={s.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <Avatar name={s.name} photo={s.photoUrl} />
                <Link href={`/admin/student?id=${s.id}`} className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[15px] font-semibold">{s.name}</span>
                  <span className="truncate text-xs text-muted">{batchLabel(db, s, lang)} · {inr(s.monthlyFee)}</span>
                </Link>
                <FeeBadge state={st} />
                <WaButton href={reminderLink(db, s, lang, month)} label={t("remind")} />
              </li>
            ))}
          </ul>
          {due.length > 6 && <ButtonLink href="/admin/fees">{t("seeAll")} ({due.length})</ButtonLink>}
        </Card>

        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <H2>{t("todaysBatches")}</H2>
            {today.length === 0 && <p className="text-sm text-muted">{t("noClassToday")}</p>}
            <ul>
              {today.map((b) => {
                const p = db.programs.find((x) => x.id === b.programId);
                const count = active.filter((s) => s.batchId === b.id).length;
                return (
                  <li key={b.id} className="flex items-center justify-between border-b border-line py-2 last:border-0">
                    <div>
                      <p className="text-sm font-semibold">{p ? tx(p.name) : ""}, {tx(b.name)}</p>
                      <p className="text-xs text-muted">{time12(b.start)} – {time12(b.end)}</p>
                    </div>
                    <span className="text-[13px] text-soft">{count} / {b.capacity}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
