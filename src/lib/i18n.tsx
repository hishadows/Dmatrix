"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang, Text } from "./types";

const dict = {
  home: { en: "Home", gu: "હોમ" },
  students: { en: "Students", gu: "વિદ્યાર્થીઓ" },
  fees: { en: "Fees", gu: "ફી" },
  batches: { en: "Batches", gu: "બેચ" },
  more: { en: "More", gu: "વધુ" },
  addStudent: { en: "Add student", gu: "વિદ્યાર્થી ઉમેરો" },
  markPaid: { en: "Mark paid", gu: "ચૂકવેલ ગણો" },
  namaste: { en: "Namaste", gu: "નમસ્તે" },
  activeStudents: { en: "Active students", gu: "સક્રિય વિદ્યાર્થીઓ" },
  collected: { en: "Collected", gu: "મળેલ" },
  feesDue: { en: "Fees due", gu: "બાકી ફી" },
  newJoins: { en: "New joins", gu: "નવા જોડાયેલા" },
  thisWeek: { en: "this week", gu: "આ અઠવાડિયે" },
  seeAll: { en: "See all", gu: "બધા જુઓ" },
  remind: { en: "Remind", gu: "યાદ કરાવો" },
  remindAll: { en: "Remind all", gu: "બધાને યાદ કરાવો" },
  todaysBatches: { en: "Today's batches", gu: "આજની બેચ" },
  noClassToday: { en: "No classes today", gu: "આજે કોઈ ક્લાસ નથી" },
  add: { en: "Add", gu: "ઉમેરો" },
  dismiss: { en: "Dismiss", gu: "દૂર કરો" },
  paid: { en: "Paid", gu: "ચૂકવેલ" },
  dueToday: { en: "Due today", gu: "આજે બાકી" },
  daysLate: { en: "days late", gu: "દિવસ મોડું" },
  dueIn: { en: "Due in", gu: "બાકી" },
  days: { en: "days", gu: "દિવસ" },
  inactive: { en: "Inactive", gu: "નિષ્ક્રિય" },
  new: { en: "New", gu: "નવું" },
  all: { en: "All", gu: "બધા" },
  search: { en: "Search name or phone", gu: "નામ અથવા ફોન શોધો" },
  allPrograms: { en: "All programs", gu: "બધા પ્રોગ્રામ" },
  student: { en: "Student", gu: "વિદ્યાર્થી" },
  phone: { en: "Phone", gu: "ફોન" },
  lastPayment: { en: "Last payment", gu: "છેલ્લી ચૂકવણી" },
  feeStatus: { en: "Fee status", gu: "ફી સ્થિતિ" },
  contact: { en: "Contact", gu: "સંપર્ક" },
  noResults: { en: "No students match.", gu: "કોઈ વિદ્યાર્થી મળ્યા નથી." },
  back: { en: "Back", gu: "પાછા" },
  save: { en: "Save", gu: "સાચવો" },
  cancel: { en: "Cancel", gu: "રદ કરો" },
  logout: { en: "Log out", gu: "લૉગ આઉટ" },
  monthlyFee: { en: "Monthly fee", gu: "માસિક ફી" },
  sampleNote: { en: "Demo mode: sample data, saved only on this device.", gu: "ડેમો: નમૂના ડેટા, ફક્ત આ ડિવાઇસ પર સચવાય છે." },
} satisfies Record<string, Text>;

export type DictKey = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey) => string; tx: (t: Text) => string }>({
  lang: "en",
  setLang: () => {},
  t: (k) => dict[k].en,
  tx: (t) => t.en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("dmatrix-lang");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved preference after mount
    if (saved === "gu" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("dmatrix-lang", l);
  };
  return (
    <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang], tx: (x) => x[lang] }}>{children}</Ctx.Provider>
  );
}

export const useLang = () => useContext(Ctx);
