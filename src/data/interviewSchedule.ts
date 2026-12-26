import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';
import { computeAtsAudit, type ResumeData } from './resumeBuilder';
import type { CompanyId } from './companyPrep';

export type InterviewRoundType =
  | 'Coding & DSA Screen'
  | 'System Design (HLD / LLD)'
  | 'SQL, Data & Cloud Platform'
  | 'Behavioral & Resume Deep Dive'
  | 'Full Final Loop';

export const ROUND_TYPES: InterviewRoundType[] = [
  'Coding & DSA Screen',
  'System Design (HLD / LLD)',
  'SQL, Data & Cloud Platform',
  'Behavioral & Resume Deep Dive',
  'Full Final Loop',
];

export const INTERVIEW_COMPANIES: Array<{ id: CompanyId | 'custom'; label: string }> = [
  { id: 'google', label: 'Google' },
  { id: 'amazon', label: 'Amazon' },
  { id: 'meta', label: 'Meta' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'snowflake-databricks', label: 'Snowflake / Databricks' },
  { id: 'uber', label: 'Uber' },
  { id: 'stripe', label: 'Stripe' },
  { id: 'netflix', label: 'Netflix' },
  { id: 'ai-labs', label: 'AI Labs (OpenAI / Anthropic)' },
  { id: 'custom', label: 'Other Target Company' },
];

export interface ScheduledInterview {
  companyId: CompanyId | 'custom';
  companyName: string;
  roleTitle: string;
  interviewDate: string; // YYYY-MM-DD local date
  roundType: InterviewRoundType;
  notes: string;
  pitchRehearsed: boolean;
  updatedAt: string;
}

export interface InterviewPrepState {
  nextInterview: ScheduledInterview | null;
  confidenceRatings: Record<string, number>; // questionId -> 1..5
  practiceNotes: Record<string, string>; // questionId -> STAR draft
  completedTaskIds: string[];
}

export interface ResumeInterviewQuestion {
  id: string;
  category: 'Experience Deep-Dive' | 'Project Defense' | 'Skill & Architecture' | 'Behavioral STAR';
  tag: string;
  question: string;
  whyAsked: string;
  starTip: string;
}

export interface CountdownPrepTask {
  id: string;
  dayWindow: string;
  title: string;
  description: string;
  category: 'Coding' | 'Design' | 'Resume' | 'Behavioral' | 'Mock OA';
  actionLabel: string;
  actionRoute: string;
}

const STORAGE_BASE = 'tj:interview-schedule:v1';

export function loadInterviewPrepState(userId?: string | null): InterviewPrepState {
  const empty: InterviewPrepState = {
    nextInterview: null,
    confidenceRatings: {},
    practiceNotes: {},
    completedTaskIds: [],
  };
  if (typeof window === 'undefined') return empty;
  try {
    const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<InterviewPrepState>;
    return {
      nextInterview: parsed.nextInterview ?? null,
      confidenceRatings: parsed.confidenceRatings ?? {},
      practiceNotes: parsed.practiceNotes ?? {},
      completedTaskIds: Array.isArray(parsed.completedTaskIds) ? parsed.completedTaskIds : [],
    };
  } catch {
    return empty;
  }
}

export function saveInterviewPrepState(state: InterviewPrepState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  saveCloudWorkspaceSlice('interviewSchedule', state);
}

/**
 * Timezone-safe calendar day diff (returns integer days from today; 0 = today, <0 = past).
 */
export function getDaysUntilInterview(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function suggestDefaultInterviewDate(daysAhead = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function buildResumeInterviewKit(resume: ResumeData): {
  elevatorPitch: string;
  questions: ResumeInterviewQuestion[];
} {
  const name = resume.basics.fullName.trim() || 'there';
  const headline = resume.basics.headline.trim() || 'Software & Data Engineer';
  const topExp = resume.experience.find((e) => e.company.trim() || e.role.trim());
  const topProj = resume.projects.find((p) => p.name.trim());
  const flatSkills = resume.skillGroups.flatMap((g) => g.items).filter(Boolean).slice(0, 6);

  const achievementLine =
    topExp?.bullets.find((b) => b.trim()) ||
    topProj?.bullets.find((b) => b.trim()) ||
    'delivering measurable performance improvements and reliable user-facing features';

  const elevatorPitch =
    `Hi, I'm ${name} — a ${headline}. ` +
    (topExp
      ? `Most recently as ${topExp.role || 'an engineer'} at ${topExp.company || 'my team'}, I focused on ${achievementLine.replace(/\.$/, '').charAt(0).toLowerCase() + achievementLine.replace(/\.$/, '').slice(1)}. `
      : topProj
        ? `Recently I engineered ${topProj.name} (${topProj.stack || 'modern stack'}), where I focused on ${achievementLine.replace(/\.$/, '').charAt(0).toLowerCase() + achievementLine.replace(/\.$/, '').slice(1)}. `
        : '') +
    (flatSkills.length > 0
      ? `My core toolkit centers on ${flatSkills.join(', ')}, and I'm excited to bring that hands-on execution and ownership to your team.`
      : `I'm excited to bring strong engineering fundamentals and ownership to your team.`);

  const questions: ResumeInterviewQuestion[] = [];

  // 1. Experience bullets defense
  resume.experience
    .filter((e) => e.company.trim() || e.role.trim())
    .slice(0, 3)
    .forEach((exp, idx) => {
      const heroBullet = exp.bullets.find((b) => b.trim()) || 'your main system deliverable';
      questions.push({
        id: `exp-${idx}-${exp.id}`,
        category: 'Experience Deep-Dive',
        tag: `${exp.role || 'Role'} · ${exp.company || 'Company'}`,
        question: `On your resume for ${exp.company || 'this role'}, you wrote: "${heroBullet}". How did you design it, and what trade-offs or failure modes did you handle?`,
        whyAsked: 'Interviewers verify real ownership by drilling into the hardest architectural decision behind your strongest resume bullet.',
        starTip: 'State baseline metrics BEFORE your change, explain 1 rejected alternative, and highlight how you tested reliability in production.',
      });
    });

  // 2. Project deep dives
  resume.projects
    .filter((p) => p.name.trim())
    .slice(0, 2)
    .forEach((proj, idx) => {
      questions.push({
        id: `proj-${idx}-${proj.id}`,
        category: 'Project Defense',
        tag: `${proj.name}${proj.stack ? ` (${proj.stack})` : ''}`,
        question: `If ${proj.name} suddenly grew 100x in concurrent traffic tomorrow, which component breaks first and how would you re-architect it?`,
        whyAsked: 'Tests system thinking and whether you understand bottlenecks beyond running a local demo.',
        starTip: 'Identify the single point of contention (DB locks, single worker, uncached reads), add queueing/caching/sharding, and quote rough latency numbers.',
      });
    });

  // 3. Skill stack probes
  const skillCorpus = flatSkills.join(' ').toLowerCase();
  if (skillCorpus.includes('snowflake') || skillCorpus.includes('sql') || skillCorpus.includes('duckdb')) {
    questions.push({
      id: 'skill-data-sql',
      category: 'Skill & Architecture',
      tag: 'SQL & Cloud Data Tuning',
      question:
        'A critical analytical dashboard query listed in your stack slows down 10x after data volume grows. How do you diagnose skew, spill, or pruning issues?',
      whyAsked: 'Listed SQL/Snowflake skills trigger immediate query-plan and partitioning depth checks.',
      starTip: 'Walk through EXPLAIN/Query Profile -> partition pruning & clustering -> avoiding skewed joins or cartesian explosions -> materialization trade-offs.',
    });
  }
  if (skillCorpus.includes('python') || skillCorpus.includes('rust') || skillCorpus.includes('go') || skillCorpus.includes('react') || skillCorpus.includes('typescript')) {
    questions.push({
      id: 'skill-runtime-perf',
      category: 'Skill & Architecture',
      tag: 'Concurrency & Runtime Internals',
      question:
        'Compare how you prevent blocking or memory pressure under load in your primary stack listed on the resume.',
      whyAsked: 'Separates surface-level syntax familiarity from production debugging fluency.',
      starTip: 'Speak concretely about async I/O, bounded queues/backpressure, bundle splitting, or memory allocation profiles you have measured.',
    });
  }

  // 4. Universal high-confidence STAR questions
  questions.push({
    id: 'beh-pitch',
    category: 'Behavioral STAR',
    tag: 'Opening Round · First 2 Minutes',
    question: 'Walk me through your resume — what should I remember most about your engineering work?',
    whyAsked: 'Sets the tone for the entire interview loop within the first 90 seconds.',
    starTip: 'Deliver your 60-second Elevator Pitch crisply, then invite the interviewer to pick which project/role to dive deeper into.',
  });

  questions.push({
    id: 'beh-conflict',
    category: 'Behavioral STAR',
    tag: 'Debugging & Ownership',
    question:
      'Tell me about a time an assumption failed, a production bug hit, or you disagreed on an architecture choice.',
    whyAsked: 'Measures calm composure, blameless debugging, and growth mindset.',
    starTip: 'Use strict STAR: Context (15s) -> Root Cause Diagnosis -> Concrete Fix + Safeguard Added (automated test/alert) -> Outcome.',
  });

  return { elevatorPitch, questions };
}

export function buildCountdownPrepPlan(
  schedule: ScheduledInterview | null,
  _resume: ResumeData,
): {
  daysLeft: number | null;
  phaseLabel: string;
  phaseSummary: string;
  tasks: CountdownPrepTask[];
} {
  const companyRoute =
    schedule && schedule.companyId !== 'custom'
      ? `/interview-prep/${schedule.companyId}`
      : '/interview-prep';
  const companyLabel = schedule?.companyName || 'Target Company';

  if (!schedule) {
    return {
      daysLeft: null,
      phaseLabel: 'Unscheduled',
      phaseSummary: 'Pick your next interview date so Tech Journal can pace daily coding, HLD & resume drills automatically.',
      tasks: [],
    };
  }

  const daysLeft = getDaysUntilInterview(schedule.interviewDate);
  const safeDays = daysLeft ?? 7;

  let phaseLabel = 'Structured Build-Up';
  let phaseSummary = `${safeDays} days until ${companyLabel} (${schedule.roundType}). Steady daily execution beats last-minute cramming.`;

  if (safeDays < 0) {
    phaseLabel = 'Post-Interview Retro';
    phaseSummary = `Your ${schedule.interviewDate} session passed! Update your next round date to keep your momentum rolling.`;
  } else if (safeDays === 0) {
    phaseLabel = 'Interview Day — Calm Execution';
    phaseSummary = `Today is ${companyLabel} (${schedule.roundType}). Light warmup only — trust the work you have already put in.`;
  } else if (safeDays <= 2) {
    phaseLabel = 'Final 48h Polish Mode';
    phaseSummary = `Just ${safeDays} day(s) left before ${companyLabel}. Lock in your 60s pitch, edge-case sanity, and sleep well.`;
  } else if (safeDays <= 7) {
    phaseLabel = 'Final Sprint Week';
    phaseSummary = `${safeDays} days out from ${companyLabel}. Prioritize timed simulations and defending your exact resume projects.`;
  }

  const tasks: CountdownPrepTask[] = [
    {
      id: 'prep-pitch-lock',
      dayWindow: safeDays <= 2 ? 'Today (15 min)' : 'Day 1',
      title: `Rehearse 60s Pitch + Top 3 Resume Bullets for ${companyLabel}`,
      description: 'Speak your resume intro aloud under the 60s timer and verify every metric & trade-off story.',
      category: 'Resume',
      actionLabel: 'Open Pitch Timer',
      actionRoute: '/my-learning?tab=resume',
    },
    {
      id: 'prep-coding-core',
      dayWindow: safeDays <= 2 ? 'Today (35 min)' : 'Days 1–3',
      title:
        schedule.roundType === 'SQL, Data & Cloud Platform'
          ? 'Solve 3 Analytical Window & Warehouse SQL Problems'
          : `Solve 3 Medium ${companyLabel} Pattern Problems (Timed)`,
      description: 'Practice narrating brute-force -> optimal complexity before writing code inside the IDE.',
      category: 'Coding',
      actionLabel: 'Open Practice IDE',
      actionRoute: schedule.roundType === 'SQL, Data & Cloud Platform' ? '/practice?track=sql' : '/practice',
    },
    {
      id: 'prep-oa-sim',
      dayWindow: safeDays <= 2 ? 'Light Review' : 'Mid-Window',
      title: `Complete 1 Timed ${companyLabel} Loop / OA Simulation`,
      description: 'Build calm pacing under real clock pressure inside the Company Prep Player & 90m OA Simulator.',
      category: 'Mock OA',
      actionLabel: `Open ${companyLabel} Prep`,
      actionRoute: companyRoute,
    },
    {
      id: 'prep-hld-sandbox',
      dayWindow: safeDays <= 3 ? 'Pre-Day Check' : 'Mid-Window',
      title:
        schedule.roundType === 'Behavioral & Resume Deep Dive'
          ? 'Write 4 STAR Stories Covering Ownership, Bug Fix & Conflict'
          : 'Run HLD Back-of-the-Envelope Estimation + Architecture Sandbox',
      description:
        schedule.roundType === 'Behavioral & Resume Deep Dive'
          ? 'Prepare concrete Situation, Task, Action, and Quantified Result notes for every experience block.'
          : 'Rehearse QPS, storage sizing, caching hit ratio, and sharding trade-offs in 5 minutes flat.',
      category: schedule.roundType === 'Behavioral & Resume Deep Dive' ? 'Behavioral' : 'Design',
      actionLabel: schedule.roundType === 'Behavioral & Resume Deep Dive' ? 'Review STAR Kit' : 'Open Company HLD',
      actionRoute: schedule.roundType === 'Behavioral & Resume Deep Dive' ? '/my-learning?tab=resume' : companyRoute,
    },
    {
      id: 'prep-final-calm',
      dayWindow: safeDays <= 1 ? 'Tonight / Pre-Call' : 'T-1 Day',
      title: 'T-24h Calm Checklist: Flashcards, PDF Resume & Environment Check',
      description: 'Review 5 spaced-repetition cards, keep your exported PDF resume beside you, and rest cleanly.',
      category: 'Behavioral',
      actionLabel: 'Review Flashcards',
      actionRoute: '/my-learning?tab=recall',
    },
  ];

  return { daysLeft, phaseLabel, phaseSummary, tasks };
}

export function computeInterviewConfidenceScore(
  resume: ResumeData,
  state: InterviewPrepState,
  questionCount: number,
  planTaskCount: number,
): { score: number; label: string; color: string; hint: string } {
  const ats = computeAtsAudit(resume);
  const resumePts = Math.round((ats.score / 100) * 35);
  const pitchPts = state.nextInterview?.pitchRehearsed ? 15 : 0;

  const practicedCount = Object.values(state.confidenceRatings).filter((r) => r >= 3).length;
  const qaPts = questionCount > 0 ? Math.round(Math.min(1, practicedCount / Math.min(questionCount, 5)) * 35) : 0;

  const doneTasks = state.completedTaskIds.length;
  const planPts = planTaskCount > 0 ? Math.round(Math.min(1, doneTasks / planTaskCount) * 15) : state.nextInterview ? 5 : 0;

  const score = Math.min(100, resumePts + pitchPts + qaPts + planPts);

  if (score >= 82) {
    return {
      score,
      label: 'Interview-Ready · High Confidence',
      color: '#248a3d',
      hint: 'Your resume is sharp and you have rehearsed your stories. Walk in calm and trust your prep.',
    };
  }
  if (score >= 55) {
    return {
      score,
      label: 'Strong Momentum · Keep Polishing',
      color: '#0071e3',
      hint: 'Rehearse your 60s pitch and rate confidence on 3+ resume questions to cross 82%.',
    };
  }
  return {
    score,
    label: 'Warmup Stage · Build Your Armor',
    color: '#d97706',
    hint: 'Tighten your resume score, set your interview date, and drill your top project questions.',
  };
}
