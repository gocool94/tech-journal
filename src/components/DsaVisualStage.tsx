import type { CellState, VisualFrame } from '../lib/dsaVisualizers';

function stateClasses(state: CellState): string {
  if (state === 'active') return 'border-[#2997ff] bg-[#2997ff] text-white shadow-md scale-105';
  if (state === 'done') return 'border-[#30d158]/60 bg-[#30d158]/20 text-[#30d158]';
  if (state === 'highlight') return 'border-[#ffd60a]/60 bg-[#ffd60a]/15 text-[#ffd60a]';
  if (state === 'muted') return 'border-white/5 bg-white/[0.03] text-white/30';
  return 'border-white/15 bg-white/[0.08] text-white';
}

function svgNodeColors(state: CellState): { fill: string; stroke: string; text: string } {
  if (state === 'active') return { fill: '#2997ff', stroke: '#7bc3ff', text: '#ffffff' };
  if (state === 'done') return { fill: '#174e29', stroke: '#30d158', text: '#6ee787' };
  if (state === 'highlight') return { fill: '#4f3d0c', stroke: '#ffd60a', text: '#ffd60a' };
  if (state === 'muted') return { fill: '#1e1e24', stroke: '#32323c', text: '#6e6e73' };
  return { fill: '#23232c', stroke: '#4a4a58', text: '#ffffff' };
}

export default function DsaVisualStage({ frame }: { frame: VisualFrame }) {
  const d = frame.diagram;

  if (!d) {
    return (
      <div className="mt-4 flex flex-wrap gap-2.5">
        {frame.cells.map((cell, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div className="min-h-[16px] text-[10px] font-bold text-[#ffd60a]">
              {cell.pointers?.join('/') ?? ''}
            </div>
            <div
              className={`flex h-12 min-w-[48px] items-center justify-center rounded-xl border px-2.5 font-mono text-sm font-bold transition ${stateClasses(
                cell.state,
              )}`}
            >
              {cell.value}
            </div>
            <span className="font-mono text-[10px] text-white/50">{cell.label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (d.type === 'bars') {
    const maxAbs = Math.max(1, ...d.items.map((x) => Math.abs(x.value)));
    return (
      <div className="mt-5 flex h-36 items-end gap-2.5 px-1">
        {d.items.map((item, idx) => {
          const hPct = Math.max(18, Math.round((Math.abs(item.value) / maxAbs) * 100));
          const neg = item.value < 0;
          return (
            <div key={idx} className="flex flex-1 flex-col items-center justify-end gap-1 h-full">
              <span className="text-[10px] font-bold text-[#ffd60a]">{item.pointers?.join('/') ?? ''}</span>
              <span className="font-mono text-[11px] font-bold text-white">{item.value}</span>
              <div
                className={`w-full max-w-[46px] rounded-t-xl border transition-all ${
                  neg && item.state === 'idle'
                    ? 'border-[#ff453a]/50 bg-[#ff453a]/20'
                    : stateClasses(item.state)
                }`}
                style={{ height: `${hPct * 0.65}%` }}
              />
              <span className="font-mono text-[10px] text-white/50">{item.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (d.type === 'intervals') {
    const span = Math.max(1, d.maxVal - d.minVal);
    return (
      <div className="mt-4 space-y-2.5">
        {d.items.map((iv, idx) => {
          const leftPct = Math.round(((iv.start - d.minVal) / span) * 100);
          const widthPct = Math.max(10, Math.round(((iv.end - iv.start) / span) * 100));
          return (
            <div key={idx} className="flex items-center gap-3 text-xs">
              <span className="w-16 shrink-0 font-mono text-[11px] text-white/70">{iv.tag}</span>
              <div className="relative h-6 flex-1 rounded-full bg-white/[0.06]">
                <div
                  className={`absolute top-0.5 bottom-0.5 flex items-center justify-center rounded-full border text-[10px] font-bold transition-all ${stateClasses(
                    iv.state,
                  )}`}
                  style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                >
                  {iv.tag}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (d.type === 'tree') {
    return (
      <div className="mt-4 flex justify-center">
        <svg viewBox="0 0 320 155" className="h-44 w-full max-w-md overflow-visible">
          {d.nodes.map((node) => {
            if (node.parentId === null) return null;
            const par = d.nodes.find((p) => p.id === node.parentId);
            if (!par) return null;
            return (
              <line
                key={`e-${node.id}`}
                x1={par.x}
                y1={par.y}
                x2={node.x}
                y2={node.y}
                stroke={node.state === 'active' || node.state === 'done' ? '#30d158' : '#3a3a48'}
                strokeWidth="2.5"
              />
            );
          })}
          {d.nodes.map((node) => {
            const col = svgNodeColors(node.state);
            return (
              <g key={node.id}>
                <circle cx={node.x} cy={node.y} r="18" fill={col.fill} stroke={col.stroke} strokeWidth="2.5" />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={col.text}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {node.value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (d.type === 'graph') {
    return (
      <div className="mt-4 flex justify-center">
        <svg viewBox="0 0 310 160" className="h-44 w-full max-w-md overflow-visible">
          {d.edges.map((e, idx) => {
            const a = d.nodes.find((n) => n.id === e.from);
            const b = d.nodes.find((n) => n.id === e.to);
            if (!a || !b) return null;
            return (
              <line
                key={idx}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={e.active ? '#56ccf2' : '#3a3a48'}
                strokeWidth={e.active ? '3' : '2'}
              />
            );
          })}
          {d.nodes.map((n) => {
            const col = svgNodeColors(n.state);
            return (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="18" fill={col.fill} stroke={col.stroke} strokeWidth="2.5" />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fill={col.text}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (d.type === 'list') {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {d.nodes.map((node, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <div className="min-h-[16px] text-[10px] font-bold text-[#ffd60a]">
                {node.pointers?.join('/') ?? ''}
              </div>
              <div
                className={`flex items-center overflow-hidden rounded-xl border font-mono text-xs font-bold transition ${stateClasses(
                  node.state,
                )}`}
              >
                <span className="px-3 py-2">{node.value}</span>
                <span className="border-l border-white/15 bg-black/20 px-2 py-2 text-[10px] text-white/60">
                  next
                </span>
              </div>
            </div>
            {idx < d.nodes.length - 1 && (
              <span className="mt-4 font-mono text-base font-bold text-[#56ccf2]">
                {node.reversed ? '←' : '→'}
              </span>
            )}
          </div>
        ))}
        <span className="mt-4 font-mono text-xs text-white/45">→ None</span>
      </div>
    );
  }

  if (d.type === 'matrix') {
    const cols = d.colHeaders.length;
    return (
      <div className="mt-4 overflow-x-auto">
        <div
          className="inline-grid gap-1.5"
          style={{ gridTemplateColumns: `36px repeat(${cols}, minmax(38px, 44px))` }}
        >
          <div />
          {d.colHeaders.map((ch, idx) => (
            <div key={idx} className="text-center font-mono text-[11px] font-bold text-[#56ccf2]">
              {ch}
            </div>
          ))}
          {d.rowHeaders.map((rh, rIdx) => (
            <div key={`row-${rIdx}`} className="contents">
              <div className="flex items-center justify-center font-mono text-[11px] font-bold text-[#56ccf2]">
                {rh}
              </div>
              {d.colHeaders.map((_, cIdx) => {
                const cell = d.cells.find((x) => x.r === rIdx && x.c === cIdx);
                const st = cell?.state ?? 'idle';
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold ${stateClasses(
                      st,
                    )}`}
                  >
                    {cell?.value ?? '.'}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (d.type === 'bits') {
    return (
      <div className="mt-4 space-y-2">
        {d.rows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center gap-3">
            <span className="w-16 font-mono text-[11px] text-white/70">{row.label}</span>
            <div className="flex gap-1">
              {row.bits.map((b, bIdx) => (
                <span
                  key={bIdx}
                  className={`flex h-7 w-7 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                    b === '1'
                      ? row.state === 'highlight'
                        ? 'border-[#ffd60a] bg-[#ffd60a]/25 text-[#ffd60a]'
                        : 'border-[#2997ff] bg-[#2997ff]/30 text-white'
                      : 'border-white/10 bg-white/[0.04] text-white/40'
                  }`}
                >
                  {b}
                </span>
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-[#56ccf2]">= {row.decimal}</span>
          </div>
        ))}
      </div>
    );
  }

  // 'window' bracket mode (Sliding Window, Two Pointers, Binary Search)
  return (
    <div className="mt-4 flex flex-wrap gap-2.5">
      {d.cells.map((cell, idx) => {
        const insideWindow = idx >= d.leftIdx && idx <= d.rightIdx;
        return (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div className="min-h-[16px] text-[10px] font-bold text-[#ffd60a]">
              {cell.pointers?.join('/') ?? ''}
            </div>
            <div
              className={`flex h-12 min-w-[48px] items-center justify-center rounded-xl border px-2.5 font-mono text-sm font-bold transition ${stateClasses(
                cell.state,
              )} ${insideWindow ? 'ring-2 ring-[#56ccf2]/45' : ''}`}
            >
              {cell.value}
            </div>
            <span className="font-mono text-[10px] text-white/50">{cell.label}</span>
          </div>
        );
      })}
    </div>
  );
}
