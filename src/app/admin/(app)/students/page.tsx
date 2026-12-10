"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { SignupQRButton } from "@/components/SignupQR";
import { Icon } from "@/components/icons";
import { Avatar, ButtonLink, Chip, FeeBadge, WaButton, cx, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { batchLabel, batchOf, feeState, monthKey, prettyPhone, shortDate, waLink } from "@/lib/utils";

type Filter = "all" | "due" | "inactive";

export default function StudentsPage() {
  const { t, lang, tx } = useLang();
  const { db } = useStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [program, setProgram] = useState("");
  const month = monthKey();
  const gu = lang === "gu";

  const rows = db.students.map((s) => {
    const st = feeState(db, s, month);
    const last = db.payments.filter((p) => p.studentId === s.id).sort((a, b) => b.paidOn.localeCompare(a.paidOn))[0];
    return { s, st, last };
  });
  const counts = {
    all: rows.filter((r) => r.s.active).length,
    due: rows.filter((r) => r.st.kind === "late" || r.st.kind === "today").length,
    inactive: rows.filter((r) => !r.s.active).length,
  };
  const needle = q.trim().toLowerCase();
  const shown = rows.filter(({ s, st }) => {
    if (filter === "all" && !s.active) return false;
    if (filter === "due" && !(st.kind === "late" || st.kind === "today")) return false;
    if (filter === "inactive" && s.active) return false;
    if (program && batchOf(db, s)?.programId !== program) return false;
    if (needle && !s.name.toLowerCase().includes(needle) && !s.phone.includes(needle.replace(/\D/g, "") || "~")) return false;
    return true;
  });

  return (
    <>
      <PageHeader
        title={t("students")}
        sub={gu ? `${counts.all} સક્રિય · ${counts.inactive} નિષ્ક્રિય` : `${counts.all} active · ${counts.inactive} inactive`}
        actions={
          <>
            <SignupQRButton />
            <ButtonLink href="/admin/students/new" kind="primary">
              <Icon name="plus" size={18} strokeWidth={2.4} />
              {t("addStudent")}
            </ButtonLink>
          </>
        }
      />
      <SignupQRButton className="w-full md:hidden" />
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="relative flex min-w-[240px] flex-1 items-center">
          <span className="absolute left-3.5 text-muted"><Icon name="search" size={18} /></span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("search")} placeholder={t("search")} className={cx(inputCls, "bg-panel pl-11")} />
        </label>
        <select value={program} onChange={(e) => setProgram(e.target.value)} aria-label={t("allPrograms")} className={cx(inputCls, "w-auto bg-panel")}>
          <option value="">{t("allPrograms")}</option>
          {db.programs.map((p) => <option key={p.id} value={p.id}>{tx(p.name)}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        <Chip on={filter === "all"} onClick={() => setFilter("all")}>{t("all")} {counts.all}</Chip>
        <Chip on={filter === "due"} onClick={() => setFilter("due")}>{t("feesDue")} {counts.due}</Chip>
        <Chip on={filter === "inactive"} onClick={() => setFilter("inactive")}>{t("inactive")} {counts.inactive}</Chip>
      </div>

      <section className="rounded-2xl border border-line bg-panel px-4 py-2 md:px-5">
        <div className="hidden grid-cols-[2fr_1.4fr_1.1fr_1fr_auto] gap-3 border-b border-line py-2.5 text-xs font-semibold uppercase tracking-wider text-muted md:grid">
          <span>{t("student")}</span><span>{t("phone")}</span><span>{t("lastPayment")}</span><span>{t("feeStatus")}</span><span>{t("contact")}</span>
        </div>
        {shown.length === 0 && <p className="py-6 text-center text-sm text-muted">{t("noResults")}</p>}
        <ul>
          {shown.map(({ s, st, last }) => (
            <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-3 last:border-0 md:grid-cols-[2fr_1.4fr_1.1fr_1fr_auto]">
              <Link href={`/admin/student?id=${s.id}`} className="flex min-w-0 items-center gap-3">
                <Avatar name={s.name} photo={s.photoUrl} />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{s.name}</p>
                  <p className="truncate text-xs text-muted">{s.source === "qr" && <span className="mr-1.5 rounded bg-gold/20 px-1.5 py-px font-bold text-gold">QR</span>}{batchLabel(db, s, lang)}</p>
                </div>
              </Link>
              <span className="hidden text-sm text-soft md:block">{prettyPhone(s.phone)}</span>
              <span className="hidden text-sm text-soft md:block">{last ? shortDate(last.paidOn) : "–"}</span>
              <span className="hidden md:block"><FeeBadge state={st} /></span>
              <div className="flex items-center gap-2">
                <span className="md:hidden"><FeeBadge state={st} /></span>
                <WaButton href={waLink(s.phone)} label={`WhatsApp ${s.name}`} compact />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <ButtonLink href="/admin/students/new" kind="primary" className="md:hidden">
        <Icon name="plus" size={18} strokeWidth={2.4} />
        {t("addStudent")}
      </ButtonLink>
    </>
  );
}
