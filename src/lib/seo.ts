import { SITE_URL } from "./site";

/** Business details used in structured data. Keep these EXACTLY the same as the Google Business Profile. */
export const BUSINESS = {
  name: "DMatrix Dance Studio",
  alternateNames: ["DMatrix Dance Academy", "Khelaiya Garba Class Patan", "DMatrix Patan"],
  phone: "+91 96623 91920",
  phoneE164: "+919662391920",
  whatsapp: "919662391920",
  street: "Shrey Mall, Ayush Township, Golden Chokdi, Rataliya Hanuman Road",
  city: "Patan",
  region: "Gujarat",
  postalCode: "384265",
  country: "IN",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Shrey+Mall+Golden+Chokdi+Patan",
  sameAs: [
    "https://www.instagram.com/dmatrix__dance_studio/",
    "https://www.instagram.com/khelaiya_garba_class_patan/",
    "https://www.youtube.com/channel/UCwzZlEZT-w9X-rfzEiUkXig",
  ],
};

export const fullAddress = `${BUSINESS.street}, ${BUSINESS.city}, ${BUSINESS.region} ${BUSINESS.postalCode}`;

export type Faq = { q: string; a: string };
export type ProgramPage = {
  slug: string;
  /** Key into PROGRAM_MEDIA / MOMENTS for the clip shown on the page. */
  media: string;
  title: string;
  description: string;
  h1: string;
  gu: { h1: string; title: string; body: string };
  intro: string[];
  learn: string[];
  forWho: string;
  price: string;
  faqs: Faq[];
  /** Name used for the Service in structured data. */
  service: string;
};

const monthly = "₹1,200 a month, or ₹3,000 for 3 months (you save about 17%).";

export const PROGRAM_PAGES: ProgramPage[] = [
  {
    slug: "garba-class-patan",
    media: "garba-night",
    service: "Garba classes",
    title: "Garba Class in Patan | Khelaiya Garba & Dandiya Classes | DMatrix",
    description:
      "Learn Garba and Dandiya in Patan at DMatrix (Khelaiya Garba Class). Traditional and new Navratri steps for kids and adults at Shrey Mall, Golden Chokdi. WhatsApp +91 96623 91920.",
    h1: "Garba classes in Patan",
    gu: {
      title: "પાટણમાં ગરબા ક્લાસ",
      h1: "પાટણમાં ગરબા ક્લાસ (ખેલૈયા ગરબા ક્લાસ)",
      body: "DMatrix ખેલૈયા ગરબા ક્લાસમાં બાળકો અને મોટાઓ માટે પરંપરાગત ગરબા, દોઢિયું, પોપટિયું, ત્રણ તાળી અને દાંડિયા રાસ શીખો. નવરાત્રી પહેલાં ખાસ બેચ. શ્રેય મોલ, ગોલ્ડન ચોકડી, પાટણ. WhatsApp: 96623 91920.",
    },
    intro: [
      "DMatrix runs Khelaiya Garba Class, one of the most loved Garba classes in Patan. We teach the steps you see at every Navratri night, from the basic two-clap and three-clap Garba to Dodhiyu, Popatiyu, Hinch and Dandiya Raas, and we keep adding the new steps that trend each season.",
      "Classes are friendly for complete beginners. Kids, college students, couples and whole families learn together, and by Navratri you will be dancing with confidence in any party plot or society Garba.",
    ],
    learn: [
      "Traditional Garba: two-clap, three-clap (Tran Taali), Hinch and Dodhiyu",
      "Dandiya Raas with partner and group patterns",
      "New trending Navratri steps and group formations",
      "Stamina, rhythm and footwork so you can play all night",
      "Group performances for society, school and competition events",
    ],
    forWho: "Kids, teenagers, adults, couples and families. No experience needed.",
    price: "Seasonal Navratri batches and regular batches run through the year. WhatsApp us for this season's batch and fee.",
    faqs: [
      { q: "Where is the Garba class in Patan?", a: `DMatrix (Khelaiya Garba Class) is at ${fullAddress}.` },
      { q: "When do Navratri Garba batches start?", a: "Special Navratri batches usually start one to two months before Navratri. Message us on WhatsApp at +91 96623 91920 to book a place in the next batch." },
      { q: "Can kids and adults join Garba classes?", a: "Yes. We have batches for kids and for adults, and families often join together." },
      { q: "Do you teach Dandiya too?", a: "Yes. Dandiya Raas is part of the Garba class, along with traditional and new Navratri steps." },
      { q: "Do I need any experience to join?", a: "No. Most students start as beginners. We teach from the very first step." },
    ],
  },
  {
    slug: "wedding-choreography-patan",
    media: "sangeet",
    service: "Wedding and sangeet choreography",
    title: "Wedding Dance Choreographer in Patan | Sangeet Choreography | DMatrix",
    description:
      "Wedding and sangeet dance choreography in Patan by DMatrix. Bride and groom entry, couple dance, family performances and mehndi dances. Rehearsals at the studio or your venue. WhatsApp +91 96623 91920.",
    h1: "Wedding and sangeet choreography in Patan",
    gu: {
      title: "પાટણમાં લગ્ન ડાન્સ કોરિયોગ્રાફી",
      h1: "પાટણમાં લગ્ન અને સંગીત સંધ્યા કોરિયોગ્રાફી",
      body: "લગ્ન, સંગીત સંધ્યા, મહેંદી અને રિસેપ્શન માટે ડાન્સ કોરિયોગ્રાફી. વર-કન્યા એન્ટ્રી, કપલ ડાન્સ, પરિવાર અને મિત્રોના ડાન્સ. સ્ટુડિયો પર અથવા તમારા ઘરે/વેન્યુ પર પ્રેક્ટિસ. WhatsApp: 96623 91920.",
    },
    intro: [
      "Your wedding dance should feel like you. DMatrix choreographs sangeet, mehndi, haldi and reception performances in Patan, from the bride and groom's entry and couple dance to the whole family's surprise performance.",
      "We pick songs with you, make simple steps that look great on stage even for people who have never danced, and rehearse until everyone feels confident. Practice can happen at our studio near Golden Chokdi or at your home or venue.",
    ],
    learn: [
      "Bride and groom entry and couple dance",
      "Family, cousins and friends group performances",
      "Sangeet night, mehndi and reception dances",
      "Song selection and music mixing help",
      "Garba and Raas for the wedding Garba night",
    ],
    forWho: "Brides, grooms, families and friends getting ready for a wedding in Patan and nearby towns.",
    price: "Booked per event. The fee depends on the number of songs, dancers and rehearsals. WhatsApp us your date for a quote.",
    faqs: [
      { q: "How early should we book wedding choreography?", a: "Ideally three to six weeks before the wedding, so there is time for comfortable rehearsals. Short notice is possible, so just ask." },
      { q: "Can you teach people who have never danced?", a: "Yes. Most of our wedding students are first-time dancers. We keep steps simple and fun." },
      { q: "Do you come to our home or venue?", a: "Yes, rehearsals can happen at our studio in Shrey Mall, Golden Chokdi, Patan, or at your home or venue." },
      { q: "How much does sangeet choreography cost?", a: "It depends on songs, dancers and number of sessions. Message +91 96623 91920 on WhatsApp for a quote." },
    ],
  },
  {
    slug: "aerobics-classes-patan",
    media: "aerobics",
    service: "Aerobics and fitness classes",
    title: "Aerobics Classes in Patan | Dance Fitness & Weight Loss | DMatrix",
    description:
      "Aerobics and dance fitness classes in Patan at DMatrix, Shrey Mall, Golden Chokdi. Morning and evening batches, ₹1,200/month or ₹3,000 for 3 months. Free trial. WhatsApp +91 96623 91920.",
    h1: "Aerobics classes in Patan",
    gu: {
      title: "પાટણમાં એરોબિક્સ ક્લાસ",
      h1: "પાટણમાં એરોબિક્સ અને ડાન્સ ફિટનેસ ક્લાસ",
      body: "વજન ઘટાડવા, સ્ટેમિના અને ખુશ રહેવા માટે સંગીત સાથે એરોબિક્સ. સવાર અને સાંજની બેચ. ફી ₹1,200 પ્રતિ મહિનો અથવા 3 મહિના માટે ₹3,000. ફ્રી ટ્રાયલ. શ્રેય મોલ, ગોલ્ડન ચોકડી, પાટણ.",
    },
    intro: [
      "Aerobics at DMatrix is a high-energy workout set to music that feels more like a party than exercise. Every session mixes cardio, dance moves, toning and stretching, so you burn calories, build stamina and leave smiling.",
      "It is a popular choice for women in Patan who want to lose weight and feel fit, and beginners are always welcome. We guide each person at their own pace.",
    ],
    learn: [
      "Cardio and dance fitness routines to Bollywood and Gujarati music",
      "Toning for core, arms and legs",
      "Stretching and cool down for flexibility",
      "Weight loss and stamina building",
      "A friendly group that keeps you motivated",
    ],
    forWho: "Women and men of all fitness levels. Tell us about any injury so we can adjust the moves.",
    price: monthly,
    faqs: [
      { q: "What are the aerobics class fees in Patan at DMatrix?", a: monthly },
      { q: "Is there a free trial class?", a: "Yes. Book a free trial on WhatsApp at +91 96623 91920." },
      { q: "What are the aerobics batch timings?", a: "We run morning and evening batches. Message us on WhatsApp for the current timings." },
      { q: "Does aerobics help with weight loss?", a: "Yes. Regular aerobics burns calories and builds stamina. Results are best with three or more classes a week and a healthy diet." },
    ],
  },
  {
    slug: "yoga-classes-patan",
    media: "yoga",
    service: "Yoga classes",
    title: "Yoga Classes in Patan | Yoga for Beginners & Women | DMatrix",
    description:
      "Yoga classes in Patan at DMatrix, Shrey Mall, Golden Chokdi. Asanas, pranayama and relaxation for beginners. ₹1,200/month or ₹3,000 for 3 months. Free trial. WhatsApp +91 96623 91920.",
    h1: "Yoga classes in Patan",
    gu: {
      title: "પાટણમાં યોગ ક્લાસ",
      h1: "પાટણમાં યોગ ક્લાસ",
      body: "આસન, પ્રાણાયામ અને ધ્યાન સાથે શરીર અને મનને શાંત રાખો. શરૂઆત કરનારાઓ માટે પણ યોગ્ય. ફી ₹1,200 પ્રતિ મહિનો અથવા 3 મહિના માટે ₹3,000. ફ્રી ટ્રાયલ. શ્રેય મોલ, ગોલ્ડન ચોકડી, પાટણ.",
    },
    intro: [
      "Yoga at DMatrix is a calm, guided class where you slow down, breathe and move with care. Sessions include asanas for strength and flexibility, pranayama breathing and relaxation.",
      "It suits beginners, busy working people and anyone who wants relief from stress, back pain or stiffness. Each pose is shown step by step with easier options when needed.",
    ],
    learn: [
      "Asanas for flexibility, posture and strength",
      "Pranayama breathing for energy and calm",
      "Relaxation and meditation",
      "Yoga for back pain, stress and better sleep",
      "Simple routines you can also practise at home",
    ],
    forWho: "Beginners, women, working adults and seniors. Tell us about any health condition before you start.",
    price: monthly,
    faqs: [
      { q: "What are the yoga class fees at DMatrix Patan?", a: monthly },
      { q: "Can complete beginners join yoga?", a: "Yes. Every pose has an easier version and we guide you step by step." },
      { q: "What should I bring to yoga class?", a: "Comfortable clothes, a water bottle and your own yoga mat if you have one." },
      { q: "Is there a free trial yoga class?", a: "Yes. Book a free trial on WhatsApp at +91 96623 91920." },
    ],
  },
  {
    slug: "dance-classes-patan",
    media: "dance",
    service: "Dance classes",
    title: "Dance Classes in Patan | Bollywood, Kids & Adults | DMatrix Dance Studio",
    description:
      "Dance classes in Patan for kids and adults at DMatrix Dance Studio: Bollywood, Garba, folk, freestyle and stage shows. ₹1,200/month or ₹3,000 for 3 months. Free trial. WhatsApp +91 96623 91920.",
    h1: "Dance classes in Patan for kids and adults",
    gu: {
      title: "પાટણમાં ડાન્સ ક્લાસ",
      h1: "પાટણમાં બાળકો અને મોટાઓ માટે ડાન્સ ક્લાસ",
      body: "બોલીવુડ, ગરબા, ફોક અને ફ્રીસ્ટાઇલ ડાન્સ શીખો. બાળકો અને મોટાઓની અલગ બેચ, સ્ટેજ શો અને સ્પર્ધાની તૈયારી. ફી ₹1,200 પ્રતિ મહિનો અથવા 3 મહિના માટે ₹3,000. ફ્રી ટ્રાયલ. શ્રેય મોલ, ગોલ્ડન ચોકડી, પાટણ.",
    },
    intro: [
      "DMatrix Dance Studio is a dance class in Patan where kids and adults learn Bollywood, Garba, folk and freestyle dance in a happy, family-like space. Every batch builds rhythm, confidence and stage presence.",
      "Students perform at our annual shows, festival celebrations and summer camps, so every step really does become a memory.",
    ],
    learn: [
      "Bollywood and filmy dance",
      "Garba, folk and cultural dances",
      "Freestyle and contemporary basics",
      "Stage shows, school functions and competitions",
      "Confidence, fitness and teamwork",
    ],
    forWho: "Kids from about 4 years, teenagers and adults. Separate batches for kids and adults.",
    price: monthly,
    faqs: [
      { q: "What are the dance class fees in Patan at DMatrix?", a: monthly },
      { q: "From what age can kids join dance class?", a: "Kids can usually join from about 4 years old. Message us and we will suggest the right batch." },
      { q: "Do you have dance classes for adults?", a: "Yes. There is a separate adults batch, and beginners are welcome." },
      { q: "Is there a free trial dance class?", a: "Yes. Book a free trial on WhatsApp at +91 96623 91920." },
      { q: "Where is DMatrix Dance Studio?", a: `${fullAddress}.` },
    ],
  },
];

export const pageUrl = (slug: string) => `${SITE_URL}/${slug}`;

function postalAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: BUSINESS.street,
    addressLocality: BUSINESS.city,
    addressRegion: BUSINESS.region,
    postalCode: BUSINESS.postalCode,
    addressCountry: BUSINESS.country,
  };
}

/** The studio as a local business. Used on every public page. */
export function businessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["DanceSchool", "LocalBusiness"],
    "@id": `${SITE_URL}/#studio`,
    name: BUSINESS.name,
    alternateName: BUSINESS.alternateNames,
    url: SITE_URL,
    logo: `${SITE_URL}/icons/icon-512.png`,
    image: [`${SITE_URL}/media/hero-wide.jpg`, `${SITE_URL}/media/garba-night.jpg`, `${SITE_URL}/media/sangeet.jpg`],
    description:
      "Dance, Garba, aerobics, yoga and wedding choreography classes in Patan, Gujarat. Also known as Khelaiya Garba Class.",
    telephone: BUSINESS.phoneE164,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI",
    address: postalAddress(),
    hasMap: BUSINESS.mapsUrl,
    areaServed: [{ "@type": "City", name: "Patan" }, { "@type": "AdministrativeArea", name: "Patan district, Gujarat" }],
    sameAs: BUSINESS.sameAs,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: BUSINESS.phoneE164,
      contactType: "customer service",
      availableLanguage: ["English", "Gujarati"],
    },
    knowsLanguage: ["en", "gu"],
    makesOffer: PROGRAM_PAGES.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.service, url: pageUrl(p.slug) },
    })),
  };
}

export function programJsonLd(p: ProgramPage) {
  const monthlyOffer = p.price === monthly;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${p.service} in Patan`,
      serviceType: p.service,
      url: pageUrl(p.slug),
      description: p.description,
      areaServed: { "@type": "City", name: "Patan" },
      provider: { "@id": `${SITE_URL}/#studio` },
      ...(monthlyOffer && {
        offers: [
          { "@type": "Offer", name: "Monthly", price: 1200, priceCurrency: "INR" },
          { "@type": "Offer", name: "3 months", price: 3000, priceCurrency: "INR" },
        ],
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BUSINESS.name, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: p.h1, item: pageUrl(p.slug) },
      ],
    },
  ];
}

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
