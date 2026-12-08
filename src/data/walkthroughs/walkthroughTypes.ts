export type WalkthroughChapterKind =
  | 'problem'
  | 'technique'
  | 'insight'
  | 'solution'
  | 'step'
  | 'result'
  | 'decoding';

export interface WalkthroughCallout {
  kind: 'insight' | 'tip' | 'warn';
  text: string;
}

/* ------------------------------------------------------------
 * System Design (2.5D Isometric Architecture + Flow Simulator)
 * ------------------------------------------------------------ */

export type SystemEntityKind =
  | 'crowd'
  | 'server'
  | 'balancer'
  | 'db'
  | 'cache'
  | 'cdn'
  | 'queue'
  | 'zone';

export interface SystemEntity {
  id: string;
  kind: SystemEntityKind;
  /** Isometric grid coordinates */
  x: number;
  y: number;
  /** Optional width/depth in grid units for zones */
  w?: number;
  d?: number;
  label: string;
  sub?: string;
  tone?: 'blue' | 'orange' | 'violet' | 'green' | 'teal' | 'amber' | 'slate';
  /** 0..1 CPU utilization indicator */
  cpu?: number;
  /** Highlights entity as hot/overloaded */
  heat?: boolean;
  /** Marks entity as offline/down */
  dead?: boolean;
  tag?: { text: string; tone: 'info' | 'warn' | 'bad' | 'good' };
}

export interface SystemLink {
  id: string;
  from: string;
  to: string;
  /** Fraction of traffic failing along this link (0..1) */
  fail?: number;
  dashed?: boolean;
  label?: string;
}

export interface SystemFlow {
  /** Ordered sequence of link IDs */
  links: string[];
  /** Relative particle speed & density */
  rate: number;
  kind?: 'req' | 'push' | 'cache';
}

export interface SystemFormulaCard {
  title: string;
  lines: string[];
}

export interface SystemMetricSpec {
  key: string;
  label: string;
  icon: 'users' | 'activity' | 'trendingUp' | 'server' | 'database' | 'gauge' | 'shield';
}

export interface SystemMetricValue {
  value: string | number;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}

export interface SystemStep {
  short: string;
  chapter: WalkthroughChapterKind;
  title: string;
  body: string[];
  callout?: WalkthroughCallout;
  changes?: string[];
  metrics?: Record<string, SystemMetricValue>;
  scene: {
    entities: SystemEntity[];
    links: SystemLink[];
    flows: SystemFlow[];
    formulaCard?: SystemFormulaCard;
  };
}

export interface SystemWalkthrough {
  mode: 'system';
  id: string;
  title: string;
  subtitle: string;
  metrics: SystemMetricSpec[];
  legend?: ('req' | 'fail' | 'cache' | 'push')[];
  goals: { text: string; step: number }[];
  steps: SystemStep[];
}

/* ------------------------------------------------------------
 * Algorithm (Tree/Graph Step-by-Step + Code Sync + Facts Table)
 * ------------------------------------------------------------ */

export type AlgoNodeState = 'idle' | 'lit' | 'found' | 'dim';
export type AlgoEdgeState = 'idle' | 'lit' | 'walk' | 'dim';

export interface AlgoTreeNode {
  id: string;
  label: string;
  sub?: string;
  /** Normalized SVG coordinates inside 520x300 viewBox */
  x: number;
  y: number;
  state?: AlgoNodeState;
  badge?: string;
}

export interface AlgoTreeEdge {
  from: string;
  to: string;
  label?: string;
  state?: AlgoEdgeState;
}

export interface AlgoFactChip {
  text: string;
  tone?: 'neutral' | 'accent' | 'best' | 'quiet';
}

export interface AlgoFactRow {
  label: string;
  detail?: string;
  value?: string | number;
  chips?: AlgoFactChip[];
  active?: boolean;
}

export interface AlgoStep {
  short: string;
  chapter: WalkthroughChapterKind;
  title: string;
  body: string[];
  callout?: WalkthroughCallout;
  /** 1-indexed line numbers highlighted in the pseudocode card */
  lines?: number[];
  facts?: {
    rows: AlgoFactRow[];
    note?: string;
  };
  scene: {
    nodes: AlgoTreeNode[];
    edges: AlgoTreeEdge[];
    say?: { nodeId: string; text: string };
    pool?: {
      label: string;
      items: { id: string; text: string; active?: boolean }[];
    };
  };
}

export interface AlgorithmWalkthrough {
  mode: 'algorithm';
  id: string;
  title: string;
  subtitle: string;
  pseudocode: {
    title: string;
    code: string;
  };
  factsTitle: string;
  steps: AlgoStep[];
}

export type LessonWalkthrough = SystemWalkthrough | AlgorithmWalkthrough;
