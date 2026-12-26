import { useSyncExternalStore } from 'react';

export interface StudentUser {
  id: string;
  name: string;
  email: string;
  goal: string;
  joinedAt: string;
  backendSynced?: boolean;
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
      backendSynced: Boolean(parsed.backendSynced),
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

function mapServerUser(raw: Record<string, unknown>): StudentUser {
  const email = String(raw.email || '').toLowerCase();
  return {
    id: String(raw.id || email),
    name: String(raw.name || email.split('@')[0] || 'Student'),
    email,
    goal: String(raw.goal || 'Python (Basic to Advanced)'),
    joinedAt: raw.createdAt
      ? new Date(String(raw.createdAt)).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    backendSynced: true,
  };
}

let currentUser: StudentUser | null = readSession();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

function setSession(user: StudentUser | null) {
  currentUser = user;
  if (typeof window !== 'undefined') {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }
  notify();
}

async function safeJson(res: Response): Promise<Record<string, unknown> | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) return null;
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

// On startup, verify live HTTP-only session cookie with Better Auth (/api/auth/get-session)
if (typeof window !== 'undefined') {
  fetch('/api/auth/get-session', { credentials: 'include' })
    .then(async (res) => {
      if (!res.ok) return;
      const data = await safeJson(res);
      if (!data) return; // Plain Vite dev server without /api functions
      if (data.user && typeof data.user === 'object') {
        setSession(mapServerUser(data.user as Record<string, unknown>));
      } else if (currentUser?.backendSynced) {
        setSession(null);
      }
    })
    .catch(() => undefined);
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
    const goal = input.goal || 'Python (Basic to Advanced)';

    if (!name) return { ok: false, error: 'Please enter your name.' };
    if (!email || !email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

    // 1. Try real Better Auth + Neon Postgres backend
    try {
      const res = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password, goal }),
      });
      const data = await safeJson(res);
      if (data) {
        if (res.ok && data.user && typeof data.user === 'object') {
          const user = mapServerUser(data.user as Record<string, unknown>);
          setSession(user);
          return { ok: true, user };
        }
        const msg = String(data.message || data.error || 'Could not create account.');
        return { ok: false, error: msg };
      }
    } catch {
      /* fall back to local preview mode if /api is unavailable */
    }

    // 2. Fallback for local Vite dev without `vercel dev`
    const accounts = readAccounts();
    if (accounts[email]) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }

    const passwordHash = await hashPassword(password);
    const user: StudentUser = {
      id: email,
      name,
      email,
      goal,
      joinedAt: new Date().toISOString().slice(0, 10),
      backendSynced: false,
    };

    accounts[email] = { ...user, passwordHash };
    writeAccounts(accounts);
    setSession(user);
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

    // 1. Try real Better Auth + Neon Postgres backend
    try {
      const res = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await safeJson(res);
      if (data) {
        if (res.ok && data.user && typeof data.user === 'object') {
          const user = mapServerUser(data.user as Record<string, unknown>);
          setSession(user);
          return { ok: true, user };
        }
        const msg = String(data.message || data.error || 'Invalid email or password.');
        return { ok: false, error: msg };
      }
    } catch {
      /* fall back to local preview mode if /api is unavailable */
    }

    // 2. Fallback for local Vite dev without `vercel dev`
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
      backendSynced: false,
    };

    setSession(user);
    return { ok: true, user };
  },

  async signOut() {
    try {
      await fetch('/api/auth/sign-out', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      /* ignore network errors on sign out */
    }
    setSession(null);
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

export const openAuthModal = (mode: 'signin' | 'signup' = 'signin', redirectTo?: string) =>
  window.dispatchEvent(new CustomEvent('tj:open-auth-modal', { detail: { mode, redirectTo } }));
