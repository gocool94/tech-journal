import { useSyncExternalStore } from 'react';

export interface StudentUser {
  id: string;
  name: string;
  email: string;
  goal: string;
  joinedAt: string;
}

interface StoredAccount extends StudentUser {
  passwordHash: string;
}

const SESSION_KEY = 'tj:student-user';
const ACCOUNTS_KEY = 'tj:student-accounts';
const DISMISSED_KEY = 'tj:auth-prompt-dismissed';

function readSession(): StudentUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentUser>;
    if (!parsed.email) return null;
    return {
      id: parsed.id || parsed.email.toLowerCase(),
      name: parsed.name || parsed.email.split('@')[0],
      email: parsed.email.toLowerCase(),
      goal: parsed.goal || 'Python (Basic to Advanced)',
      joinedAt: parsed.joinedAt || new Date().toISOString().slice(0, 10),
    };
  } catch {
    return null;
  }
}

function readAccounts(): Record<string, StoredAccount> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}') as Record<string, StoredAccount>;
  } catch {
    return {};
  }
}

function writeAccounts(accounts: Record<string, StoredAccount>) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`tj::${password}`));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`tj::${password}`);
}

let currentUser: StudentUser | null = readSession();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

export const auth = {
  getCurrentUser(): StudentUser | null {
    return currentUser;
  },

  subscribe(cb: () => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  async signUp(input: {
    name: string;
    email: string;
    password: string;
    goal: string;
  }): Promise<{ ok: true; user: StudentUser } | { ok: false; error: string }> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const password = input.password;

    if (!name) return { ok: false, error: 'Please enter your name.' };
    if (!email || !email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

    const accounts = readAccounts();
    if (accounts[email]) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }

    const passwordHash = await hashPassword(password);
    const user: StudentUser = {
      id: email,
      name,
      email,
      goal: input.goal || 'Python (Basic to Advanced)',
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    accounts[email] = { ...user, passwordHash };
    writeAccounts(accounts);

    currentUser = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    notify();
    return { ok: true, user };
  },

  async signIn(input: {
    email: string;
    password: string;
  }): Promise<{ ok: true; user: StudentUser } | { ok: false; error: string }> {
    const email = input.email.trim().toLowerCase();
    const password = input.password;

    if (!email || !email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (!password) return { ok: false, error: 'Please enter your password.' };

    const accounts = readAccounts();
    const existing = accounts[email];
    if (!existing) {
      return { ok: false, error: 'No account found for this email. Switch to Create Account to sign up.' };
    }

    const passwordHash = await hashPassword(password);
    if (existing.passwordHash !== passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const user: StudentUser = {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      goal: existing.goal,
      joinedAt: existing.joinedAt,
    };

    currentUser = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    notify();
    return { ok: true, user };
  },

  signOut() {
    currentUser = null;
    localStorage.removeItem(SESSION_KEY);
    notify();
  },

  isPromptDismissed(): boolean {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(DISMISSED_KEY) === '1';
  },

  dismissPrompt() {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(DISMISSED_KEY, '1');
  },
};

export function useAuth(): StudentUser | null {
  return useSyncExternalStore(
    (cb) => auth.subscribe(cb),
    () => currentUser,
  );
}

export const openAuthModal = (mode: 'signin' | 'signup' = 'signin') =>
  window.dispatchEvent(new CustomEvent('tj:open-auth-modal', { detail: { mode } }));
