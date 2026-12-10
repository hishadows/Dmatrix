"use client";
import Link from "next/link";
import { useState } from "react";
import { EVENTS, HERO, MOMENTS, PROGRAM_PHOTOS } from "@/lib/media";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { daysLabel, inr, normalizePhone, telLink, time12, waLink } from "@/lib/utils";
import { Icon } from "./icons";
import { MediaTile } from "./MediaTile";
import { Button, ButtonLink, ExtLink, Field, LangToggle, Logo, cx, inputCls } from "./ui";

const wrap = "px-4 sm:px-8 lg:px-14";

export default function PublicHome() {
  const { lang, tx } = useLang();
  const { db, addLead } = useStore();
  const gu = lang === "gu";
  const st = db.settings;
  const interests = [...db.programs.map((p) => p.name.en), "School trip or event"];
  const [join, setJoin] = useState({ name: "", phone: "", interest: interests[0] });
  const [event, setEvent] = useState({ name: "", phone: "", details: "" });
  const [sent, setSent] = useState<"join" | "event" | null>(null);
  const [err, setErr] = useState<"join" | "event" | null>(null);

  function submitJoin(e: React.FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(join.phone);
    if (!join.name.trim() || phone.length < 12) return setErr("join");
    setErr(null);
    addLead({ name: join.name.trim(), phone, interest: join.interest, source: "website" });
    window.open(waLink(st.studioPhone, `Hi DMatrix, I'm ${join.name.trim()}. I'd like to join ${join.interest}. My number: +${phone}`), "_blank", "noopener");
    setSent("join");
  }
  function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(event.phone);
    if (!event.name.trim() || phone.length < 12) return setErr("event");
    setErr(null);
    addLead({ name: event.name.trim(), phone, interest: "Event or trip", source: "event", note: event.details.trim() || undefined });
    window.open(waLink(st.studioPhone, `Hi DMatrix, I'm ${event.name.trim()}. I'd like to plan an event or trip: ${event.details.trim()}`), "_blank", "noopener");
    setSent("event");
  }

  const nav = [
    { href: "#moments", en: "Moments", gu: "યાદો" },
    { href: "#classes", en: "Classes", gu: "ક્લાસ" },
    { href: "#events", en: "Trips and events", gu: "પ્રવાસ અને પ્રસંગ" },
    { href: "#visit", en: "Visit", gu: "સરનામું" },
  ];

  return (
    <div className="pb-24 md:pb-0">
      <header className={cx("flex items-center justify-between gap-3 py-3.5", wrap)}>
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={48} />
          <span className="hidden font-display text-xl font-black sm:inline">DMATRIX</span>
        </Link>
        <nav className="hidden gap-7 text-[15px] font-semibold lg:flex" aria-label="Sections">
          {nav.map((n) => <a key={n.href} href={n.href} className="hover:text-gold">{gu ? n.gu : n.en}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <a href="#join" className="hidden min-h-11 items-center rounded-xl bg-gold px-4 font-extrabold text-ink md:inline-flex">{gu ? "પરિવારમાં જોડાઓ" : "Join the family"}</a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-0 flex min-h-[640px] items-end overflow-hidden sm:mx-4 sm:rounded-[28px]">
        <div className="absolute inset-0"><MediaTile media={HERO} label={tx(HERO.label)} /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/40 to-ink" />
        <div className="relative flex max-w-[820px] flex-col gap-4 p-5 sm:p-10 lg:p-16">
          <p className="text-[13px] font-bold uppercase tracking-[3px] text-gold">{gu ? "DMatrix પરિવાર · પાટણ" : "DMatrix family · Patan"}</p>
          <h1 className="font-display text-[42px] font-black leading-[0.98] sm:text-6xl lg:text-[84px]">{gu ? "દરેક સ્ટેપ, એક યાદ." : "Every step becomes a memory."}</h1>
          {!gu && <p className="font-gu text-2xl font-bold text-gold">દરેક સ્ટેપ, એક યાદ.</p>}
          <p className="max-w-[560px] text-[17px] leading-relaxed text-zinc-200">
            {gu ? "ડાન્સ, ફિટનેસ, તહેવારો અને પ્રવાસ જે લોકોને જોડે છે. બાળકો, પરિવારો અને શાળાઓ માટે." : "Dance, fitness, festivals and trips that bring people together, for kids, families and schools."}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a href="#join" className="inline-flex min-h-13 items-center rounded-xl bg-gold px-6 font-extrabold text-ink">{gu ? "ફ્રી ટ્રાયલ બુક કરો" : "Book a free trial"}</a>
            <a href="#moments" className="inline-flex min-h-13 items-center rounded-xl border border-line-2 bg-ink/60 px-5 font-bold">{gu ? "અમારી યાદો જુઓ" : "Watch our moments"}</a>
          </div>
        </div>
      </section>

      {/* Moments */}
      <section id="moments" className={cx("flex flex-col gap-5 pb-6 pt-14", wrap)}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-extrabold lg:text-[42px]">{gu ? "સાથે જીવેલી પળો" : "Moments we share"}</h2>
            <p className="mt-1.5 text-[15px] text-muted">{gu ? "અમારા ક્લાસ, શો અને પ્રવાસના સાચા ફોટા અને વિડિયો." : "Real photos and videos from our classes, shows and trips."}</p>
          </div>
          <a href={st.instagram} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gold">{gu ? "Instagram પર વધુ જુઓ" : "See more on Instagram"}</a>
        </div>
        <div className="columns-2 gap-3 md:columns-4 md:gap-4">
          {MOMENTS.map((m) => (
            <div key={m.label.en} className={cx("mb-3 break-inside-avoid overflow-hidden rounded-2xl md:mb-4", m.tall ? "aspect-[3/4]" : "aspect-square")}>
              <MediaTile media={m} label={tx(m.label)} />
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section id="classes" className={cx("flex flex-col gap-5 py-10", wrap)}>
        <h2 className="font-display text-3xl font-extrabold lg:text-[42px]">{gu ? "ક્લાસ" : "Classes"}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {db.programs.map((p) => {
            const batches = db.batches.filter((b) => b.programId === p.id && b.visible);
            const minFee = Math.min(...batches.map((b) => b.fee).filter(Boolean));
            return (
              <article key={p.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
                <div className="aspect-[4/3] overflow-hidden rounded-xl"><MediaTile media={{ src: PROGRAM_PHOTOS[p.id] }} label={`${tx(p.name)}`} /></div>
                <div>
                  <h3 className="text-[19px] font-bold">{tx(p.name)}</h3>
                  {!gu && <p className="font-gu text-[15px] font-semibold text-gold">{p.name.gu}</p>}
                </div>
                <p className="text-sm leading-relaxed text-muted">{tx(p.desc)}</p>
                <ul className="flex flex-col gap-1 text-[13px] text-soft">
                  {batches.map((b) => (
                    <li key={b.id}>{b.start ? `${tx(b.name)}: ${daysLabel(b.days, lang)} · ${time12(b.start)}` : gu ? "પ્રસંગ મુજબ બુકિંગ" : "Booked per event"}</li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="text-[13px] text-soft">{Number.isFinite(minFee) ? `${gu ? "થી" : "From"} ${inr(minFee)}/${gu ? "મહિનો" : "mo"}` : ""}</span>
                  <a href="#join" className="text-sm font-bold text-gold" onClick={() => setJoin((j) => ({ ...j, interest: p.name.en }))}>
                    {p.id === "wedding" ? (gu ? "પૂછપરછ" : "Enquire") : gu ? "ફ્રી ટ્રાયલ" : "Free trial"}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Trips and events */}
      <section id="events" className="mx-4 my-6 flex flex-col gap-6 rounded-[28px] bg-gold p-5 text-ink sm:mx-8 sm:p-10 lg:mx-14 lg:p-12">
        <div className="flex max-w-[760px] flex-col gap-2.5">
          <p className="text-xs font-bold uppercase tracking-[2px]">{gu ? "પ્રવાસ અને પ્રસંગ" : "Trips and events"}</p>
          <h2 className="font-display text-3xl font-black leading-tight lg:text-[44px]">{gu ? "એવા દિવસો જેની વાતો વર્ષો સુધી થાય." : "We plan the days people talk about for years."}</h2>
          <p className="text-base leading-relaxed">{gu ? "સ્કૂલ ટ્રિપ, તહેવારોની ઉજવણી અને લગ્નના ડાન્સ, શરૂઆતથી અંત સુધી અમારી ટીમ દ્વારા." : "School trips, festival celebrations and wedding dances, organised end to end by our team."}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {EVENTS.map((ev) => (
            <article key={ev.title.en} className="flex flex-col overflow-hidden rounded-[18px] bg-ink text-white">
              <div className="aspect-[16/10]"><MediaTile media={{ src: ev.src }} label={tx(ev.title)} /></div>
              <div className="flex flex-col gap-1.5 p-4">
                <h3 className="text-lg font-bold">{tx(ev.title)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tx(ev.desc)}</p>
              </div>
            </article>
          ))}
        </div>
        <form onSubmit={submitEvent} className="grid gap-2.5 md:grid-cols-[1fr_1fr_1.4fr_auto]">
          <input aria-label={gu ? "તમારું નામ" : "Your name"} placeholder={gu ? "તમારું નામ" : "Your name"} value={event.name} onChange={(e) => setEvent({ ...event, name: e.target.value })} className={cx(inputCls, "border-white bg-white text-ink placeholder:text-zinc-500")} />
          <input aria-label="WhatsApp" placeholder={gu ? "WhatsApp નંબર" : "WhatsApp number"} inputMode="tel" value={event.phone} onChange={(e) => setEvent({ ...event, phone: e.target.value })} className={cx(inputCls, "border-white bg-white text-ink placeholder:text-zinc-500")} />
          <input aria-label={gu ? "વિગત" : "Details"} placeholder={gu ? "શું, ક્યારે, ક્યાં?" : "What, when and where?"} value={event.details} onChange={(e) => setEvent({ ...event, details: e.target.value })} className={cx(inputCls, "border-white bg-white text-ink placeholder:text-zinc-500")} />
          <Button kind="dark" type="submit" className="min-h-12">{gu ? "પ્લાન કરો" : "Plan with us"}</Button>
          {err === "event" && <p role="alert" className="text-sm font-semibold md:col-span-4">{gu ? "નામ અને 10 અંકનો નંબર લખો." : "Please add your name and a 10-digit number."}</p>}
          {sent === "event" && <p role="status" className="text-sm font-semibold md:col-span-4">{gu ? "આભાર! અમે WhatsApp પર જવાબ આપીશું." : "Thank you! We'll reply on WhatsApp."}</p>}
        </form>
      </section>

      {/* Join + Visit */}
      <section className={cx("grid items-start gap-5 py-10 md:grid-cols-2", wrap)}>
        <form id="join" onSubmit={submitJoin} className="flex scroll-mt-6 flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5">
          <h2 className="font-display text-[28px] font-extrabold">{gu ? "DMatrix પરિવારમાં જોડાઓ" : "Join the DMatrix family"}</h2>
          <p className="text-sm text-muted">{gu ? "તમારો નંબર આપો. અમે WhatsApp પર સંપર્ક કરીશું." : "Leave your number. We will message you on WhatsApp."}</p>
          <Field label={gu ? "નામ" : "Name"}><input className={inputCls} value={join.name} onChange={(e) => setJoin({ ...join, name: e.target.value })} placeholder={gu ? "તમારું નામ" : "Your name"} autoComplete="name" /></Field>
          <Field label={gu ? "WhatsApp નંબર" : "WhatsApp number"}><input className={inputCls} value={join.phone} onChange={(e) => setJoin({ ...join, phone: e.target.value })} inputMode="tel" placeholder="98XXX XXXXX" autoComplete="tel" /></Field>
          <Field label={gu ? "મને રસ છે" : "I'm interested in"}>
            <select className={inputCls} value={join.interest} onChange={(e) => setJoin({ ...join, interest: e.target.value })}>
              {interests.map((i) => {
                const p = db.programs.find((x) => x.name.en === i);
                return <option key={i} value={i}>{p ? tx(p.name) : gu ? "સ્કૂલ ટ્રિપ અથવા પ્રસંગ" : i}</option>;
              })}
            </select>
          </Field>
          <Button kind="primary" type="submit" className="min-h-13">{gu ? "મોકલો" : "Send"}</Button>
          {err === "join" && <p role="alert" className="text-sm font-semibold text-[#ff8fa3]">{gu ? "નામ અને 10 અંકનો નંબર લખો." : "Please add your name and a 10-digit number."}</p>}
          {sent === "join" && <p role="status" className="text-sm font-semibold text-[#6ee7b7]">{gu ? "આભાર! અમે જલ્દી સંપર્ક કરીશું." : "Thank you! We'll be in touch soon."}</p>}
        </form>
        <div id="visit" className="flex flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5">
          <h2 className="font-display text-[28px] font-extrabold">{gu ? "મુલાકાત લો" : "Visit us"}</h2>
          <iframe
            title={gu ? "નકશો" : "Map to DMatrix"}
            src="https://www.google.com/maps?q=Shrey+Mall+Golden+Chokdi+Patan+Gujarat&output=embed"
            className="aspect-video w-full rounded-xl border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <p className="text-[15px] leading-relaxed text-soft">{st.address}</p>
          <div className="flex flex-wrap gap-3.5 text-sm font-bold text-gold">
            <a href={st.googleLink} target="_blank" rel="noopener noreferrer">{gu ? "Google પર જુઓ" : "Open in Google Maps"}</a>
            <a href={st.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={st.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
          </div>
        </div>
      </section>

      <footer className={cx("flex flex-wrap justify-between gap-2 border-t border-[#1f1f23] py-5 text-[13px] text-muted", wrap)}>
        <span>© {st.studioName}, Patan</span>
        <Link href="/admin/login" className="text-gold">{gu ? "એડમિન લૉગિન" : "Admin login"}</Link>
      </footer>

      <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 bg-ink/95 px-3 pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 md:hidden">
        <ExtLink kind="wa" href={waLink(st.studioPhone)} className="flex-1 rounded-xl"><Icon name="wa" size={16} strokeWidth={2.2} />WhatsApp</ExtLink>
        <a href={telLink(st.studioPhone)} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line-2 bg-panel font-bold"><Icon name="phone" size={16} />{gu ? "કૉલ" : "Call"}</a>
        <ButtonLink href="#join" kind="primary" className="flex-1">{gu ? "જોડાઓ" : "Join"}</ButtonLink>
      </nav>
    </div>
  );
}
