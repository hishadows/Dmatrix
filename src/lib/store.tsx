"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { baseDB, makeSeed } from "./seed";
import type { Batch, DB, Lead, Payment, Settings, Student } from "./types";
import { uid } from "./utils";

const KEY = "dmatrix-db-v1";
const AUTH = "dmatrix-admin";

interface Store {
  db: DB;
  ready: boolean;
  admin: string | null;
  login: (name: string) => void;
  logout: () => void;
  addStudent: (s: Omit<Student, "id">) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  addPayment: (p: Omit<Payment, "id">) => void;
  removePayment: (id: string) => void;
  addLead: (l: Omit<Lead, "id" | "createdAt">) => void;
  removeLead: (id: string) => void;
  saveBatch: (b: Batch) => void;
  removeBatch: (id: string) => void;
  saveSettings: (s: Settings) => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => baseDB());
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- load saved demo data after mount
      setDb(raw ? (JSON.parse(raw) as DB) : makeSeed(new Date()));
      setAdmin(localStorage.getItem(AUTH));
    } catch {
      /* ignore broken saved data */
    }
    setReady(true);
  }, []);

  const update = useCallback((fn: (d: DB) => DB) => {
    setDb((prev) => {
      const next = fn(prev);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const store: Store = {
    db,
    ready,
    admin,
    login: (name) => {
      localStorage.setItem(AUTH, name);
      setAdmin(name);
    },
    logout: () => {
      localStorage.removeItem(AUTH);
      setAdmin(null);
    },
    addStudent: (s) => {
      const student = { ...s, id: uid("s") };
      update((d) => ({ ...d, students: [student, ...d.students] }));
      return student;
    },
    updateStudent: (id, patch) =>
      update((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
    addPayment: (p) =>
      update((d) => ({
        ...d,
        payments: [...d.payments.filter((x) => !(x.studentId === p.studentId && x.month === p.month)), { ...p, id: uid("p") }],
      })),
    removePayment: (id) => update((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) })),
    addLead: (l) => update((d) => ({ ...d, leads: [{ ...l, id: uid("l"), createdAt: new Date().toISOString() }, ...d.leads] })),
    removeLead: (id) => update((d) => ({ ...d, leads: d.leads.filter((l) => l.id !== id) })),
    saveBatch: (b) =>
      update((d) => ({
        ...d,
        batches: d.batches.some((x) => x.id === b.id) ? d.batches.map((x) => (x.id === b.id ? b : x)) : [...d.batches, b],
      })),
    removeBatch: (id) => update((d) => ({ ...d, batches: d.batches.filter((b) => b.id !== id) })),
    saveSettings: (s) => update((d) => ({ ...d, settings: s })),
    resetDemo: () => update(() => makeSeed(new Date())),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
