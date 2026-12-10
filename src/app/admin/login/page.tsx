"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field, LangToggle, Logo, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function LoginPage() {
  const { lang } = useLang();
  const { login } = useStore();
  const router = useRouter();
  const [who, setWho] = useState("");
  const gu = lang === "gu";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    login(who.trim() || "Admin");
    router.push("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-4 rounded-2xl border border-line bg-panel px-7 py-8">
        <Logo size={96} className="self-center rounded-2xl" />
        <div className="text-center">
          <h1 className="font-display text-[26px] font-extrabold">{gu ? "એડમિન લૉગિન" : "Admin login"}</h1>
          <p className="mt-1 text-sm text-muted">{gu ? "સ્ટુડિયો માલિક અને સ્ટાફ માટે" : "For the studio owner and staff"}</p>
        </div>
        <Field label={gu ? "ફોન અથવા ઇમેઇલ" : "Phone or email"}>
          <input className={inputCls} value={who} onChange={(e) => setWho(e.target.value)} autoComplete="username" placeholder="98XXX XXXXX" />
        </Field>
        <Field label={gu ? "પાસવર્ડ" : "Password"}>
          <input className={inputCls} type="password" autoComplete="current-password" placeholder="••••••••" />
        </Field>
        <Button kind="primary" type="submit" className="w-full">
          {gu ? "લૉગ ઇન" : "Log in"}
        </Button>
        <p className="rounded-xl bg-ink p-3 text-center text-xs text-muted">
          {gu ? "ડેમો: કોઈપણ પાસવર્ડ ચાલશે. સાચું લૉગિન ડેટાબેઝ સાથે આવશે." : "Demo: any password works. Real login comes with the database."}
        </p>
        <LangToggle className="self-center" />
      </form>
    </div>
  );
}
