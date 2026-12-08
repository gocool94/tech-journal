import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { SystemEntity, SystemFormulaCard, SystemLink, SystemStep } from '../../data/walkthroughs/walkthroughTypes';

interface IsometricSystemStageProps {
  scene: SystemStep['scene'];
  paused: boolean;
  replayNonce: number;
  legend?: ('req' | 'fail' | 'cache' | 'push')[];
  panOffset: { x: number; y: number };
  onPanChange: (next: { x: number; y: number }) => void;
}

const ORIGIN_X = 335;
const ORIGIN_Y = 185;
const ISO_X = 34;
const ISO_Y = 17;

function project(gx: number, gy: number, gz = 0): [number, number] {
  return [ORIGIN_X + (gx - gy) * ISO_X, ORIGIN_Y + (gx + gy) * ISO_Y - gz];
}

const TONE_PALETTE: Record<
  NonNullable<SystemEntity['tone']>,
  { top: string; left: string; right: string; accent: string }
> = {
  blue: { top: '#dce9fa', left: '#9cc0ec', right: '#78a3db', accent: '#2563eb' },
  orange: { top: '#fde3c8', left: '#f6bc80', right: '#e29953', accent: '#d97706' },
  violet: { top: '#ebe4f7', left: '#cbbbe7', right: '#ac97d4', accent: '#7c3aed' },
  green: { top: '#dcf5e4', left: '#9ee0b5', right: '#6dc48c', accent: '#16a34a' },
  teal: { top: '#d6f4f0', left: '#8dd9cf', right: '#5bbcb0', accent: '#0d9488' },
  amber: { top: '#fef0c7', left: '#fcd36a', right: '#e5b23e', accent: '#b45309' },
  slate: { top: '#eceae4', left: '#d4d0c7', right: '#b7b2a6', accent: '#57534e' },
};

function prismFaces(gx: number, gy: number, w: number, d: number, h: number) {
  const hw = w / 2;
  const hd = d / 2;
  const p000 = project(gx - hw, gy - hd, 0);
  const p100 = project(gx + hw, gy - hd, 0);
  const p110 = project(gx + hw, gy + hd, 0);
  const p010 = project(gx - hw, gy + hd, 0);

  const p001 = project(gx - hw, gy - hd, h);
  const p101 = project(gx + hw, gy - hd, h);
  const p111 = project(gx + hw, gy + hd, h);
  const p011 = project(gx - hw, gy + hd, h);

  return {
    top: `M${p001[0]},${p001[1]} L${p101[0]},${p101[1]} L${p111[0]},${p111[1]} L${p011[0]},${p011[1]} Z`,
    left: `M${p011[0]},${p011[1]} L${p111[0]},${p111[1]} L${p110[0]},${p110[1]} L${p010[0]},${p010[1]} Z`,
    right: `M${p101[0]},${p101[1]} L${p111[0]},${p111[1]} L${p110[0]},${p110[1]} L${p100[0]},${p100[1]} Z`,
    centerTop: project(gx, gy, h),
    baseCenter: project(gx, gy, 0),
  };
}

function renderFormulaLine(line: string, idx: number) {
  if (line.trim().startsWith('#')) {
    return (
      <div key={idx} className="font-mono text-[11px] text-[#8a8175]">
        {line}
      </div>
    );
  }
  const parts = line.split('**');
  return (
    <div key={idx} className="font-mono text-[11.5px] leading-relaxed text-[#2c2720]">
      {parts.map((part, pIdx) =>
        pIdx % 2 === 1 ? (
          <strong key={pIdx} className="font-bold text-[#1d1b18] underline decoration-[#e2705a]/45 decoration-2 underline-offset-2">
            {part}
          </strong>
        ) : (
          <span key={pIdx}>{part}</span>
        ),
      )}
    </div>
  );
}

function FormulaOverlay({ card }: { card: SystemFormulaCard }) {
  return (
    <motion.div
      key={card.title}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="pointer-events-auto rounded-2xl border border-[#d9cfc1] bg-[#fffdf9]/95 px-4 py-3 shadow-md backdrop-blur-sm"
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#b45309]">{card.title}</p>
      <div className="mt-1.5 space-y-0.5">{card.lines.map(renderFormulaLine)}</div>
    </motion.div>
  );
}

export default function IsometricSystemStage({
  scene,
  paused,
  replayNonce,
  legend,
  panOffset,
  onPanChange,
}: IsometricSystemStageProps) {
  const [phase, setPhase] = useState(0);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    setPhase(0);
  }, [replayNonce, scene]);

  useEffect(() => {
    if (paused || scene.flows.length === 0) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.45) % 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, scene.flows.length]);

  const entityMap = useMemo(() => {
    const map = new Map<string, SystemEntity>();
    for (const e of scene.entities) map.set(e.id, e);
    return map;
  }, [scene.entities]);

  const linkMap = useMemo(() => {
    const map = new Map<string, SystemLink>();
    for (const l of scene.links) map.set(l.id, l);
    return map;
  }, [scene.links]);

  const zones = useMemo(() => scene.entities.filter((e) => e.kind === 'zone'), [scene.entities]);
  const sortedEntities = useMemo(
    () =>
      scene.entities
        .filter((e) => e.kind !== 'zone')
        .sort((a, b) => a.x + a.y - (b.x + b.y)),
    [scene.entities],
  );

  // Compute animated particle positions along flow link chains
  const particles = useMemo(() => {
    const dots: { key: string; x: number; y: number; color: string; failed: boolean }[] = [];
    scene.flows.forEach((flow, fIdx) => {
      const validLinks = flow.links.map((id) => linkMap.get(id)).filter((l): l is SystemLink => Boolean(l));
      if (validLinks.length === 0) return;

      const count = Math.max(2, Math.round(flow.rate * 1.4));
      for (let i = 0; i < count; i++) {
        const raw = (phase * (0.55 + flow.rate * 0.14) + i / count + fIdx * 0.23) % 1;
        const scaled = raw * validLinks.length;
        const segIdx = Math.min(validLinks.length - 1, Math.floor(scaled));
        const segT = scaled - segIdx;
        const lnk = validLinks[segIdx];
        const from = entityMap.get(lnk.from);
        const to = entityMap.get(lnk.to);
        if (!from || !to) continue;

        const [x1, y1] = project(from.x, from.y, 14);
        const [x2, y2] = project(to.x, to.y, 14);

        const isFailed = Boolean(lnk.fail && ((i + fIdx) % 10) / 10 < lnk.fail);
        const effectiveT = isFailed ? Math.min(segT, 0.72) : segT;
        const x = x1 + (x2 - x1) * effectiveT;
        const y = y1 + (y2 - y1) * effectiveT;

        const color = isFailed
          ? '#ef4444'
          : flow.kind === 'push'
            ? '#0d9488'
            : flow.kind === 'cache'
              ? '#16a34a'
              : '#2563eb';

        dots.push({ key: `${fIdx}-${i}`, x, y, color, failed: isFailed });
      }
    });
    return dots;
  }, [entityMap, linkMap, phase, scene.flows]);

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-2xl border border-[#e6dccd] bg-[#faf3e9] select-none"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          origX: panOffset.x,
          origY: panOffset.y,
        };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        onPanChange({
          x: Math.max(-120, Math.min(120, dragRef.current.origX + dx)),
          y: Math.max(-90, Math.min(90, dragRef.current.origY + dy)),
        });
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
    >
      <svg
        viewBox="0 0 700 375"
        className="h-[300px] w-full cursor-grab active:cursor-grabbing sm:h-[360px]"
        aria-label="Interactive system architecture diagram"
      >
        <defs>
          <pattern id="tj-iso-grid" width="48" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 L24 0 L48 12 L24 24 Z" fill="none" stroke="#e6dccb" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="700" height="375" fill="url(#tj-iso-grid)" />

        <g transform={`translate(${panOffset.x}, ${panOffset.y})`}>
          {/* Tier Zones */}
          {zones.map((z) => {
            const w = z.w ?? 3;
            const d = z.d ?? 3;
            const hw = w / 2;
            const hd = d / 2;
            const p0 = project(z.x - hw, z.y - hd, 0);
            const p1 = project(z.x + hw, z.y - hd, 0);
            const p2 = project(z.x + hw, z.y + hd, 0);
            const p3 = project(z.x - hw, z.y + hd, 0);
            const pal = TONE_PALETTE[z.tone ?? 'blue'];
            return (
              <g key={z.id}>
                <polygon
                  points={`${p0[0]},${p0[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`}
                  fill={pal.top}
                  fillOpacity="0.45"
                  stroke={pal.accent}
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text
                  x={p0[0] + 6}
                  y={p0[1] - 6}
                  fill={pal.accent}
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="0.06em"
                >
                  {z.label}
                </text>
              </g>
            );
          })}

          {/* Links */}
          {scene.links.map((lnk) => {
            const from = entityMap.get(lnk.from);
            const to = entityMap.get(lnk.to);
            if (!from || !to) return null;
            const [x1, y1] = project(from.x, from.y, 14);
            const [x2, y2] = project(to.x, to.y, 14);
            return (
              <g key={lnk.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={lnk.fail ? '#fca5a5' : '#cfc4b2'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={lnk.dashed ? '5 5' : undefined}
                />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={lnk.fail ? '#ef4444' : '#857b6d'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={lnk.dashed ? '5 5' : undefined}
                />
              </g>
            );
          })}

          {/* Animated Request Particles */}
          {particles.map((pt) => (
            <g key={pt.key}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.failed ? 4.5 : 3.8}
                fill={pt.color}
                stroke="#ffffff"
                strokeWidth="1.2"
              />
              {pt.failed && (
                <circle cx={pt.x} cy={pt.y} r="7.5" fill="none" stroke="#ef4444" strokeOpacity="0.45" strokeWidth="1.2" />
              )}
            </g>
          ))}

          {/* Isometric Entities */}
          {sortedEntities.map((ent) => {
            const pal = ent.dead
              ? { top: '#e5e5e5', left: '#c4c4c4', right: '#a3a3a3', accent: '#dc2626' }
              : ent.heat
                ? { top: '#fee2e2', left: '#fca5a5', right: '#ef4444', accent: '#dc2626' }
                : TONE_PALETTE[ent.tone ?? 'blue'];

            if (ent.kind === 'crowd') {
              const [cx, cy] = project(ent.x, ent.y, 0);
              const offsets = [
                [-14, -6],
                [0, -12],
                [14, -4],
                [-6, 6],
                [10, 7],
              ];
              return (
                <motion.g
                  key={ent.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <ellipse cx={cx} cy={cy + 8} rx="28" ry="13" fill="#e5dac8" />
                  {offsets.map(([ox, oy], idx) => (
                    <g key={idx} transform={`translate(${cx + ox}, ${cy + oy})`}>
                      <circle cx="0" cy="-10" r="4.2" fill="#fcd4ad" stroke="#1d1b18" strokeWidth="1.5" />
                      <path d="M-5,2 C-5,-5 5,-5 5,2 Z" fill="#64748b" stroke="#1d1b18" strokeWidth="1.5" />
                    </g>
                  ))}
                  <text x={cx} y={cy + 27} textAnchor="middle" fill="#1d1b18" fontSize="11" fontWeight="700">
                    {ent.label}
                  </text>
                  {ent.sub && (
                    <text x={cx} y={cy + 39} textAnchor="middle" fill="#6b6359" fontSize="9.5" fontFamily="monospace">
                      {ent.sub}
                    </text>
                  )}
                </motion.g>
              );
            }

            if (ent.kind === 'db') {
              const [cx, cy] = project(ent.x, ent.y, 0);
              const h = 28;
              const rx = 24;
              const ry = 10.5;
              return (
                <motion.g
                  key={ent.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32 }}
                >
                  <ellipse cx={cx} cy={cy + 4} rx={rx + 3} ry={ry + 2} fill="#000000" fillOpacity="0.08" />
                  <path
                    d={`M${cx - rx},${cy - h} L${cx - rx},${cy} A${rx},${ry} 0 0,0 ${cx + rx},${cy} L${cx + rx},${cy - h} Z`}
                    fill={pal.left}
                    stroke="#1d1b18"
                    strokeWidth="1.8"
                  />
                  <path
                    d={`M${cx - rx},${cy - h * 0.5} A${rx},${ry} 0 0,0 ${cx + rx},${cy - h * 0.5}`}
                    fill="none"
                    stroke="#1d1b18"
                    strokeOpacity="0.28"
                    strokeWidth="1.3"
                  />
                  <ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill={pal.top} stroke="#1d1b18" strokeWidth="1.8" />
                  <text x={cx} y={cy + 25} textAnchor="middle" fill="#1d1b18" fontSize="11" fontWeight="700">
                    {ent.label}
                  </text>
                  {ent.sub && (
                    <text x={cx} y={cy + 37} textAnchor="middle" fill="#6b6359" fontSize="9.5" fontFamily="monospace">
                      {ent.sub}
                    </text>
                  )}
                  {ent.tag && (
                    <g transform={`translate(${cx}, ${cy - h - 20})`}>
                      <rect x="-26" y="-10" width="52" height="17" rx="8.5" fill="#1d1b18" />
                      <text x="0" y="2" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
                        {ent.tag.text}
                      </text>
                    </g>
                  )}
                </motion.g>
              );
            }

            // Default isometric block: server / balancer / cache / cdn
            const size = ent.kind === 'balancer' ? 1.35 : 1.15;
            const height = ent.kind === 'balancer' ? 24 : 28;
            const faces = prismFaces(ent.x, ent.y, size, size, height);
            const [cx, cy] = faces.baseCenter;
            const [tx, ty] = faces.centerTop;
            const cpuPct = ent.cpu ?? 0;

            return (
              <motion.g
                key={ent.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {ent.heat && (
                  <ellipse
                    cx={cx}
                    cy={cy + 2}
                    rx="34"
                    ry="17"
                    fill="#ef4444"
                    fillOpacity="0.18"
                    stroke="#ef4444"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                )}
                <path d={faces.left} fill={pal.left} stroke="#1d1b18" strokeWidth="1.7" strokeLinejoin="round" />
                <path d={faces.right} fill={pal.right} stroke="#1d1b18" strokeWidth="1.7" strokeLinejoin="round" />
                <path d={faces.top} fill={pal.top} stroke="#1d1b18" strokeWidth="1.7" strokeLinejoin="round" />

                {/* Top glyph / indicator */}
                {ent.kind === 'balancer' && (
                  <path
                    d={`M${tx - 8},${ty} L${tx},${ty - 4} L${tx + 8},${ty} L${tx},${ty + 4} Z`}
                    fill={pal.accent}
                  />
                )}
                {ent.kind === 'cache' && (
                  <circle cx={tx} cy={ty} r="5" fill={pal.accent} />
                )}
                {ent.kind === 'cdn' && (
                  <circle cx={tx} cy={ty} r="6.5" fill="none" stroke={pal.accent} strokeWidth="1.8" />
                )}

                {/* CPU mini-bar on right face */}
                {cpuPct > 0 && !ent.dead && (
                  <g transform={`translate(${cx - 14}, ${cy + 14})`}>
                    <rect x="0" y="0" width="28" height="4" rx="2" fill="#e5ded3" stroke="#1d1b18" strokeWidth="0.8" />
                    <rect
                      x="0.5"
                      y="0.5"
                      width={Math.max(2, Math.min(27, 27 * cpuPct))}
                      height="3"
                      rx="1.5"
                      fill={cpuPct >= 0.9 ? '#ef4444' : cpuPct >= 0.7 ? '#f59e0b' : '#22c55e'}
                    />
                  </g>
                )}

                {/* Floating Tag */}
                {ent.tag && (
                  <g transform={`translate(${tx}, ${ty - 20})`}>
                    <rect
                      x="-29"
                      y="-10"
                      width="58"
                      height="17"
                      rx="8.5"
                      fill={
                        ent.tag.tone === 'bad'
                          ? '#dc2626'
                          : ent.tag.tone === 'warn'
                            ? '#d97706'
                            : ent.tag.tone === 'good'
                              ? '#16a34a'
                              : '#1d1b18'
                      }
                    />
                    <text x="0" y="2" textAnchor="middle" fill="#ffffff" fontSize="8.8" fontWeight="700">
                      {ent.tag.text}
                    </text>
                  </g>
                )}

                {/* Labels */}
                <text x={cx} y={cy + (cpuPct > 0 && !ent.dead ? 31 : 22)} textAnchor="middle" fill="#1d1b18" fontSize="11" fontWeight="700">
                  {ent.label}
                </text>
                {ent.sub && (
                  <text
                    x={cx}
                    y={cy + (cpuPct > 0 && !ent.dead ? 43 : 34)}
                    textAnchor="middle"
                    fill="#6b6359"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {ent.sub}
                  </text>
                )}
              </motion.g>
            );
          })}
        </g>
      </svg>

      {/* Bottom Legend + In-Canvas Formula Card */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#e8dfd1] bg-[#f6ede1]/80 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#5f574e]">
          {(!legend || legend.includes('req')) && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2563eb]" />
              Requests
            </span>
          )}
          {legend?.includes('fail') && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
              Dropped / Errors
            </span>
          )}
          {legend?.includes('push') && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0d9488]" />
              CDN / Edge Push
            </span>
          )}
          <span className="hidden text-[#8b8175] sm:inline">· Drag diagram to pan</span>
        </div>

        {scene.formulaCard && <FormulaOverlay card={scene.formulaCard} />}
      </div>
    </div>
  );
}
