/** What the rest of the site knows about the account. Small, because every page loads it. */
import { useSyncExternalStore } from 'react';
import type { Side } from './records';

export type Status =
  | 'loading' | 'saving' | 'saved'
  /** No connection, or the server is busy. It tries again by itself. */
  | 'waiting'
  /** This device and the account hold two different plans. */
  | 'choose'
  /** A newer version of the site wrote to the account: this page has to be opened again. */
  | 'old'
  /** The account has no room for more. */
  | 'full'
  /** This browser does not let the site keep anything. */
  | 'blocked';
export interface PlanGlance { goal: string; bulk?: string; weightKg: number; trainDays: number; edited: number }
export interface Account {
  signed: boolean;
  status: Status;
  name: string;
  email: string;
  /** Last time this device and the account agreed. */
  savedAt: number;
  plans?: Record<Side, PlanGlance>;
  /** They closed the question about the two plans for now. */
  later?: boolean;
}

export const META_KEY = 'zaytoun:account:v1';
/** Set by the server next to the real one, which scripts cannot read. */
export const hasCookie = () => typeof document !== 'undefined' && /(?:^|; )zaytoun-account=1(?:;|$)/.test(document.cookie);

const OUT: Account = { signed: false, status: 'saved', name: '', email: '', savedAt: 0 };
function first(): Account {
  if (!hasCookie()) return OUT;
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) ?? '{}') as { name?: string; email?: string; savedAt?: number };
    return { signed: true, status: 'loading', name: m.name ?? '', email: m.email ?? '', savedAt: m.savedAt ?? 0 };
  } catch {
    return { ...OUT, signed: true, status: 'loading' };
  }
}

let account = first();
const listeners = new Set<() => void>();
export const getAccount = () => account;
export function setAccount(next: Partial<Account>) {
  const now = { ...account, ...next };
  if ((Object.keys(now) as (keyof Account)[]).every((k) => now[k] === account[k])) return;
  account = now;
  listeners.forEach((l) => l());
}
export const leaveAccount = () => { account = OUT; listeners.forEach((l) => l()); };
export const useAccount = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, getAccount);

export const signIn = (to: '/account' | '/plan' | '/favorites') => window.location.assign(`/api/auth/google?to=${encodeURIComponent(to)}`);
/** The part that talks to the server is only downloaded by people who have an account. */
export const engine = () => import('./engine');
