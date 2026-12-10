"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Chip, Field, LangToggle, Logo, cx, inputCls } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import type { AgeGroup } from "@/lib/types";
import { daysLabel, normalizePhone, time12, waLink } from "@/lib/utils";
import { DanceLoader, MiniDancer } from "@/components/DanceLoader";

type Result = { kind: "ok"; token: string } | { kind: "exists" } | null;

/** Shrinks a camera photo to a 512px square JPEG (about 50 KB) before upload. */
async function squareJpeg(file: Blob, flip = false): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  if (flip) {
    ctx.translate(512, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 512, 512);
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("photo"))), "image/jpeg", 0.82));
}

export default function JoinForm() {
  const { lang, tx } = useLang();
  const { db, ready } = useStore();
  const gu = lang === "gu";
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState<AgeGroup>("adult");
  const [parent, setParent] = useState("");
  const [programId, setProgramId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [notes, setNotes] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);

  const programs = db.programs.filter((p) => db.batches.some((b) => b.programId === p.id && b.visible && b.start));
  const batches = db.batches.filter((b) => b.programId === programId && b.visible && b.start);

  async function flipPhoto() {
    if (!photo) return;
    const blob = await squareJpeg(photo.blob, true);
    setPhoto({ blob, url: URL.createObjectURL(blob) });
  }

  async function pickPhoto(f?: File) {
    if (!f) return;
    try {
      const blob = await squareJpeg(f);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError(gu ? "ફોટો ખૂલ્યો નહીં. બીજો ફોટો અજમાવો." : "Couldn't open that photo. Try another one.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (trap) return; // bots fill hidden fields
    const ph = normalizePhone(phone);
    if (name.trim().length < 2) return setError(gu ? "તમારું પૂરું નામ લખો." : "Please enter your full name.");
    if (ph.length !== 12) return setError(gu ? "10 અંકનો WhatsApp નંબર લખો." : "Please enter a 10-digit WhatsApp number.");
    if (age === "kid" && parent.trim().length < 2) return setError(gu ? "માતા-પિતાનું નામ લખો." : "Please enter a parent's name.");
    if (!batchId) return setError(gu ? "તમારો ક્લાસ અને બેચ પસંદ કરો." : "Please choose your class and batch.");
    setError(null);
    setBusy(true);
    let photoPath: string | null = null;
    if (photo) {
      const path = `selfie/${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage.from("student-photos").upload(path, photo.blob, { contentType: "image/jpeg" });
      if (!up.error) photoPath = path;
    }
    const { data, error: err } = await supabase.rpc("register_student", {
      p_name: name.trim(),
      p_phone: ph,
      p_batch_id: batchId,
      p_age_group: age,
      p_parent_name: age === "kid" ? parent.trim() : null,
      p_photo_path: photoPath,
      p_notes: notes.trim() || null,
    });
    setBusy(false);
    const status = (data as { status?: string; token?: string } | null)?.status;
    if (err || !status) return setError(gu ? "સાચવી ન શક્યા. ઇન્ટરનેટ તપાસીને ફરી પ્રયાસ કરો." : "Couldn't save. Check your internet and try again.");
    if (status === "ok") return setResult({ kind: "ok", token: (data as { token: string }).token });
    if (status === "exists") return setResult({ kind: "exists" });
    if (status === "bad_phone") return setError(gu ? "નંબર સાચો નથી લાગતો." : "That number doesn't look right.");
    if (status === "busy") return setError(gu ? "હમણાં ઘણા લોકો જોડાઈ રહ્યા છે. થોડી વાર પછી પ્રયાસ કરો." : "Lots of sign-ups right now. Please try again in a few minutes.");
    setError(gu ? "કંઈક ખોટું થયું. ફરી પ્રયાસ કરો." : "Something went wrong. Please try again.");
  }

  if (result) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-5 p-6 text-center">
        <Logo size={64} />
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- local preview
          <img src={photo.url} alt="" className="size-28 rounded-full border-4 border-gold object-cover" />
        )}
        <h1 className="font-display text-3xl font-extrabold">
          {result.kind === "ok" ? (gu ? "સ્વાગત છે, " : "Welcome, ") + name.trim().split(" ")[0] + "!" : gu ? "તમે પહેલેથી જોડાયેલા છો" : "You're already registered"}
        </h1>
        <p className="text-muted">
          {result.kind === "ok"
            ? gu ? "તમારી પ્રોફાઇલ સચવાઈ ગઈ. નીચેની લિંક તમારું પેજ છે: ક્લાસ, ફી અને ચૂકવણી." : "Your profile is saved. The link below is your own page for your class, fees and payments."
            : gu ? "આ નામ અને નંબર સાથે પ્રોફાઇલ પહેલેથી છે. કંઈ બદલવું હોય તો સ્ટુડિયોને કહો." : "A profile with this name and number already exists. Ask the studio if anything needs changing."}
        </p>
        {result.kind === "ok" && (
          <Link href={`/s/${result.token}`} className="inline-flex min-h-13 w-full items-center justify-center rounded-xl bg-gold text-base font-extrabold text-on-gold">
            {gu ? "મારું પેજ ખોલો" : "Open my page"}
          </Link>
        )}
        <a href={waLink(db.settings.studioPhone)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gold">
          {gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}
        </a>
      </div>
    );
  }

  return (
    <div className="px-4 pb-12 pt-5">
      <form onSubmit={submit} className="mx-auto flex max-w-lg flex-col gap-5">
        <div className="flex items-center justify-between">
          <Logo size={50} />
          <LangToggle />
        </div>
        <div>
          <h1 className="font-display text-[28px] font-extrabold leading-tight">{gu ? "DMatrix માં જોડાઓ" : "Join DMatrix"}</h1>
          <p className="mt-1 text-[15px] text-muted">{gu ? "નવા અને હાલના બધા વિદ્યાર્થીઓ માટે. એક મિનિટ લાગશે." : "For new and current students. Takes one minute."}</p>
        </div>

        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 text-left">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview
            <img src={photo.url} alt="" className="size-20 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-gold text-gold"><Icon name="plus" size={28} /></span>
          )}
          <span>
            <span className="block font-bold">{photo ? (gu ? "ફોટો બદલો" : "Change photo") : gu ? "પ્રોફાઇલ ફોટો લો" : "Take a profile photo"}</span>
            <span className="text-sm text-muted">{gu ? "સેલ્ફી સૌથી સારી. ગેલેરીમાંથી પણ પસંદ કરી શકો." : "A selfie is perfect. You can also pick one from your gallery."}</span>
          </span>
        </button>
        {photo && (
          <button type="button" onClick={flipPhoto} className="-mt-3 self-start text-sm font-bold text-gold">
            {gu ? "ફોટો ઊંધો લાગે છે? ફેરવો" : "Photo looks mirrored? Flip it"}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />

        <Field label={(gu ? "પૂરું નામ" : "Full name") + " *"}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={gu ? "તમારું નામ" : "Your name"} />
        </Field>
        <Field label={(gu ? "WhatsApp નંબર" : "WhatsApp number") + " *"}>
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="98XXX XXXXX" />
        </Field>

        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-medium text-soft">{gu ? "કોણ જોડાય છે?" : "Who is joining?"}</p>
          <div className="flex flex-wrap gap-2">
            {(["adult", "teen", "kid"] as AgeGroup[]).map((a) => (
              <Chip key={a} on={age === a} onClick={() => setAge(a)}>
                {a === "adult" ? (gu ? "પુખ્ત" : "Adult") : a === "teen" ? (gu ? "ટીનેજર" : "Teen") : gu ? "બાળક" : "Child"}
              </Chip>
            ))}
          </div>
        </div>
        {age === "kid" && (
          <Field label={(gu ? "માતા-પિતાનું નામ" : "Parent's name") + " *"}>
            <input className={inputCls} value={parent} onChange={(e) => setParent(e.target.value)} />
          </Field>
        )}

        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-medium text-soft">{gu ? "તમારો ક્લાસ" : "Your class"} *</p>
          {!ready && <DanceLoader size={52} className="py-2" label={gu ? "ક્લાસ લાવી રહ્યા છીએ…" : "Getting classes…"} />}
          <div className="flex flex-wrap gap-2">
            {programs.map((p) => (
              <Chip key={p.id} on={programId === p.id} onClick={() => { setProgramId(p.id); setBatchId(db.batches.find((b) => b.programId === p.id && b.visible && b.start)?.id ?? ""); }}>
                {tx(p.name)}
              </Chip>
            ))}
          </div>
          {batches.length > 1 && (
            <div className="flex flex-col gap-2">
              {batches.map((b) => (
                <button key={b.id} type="button" onClick={() => setBatchId(b.id)} className={cx("rounded-xl border p-3 text-left text-sm", batchId === b.id ? "border-gold bg-line" : "border-line-2")}>
                  <span className="font-bold">{tx(b.name)}</span> · {daysLabel(b.days, lang)} · {time12(b.start)}
                </button>
              ))}
            </div>
          )}
        </div>

        <Field label={gu ? "કંઈ જણાવવું છે? (વૈકલ્પિક)" : "Anything we should know? (optional)"}>
          <textarea rows={2} className={cx(inputCls, "py-3")} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={gu ? "આરોગ્ય, ઇજા, ધ્યેય" : "Health, injuries, goals"} />
        </Field>
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />

        {error && <p role="alert" className="text-sm font-semibold text-bad">{error}</p>}
        <button type="submit" disabled={busy} className="inline-flex min-h-13 items-center justify-center rounded-xl bg-gold text-[17px] font-extrabold text-on-gold disabled:opacity-60">
          {busy ? <><MiniDancer className="mr-2 text-on-gold" />{gu ? "સાચવી રહ્યા છીએ…" : "Saving…"}</> : gu ? "પ્રોફાઇલ સાચવો" : "Save my profile"}
        </button>
        <p className="text-center text-xs text-muted">{gu ? "તમારો ફોટો અને નંબર ફક્ત સ્ટુડિયો જોઈ શકે છે." : "Only the studio can see your photo and number."}</p>
      </form>
    </div>
  );
}
