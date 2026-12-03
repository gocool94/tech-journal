import type { LearnTopic, Lesson } from '../sharedPractices';
import type { LessonContentOverride } from './domainLabTypes';
import { AI_ENG_PART1 } from './labs/aiEngPart1';
import { AI_ENG_PART2 } from './labs/aiEngPart2';
import { AI_ENG_PROJECTS } from './labs/aiEngProjects';

const allSpecs = [...AI_ENG_PART1, ...AI_ENG_PART2].sort((a, b) => a.number - b.number);

export const AI_ENGINEERING_COURSE_CONTENT: Record<number, LessonContentOverride> = Object.fromEntries(
  allSpecs.map((spec) => [spec.number, spec.override]),
);

const STAGE_LABEL_MAP: Record<string, string> = {
  '1. Foundations & LLM Mechanics': '1. Basic · LLM Foundations & Prompting',
  '2. RAG & Knowledge Systems': '2. Intermediate · RAG & Knowledge Systems',
  '3. Tools, MCP & AI Agents': '3. Intermediate+ · Tools, MCP & AI Agents',
  '4. Fine-Tuning & Open Models': '4. Advanced · Fine-Tuning & Open Models',
  '5. Evals, Guardrails & Production': '5. Production · Evals, Security & Capstone',
};

const lessons: Lesson[] = allSpecs.map((spec) => ({
  id: `ai-engineering-lesson-${spec.number}`,
  number: spec.number,
  title: spec.title,
  stage: STAGE_LABEL_MAP[spec.stage] ?? spec.stage,
  duration: spec.duration,
  chapterIntro: spec.override.chapterIntro,
  summary: spec.summary,
  keyPoints: spec.keyPoints,
  codeSnippet: {
    label: spec.snippetLabel,
    code: spec.code,
  },
  practice: spec.override.practice!,
  project: AI_ENG_PROJECTS[spec.number],
  miniQuiz: spec.override.miniQuiz,
}));

export const aiEngineeringTrack: LearnTopic = {
  slug: 'ai-engineering',
  domain: 'AI & LLMs',
  title: 'AI Engineering (Basic to Advanced + Projects)',
  level: 'Beginner',
  blurb:
    'Complete 24-lesson Basic-to-Advanced AI Engineering track featuring 5 real build projects: Structured Triage Bot, Hybrid RAG Engine, MCP Agent, QLoRA/vLLM Pipeline, and Production AI Copilot Capstone.',
  outcomes: [
    'Start from Basic LLM tokens, retries, delimited prompts, and strict JSON output schemas (Project 1)',
    'Build Intermediate Hybrid RAG pipelines with chunking, BM25 + RRF fusion, and citation verification (Project 2)',
    'Architect MCP servers, memory compaction, ReAct loops, and HITL agent guardrails (Project 3)',
    'Master Advanced QLoRA fine-tuning, DPO alignment, vLLM serving, evals, security, and ship a Copilot Capstone (Projects 4 & 5)',
  ],
  playlistId: '',
  lessons,
};
