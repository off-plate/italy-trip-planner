import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PackageId } from './trip';
import { TRAVELERS_DEFAULT } from './trip';

export type CustomPlace = { id: string; name: string; coord: [number, number]; dayId: string; note?: string };
export type Expense = {
  id: string; desc: string; amountEUR: number; paidBy: number; sharedBy: number[]; cat: string; when: string;
};
export type State = {
  packageId: PackageId;
  travelers: string[];
  customPlaces: CustomPlace[];
  expenses: Expense[];
  done: Record<string, boolean>;
};

const KEY = 'italytrip-v1';
const initial: State = {
  packageId: 'saver',
  travelers: [...TRAVELERS_DEFAULT],
  customPlaces: [],
  expenses: [],
  done: {},
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return initial;
}

type Ctx = {
  s: State;
  set: (patch: Partial<State>) => void;
  toggleDone: (id: string) => void;
  addPlace: (p: CustomPlace) => void;
  removePlace: (id: string) => void;
  addExpense: (e: Expense) => void;
  removeExpense: (id: string) => void;
  setTraveler: (i: number, name: string) => void;
  exportJson: () => void;
};
const TripCtx = createContext<Ctx | null>(null);

export function TripProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [s]);

  const set = (patch: Partial<State>) => setS((p) => ({ ...p, ...patch }));
  const ctx: Ctx = {
    s, set,
    toggleDone: (id) => setS((p) => ({ ...p, done: { ...p.done, [id]: !p.done[id] } })),
    addPlace: (place) => setS((p) => ({ ...p, customPlaces: [...p.customPlaces, place] })),
    removePlace: (id) => setS((p) => ({ ...p, customPlaces: p.customPlaces.filter((x) => x.id !== id) })),
    addExpense: (e) => setS((p) => ({ ...p, expenses: [e, ...p.expenses] })),
    removeExpense: (id) => setS((p) => ({ ...p, expenses: p.expenses.filter((x) => x.id !== id) })),
    setTraveler: (i, name) => setS((p) => { const t = [...p.travelers]; t[i] = name; return { ...p, travelers: t }; }),
    exportJson: () => {
      const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'italy-trip-backup.json'; a.click();
      URL.revokeObjectURL(url);
    },
  };
  return <TripCtx.Provider value={ctx}>{children}</TripCtx.Provider>;
}

export function useTrip() {
  const c = useContext(TripCtx);
  if (!c) throw new Error('useTrip outside provider');
  return c;
}

export const uid = () => Math.random().toString(36).slice(2, 9);
