import type { DB, Lang, Student } from "./types";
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
