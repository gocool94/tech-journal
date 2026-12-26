import { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Layers,
  Server,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { HldModule } from '../data/companyPrep';

interface ArchNode {
  id: string;
  label: string;
  role: string;
  latencyMs: number;
  bottleneckRisk: string;
}

const DEFAULT_ARCH_NODES: ArchNode[] = [
  {
    id: 'cdn',
    label: 'Global CDN / Edge',
    role: 'Static assets & geo-cached reads',
    latencyMs: 12,
    bottleneckRisk: 'Cache stampede on TTL expiration without stale-while-revalidate.',
  },
  {
    id: 'lb',
    label: 'L7 API Gateway / LB',
    role: 'TLS termination, token-bucket rate limit & routing',
    latencyMs: 5,
    bottleneckRisk: 'Single-AZ LB saturation or noisy tenant exhausting connection pool.',
  },
  {
    id: 'app',
    label: 'Stateless App Fleet',
    role: 'Core request validation & orchestration',
    latencyMs: 18,
    bottleneckRisk: 'Sync blocking I/O stalling worker threads under tail spikes.',
  },
  {
    id: 'cache',
    label: 'Redis Cluster Cache',
    role: 'Hot key-value reads & distributed counters',
    latencyMs: 2,
    bottleneckRisk: 'Celebrity hot-key skew hitting a single Redis shard CPU.',
  },
  {
    id: 'queue',
    label: 'Kafka Event Bus',
    role: 'Async fan-out, write buffering & CDC streams',
    latencyMs: 9,
    bottleneckRisk: 'Partition skew on popular keys causing consumer lag buildup.',
  },
  {
    id: 'db',
    label: 'Sharded Primary + Replicas',
    role: 'Durable storage partitioned by consistent hash',
    latencyMs: 24,
    bottleneckRisk: 'Cross-shard scatter-gather joins or replication lag on read-your-writes.',
  },
];

export default function HldInteractiveSandbox({ hld }: { hld: HldModule }) {
  // Interactive Capacity & Back-of-the-Envelope Estimator State
  const [dauMillions, setDauMillions] = useState(25);
  const [reqsPerUser, setReqsPerUser] = useState(20);
  const [payloadKb, setPayloadKb] = useState(4);
  const [readPct, setReadPct] = useState(90);
  const [retentionYears, setRetentionYears] = useState(3);

  // Interactive Pipeline Node Selector
  const [activeLayers, setActiveLayers] = useState<Set<string>>(
    () => new Set(['cdn', 'lb', 'app', 'cache', 'queue', 'db']),
  );
  const [focusedNodeId, setFocusedNodeId] = useState<string>('cache');

  // Interactive Bottleneck Diagnosis Check
  const [selectedFix, setSelectedFix] = useState<number | null>(null);

  const estimates = useMemo(() => {
    const totalDailyReqs = dauMillions * 1_000_000 * reqsPerUser;
    const avgQps = totalDailyReqs / 86_400;
    const peakQps = avgQps * 2.5;
    const readQps = avgQps * (readPct / 100);
    const writeQps = avgQps * ((100 - readPct) / 100);
    const dailyWrites = totalDailyReqs * ((100 - readPct) / 100);
    const dailyStorageGb = (dailyWrites * payloadKb) / (1024 * 1024);
    const totalStorageTb = (dailyStorageGb * 365 * retentionYears) / 1024;
    const cacheRamGb = Math.max(8, Math.round(dailyStorageGb * 0.2));
    const dbShards = Math.max(1, Math.ceil(totalStorageTb / 2));

    const effectiveReadQps = activeLayers.has('cache') ? readQps * 0.15 : readQps;
    const estimatedP95Ms =
      (activeLayers.has('cdn') ? 8 : 35) +
      (activeLayers.has('lb') ? 5 : 15) +
      (activeLayers.has('app') ? 16 : 40) +
      (activeLayers.has('cache') ? 3 : 28) +
      (activeLayers.has('db') ? (activeLayers.has('cache') ? 8 : 26) : 50);

    return {
      avgQps,
      peakQps,
      readQps,
      writeQps,
      dailyStorageGb,
      totalStorageTb,
      cacheRamGb,
      dbShards,
      effectiveReadQps,
      estimatedP95Ms,
    };
  }, [dauMillions, reqsPerUser, payloadKb, readPct, retentionYears, activeLayers]);

  const toggleLayer = (id: string) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(id) && next.size > 2) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const focusedNode = DEFAULT_ARCH_NODES.find((n) => n.id === focusedNodeId) ?? DEFAULT_ARCH_NODES[0];

  const bottleneckQuiz = useMemo(() => {
    const titleLower = hld.title.toLowerCase();
    if (/rate|limit|gateway/.test(titleLower)) {
      return {
        prompt: `During a 10x flash burst on ${hld.title}, single-shard Redis counters start hitting 100% CPU. What is the clean fix?`,
        options: [
          'Disable rate limiting temporarily during flash traffic.',
          'Use local in-memory token batching + sharded Redis key prefixes (user_id % shards) with Lua atomic scripts.',
          'Switch from Redis to an unindexed Postgres row lock per request.',
        ],
        correctIdx: 1,
        explanation:
          'Sharding Redis keys across nodes + short local token pre-allocation eliminates single-shard lock contention while keeping global quotas accurate.',
      };
    }
    if (/feed|timeline|search|cache/.test(titleLower)) {
      return {
        prompt: `A celebrity user triggers a fan-out storm on ${hld.title}, overloading write queues. What pattern prevents cascade lag?`,
        options: [
          'Hybrid fan-out: push on write for normal users, pull-on-read + cache merge for high-follower accounts.',
          'Force synchronous fan-out writes inside the user POST request.',
          'Store all timelines inside a single unsharded relational table.',
        ],
        correctIdx: 0,
        explanation:
          'Hybrid push/pull bounds write amplification from millions of followers while keeping P99 timeline reads fast.',
      };
    }
    return {
      prompt: `Write traffic doubles unexpectedly on ${hld.title} (${hld.scaleTarget}). How do you scale storage cleanly without downtime?`,
      options: [
        'Route writes via Kafka buffering + consistent-hashed shards partitioned by high-cardinality tenant/entity ID.',
        'Vertically scale one primary database node indefinitely.',
        'Remove replication and rely on nightly cold backups.',
      ],
      correctIdx: 0,
      explanation:
        'Consistent hashing minimizes key movement during shard splits, while Kafka smooths traffic spikes ahead of DB persistence.',
    };
  }, [hld.title, hld.scaleTarget]);

  return (
    <div className="space-y-5 rounded-3xl border border-[#f59e0b]/25 bg-gradient-to-br from-[#fffbeb]/70 via-white to-[#f0f9ff]/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#fef3c7] text-[#b45309]">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#b45309]">
              Interactive System Design Sandbox
            </p>
            <p className="text-[11px] text-apple-gray">
              Tune traffic assumptions &amp; architecture layers live for {hld.title}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-apple-text px-3 py-1 font-mono text-[11px] font-semibold text-white">
          <Zap className="h-3 w-3 text-[#fde047]" /> Est. P95: {estimates.estimatedP95Ms}ms
        </span>
      </div>

      {/* 1. Back-of-the-Envelope Capacity Estimator */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-white p-4 lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
            1. Traffic &amp; Payload Assumptions
          </p>

          <label className="block text-xs">
            <div className="flex justify-between font-medium">
              <span>Daily Active Users (DAU)</span>
              <span className="font-mono font-bold text-apple-blue">{dauMillions}M</span>
            </div>
            <input
              type="range"
              min={1}
              max={200}
              value={dauMillions}
              onChange={(e) => setDauMillions(Number(e.target.value))}
              className="mt-1 w-full accent-apple-blue"
            />
          </label>

          <label className="block text-xs">
            <div className="flex justify-between font-medium">
              <span>Requests / User / Day</span>
              <span className="font-mono font-bold text-apple-blue">{reqsPerUser}</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={reqsPerUser}
              onChange={(e) => setReqsPerUser(Number(e.target.value))}
              className="mt-1 w-full accent-apple-blue"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <label className="block rounded-xl bg-apple-bg/70 p-2.5 text-[11px]">
              <span className="text-apple-gray">Payload (KB)</span>
              <input
                type="number"
                min={1}
                max={4096}
                value={payloadKb}
                onChange={(e) => setPayloadKb(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2 py-1 font-mono text-xs font-bold outline-none"
              />
            </label>
            <label className="block rounded-xl bg-apple-bg/70 p-2.5 text-[11px]">
              <span className="text-apple-gray">Read %</span>
              <input
                type="number"
                min={10}
                max={99}
                value={readPct}
                onChange={(e) => setReadPct(Math.min(99, Math.max(10, Number(e.target.value) || 50)))}
                className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2 py-1 font-mono text-xs font-bold outline-none"
              />
            </label>
            <label className="block rounded-xl bg-apple-bg/70 p-2.5 text-[11px]">
              <span className="text-apple-gray">Retention (Yr)</span>
              <input
                type="number"
                min={1}
                max={10}
                value={retentionYears}
                onChange={(e) => setRetentionYears(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2 py-1 font-mono text-xs font-bold outline-none"
              />
            </label>
          </div>
        </div>

        {/* Computed Numbers Panel */}
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-black/[0.06] bg-[#141417] p-4 text-white lg:col-span-6">
          <div className="rounded-xl bg-white/[0.07] p-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-white/60">
              <Activity className="h-3 w-3 text-[#38bdf8]" /> Avg / Peak QPS
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {Math.round(estimates.avgQps).toLocaleString()}
              <span className="ml-1 text-xs font-normal text-[#56ccf2]">
                / {Math.round(estimates.peakQps).toLocaleString()}
              </span>
            </p>
            <p className="text-[10px] text-white/55">
              R: {Math.round(estimates.readQps).toLocaleString()} · W: {Math.round(estimates.writeQps).toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.07] p-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-white/60">
              <HardDrive className="h-3 w-3 text-[#30d158]" /> {retentionYears}-Yr Storage
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {estimates.totalStorageTb >= 1
                ? `${estimates.totalStorageTb.toFixed(1)} TB`
                : `${Math.round(estimates.totalStorageTb * 1024)} GB`}
            </p>
            <p className="text-[10px] text-white/55">
              {estimates.dailyStorageGb.toFixed(1)} GB new writes / day
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.07] p-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-white/60">
              <Cpu className="h-3 w-3 text-[#fde047]" /> Cache Sizing (20%)
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {activeLayers.has('cache') ? `${estimates.cacheRamGb} GB RAM` : 'Disabled'}
            </p>
            <p className="text-[10px] text-white/55">
              DB Read QPS: {Math.round(estimates.effectiveReadQps).toLocaleString()}/s
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.07] p-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-white/60">
              <Database className="h-3 w-3 text-[#a78bfa]" /> Partition Shards
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-white">{estimates.dbShards} shards</p>
            <p className="text-[10px] text-white/55">Assuming ~2 TB cap per primary shard</p>
          </div>
        </div>
      </div>

      {/* 2. Interactive Architecture Canvas */}
      <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
            2. Interactive Pipeline Topology (Click node to inspect · Toggle check to simulate)
          </p>
          <span className="text-[11px] font-medium text-apple-blue">
            {activeLayers.size}/{DEFAULT_ARCH_NODES.length} tiers active
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {DEFAULT_ARCH_NODES.map((node) => {
            const enabled = activeLayers.has(node.id);
            const selected = focusedNodeId === node.id;
            const Icon =
              node.id === 'cdn'
                ? Globe
                : node.id === 'db'
                  ? Database
                  : node.id === 'cache'
                    ? Zap
                    : node.id === 'queue'
                      ? Layers
                      : Server;
            return (
              <div
                key={node.id}
                onClick={() => setFocusedNodeId(node.id)}
                className={`cursor-pointer rounded-xl border p-2.5 transition ${
                  selected
                    ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                    : enabled
                      ? 'border-black/[0.08] bg-apple-bg/40 hover:bg-apple-bg'
                      : 'border-dashed border-black/15 bg-slate-50 opacity-55'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Icon className={`h-3.5 w-3.5 ${enabled ? 'text-apple-blue' : 'text-apple-gray'}`} />
                  <input
                    type="checkbox"
                    checked={enabled}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleLayer(node.id)}
                    aria-label={`Toggle ${node.label}`}
                    className="h-3.5 w-3.5 accent-apple-blue"
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-bold leading-tight text-apple-text">{node.label}</p>
                <p className="mt-0.5 font-mono text-[10px] text-apple-gray">+{node.latencyMs}ms</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl bg-apple-bg/70 px-3.5 py-2.5 text-xs">
          <p className="font-semibold text-apple-text">
            {focusedNode.label}: <span className="font-normal text-apple-gray">{focusedNode.role}</span>
          </p>
          <p className="mt-1 text-[11px] text-[#b45309]">
            <ShieldAlert className="mr-1 inline h-3.5 w-3.5" />
            <strong>Failure Risk:</strong> {focusedNode.bottleneckRisk}
          </p>
        </div>
      </div>

      {/* 3. Quick Fix-The-Bottleneck Drill */}
      <div className="space-y-2.5 rounded-2xl border border-black/[0.06] bg-white p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6d28d9]">
          <Sparkles className="h-3.5 w-3.5" /> 3. Architecture Bottleneck Drill
        </p>
        <p className="text-xs font-semibold leading-relaxed text-apple-text">{bottleneckQuiz.prompt}</p>
        <div className="grid gap-2">
          {bottleneckQuiz.options.map((opt, idx) => {
            const picked = selectedFix === idx;
            const isRight = idx === bottleneckQuiz.correctIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedFix(idx)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                  selectedFix === null
                    ? 'border-black/[0.08] bg-apple-bg/40 hover:border-apple-blue/40 hover:bg-[#f0f7ff]'
                    : isRight
                      ? 'border-[#248a3d] bg-[#e8f5e9] font-semibold text-[#15803d]'
                      : picked
                        ? 'border-[#d91b42] bg-[#ffe8ed] text-[#d91b42]'
                        : 'border-black/[0.06] bg-white text-apple-gray opacity-70'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {selectedFix !== null && (
          <p className="flex items-start gap-2 rounded-xl bg-[#f0fdf4] px-3 py-2 text-[11.5px] text-[#166534]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{bottleneckQuiz.explanation}</span>
          </p>
        )}
      </div>
    </div>
  );
}
