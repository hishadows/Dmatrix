"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { Icon } from "./icons";
import { Button, Logo, cx } from "./ui";

const joinUrl = () => `${window.location.origin}/join`;

/** Button that opens a full-screen sign-up QR to show in class, with share, download and copy. */
export function SignupQRButton({ className }: { className?: string }) {
  const { lang } = useLang();
  const gu = lang === "gu";
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!open || qr) return;
    const u = joinUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the link needs window.location, known only in the browser
    setUrl(u);
    QRCode.toDataURL(u, { margin: 2, width: 720, errorCorrectionLevel: "M", color: { dark: "#0e0e10", light: "#ffffff" } }).then(setQr).catch(() => setQr(""));
  }, [open, qr]);

  const message = gu
    ? `DMatrix માં તમારી પ્રોફાઇલ બનાવો (1 મિનિટ): ${url}`
    : `Set up your DMatrix student profile (takes 1 minute): ${url}`;

  async function share() {
    try {
      const blob = await (await fetch(qr)).blob();
      const file = new File([blob], "dmatrix-join-qr.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: message });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text: message, url });
        return;
      }
    } catch {
      return; // share sheet closed
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  }
  async function copy() {
    await navigator.clipboard?.writeText(url).catch(() => {});
    setNote(gu ? "લિંક કૉપી થઈ" : "Link copied");
    setTimeout(() => setNote(null), 1800);
  }

  return (
    <>
      <Button className={className} onClick={() => setOpen(true)}>
        <Icon name="qr" size={18} />
        {gu ? "જોડાવા QR" : "Sign-up QR"}
      </Button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={gu ? "જોડાવા માટે QR" : "Sign-up QR"} className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 overflow-y-auto bg-white p-5 text-ink">
          <button type="button" onClick={() => setOpen(false)} aria-label={gu ? "બંધ કરો" : "Close"} className="absolute right-4 top-4 flex size-12 items-center justify-center rounded-full bg-zinc-100">
            <Icon name="x" size={22} />
          </button>
          <div className="rounded-2xl bg-ink px-4 py-2"><Logo size={44} /></div>
          <h2 className="text-center font-display text-[26px] font-extrabold leading-tight sm:text-4xl">
            {gu ? "સ્કેન કરો અને પ્રોફાઇલ બનાવો" : "Scan to set up your profile"}
          </h2>
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated data URL
            <img src={qr} alt={gu ? "જોડાવા માટે QR કોડ" : "QR code to join"} className="aspect-square w-full max-w-[min(78vw,62vh)]" />
          ) : (
            <div className="aspect-square w-full max-w-[min(78vw,62vh)] animate-pulse rounded-xl bg-zinc-100" />
          )}
          <p className="break-all text-center text-sm font-semibold text-zinc-600">{url.replace(/^https?:\/\//, "")}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={share} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-wa px-5 font-extrabold text-ink"><Icon name="wa" size={18} strokeWidth={2.2} />{gu ? "શેર કરો" : "Share"}</button>
            <a href={qr} download="dmatrix-join-qr.png" className={cx("inline-flex min-h-12 items-center rounded-xl bg-zinc-100 px-5 font-bold", !qr && "pointer-events-none opacity-50")}>{gu ? "QR ડાઉનલોડ" : "Download QR"}</a>
            <button type="button" onClick={copy} className="inline-flex min-h-12 items-center rounded-xl bg-zinc-100 px-5 font-bold">{note ?? (gu ? "લિંક કૉપી" : "Copy link")}</button>
          </div>
        </div>
      )}
    </>
  );
}
