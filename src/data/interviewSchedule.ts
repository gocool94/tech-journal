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

export type MockInterviewTrack = 'mixed' | 'dsa' | 'system-design' | 'behavioral';

export interface MockInterviewSessionRecord {
  id: string;
  track: MockInterviewTrack;
  companyName: string;
  overallScore: number;
  questionCount: number;
  durationSec: number;
  completedAt: string;
}

export interface InterviewPrepState {
  nextInterview: ScheduledInterview | null;
  confidenceRatings: Record<string, number>; // questionId -> 1..5
  practiceNotes: Record<string, string>; // questionId -> STAR draft
  completedTaskIds: string[];
  mockSessions: MockInterviewSessionRecord[];
}

export interface MockQuestionItem {
  id: string;
  roundLabel: string;
  targetSeconds: number;
  prompt: string;
  contextHint: string;
  expectedSignals: string[];
  followUpWhenWeak: string;
  followUpWhenStrong: string;
  allowCodePad?: boolean;
}

export interface MockAnswerFeedback {
  overall: number;
  clarityScore: number;
  metricsScore: number;
  depthScore: number;
  pacingScore: number;
  strengths: string[];
  improvements: string[];
  interviewerFollowUp: string;
  matchedSignals: string[];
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
    mockSessions: [],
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
      mockSessions: Array.isArray(parsed.mockSessions) ? parsed.mockSessions : [],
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
  const qaPts = questionCount > 0 ? Math.round(Math.min(1, practicedCount / Math.min(questionCount, 5)) * 30) : 0;

  const doneTasks = state.completedTaskIds.length;
  const planPts = planTaskCount > 0 ? Math.round(Math.min(1, doneTasks / planTaskCount) * 10) : state.nextInterview ? 4 : 0;
  const bestMock = state.mockSessions?.length
    ? Math.max(...state.mockSessions.map((s) => s.overallScore))
    : 0;
  const mockPts = bestMock > 0 ? Math.min(10, Math.round((bestMock / 100) * 10)) : 0;

  const score = Math.min(100, resumePts + pitchPts + qaPts + planPts + mockPts);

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


export const MOCK_TRACK_META: Record<
  MockInterviewTrack,
  {
    title: string;
    subtitle: string;
    interviewerName: string;
    interviewerRole: string;
    estMinutes: number;
  }
> = {
  mixed: {
    title: 'Full Resume + Technical Screen',
    subtitle: 'Elevator pitch, project defense, live complexity probe & ownership',
    interviewerName: 'Alex Mercer',
    interviewerRole: 'Staff Software Engineer',
    estMinutes: 12,
  },
  dsa: {
    title: 'Coding & Algorithms Verbal Screen',
    subtitle: 'Brute-force to optimal walkthrough, Big-O narration & edge cases',
    interviewerName: 'Sophia Lin',
    interviewerRole: 'Senior SWE · Algorithms Loop',
    estMinutes: 14,
  },
  'system-design': {
    title: 'System Design & Data Architecture',
    subtitle: 'Capacity math, caching, sharding, SQL tuning & failure modes',
    interviewerName: 'Priya Raman',
    interviewerRole: 'Principal Systems & Data Architect',
    estMinutes: 15,
  },
  behavioral: {
    title: 'Leadership & Behavioral STAR Loop',
    subtitle: 'Ambiguity, production incidents, cross-team alignment & impact',
    interviewerName: 'David Okafor',
    interviewerRole: 'Engineering Manager',
    estMinutes: 12,
  },
};

export function buildMockInterviewDeck(
  track: MockInterviewTrack,
  resume: ResumeData,
  companyName = 'Top Tech',
): MockQuestionItem[] {
  const topExp = resume.experience.find((e) => e.company.trim() || e.role.trim());
  const topProj = resume.projects.find((p) => p.name.trim());
  const heroBullet =
    topExp?.bullets.find((b) => b.trim()) ||
    topProj?.bullets.find((b) => b.trim()) ||
    'improving system throughput and reliability';

  if (track === 'dsa') {
    return [
      {
        id: 'mock-dsa-1',
        roundLabel: `Round 1/4 · ${companyName} Warmup Coding`,
        targetSeconds: 180,
        prompt:
          'Given an unsorted array of integers nums and an integer k, explain how you find the total number of continuous subarrays whose sum equals k in linear time.',
        contextHint: 'Verbalize brute-force O(N^2) first -> prefix sum + HashMap O(N) time, O(N) space -> mention negative numbers & empty array edge cases.',
        expectedSignals: ['prefix sum', 'hash', 'map', 'o(n)', 'negative', 'zero', 'edge'],
        followUpWhenWeak:
          'Why does a simple sliding window break if the array includes negative numbers, and what is your space complexity?',
        followUpWhenStrong:
          'Great. How would your approach change if numbers are strictly positive and we must guarantee O(1) extra memory?',
        allowCodePad: true,
      },
      {
        id: 'mock-dsa-2',
        roundLabel: 'Round 2/4 · Rate Limiter / Data Structure Design',
        targetSeconds: 180,
        prompt:
          'How would you implement an LRU Cache supporting O(1) get and O(1) put operations? Walk through the exact data structures and eviction steps.',
        contextHint: 'Combine HashMap (key -> node) + Doubly Linked List (O(1) promote/evict). Mention thread-safety / locking if concurrency arises.',
        expectedSignals: ['hash', 'doubly linked', 'linked list', 'o(1)', 'evict', 'capacity', 'head', 'tail'],
        followUpWhenWeak:
          'A singly linked list cannot delete an arbitrary middle node in O(1) without its predecessor — how does your structure stay strictly O(1)?',
        followUpWhenStrong:
          'If multiple worker threads access this cache concurrently at 50k RPS, how would you reduce lock contention (e.g., sharded buckets)?',
        allowCodePad: true,
      },
      {
        id: 'mock-dsa-3',
        roundLabel: 'Round 3/4 · Graph / Dependency Traversal',
        targetSeconds: 180,
        prompt:
          'Suppose tasks or data pipelines have upstream dependencies [task, prereq]. How do you determine a valid execution order and detect cyclic deadlocks?',
        contextHint: 'Kahn’s BFS Topological Sort using in-degree counts + adjacency list, or 3-color DFS cycle detection in O(V + E).',
        expectedSignals: ['topological', 'in-degree', 'queue', 'bfs', 'dfs', 'cycle', 'o(v', 'graph'],
        followUpWhenWeak:
          'How do you prove a cycle exists vs disconnected components after your BFS queue empties?',
        followUpWhenStrong:
          'Nice! If two independent tasks can run simultaneously, how does level-by-level BFS give the minimum parallel completion stages?',
        allowCodePad: true,
      },
      {
        id: 'mock-dsa-4',
        roundLabel: 'Round 4/4 · Scale & Binary Search on Answer',
        targetSeconds: 180,
        prompt:
          'Explain how Binary Search applies when the problem asks to minimize the maximum capacity or speed needed to finish jobs within H hours.',
        contextHint: 'Monotonic feasibility predicate feasible(mid) + search space [max(work), sum(work)] in O(N log Sum).',
        expectedSignals: ['monotonic', 'binary search', 'feasible', 'mid', 'o(n log', 'upper', 'lower'],
        followUpWhenWeak:
          'What condition proves the search space is monotonic so discarding half is always safe?',
        followUpWhenStrong:
          'Clean explanation! Walk me through your boundary condition (lo < hi vs lo <= hi) so we never enter an infinite loop.',
        allowCodePad: true,
      },
    ];
  }

  if (track === 'system-design') {
    return [
      {
        id: 'mock-hld-1',
        roundLabel: `Round 1/4 · ${companyName} Back-of-the-Envelope`,
        targetSeconds: 180,
        prompt:
          'Design a URL Shortener / Redirect Service handling 100M daily active users (~1,200 writes/sec, 25,000 reads/sec). Estimate QPS, 5-year storage, and cache strategy first.',
        contextHint: 'Compute 100M * 1KB storage math, 20:1 read/write ratio, Redis cache hit %, base62 key length (62^7 = 3.5T), and p99 latency.',
        expectedSignals: ['qps', 'read', 'write', 'cache', 'redis', 'base62', 'storage', 'latency', 'cdn'],
        followUpWhenWeak:
          'Before jumping to database brand names, walk through roughly how many gigabytes/terabytes 5 years of links require and why caching absorbs the reads.',
        followUpWhenStrong:
          'Solid capacity math. How do you guarantee zero hash collisions across distributed ID generators without single-DB bottlenecks?',
        allowCodePad: true,
      },
      {
        id: 'mock-hld-2',
        roundLabel: 'Round 2/4 · High-Throughput Event Pipeline',
        targetSeconds: 180,
        prompt:
          'An analytics pipeline ingests 50,000 JSON click events/sec with occasional 5x traffic spikes. How do you avoid losing events or overloading downstream warehouses?',
        contextHint: 'Kafka partitioned log for buffering/backpressure + idempotent consumer offsets + micro-batching/Snowpipe + dead-letter queue.',
        expectedSignals: ['kafka', 'partition', 'buffer', 'backpressure', 'idempotent', 'batch', 'dlq', 'dead letter', 'retry'],
        followUpWhenWeak:
          'If your downstream warehouse pauses for 10 minutes during maintenance, how does the producer avoid OOM or dropped clicks?',
        followUpWhenStrong:
          'Great decoupling. How do you enforce exactly-once or idempotent deduplication when a consumer restarts mid-batch?',
        allowCodePad: true,
      },
      {
        id: 'mock-hld-3',
        roundLabel: 'Round 3/4 · Distributed Rate Limiter',
        targetSeconds: 180,
        prompt:
          'How do you enforce strict per-user API rate limits across 20 stateless API gateway nodes with sub-5ms overhead?',
        contextHint: 'Token Bucket or Sliding Window Counter in Redis executed atomically via Lua script, plus fail-open/close degradation policy.',
        expectedSignals: ['token bucket', 'sliding window', 'redis', 'lua', 'atomic', 'gateway', 'race', 'fail'],
        followUpWhenWeak:
          'Two concurrent requests reading-then-writing Redis separately suffer a race condition — how do you make the check atomic?',
        followUpWhenStrong:
          'If Redis becomes briefly unreachable, should your gateway fail-open or fail-closed for login vs public feed endpoints?',
        allowCodePad: true,
      },
      {
        id: 'mock-hld-4',
        roundLabel: 'Round 4/4 · Database Scaling & Sharding',
        targetSeconds: 180,
        prompt:
          'A single PostgreSQL table reached 4TB and hot customer queries now spill or lock. Compare read replicas, partitioning, and sharding trade-offs.',
        contextHint: 'Composite B-tree indexes & time/tenant partitioning first -> read replicas (lag considerations) -> hash sharding & hot-key mitigation.',
        expectedSignals: ['index', 'partition', 'replica', 'shard', 'replication lag', 'hot', 'consistent hash'],
        followUpWhenWeak:
          'Read replicas solve read QPS, not write scaling or replica lag — when does sharding become mandatory and what key avoids hotspots?',
        followUpWhenStrong:
          'Spot on. How do you serve a user their own freshly written profile immediately if replica lag is 200ms?',
      },
    ];
  }

  if (track === 'behavioral') {
    return [
      {
        id: 'mock-beh-1',
        roundLabel: 'Round 1/5 · Opening Narrative',
        targetSeconds: 120,
        prompt: `Tell me about yourself and why ${companyName}’s engineering challenges excite you right now.`,
        contextHint: 'Present -> Past Highlights (with numbers!) -> Why This Role/Company in 60–90 seconds.',
        expectedSignals: ['experience', 'built', 'scale', 'impact', 'excited', 'role', 'team'],
        followUpWhenWeak:
          'Try tightening into Present -> Quantified Proof -> Future Fit in under 75 seconds without listing every coursework line.',
        followUpWhenStrong:
          'Crisp and engaging opening! What single project from that summary challenged you the most technically?',
      },
      {
        id: 'mock-beh-2',
        roundLabel: 'Round 2/5 · Deep Ownership & Production Bug',
        targetSeconds: 180,
        prompt:
          'Describe a production bug, outage, or tricky defect you discovered or resolved. How did you prevent it from recurring?',
        contextHint: 'Strict STAR: Root cause investigation -> Mitigation speed -> Permanent systemic guardrail (tests, alerts, runbook).',
        expectedSignals: ['root cause', 'logs', 'metrics', 'fixed', 'test', 'alert', 'prevent', 'rollback'],
        followUpWhenWeak:
          'Good fix on the bug itself — interviewers always look for the systemic prevention step afterward (tests, alerts, or schema checks).',
        followUpWhenStrong:
          'Strong ownership mindset. How did you communicate impact calmly to stakeholders while investigating?',
      },
      {
        id: 'mock-beh-3',
        roundLabel: 'Round 3/5 · Disagreement & Trade-offs',
        targetSeconds: 180,
        prompt:
          'Tell me about a time you disagreed with a teammate, senior engineer, or PM on technical architecture or priority.',
        contextHint: 'Show empathy, data/benchmark comparison instead of ego, commitment once decided, and measurable outcome.',
        expectedSignals: ['benchmark', 'data', 'trade-off', 'agreed', 'alternative', 'aligned', 'outcome'],
        followUpWhenWeak:
          'Make sure to articulate WHY you valued the other person’s point and what objective benchmark resolved the debate.',
        followUpWhenStrong:
          'Great maturity. Looking back 6 months later, would you still make the exact same call?',
      },
      {
        id: 'mock-beh-4',
        roundLabel: 'Round 4/5 · Ambiguity & Tight Deadline',
        targetSeconds: 180,
        prompt:
          'Describe a project where requirements were ambiguous or deadlines suddenly tightened. How did you scope and ship cleanly?',
        contextHint: 'Clarified MVP scope with stakeholders, de-risked core dependency first, phased nice-to-haves, and delivered on time.',
        expectedSignals: ['scope', 'mvp', 'priorit', 'milestone', 'shipped', 'stakeholder', 'deadline'],
        followUpWhenWeak:
          'What explicit feature or edge case did you deliberately defer to protect quality on the core launch?',
        followUpWhenStrong:
          'Clean prioritization. How did you handle technical debt created during that crunch?',
      },
      {
        id: 'mock-beh-5',
        roundLabel: 'Round 5/5 · Resume Achievement Pride',
        targetSeconds: 150,
        prompt: `What engineering achievement on your resume (like "${heroBullet.slice(0, 90)}") are you proudest of and why?`,
        contextHint: 'Highlight personal decision-making, numbers before & after, and lessons applied to future systems.',
        expectedSignals: ['%', 'reduced', 'improved', 'designed', 'latency', 'cost', 'users', 'result'],
        followUpWhenWeak:
          'Anchor your pride in a concrete before/after number and the hardest constraint you overcame.',
        followUpWhenStrong:
          'Awesome finish — memorable impact and clear personal ownership.',
      },
    ];
  }

  // Default: 'mixed' (Resume + Coding + Design + Behavioral tailored directly to their Resume!)
  return [
    {
      id: 'mock-mix-1',
      roundLabel: `Q1/5 · Opening Pitch (${companyName})`,
      targetSeconds: 90,
      prompt: `Welcome to your ${companyName} loop! In ~60 seconds, walk me through your background and what kind of engineering problems you enjoy most.`,
      contextHint: 'Use Present -> Highlighted Metric -> Why This Team smoothly under 90s.',
      expectedSignals: ['experience', 'built', 'python', 'sql', 'system', 'team', 'impact'],
      followUpWhenWeak:
        'Keep it punchy: lead with your current headline and your strongest quantified impact bullet in the first 30 seconds.',
      followUpWhenStrong:
        'Clean intro! Let’s dive straight into the experience listed on your resume.',
    },
    {
      id: 'mock-mix-2',
      roundLabel: 'Q2/5 · Resume Bullet Grilling',
      targetSeconds: 180,
      prompt: topExp
        ? `At ${topExp.company || 'your recent role'}, you wrote: "${heroBullet}". Walk me through the architecture, metrics, and one alternative you rejected.`
        : `On your project ${topProj?.name || 'highlight'}, you described: "${heroBullet}". How did you architect, test, and benchmark it?`,
      contextHint: 'State BEFORE vs AFTER numbers, why alternative X failed, and how you tested reliability.',
      expectedSignals: ['because', 'alternative', 'trade-off', 'latency', 'cost', '%', 'test', 'metric'],
      followUpWhenWeak:
        'Mention 1 specific alternative approach you evaluated and rejected (e.g., polling vs queue, or full scan vs indexed cache).',
      followUpWhenStrong:
        'Very clear trade-off reasoning. What monitoring metric told you it was healthy after rollout?',
    },
    {
      id: 'mock-mix-3',
      roundLabel: 'Q3/5 · Project Scaling Stress Test',
      targetSeconds: 180,
      prompt: topProj
        ? `If ${topProj.name} (${topProj.stack || 'your stack'}) jumps from 500 users to 500,000 daily users overnight, what breaks first and how do you scale it?`
        : 'Imagine your core backend API hits 50x spike traffic overnight. Which layer bottlenecks first (CPU, DB locks, connections) and how do you stabilize it?',
      contextHint: 'Pinpoint exact bottleneck (DB connection pool, single worker, uncached reads) -> Caching / Queueing / Read Replicas -> Complexity.',
      expectedSignals: ['bottleneck', 'cache', 'redis', 'database', 'pool', 'replica', 'queue', 'shard', 'rate limit'],
      followUpWhenWeak:
        'Always name the FIRST bottleneck cleanly (usually database locks/connections or cold reads) before proposing async queues or caching.',
      followUpWhenStrong:
        'Good systems intuition! How would stale cache invalidation behave under concurrent writes?',
      allowCodePad: true,
    },
    {
      id: 'mock-mix-4',
      roundLabel: 'Q4/5 · Live Coding & Complexity Narration',
      targetSeconds: 180,
      prompt:
        'Suppose you receive an unordered stream of API latency numbers and must maintain the sliding window p95 or find duplicate pairs within distance K. Explain your optimal approach and Time/Space complexity.',
      contextHint: 'Verbalize data structures (HashSet/Sliding Window of size K, or Two Heaps), walk through 1 edge case, and state Big-O cleanly.',
      expectedSignals: ['sliding window', 'hash', 'set', 'heap', 'o(n', 'o(k)', 'edge', 'space', 'time'],
      followUpWhenWeak:
        'Remember to explicitly state BOTH Time complexity and Space complexity (e.g. O(N) time, O(K) space) and check empty/k=0 edge cases.',
      followUpWhenStrong:
        'Great verbal clarity. Let’s close with one leadership scenario.',
      allowCodePad: true,
    },
    {
      id: 'mock-mix-5',
      roundLabel: 'Q5/5 · Ownership Under Fire (STAR)',
      targetSeconds: 150,
      prompt:
        'Tell me about a time something broke under your watch or you had to align a team under pressure. What did you personally change afterward?',
      contextHint: 'Own the mistake/situation without blame, describe concrete fix + systemic prevention + final outcome.',
      expectedSignals: ['owned', 'root cause', 'fixed', 'team', 'alert', 'test', 'result', 'learned'],
      followUpWhenWeak:
        'Strong finish always ends with a measurable result or permanent process/test improvement so the failure never happens twice.',
      followUpWhenStrong:
        'Confident, structured loop from start to finish — well done!',
    },
  ];
}

export function evaluateMockAnswer(
  q: MockQuestionItem,
  answerText: string,
  elapsedSec: number,
): MockAnswerFeedback {
  const clean = answerText.trim();
  const lower = clean.toLowerCase();
  const words = clean ? clean.split(/\s+/).length : 0;

  // 1. Structure & Clarity (STAR / reasoning connectors)
  const structureCues = ['first', 'because', 'situation', 'context', 'action', 'result', 'then', 'trade-off', 'instead', 'step'];
  const structureHits = structureCues.filter((c) => lower.includes(c)).length;
  const clarityScore =
    words < 15 ? 25 : Math.min(100, 48 + Math.min(4, structureHits) * 11 + (words >= 45 ? 10 : 0));

  // 2. Impact & Metrics
  const metricMatches = clean.match(/\d+(\.\d+)?(%|ms|s\b|x\b|k\b|m\b|gb|tb|rps|qps|\$|rows|users)?/gi) ?? [];
  const metricsScore =
    metricMatches.length >= 3 ? 96 : metricMatches.length === 2 ? 84 : metricMatches.length === 1 ? 68 : 38;

  // 3. Domain / Technical Depth (matched expectedSignals)
  const matchedSignals = q.expectedSignals.filter((sig) => lower.includes(sig));
  const signalRatio = q.expectedSignals.length > 0 ? matchedSignals.length / Math.min(4, q.expectedSignals.length) : 0.5;
  const depthScore = words < 15 ? 20 : Math.min(100, Math.round(35 + Math.min(1, signalRatio) * 65));

  // 4. Pacing (45-220 words & within targetSeconds + 30s grace)
  let pacingScore = 50;
  if (words >= 45 && words <= 230) pacingScore = 92;
  else if (words >= 25 && words <= 300) pacingScore = 76;
  else if (words < 20) pacingScore = 30;
  if (elapsedSec > q.targetSeconds + 45) pacingScore = Math.max(45, pacingScore - 15);

  const overall = Math.round(clarityScore * 0.25 + metricsScore * 0.25 + depthScore * 0.35 + pacingScore * 0.15);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (matchedSignals.length >= 2) {
    strengths.push(`Hit key domain concepts: ${matchedSignals.slice(0, 4).join(', ')}`);
  } else {
    improvements.push(`Weave in core concepts like: ${q.expectedSignals.slice(0, 4).join(', ')}`);
  }

  if (metricMatches.length >= 1) {
    strengths.push(`Backed claims with concrete numbers (${metricMatches.slice(0, 3).join(', ')})`);
  } else {
    improvements.push('Include at least 1–2 concrete numbers (latency ms, %, QPS, or Big-O bounds)');
  }

  if (words >= 45 && words <= 230) {
    strengths.push(`Crisp, well-paced length (${words} words in ${elapsedSec}s)`);
  } else if (words < 45) {
    improvements.push(`Expand slightly (${words} words is brief — aim for 50–150 words covering Context -> Decision -> Outcome)`);
  } else {
    improvements.push(`Tighten phrasing (${words} words — aim to deliver key points in 90–150 words)`);
  }

  return {
    overall,
    clarityScore,
    metricsScore,
    depthScore,
    pacingScore,
    strengths,
    improvements,
    interviewerFollowUp: overall >= 72 ? q.followUpWhenStrong : q.followUpWhenWeak,
    matchedSignals,
  };
}


export function buildInterviewCalendarIcs(schedule: ScheduledInterview): string {
  const dateCompact = schedule.interviewDate.replace(/-/g, '');
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const uid = `tj-iv-${dateCompact}-${schedule.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}@techjournal.in`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tech Journal//Interview Prep//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `SUMMARY:${esc(`${schedule.companyName} — ${schedule.roundType} (${schedule.roleTitle})`)}`,
    `DESCRIPTION:${esc(
      `Tech Journal Prep Reminder for ${schedule.companyName} (${schedule.roleTitle}). Review your 60s pitch, top 3 resume bullets, and countdown checklist at https://www.techjournal.in/my-learning`,
    )}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Tomorrow: Final 24h Resume & STAR Prep Review on Tech Journal',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}
