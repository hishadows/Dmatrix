// Put real photos and videos in /public/media and set `src` below.
// Images: .jpg/.webp. Videos: .mp4 (keep under ~8 MB, muted loops work best).
export type Media = { label: { en: string; gu: string }; src?: string; video?: boolean; tall?: boolean };

export const HERO: Media = { label: { en: "Hero video: your best Garba or stage moment", gu: "હીરો વિડિયો" }, src: undefined, video: true };

export const MOMENTS: Media[] = [
  { label: { en: "Garba night", gu: "ગરબા નાઇટ" }, tall: true },
  { label: { en: "Stage show", gu: "સ્ટેજ શો" } },
  { label: { en: "Summer camp", gu: "સમર કેમ્પ" } },
  { label: { en: "School trip", gu: "સ્કૂલ ટ્રિપ" }, tall: true },
  { label: { en: "Wedding sangeet", gu: "લગ્ન સંગીત" } },
  { label: { en: "Morning yoga", gu: "સવારનો યોગ" } },
  { label: { en: "Festival day", gu: "તહેવાર" }, tall: true },
  { label: { en: "Kids batch", gu: "બાળકોની બેચ" } },
];

export const PROGRAM_PHOTOS: Record<string, string | undefined> = {
  aerobics: undefined,
  yoga: undefined,
  dance: undefined,
  wedding: undefined,
};

export const EVENTS: { title: { en: string; gu: string }; desc: { en: string; gu: string }; src?: string }[] = [
  { title: { en: "School trips and tours", gu: "સ્કૂલ ટ્રિપ અને પ્રવાસ" }, desc: { en: "Day trips and tours for schools, planned and guided by our team.", gu: "શાળાઓ માટે પ્રવાસ, અમારી ટીમ દ્વારા આયોજિત." } },
  { title: { en: "Festivals and traditions", gu: "તહેવારો અને પરંપરા" }, desc: { en: "Navratri, Uttarayan and cultural days, celebrated together.", gu: "નવરાત્રી, ઉત્તરાયણ અને સાંસ્કૃતિક દિવસો, સાથે મળીને." } },
  { title: { en: "Weddings and sangeet", gu: "લગ્ન અને સંગીત" }, desc: { en: "Choreography for the bride, groom and the whole family.", gu: "વર-કન્યા અને આખા પરિવાર માટે કોરિયોગ્રાફી." } },
];
