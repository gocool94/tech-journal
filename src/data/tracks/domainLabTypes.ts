import type {
  LessonMiniQuizQuestion,
  LessonPractice,
  LessonSqlPractice,
} from '../sharedPractices';

export interface FlowStageNode {
  label: string;
  detail: string;
  example?: string;
}

export interface DomainMistakeHunt {
  prompt: string;
  badCode: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  fixCode: string;
  explanation: string;
}

export interface DomainTradeoffCard {
  antiPattern: string;
  bestPractice: string;
  interviewAnswer: string;
  productionTip: string;
}

export interface DomainDayLabMeta {
  slug: string;
  lessonNumber: number;
  chapterIntro: string;
  flowTitle: string;
  flowStages: FlowStageNode[];
  mistakeHunt: DomainMistakeHunt;
  tradeoff: DomainTradeoffCard;
}

export interface LessonContentOverride {
  chapterIntro: string;
  sqlPractice?: LessonSqlPractice;
  practice?: LessonPractice;
  miniQuiz: LessonMiniQuizQuestion[];
  lab: DomainDayLabMeta;
}

export const STRUCTURED_DOMAIN_SLUGS = new Set([
  'ai-engineering',
  'sql',
  'data-engineering',
  'snowflake',
  'gen-ai',
  'rag-systems',
  'ai-agents',
  'machine-learning',
  'mlops',
  'llms-local-finetuning',
]);
