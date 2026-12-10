"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/AdminShell";
import { Icon } from "@/components/icons";
import { TemplateEditor } from "@/components/TemplateEditor";
import { Avatar, Badge, Button, Card, Field, H2, LangToggle, Toast, cx, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { useTheme } from "@/lib/theme";
import type { Settings } from "@/lib/types";
import { normalizePhone, uid } from "@/lib/utils";


export default function MorePage() {
  const { t, lang } = useLang();
  const { db, saveSettings, logout } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const gu = lang === "gu";
  const [s, setS] = useState<Settings>(db.settings);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "" });
  const [toast, setToast] = useState<string | null>(null);

  const save = (next = s) => {
    saveSettings(next);
    setToast(gu ? "સાચવ્યું" : "Saved");
    setTimeout(() => setToast(null), 2000);
  };
  const field = (k: keyof Settings) => ({
    value: String(s[k] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: e.target.value }),
  });

  return (
    <>
      <PageHeader title={t("more")} sub={gu ? "સ્ટુડિયો સેટિંગ, પેમેન્ટ, સંદેશા અને એડમિન" : "Studio settings, payments, messages and admins"} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <H2>{gu ? "પેમેન્ટ" : "Payments"}</H2>
          <Field label={gu ? "સ્ટુડિયો UPI ID" : "Studio UPI ID"}><input className={inputCls} {...field("upiId")} placeholder="name@okaxis" /></Field>
          <Field label={gu ? "ચૂકવતી વખતે દેખાતું નામ" : "Name shown when paying"}><input className={inputCls} {...field("payeeName")} /></Field>
          <p className="text-[13px] leading-relaxed text-muted">
            {gu ? "દરેક વિદ્યાર્થીની લિંક પરનો QR અને GPay, PhonePe, Paytm બટન આ UPI ID વાપરે છે. કોઈ ચાર્જ નથી." : "The QR code and GPay, PhonePe and Paytm buttons on every student link use this UPI ID. No fees."}
          </p>
          <Button kind="primary" onClick={() => save()}>{t("save")}</Button>
        </Card>



        <Card>
          <H2>{gu ? "એડમિન" : "Admins"}</H2>
          <ul className="flex flex-col gap-3">
            {s.admins.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <Avatar name={a.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{a.name}</p>
                  <p className="text-xs text-muted">{a.email || (gu ? "પૂર્ણ ઍક્સેસ" : "Full access")}</p>
                </div>
                <Badge kind={a.role === "owner" ? "paid" : "off"}>{a.role === "owner" ? (gu ? "માલિક" : "Owner") : "Admin"}</Badge>
                {a.role !== "owner" && (
                  <button type="button" aria-label={`Remove ${a.name}`} onClick={() => {
                      const next = { ...s, admins: s.admins.filter((x) => x.id !== a.id) };
                      setS(next);
                      save(next);
                    }} className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-line">
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="grid gap-2.5 md:grid-cols-[1fr_1fr_auto]">
            <input className={inputCls} aria-label={gu ? "નામ" : "Name"} placeholder={gu ? "નામ" : "Name"} value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} />
            <input className={inputCls} type="email" aria-label={gu ? "ઇમેઇલ" : "Email"} placeholder={gu ? "ઇમેઇલ" : "Email"} value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
            <Button
              onClick={() => {
                if (!newAdmin.name.trim() || !/^\S+@\S+\.\S+$/.test(newAdmin.email.trim())) return;
                const next = { ...s, admins: [...s.admins, { id: uid("a"), name: newAdmin.name.trim(), email: newAdmin.email.trim().toLowerCase(), role: "admin" as const }] };
                setS(next);
                save(next);
                setNewAdmin({ name: "", email: "" });
              }}
            >
              <Icon name="plus" size={16} strokeWidth={2.4} />{gu ? "ઉમેરો" : "Add admin"}
            </Button>
          </div>
        </Card>

        <Card>
          <H2>{gu ? "સ્ટુડિયો પ્રોફાઇલ" : "Studio profile"}</H2>
          <Field label={gu ? "સ્ટુડિયો નામ" : "Studio name"}><input className={inputCls} {...field("studioName")} /></Field>
          <Field label={gu ? "સરનામું" : "Address"}><input className={inputCls} {...field("address")} /></Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label={gu ? "WhatsApp નંબર" : "WhatsApp number"}><input className={inputCls} inputMode="tel" {...field("studioPhone")} /></Field>
            <Field label="Instagram"><input className={inputCls} {...field("instagram")} /></Field>
          </div>
          <Field label={gu ? "Google Maps / રિવ્યૂ લિંક" : "Google Maps or reviews link"}><input className={inputCls} {...field("googleLink")} /></Field>
          <Button kind="primary" onClick={() => save({ ...s, studioPhone: normalizePhone(s.studioPhone) })}>{t("save")}</Button>
        </Card>

        <Card>
          <H2>{gu ? "વેબસાઇટ અને એપ" : "Website and app"}</H2>
          <Link href="/" className="flex min-h-11 items-center justify-between border-b border-line">
            <span>{gu ? "જાહેર વેબસાઇટ જુઓ" : "View public website"}</span>
            <Icon name="chev" size={18} />
          </Link>
          <div className="flex min-h-11 items-center justify-between border-b border-line">
            <span>{gu ? "ભાષા" : "Language"}</span>
            <LangToggle />
          </div>
          <div className="flex flex-col gap-2 border-b border-line py-3">
            <span>{gu ? "દેખાવ" : "Appearance"}</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line-2 bg-ink p-1" role="radiogroup" aria-label={gu ? "દેખાવ" : "Appearance"}>
              {([
                ["system", gu ? "ફોન મુજબ" : "Phone setting"],
                ["light", gu ? "લાઇટ" : "Light"],
                ["dark", gu ? "ડાર્ક" : "Dark"],
              ] as const).map(([c, label]) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={theme.choice === c}
                  onClick={() => theme.set(c)}
                  className={cx("min-h-10 rounded-xl text-[13px] font-bold", theme.choice === c ? "bg-gold text-on-gold" : "text-soft")}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={async () => { await logout(); router.push("/admin/login"); }} className="flex min-h-11 items-center gap-2.5 font-semibold text-bad">
            <Icon name="out" size={18} />{t("logout")}
          </button>
        </Card>

        <TemplateEditor settings={s} onSave={(next) => { setS(next); save(next); }} />
      </div>
      <Toast message={toast} />
    </>
  );
}
