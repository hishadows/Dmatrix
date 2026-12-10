// Clips live in /public/media: short, muted, compressed loops with a .jpg poster of the same name.
// To add one: encode it small (see README), drop the .mp4 and .jpg there, and list it below.
export type Media = {
  label: { en: string; gu: string };
  src?: string;
  poster?: string;
  video?: boolean;
  /** Landscape clip: shown in a wide tile. Portrait clips get tall tiles. */
  wide?: boolean;
};

const clip = (name: string, label: Media["label"], wide = false): Media => ({
  label,
  src: `/media/${name}.mp4`,
  poster: `/media/${name}.jpg`,
  video: true,
  wide,
});

/** Hero: landscape clip on wider screens, portrait clip on phones. */
export const HERO = {
  label: { en: "DMatrix dancers in traditional dress", gu: "પરંપરાગત પોશાકમાં DMatrix ડાન્સર્સ" },
  wide: clip("hero-wide", { en: "", gu: "" }, true),
  tall: clip("hero-tall", { en: "", gu: "" }),
};

export const MOMENTS: Media[] = [
  clip("garba-night", { en: "Garba night", gu: "ગરબા નાઇટ" }),
  clip("stage-show", { en: "Stage show", gu: "સ્ટેજ શો" }),
  clip("sangeet", { en: "Wedding sangeet", gu: "લગ્ન સંગીત" }, true),
  clip("patriotic-garba", { en: "Independence Day Garba", gu: "સ્વતંત્રતા દિવસ ગરબા" }),
  clip("navratri", { en: "Navratri together", gu: "સાથે નવરાત્રી" }),
  clip("yoga-flow", { en: "Yoga class", gu: "યોગ ક્લાસ" }),
  clip("rooftop-duo", { en: "Sunset choreography", gu: "સૂર્યાસ્ત કોરિયોગ્રાફી" }),
  clip("dance-batch", { en: "Dance batch", gu: "ડાન્સ બેચ" }),
];

export const PROGRAM_MEDIA: Record<string, Media | undefined> = {
  aerobics: clip("aerobics", { en: "Aerobics class", gu: "એરોબિક્સ ક્લાસ" }),
  yoga: clip("yoga", { en: "Yoga class", gu: "યોગ ક્લાસ" }),
  dance: clip("dance", { en: "Dance class", gu: "ડાન્સ ક્લાસ" }),
  wedding: clip("wedding", { en: "Wedding choreography", gu: "લગ્ન કોરિયોગ્રાફી" }, true),
};

export const EVENTS: { title: { en: string; gu: string }; desc: { en: string; gu: string }; media?: Media }[] = [
  { title: { en: "Summer camps", gu: "સમર કેમ્પ" }, desc: { en: "Fun-filled summer camps with dance, fitness and outings, planned and guided by our team.", gu: "ડાન્સ, ફિટનેસ અને આઉટિંગ સાથે મજેદાર સમર કેમ્પ, અમારી ટીમ દ્વારા આયોજિત." }, media: clip("trips", { en: "Dancers at a heritage site", gu: "ઐતિહાસિક સ્થળે ડાન્સ" }, true) },
  { title: { en: "Festivals and traditions", gu: "તહેવારો અને પરંપરા" }, desc: { en: "Navratri, Uttarayan and cultural days, celebrated together.", gu: "નવરાત્રી, ઉત્તરાયણ અને સાંસ્કૃતિક દિવસો, સાથે મળીને." }, media: clip("festivals", { en: "Navratri celebration", gu: "નવરાત્રી ઉજવણી" }) },
  { title: { en: "Weddings and sangeet", gu: "લગ્ન અને સંગીત" }, desc: { en: "Choreography for the bride, groom and the whole family.", gu: "વર-કન્યા અને આખા પરિવાર માટે કોરિયોગ્રાફી." }, media: clip("weddings", { en: "Couple dance performance", gu: "કપલ ડાન્સ" }) },
];
