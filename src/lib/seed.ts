import type { DB, Payment, PayMethod, Student } from "./types";

// Dummy data for the MVP demo. Replace with the real database later.
function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const people: [string, string, string, Student["ageGroup"], boolean][] = [
  // name, phone, batch, age group, paid this month
  ["Priya Shah", "919876500021", "aer-am", "adult", false],
  ["Kinjal Patel", "919765400008", "yoga-pm", "adult", false],
  ["Aarav Desai", "919912300045", "dance-kids", "kid", false],
  ["Meera Thakkar", "919898700033", "dance-adults", "adult", false],
  ["Riya Joshi", "919054300012", "aer-am", "adult", true],
  ["Dhruv Vyas", "919825100077", "dance-adults", "adult", true],
  ["Hetvi Parmar", "919727600019", "yoga-pm", "adult", true],
  ["Krish Chauhan", "919979800054", "dance-kids", "kid", true],
  ["Nisha Rathod", "919426100066", "aer-pm", "adult", true],
  ["Jiya Solanki", "919624300088", "dance-kids", "kid", false],
  ["Mansi Prajapati", "919510200041", "aer-am", "adult", true],
  ["Yash Barot", "919737500023", "dance-adults", "teen", true],
];

const fees: Record<string, number> = { "aer-am": 1200, "aer-pm": 1200, "yoga-pm": 1000, "dance-kids": 1500, "dance-adults": 1500 };
const methods: PayMethod[] = ["cash", "gpay", "paytm", "upi"];

export function makeSeed(now: Date): DB {
  const base = baseDB();
  const students: Student[] = people.map(([name, phone, batchId, ageGroup], i) => ({
    id: `s${i + 1}`,
    token: `demo${(i + 1).toString(36)}${"k7qx2mpa9z".slice(0, 6)}${i}`,
    name,
    phone,
    ageGroup,
    batchId,
    parentName: ageGroup === "kid" ? `${name.split(" ")[1]} family` : undefined,
    joinDate: iso(addMonths(now, -4 - (i % 4))),
    monthlyFee: fees[batchId],
    dueDay: 5,
    active: true,
    notes: i === 0 ? "Knee injury last year, avoid jumps. Wants weight loss." : undefined,
  }));
  students.push({
    id: "s13", token: "demo-inactive-hb13", name: "Hetal Bhatt", phone: "919409600061", ageGroup: "adult",
    batchId: "aer-am", joinDate: iso(addMonths(now, -9)), monthlyFee: 1200, dueDay: 5, active: false,
  });

  const payments: Payment[] = [];
  students.forEach((s, i) => {
    for (let back = 3; back >= 0; back--) {
      if (!s.active && back < 2) continue;
      if (back === 0 && !people[i]?.[4]) continue;
      const m = addMonths(now, -back);
      const paid = new Date(m.getFullYear(), m.getMonth(), Math.min(1 + ((i + back) % 6), 28));
      if (back === 0 && paid > now) paid.setDate(Math.max(1, now.getDate()));
      payments.push({
        id: `p${s.id}-${back}`, studentId: s.id, month: monthKey(m), amount: s.monthlyFee,
        method: methods[(i + back) % 4], paidOn: iso(paid),
      });
    }
  });

  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();

  return {
    ...base,
    students,
    payments,
    leads: [
      { id: "l1", name: "Nidhi Patel", phone: "919687300030", interest: "Yoga", createdAt: hoursAgo(2), source: "website" },
      { id: "l2", name: "Harsh Modi", phone: "919998100011", interest: "Wedding choreography", createdAt: hoursAgo(26), source: "event", note: "Wedding in February, Patan, 12 dancers" },
      { id: "l3", name: "Sneha Rana", phone: "919712400052", interest: "Aerobics", createdAt: hoursAgo(30), source: "website" },
    ],
  };
}

/** Parts of the demo data that do not depend on today's date (safe to render on the server). */
export function baseDB(): DB {
  return {
    programs: [
      { id: "aerobics", name: { en: "Aerobics", gu: "એરોબિક્સ" }, desc: { en: "Sweat, laugh and feel stronger every morning.", gu: "પરસેવો, હાસ્ય અને દરરોજ વધુ મજબૂત બનો." } },
      { id: "yoga", name: { en: "Yoga", gu: "યોગ" }, desc: { en: "Breathe, slow down and find your calm.", gu: "શ્વાસ લો, ધીમા પડો અને શાંતિ મેળવો." } },
      { id: "dance", name: { en: "Dance classes", gu: "ડાન્સ ક્લાસ" }, desc: { en: "Bollywood, Garba and stage shows for kids and adults.", gu: "બાળકો અને મોટાઓ માટે બોલીવુડ, ગરબા અને સ્ટેજ શો." } },
      { id: "wedding", name: { en: "Wedding choreography", gu: "લગ્ન કોરિયોગ્રાફી" }, desc: { en: "Your family's sangeet, the dance everyone remembers.", gu: "તમારા પરિવારનું સંગીત, જે ડાન્સ બધાને યાદ રહે." } },
    ],
    batches: [
      { id: "aer-am", programId: "aerobics", name: { en: "Morning", gu: "સવાર" }, days: [1, 2, 3, 4, 5, 6], start: "07:00", end: "08:00", fee: 1200, fee3: 3000, capacity: 20, visible: true },
      { id: "aer-pm", programId: "aerobics", name: { en: "Evening", gu: "સાંજ" }, days: [1, 2, 3, 4, 5, 6], start: "18:00", end: "19:00", fee: 1200, fee3: 3000, capacity: 20, visible: true },
      { id: "yoga-pm", programId: "yoga", name: { en: "Evening", gu: "સાંજ" }, days: [1, 2, 3, 4, 5], start: "18:00", end: "19:00", fee: 1200, fee3: 3000, capacity: 15, visible: true },
      { id: "dance-kids", programId: "dance", name: { en: "Kids", gu: "બાળકો" }, days: [2, 4, 6], start: "17:00", end: "18:00", fee: 1200, fee3: 3000, capacity: 20, visible: true },
      { id: "dance-adults", programId: "dance", name: { en: "Adults", gu: "મોટા" }, days: [1, 3, 5], start: "19:00", end: "20:30", fee: 1200, fee3: 3000, capacity: 25, visible: true },
      { id: "wed-event", programId: "wedding", name: { en: "Per event", gu: "પ્રતિ પ્રસંગ" }, days: [], start: "", end: "", fee: 0, fee3: 0, capacity: 0, visible: true },
    ],
    settings: {
      studioName: "DMatrix Dance Academy",
      upiId: "dmatrix@upi",
      payeeName: "DMatrix Dance Academy",
      studioPhone: "919662391920",
      address: "Shrey Mall, Ayush Township, Golden Chokdi, Rataliya Hanuman Road, Patan, Gujarat 384265",
      instagram: "https://www.instagram.com/dmatrix__dance_studio/",
      youtube: "https://www.youtube.com/channel/UCwzZlEZT-w9X-rfzEiUkXig",
      googleLink: "https://www.google.com/maps/search/?api=1&query=Shrey+Mall+Golden+Chokdi+Patan",
      templates: {
        feeReminder: {
          en: "Hi {name}, a gentle reminder that your DMatrix fee of {amount} for {month} is due. Pay here: {link} Thank you!",
          gu: "નમસ્તે {name}, {month} માટે તમારી DMatrix ફી {amount} બાકી છે. અહીં ચૂકવો: {link} આભાર!",
        },
        batchUpdate: {
          en: "Hi {name}, an update about your DMatrix batch ({batch}): \n\n[write the update here]\n\nThank you!",
          gu: "નમસ્તે {name}, તમારી DMatrix બેચ ({batch}) વિશે અપડેટ: \n\n[અહીં અપડેટ લખો]\n\nઆભાર!",
        },
        newBatch: {
          en: "Hi {name}! 🎉 A new batch is starting at DMatrix: \n\n[program, days and time]\n\nJoin or share with friends: {join}",
          gu: "નમસ્તે {name}! 🎉 DMatrix માં નવી બેચ શરૂ થાય છે: \n\n[પ્રોગ્રામ, દિવસ અને સમય]\n\nજોડાવા અથવા મિત્રો સાથે શેર કરવા: {join}",
        },
        welcome: {
          en: "Hi {name}, welcome to DMatrix! Your batch: {batch}. Monthly fee {amount}, due on the {dueDay}th. Your page: {link}",
          gu: "નમસ્તે {name}, DMatrix માં આપનું સ્વાગત છે! તમારી બેચ: {batch}. માસિક ફી {amount}, દર મહિને {dueDay} તારીખે. તમારું પેજ: {link}",
        },
      },
      admins: [
        { id: "a1", name: "Studio owner", email: "", role: "owner" },
        { id: "a2", name: "Pranay", email: "", role: "admin" },
      ],
    },
    students: [],
    payments: [],
    leads: [],
  };
}
