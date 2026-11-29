import { useSyncExternalStore } from 'react';

export interface StudentUser {
  name: string;
  email: string;
  goal: string;
  joinedAt: string;
}

const USER_KEY = 'tj:student-user';
const DISMISSED_KEY = 'tj:auth-prompt-dismissed';

function readUser(): StudentUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as StudentUser) : null;
  } catch {
    return null;
  }
}

let currentUser: StudentUser | null = readUser();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

export const auth = {
  signIn(user: Omit<StudentUser, 'joinedAt'>) {
    currentUser = {
      ...user,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
    notify();
  },
  signOut() {
    currentUser = null;
    localStorage.removeItem(USER_KEY);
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
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => currentUser,
  );
}

export const openAuthModal = () => window.dispatchEvent(new Event('tj:open-auth-modal'));
