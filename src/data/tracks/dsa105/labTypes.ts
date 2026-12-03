export type VisualKind =
  | 'two-pointers'
  | 'sliding-window'
  | 'binary-search'
  | 'prefix-sum'
  | 'kadane'
  | 'sorting'
  | 'hash-map'
  | 'stack'
  | 'monotonic-stack'
  | 'queue-bfs'
  | 'heap'
  | 'linked-list'
  | 'tree-dfs'
  | 'dp-1d'
  | 'dp-2d'
  | 'backtrack'
  | 'greedy-intervals'
  | 'bit-ops';

export interface DsaDayLabMeta {
  day: number;
  visualKind: VisualKind;
  defaultInput: string;
  constraints: string;
  patternDetector: {
    question: string;
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    targetComplexity: string;
    invariant: string;
  };
  bugHunt: {
    title: string;
    buggyCode: string;
    bugLine: number;
    hint: string;
    fixSummary: string;
  };
  parsons: {
    prompt: string;
    orderedLines: string[];
  };
  tradeoffs: {
    bruteForce: string;
    optimal: string;
    edgeCases: string[];
    interviewScript: string;
  };
  productionUseCase: {
    system: string;
    detail: string;
  };
}
