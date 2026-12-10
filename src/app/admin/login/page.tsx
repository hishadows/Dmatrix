"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field, LangToggle, Logo, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { MiniDancer } from "@/components/DanceLoader";

export default function LoginPage() {
  const { lang } = useLang();
  const { login, signUp } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const gu = lang === "gu";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || password.length < 6) return setMsg(gu ? "ઇમેઇલ અને ઓછામાં ઓછા 6 અક્ષરનો પાસવર્ડ લખો." : "Enter your email and a password of at least 6 characters.");
    setBusy(true);
    setMsg(null);
    const err = mode === "login" ? await login(email, password) : await signUp(email, password);
    setBusy(false);
    if (err) return setMsg(err);
    router.push("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-4 rounded-2xl border border-line bg-panel px-7 py-8">
        <Logo size={80} className="self-center" />
        <div className="text-center">
          <h1 className="font-display text-[26px] font-extrabold">{gu ? "એડમિન લૉગિન" : "Admin login"}</h1>
          <p className="mt-1 text-sm text-muted">{gu ? "સ્ટુડિયો માલિક અને સ્ટાફ માટે" : "For the studio owner and staff"}</p>
        </div>
        <Field label={gu ? "ઇમેઇલ" : "Email"}>
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="you@example.com" />
        </Field>
        <Field label={mode === "login" ? (gu ? "પાસવર્ડ" : "Password") : gu ? "નવો પાસવર્ડ બનાવો" : "Create a password"}>
          <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="••••••••" />
        </Field>
        <Button kind="primary" type="submit" className="w-full" disabled={busy}>
          {busy ? <MiniDancer className="text-ink" /> : mode === "login" ? (gu ? "લૉગ ઇન" : "Log in") : gu ? "એકાઉન્ટ બનાવો" : "Create account"}
        </Button>
        {msg && <p role="alert" className="text-center text-sm font-semibold text-[#ff8fa3]">{msg}</p>}
        <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMsg(null); }} className="text-center text-sm font-bold text-gold">
          {mode === "login" ? (gu ? "પહેલી વાર? પાસવર્ડ બનાવો" : "First time? Create your password") : gu ? "પહેલેથી એકાઉન્ટ છે? લૉગ ઇન કરો" : "Already have an account? Log in"}
        </button>
        <p className="rounded-xl bg-ink p-3 text-center text-xs text-muted">
          {gu ? "ફક્ત એડમિન લિસ્ટમાંના ઇમેઇલ જ લૉગ ઇન કરી શકે." : "Only emails on the studio's admin list can log in."}
        </p>
        <LangToggle className="self-center" />
      </form>
    </div>
  );
}
