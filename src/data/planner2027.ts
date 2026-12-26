import type { LearnTopic } from './learning';
import { problems, type Problem, type StudySheetId } from './problems';
import { CERTIFICATIONS, type CertConfig } from './certifications';
import type { CompanyId } from './companyPrep';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export type PlannerAmbition =
  | 'maang-swe'
  | 'data-architect'
  | 'ai-builder'
  | 'backend-scale'
  | 'cloud-devops';

export type PlannerRole =
  | 'sde'
  | 'data-engineer'
  | 'ai-ml-engineer'
  | 'backend-engineer'
  | 'cloud-devops-engineer'
  | 'analytics-engineer';

export type PlannerLevel = 'beginner' | 'intermediate' | 'senior';

export interface Planner2027Profile {
  ambition: PlannerAmbition;
  role: PlannerRole;
  level: PlannerLevel;
  hoursPerWeek: 5 | 10 | 15;
  targetQuarter: 'Q1 2027' | 'Q2 2027' | 'Q3 2027' | 'Q4 2027';
  primaryFocus?: string;
  updatedAt: string;
}

export const AMBITION_OPTIONS: Array<{
  id: PlannerAmbition;
  label: string;
  tagline: string;
}> = [
  {
    id: 'maang-swe',
    label: 'MAANG / Top Tech Software Engineer',
    tagline: 'Google, Meta, Amazon, Microsoft · DSA, System Design & Coding Bar',
  },
  {
    id: 'data-architect',
    label: 'Data & Lakehouse Architect',
    tagline: 'Snowflake, Databricks, Spark, Streaming & Petabyte Warehousing',
  },
  {
    id: 'ai-builder',
    label: 'AI & LLM Systems Builder',
    tagline: 'OpenAI / Anthropic Stack · RAG, Agents, Fine-Tuning & Evals',
  },
  {
    id: 'backend-scale',
    label: 'Backend & Distributed Systems Engineer',
    tagline: 'Stripe, Uber, Netflix · High-Throughput APIs, Consensus & Scale',
  },
  {
    id: 'cloud-devops',
    label: 'Cloud, Kubernetes & Platform Engineer',
    tagline: 'AWS / GCP, Containers, Terraform IaC & Production Reliability',
  },
];

export const ROLE_OPTIONS: Array<{
  id: PlannerRole;
  label: string;
  summary: string;
}> = [
  { id: 'sde', label: 'Software Development Engineer (SDE / SWE)', summary: 'Algorithms, HLD, OOP LLD & Production Code' },
  { id: 'data-engineer', label: 'Data Engineer', summary: 'SQL Mastery, CDC Pipelines, Spark, Kafka & Iceberg' },
  { id: 'ai-ml-engineer', label: 'AI / ML Systems Engineer', summary: 'LLMs, Hybrid RAG, Agents, Vector DBs & MLOps' },
  { id: 'backend-engineer', label: 'Backend & Distributed Engineer', summary: 'FastAPI, Rate Limiters, Caches, SQL & Microservices' },
  { id: 'cloud-devops-engineer', label: 'Cloud / Platform / DevOps Engineer', summary: 'Linux, Docker, Kubernetes, Terraform & Cloud Security' },
  { id: 'analytics-engineer', label: 'Analytics Engineer / BI Architect', summary: 'dbt, SQL Windows, Dimensional Modeling & Warehousing' },
];

export const LEVEL_OPTIONS: Array<{ id: PlannerLevel; label: string; hint: string }> = [
  { id: 'beginner', label: 'College Student / Building from Basics', hint: 'Start with syntax fundamentals & guided warmups' },
  { id: 'intermediate', label: '0–3 Years Exp / Leveling Up', hint: 'Focus on patterns, projects & real interview depth' },
  { id: 'senior', label: 'Senior / Targeting L5+ & Architecture', hint: 'Prioritize HLD tradeoffs, LLD & hard problem drills' },
];

const STORAGE_KEY_PREFIX = 'tj:planner-2027:v1';

function storageKey(userId?: string | null): string {
  return userId ? `${STORAGE_KEY_PREFIX}:${userId}` : `${STORAGE_KEY_PREFIX}:guest`;
}

export function loadPlannerProfile(userId?: string | null): Planner2027Profile | null {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Planner2027Profile>;
    if (parsed.ambition && parsed.role && parsed.level) {
      return {
        ambition: parsed.ambition,
        role: parsed.role,
        level: parsed.level,
        hoursPerWeek: parsed.hoursPerWeek ?? 10,
        targetQuarter: parsed.targetQuarter ?? 'Q2 2027',
        primaryFocus: parsed.primaryFocus,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePlannerProfile(profile: Planner2027Profile, userId?: string | null): void {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
  saveCloudWorkspaceSlice('planner2027', profile);
}

export interface Curated2027Plan {
  headline: string;
  subheadline: string;
  estimatedWeeks: number;
  courses: LearnTopic[];
  roadmapId: string;
  roadmapTitle: string;
  companyId: CompanyId;
  companyLabel: string;
  studySheet: { id: StudySheetId; name: string } | null;
  practiceTrackUrl: string;
  practiceProblems: Problem[];
  certifications: CertConfig[];
  milestones: string[];
}

const ROLE_COURSE_SLUGS: Record<PlannerRole, string[]> = {
  sde: ['python', 'python-dsa-105', 'system-design', 'sql', 'git-github', 'rust', 'interview'],
  'data-engineer': ['sql', 'python', 'data-engineering', 'pyspark', 'kafka', 'airflow', 'snowflake', 'iceberg-lakehouse', 'dbt', 'data-modeling'],
  'ai-ml-engineer': ['python', 'ai-engineering', 'rag-systems', 'ai-agents', 'llms-local-finetuning', 'mlops', 'machine-learning', 'gen-ai', 'fastapi-backend'],
  'backend-engineer': ['python', 'rust', 'fastapi-backend', 'system-design', 'sql', 'kafka', 'docker-containers', 'python-dsa-105', 'interview'],
  'cloud-devops-engineer': ['linux', 'git-github', 'docker-containers', 'kubernetes', 'terraform-iac', 'cloud', 'system-design', 'python'],
  'analytics-engineer': ['sql', 'data-modeling', 'dbt', 'snowflake', 'duckdb-polars', 'pandas-numpy', 'data-quality', 'power-bi'],
};

const AMBITION_EXTRAS: Record<PlannerAmbition, { companyId: CompanyId; companyLabel: string; roadmapId: string; certSlugs: string[] }> = {
  'maang-swe': {
    companyId: 'google',
    companyLabel: 'Google · Meta · Amazon Prep',
    roadmapId: 'google',
    certSlugs: ['aws-saa-c03', 'cncf-ckad'],
  },
  'data-architect': {
    companyId: 'snowflake-databricks',
    companyLabel: 'Snowflake & Databricks Prep',
    roadmapId: 'data-engineering',
    certSlugs: ['snowflake-core-cof-c03', 'databricks-de-associate'],
  },
  'ai-builder': {
    companyId: 'ai-labs',
    companyLabel: 'OpenAI & Anthropic Systems Prep',
    roadmapId: 'gen-ai-engineering',
    certSlugs: ['databricks-genai-associate', 'aws-aif-c01'],
  },
  'backend-scale': {
    companyId: 'uber',
    companyLabel: 'Uber & Stripe Backend Prep',
    roadmapId: 'backend-engineering',
    certSlugs: ['aws-saa-c03', 'cncf-ckad'],
  },
  'cloud-devops': {
    companyId: 'amazon',
    companyLabel: 'Amazon & Cloud Infra Prep',
    roadmapId: 'devops',
    certSlugs: ['aws-saa-c03', 'hashicorp-terraform-003'],
  },
};

const ROLE_ROADMAP_MAP: Record<PlannerRole, { id: string; title: string }> = {
  sde: { id: 'dsa-coding-interviews', title: 'DSA & Coding Interviews Mastery' },
  'data-engineer': { id: 'data-engineering', title: 'Data Engineering Complete Roadmap' },
  'ai-ml-engineer': { id: 'gen-ai-engineering', title: 'Generative AI & LLM Engineering Roadmap' },
  'backend-engineer': { id: 'backend-engineering', title: 'Backend & Distributed Systems Roadmap' },
  'cloud-devops-engineer': { id: 'docker-kubernetes', title: 'Cloud, Docker & Kubernetes Roadmap' },
  'analytics-engineer': { id: 'dbt-analytics-engineering', title: 'dbt & Analytics Engineering Roadmap' },
};

export function buildCurated2027Plan(
  profile: Planner2027Profile,
  allTopics: LearnTopic[],
): Curated2027Plan {
  const topicBySlug = new Map(allTopics.map((t) => [t.slug, t]));
  const baseSlugs = [...ROLE_COURSE_SLUGS[profile.role]];

  // Adjust starting sequence based on experience level
  if (profile.level === 'intermediate' || profile.level === 'senior') {
    const idx = baseSlugs.indexOf('python');
    if (idx >= 0) baseSlugs.splice(idx, 1);
    if (profile.level === 'senior' && !baseSlugs.includes('system-design')) {
      baseSlugs.unshift('system-design');
    }
  }

  const courses = baseSlugs
    .map((s) => topicBySlug.get(s))
    .filter((t): t is LearnTopic => Boolean(t))
    .slice(0, 6);

  const amb = AMBITION_EXTRAS[profile.ambition];
  const rm = profile.ambition === 'maang-swe' && profile.role === 'sde'
    ? { id: 'google', title: 'Google SWE Complete Roadmap' }
    : ROLE_ROADMAP_MAP[profile.role];

  const isSqlHeavy = profile.role === 'data-engineer' || profile.role === 'analytics-engineer';
  const studySheet = isSqlHeavy
    ? null
    : profile.level === 'beginner'
      ? { id: 'blind75' as StudySheetId, name: 'Blind 75 Starter Sheet' }
      : { id: 'neetcode150' as StudySheetId, name: 'NeetCode 150 Interview Sheet' };

  const practiceTrackUrl = isSqlHeavy
    ? '/practice?track=sql'
    : `/practice?sheet=${studySheet?.id ?? 'neetcode150'}`;

  // Pick 6 curated problems matching role & level
  const targetDiffs =
    profile.level === 'beginner'
      ? new Set(['Easy', 'Medium'])
      : profile.level === 'senior'
        ? new Set(['Medium', 'Hard'])
        : new Set(['Easy', 'Medium', 'Hard']);

  const candidateProblems = problems.filter((p) => {
    if (!targetDiffs.has(p.difficulty)) return false;
    if (isSqlHeavy) return p.kind === 'sql' || p.category === 'Data Engineering';
    if (profile.role === 'ai-ml-engineer') {
      return p.category === 'Data Engineering' || p.category === 'Graphs' || p.category === 'Dynamic Programming' || p.category === 'Design';
    }
    return p.kind === 'code' && (p.companies?.includes(amb.companyId) || p.sheets?.includes('neetcode150'));
  });

  const practiceProblems = (candidateProblems.length >= 6 ? candidateProblems : problems).slice(0, 6);

  const certs = amb.certSlugs
    .map((slug) => CERTIFICATIONS.find((c) => c.slug === slug))
    .filter((c): c is CertConfig => Boolean(c));

  const roleMeta = ROLE_OPTIONS.find((r) => r.id === profile.role)!;
  const ambMeta = AMBITION_OPTIONS.find((a) => a.id === profile.ambition)!;

  const baseWeeks = profile.level === 'beginner' ? 16 : profile.level === 'intermediate' ? 12 : 8;
  const estimatedWeeks = Math.max(4, Math.round((baseWeeks * 10) / profile.hoursPerWeek));

  const milestones = isSqlHeavy
    ? [
        `Complete ${courses[0]?.title ?? 'SQL Mastery'} & DuckDB analytical drills`,
        `Build pipeline & lakehouse mastery (${courses.slice(1, 3).map((c) => c.title).join(' + ')})`,
        `Pass ${certs[0]?.title ?? 'Data Certification'} & ${amb.companyLabel} rounds`,
      ]
    : [
        `Lock down core fluency in ${courses[0]?.title ?? 'DSA 105'} (${profile.hoursPerWeek} hrs/wk)`,
        `Master ${studySheet?.name ?? 'NeetCode 150'} + System Design & LLD patterns`,
        `Clear ${amb.companyLabel} timed rounds before ${profile.targetQuarter}`,
      ];

  return {
    headline: `2027 Blueprint: ${roleMeta.label}`,
    subheadline: `${ambMeta.label} · ${profile.targetQuarter} Target (${profile.hoursPerWeek} hrs/week · ~${estimatedWeeks} weeks)`,
    estimatedWeeks,
    courses,
    roadmapId: rm.id,
    roadmapTitle: rm.title,
    companyId: amb.companyId,
    companyLabel: amb.companyLabel,
    studySheet,
    practiceTrackUrl,
    practiceProblems,
    certifications: certs,
    milestones,
  };
}
