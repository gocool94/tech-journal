import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AlgoNodeState, AlgoStep, AlgoTreeNode } from '../../data/walkthroughs/walkthroughTypes';

interface AlgorithmSceneStageProps {
  scene: AlgoStep['scene'];
  replayNonce: number;
}

function nodeColors(state: AlgoNodeState = 'idle') {
  if (state === 'found') {
    return { fill: '#e2705a', stroke: '#1d1b18', text: '#ffffff', subBg: '#1d1b18', subText: '#ffffff' };
  }
  if (state === 'lit') {
    return { fill: '#fde5dc', stroke: '#e2705a', text: '#1d1b18', subBg: '#e2705a', subText: '#ffffff' };
  }
  if (state === 'dim') {
    return { fill: '#f0ece4', stroke: '#ccc4b8', text: '#998f82', subBg: '#dfd9ce', subText: '#7c7368' };
  }
  return { fill: '#ffffff', stroke: '#1d1b18', text: '#1d1b18', subBg: '#efe9df', subText: '#4f483f' };
}

export default function AlgorithmSceneStage({ scene, replayNonce }: AlgorithmSceneStageProps) {
  const nodeMap = useMemo(() => {
    const map = new Map<string, AlgoTreeNode>();
    for (const n of scene.nodes) map.set(n.id, n);
    return map;
  }, [scene.nodes]);

  const sayNode = scene.say ? nodeMap.get(scene.say.nodeId) : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6dccd] bg-[#faf7f1] select-none">
      {/* Optional Min-Heap / Queue Strip */}
      {scene.pool && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8dfd1] bg-[#f4efe5] px-4 py-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6a6054]">
            {scene.pool.label}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {scene.pool.items.map((item) => (
              <motion.span
                key={item.id}
                layout
                className={`rounded-lg border px-2.5 py-0.5 font-mono text-xs font-bold ${
                  item.active
                    ? 'border-[#e2705a] bg-[#e2705a] text-white shadow-xs'
                    : 'border-[#d6ccbc] bg-white text-[#1d1b18]'
                }`}
              >
                {item.text}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      <svg
        key={replayNonce}
        viewBox="0 0 540 285"
        className="h-[285px] w-full sm:h-[330px]"
        aria-label="Interactive algorithm tree diagram"
      >
        <defs>
          <pattern id="tj-algo-grid" width="44" height="22" patternUnits="userSpaceOnUse">
            <path d="M0 11 L22 0 L44 11 L22 22 Z" fill="none" stroke="#ece4d6" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="540" height="285" fill="url(#tj-algo-grid)" />

        {/* Edges */}
        {scene.edges.map((e) => {
          const from = nodeMap.get(e.from);
          const to = nodeMap.get(e.to);
          if (!from || !to) return null;
          const isWalk = e.state === 'walk';
          const isLit = e.state === 'lit';
          const isDim = e.state === 'dim';
          const mx = (from.x + to.x) / 2;
          const my = (from.y + to.y) / 2;

          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.path
                initial={{ opacity: 0 }}
                animate={{
                  d: `M${from.x},${from.y} L${to.x},${to.y}`,
                  opacity: isDim ? 0.35 : 1,
                }}
                transition={{ duration: 0.3 }}
                fill="none"
                stroke={isWalk ? '#e2705a' : isLit ? '#1d1b18' : '#b7ada0'}
                strokeWidth={isWalk ? 3.4 : isLit ? 2.4 : 1.8}
                strokeDasharray={isWalk ? '6 4' : undefined}
              />
              {e.label !== undefined && (
                <g transform={`translate(${mx}, ${my})`}>
                  <circle
                    cx="0"
                    cy="0"
                    r="10"
                    fill={isWalk ? '#e2705a' : '#ffffff'}
                    stroke={isWalk ? '#1d1b18' : isDim ? '#d4cbbd' : '#1d1b18'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill={isWalk ? '#ffffff' : isDim ? '#998f82' : '#1d1b18'}
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    {e.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {scene.nodes.map((node) => {
          const col = nodeColors(node.state);
          return (
            <motion.g
              key={node.id}
              initial={false}
              animate={{ x: node.x, y: node.y, opacity: node.state === 'dim' ? 0.65 : 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            >
              {/* Tactile isometric drop shadow */}
              <circle cx="2" cy="4" r="21" fill="#1d1b18" fillOpacity="0.14" />
              <circle
                cx="0"
                cy="0"
                r="21"
                fill={col.fill}
                stroke={col.stroke}
                strokeWidth={node.state === 'found' || node.state === 'lit' ? 2.4 : 1.8}
              />
              <text
                x="0"
                y={node.sub ? '-1' : '5'}
                textAnchor="middle"
                fill={col.text}
                fontSize="14"
                fontWeight="800"
                fontFamily="system-ui, sans-serif"
              >
                {node.label}
              </text>
              {node.sub && (
                <g transform="translate(0, 12)">
                  <rect x="-15" y="-6.5" width="30" height="13" rx="6.5" fill={col.subBg} />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill={col.subText}
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {node.sub}
                  </text>
                </g>
              )}
            </motion.g>
          );
        })}

        {/* Floating Speech Bubble Callout */}
        <AnimatePresence>
          {sayNode && scene.say && (
            <motion.g
              key={`${scene.say.nodeId}-${scene.say.text}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transform={`translate(${sayNode.x}, ${Math.max(24, sayNode.y - 38)})`}
            >
              <rect
                x="-46"
                y="-15"
                width="92"
                height="24"
                rx="12"
                fill="#1d1b18"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <path d="M-5,9 L0,15 L5,9 Z" fill="#1d1b18" />
              <text
                x="0"
                y="0.5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                {scene.say.text}
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}
