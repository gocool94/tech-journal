import type { LearnTopic, Lesson } from '../sharedPractices';
import type { LessonContentOverride } from './domainLabTypes';
import { AI_ENG_PART1 } from './labs/aiEngPart1';
import { AI_ENG_PART2 } from './labs/aiEngPart2';

const allSpecs = [...AI_ENG_PART1, ...AI_ENG_PART2].sort((a, b) => a.number - b.number);

export const AI_ENGINEERING_COURSE_CONTENT: Record<number, LessonContentOverride> = Object.fromEntries(
  allSpecs.map((spec) => [spec.number, spec.override]),
);

const lessons: Lesson[] = allSpecs.map((spec) => ({
  id: `ai-engineering-lesson-${spec.number}`,
  number: spec.number,
  title: spec.title,
  stage: spec.stage,
  duration: spec.duration,
  chapterIntro: spec.override.chapterIntro,
  summary: spec.summary,
  keyPoints: spec.keyPoints,
  codeSnippet: {
    label: spec.snippetLabel,
    code: spec.code,
  },
  practice: spec.override.practice!,
  miniQuiz: spec.override.miniQuiz,
}));

export const aiEngineeringTrack: LearnTopic = {
  slug: 'ai-engineering',
  domain: 'AI & LLMs',
  title: 'AI Engineering (Zero to Production)',
  level: 'Beginner',
  blurb:
    'Complete 24-lesson AI Engineering mastery path: LLM mechanics, prompting & JSON schemas, RAG & hybrid search, tool calling, MCP & AI agents, LoRA fine-tuning, evals, AI security, and production LLMOps.',
  outcomes: [
    'Build production LLM workflows with structured outputs, retries, and prompt engineering',
    'Architect hybrid RAG pipelines (embeddings, chunking, BM25 + RRF, citation verification)',
    'Design safe tool-calling agents, MCP servers, state memory graphs, and HITL approvals',
    'Ship fine-tuned open models, LLM-as-a-judge CI evals, guardrails, and cost routing',
  ],
  playlistId: '',
  lessons,
};
