import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export type JobStage = 'Saved' | 'Applied' | 'OA' | 'Screen' | 'Final' | 'Offer';

export const JOB_STAGES: JobStage[] = ['Saved', 'Applied', 'OA', 'Screen', 'Final', 'Offer'];

export interface OfferDetails {
  currency: 'USD' | 'INR';
  baseAnnual: number;
  bonusAnnual: number;
  totalEquity4Yr: number;
  signOnYear1: number;
}

export interface JobApplicationItem {
  id: string;
  company: string;
  role: string;
  location: string;
  stage: JobStage;
  resumeVersion: string;
  jdMatchPct?: number;
  nextRoundDate?: string;
  jobUrl?: string;
  notes?: string;
  offer?: OfferDetails;
  updatedAt: string;
}

export interface JobPipelineState {
  items: JobApplicationItem[];
}

const STORAGE_BASE = 'tj:job-pipeline:v1';

function uid(): string {
  return `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function loadJobPipelineState(userId?: string | null): JobPipelineState {
  if (typeof window === 'undefined') return { items: [] };
  try {
    const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<JobPipelineState>;
      if (Array.isArray(parsed.items)) return { items: parsed.items };
    }
  } catch {
    // ignore parse failure
  }
  return {
    items: [
      {
        id: uid(),
        company: 'Google',
        role: 'Software Engineer L3 / L4',
        location: 'Bengaluru / Remote',
        stage: 'Applied',
        resumeVersion: 'SWE / Backend (Jake Classic)',
        jdMatchPct: 86,
        notes: 'Submitted tailored backend + distributed systems resume',
        updatedAt: new Date().toISOString(),
      },
      {
        id: uid(),
        company: 'Snowflake',
        role: 'Data Platform Engineer',
        location: 'Pune / Hybrid',
        stage: 'Screen',
        resumeVersion: 'Data & Snowflake Engineer',
        jdMatchPct: 91,
        notes: 'Preparing COF-C03 micro-partitions & DuckDB window SQL drills',
        updatedAt: new Date().toISOString(),
      },
    ],
  };
}

export function saveJobPipelineState(state: JobPipelineState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
  saveCloudWorkspaceSlice('jobPipeline', state);
}

export function computeOfferBreakdown(offer: OfferDetails): {
  year1Total: number;
  recurringAnnual: number;
  annualEquity: number;
} {
  const annualEquity = Math.round((Number(offer.totalEquity4Yr) || 0) / 4);
  const base = Number(offer.baseAnnual) || 0;
  const bonus = Number(offer.bonusAnnual) || 0;
  const signOn = Number(offer.signOnYear1) || 0;
  return {
    year1Total: base + bonus + annualEquity + signOn,
    recurringAnnual: base + bonus + annualEquity,
    annualEquity,
  };
}
