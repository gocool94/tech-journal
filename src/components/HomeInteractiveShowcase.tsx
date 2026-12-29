import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Flame,
  FolderGit2,
  Gauge,
  Layers,
  Lock,
  Pause,
  Play,
  Radar,
  RotateCw,
  ShieldCheck,
  Terminal,
  Video,
} from 'lucide-react';
import CompanyLogo from './CompanyLogo';
import { ease } from './motion';

type StationId = 'ide' | 'projects' | 'calendar' | 'mastery' | 'hld' | 'company' | 'resume' | 'certs';
type LangDemo = 'python' | 'sql' | 'rust' | 'java';

const STATIONS: Array<{
  id: StationId;
  label: string;
  tagline: string;
  route: string;
  ctaLabel: string;
  icon: typeof Terminal;
}> = [
  {
    id: 'ide',
    label: '5-Lang IDE',
    tagline: 'Py · JS · Rust · Java · SQL',
    route: '/practice',
    ctaLabel: 'Launch Coding & SQL IDE',
    icon: Terminal,
  },
  {
    id: 'projects',
    label: '20K Projects & Briefs',
    tagline: 'Manager PRD · Built-In Knowledge · GitHub',
    route: '/projects',
    ctaLabel: 'Browse 20,000 Projects',
    icon: FolderGit2,
  },
  {
    id: 'calendar',
    label: 'Calendar & Score',
    tagline: 'Google-Style · Today Log',
    route: '/calendar',
    ctaLabel: 'Open Study Calendar',
    icon: Calendar,
  },
  {
    id: 'mastery',
    label: 'Radar & Mistakes',
    tagline: '7-Axis · 1d→3d→7d · Vault',
    route: '/my-learning?tab=mastery',
    ctaLabel: 'Open Skill Radar & Vault',
    icon: Radar,
  },
  {
    id: 'hld',
    label: 'System Design',
    tagline: 'Live QPS & Bottlenecks',
    route: '/interview-prep/google',
    ctaLabel: 'Open HLD Sandbox',
    icon: Layers,
  },
  {
    id: 'company',
    label: 'FAANG & Mock AI',
    tagline: '9 Loops · Google AI · Pitch',
    route: '/interview-prep',
    ctaLabel: 'Explore FAANG Prep',
    icon: Briefcase,
  },
  {
    id: 'resume',
    label: 'Resume & Offers',
    tagline: '6 PDFs · XYZ · Equity Comp',
    route: '/my-learning?tab=resume',
    ctaLabel: 'Create ATS PDF Resume',
    icon: FileText,
  },
  {
    id: 'certs',
    label: 'Certs & Arena',
    tagline: 'SnowPro · Leagues · 2027',
    route: '/certifications/snowflake-core-cof-c03',
    ctaLabel: 'Start Exam & Career Plan',
    icon: Award,
  },
];

const IDE_DEMOS: Record<
  LangDemo,
  {
    badge: string;
    file: string;
    lines: string[];
    tests: Array<{ name: string; ms: string; out: string }>;
    timeComplexity: string;
    spaceComplexity: string;
  }
> = {
  python: {
    badge: 'Python 3 · Hash Map Pattern',
    file: 'two_sum_optimal.py',
    lines: [
      'def two_sum(nums: list[int], target: int) -> list[int]:',
      '    seen: dict[int, int] = {}',
      '    for i, val in enumerate(nums):',
      '        need = target - val',
      '        if need in seen:',
      '            return [seen[need], i]',
      '        seen[val] = i',
    ],
    tests: [
      { name: 'Case 1: [2, 7, 11, 15], k=9', ms: '0.8ms', out: '[0, 1]' },
      { name: 'Case 2: [3, 2, 4], k=6', ms: '0.6ms', out: '[1, 2]' },
      { name: 'Hidden Scale (10k items)', ms: '2.1ms', out: 'Passed' },
    ],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
  sql: {
    badge: 'DuckDB Analytical SQL',
    file: 'top_customers_window.sql',
    lines: [
      'WITH ranked AS (',
      '  SELECT customer_id, order_date, amount,',
      '         DENSE_RANK() OVER (',
      '           PARTITION BY customer_id ORDER BY amount DESC',
      '         ) AS rnk',
      '  FROM silver_orders',
      ')',
      'SELECT * FROM ranked WHERE rnk = 1;',
    ],
    tests: [
      { name: 'Partition Parity Check', ms: '4.2ms', out: '4 rows' },
      { name: 'Tie-Handling (DENSE_RANK)', ms: '1.9ms', out: 'Exact Match' },
      { name: 'Window Aggregation Plan', ms: '3.1ms', out: 'Zero Spill' },
    ],
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
  },
  rust: {
    badge: 'Rust · Zero-Alloc Binary Search',
    file: 'lower_bound.rs',
    lines: [
      'pub fn lower_bound(nums: &[i32], target: i32) -> usize {',
      '    let (mut lo, mut hi) = (0, nums.len());',
      '    while lo < hi {',
      '        let mid = lo + (hi - lo) / 2;',
      '        if nums[mid] < target { lo = mid + 1; }',
      '        else { hi = mid; }',
      '    }',
      '    lo',
      '}',
    ],
    tests: [
      { name: 'Sorted Array Midpoint', ms: '0.2ms', out: 'idx = 3' },
      { name: 'Duplicate Bounds', ms: '0.1ms', out: 'idx = 1' },
      { name: 'Empty Slice Guard', ms: '0.1ms', out: 'idx = 0' },
    ],
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
  },
  java: {
    badge: 'Java · LRU / Concurrent Cache',
    file: 'Solution.java',
    lines: [
      'class Solution {',
      '    public int[] topKFrequent(int[] nums, int k) {',
      '        Map<Integer, Integer> freq = new HashMap<>();',
      '        for (int n : nums) freq.merge(n, 1, Integer::sum);',
      '        PriorityQueue<Integer> pq = new PriorityQueue<>(',
      '            Comparator.comparingInt(freq::get));',
      '        for (int key : freq.keySet()) {',
      '            pq.offer(key); if (pq.size() > k) pq.poll();',
      '        }',
      '        return pq.stream().mapToInt(Integer::intValue).toArray();',
      '    }',
      '}',
    ],
    tests: [
      { name: 'Case 1: [1,1,1,2,2,3], k=2', ms: '1.1ms', out: '[1, 2]' },
      { name: 'Single Element Stream', ms: '0.4ms', out: '[1]' },
      { name: 'Min-Heap Bound Proof', ms: '1.4ms', out: 'O(N log k)' },
    ],
    timeComplexity: 'O(N log k)',
    spaceComplexity: 'O(N)',
  },
};

const PROJECT_SHOWCASE = [
  {
    id: 'backend-py',
    category: 'Backend Python (All Stacks)',
    course: 'Backend Python Projects: Django, FastAPI, Celery, GraphQL, gRPC',
    count: '1,000 Unique Ideas · 8-Module Build Course',
    featured: 'Multi-Tenant SaaS Billing Engine (FastAPI + Celery + Strawberry GraphQL + OpenTelemetry)',
    milestones: [
      'Async FastAPI + Pydantic v2 gateway with idempotent webhook consumer',
      'Celery Beat + Redis distributed rate-limited retry queues & DLQ recovery',
      'Django DRF Admin + Strawberry GraphQL federated schema + gRPC internal billing RPC',
    ],
    route: '/learn/backend-python-projects',
  },
  {
    id: 'ai-rag',
    category: 'AI Agents, LLMs & Hybrid RAG',
    course: 'AI & LLM Production Project Track',
    count: '1,000 Unique Ideas · Evals + Guardrails',
    featured: 'Citation-Verified Enterprise Hybrid RAG (pgvector + BM25 + Tool-Calling Router)',
    milestones: [
      'Hybrid dense + sparse retrieval with Reciprocal Rank Fusion & reranking',
      'Deterministic JSON structured output parser with schema validation retries',
      'Automated hallucination & groundedness eval suite with token budget telemetry',
    ],
    route: '/learn/ai-projects',
  },
  {
    id: 'data-eng',
    category: 'Snowflake & Lakehouse DE',
    course: 'Snowflake & Modern Data Engineering Projects',
    count: '1,000 Unique Ideas · Medallion + dbt',
    featured: 'Zero-Copy CDC Pipeline (Kafka -> Iceberg -> DuckDB/Snowflake -> dbt Tests)',
    milestones: [
      'Incremental merge ingestion handling late-arriving out-of-order events',
      'Dynamic Tables & clustering key audit minimizing remote disk spill',
      'Row-access masking policies + CI schema contract checks',
    ],
    route: '/learn/snowflake-de-projects',
  },
  {
    id: 'rust-sys',
    category: 'Rust & Go Distributed Systems',
    course: 'Systems Programming: Raft, Storage & Proxies',
    count: '1,000 Unique Ideas · Zero-Copy I/O',
    featured: 'Write-Ahead Log (WAL) & LSM-Tree Key-Value Engine in Rust',
    milestones: [
      'Append-only segmented log with CRC32 checksums and crash recovery',
      'MemTable skip-list flushing sorted SSTables + Bloom filter lookups',
      'Leveled background compaction & Criterion throughput benchmarks',
    ],
    route: '/learn/rust-go-systems-projects',
  },
] as const;

const CALENDAR_SEED = [
  { id: 'c1', time: '08:30 AM', title: 'Deep Work: Graphs & Union-Find (3 Mediums)', kind: 'focus', done: true },
  { id: 'c2', time: '12:15 PM', title: 'Live AI Mock Interview + 60s Elevator Pitch', kind: 'meeting', done: true },
  { id: 'c3', time: '05:30 PM', title: 'Build FastAPI + Celery Rate Limiter Project', kind: 'task', done: false },
  { id: 'c4', time: '08:00 PM', title: 'Mistake Ledger 3d Review + SM-2 Flashcards', kind: 'task', done: false },
];

const COMPANY_DEMO = {
  google: {
    name: 'Google',
    role: 'L3 / L4 Software Engineer + AI Rounds',
    comp: '$195k – $310k TC',
    modules: [
      { label: 'Graphs, Trees & Dynamic Programming', pct: 86 },
      { label: 'AI System Design, LLM Safety & Agent Loops', pct: 82 },
      { label: 'Timed 90m Google OA + Mock Interviewer', pct: 92 },
    ],
    featured: 'Serialize & Deserialize N-ary Tree + Designing Global AI Search Autocomplete',
  },
  'snowflake-databricks': {
    name: 'Snowflake & Data',
    role: 'Cloud & Data Platform Engineer',
    comp: '$210k – $340k TC',
    modules: [
      { label: 'COF-C03 Architecture & Virtual Warehouses', pct: 94 },
      { label: 'DuckDB / Snowflake Window SQL Tuning', pct: 88 },
      { label: 'Micro-Partitions & Time Travel Lab', pct: 81 },
    ],
    featured: 'Multi-Cluster Warehouse Auto-Scaling + Snowpipe Continuous ELT',
  },
  amazon: {
    name: 'Amazon',
    role: 'SDE I / II Backend',
    comp: '$185k – $295k TC',
    modules: [
      { label: 'Trees, Sliding Window & Greedy Drills', pct: 90 },
      { label: 'Object-Oriented LLD (Parking Lot / Locker)', pct: 78 },
      { label: 'Leadership Principles STAR Evidence', pct: 84 },
    ],
    featured: 'Design High-Throughput Order Cart + Token Bucket Rate Limiter',
  },
  meta: {
    name: 'Meta',
    role: 'Production / Product SWE',
    comp: '$205k – $335k TC',
    modules: [
      { label: 'Speed Coding: 2 Mediums in 35 Mins', pct: 89 },
      { label: 'News Feed & Live Messaging HLD', pct: 79 },
      { label: 'Verified Coding & SQL Portfolio', pct: 91 },
    ],
    featured: 'Lowest Common Ancestor III + Real-Time Presence Fan-Out',
  },
} as const;

export default function HomeInteractiveShowcase({
  isSignedIn,
  onEnterFeature,
}: {
  isSignedIn: boolean;
  onEnterFeature: (targetRoute: string) => void;
}) {
  const [station, setStation] = useState<StationId>('ide');
  const [autoPlay, setAutoPlay] = useState(true);

  // Station 1 state (IDE + 5s staged toggle)
  const [lang, setLang] = useState<LangDemo>('python');
  const [stagedAnalysis, setStagedAnalysis] = useState(true);
  const [runPhase, setRunPhase] = useState<0 | 1 | 2 | 3>(3); // 0=running, 1=runtime, 2=time, 3=space complete

  // Station 2 state (Projects)
  const [projIdx, setProjIdx] = useState(0);
  const [projChecked, setProjChecked] = useState<number[]>([0]);

  // Station 3 state (Calendar + Daily Productivity Score)
  const [calTasks, setCalTasks] = useState(CALENDAR_SEED);
  const [calView, setCalView] = useState<'week' | 'day' | 'score'>('week');

  // Station 4 state (Radar & Mistake Ledger)
  const [radarRole, setRadarRole] = useState<'swe' | 'de'>('swe');
  const [convertedMistake, setConvertedMistake] = useState(true);

  // Station 5 state (HLD QPS simulator)
  const [qpsK, setQpsK] = useState(45);

  // Station 6 state (Company switcher)
  const [coKey, setCoKey] = useState<keyof typeof COMPANY_DEMO>('google');

  // Station 7 state (Resume XYZ upgrade toggle)
  const [resumeUpgraded, setResumeUpgraded] = useState(true);
  const [resumeStyleDark, setResumeStyleDark] = useState(true);

  // Station 8 state (Snowflake interactive question)
  const [certChoice, setCertChoice] = useState<number | null>(1);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStation((prev) => {
        const idx = STATIONS.findIndex((s) => s.id === prev);
        return STATIONS[(idx + 1) % STATIONS.length].id;
      });
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const triggerIdeSimulation = (nextLang?: LangDemo, useStaged = stagedAnalysis) => {
    if (nextLang) setLang(nextLang);
    if (!useStaged) {
      setRunPhase(0);
      window.setTimeout(() => setRunPhase(3), 260);
      return;
    }
    setRunPhase(0);
    window.setTimeout(() => setRunPhase(1), 500);
    window.setTimeout(() => setRunPhase(2), 1400);
    window.setTimeout(() => setRunPhase(3), 2300);
  };

  const activeMeta = STATIONS.find((s) => s.id === station) ?? STATIONS[0];
  const ide = IDE_DEMOS[lang];
  const activeProj = PROJECT_SHOWCASE[projIdx] ?? PROJECT_SHOWCASE[0];

  // Derived calendar score (0-100)
  const completedCount = calTasks.filter((t) => t.done).length;
  const scoreValue = Math.min(100, 62 + completedCount * 9);
  const scoreGrade = scoreValue >= 90 ? 'S' : scoreValue >= 80 ? 'A' : 'B';

  // Derived HLD simulation math
  const cacheHitPct = Math.max(76, Math.min(97, Math.round(96 - qpsK * 0.06)));
  const dbLoadPct = Math.min(98, Math.round((qpsK / 220) * 100));
  const p99Ms = Math.round(11 + qpsK * 0.22);
  const autoScaleActive = qpsK >= 110;

  const coData = COMPANY_DEMO[coKey];

  return (
    <div id="app-tour" className="scroll-mt-24">
      <div className="holo-dark-panel overflow-hidden rounded-[2rem] border border-white/15 p-2 shadow-2xl sm:rounded-[2.5rem] sm:p-3.5">
        <div className="rounded-[1.5rem] border border-white/10 bg-[#0e111b]/95 p-4 text-white backdrop-blur-2xl sm:rounded-[2rem] sm:p-7">
          {/* Top macOS Window Header + Station Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              </div>
              <span className="ml-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-[#7ee787]">
                live-preview://techjournal.in{activeMeta.route}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[11px] font-semibold text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                {autoPlay ? <Pause className="h-3 w-3 text-[#56ccf2]" /> : <Play className="h-3 w-3 text-[#30d158]" />}
                {autoPlay ? 'Auto-Tour On' : 'Auto-Tour Paused'}
              </button>
              <button
                type="button"
                onClick={() => onEnterFeature(activeMeta.route)}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-bluehover"
              >
                {!isSignedIn && <Lock className="h-3 w-3" />}
                {isSignedIn ? activeMeta.ctaLabel : `Sign In to ${activeMeta.ctaLabel}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 8 Interactive Station Tabs covering EVERY Platform Capability */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
            {STATIONS.map((s) => {
              const Icon = s.icon;
              const active = s.id === station;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStation(s.id);
                  }}
                  className={`relative overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                    active
                      ? 'border-[#56ccf2]/60 bg-white/[0.11] shadow-lg shadow-apple-blue/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-apple-blue text-white' : 'bg-white/10 text-white/70'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="truncate text-[11px] font-bold text-white">{s.label}</span>
                  </div>
                  <p className="mt-1.5 truncate text-[10px] text-white/60">{s.tagline}</p>
                  {active && (
                    <motion.div
                      layoutId="home-showcase-bar"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#56ccf2] via-[#7b61ff] to-[#30d158]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* ANIMATED STATION CANVAS */}
          <div className="mt-6 min-h-[350px] rounded-3xl border border-white/10 bg-black/40 p-5 sm:p-7">
            <AnimatePresence mode="wait">
              {/* STATION 1: 5-LANGUAGE CODE & SQL IDE + 5S STAGED ANALYSIS */}
              {station === 'ide' && (
                <motion.div
                  key="ide"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(['python', 'sql', 'rust', 'java'] as const).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => {
                              setAutoPlay(false);
                              triggerIdeSimulation(l);
                            }}
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              lang === l
                                ? 'bg-apple-blue text-white'
                                : 'bg-white/10 text-white/75 hover:bg-white/20'
                            }`}
                          >
                            {l === 'python'
                              ? 'Python 3'
                              : l === 'sql'
                                ? 'DuckDB SQL'
                                : l === 'rust'
                                  ? 'Rust'
                                  : 'Java'}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setStagedAnalysis((v) => !v);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                            stagedAnalysis
                              ? 'border-[#56ccf2]/50 bg-[#56ccf2]/15 text-[#56ccf2]'
                              : 'border-white/15 bg-white/5 text-white/60'
                          }`}
                        >
                          5s Staged Reveal: {stagedAnalysis ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            triggerIdeSimulation();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158] px-3.5 py-1 text-xs font-bold text-[#0b0d14] transition hover:opacity-90"
                        >
                          <Play className="h-3 w-3 fill-current" /> Run
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#090c14] p-4 font-mono text-xs leading-6 sm:text-[13px]">
                      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 text-[11px] text-white/50">
                        <span>{ide.file}</span>
                        <span className="text-[#56ccf2]">{ide.badge}</span>
                      </div>
                      {ide.lines.map((line, i) => (
                        <motion.div
                          key={`${lang}-${i}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04, duration: 0.25 }}
                          className="flex gap-3"
                        >
                          <span className="w-4 select-none text-right text-white/25">{i + 1}</span>
                          <span className="text-white/90">{line}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Right Output + Sequential 1-by-1 Complexity Telemetry */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                          Staged Runtime &amp; Big-O Inspector
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                          <Cpu className="h-3 w-3 text-[#30d158]" /> 5-Lang WASM
                        </span>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        {ide.tests.map((tc, idx) => (
                          <motion.div
                            key={`${lang}-${tc.name}`}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{
                              opacity: runPhase >= 1 ? 1 : 0.45,
                              scale: 1,
                            }}
                            transition={{ delay: idx * 0.08 }}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs"
                          >
                            <div className="flex items-center gap-2 truncate">
                              {runPhase >= 1 ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#30d158]" />
                              ) : (
                                <RotateCw className="h-3.5 w-3.5 shrink-0 animate-spin text-[#56ccf2]" />
                              )}
                              <span className="truncate font-medium text-white/90">{tc.name}</span>
                            </div>
                            <span className="ml-2 shrink-0 font-mono text-[11px] text-[#7ee787]">
                              {runPhase >= 1 ? `${tc.out} · ${tc.ms}` : 'Step 1: Running...'}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4">
                      <div className="rounded-xl bg-[#30d158]/15 p-3">
                        <p className="text-[10px] font-bold uppercase text-[#7ee787]">2. Time Complexity</p>
                        <p className="mt-0.5 font-mono text-lg font-bold text-white">
                          {runPhase >= 2 ? ide.timeComplexity : 'Analyzing...'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#2997ff]/15 p-3">
                        <p className="text-[10px] font-bold uppercase text-[#56ccf2]">3. Space Complexity</p>
                        <p className="mt-0.5 font-mono text-lg font-bold text-white">
                          {runPhase >= 3 ? ide.spaceComplexity : runPhase >= 2 ? 'Measuring...' : 'Queued...'}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 2: 20,000 UNIQUE PROJECTS & 13 BUILD-ONLY COURSES */}
              {station === 'projects' && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-3 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                        20 Categories · 20,000 Unique Projects
                      </span>
                      <span className="rounded-full bg-[#30d158]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#7ee787]">
                        +13 Project Courses
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      Every framework from basics to deployed capstone
                    </h3>
                    <div className="space-y-2">
                      {PROJECT_SHOWCASE.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setProjIdx(idx);
                            setProjChecked([0]);
                          }}
                          className={`w-full rounded-2xl border p-3 text-left transition ${
                            projIdx === idx
                              ? 'border-[#56ccf2] bg-white/15'
                              : 'border-white/10 bg-white/[0.04] hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">{item.category}</span>
                            <span className="text-[10px] font-mono text-[#7ee787]">{item.count.split('·')[0]}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-white/65">{item.course}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5 lg:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#56ccf2]">
                            {activeProj.count}
                          </span>
                          <h4 className="mt-0.5 text-sm font-bold text-white sm:text-base">
                            {activeProj.featured}
                          </h4>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                          Interactive Build Milestone Checklist
                        </p>
                        {activeProj.milestones.map((m, i) => {
                          const checked = projChecked.includes(i);
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setAutoPlay(false);
                                setProjChecked((prev) =>
                                  prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
                                );
                              }}
                              className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                                checked
                                  ? 'border-[#30d158]/50 bg-[#30d158]/10 text-[#d1fae5]'
                                  : 'border-white/10 bg-black/30 text-white/80 hover:bg-white/10'
                              }`}
                            >
                              <CheckCircle2
                                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                  checked ? 'text-[#30d158]' : 'text-white/30'
                                }`}
                              />
                              <span>{m}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px]">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onEnterFeature('/calendar')}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-semibold text-white hover:bg-white/20"
                        >
                          <Calendar className="h-3 w-3 text-[#56ccf2]" /> Schedule Build Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterFeature('/my-learning?tab=resume')}
                          className="inline-flex items-center gap-1 rounded-full bg-[#7c3aed]/25 px-3 py-1 font-semibold text-[#ddd6fe] hover:bg-[#7c3aed]/40"
                        >
                          <ArrowUpRight className="h-3 w-3" /> Push to Resume XYZ
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEnterFeature(activeProj.route)}
                        className="font-semibold text-[#7ee787] hover:underline"
                      >
                        Open Track →
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 3: GOOGLE-STYLE CALENDAR & DAILY PRODUCTIVITY SCORE */}
              {station === 'calendar' && (
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                          Google-Style Study Calendar · Auto-Plan Week
                        </span>
                        <h3 className="mt-0.5 text-base font-semibold text-white">
                          Check off tasks or focus blocks to update today’s Productivity Score live
                        </h3>
                      </div>
                      <div className="flex rounded-full bg-white/10 p-0.5 text-[11px] font-semibold">
                        {(['week', 'day', 'score'] as const).map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => {
                              setAutoPlay(false);
                              setCalView(v);
                            }}
                            className={`rounded-full px-2.5 py-1 capitalize transition ${
                              calView === v ? 'bg-apple-blue text-white' : 'text-white/70'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {calTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setCalTasks((prev) =>
                              prev.map((row) => (row.id === t.id ? { ...row, done: !row.done } : row)),
                            );
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-xs transition ${
                            t.done
                              ? 'border-[#30d158]/40 bg-[#30d158]/10 text-white'
                              : 'border-white/10 bg-black/35 text-white/85 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${t.done ? 'text-[#30d158]' : 'text-white/30'}`}
                            />
                            <div className="min-w-0">
                              <p className={`truncate font-semibold ${t.done ? 'line-through opacity-80' : ''}`}>
                                {t.title}
                              </p>
                              <p className="text-[10px] text-white/55">
                                {t.time} ·{' '}
                                {t.kind === 'meeting'
                                  ? 'Video Meet (Jitsi Link Ready)'
                                  : t.kind === 'focus'
                                    ? 'Deep Focus Block · 90m'
                                    : 'Scheduled Task'}
                              </p>
                            </div>
                          </div>
                          {t.kind === 'meeting' && <Video className="h-3.5 w-3.5 shrink-0 text-[#56ccf2]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Daily Productivity Score Card */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#7ee787]">
                          What I Did Today
                        </span>
                        <span className="rounded-full bg-[#30d158]/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#7ee787]">
                          Grade {scoreGrade}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-mono text-4xl font-bold text-white">{scoreValue}</span>
                        <span className="text-xs text-white/60">/ 100 Personalized Score</span>
                      </div>
                      <p className="mt-1 text-xs text-white/70">
                        {completedCount} of {calTasks.length} scheduled blocks done · Peak Chronotype: 8 AM – 11 AM · Streak Freeze Shield Active
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
                      <div className="rounded-xl bg-black/35 p-2.5">
                        <p className="font-mono text-sm font-bold text-[#56ccf2]">+140 XP</p>
                        <p className="text-[10px] text-white/55">Earned Today</p>
                      </div>
                      <div className="rounded-xl bg-black/35 p-2.5">
                        <p className="font-mono text-sm font-bold text-[#7ee787]">2.5 hrs</p>
                        <p className="text-[10px] text-white/55">Deep Focus</p>
                      </div>
                      <div className="rounded-xl bg-black/35 p-2.5">
                        <p className="font-mono text-sm font-bold text-[#ffd60a]">2 Shields</p>
                        <p className="text-[10px] text-white/55">Streak Guards</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 4: 7-AXIS SKILL RADAR, MISTAKE LEDGER & OBSIDIAN VAULT */}
              {station === 'mastery' && (
                <motion.div
                  key="mastery"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  {/* 7-Axis Radar Visualization */}
                  <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                        7-Axis Developer Skill Radar
                      </span>
                      <div className="flex gap-1 rounded-full bg-white/10 p-0.5 text-[10px] font-semibold">
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setRadarRole('swe');
                          }}
                          className={`rounded-full px-2.5 py-1 ${radarRole === 'swe' ? 'bg-apple-blue text-white' : 'text-white/70'}`}
                        >
                          vs L4 SWE Benchmark
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setRadarRole('de');
                          }}
                          className={`rounded-full px-2.5 py-1 ${radarRole === 'de' ? 'bg-apple-blue text-white' : 'text-white/70'}`}
                        >
                          vs Staff Data Eng
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      {(radarRole === 'swe'
                        ? [
                            { axis: 'DSA & Coding Patterns', you: 84, target: 85 },
                            { axis: 'System Design (HLD & LLD)', you: 76, target: 80 },
                            { axis: 'SQL & Query Tuning', you: 88, target: 75 },
                            { axis: 'Speed & First-Pass Accuracy', you: 79, target: 85 },
                            { axis: 'AI / LLM Engineering', you: 82, target: 75 },
                          ]
                        : [
                            { axis: 'Snowflake & Lakehouse SQL', you: 91, target: 90 },
                            { axis: 'Distributed Spark & Kafka', you: 80, target: 85 },
                            { axis: 'DSA & Python Systems', you: 84, target: 75 },
                            { axis: 'Data Modeling & dbt Tests', you: 86, target: 85 },
                            { axis: 'Consistency & Streak Velocity', you: 90, target: 85 },
                          ]
                      ).map((row) => (
                        <div key={row.axis}>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-white/85">{row.axis}</span>
                            <span className="font-mono text-[#7ee787]">
                              You {row.you}% · Target {row.target}%
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${row.you}%` }}
                              transition={{ duration: 0.45, ease }}
                              className="h-full rounded-full bg-gradient-to-r from-[#56ccf2] to-[#30d158]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mistake Ledger 1d -> 3d -> 7d + Knowledge Vault */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#ffd60a]">
                          Mistake Ledger (1d → 3d → 7d Remediation)
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80">
                          Obsidian .md Export
                        </span>
                      </div>
                      <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs">
                        <p className="font-semibold text-white">
                          Off-by-one boundary in Binary Search Upper Bound (`hi = n` vs `n - 1`)
                        </p>
                        <p className="mt-1 text-[11px] text-white/65">
                          Root Cause: Pattern Edge-Case · Scheduled due in 3 days · Linked to Sheet Matrix
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setConvertedMistake((v) => !v);
                          }}
                          className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            convertedMistake
                              ? 'bg-[#30d158]/20 text-[#7ee787]'
                              : 'bg-apple-blue text-white'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {convertedMistake ? 'Synced to SM-2 Flashcard Deck ✓' : 'Convert to SM-2 Flashcard'}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#090c14] p-3 font-mono text-[11px] text-white/75">
                      <p className="text-[#56ccf2]"># Knowledge Vault · binary_search_invariants.md</p>
                      <p className="mt-1">- Half-open invariant `[lo, hi)` removes +1/-1 loops.</p>
                      <p>- Ready for instant `.md` Obsidian Vault bundle download.</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 5: INTERACTIVE HLD TOPOLOGY + QPS SLIDER */}
              {station === 'hld' && (
                <motion.div
                  key="hld"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                        Interactive Back-of-the-Envelope Load Simulator
                      </span>
                      <h3 className="mt-1 text-lg font-semibold text-white">
                        Drag traffic slider to see live caching, DB pressure &amp; auto-scaling decisions
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2">
                      <span className="text-xs text-white/70">Traffic:</span>
                      <input
                        type="range"
                        min={10}
                        max={220}
                        value={qpsK}
                        onChange={(e) => {
                          setAutoPlay(false);
                          setQpsK(Number(e.target.value));
                        }}
                        className="w-28 accent-[#56ccf2] sm:w-40"
                      />
                      <span className="w-20 font-mono text-xs font-bold text-[#7ee787]">{qpsK}K req/s</span>
                    </div>
                  </div>

                  {/* Animated Architecture Pipeline */}
                  <div className="grid gap-3 sm:grid-cols-5">
                    {[
                      { name: 'Global CDN', sub: `${Math.round(qpsK * 0.42)}K hit/s`, icon: Activity },
                      { name: 'API Gateway', sub: 'Token Bucket', icon: ShieldCheck },
                      { name: 'Redis Cluster', sub: `${cacheHitPct}% Cache Hit`, icon: Gauge },
                      { name: 'Kafka Stream', sub: 'Async Fan-Out', icon: Layers },
                      {
                        name: autoScaleActive ? 'Sharded DB (3x)' : 'Primary Postgres',
                        sub: `${dbLoadPct}% Load`,
                        icon: Database,
                      },
                    ].map((node, i) => {
                      const NIcon = node.icon;
                      return (
                        <div
                          key={node.name}
                          className={`relative rounded-2xl border p-4 transition ${
                            node.name.includes('Sharded')
                              ? 'border-[#30d158]/60 bg-[#30d158]/10'
                              : 'border-white/10 bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <NIcon className="h-4 w-4 text-[#56ccf2]" />
                            <motion.span
                              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
                              transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                              className="h-2 w-2 rounded-full bg-[#30d158]"
                            />
                          </div>
                          <p className="mt-2.5 text-xs font-bold text-white">{node.name}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#7ee787]">{node.sub}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Live Telemetry Strip */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <p className="text-[11px] text-white/60">Estimated p99 Read Latency</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-[#56ccf2]">{p99Ms} ms</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <p className="text-[11px] text-white/60">Ingress Bandwidth (~2 KB/req)</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-white">
                        {Math.round(qpsK * 2)} MB/s
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <p className="text-[11px] text-white/60">Scaling Policy Triggered</p>
                      <p className={`mt-1 text-sm font-bold ${autoScaleActive ? 'text-[#ffd60a]' : 'text-[#7ee787]'}`}>
                        {autoScaleActive
                          ? 'Auto-Sharding + 2 Read Replicas Engaged'
                          : 'Single Primary + Redis Cache Healthy'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 6: COMPANY INTERVIEW LOOPS & LIVE MOCK AI */}
              {station === 'company' && (
                <motion.div
                  key="company"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                      9 Company Loops + Live Mock AI &amp; 60s Pitch
                    </span>
                    <h3 className="text-xl font-semibold text-white">
                      Select a company to preview its unified prep player
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(Object.keys(COMPANY_DEMO) as Array<keyof typeof COMPANY_DEMO>).map((cid) => (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setCoKey(cid);
                          }}
                          className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                            coKey === cid
                              ? 'border-[#56ccf2] bg-white/15'
                              : 'border-white/10 bg-white/[0.04] hover:bg-white/10'
                          }`}
                        >
                          <CompanyLogo companyId={cid} className="h-7 w-7" animated />
                          <span className="text-xs font-bold text-white">{COMPANY_DEMO[cid].name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <p className="text-base font-bold text-white">
                          {coData.name} · {coData.role}
                        </p>
                        <p className="text-xs text-white/65">
                          Top Featured Prompt: {coData.featured}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#30d158]/20 px-3 py-1 font-mono text-xs font-bold text-[#7ee787]">
                        {coData.comp}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {coData.modules.map((m) => (
                        <div key={m.label}>
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-white/90">{m.label}</span>
                            <span className="font-mono font-bold text-[#56ccf2]">{m.pct}% Covered</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${m.pct}%` }}
                              transition={{ duration: 0.6, ease }}
                              className="h-full rounded-full bg-gradient-to-r from-[#56ccf2] to-[#30d158]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 7: ATS RESUME STUDIO + JOB CRM + EQUITY OFFER COMPARATOR */}
              {station === 'resume' && (
                <motion.div
                  key="resume"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#7ee787]">
                        Google XYZ Coach + Proof Projects + Offer Comp
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          setResumeUpgraded((v) => !v);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#7c3aed] px-3 py-1 text-xs font-semibold text-white"
                      >
                        <ArrowUpRight className="h-3 w-3" />
                        {resumeUpgraded ? 'View Before' : 'Run XYZ Upgrade'}
                      </button>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        {resumeUpgraded ? 'After XYZ Impact Upgrade' : 'Original Weak Draft Bullet'}
                      </p>
                      <motion.p
                        key={resumeUpgraded ? 'strong' : 'weak'}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl p-3 text-xs leading-relaxed sm:text-sm ${
                          resumeUpgraded
                            ? 'border border-[#30d158]/40 bg-[#30d158]/10 text-[#d1fae5]'
                            : 'border border-[#fbbf24]/40 bg-[#fbbf24]/10 text-[#fef3c7]'
                        }`}
                      >
                        {resumeUpgraded
                          ? 'Partitioned batched PostgreSQL writes and tuned indexing, cutting p99 insert latency by 57% across 45k events/min.'
                          : 'Worked on backend database queries and helped improve speed for the ingestion service.'}
                      </motion.p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div>
                          <span className="text-xs text-white/60">Live ATS Match Score</span>
                          <p className="font-mono text-2xl font-bold text-[#7ee787]">
                            {resumeUpgraded ? '96 / 100' : '68 / 100'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setResumeStyleDark((s) => !s);
                          }}
                          className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                        >
                          Switch Preview: {resumeStyleDark ? 'Dark-Header' : "Jake's Classic"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mini Live Paper Card + 4-Year Equity Offer Callout */}
                  <div className="space-y-3 lg:col-span-6">
                    <div className="overflow-hidden rounded-2xl bg-white text-[#0f172a] shadow-xl">
                      <div
                        className={`p-4 ${
                          resumeStyleDark ? 'bg-[#0f172a] text-white' : 'border-b border-slate-300 bg-white text-[#0f172a]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-base font-bold">Alex Chen</p>
                            <p className={`text-[11px] ${resumeStyleDark ? 'text-[#93c5fd]' : 'text-apple-blue'}`}>
                              Software Engineer · Python, Go &amp; Distributed Systems
                            </p>
                          </div>
                          <span className="rounded-full bg-[#30d158]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#248a3d]">
                            Vector PDF
                          </span>
                        </div>
                      </div>
                      <div className="space-y-2 p-4 text-[11px] leading-relaxed text-slate-700">
                        <p className="border-b border-slate-200 pb-1 font-bold uppercase tracking-wider text-slate-900">
                          Experience &amp; Proof Projects
                        </p>
                        <p className="font-semibold text-slate-900">ScaleGrid Systems · Software Engineer Intern</p>
                        <p>
                          •{' '}
                          {resumeUpgraded
                            ? 'Partitioned batched PostgreSQL writes, cutting p99 insert latency by 57%.'
                            : 'Worked on backend database queries for the ingestion service.'}
                        </p>
                        <p className="border-b border-slate-200 pb-1 pt-1 font-bold uppercase tracking-wider text-slate-900">
                          Verified Tech Journal Skills
                        </p>
                        <p>Python 3 · Rust · Java · DuckDB SQL · Snowflake COF-C03 · Kafka</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs">
                      <span className="text-white/75">Built-in Kanban Job CRM &amp; 4-Yr Equity Offer Comparator</span>
                      <span className="font-mono font-bold text-[#7ee787]">L4 vs E4 · +$38k Counter</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 8: CERTS, LEARNING SPORT ARENA & 2027 PLANNER */}
              {station === 'certs' && (
                <motion.div
                  key="certs"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-7">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                        Proctored Exam Bank · SnowPro COF-C03 + 6 More
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#7ee787]">
                        Domain 2.0 Performance
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white">
                      A Snowflake query shows high bytes spilled to remote storage in Query Profile. What is the most direct fix?
                    </p>
                    <div className="space-y-2 pt-1">
                      {[
                        'Switch table from Transient to Permanent',
                        'Scale up the Virtual Warehouse size (more local SSD & RAM)',
                        'Disable Result Cache at the account level',
                      ].map((opt, idx) => {
                        const selected = certChoice === idx;
                        const correct = idx === 1;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setAutoPlay(false);
                              setCertChoice(idx);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                              selected
                                ? correct
                                  ? 'border-[#30d158] bg-[#30d158]/20 text-white'
                                  : 'border-[#ff375f] bg-[#ff375f]/20 text-white'
                                : 'border-white/10 bg-black/30 text-white/80 hover:bg-white/10'
                            }`}
                          >
                            <span>{opt}</span>
                            {selected && (
                              <span className="text-[11px] font-bold">
                                {correct ? '✓ Correct' : 'Try again'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-5">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ff9500]">
                        <Flame className="h-3.5 w-3.5" /> Learning Sport Arena &amp; 2027 Planner
                      </span>
                      <h4 className="mt-2 text-lg font-semibold text-white">
                        GitHub / LeetCode Pulse, XP Leagues &amp; Verified Portfolio
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                        Link GitHub, LeetCode &amp; Codeforces handles, compete in weekly Diamond/Gold leagues, earn printable certification IDs, and stay locked on your 2027 target role.
                      </p>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5 pt-2">
                      {Array.from({ length: 28 }).map((_, i) => (
                        <motion.span
                          key={i}
                          animate={{ opacity: i % 3 === 0 || i > 20 ? [0.6, 1, 0.6] : 0.25 }}
                          transition={{ repeat: Infinity, duration: 2.4, delay: (i % 7) * 0.12 }}
                          className={`h-3.5 rounded-[3px] ${
                            i % 3 === 0 || i > 20 ? 'bg-[#30d158]' : 'bg-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
