import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  HardDrive,
  Layers,
} from 'lucide-react';

interface QueryProfileCase {
  id: string;
  title: string;
  warehouseSize: string;
  durationSec: string;
  sqlSnippet: string;
  metrics: {
    partitionsScanned: string;
    partitionsTotal: string;
    remoteSpillGb: string;
    localSpillGb: string;
    pctNetworkExchange: string;
  };
  nodes: Array<{ label: string; pctTime: number; alert?: boolean; note: string }>;
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const QUERY_PROFILE_CASES: QueryProfileCase[] = [
  {
    id: 'remote-spill',
    title: 'Memory Exhaustion & Remote Disk Spill',
    warehouseSize: 'X-Small (1 Node · 16 GB RAM)',
    durationSec: '4m 18s',
    sqlSnippet: 'SELECT customer_id, SUM(amount), COUNT(DISTINCT sku) FROM orders_500m GROUP BY 1 ORDER BY 2 DESC;',
    metrics: {
      partitionsScanned: '1,240',
      partitionsTotal: '1,280',
      remoteSpillGb: '48.6 GB',
      localSpillGb: '112.0 GB',
      pctNetworkExchange: '18%',
    },
    nodes: [
      { label: 'TableScan [orders_500m]', pctTime: 22, note: '1,240 / 1,280 micro-partitions read' },
      { label: 'Aggregate (High Cardinality)', pctTime: 41, alert: true, note: 'RAM exceeded -> Local SSD -> Remote S3/Blob Spill!' },
      { label: 'Sort [SUM DESC]', pctTime: 37, alert: true, note: 'Heavy sort buffer spill to remote storage' },
    ],
    question: 'Look at the Query Profile nodes above: what is the #1 fastest remediation for 48.6 GB of Remote Storage Spill?',
    options: [
      'Scale OUT by adding Multi-Cluster Warehouse nodes (max_cluster_count = 4)',
      'Scale UP the Virtual Warehouse (e.g. X-Small -> Medium / Large) to double local memory & SSD per node',
      'Enable Query Result Cache on the account',
    ],
    correctIdx: 1,
    explanation:
      'Multi-cluster (Scaling OUT) improves concurrency for many simultaneous users, NOT single-query RAM. Scaling UP (larger warehouse size) immediately adds local RAM + NVMe SSD to eliminate remote storage spill.',
  },
  {
    id: 'pruning-miss',
    title: '0% Micro-Partition Pruning on Predicate',
    warehouseSize: 'Medium (4 Nodes)',
    durationSec: '1m 52s',
    sqlSnippet: "SELECT * FROM events_fact WHERE DATE_TRUNC('month', event_ts)::VARCHAR = '2026-06-01';",
    metrics: {
      partitionsScanned: '14,800',
      partitionsTotal: '14,800',
      remoteSpillGb: '0 GB',
      localSpillGb: '2.1 GB',
      pctNetworkExchange: '6%',
    },
    nodes: [
      { label: 'TableScan [events_fact]', pctTime: 89, alert: true, note: '100% partitions scanned (14,800/14,800)! Zero pruning!' },
      { label: 'Filter [DATE_TRUNC::VARCHAR]', pctTime: 11, note: 'Function wrap prevented metadata min/max pruning' },
    ],
    question: 'Why did TableScan read all 14,800 micro-partitions despite filtering to one month?',
    options: [
      'Wrapping event_ts inside DATE_TRUNC(...)::VARCHAR prevented min/max metadata pruning; rewrite as range predicates >= and <.',
      'Snowflake automatically disables pruning whenever SELECT * is used.',
      'Time Travel retention was set to 90 days.',
    ],
    correctIdx: 0,
    explanation:
      'Micro-partition metadata stores min/max column boundaries. Applying functions or casting on the column disables pruning — replace with `event_ts >= \'2026-06-01\' AND event_ts < \'2026-07-01\'` (plus cluster key if still scattered).',
  },
  {
    id: 'join-explosion',
    title: 'Exploding Join Fan-Out (Row Multiplication)',
    warehouseSize: 'Large (8 Nodes)',
    durationSec: '6m 04s',
    sqlSnippet: 'SELECT o.id, p.sku FROM orders_10m o JOIN promotions_5m p ON o.region = p.region;',
    metrics: {
      partitionsScanned: '320',
      partitionsTotal: '320',
      remoteSpillGb: '92.4 GB',
      localSpillGb: '210 GB',
      pctNetworkExchange: '34%',
    },
    nodes: [
      { label: 'TableScan [orders & promotions]', pctTime: 9, note: 'Only 15M input rows combined' },
      { label: 'Join [o.region = p.region]', pctTime: 91, alert: true, note: '15M input rows exploded into 4.2 BILLION output rows!' },
    ],
    question: 'TableScan took only 9% of time, yet Join consumed 91% and spilled 92 GB. What happened?',
    options: [
      'Micro-partitions were corrupted and needed RECLUSTER.',
      'Many-to-many join on low-cardinality `region` caused row explosion; add unique campaign/order keys or pre-aggregate before joining.',
      'Virtual warehouse auto-suspended mid-query.',
    ],
    correctIdx: 1,
    explanation:
      'Joining two large tables on a non-unique column (`region`) multiplies rows M x N per key. Always join on high-cardinality keys or deduplicate/pre-aggregate before joining.',
  },
];

export default function QueryProfileLab({ examCode }: { examCode: string }) {
  const [activeId, setActiveId] = useState<string>(QUERY_PROFILE_CASES[0].id);
  const [selectedOpt, setSelectedOpt] = useState<Record<string, number>>({});

  const activeCase = QUERY_PROFILE_CASES.find((c) => c.id === activeId) ?? QUERY_PROFILE_CASES[0];
  const picked = selectedOpt[activeCase.id];

  return (
    <div className="mb-8 rounded-3xl border border-[#008c7a]/25 bg-gradient-to-br from-[#ecfdf5]/70 via-white to-[#eff6ff]/70 p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f5] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#008c7a]">
            <Cpu className="h-3.5 w-3.5" /> Interactive Cloud Query Profile Lab ({examCode})
          </span>
          <h3 className="mt-2 text-xl font-semibold text-apple-text">
            Diagnose Real Warehouse Execution Plans &amp; Bottlenecks
          </h3>
          <p className="mt-0.5 text-xs text-apple-gray">
            Inspect simulated Query Profile operator trees (Spill, Pruning, Join Explosion) and diagnose the optimal fix.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUERY_PROFILE_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveId(c.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeId === c.id
                  ? 'bg-apple-text text-white'
                  : 'bg-white text-apple-gray shadow-2xs hover:text-apple-text'
              }`}
            >
              Case {idx + 1}: {c.title.split(' ')[0]} {c.title.split(' ')[1]}
            </button>
          ))}
        </div>
      </div>

      {/* SQL + Operator Telemetry */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl bg-[#0e111b] p-4 text-white">
            <div className="flex items-center justify-between text-[11px] text-white/60">
              <span>{activeCase.warehouseSize}</span>
              <span className="font-mono font-bold text-[#ff8fa3]">Elapsed: {activeCase.durationSec}</span>
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-xs text-[#7ee787]">{activeCase.sqlSnippet}</pre>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
              Operator Tree Execution Share
            </p>
            {activeCase.nodes.map((node) => (
              <div
                key={node.label}
                className={`rounded-2xl border p-3 text-xs ${
                  node.alert ? 'border-[#fca5a5] bg-[#fef2f2]' : 'border-black/[0.07] bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-bold text-apple-text">
                    {node.alert && <AlertTriangle className="h-3.5 w-3.5 text-[#dc2626]" />}
                    {node.label}
                  </span>
                  <span className="font-mono font-bold text-apple-blue">{node.pctTime}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10">
                  <div
                    className={`h-full rounded-full ${node.alert ? 'bg-[#dc2626]' : 'bg-[#008c7a]'}`}
                    style={{ width: `${node.pctTime}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-apple-gray">{node.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Metrics + Diagnostic Question */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 lg:col-span-6">
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-apple-bg/55 p-3">
              <Layers className="mx-auto h-3.5 w-3.5 text-apple-blue" />
              <p className="mt-1 font-mono font-bold text-apple-text">
                {activeCase.metrics.partitionsScanned}/{activeCase.metrics.partitionsTotal}
              </p>
              <p className="text-[10px] text-apple-gray">Partitions</p>
            </div>
            <div className="rounded-xl bg-apple-bg/55 p-3">
              <HardDrive className="mx-auto h-3.5 w-3.5 text-[#dc2626]" />
              <p className="mt-1 font-mono font-bold text-[#dc2626]">{activeCase.metrics.remoteSpillGb}</p>
              <p className="text-[10px] text-apple-gray">Remote Spill</p>
            </div>
            <div className="rounded-xl bg-apple-bg/55 p-3">
              <Database className="mx-auto h-3.5 w-3.5 text-[#d97706]" />
              <p className="mt-1 font-mono font-bold text-apple-text">{activeCase.metrics.pctNetworkExchange}</p>
              <p className="text-[10px] text-apple-gray">Network</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
              <Activity className="h-3.5 w-3.5" /> Diagnose Root Cause
            </p>
            <p className="text-xs font-semibold leading-relaxed text-apple-text sm:text-sm">
              {activeCase.question}
            </p>
            <div className="space-y-2">
              {activeCase.options.map((opt, idx) => {
                const isPicked = picked === idx;
                const isRight = idx === activeCase.correctIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedOpt((prev) => ({ ...prev, [activeCase.id]: idx }))}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      picked === undefined
                        ? 'border-black/[0.08] bg-apple-bg/35 hover:border-apple-blue/40 hover:bg-[#f0f7ff]'
                        : isRight
                          ? 'border-[#248a3d] bg-[#e8f5e9] font-semibold text-[#166534]'
                          : isPicked
                            ? 'border-[#d91b42] bg-[#ffe8ed] text-[#d91b42]'
                            : 'border-black/[0.06] bg-white text-apple-gray opacity-70'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== undefined && (
              <p className="flex items-start gap-2 rounded-xl bg-[#f0fdf4] p-3 text-xs text-[#14532d]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#248a3d]" />
                <span>{activeCase.explanation}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
