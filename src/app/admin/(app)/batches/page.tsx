"use client";
import Link from "next/link";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { daysLabel, inr, time12 } from "@/lib/utils";

export default function BatchesPage() {
  const { lang, tx } = useLang();
  const { db } = useStore();
  const gu = lang === "gu";
  const studentsIn = (id: string) => db.students.filter((s) => s.active && s.batchId === id).length;
  const newLabel = gu ? "નવી બેચ" : "New batch";

  return (
    <>
      <PageHeader
        title={gu ? "પ્રોગ્રામ અને બેચ" : "Programs and batches"}
        sub={gu ? "બદલવા માટે બેચ પર ટેપ કરો" : "Tap a batch to change it"}
        actions={<ButtonLink kind="primary" href="/admin/batch?new=1"><Icon name="plus" size={16} strokeWidth={2.4} />{newLabel}</ButtonLink>}
      />
      <ButtonLink kind="primary" href="/admin/batch?new=1" className="md:hidden"><Icon name="plus" size={16} strokeWidth={2.4} />{newLabel}</ButtonLink>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {db.programs.map((p) => {
          const list = db.batches.filter((b) => b.programId === p.id);
          if (!list.length) return null;
          return (
            <Card key={p.id} className="gap-2">
              <p className="text-[13px] font-bold uppercase tracking-wider text-gold">{tx(p.name)}</p>
              {list.map((b) => (
                <Link key={b.id} href={`/admin/batch?id=${b.id}`} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-gold">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[15px] font-semibold">{tx(b.name)} {!b.visible && <Badge kind="off">{gu ? "છુપાયેલ" : "Hidden"}</Badge>}</p>
                    <p className="truncate text-xs text-muted">{b.start ? `${daysLabel(b.days, lang)} · ${time12(b.start)} – ${time12(b.end)}` : daysLabel([], lang)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{b.fee ? inr(b.fee) : gu ? "ભાવ મુજબ" : "Quote"}</p>
                    {b.fee3 > 0 && <p className="text-xs font-semibold text-gold">3 {gu ? "મહિના" : "mo"} {inr(b.fee3)}</p>}
                    {b.capacity > 0 && <p className="text-xs text-muted">{studentsIn(b.id)} / {b.capacity}</p>}
                  </div>
                  <Icon name="chev" size={18} className="text-muted" />
                </Link>
              ))}
            </Card>
          );
        })}
      </div>
      {db.batches.length === 0 && <p className="text-muted">{gu ? "હજુ કોઈ બેચ નથી." : "No batches yet."}</p>}
    </>
  );
}
