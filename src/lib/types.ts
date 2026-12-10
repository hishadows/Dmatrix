export type Lang = "en" | "gu";
export type Text = { en: string; gu: string };
export type PayMethod = "cash" | "phonepe" | "gpay" | "paytm" | "upi";
export type AgeGroup = "adult" | "teen" | "kid";

export interface Program {
  id: string;
  name: Text;
  desc: Text;
}

export interface Batch {
  id: string;
  programId: string;
  name: Text;
  days: number[]; // 0 = Sunday
  start: string; // "07:00"
  end: string;
  fee: number; // monthly, in rupees. 0 = quoted per event
  fee3: number; // price for 3 months paid together. 0 = no 3-month plan
  capacity: number;
  visible: boolean;
}

export interface Student {
  id: string;
  token: string; // secret for the personal link
  name: string;
  phone: string; // digits with country code, e.g. 919876543210
  parentName?: string;
  ageGroup: AgeGroup;
  batchId: string;
  joinDate: string; // YYYY-MM-DD
  monthlyFee: number;
  dueDay: number; // 1-28
  active: boolean;
  notes?: string;
  photoPath?: string; // in the private student-photos bucket
  photoUrl?: string; // short-lived signed URL, loaded for admins
  source?: "admin" | "qr";
}

export interface Payment {
  id: string;
  studentId: string;
  month: string; // YYYY-MM
  amount: number;
  method: PayMethod;
  paidOn: string; // YYYY-MM-DD
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  interest: string;
  createdAt: string; // ISO
  source: "website" | "event";
  note?: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin";
}

export interface Settings {
  studioName: string;
  upiId: string;
  payeeName: string;
  studioPhone: string;
  address: string;
  instagram: string;
  youtube: string;
  googleLink: string;
  templates: {
    feeReminder: Text;
    welcome: Text;
    batchUpdate: Text;
    newBatch: Text;
  };
  admins: Admin[];
}

export interface DB {
  programs: Program[];
  batches: Batch[];
  students: Student[];
  payments: Payment[];
  leads: Lead[];
  settings: Settings;
}
