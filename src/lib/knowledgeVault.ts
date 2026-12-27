import { useSyncExternalStore } from 'react';
import { auth } from './auth';
import { saveCloudWorkspaceSlice } from './workspaceSync';
import type { LearningCalendarState } from '../data/learningCalendar';
import type { MistakeEntry } from './mistakeLedger';

export interface VaultCustomNote {
  id: string;
  title: string;
  tags: string[];
  body: string;
  codeSnippet?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnifiedVaultNote {
  id: string;
  source: 'vault' | 'calendar' | 'company' | 'mistake';
  sourceLabel: string;
  title: string;
  tags: string[];
  body: string;
  codeSnippet?: string;
  updatedAt: string;
  route?: string;
}

const STORAGE_BASE = 'tj:knowledge-vault:v1';
const CHANGE_EVENT = 'tj:knowledge-vault-changed';
const listeners = new Set<() => void>();

function storageKey(userId?: string | null): string {
  const resolved = userId ?? auth.getCurrentUser()?.id ?? null;
  return resolved ? `${STORAGE_BASE}:${resolved}` : STORAGE_BASE;
}

let cacheKey = '';
let cacheVal: VaultCustomNote[] = [];

export function loadVaultNotes(userId?: string | null): VaultCustomNote[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = storageKey(userId);
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as VaultCustomNote[]) : [];
  } catch {
    return [];
  }
}

function saveVaultNotes(notes: VaultCustomNote[], userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const trimmed = notes.slice(0, 150);
  cacheKey = '';
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(trimmed));
  } catch {
    // ignore storage quota
  }
  saveCloudWorkspaceSlice('knowledgeVault', trimmed);
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addVaultNote(
  note: { title: string; tags: string[]; body: string; codeSnippet?: string },
  userId?: string | null,
): VaultCustomNote[] {
  const list = loadVaultNotes(userId);
  const now = new Date().toISOString();
  const next: VaultCustomNote = {
    id: `kv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    title: note.title.trim() || 'Untitled Study Note',
    tags: note.tags
      .map((t) => t.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean)
      .slice(0, 6),
    body: note.body.trim(),
    codeSnippet: note.codeSnippet?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [next, ...list];
  saveVaultNotes(updated, userId);
  return updated;
}

export function deleteVaultNote(id: string, userId?: string | null): void {
  const list = loadVaultNotes(userId);
  saveVaultNotes(
    list.filter((n) => n.id !== id),
    userId,
  );
}

export function useVaultNotes(userId?: string | null): VaultCustomNote[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onExt = () => {
        cacheKey = '';
        cb();
      };
      window.addEventListener(CHANGE_EVENT, onExt);
      window.addEventListener('tj:workspace-synced', onExt);
      return () => {
        listeners.delete(cb);
        window.removeEventListener(CHANGE_EVENT, onExt);
        window.removeEventListener('tj:workspace-synced', onExt);
      };
    },
    () => {
      const k = storageKey(userId);
      const raw = typeof window !== 'undefined' ? localStorage.getItem(k) || '' : '';
      const cid = `${k}::${raw}`;
      if (cid !== cacheKey) {
        cacheKey = cid;
        cacheVal = loadVaultNotes(userId);
      }
      return cacheVal;
    },
  );
}

export function aggregateKnowledgeVault(params: {
  vaultNotes: VaultCustomNote[];
  calState: LearningCalendarState;
  mistakes: MistakeEntry[];
}): UnifiedVaultNote[] {
  const out: UnifiedVaultNote[] = [];

  for (const n of params.vaultNotes) {
    out.push({
      id: n.id,
      source: 'vault',
      sourceLabel: 'Concept Note',
      title: n.title,
      tags: n.tags.length > 0 ? n.tags : ['general'],
      body: n.body,
      codeSnippet: n.codeSnippet,
      updatedAt: n.updatedAt,
    });
  }

  for (const [date, text] of Object.entries(params.calState.dailyNotes)) {
    if (!text?.trim()) continue;
    out.push({
      id: `cal-note-${date}`,
      source: 'calendar',
      sourceLabel: 'Daily Takeaway',
      title: `Daily Learning Note — ${date}`,
      tags: ['daily-log', date.slice(0, 7)],
      body: text.trim(),
      updatedAt: `${date}T18:00:00Z`,
      route: '/calendar',
    });
  }

  try {
    const rawCompany = JSON.parse(localStorage.getItem('tj:company-notes:v1') || '{}') as Record<string, string>;
    for (const [key, val] of Object.entries(rawCompany)) {
      if (!val?.trim()) continue;
      const [companyId, topic] = key.split(':');
      out.push({
        id: `cmp-note-${key}`,
        source: 'company',
        sourceLabel: 'Company Prep Note',
        title: `${(companyId || 'Company').toUpperCase()} · ${topic || 'Prep Note'}`,
        tags: ['company-prep', (companyId || 'prep').toLowerCase()],
        body: val.trim(),
        updatedAt: new Date().toISOString(),
        route: companyId ? `/interview-prep/${companyId}` : '/interview-prep',
      });
    }
  } catch {
    // ignore
  }

  for (const m of params.mistakes) {
    if (!m.preventionRule.trim()) continue;
    out.push({
      id: `err-rule-${m.id}`,
      source: 'mistake',
      sourceLabel: 'Mistake Rule',
      title: `${m.title} (${m.rootCauseTag})`,
      tags: [m.rootCauseTag.toLowerCase().replace(/[^a-z0-9]+/g, '-'), m.source],
      body: `Symptom: ${m.symptom}\n\nPrevention Rule: ${m.preventionRule}`,
      updatedAt: m.lastReviewedAt || m.createdAt,
      route: m.route,
    });
  }

  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function exportKnowledgeVaultMarkdown(notes: UnifiedVaultNote[]): string {
  const lines = [
    '# Tech Journal — Personal Engineering Knowledge Vault',
    `> Exported ${new Date().toLocaleDateString()} · ${notes.length} notes · Obsidian / Notion Ready`,
    '',
  ];
  for (const n of notes) {
    const tagLine = n.tags.map((t) => `#${t}`).join(' ');
    lines.push(`## ${n.title}`);
    lines.push(`*Source:* ${n.sourceLabel} · *Tags:* ${tagLine}`);
    lines.push('');
    lines.push(n.body);
    if (n.codeSnippet) {
      lines.push('');
      lines.push('```');
      lines.push(n.codeSnippet);
      lines.push('```');
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }
  return lines.join('\n');
}
