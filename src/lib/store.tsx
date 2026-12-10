"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fromBatch, fromPayment, fromStudent, toBatch, toLead, toPayment, toProgram, toStudent } from "./rows";
import { baseDB } from "./seed";
import { supabase } from "./supabase";
import type { Admin, Batch, DB, Lead, PayMethod, Payment, Settings, Student } from "./types";
import { shiftMonth } from "./utils";

interface Store {
  db: DB;
  ready: boolean;
  /** Name of the signed-in admin, or null. */
  admin: string | null;
  login: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  loadPortal: (token: string) => Promise<boolean>;
  addStudent: (s: Omit<Student, "id">) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  addPayment: (p: Omit<Payment, "id">) => void;
  /** 3-month plan: records the total split across 3 months starting at `month`. */
  addPlanPayment: (p: { studentId: string; month: string; total: number; method: PayMethod; paidOn: string }) => void;
  addLead: (l: Omit<Lead, "id" | "createdAt">) => void;
  removeLead: (id: string) => void;
  saveBatch: (b: Batch) => void;
  removeBatch: (id: string) => void;
  saveSettings: (s: Settings) => void;
}

const Ctx = createContext<Store | null>(null);
type Res = { error: { message: string } | null };

function toAdmin(r: Record<string, unknown>): Admin {
  return { id: String(r.id), name: String(r.name), email: String(r.email), role: r.role === "owner" ? "owner" : "admin" };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => baseDB());
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const dbRef = useRef(db);
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  const loadPublic = useCallback(async () => {
    const [p, b, s] = await Promise.all([
      supabase.from("programs").select("*").order("sort"),
      supabase.from("batches").select("*").order("sort"),
      supabase.from("settings").select("data").eq("id", 1).maybeSingle(),
    ]);
    if (p.error || b.error || s.error) {
      setProblem("Could not load studio data. Check your internet and refresh.");
      return;
    }
    setDb((d) => ({
      ...d,
      programs: p.data.map(toProgram),
      batches: b.data.map(toBatch),
      settings: s.data ? { ...d.settings, ...(s.data.data as Settings), templates: { ...d.settings.templates, ...((s.data.data as Settings).templates ?? {}) }, admins: d.settings.admins } : d.settings,
    }));
  }, []);

  /** Loads private data if the signed-in user is on the admin list. Returns the admin's name. */
  const loadAdmin = useCallback(async (email: string | undefined) => {
    if (!email) return null;
    const a = await supabase.from("admins").select("*").order("created_at");
    const admins = (a.data ?? []).map(toAdmin);
    const me = admins.find((x) => x.email === email.toLowerCase());
    if (!me) return null;
    const [st, pay, ld] = await Promise.all([
      supabase.from("students").select("*").order("created_at", { ascending: false }),
      supabase.from("payments").select("*"),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
    ]);
    if (st.error || pay.error || ld.error) setProblem("Could not load students. Refresh to try again.");
    const students = (st.data ?? []).map(toStudent);
    const paths = students.map((s) => s.photoPath).filter((p): p is string => !!p);
    if (paths.length) {
      const signed = await supabase.storage.from("student-photos").createSignedUrls(paths, 60 * 60 * 12);
      const url = new Map((signed.data ?? []).map((x) => [x.path, x.signedUrl]));
      students.forEach((s) => {
        if (s.photoPath) s.photoUrl = url.get(s.photoPath) ?? undefined;
      });
    }
    setDb((d) => ({
      ...d,
      students,
      payments: (pay.data ?? []).map(toPayment),
      leads: (ld.data ?? []).map(toLead),
      settings: { ...d.settings, admins },
    }));
    return me.name;
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      await loadPublic();
      const { data } = await supabase.auth.getSession();
      const name = await loadAdmin(data.session?.user.email);
      if (!alive) return;
      setAdmin(name);
      setReady(true);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAdmin(null);
        setDb((d) => ({ ...d, students: [], payments: [], leads: [] }));
      }
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [loadPublic, loadAdmin]);

  /** Runs a database write; on failure shows a message and reloads so the screen matches the database. */
  const save = useCallback(
    (run: () => PromiseLike<Res>) => {
      Promise.resolve(run()).then(async ({ error }) => {
        if (!error) return;
        setProblem(`Not saved: ${error.message}`);
        const { data } = await supabase.auth.getSession();
        await loadPublic();
        await loadAdmin(data.session?.user.email);
      });
    },
    [loadPublic, loadAdmin],
  );

  // Students are always listed A to Z.
  const view = useMemo(() => ({ ...db, students: [...db.students].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })) }), [db]);

  const store: Store = {
    db: view,
    ready,
    admin,
    login: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return error.message;
      const name = await loadAdmin(data.user?.email);
      if (!name) {
        await supabase.auth.signOut();
        return "This email is not on the admin list.";
      }
      setAdmin(name);
      return null;
    },
    signUp: async (email, password) => {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) return error.message.includes("Database error") ? "This email is not on the admin list. Ask the owner to add it first." : error.message;
      if (!data.session) return "Account created. Check your email to confirm it, then log in.";
      const name = await loadAdmin(data.user?.email);
      setAdmin(name);
      return name ? null : "This email is not on the admin list.";
    },
    logout: async () => {
      await supabase.auth.signOut();
      setAdmin(null);
    },
    loadPortal: async (token) => {
      const { data, error } = await supabase.rpc("student_portal", { p_token: token });
      if (error || !data) return false;
      const r = data as { student: Record<string, unknown>; batch: Record<string, unknown> | null; program: Record<string, unknown> | null; payments: Record<string, unknown>[] };
      const student = toStudent(r.student);
      setDb((d) => ({
        ...d,
        students: [student],
        payments: r.payments.map(toPayment),
        batches: r.batch ? [...d.batches.filter((x) => x.id !== r.batch!.id), toBatch(r.batch)] : d.batches,
        programs: r.program ? [...d.programs.filter((x) => x.id !== r.program!.id), toProgram(r.program)] : d.programs,
      }));
      return true;
    },
    addStudent: (s) => {
      const student = { ...s, id: crypto.randomUUID() };
      setDb((d) => ({ ...d, students: [student, ...d.students] }));
      save(() => supabase.from("students").insert(fromStudent(student)));
      return student;
    },
    updateStudent: (id, patch) => {
      setDb((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
      save(() => supabase.from("students").update(fromStudent(patch)).eq("id", id));
    },
    addPayment: (p) => {
      const payment = { ...p, id: crypto.randomUUID() };
      setDb((d) => ({
        ...d,
        // History is permanent: a month that's already paid keeps its first record.
        payments: d.payments.some((x) => x.studentId === p.studentId && x.month === p.month) ? d.payments : [...d.payments, payment],
      }));
      save(() => supabase.from("payments").upsert(fromPayment(payment), { onConflict: "student_id,month", ignoreDuplicates: true }));
    },
    addPlanPayment: ({ studentId, month, total, method, paidOn }) => {
      const each = Math.floor(total / 3);
      [0, 1, 2].forEach((i) =>
        store.addPayment({ studentId, month: shiftMonth(month, i), amount: i === 2 ? total - each * 2 : each, method, paidOn }),
      );
    },
    addLead: (l) => {
      const lead = { ...l, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      setDb((d) => ({ ...d, leads: [lead, ...d.leads] }));
      save(() => supabase.from("leads").insert({ id: lead.id, name: lead.name, phone: lead.phone, interest: lead.interest, source: lead.source, note: lead.note ?? null }));
    },
    removeLead: (id) => {
      setDb((d) => ({ ...d, leads: d.leads.filter((l) => l.id !== id) }));
      save(() => supabase.from("leads").delete().eq("id", id));
    },
    saveBatch: (b) => {
      const existing = dbRef.current.batches.some((x) => x.id === b.id);
      setDb((d) => ({ ...d, batches: existing ? d.batches.map((x) => (x.id === b.id ? b : x)) : [...d.batches, b] }));
      save(() => supabase.from("batches").upsert(fromBatch(b, existing ? undefined : dbRef.current.batches.length)));
    },
    removeBatch: (id) => {
      setDb((d) => ({ ...d, batches: d.batches.filter((b) => b.id !== id) }));
      save(() => supabase.from("batches").delete().eq("id", id));
    },
    saveSettings: (s) => {
      const before = dbRef.current.settings.admins;
      const { admins, ...data } = s;
      setDb((d) => ({ ...d, settings: s }));
      save(() => supabase.from("settings").upsert({ id: 1, data }));
      const removed = before.filter((a) => !admins.some((x) => x.id === a.id));
      const added = admins.filter((a) => !before.some((x) => x.id === a.id));
      removed.forEach((a) => save(() => supabase.from("admins").delete().eq("id", a.id)));
      if (added.length) {
        save(async () => {
          const res = await supabase.from("admins").insert(added.map((a) => ({ name: a.name, email: a.email.trim().toLowerCase(), role: "admin" })));
          const fresh = await supabase.from("admins").select("*").order("created_at");
          if (fresh.data) setDb((d) => ({ ...d, settings: { ...d.settings, admins: fresh.data.map(toAdmin) } }));
          return res;
        });
      }
    },
  };

  return (
    <Ctx.Provider value={store}>
      {children}
      {problem && (
        <div role="alert" className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-lg items-start gap-3 rounded-xl bg-[#3b1219] p-3 text-sm font-semibold text-[#ffb3c0] shadow-lg">
          <span className="flex-1">{problem}</span>
          <button type="button" onClick={() => setProblem(null)} className="font-bold" aria-label="Dismiss">✕</button>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
