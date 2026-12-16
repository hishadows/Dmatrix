import Link from "next/link";
import type { Metadata } from "next";
import { MediaTile } from "./MediaTile";
import { BUSINESS, PROGRAM_PAGES, fullAddress, jsonLdScript, pageUrl, programJsonLd, type ProgramPage } from "@/lib/seo";
import { waLink, telLink } from "@/lib/utils";

const wrap = "px-4 sm:px-8 lg:px-14";

export function programMetadata(slug: string): Metadata {
  const p = PROGRAM_PAGES.find((x) => x.slug === slug)!;
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/${p.slug}` },
    openGraph: {
      type: "website",
      url: pageUrl(p.slug),
      siteName: BUSINESS.name,
      title: p.title,
      description: p.description,
      locale: "en_IN",
      images: [{ url: `/media/${p.media}.jpg`, alt: `${p.h1} at ${BUSINESS.name}` }],
    },
  };
}

export default function ProgramLanding({ slug }: { slug: string }) {
  const p = PROGRAM_PAGES.find((x) => x.slug === slug) as ProgramPage;
  const others = PROGRAM_PAGES.filter((x) => x.slug !== slug);
  const wa = waLink(BUSINESS.whatsapp, `Hi DMatrix! I'd like to know about ${p.service.toLowerCase()}.`);
  const btn = "inline-flex min-h-13 items-center justify-center rounded-xl px-6 font-extrabold text-on-gold";

  return (
    <div className="force-dark min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(programJsonLd(p))} />
      <header className={`flex items-center justify-between gap-3 py-3.5 ${wrap}`}>
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${BUSINESS.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/logo-mark.png" alt={`${BUSINESS.name} logo`} width={146} height={52} className="logo-img h-[52px] w-auto object-contain" />
        </Link>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-wa px-4 font-extrabold text-on-gold">WhatsApp</a>
      </header>

      <main>
        <nav aria-label="Breadcrumb" className={`pb-3 text-sm text-muted ${wrap}`}>
          <Link href="/" className="hover:text-gold">Home</Link> <span aria-hidden>›</span> <span>{p.h1}</span>
        </nav>

        <section className={`grid items-center gap-6 pb-10 lg:grid-cols-2 ${wrap}`}>
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-[2px] text-gold">{BUSINESS.name} · Patan, Gujarat</p>
            <h1 className="font-display text-[38px] font-black leading-[1.02] sm:text-5xl lg:text-6xl">{p.h1}</h1>
            <p lang="gu" className="font-gu text-xl font-semibold text-gold">{p.gu.title}</p>
            {p.intro.map((t) => <p key={t.slice(0, 20)} className="text-[17px] leading-relaxed text-soft">{t}</p>)}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn} bg-gold`}>Book a free trial</a>
              <a href={telLink(BUSINESS.whatsapp)} className="inline-flex min-h-13 items-center rounded-xl border border-line-2 px-5 font-bold">Call {BUSINESS.phone}</a>
            </div>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-[22px]">
            <MediaTile media={{ src: `/media/${p.media}.mp4`, poster: `/media/${p.media}.jpg`, video: true }} label={`${p.h1} at ${BUSINESS.name}`} eager />
          </div>
        </section>

        <section className={`grid gap-4 pb-10 md:grid-cols-2 ${wrap}`}>
          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-2xl font-extrabold">What you will learn</h2>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-soft">
              {p.learn.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5">
            <div>
              <h2 className="font-display text-2xl font-extrabold">Who it is for</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-soft">{p.forWho}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold">Fees</h2>
              <p className="mt-2 text-[15px] font-semibold leading-relaxed text-gold">{p.price}</p>
            </div>
          </div>
        </section>

        <section lang="gu" className={`pb-10 ${wrap}`}>
          <div className="rounded-2xl border border-gold/50 bg-gold/10 p-5">
            <h2 className="font-gu text-2xl font-bold">{p.gu.h1}</h2>
            <p className="mt-2 font-gu text-[16px] leading-relaxed text-soft">{p.gu.body}</p>
          </div>
        </section>

        <section className={`pb-10 ${wrap}`}>
          <h2 className="font-display text-3xl font-extrabold">Questions people ask</h2>
          <div className="mt-4 flex flex-col gap-2.5">
            {p.faqs.map((f) => (
              <details key={f.q} className="rounded-xl border border-line bg-panel p-4">
                <summary className="cursor-pointer text-[16px] font-bold">{f.q}</summary>
                <p className="mt-2 text-[15px] leading-relaxed text-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`grid gap-4 pb-10 md:grid-cols-2 ${wrap}`}>
          <div className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-2xl font-extrabold">Visit the studio</h2>
            <address className="not-italic text-[15px] leading-relaxed text-soft">
              {BUSINESS.name}<br />{fullAddress}<br />
              Phone and WhatsApp: <a href={telLink(BUSINESS.whatsapp)} className="font-bold text-gold">{BUSINESS.phone}</a>
            </address>
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gold">Open in Google Maps</a>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-2xl font-extrabold">More classes at DMatrix</h2>
            <ul className="flex flex-col gap-1.5 text-[15px] font-semibold">
              {others.map((o) => <li key={o.slug}><Link href={`/${o.slug}`} className="text-gold hover:underline">{o.h1}</Link></li>)}
              <li><Link href="/" className="text-gold hover:underline">DMatrix Dance Studio home</Link></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className={`border-t border-[#1f1f23] py-5 text-[13px] text-muted ${wrap}`}>
        © {BUSINESS.name}, Patan, Gujarat
      </footer>
    </div>
  );
}
