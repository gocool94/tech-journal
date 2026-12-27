import { auth } from './auth';

export type WorkspaceSliceName =
  | 'planner2027'
  | 'certStats'
  | 'companyNotes'
  | 'submissions'
  | 'srsState'
  | 'resumes'
  | 'interviewSchedule'
  | 'learningSport'
  | 'jobPipeline'
  | 'learningCalendar'
  | 'dailyActivity'
  | 'mistakeLedger'
  | 'knowledgeVault'
  | 'capstoneProjects';

export interface WorkspaceSnapshot {
  planner2027?: unknown;
  certStats?: Record<string, unknown>;
  companyNotes?: Record<string, string>;
  submissions?: Record<string, unknown>;
  srsState?: Record<string, unknown>;
  resumes?: unknown;
  interviewSchedule?: unknown;
  learningSport?: unknown;
  jobPipeline?: unknown;
  learningCalendar?: unknown;
  dailyActivity?: unknown;
  mistakeLedger?: unknown;
  knowledgeVault?: unknown;
  capstoneProjects?: unknown;
}

const timers = new Map<WorkspaceSliceName, number>();
let hydratedForUser: string | null = null;

export function saveCloudWorkspaceSlice(slice: WorkspaceSliceName, data: unknown): void {
  const user = auth.getCurrentUser();
  if (!user?.backendSynced || typeof window === 'undefined') return;

  const existingTimer = timers.get(slice);
  if (existingTimer) window.clearTimeout(existingTimer);

  const id = window.setTimeout(() => {
    timers.delete(slice);
    fetch('/api/learning/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ action: 'save_workspace_state', slice, data }),
    }).catch(() => undefined);
  }, 600);

  timers.set(slice, id);
}

export async function hydrateWorkspaceFromCloud(): Promise<void> {
  const user = auth.getCurrentUser();
  if (!user?.backendSynced || typeof window === 'undefined') return;
  if (hydratedForUser === user.id) return;
  hydratedForUser = user.id;

  try {
    const res = await fetch('/api/learning/progress?include=workspace', {
      credentials: 'include',
    });
    if (!res.ok) return;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return;
    const payload = (await res.json()) as { state?: WorkspaceSnapshot };
    const st = payload.state;
    if (!st || typeof st !== 'object') return;

    if (st.planner2027 && typeof st.planner2027 === 'object') {
      const pKey = `tj:planner-2027:v1:${user.id}`;
      if (!localStorage.getItem(pKey)) {
        localStorage.setItem(pKey, JSON.stringify(st.planner2027));
      }
    }

    if (st.companyNotes && typeof st.companyNotes === 'object') {
      const localNotes = JSON.parse(localStorage.getItem('tj:company-notes:v1') || '{}') as Record<string, string>;
      localStorage.setItem('tj:company-notes:v1', JSON.stringify({ ...st.companyNotes, ...localNotes }));
    }

    if (st.certStats && typeof st.certStats === 'object') {
      for (const [storageKey, val] of Object.entries(st.certStats)) {
        if (!localStorage.getItem(storageKey) && val && typeof val === 'object') {
          localStorage.setItem(storageKey, JSON.stringify(val));
        }
      }
    }

    if (st.submissions && typeof st.submissions === 'object') {
      const localSubs = JSON.parse(localStorage.getItem('tj:submissions:v1') || '{}') as Record<string, unknown>;
      localStorage.setItem('tj:submissions:v1', JSON.stringify({ ...st.submissions, ...localSubs }));
    }

    if (st.srsState && typeof st.srsState === 'object') {
      const srsKey = `tj:srs:v1:${user.id}`;
      if (!localStorage.getItem(srsKey)) {
        localStorage.setItem(srsKey, JSON.stringify(st.srsState));
      }
    }

    if (st.resumes && typeof st.resumes === 'object') {
      const resKey = `tj:resumes:v1:${user.id}`;
      if (!localStorage.getItem(resKey)) {
        localStorage.setItem(resKey, JSON.stringify(st.resumes));
      }
    }

    if (st.interviewSchedule && typeof st.interviewSchedule === 'object') {
      const ivKey = `tj:interview-schedule:v1:${user.id}`;
      if (!localStorage.getItem(ivKey)) {
        localStorage.setItem(ivKey, JSON.stringify(st.interviewSchedule));
      }
    }

    if (st.learningSport && typeof st.learningSport === 'object') {
      const spKey = `tj:learning-sport:v1:${user.id}`;
      if (!localStorage.getItem(spKey)) {
        localStorage.setItem(spKey, JSON.stringify(st.learningSport));
      }
    }

    if (st.jobPipeline && typeof st.jobPipeline === 'object') {
      const jpKey = `tj:job-pipeline:v1:${user.id}`;
      if (!localStorage.getItem(jpKey)) {
        localStorage.setItem(jpKey, JSON.stringify(st.jobPipeline));
      }
    }

    if (st.learningCalendar && typeof st.learningCalendar === 'object') {
      const calKey = `tj:learning-calendar:v1:${user.id}`;
      if (!localStorage.getItem(calKey)) {
        localStorage.setItem(calKey, JSON.stringify(st.learningCalendar));
      }
    }

    if (st.dailyActivity && typeof st.dailyActivity === 'object') {
      const daKey = `tj:daily-activity:v1:${user.id}`;
      if (!localStorage.getItem(daKey)) {
        localStorage.setItem(daKey, JSON.stringify(st.dailyActivity));
      }
    }

    if (Array.isArray(st.mistakeLedger)) {
      const mlKey = `tj:mistake-ledger:v1:${user.id}`;
      if (!localStorage.getItem(mlKey)) {
        localStorage.setItem(mlKey, JSON.stringify(st.mistakeLedger));
      }
    }

    if (Array.isArray(st.knowledgeVault)) {
      const kvKey = `tj:knowledge-vault:v1:${user.id}`;
      if (!localStorage.getItem(kvKey)) {
        localStorage.setItem(kvKey, JSON.stringify(st.knowledgeVault));
      }
    }

    if (Array.isArray(st.capstoneProjects)) {
      const cpKey = `tj:capstone-projects:v1:${user.id}`;
      if (!localStorage.getItem(cpKey)) {
        localStorage.setItem(cpKey, JSON.stringify(st.capstoneProjects));
      }
    }

    window.dispatchEvent(new Event('tj:workspace-synced'));
  } catch {
    // non-blocking
  }
}

if (typeof window !== 'undefined') {
  if (auth.getCurrentUser()?.backendSynced) {
    void hydrateWorkspaceFromCloud();
  }
  auth.subscribe(() => {
    const u = auth.getCurrentUser();
    if (!u) {
      hydratedForUser = null;
      return;
    }
    if (u.backendSynced) void hydrateWorkspaceFromCloud();
  });
}
