import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Flame,
  Gauge,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCw,
  ShieldCheck,
  Terminal,
  Wand2,
} from 'lucide-react';
import CompanyLogo from './CompanyLogo';
import { ease } from './motion';

type StationId = 'ide' | 'hld' | 'company' | 'resume' | 'certs';
type LangDemo = 'python' | 'sql' | 'rust';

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
    label: 'Code & SQL IDE',
    tagline: 'Python · JS · Rust · DuckDB',
    route: '/practice',
    ctaLabel: 'Launch Coding & SQL IDE',
    icon: Terminal,
  },
  {
    id: 'hld',
    label: 'System Design Lab',
    tagline: 'Live Topology & QPS Estimator',
    route: '/interview-prep/google',
    ctaLabel: 'Open HLD Sandbox',
    icon: Layers,
  },
  {
    id: 'company',
    label: 'Company Loops & OA',
    tagline: 'Google · Snowflake · Meta · Amazon',
    route: '/interview-prep',
    ctaLabel: 'Explore Company Prep',
    icon: Briefcase,
  },
  {
    id: 'resume',
    label: 'ATS Resume Studio',
    tagline: '6 Layouts · XYZ Coach · PDF',
    route: '/my-learning?tab=resume',
    ctaLabel: 'Create ATS PDF Resume',
    icon: FileText,
  },
  {
    id: 'certs',
    label: 'Certs & 2027 Plan',
    tagline: 'SnowPro COF-C03 · SM-2 · Portfolio',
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
};

const COMPANY_DEMO = {
  google: {
    name: 'Google',
    role: 'L3 / L4 Software Engineer',
    comp: '$195k – $310k TC',
    modules: [
      { label: 'Graphs, Trees & Dynamic Programming', pct: 86 },
      { label: 'Distributed Systems & MapReduce HLD', pct: 74 },
      { label: 'Timed 90m Google OA Simulator', pct: 92 },
    ],
    featured: 'Serialize & Deserialize N-ary Tree + Designing Global Search Autocomplete',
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

  // Station 1 state (IDE)
  const [lang, setLang] = useState<LangDemo>('python');
  const [runPhase, setRunPhase] = useState<0 | 1 | 2>(2);

  // Station 2 state (HLD QPS simulator)
  const [qpsK, setQpsK] = useState(45);

  // Station 3 state (Company switcher)
  const [coKey, setCoKey] = useState<keyof typeof COMPANY_DEMO>('google');

  // Station 4 state (Resume XYZ upgrade toggle)
  const [resumeUpgraded, setResumeUpgraded] = useState(true);
  const [resumeStyleDark, setResumeStyleDark] = useState(true);

  // Station 5 state (Snowflake interactive question)
  const [certChoice, setCertChoice] = useState<number | null>(1);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStation((prev) => {
        const idx = STATIONS.findIndex((s) => s.id === prev);
        return STATIONS[(idx + 1) % STATIONS.length].id;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const triggerIdeSimulation = (nextLang?: LangDemo) => {
    if (nextLang) setLang(nextLang);
    setRunPhase(0);
    window.setTimeout(() => setRunPhase(1), 280);
    window.setTimeout(() => setRunPhase(2), 760);
  };

  const activeMeta = STATIONS.find((s) => s.id === station) ?? STATIONS[0];
  const ide = IDE_DEMOS[lang];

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
                {activeMeta.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 5 Interactive Station Tabs */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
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
                  className={`relative overflow-hidden rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-[#56ccf2]/60 bg-white/[0.11] shadow-lg shadow-apple-blue/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-apple-blue text-white' : 'bg-white/10 text-white/70'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="truncate text-xs font-bold text-white">{s.label}</span>
                  </div>
                  <p className="mt-1.5 truncate text-[10.5px] text-white/60">{s.tagline}</p>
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
          <div className="mt-6 min-h-[340px] rounded-3xl border border-white/10 bg-black/40 p-5 sm:p-7">
            <AnimatePresence mode="wait">
              {/* STATION 1: POLYGLOT CODE & SQL IDE */}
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
                        {(['python', 'sql', 'rust'] as const).map((l) => (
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
                            {l === 'python' ? 'Python 3' : l === 'sql' ? 'DuckDB SQL' : 'Rust'}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          triggerIdeSimulation();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158] px-3.5 py-1 text-xs font-bold text-[#0b0d14] transition hover:opacity-90"
                      >
                        <Play className="h-3 w-3 fill-current" /> Run Live Simulation
                      </button>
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
                          transition={{ delay: i * 0.06, duration: 0.28 }}
                          className="flex gap-3"
                        >
                          <span className="w-4 select-none text-right text-white/25">{i + 1}</span>
                          <span className="text-white/90">{line}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Right Output + Complexity Telemetry */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                          Automated Test Runner
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                          <Cpu className="h-3 w-3 text-[#30d158]" /> Zero-Setup WASM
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
                            transition={{ delay: idx * 0.12 }}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs"
                          >
                            <div className="flex items-center gap-2 truncate">
                              {runPhase === 2 ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#30d158]" />
                              ) : (
                                <RotateCw className="h-3.5 w-3.5 shrink-0 animate-spin text-[#56ccf2]" />
                              )}
                              <span className="truncate font-medium text-white/90">{tc.name}</span>
                            </div>
                            <span className="ml-2 shrink-0 font-mono text-[11px] text-[#7ee787]">
                              {runPhase === 2 ? `${tc.out} · ${tc.ms}` : 'Running...'}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4">
                      <div className="rounded-xl bg-[#30d158]/15 p-3">
                        <p className="text-[10px] font-bold uppercase text-[#7ee787]">Measured Time</p>
                        <p className="mt-0.5 font-mono text-lg font-bold text-white">{ide.timeComplexity}</p>
                      </div>
                      <div className="rounded-xl bg-[#2997ff]/15 p-3">
                        <p className="text-[10px] font-bold uppercase text-[#56ccf2]">Measured Space</p>
                        <p className="mt-0.5 font-mono text-lg font-bold text-white">{ide.spaceComplexity}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 2: INTERACTIVE HLD TOPOLOGY + QPS SLIDER */}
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
                      { name: 'Global CDN', sub: `${Math.round(qpsK * 0.42)}K hit/s`, icon: Activity, active: true },
                      { name: 'API Gateway', sub: 'Token Bucket', icon: ShieldCheck, active: true },
                      { name: 'Redis Cluster', sub: `${cacheHitPct}% Cache Hit`, icon: Gauge, active: true },
                      { name: 'Kafka Stream', sub: 'Async Fan-Out', icon: Layers, active: true },
                      {
                        name: autoScaleActive ? 'Sharded DB (3x)' : 'Primary Postgres',
                        sub: `${dbLoadPct}% Load`,
                        icon: Database,
                        active: autoScaleActive,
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

              {/* STATION 3: COMPANY INTERVIEW LOOPS & 90M OA */}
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
                      9 End-to-End Target Company Loops
                    </span>
                    <h3 className="text-xl font-semibold text-white">
                      Select a company to preview its unified player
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

              {/* STATION 4: ATS RESUME STUDIO (PDF) */}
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
                        Google XYZ Bullet Coach + ATS Scorer
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          setResumeUpgraded((v) => !v);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#7c3aed] px-3 py-1 text-xs font-semibold text-white"
                      >
                        <Wand2 className="h-3 w-3" />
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

                      <div className="flex items-center justify-between pt-2">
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

                  {/* Mini Live Paper Card */}
                  <div className="lg:col-span-6">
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
                        <p className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                          Experience
                        </p>
                        <p className="font-semibold text-slate-900">ScaleGrid Systems · Software Engineer Intern</p>
                        <p>
                          •{' '}
                          {resumeUpgraded
                            ? 'Partitioned batched PostgreSQL writes, cutting p99 insert latency by 57%.'
                            : 'Worked on backend database queries for the ingestion service.'}
                        </p>
                        <p className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pt-1 pb-1">
                          Verified Tech Journal Skills
                        </p>
                        <p>Python 3 · Rust · TypeScript · DuckDB SQL · Snowflake COF-C03 · Kafka</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATION 5: CERTS + 2027 CAREER PLANNER */}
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
                        Interactive Mini Question · SnowPro COF-C03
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
                        <Flame className="h-3.5 w-3.5" /> Plus: 2027 Personalized Workspace
                      </span>
                      <h4 className="mt-2 text-lg font-semibold text-white">
                        Certificates, Flashcards &amp; Momentum Heatmap
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                        Earn printable verification IDs, review SM-2 recall cards daily, and sync every streak &amp; draft to your account.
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
