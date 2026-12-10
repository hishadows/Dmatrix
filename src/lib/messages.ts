import type { DB, Lang, Student } from "./types";
import { SITE_URL } from "./site";
import { batchLong, batchOf, fillTemplate, inr, monthKey, monthName, studentLink, waLink } from "./utils";

export function reminderLink(db: DB, s: Student, lang: Lang, month = monthKey()) {
  const text = fillTemplate(db.settings.templates.feeReminder[lang], {
    name: s.name.split(" ")[0],
    amount: inr(s.monthlyFee),
    month: monthName(month, lang),
    link: studentLink(s.token),
  });
  return waLink(s.phone, text);
}

export function welcomeText(db: DB, s: Student, lang: Lang) {
  const b = batchOf(db, s);
  return fillTemplate(db.settings.templates.welcome[lang], {
    name: s.name.split(" ")[0],
    batch: b ? batchLong(db, b, lang) : "",
    amount: inr(s.monthlyFee),
    dueDay: s.dueDay,
    link: studentLink(s.token),
  });
}

export type MessageKind = "fee" | "update" | "newBatch";

/** The text for one of the three quick WhatsApp messages, filled for this student. */
export function messageText(db: DB, s: Student, lang: Lang, kind: MessageKind, month?: string) {
  const b = batchOf(db, s);
  const t = db.settings.templates;
  const vars = {
    name: s.name.split(" ")[0],
    amount: inr(s.monthlyFee),
    month: kind === "fee" ? monthName(month ?? monthKey(), lang) : "",
    batch: b ? batchLong(db, b, lang) : "",
    link: studentLink(s.token),
    join: `${SITE_URL}/join`,
  };
  const tpl = kind === "fee" ? t.feeReminder : kind === "update" ? t.batchUpdate : t.newBatch;
  return fillTemplate(tpl[lang] || tpl.en, vars);
}

export function messageLink(db: DB, s: Student, lang: Lang, kind: MessageKind, month?: string) {
  return waLink(s.phone, messageText(db, s, lang, kind, month));
}
