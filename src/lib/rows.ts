// Map database rows (snake_case) to app types (camelCase) and back.
import type { AgeGroup, Batch, Lead, PayMethod, Payment, Program, Student, Text } from "./types";

type Row = Record<string, unknown>;
const str = (v: unknown) => (v == null ? "" : String(v));
const opt = (v: unknown) => (v == null || v === "" ? undefined : String(v));

export const toProgram = (r: Row): Program => ({ id: str(r.id), name: r.name as Text, desc: r.desc as Text });

export const toBatch = (r: Row): Batch => ({
  id: str(r.id),
  programId: str(r.program_id),
  name: r.name as Text,
  days: (r.days as number[]) ?? [],
  start: str(r.start_time),
  end: str(r.end_time),
  fee: Number(r.fee ?? 0),
  fee3: Number(r.fee_3m ?? 0),
  capacity: Number(r.capacity ?? 0),
  visible: Boolean(r.visible),
});
export const fromBatch = (b: Batch, sort?: number) => ({
  id: b.id,
  program_id: b.programId,
  name: b.name,
  days: b.days,
  start_time: b.start,
  end_time: b.end,
  fee: b.fee,
  fee_3m: b.fee3,
  capacity: b.capacity,
  visible: b.visible,
  ...(sort == null ? {} : { sort }),
});

export const toStudent = (r: Row): Student => ({
  id: str(r.id),
  token: str(r.token),
  name: str(r.name),
  phone: str(r.phone),
  parentName: opt(r.parent_name),
  ageGroup: (r.age_group as AgeGroup) ?? "adult",
  batchId: str(r.batch_id),
  joinDate: str(r.join_date),
  monthlyFee: Number(r.monthly_fee ?? 0),
  dueDay: Number(r.due_day ?? 5),
  active: Boolean(r.active),
  notes: opt(r.notes),
  photoPath: opt(r.photo_path),
  source: r.source === "qr" ? "qr" : "admin",
});
export const fromStudent = (s: Partial<Student>) => {
  const m: Row = {};
  if (s.id !== undefined) m.id = s.id;
  if (s.token !== undefined) m.token = s.token;
  if (s.name !== undefined) m.name = s.name;
  if (s.phone !== undefined) m.phone = s.phone;
  if ("parentName" in s) m.parent_name = s.parentName || null;
  if (s.ageGroup !== undefined) m.age_group = s.ageGroup;
  if (s.batchId !== undefined) m.batch_id = s.batchId || null;
  if (s.joinDate !== undefined) m.join_date = s.joinDate;
  if (s.monthlyFee !== undefined) m.monthly_fee = s.monthlyFee;
  if (s.dueDay !== undefined) m.due_day = s.dueDay;
  if (s.active !== undefined) m.active = s.active;
  if ("notes" in s) m.notes = s.notes || null;
  if ("photoPath" in s) m.photo_path = s.photoPath || null;
  return m;
};

export const toPayment = (r: Row): Payment => ({
  id: str(r.id),
  studentId: str(r.student_id),
  month: str(r.month),
  amount: Number(r.amount ?? 0),
  method: r.method as PayMethod,
  paidOn: str(r.paid_on),
});
export const fromPayment = (p: Payment) => ({
  id: p.id,
  student_id: p.studentId,
  month: p.month,
  amount: p.amount,
  method: p.method,
  paid_on: p.paidOn,
});

export const toLead = (r: Row): Lead => ({
  id: str(r.id),
  name: str(r.name),
  phone: str(r.phone),
  interest: str(r.interest),
  createdAt: str(r.created_at),
  source: r.source === "event" ? "event" : "website",
  note: opt(r.note),
});
