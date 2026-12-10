import type { Batch, DB, Lang, PayMethod, Payment, Program, Student } from "./types";

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function monthKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function shiftMonth(key: string, n: number) {
  const [y, m] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 1 + n, 1));
}

const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  gu: ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઓગસ્ટ", "સપ્ટેમ્બર", "ઓક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"],
};
export function monthName(key: string, lang: Lang, withYear = false) {
  const [y, m] = key.split("-").map(Number);
  return MONTHS[lang][m - 1] + (withYear ? ` ${y}` : "");
}
export function shortDate(iso: string) {
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const DAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_GU = ["રવિ", "સોમ", "મંગળ", "બુધ", "ગુરુ", "શુક્ર", "શનિ"];
export const dayNames = (lang: Lang) => (lang === "gu" ? DAY_GU : DAY_EN);

export function daysLabel(days: number[], lang: Lang) {
  const n = dayNames(lang);
  if (!days.length) return lang === "gu" ? "તારીખ મુજબ" : "Booked by date";
  const sorted = [...days].sort();
  const consecutive = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  if (consecutive && sorted.length > 2) return `${n[sorted[0]]}–${n[sorted[sorted.length - 1]]}`;
  return sorted.map((d) => n[d]).join(", ");
}
export function time12(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return m ? `${hh}:${String(m).padStart(2, "0")} ${ap}` : `${hh} ${ap}`;
}

export function batchOf(db: DB, s: Student): Batch | undefined {
  return db.batches.find((b) => b.id === s.batchId);
}
export function programOf(db: DB, b?: Batch): Program | undefined {
  return b ? db.programs.find((p) => p.id === b.programId) : undefined;
}
export function batchLabel(db: DB, s: Student, lang: Lang) {
  const b = batchOf(db, s);
  const p = programOf(db, b);
  if (!b || !p) return "";
  return `${p.name[lang]} · ${b.start ? time12(b.start) : b.name[lang]}`;
}
export function batchLong(db: DB, b: Batch, lang: Lang) {
  const p = programOf(db, b);
  const when = b.start ? `${daysLabel(b.days, lang)} · ${time12(b.start)}` : b.name[lang];
  return `${p?.name[lang] ?? ""} · ${when}`;
}

export type FeeState =
  | { kind: "paid"; payment: Payment }
  | { kind: "late"; days: number }
  | { kind: "today" }
  | { kind: "upcoming"; days: number }
  | { kind: "inactive" };

export function feeState(db: DB, s: Student, month = monthKey(), now = new Date()): FeeState {
  if (!s.active) return { kind: "inactive" };
  const p = db.payments.find((x) => x.studentId === s.id && x.month === month);
  if (p) return { kind: "paid", payment: p };
  const [y, m] = month.split("-").map(Number);
  const due = new Date(y, m - 1, s.dueDay);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today.getTime() - due.getTime()) / 86400000);
  if (diff > 0) return { kind: "late", days: diff };
  if (diff === 0) return { kind: "today" };
  return { kind: "upcoming", days: -diff };
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export function waLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
export function telLink(phone: string) {
  return `tel:+${phone.replace(/\D/g, "")}`;
}
export function upiLink(upiId: string, payee: string, amount: number, note: string) {
  const q = new URLSearchParams({ pa: upiId, pn: payee, am: String(amount), cu: "INR", tn: note });
  return `upi://pay?${q.toString()}`;
}
export function fillTemplate(tpl: string, vars: Record<string, string | number>) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
export function prettyPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}
export function normalizePhone(input: string) {
  const d = input.replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  return d;
}
export function uid(prefix = "") {
  return prefix + Math.random().toString(36).slice(2, 10);
}
export function newToken() {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 16);
}
export function siteOrigin() {
  return typeof window !== "undefined" ? window.location.origin : "";
}
export const studentLink = (token: string) => `${siteOrigin()}/s/${token}`;

/** 3-month plan savings vs paying monthly, e.g. 1200/month and 3000 for 3 months: save 600, 17%. */
export function planSaving(fee: number, fee3: number) {
  const full = fee * 3;
  if (!fee || !fee3 || fee3 >= full) return null;
  return { full, save: full - fee3, pct: Math.round(((full - fee3) / full) * 100) };
}

/** Methods offered when recording a payment. Older records may still show GPay, Paytm or UPI. */
export const PAY_METHODS: PayMethod[] = ["cash", "phonepe"];
const METHOD_NAMES: Record<PayMethod, { en: string; gu: string }> = {
  cash: { en: "Cash", gu: "રોકડ" },
  phonepe: { en: "PhonePe", gu: "PhonePe" },
  gpay: { en: "GPay", gu: "GPay" },
  paytm: { en: "Paytm", gu: "Paytm" },
  upi: { en: "UPI", gu: "UPI" },
};
export const methodLabel = (m: PayMethod, lang: Lang) => (METHOD_NAMES[m] ?? METHOD_NAMES.upi)[lang];
