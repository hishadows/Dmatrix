"use client";
import Link from "next/link";
import { useState } from "react";
import { EVENTS, HERO, MOMENTS, PROGRAM_MEDIA } from "@/lib/media";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { PROGRAM_PAGES } from "@/lib/seo";
import { daysLabel, inr, normalizePhone, planSaving, telLink, time12, waLink } from "@/lib/utils";
import { Icon } from "./icons";
import { HeroVideo, MediaTile } from "./MediaTile";
import { SoundLayer } from "./SoundLayer";
import { Button, ExtLink, Field, LangToggle, Logo, cx, inputCls } from "./ui";

const wrap = "px-4 sm:px-8 lg:px-14";
/** Program id -> its search landing page. */
const SLUG: Record<string, string> = { aerobics: "aerobics-classes-patan", yoga: "yoga-classes-patan", dance: "dance-classes-patan", wedding: "wedding-choreography-patan" };

export default function PublicHome() {
  const { lang, tx } = useLang();
  const { db } = useStore();
  const gu = lang === "gu";
  const st = db.settings;
  const bestPlan = db.batches
    .filter((b) => b.visible)
    .map((b) => ({ fee: b.fee, fee3: b.fee3, ...planSaving(b.fee, b.fee3)! }))
    .filter((x) => x.pct)
    .sort((a, c) => c.pct - a.pct)[0];
  const interests = [...db.programs.map((p) => p.name.en), "Summer camp or event", "Something else"];
  const [join, setJoin] = useState({ name: "", phone: "", interest: interests[0], msg: "" });
  const [event, setEvent] = useState({ name: "", phone: "", details: "" });
  const [sent, setSent] = useState<"join" | "event" | null>(null);
  const [err, setErr] = useState<"join" | "event" | null>(null);

  // Nothing is saved in the app: every form opens Mom's WhatsApp with a ready-to-send message.
  const hello = waLink(st.studioPhone, "Hi DMatrix! I'd like to know more about your classes.");
  function openWa(text: string) {
    const url = waLink(st.studioPhone, text);
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else window.location.href = url;
  }
  function submitJoin(e: React.FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(join.phone);
    if (!join.name.trim() || !/^91[6-9]\d{9}$/.test(phone)) return setErr("join");
    setErr(null);
    openWa(
      [
        "Hi DMatrix! 🙏",
        `Name: ${join.name.trim()}`,
        `Number: +${phone}`,
        `Interested in: ${join.interest}`,
        join.msg.trim() && `Message: ${join.msg.trim()}`,
      ].filter(Boolean).join("\n"),
    );
    setSent("join");
  }
  function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(event.phone);
    if (!event.name.trim() || !/^91[6-9]\d{9}$/.test(phone)) return setErr("event");
    setErr(null);
    openWa(
      [
        "Hi DMatrix! 🙏",
        `Name: ${event.name.trim()}`,
        `Number: +${phone}`,
        "Interested in: Summer camp or event",
        event.details.trim() && `Details: ${event.details.trim()}`,
      ].filter(Boolean).join("\n"),
    );
    setSent("event");
  }

  const nav = [
    { href: "#moments", en: "Moments", gu: "યાદો" },
    { href: "#classes", en: "Classes", gu: "ક્લાસ" },
    { href: "#events", en: "Camps and events", gu: "સમર કેમ્પ અને પ્રસંગ" },
    { href: "#visit", en: "Visit", gu: "સરનામું" },
  ];

  return (
    <div className="force-dark min-h-screen pb-24 md:pb-0">
      <header className={cx("flex items-center justify-between gap-3 py-3.5", wrap)}>
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={52} className="md:hidden" />
          <Logo size={66} className="hidden md:block" />
        </Link>
        <nav className="hidden gap-7 text-[15px] font-semibold lg:flex" aria-label="Sections">
          {nav.map((n) => <a key={n.href} href={n.href} className="hover:text-gold">{gu ? n.gu : n.en}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <a href={hello} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-wa px-3.5 font-extrabold text-on-gold"><Icon name="wa" size={18} strokeWidth={2.2} />{gu ? "સંપર્ક" : "Contact"}</a>
          <a href="#join" className="hidden min-h-11 items-center rounded-xl bg-gold px-4 font-extrabold text-on-gold md:inline-flex">{gu ? "પરિવારમાં જોડાઓ" : "Join the family"}</a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-0 flex min-h-[640px] items-end overflow-hidden sm:mx-4 sm:rounded-[28px]">
        <div className="absolute inset-0"><HeroVideo wide={HERO.wide} tall={HERO.tall} label={tx(HERO.label)} /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/40 to-ink" />
        <div className="relative flex max-w-[820px] flex-col gap-4 p-5 sm:p-10 lg:p-16">
          <p className="text-[13px] font-bold uppercase tracking-[3px] text-gold">{gu ? "DMatrix પરિવાર · પાટણ" : "DMatrix family · Patan"}</p>
          <h1 className="font-display text-[42px] font-black leading-[0.98] sm:text-6xl lg:text-[84px]">{gu ? "દરેક સ્ટેપ, એક યાદ." : "Every step becomes a memory."}</h1>
          {!gu && <p className="font-gu text-2xl font-bold text-gold">દરેક સ્ટેપ, એક યાદ.</p>}
          <p className="max-w-[560px] text-[17px] leading-relaxed text-zinc-200">
            {gu ? "ડાન્સ, ફિટનેસ, તહેવારો અને સમર કેમ્પ જે લોકોને જોડે છે. બાળકો અને પરિવારો માટે." : "Dance, fitness, festivals and summer camps that bring people together, for kids and families."}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a href="#join" className="inline-flex min-h-13 items-center rounded-xl bg-gold px-6 font-extrabold text-on-gold">{gu ? "ફ્રી ટ્રાયલ બુક કરો" : "Book a free trial"}</a>
            <a href={hello} target="_blank" rel="noopener noreferrer" className="hidden min-h-13 md:inline-flex items-center gap-2 rounded-xl bg-wa px-5 font-extrabold text-on-gold"><Icon name="wa" size={18} strokeWidth={2.2} />{gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}</a>
            <a href="#moments" className="inline-flex min-h-13 items-center rounded-xl border border-line-2 bg-ink/60 px-5 font-bold">{gu ? "અમારી યાદો જુઓ" : "Watch our moments"}</a>
          </div>
        </div>
      </section>

      {/* Moments */}
      <section id="moments" className={cx("flex flex-col gap-5 pb-6 pt-14", wrap)}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-extrabold lg:text-[42px]">{gu ? "સાથે જીવેલી પળો" : "Moments we share"}</h2>
            <p className="mt-1.5 text-[15px] text-muted">{gu ? "અમારા ક્લાસ, શો અને સમર કેમ્પના સાચા ફોટા અને વિડિયો." : "Real photos and videos from our classes, shows and summer camps."}</p>
          </div>
          <a href={st.instagram} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gold">{gu ? "Instagram પર વધુ જુઓ" : "See more on Instagram"}</a>
        </div>
        <div className="columns-2 gap-3 md:columns-4 md:gap-4">
          {MOMENTS.map((m) => (
            <div key={m.label.en} className={cx("relative mb-3 break-inside-avoid overflow-hidden rounded-2xl md:mb-4", m.wide ? "aspect-video" : "aspect-[3/4]")}>
              <MediaTile media={m} label={tx(m.label)} />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2.5 pt-8 text-[13px] font-bold">{tx(m.label)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section id="classes" className={cx("flex flex-col gap-5 py-10", wrap)}>
        <h2 className="font-display text-3xl font-extrabold lg:text-[42px]">{gu ? "ક્લાસ" : "Classes"}</h2>
        {bestPlan && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-gold px-5 py-4 text-on-gold">
            <span className="rounded-full bg-ink px-3 py-1 text-sm font-black text-gold">{gu ? `${bestPlan.pct}% બચત` : `SAVE ${bestPlan.pct}%`}</span>
            <p className="text-[17px] font-extrabold">
              {gu ? "3 મહિના માટે જોડાઓ: " : "Join for 3 months: "}
              <span className="text-2xl font-black">{inr(bestPlan.fee3)}</span>{" "}
              <span className="font-bold line-through opacity-60">{inr(bestPlan.full)}</span>
            </p>
            <p className="text-sm font-semibold">{gu ? `એરોબિક્સ, યોગ અને ડાન્સ માટે. માસિક ${inr(bestPlan.fee)}.` : `For Aerobics, Yoga and Dance. Monthly ${inr(bestPlan.fee)}.`}</p>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {db.programs.map((p) => {
            const batches = db.batches.filter((b) => b.programId === p.id && b.visible);
            const minFee = Math.min(...batches.map((b) => b.fee).filter(Boolean));
            const planBatch = batches.find((b) => planSaving(b.fee, b.fee3));
            const plan = planBatch && planSaving(planBatch.fee, planBatch.fee3);
            return (
              <article key={p.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
                <div className="aspect-[4/3] overflow-hidden rounded-xl"><MediaTile media={PROGRAM_MEDIA[p.id]} label={tx(p.name)} /></div>
                <div>
                  <h3 className="text-[19px] font-bold">{SLUG[p.id] ? <Link href={`/${SLUG[p.id]}`} className="hover:text-gold">{tx(p.name)}</Link> : tx(p.name)}</h3>
                  {!gu && <p className="font-gu text-[15px] font-semibold text-gold">{p.name.gu}</p>}
                </div>
                <p className="text-sm leading-relaxed text-muted">{tx(p.desc)}</p>
                <ul className="flex flex-col gap-1 text-[13px] text-soft">
                  {batches.map((b) => (
                    <li key={b.id}>{b.start ? `${tx(b.name)}: ${daysLabel(b.days, lang)} · ${time12(b.start)}` : gu ? "પ્રસંગ મુજબ બુકિંગ" : "Booked per event"}</li>
                  ))}
                </ul>
                {plan && planBatch && (
                  <div className="mt-auto flex items-center justify-between gap-2 rounded-xl border border-gold/60 bg-gold/10 px-3 py-2.5">
                    <div>
                      <p className="text-[13px] font-semibold text-soft">{gu ? "3 મહિના" : "3 months"}</p>
                      <p className="text-lg font-black text-gold">{inr(planBatch.fee3)} <span className="text-[13px] font-semibold text-muted line-through">{inr(plan.full)}</span></p>
                    </div>
                    <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-black text-on-gold">{gu ? `${plan.pct}% બચત` : `Save ${plan.pct}%`}</span>
                  </div>
                )}
                <div className={cx("flex items-center justify-between gap-2 pt-1", !plan && "mt-auto")}>
                  <span className="text-[13px] text-soft">{Number.isFinite(minFee) ? `${gu ? "થી" : "From"} ${inr(minFee)}/${gu ? "મહિનો" : "mo"}` : ""}</span>
                  {SLUG[p.id] && <Link href={`/${SLUG[p.id]}`} className="text-sm font-bold text-soft underline decoration-gold underline-offset-4 hover:text-gold">{gu ? "વધુ જાણો" : "Details"}</Link>}
                  <a href="#join" className="text-sm font-bold text-gold" onClick={() => setJoin((j) => ({ ...j, interest: p.name.en }))}>
                    {p.id === "wedding" ? (gu ? "પૂછપરછ" : "Enquire") : gu ? "ફ્રી ટ્રાયલ" : "Free trial"}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <Link href="/garba-class-patan" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/60 bg-gold/10 px-5 py-4 hover:bg-gold/20">
          <span>
            <span className="block text-[19px] font-bold">{gu ? "ખેલૈયા ગરબા ક્લાસ" : "Khelaiya Garba Class"}</span>
            <span className="block text-sm text-muted">{gu ? "બાળકો અને મોટાઓ માટે ગરબા અને દાંડિયા રાસ" : "Garba and Dandiya Raas for kids and adults"}</span>
          </span>
          <span className="text-sm font-extrabold text-gold">{gu ? "ગરબા ક્લાસ જુઓ →" : "See Garba classes →"}</span>
        </Link>
      </section>

      {/* Camps and events */}
      <section id="events" className="mx-4 my-6 flex flex-col gap-6 rounded-[28px] bg-gold p-5 text-on-gold sm:mx-8 sm:p-10 lg:mx-14 lg:p-12">
        <div className="flex max-w-[760px] flex-col gap-2.5">
          <p className="text-xs font-bold uppercase tracking-[2px]">{gu ? "સમર કેમ્પ અને પ્રસંગ" : "Camps and events"}</p>
          <h2 className="font-display text-3xl font-black leading-tight lg:text-[44px]">{gu ? "એવા દિવસો જેની વાતો વર્ષો સુધી થાય." : "We plan the days people talk about for years."}</h2>
          <p className="text-base leading-relaxed">{gu ? "સમર કેમ્પ, તહેવારોની ઉજવણી અને લગ્નના ડાન્સ, શરૂઆતથી અંત સુધી અમારી ટીમ દ્વારા." : "Summer camps, festival celebrations and wedding dances, organised end to end by our team."}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {EVENTS.map((ev) => (
            <article key={ev.title.en} className="flex flex-col overflow-hidden rounded-[18px] bg-ink text-fg">
              <div className="aspect-[16/10]"><MediaTile media={ev.media} label={tx(ev.title)} /></div>
              <div className="flex flex-col gap-1.5 p-4">
                <h3 className="text-lg font-bold">{tx(ev.title)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tx(ev.desc)}</p>
              </div>
            </article>
          ))}
        </div>
        <form onSubmit={submitEvent} className="grid gap-2.5 md:grid-cols-[1fr_1fr_1.4fr_auto]">
          <input aria-label={gu ? "તમારું નામ" : "Your name"} required placeholder={(gu ? "તમારું નામ" : "Your name") + " *"} value={event.name} onChange={(e) => setEvent({ ...event, name: e.target.value })} className={cx(inputCls, "border-white bg-white text-on-gold placeholder:text-zinc-500")} />
          <input aria-label="WhatsApp" required placeholder={(gu ? "WhatsApp નંબર" : "WhatsApp number") + " *"} inputMode="tel" value={event.phone} onChange={(e) => setEvent({ ...event, phone: e.target.value })} className={cx(inputCls, "border-white bg-white text-on-gold placeholder:text-zinc-500")} />
          <input aria-label={gu ? "વિગત" : "Details"} placeholder={gu ? "શું, ક્યારે, ક્યાં?" : "What, when and where?"} value={event.details} onChange={(e) => setEvent({ ...event, details: e.target.value })} className={cx(inputCls, "border-white bg-white text-on-gold placeholder:text-zinc-500")} />
          <Button kind="dark" type="submit" className="min-h-12"><Icon name="wa" size={16} strokeWidth={2.2} />{gu ? "DMatrix ને મોકલો" : "Send to DMatrix"}</Button>
          {err === "event" && <p role="alert" className="text-sm font-semibold md:col-span-4">{gu ? "નામ અને 10 અંકનો નંબર લખો." : "Please add your name and a 10-digit number."}</p>}
          {sent === "event" && <p role="status" className="text-sm font-semibold md:col-span-4">{gu ? "WhatsApp ખુલ્યું? ત્યાં મોકલો દબાવો." : "WhatsApp opened? Press send there and we'll reply soon."}</p>}
        </form>
      </section>

      {/* Join + Visit */}
      <section className={cx("grid items-start gap-5 py-10 md:grid-cols-2", wrap)}>
        <form id="join" onSubmit={submitJoin} className="flex scroll-mt-6 flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5">
          <h2 className="font-display text-[28px] font-extrabold">{gu ? "અમારો સંપર્ક કરો" : "Contact us"}</h2>
          <p className="text-sm text-muted">{gu ? "ફોર્મ ભરો, WhatsApp તૈયાર મેસેજ સાથે ખુલશે. ફક્ત મોકલો દબાવો." : "Fill this in and WhatsApp opens with your message ready. Just press send."}</p>
          <Field label={(gu ? "નામ" : "Name") + " *"}><input required className={inputCls} value={join.name} onChange={(e) => setJoin({ ...join, name: e.target.value })} placeholder={gu ? "તમારું નામ" : "Your name"} autoComplete="name" /></Field>
          <Field label={(gu ? "WhatsApp નંબર" : "WhatsApp number") + " *"}><input required className={inputCls} value={join.phone} onChange={(e) => setJoin({ ...join, phone: e.target.value })} inputMode="tel" placeholder="98XXX XXXXX" autoComplete="tel" /></Field>
          <Field label={gu ? "મને રસ છે" : "I'm interested in"}>
            <select className={inputCls} value={join.interest} onChange={(e) => setJoin({ ...join, interest: e.target.value })}>
              {interests.map((i) => {
                const p = db.programs.find((x) => x.name.en === i);
                return <option key={i} value={i}>{p ? tx(p.name) : gu ? "સમર કેમ્પ અથવા પ્રસંગ" : i}</option>;
              })}
            </select>
          </Field>
          <Field label={gu ? "મેસેજ (વૈકલ્પિક)" : "Message (optional)"}><textarea className={cx(inputCls, "min-h-20 py-2.5")} value={join.msg} onChange={(e) => setJoin({ ...join, msg: e.target.value })} placeholder={gu ? "ઉંમર, સમય, પ્રશ્ન..." : "Age, preferred time, any question..."} /></Field>
          <button type="submit" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-wa px-5 text-[17px] font-extrabold text-on-gold"><Icon name="wa" size={20} strokeWidth={2.2} />{gu ? "DMatrix ને મોકલો" : "Send to DMatrix"}</button>
          {err === "join" && <p role="alert" className="text-sm font-semibold text-bad">{gu ? "નામ અને 10 અંકનો નંબર લખો." : "Please add your name and a 10-digit number."}</p>}
          {sent === "join" && <p role="status" className="text-sm font-semibold text-good">{gu ? "WhatsApp ખુલ્યું? ત્યાં મોકલો દબાવો." : "WhatsApp opened? Press send there and we'll reply soon."}</p>}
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

      <nav aria-label={gu ? "પાટણમાં ક્લાસ" : "Classes in Patan"} className={cx("flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#1f1f23] pt-5 text-[14px] font-semibold text-soft", wrap)}>
        <span className="text-xs font-bold uppercase tracking-[2px] text-gold">{gu ? "પાટણમાં ક્લાસ" : "Classes in Patan"}</span>
        {PROGRAM_PAGES.map((p) => <Link key={p.slug} href={`/${p.slug}`} className="hover:text-gold">{gu ? p.gu.title : p.h1}</Link>)}
      </nav>
      <footer className={cx("flex flex-wrap justify-between gap-2 py-5 text-[13px] text-muted", wrap)}>
        <span>© {st.studioName}, Patan</span>
        <span className="text-[11px] text-muted/70">Tap sound samples: <a href="https://github.com/gleitz/midi-js-soundfonts" className="underline">FluidR3 GM</a>, <a href="https://creativecommons.org/licenses/by/3.0/" className="underline">CC BY 3.0</a></span>
        <Link href="/admin/login" className="text-gold">{gu ? "એડમિન લૉગિન" : "Admin login"}</Link>
      </footer>

      <SoundLayer gu={gu} />
      <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 bg-ink/95 pl-3 pr-[72px] pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 md:hidden">
        <ExtLink kind="wa" href={hello} className="min-h-12 flex-[2] rounded-xl text-[16px]"><Icon name="wa" size={18} strokeWidth={2.2} />{gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}</ExtLink>
        <a href={telLink(st.studioPhone)} aria-label={gu ? "કૉલ" : "Call"} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-line-2 bg-panel font-bold"><Icon name="phone" size={16} />{gu ? "કૉલ" : "Call"}</a>
      </nav>
      <a href={hello} target="_blank" rel="noopener noreferrer" aria-label={gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"} className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-wa px-5 py-3.5 font-extrabold text-on-gold shadow-lg shadow-black/40 md:inline-flex"><Icon name="wa" size={20} strokeWidth={2.2} />{gu ? "DMatrix નો સંપર્ક કરો" : "Contact DMatrix"}</a>
    </div>
  );
}
