"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Badge, Card, ExtLink, FeeBadge, H2, LangToggle, Logo } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { methodLabel, batchLong, batchOf, feeState, inr, monthKey, monthName, planSaving, prettyPhone, shortDate, telLink, upiLink, waLink } from "@/lib/utils";
import { DanceLoader } from "@/components/DanceLoader";

export default function StudentPortal({ token }: { token: string }) {
  const { lang } = useLang();
  const { db, ready: storeReady, loadPortal } = useStore();
  const [loaded, setLoaded] = useState(false);
  const ready = storeReady && loaded;
  useEffect(() => {
    if (!storeReady) return;
    let alive = true;
    loadPortal(token).then(() => alive && setLoaded(true));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per token after the store is ready
  }, [storeReady, token]);
  const gu = lang === "gu";
  const s = ready ? db.students.find((x) => x.token === token) : undefined;
  const month = ready ? monthKey() : "";
  const [months, setMonths] = useState<1 | 3>(1);
  const sb = s ? db.batches.find((x) => x.id === s.batchId) : undefined;
  const fee3 = s && sb && planSaving(s.monthlyFee, sb.fee3) ? sb.fee3 : 0;
  const saving = s && fee3 ? planSaving(s.monthlyFee, fee3) : null;
  const use3 = months === 3 && fee3 > 0;
  const amount = use3 ? fee3 : (s?.monthlyFee ?? 0);
  const note = s ? `DMatrix ${use3 ? "3 months from " : ""}${monthName(month, "en", true)} ${s.name}` : "";
  const [payBy, setPayBy] = useState<"phonepe" | "cash">("phonepe");
  const upi = s ? upiLink(db.settings.upiId, db.settings.payeeName, amount, note) : "";
  // Opens PhonePe directly; a plain upi:// link can open WhatsApp or another default UPI app.
  const phonepe = upi.replace(/^upi:\/\/pay/, "phonepe://pay");
  const [qr, setQr] = useState<string>("");

  useEffect(() => {
    if (!upi) return;
    QRCode.toDataURL(upi, { margin: 1, width: 240, color: { dark: "#0e0e10", light: "#ffffff" } }).then(setQr).catch(() => setQr(""));
  }, [upi]);

  if (!ready) return <DanceLoader screen label={gu ? "તમારી વિગતો લાવી રહ્યા છીએ…" : "Getting your details…"} />;

  if (!s) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <Logo size={72} />
        <h1 className="font-display text-2xl font-extrabold">{gu ? "લિંક મળી નથી" : "Link not found"}</h1>
        <p className="text-muted">{gu ? "કૃપા કરીને સ્ટુડિયો પાસેથી નવી લિંક મંગાવો." : "Please ask the studio to send you a new link."}</p>
        <ExtLink kind="wa" className="rounded-xl" href={waLink(db.settings.studioPhone)}><Icon name="wa" size={16} strokeWidth={2.2} />{gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}</ExtLink>
      </div>
    );
  }

  const b = batchOf(db, s);
  const st = feeState(db, s, month);
  const history = db.payments.filter((p) => p.studentId === s.id).sort((a, c) => c.month.localeCompare(a.month));
  const paidMsg = gu
    ? `નમસ્તે, હું ${s.name}. મેં ${monthName(month, "gu")} ની ફી ${inr(amount)} ચૂકવી છે. સ્ક્રીનશૉટ મોકલું છું.`
    : `Hi, this is ${s.name}. I have paid ${inr(amount)} for ${use3 ? `3 months from ${monthName(month, "en")}` : monthName(month, "en")}. Sending the screenshot.`;
  const unpaid = s.active && st.kind !== "paid";

  return (
    <div className="px-4 pb-10 pt-5">
      <div className="mx-auto flex max-w-[920px] flex-col gap-5">
        <div className="flex items-center justify-between">
          <Logo size={50} />
          <LangToggle />
        </div>
        <div>
          <h1 className="font-display text-[30px] font-extrabold">{gu ? "નમસ્તે" : "Hi"}, {s.name.split(" ")[0]}</h1>
          <p className="mt-1 text-[15px] text-muted">{b ? batchLong(db, b, lang) : ""}</p>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-2">
          <Card className={unpaid ? "border-gold" : ""}>
            <div className="flex items-end justify-between gap-2.5">
              <div>
                <p className="text-[13px] text-muted">{monthName(month, lang)} {gu ? "ની ફી" : "fee"}</p>
                <p className="font-display text-[38px] font-black">{inr(st.kind === "paid" ? st.payment.amount : amount)}</p>
              </div>
              <FeeBadge state={st} />
            </div>
            {unpaid ? (
              <>
                {fee3 > 0 && saving && (
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={gu ? "પ્લાન" : "Plan"}>
                    <button type="button" role="radio" aria-checked={!use3} onClick={() => setMonths(1)} className={`rounded-xl border p-3 text-left ${!use3 ? "border-gold bg-line" : "border-line-2"}`}>
                      <span className="block text-[13px] text-muted">{gu ? "1 મહિનો" : "1 month"}</span>
                      <span className="text-lg font-black">{inr(s.monthlyFee)}</span>
                    </button>
                    <button type="button" role="radio" aria-checked={use3} onClick={() => setMonths(3)} className={`relative rounded-xl border p-3 text-left ${use3 ? "border-gold bg-gold/15" : "border-line-2"}`}>
                      <span className="absolute -top-2.5 right-2 rounded-full bg-gold px-2 py-0.5 text-[11px] font-black text-on-gold">{gu ? `${saving.pct}% બચત` : `SAVE ${saving.pct}%`}</span>
                      <span className="block text-[13px] text-muted">{gu ? "3 મહિના" : "3 months"}</span>
                      <span className="text-lg font-black text-gold">{inr(fee3)}</span> <span className="text-xs text-muted line-through">{inr(saving.full)}</span>
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={gu ? "કેવી રીતે ચૂકવશો?" : "How will you pay?"}>
                  {(["phonepe", "cash"] as const).map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={payBy === m} onClick={() => setPayBy(m)} className={`min-h-12 rounded-xl border text-[15px] font-bold ${payBy === m ? "border-gold bg-gold text-on-gold" : "border-line-2"}`}>
                      {m === "phonepe" ? "PhonePe" : gu ? "રોકડ" : "Cash"}
                    </button>
                  ))}
                </div>
                {payBy === "phonepe" ? (
                  <>
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-4 text-on-gold">
                      {qr ? (
                        // eslint-disable-next-line @next/next/no-img-element -- generated data URL
                        <img src={qr} alt={gu ? "PhonePe / UPI QR કોડ" : "PhonePe / UPI QR code"} width={220} height={220} className="size-[220px]" />
                      ) : (
                        <div className="size-[220px] rounded-lg bg-zinc-100" aria-hidden="true" />
                      )}
                      <p className="text-center text-sm font-semibold">{gu ? `PhonePe થી સ્કેન કરો · ${inr(amount)}` : `Scan in PhonePe · ${inr(amount)}`}</p>
                      <p className="text-xs text-zinc-500">{db.settings.upiId}</p>
                    </div>
                    <a href={phonepe} className="inline-flex min-h-13 items-center justify-center rounded-xl bg-[#5f259f] text-base font-extrabold text-white">
                      {gu ? `PhonePe માં ${inr(amount)} ચૂકવો` : `Pay ${inr(amount)} in PhonePe`}
                    </a>
                    <p className="text-center text-xs text-muted">{gu ? "બીજા ફોનથી ખોલ્યું હોય તો ઉપરનો QR સ્કેન કરો." : "On another device? Scan the QR above with PhonePe."}</p>
                  </>
                ) : (
                  <div className="flex flex-col gap-2.5 rounded-xl bg-ink p-4">
                    <p className="text-[15px] font-semibold">{gu ? `ક્લાસમાં ${inr(amount)} રોકડ આપો.` : `Pay ${inr(amount)} in cash at class.`}</p>
                    <p className="text-sm text-muted">{gu ? "પ્રશ્ન હોય તો DMatrix નો સંપર્ક કરો:" : "Questions? Contact DMatrix:"}</p>
                    <a href={telLink(db.settings.studioPhone)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-2 font-bold">
                      <Icon name="phone" size={16} />{prettyPhone(db.settings.studioPhone)}
                    </a>
                  </div>
                )}
                <a href={waLink(db.settings.studioPhone, paidMsg)} target="_blank" rel="noopener noreferrer" className="text-center text-sm font-semibold text-gold">
                  {gu ? "ચૂકવી દીધું? DMatrix ને સ્ક્રીનશૉટ મોકલો" : "Already paid? Send the screenshot to DMatrix"}
                </a>
              </>
            ) : (
              <p className="text-sm text-soft">{st.kind === "paid" ? (gu ? "આભાર! આ મહિનાની ફી મળી ગઈ છે." : "Thank you! This month's fee is received.") : ""}</p>
            )}
          </Card>

          <div className="flex min-w-0 flex-col gap-5">
            <Card>
              <H2>{gu ? "તમારો ક્લાસ" : "Your class"}</H2>
              <p className="text-[15px]">{b ? batchLong(db, b, lang) : "–"}</p>
              <div className="flex flex-wrap gap-2">
                <Badge kind="off">{inr(s.monthlyFee)} / {gu ? "મહિનો" : "month"}</Badge>
                <Badge kind="off">{gu ? `દર મહિને ${s.dueDay} તારીખે` : `Due on the ${s.dueDay}th`}</Badge>
              </div>
              <ExtLink kind="wa" className="rounded-xl" href={waLink(db.settings.studioPhone)}><Icon name="wa" size={16} strokeWidth={2.2} />{gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}</ExtLink>
            </Card>
            <Card>
              <H2>{gu ? "ચૂકવણી ઇતિહાસ" : "Payment history"}</H2>
              {history.length === 0 && <p className="text-sm text-muted">{gu ? "હજી કોઈ ચૂકવણી નથી." : "No payments yet."}</p>}
              <ul>
                {history.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex justify-between gap-2 border-b border-line py-2.5 text-sm last:border-0">
                    <span>{monthName(p.month, lang)}</span>
                    <span className="text-muted">{shortDate(p.paidOn)} · {methodLabel(p.method, lang)}</span>
                    <span className="font-bold">{inr(p.amount)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
        <p className="text-center text-xs text-muted">{gu ? "આ લિંક ફક્ત તમારા માટે છે. કોઈ સાથે શેર ન કરો." : "This link is only for you. Please do not share it."}</p>
      </div>
    </div>
  );
}
