import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export type ResumeTemplateId =
  | 'jakes'
  | 'flow-minimal'
  | 'split-modern'
  | 'enhancv-hero'
  | 'teal-ats'
  | 'academic';

export type ResumeFontId = 'sans' | 'serif' | 'mono-tech';
export type ResumeDensityId = 'compact' | 'balanced' | 'spacious';
export type ResumePaperSize = 'letter' | 'a4';

export type ResumeSectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'custom';

export interface ResumeBasics {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  portfolioBadge: string;
}

export interface ResumeExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface ResumeProjectItem {
  id: string;
  name: string;
  stack: string;
  link: string;
  dates: string;
  bullets: string[];
}

export interface ResumeEducationItem {
  id: string;
  school: string;
  degree: string;
  location: string;
  dates: string;
  gpa: string;
  coursework: string;
}

export interface ResumeSkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ResumeCertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
}

export interface ResumeCustomEntry {
  id: string;
  title: string;
  subtitle: string;
  dates: string;
  description: string;
}

export interface ResumeData {
  id: string;
  versionName: string;
  updatedAt: string;
  templateId: ResumeTemplateId;
  accentColor: string;
  fontFamily: ResumeFontId;
  density: ResumeDensityId;
  paperSize: ResumePaperSize;
  sectionOrder: ResumeSectionKey[];
  hiddenSections: ResumeSectionKey[];
  basics: ResumeBasics;
  summary: string;
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  education: ResumeEducationItem[];
  skillGroups: ResumeSkillGroup[];
  certifications: ResumeCertificationItem[];
  customSection: {
    title: string;
    entries: ResumeCustomEntry[];
  };
}

export interface ResumesWorkspaceState {
  activeResumeId: string;
  resumes: ResumeData[];
}

export const SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  projects: 'Key Projects',
  education: 'Education',
  skills: 'Skills & Tech Stack',
  certifications: 'Certifications',
  custom: 'Additional / Achievements',
};

export const RESUME_TEMPLATES: Array<{
  id: ResumeTemplateId;
  name: string;
  inspiredBy: string;
  badge: string;
  description: string;
  atsRating: string;
}> = [
  {
    id: 'jakes',
    name: "Jake's SWE Classic",
    inspiredBy: 'Overleaf / FAANG CS Gold Standard',
    badge: '99% ATS',
    description: 'Ultra-clean single column with sharp horizontal rules & right-aligned dates.',
    atsRating: 'Maximum ATS Parseability',
  },
  {
    id: 'flow-minimal',
    name: 'Executive Minimal',
    inspiredBy: 'FlowCV Clean Aesthetic',
    badge: 'Design Favorite',
    description: 'Balanced whitespace, left vertical accent bar, crisp recruiter readability.',
    atsRating: 'High ATS + Recruiter Polish',
  },
  {
    id: 'split-modern',
    name: 'Modern Split Sidebar',
    inspiredBy: 'Novoresume / Kickresume Grid',
    badge: '2-Column',
    description: 'Tinted structural left rail for contact & skills paired with deep experience body.',
    atsRating: 'Great for Human Review & Modern ATS',
  },
  {
    id: 'enhancv-hero',
    name: 'Tech Dark-Header',
    inspiredBy: 'Enhancv Contrast Banner',
    badge: 'Standout Look',
    description: 'Bold dark slate header banner with clean skill pills & impact metrics below.',
    atsRating: 'High Impact for Startups & Product Teams',
  },
  {
    id: 'teal-ats',
    name: 'Teal Precision ATS',
    inspiredBy: 'Teal Corporate Parser',
    badge: 'Enterprise ATS',
    description: 'Structured corporate hierarchy built specifically for Workday & Greenhouse.',
    atsRating: '99% Enterprise Parser Safe',
  },
  {
    id: 'academic',
    name: 'Grad & Research Serif',
    inspiredBy: 'University Career Center',
    badge: 'Students & Interns',
    description: 'Distinguished serif typography spotlighting Education, GPA & Projects first.',
    atsRating: 'Ideal for New Grads & Research',
  },
];

export const ACCENT_SWATCHES = [
  { label: 'Apple Blue', hex: '#0071e3' },
  { label: 'Obsidian', hex: '#0f172a' },
  { label: 'Emerald', hex: '#059669' },
  { label: 'Royal Indigo', hex: '#4f46e5' },
  { label: 'Deep Teal', hex: '#0f766e' },
  { label: 'Crimson', hex: '#be123c' },
  { label: 'Amber Bronze', hex: '#b45309' },
  { label: 'Violet', hex: '#7c3aed' },
];

export const ACTION_VERB_BANK: Record<string, string[]> = {
  Engineering: ['Architected', 'Engineered', 'Optimized', 'Automated', 'Scaled', 'Refactored', 'Integrated', 'Deployed'],
  Leadership: ['Spearheaded', 'Mentored', 'Orchestrated', 'Championed', 'Coordinated', 'Aligned'],
  Impact: ['Reduced', 'Accelerated', 'Eliminated', 'Boosted', 'Cut', 'Delivered', 'Saved'],
  Data: ['Modeled', 'Curated', 'Benchmarked', 'Pipeline-built', 'Analyzed', 'Partitioned'],
};

const WEAK_PHRASES = [
  'responsible for',
  'worked on',
  'helped with',
  'assisted with',
  'assisted in',
  'duties included',
  'tasked with',
  'handled',
];

export const SUMMARY_TEMPLATES: Array<{ label: string; text: string }> = [
  {
    label: 'Software Engineer (New Grad / 0–3 yrs)',
    text: 'Software Engineer experienced in building low-latency backend services and full-stack web applications in Python, TypeScript, and SQL. Solved 150+ algorithmic challenges and architected distributed APIs handling high concurrent throughput with automated testing and CI/CD.',
  },
  {
    label: 'Data & Snowflake Cloud Engineer',
    text: 'Data Engineer specializing in Snowflake Cloud Data Platform, PySpark, SQL performance tuning, and dbt pipelines. Experienced in designing dimensional warehouses, Snowpipe streaming ingestion, and cost-optimized clustering strategies.',
  },
  {
    label: 'Full-Stack Product Builder',
    text: 'Product-focused Full-Stack Engineer skilled in React, TypeScript, Node.js, and PostgreSQL. Proven track record shipping responsive interfaces, sub-100ms API endpoints, and analytics dashboards from zero to production.',
  },
  {
    label: 'Computer Science Intern / Student',
    text: 'Computer Science undergraduate with strong foundations in Data Structures, Algorithms, Operating Systems, and Database Internals. Passionate about shipping reliable open-source tools and scalable cloud backends.',
  },
];

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createBlankResume(versionName = 'My Resume'): ResumeData {
  return {
    id: `res-${uid()}`,
    versionName,
    updatedAt: new Date().toISOString(),
    templateId: 'jakes',
    accentColor: '#0071e3',
    fontFamily: 'sans',
    density: 'balanced',
    paperSize: 'letter',
    sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'custom'],
    hiddenSections: ['custom'],
    basics: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      portfolioBadge: '',
    },
    summary: '',
    experience: [
      {
        id: `exp-${uid()}`,
        company: '',
        role: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [''],
      },
    ],
    projects: [
      {
        id: `prj-${uid()}`,
        name: '',
        stack: '',
        link: '',
        dates: '',
        bullets: [''],
      },
    ],
    education: [
      {
        id: `edu-${uid()}`,
        school: '',
        degree: '',
        location: '',
        dates: '',
        gpa: '',
        coursework: '',
      },
    ],
    skillGroups: [
      { id: `sk-${uid()}`, category: 'Languages', items: [] },
      { id: `sk-${uid()}`, category: 'Frameworks & Tools', items: [] },
    ],
    certifications: [],
    customSection: {
      title: 'Achievements & Open Source',
      entries: [],
    },
  };
}

export type PresetKey = 'swe-intern' | 'data-cloud' | 'fullstack' | 'fresher-all';

export function buildPresetResume(preset: PresetKey, overrideName?: string): ResumeData {
  const baseId = `res-${uid()}`;
  const now = new Date().toISOString();

  if (preset === 'data-cloud') {
    return {
      id: baseId,
      versionName: 'Data & Snowflake Engineer',
      updatedAt: now,
      templateId: 'teal-ats',
      accentColor: '#0f766e',
      fontFamily: 'sans',
      density: 'balanced',
      paperSize: 'letter',
      sectionOrder: ['summary', 'skills', 'experience', 'projects', 'certifications', 'education', 'custom'],
      hiddenSections: ['custom'],
      basics: {
        fullName: overrideName || 'Arjun Mehta',
        headline: 'Data & Snowflake Cloud Engineer',
        email: 'arjun.mehta@email.com',
        phone: '+1 (555) 234-8910',
        location: 'Bengaluru, IN (Open to Relocation)',
        website: 'techjournal.in/portfolio',
        linkedin: 'linkedin.com/in/arjun-mehta-data',
        github: 'github.com/arjun-pipelines',
        portfolioBadge: 'Tech Journal Verified Portfolio',
      },
      summary:
        'Data Engineer specializing in Snowflake Cloud Data Platform, Python ETL, DuckDB/PostgreSQL analytical modeling, and dbt. Proven ability to cut warehouse compute costs by 34% while processing 120M+ daily events under strict SLA targets.',
      experience: [
        {
          id: `exp-${uid()}`,
          company: 'CloudPulse Analytics',
          role: 'Data Engineer',
          location: 'Remote',
          startDate: 'Jun 2024',
          endDate: 'Present',
          current: true,
          bullets: [
            'Architected Snowpipe + Streams/Tasks ELT pipeline ingesting 120M+ JSON events/day, reducing end-to-end data freshness latency from 4 hours to 6 minutes.',
            'Refactored 18 slow window-function SQL marts and introduced micro-partition clustering keys, lowering monthly Snowflake credit spend by 34% ($4.2k/mo savings).',
            'Automated dbt data-quality tests (uniqueness, referential integrity, freshness), catching 99.4% of upstream schema drifts prior to BI dashboard refresh.',
          ],
        },
        {
          id: `exp-${uid()}`,
          company: 'FinSight Technologies',
          role: 'Data Analyst Intern',
          location: 'Hyderabad, IN',
          startDate: 'Jan 2024',
          endDate: 'May 2024',
          current: false,
          bullets: [
            'Built Python & DuckDB reconciliation pipelines auditing 2.4M daily payment ledger rows with 100% deterministic parity.',
            'Designed cohort retention and LTV SQL models backing executive weekly revenue reviews.',
          ],
        },
      ],
      projects: [
        {
          id: `prj-${uid()}`,
          name: 'Zero-Copy Lakehouse Cost Profiler',
          stack: 'Python, Snowflake SQL, DuckDB, FastAPI',
          link: 'github.com/arjun-pipelines/snowflake-profiler',
          dates: '2025',
          bullets: [
            'Built an automated warehouse query profiler inspecting spill-to-remote-storage events and idle auto-suspend thresholds across 40+ virtual warehouses.',
          ],
        },
      ],
      education: [
        {
          id: `edu-${uid()}`,
          school: 'National Institute of Technology',
          degree: 'B.Tech in Computer Science & Engineering',
          location: 'India',
          dates: '2020 – 2024',
          gpa: '8.9 / 10.0',
          coursework: 'Database Internals, Distributed Systems, Data Warehousing, Algorithms',
        },
      ],
      skillGroups: [
        { id: `sk-${uid()}`, category: 'Data & Cloud', items: ['Snowflake (COF-C03)', 'dbt Core', 'Apache Airflow', 'Spark', 'AWS S3'] },
        { id: `sk-${uid()}`, category: 'Languages & SQL', items: ['SQL (Snowflake / PostgreSQL / DuckDB)', 'Python 3', 'Rust', 'Bash'] },
        { id: `sk-${uid()}`, category: 'Governance & CI', items: ['Snowflake Horizon / RBAC', 'GitHub Actions', 'Terraform', 'Docker'] },
      ],
      certifications: [
        { id: `ct-${uid()}`, name: 'SnowPro Core Certification Prep (COF-C03)', issuer: 'Snowflake / Tech Journal', date: '2026', credentialId: 'TJ-COFC03-READY' },
      ],
      customSection: { title: 'Publications & Open Source', entries: [] },
    };
  }

  if (preset === 'fullstack') {
    return {
      id: baseId,
      versionName: 'Full-Stack Product Engineer',
      updatedAt: now,
      templateId: 'enhancv-hero',
      accentColor: '#4f46e5',
      fontFamily: 'sans',
      density: 'balanced',
      paperSize: 'letter',
      sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'custom'],
      hiddenSections: ['certifications', 'custom'],
      basics: {
        fullName: overrideName || 'Maya Nair',
        headline: 'Full-Stack Product Engineer · React, TypeScript & Node.js',
        email: 'maya.nair@email.com',
        phone: '+1 (415) 890-3321',
        location: 'San Francisco, CA',
        website: 'mayanair.dev',
        linkedin: 'linkedin.com/in/maya-nair-eng',
        github: 'github.com/maya-ships',
        portfolioBadge: 'Tech Journal Verified',
      },
      summary:
        'Full-Stack Engineer with 2+ years shipping high-craft React + TypeScript interfaces and resilient Node/Postgres APIs. Reduced p95 latency by 48% and boosted user activation by 22% through collaborative product iteration.',
      experience: [
        {
          id: `exp-${uid()}`,
          company: 'Velocity Workspace',
          role: 'Software Engineer (Full-Stack)',
          location: 'San Francisco, CA',
          startDate: 'Jul 2024',
          endDate: 'Present',
          current: true,
          bullets: [
            'Engineered real-time collaborative canvas & command palette in React 18 and TypeScript, serving 18,000+ weekly active developers.',
            'Cut initial JS bundle weight by 41% via route-level code splitting and Vite manual chunks, lifting Lighthouse Performance from 68 to 97.',
            'Implemented Postgres partial indexes and Redis cache-aside layer on hot feed queries, reducing p95 API latency from 290ms to 150ms.',
          ],
        },
      ],
      projects: [
        {
          id: `prj-${uid()}`,
          name: 'In-Browser Polyglot Coding & SQL Judge',
          stack: 'TypeScript, WebAssembly (DuckDB-WASM), React, Neon Postgres',
          link: 'github.com/maya-ships/wasm-judge',
          dates: '2025',
          bullets: [
            'Built client-side sandboxed execution engine running Python, JavaScript, and SQL test suites in <120ms with zero server compute cost.',
          ],
        },
      ],
      education: [
        {
          id: `edu-${uid()}`,
          school: 'University of California, San Diego',
          degree: 'B.S. in Computer Science',
          location: 'La Jolla, CA',
          dates: '2020 – 2024',
          gpa: '3.86 / 4.0',
          coursework: 'Web Systems, Software Architecture, Human-Computer Interaction',
        },
      ],
      skillGroups: [
        { id: `sk-${uid()}`, category: 'Frontend', items: ['React 18', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'] },
        { id: `sk-${uid()}`, category: 'Backend & DB', items: ['Node.js', 'Python', 'PostgreSQL', 'Redis', 'REST / GraphQL'] },
      ],
      certifications: [],
      customSection: { title: 'Community & Speaking', entries: [] },
    };
  }

  if (preset === 'fresher-all') {
    return {
      id: baseId,
      versionName: 'Graduate & Analyst Starter',
      updatedAt: now,
      templateId: 'split-modern',
      accentColor: '#0071e3',
      fontFamily: 'sans',
      density: 'balanced',
      paperSize: 'a4',
      sectionOrder: ['summary', 'education', 'projects', 'experience', 'skills', 'certifications', 'custom'],
      hiddenSections: [],
      basics: {
        fullName: overrideName || 'Rohan Kulkarni',
        headline: 'Final-Year CS Undergraduate · Software & Cloud Candidate',
        email: 'rohan.k@email.com',
        phone: '+91 98765 43210',
        location: 'Pune, India',
        website: 'techjournal.in/portfolio',
        linkedin: 'linkedin.com/in/rohan-kulkarni',
        github: 'github.com/rohank-dev',
        portfolioBadge: '',
      },
      summary:
        'Ambitious Computer Science graduate proficient in Python, SQL, Data Structures, and cloud fundamentals. Passionate about building reliable backend APIs and clear analytical tools.',
      experience: [
        {
          id: `exp-${uid()}`,
          company: 'Campus Tech Lab',
          role: 'Software Engineering Intern',
          location: 'Pune, India',
          startDate: 'May 2025',
          endDate: 'Jul 2025',
          current: false,
          bullets: [
            'Built automated attendance and course analytics REST API in Python FastAPI + PostgreSQL used by 600+ students.',
            'Wrote 45+ pytest integration tests reaching 92% branch coverage across authentication endpoints.',
          ],
        },
      ],
      projects: [
        {
          id: `prj-${uid()}`,
          name: 'Smart Placement & OA Prep Tracker',
          stack: 'React, TypeScript, Python, SQLite',
          link: 'github.com/rohank-dev/oa-tracker',
          dates: '2025',
          bullets: [
            'Created spaced-repetition study dashboard tracking 250+ DSA and SQL problems with topic mastery charts.',
          ],
        },
      ],
      education: [
        {
          id: `edu-${uid()}`,
          school: 'Pune Institute of Computer Technology',
          degree: 'B.E. in Computer Engineering',
          location: 'Pune, India',
          dates: '2022 – 2026',
          gpa: '9.1 / 10.0',
          coursework: 'DSA, DBMS, Operating Systems, Computer Networks',
        },
      ],
      skillGroups: [
        { id: `sk-${uid()}`, category: 'Core Languages', items: ['Python 3', 'SQL', 'JavaScript', 'C++'] },
        { id: `sk-${uid()}`, category: 'Tools & CS', items: ['Git / GitHub', 'Linux', 'Docker', 'System Design', 'OOP'] },
      ],
      certifications: [
        { id: `ct-${uid()}`, name: '105-Lesson Python & DSA Track', issuer: 'Tech Journal', date: '2026', credentialId: 'VERIFIED' },
      ],
      customSection: {
        title: 'Hackathons & Honors',
        entries: [
          {
            id: `cus-${uid()}`,
            title: 'Smart India Hackathon Finalist',
            subtitle: 'Top 5 among 140 regional teams',
            dates: '2025',
            description: 'Led a 4-person team building an offline-first disaster relief coordination dashboard.',
          },
        ],
      },
    };
  }

  // Default: swe-intern ("Jake's SWE Classic")
  return {
    id: baseId,
    versionName: 'SWE / Backend (Jake Classic)',
    updatedAt: now,
    templateId: 'jakes',
    accentColor: '#0f172a',
    fontFamily: 'sans',
    density: 'compact',
    paperSize: 'letter',
    sectionOrder: ['education', 'experience', 'projects', 'skills', 'certifications', 'summary', 'custom'],
    hiddenSections: ['summary', 'custom'],
    basics: {
      fullName: overrideName || 'Alex Chen',
      headline: 'Software Engineer · Distributed Systems, Python & Go',
      email: 'alex.chen@email.com',
      phone: '555-019-2834',
      location: 'Seattle, WA',
      website: 'alexchen.dev',
      linkedin: 'linkedin.com/in/alexchen-swe',
      github: 'github.com/alexchen-sys',
      portfolioBadge: '',
    },
    summary:
      'Software Engineer focused on distributed backend systems, algorithmic problem solving, and high-throughput APIs in Python, Rust, and TypeScript.',
    education: [
      {
        id: `edu-${uid()}`,
        school: 'University of Washington',
        degree: 'B.S. in Computer Science',
        location: 'Seattle, WA',
        dates: 'Sep 2021 – Jun 2025',
        gpa: '3.91 / 4.0',
        coursework: 'Distributed Systems, Database Internals, Compilers, Algorithms',
      },
    ],
    experience: [
      {
        id: `exp-${uid()}`,
        company: 'ScaleGrid Systems',
        role: 'Software Engineer Intern',
        location: 'Seattle, WA',
        startDate: 'Jun 2024',
        endDate: 'Sep 2024',
        current: false,
        bullets: [
          'Engineered an idempotent webhook delivery worker in Go & Kafka, processing 45k events/min with 99.98% delivery reliability.',
          'Reduced database lock contention on hot order tables by partitioning batched writes, cutting p99 insert latency by 57% (140ms to 60ms).',
          'Added Prometheus histograms & Grafana alerts that surfaced downstream timeout spikes 12 minutes earlier during load tests.',
        ],
      },
      {
        id: `exp-${uid()}`,
        company: 'UW Allen School Computing Lab',
        role: 'Undergraduate Teaching Assistant (CSE 332 Data Structures)',
        location: 'Seattle, WA',
        startDate: 'Jan 2024',
        endDate: 'Jun 2024',
        current: false,
        bullets: [
          'Mentored 90+ students weekly across graph algorithms, AVL/B-trees, concurrency, and amortized complexity analysis.',
          'Built automated Python grading test harnesses eliminating 6 hours/week of manual code review overhead.',
        ],
      },
    ],
    projects: [
      {
        id: `prj-${uid()}`,
        name: 'RaftKV — Fault-Tolerant Distributed Key-Value Store',
        stack: 'Rust, Tokio, gRPC, RocksDB',
        link: 'github.com/alexchen-sys/raftkv',
        dates: '2025',
        bullets: [
          'Implemented leader election, log replication, and snapshotting in Rust following the Raft consensus paper.',
          'Verified linearizability under simulated network partitions and node restarts with 12k ops/sec sustained throughput.',
        ],
      },
      {
        id: `prj-${uid()}`,
        name: 'QueryLens — Cost-Based SQL Execution Visualizer',
        stack: 'TypeScript, DuckDB-WASM, React',
        link: 'github.com/alexchen-sys/querylens',
        dates: '2024',
        bullets: [
          'Built interactive browser analyzer comparing join strategies (Hash Join vs Nested Loop) on 1M+ synthetic benchmark rows.',
        ],
      },
    ],
    skillGroups: [
      { id: `sk-${uid()}`, category: 'Languages', items: ['Python', 'Rust', 'TypeScript / JavaScript', 'SQL', 'Go', 'C++'] },
      { id: `sk-${uid()}`, category: 'Infrastructure & Frameworks', items: ['PostgreSQL', 'Redis', 'Kafka', 'Docker', 'Kubernetes', 'React', 'FastAPI'] },
      { id: `sk-${uid()}`, category: 'CS Fundamentals', items: ['Data Structures & Algorithms', 'System Design (HLD/LLD)', 'Distributed Consensus', 'CI/CD'] },
    ],
    certifications: [
      { id: `ct-${uid()}`, name: '105-Lesson Python & DSA Mastery', issuer: 'Tech Journal', date: '2026', credentialId: 'TJ-DSA-105' },
    ],
    customSection: {
      title: 'Leadership & Competitive Programming',
      entries: [],
    },
  };
}

export function loadResumesWorkspace(userId?: string | null): ResumesWorkspaceState {
  const key = userId ? `tj:resumes:v1:${userId}` : 'tj:resumes:v1';
  if (typeof window === 'undefined') {
    const starter = buildPresetResume('swe-intern');
    return { activeResumeId: starter.id, resumes: [starter] };
  }
  try {
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem('tj:resumes:v1') : null);
    if (raw) {
      const parsed = JSON.parse(raw) as ResumesWorkspaceState;
      if (parsed && Array.isArray(parsed.resumes) && parsed.resumes.length > 0) {
        return {
          activeResumeId: parsed.resumes.some((r) => r.id === parsed.activeResumeId)
            ? parsed.activeResumeId
            : parsed.resumes[0].id,
          resumes: parsed.resumes,
        };
      }
    }
  } catch {
    // ignore storage parse failure
  }
  const starter = buildPresetResume('swe-intern');
  return { activeResumeId: starter.id, resumes: [starter] };
}

export function saveResumesWorkspace(state: ResumesWorkspaceState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = userId ? `tj:resumes:v1:${userId}` : 'tj:resumes:v1';
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
  saveCloudWorkspaceSlice('resumes', state);
}

export function analyzeBulletStrength(bullet: string): {
  status: 'strong' | 'improve' | 'empty';
  hasMetric: boolean;
  weakPhrase: string | null;
  suggestion: string | null;
} {
  const trimmed = bullet.trim();
  if (!trimmed) {
    return { status: 'empty', hasMetric: false, weakPhrase: null, suggestion: null };
  }
  const lower = trimmed.toLowerCase();
  const weakPhrase = WEAK_PHRASES.find((p) => lower.startsWith(p) || lower.includes(` ${p} `)) ?? null;
  const hasMetric = /\d+|%|ms|x\b|\$|k\b|m\b/i.test(trimmed);

  if (weakPhrase) {
    return {
      status: 'improve',
      hasMetric,
      weakPhrase,
      suggestion: `Replace "${weakPhrase}" with a strong verb like Engineered, Architected, Automated, or Reduced.`,
    };
  }
  if (!hasMetric) {
    return {
      status: 'improve',
      hasMetric: false,
      weakPhrase: null,
      suggestion: 'Add a concrete metric (e.g., %, ms, users, req/sec, $) to satisfy Google XYZ impact framing.',
    };
  }
  return { status: 'strong', hasMetric: true, weakPhrase: null, suggestion: null };
}

export function upgradeWeakBullet(bullet: string): string {
  const trimmed = bullet.trim();
  if (!trimmed) return 'Engineered scalable module reducing latency by 35% across 10k+ daily requests.';
  let updated = trimmed
    .replace(/^responsible for\s+/i, 'Owned and delivered ')
    .replace(/^worked on\s+/i, 'Engineered ')
    .replace(/^helped with\s+/i, 'Collaborated to build ')
    .replace(/^assisted (with|in)\s+/i, 'Contributed directly to ')
    .replace(/^handled\s+/i, 'Managed and streamlined ');

  updated = updated.charAt(0).toUpperCase() + updated.slice(1);
  if (!/\d+|%/.test(updated)) {
    updated = updated.replace(/\.$/, '') + ', improving efficiency by [X]% across [N] users.';
  }
  return updated;
}

const STOPWORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'also', 'and', 'any', 'are', 'because', 'been',
  'before', 'being', 'between', 'both', 'build', 'building', 'but', 'can', 'candidate', 'company',
  'could', 'day', 'degree', 'design', 'developing', 'development', 'doing', 'each', 'engineer',
  'engineering', 'equal', 'every', 'excellent', 'experience', 'for', 'from', 'good', 'great', 'have',
  'having', 'help', 'here', 'high', 'ideal', 'including', 'into', 'job', 'just', 'knowledge', 'large',
  'least', 'like', 'looking', 'make', 'more', 'most', 'must', 'new', 'opportunity', 'other', 'our',
  'out', 'over', 'own', 'people', 'plus', 'preferred', 'qualifications', 'related', 'required',
  'requirements', 'responsibilities', 'role', 'same', 'scale', 'should', 'similar', 'skills', 'software',
  'some', 'strong', 'such', 'systems', 'team', 'teams', 'technical', 'than', 'that', 'the', 'their',
  'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'time', 'understand',
  'understanding', 'using', 'very', 'want', 'well', 'what', 'when', 'where', 'which', 'while', 'who',
  'will', 'with', 'work', 'working', 'world', 'would', 'year', 'years', 'you', 'your',
]);

export function computeAtsAudit(resume: ResumeData, jobDescription = '') {
  const allBullets = [
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.flatMap((p) => p.bullets),
  ]
    .map((b) => b.trim())
    .filter(Boolean);

  const quantifiedBullets = allBullets.filter((b) => /\d+|%|ms|x\b|\$|k\b|m\b/i.test(b));
  const weakBullets = allBullets.filter((b) => {
    const l = b.toLowerCase();
    return WEAK_PHRASES.some((w) => l.includes(w));
  });

  const allSkillsCount = resume.skillGroups.reduce((n, g) => n + g.items.length, 0);

  const corpusText = [
    resume.basics.fullName,
    resume.basics.headline,
    resume.summary,
    ...resume.experience.flatMap((e) => [e.company, e.role, ...e.bullets]),
    ...resume.projects.flatMap((p) => [p.name, p.stack, ...p.bullets]),
    ...resume.education.flatMap((e) => [e.school, e.degree, e.coursework]),
    ...resume.skillGroups.flatMap((s) => [s.category, ...s.items]),
    ...resume.certifications.flatMap((c) => [c.name, c.issuer]),
  ]
    .join(' ')
    .trim();

  const words = corpusText ? corpusText.split(/\s+/).length : 0;

  // Score components (total 100)
  let contactPts = 0;
  if (resume.basics.fullName.trim()) contactPts += 5;
  if (resume.basics.email.trim()) contactPts += 5;
  if (resume.basics.phone.trim() || resume.basics.location.trim()) contactPts += 3;
  if (resume.basics.linkedin.trim() || resume.basics.github.trim()) contactPts += 4;

  const impactRatio = allBullets.length > 0 ? quantifiedBullets.length / allBullets.length : 0;
  const impactPts = Math.round(Math.min(1, impactRatio / 0.65) * 28) - Math.min(8, weakBullets.length * 4);

  const skillPts = Math.min(20, allSkillsCount * 2);
  const expOrProjCount =
    resume.experience.filter((e) => e.company.trim() || e.role.trim()).length +
    resume.projects.filter((p) => p.name.trim()).length;
  const structurePts =
    (expOrProjCount >= 2 ? 15 : expOrProjCount === 1 ? 9 : 0) +
    (resume.education.some((e) => e.school.trim()) ? 8 : 0) +
    (resume.summary.trim().length >= 60 ? 5 : 2);

  const lengthPts = words >= 260 && words <= 720 ? 12 : words >= 150 ? 7 : 2;
  const score = Math.max(0, Math.min(100, contactPts + Math.max(0, impactPts) + skillPts + structurePts + lengthPts));

  const wins: string[] = [];
  const fixes: Array<{ label: string; actionHint: string }> = [];

  if (contactPts >= 15) wins.push('Complete contact & developer profile links');
  else fixes.push({ label: 'Missing LinkedIn/GitHub or contact info', actionHint: 'Add email, GitHub & LinkedIn in Basics' });

  if (impactRatio >= 0.5 && allBullets.length >= 3) {
    wins.push(`${quantifiedBullets.length}/${allBullets.length} bullets quantified with numbers/metrics`);
  } else {
    fixes.push({
      label: `Only ${quantifiedBullets.length}/${Math.max(1, allBullets.length)} bullets have numbers or metrics`,
      actionHint: 'Use the XYZ Coach button on bullets to add %, ms, or scale numbers',
    });
  }

  if (weakBullets.length > 0) {
    fixes.push({
      label: `${weakBullets.length} bullet(s) use passive phrasing ("worked on / responsible for")`,
      actionHint: 'Click "Upgrade Bullet" inside Experience or Projects',
    });
  } else if (allBullets.length > 0) {
    wins.push('Zero weak passive starter phrases detected');
  }

  if (allSkillsCount >= 8) wins.push(`${allSkillsCount} technical skills cleanly indexed`);
  else fixes.push({ label: `Add more role keywords (${allSkillsCount}/8 recommended)`, actionHint: 'Use Skill Chips or Import from Tech Journal' });

  if (words >= 260 && words <= 720) wins.push(`Optimal single-page density (${words} words)`);
  else if (words > 720) fixes.push({ label: `Heavy copy (${words} words — may spill to page 2)`, actionHint: 'Switch density to Compact or trim older bullets' });
  else fixes.push({ label: `Sparse copy (${words} words — aim for 300–650)`, actionHint: 'Add 2–3 impact bullets under Experience/Projects' });

  // JD Keyword Matcher
  let jdMatch: { pct: number; matched: string[]; missing: string[] } | null = null;
  if (jobDescription.trim().length > 20) {
    const tokens = Array.from(
      new Set(
        (jobDescription.toLowerCase().match(/[a-z0-9+#.-]{2,}/g) ?? []).filter(
          (t) => t.length >= 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t),
        ),
      ),
    ).slice(0, 32);

    const lowerCorpus = corpusText.toLowerCase();
    const matched = tokens.filter((t) => lowerCorpus.includes(t));
    const missing = tokens.filter((t) => !lowerCorpus.includes(t)).slice(0, 14);
    const pct = tokens.length > 0 ? Math.round((matched.length / tokens.length) * 100) : 0;
    jdMatch = { pct, matched: matched.slice(0, 18), missing };
  }

  return { score, words, quantifiedCount: quantifiedBullets.length, totalBullets: allBullets.length, wins, fixes, jdMatch };
}

function texEscape(s: string): string {
  return s
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

export function exportResumeToLatex(resume: ResumeData): string {
  const b = resume.basics;
  const contactParts = [b.phone, b.email, b.linkedin, b.github, b.website].filter(Boolean).map(texEscape);

  const lines: string[] = [
    '% Tech Journal Resume Studio — Overleaf / Jake-Style LaTeX Export',
    '\\documentclass[letterpaper,10.5pt]{article}',
    '\\usepackage[empty]{fullpage}',
    '\\usepackage{titlesec}',
    '\\usepackage[hidelinks]{hyperref}',
    '\\usepackage{enumitem}',
    '\\addtolength{\\oddsidemargin}{-0.5in}',
    '\\addtolength{\\textwidth}{1.0in}',
    '\\addtolength{\\topmargin}{-0.5in}',
    '\\addtolength{\\textheight}{1.0in}',
    '\\titleformat{\\section}{\\vspace{-4pt}\\scshape\\raggedright\\large\\bfseries}{}{0em}{}[\\titlerule\\vspace{-4pt}]',
    '\\begin{document}',
    '\\begin{center}',
    `  {\\Huge \\scshape ${texEscape(b.fullName || 'Your Name')}} \\\\ \\vspace{2pt}`,
    b.headline ? `  {\\small \\textbf{${texEscape(b.headline)}}} \\\\ \\vspace{2pt}` : '',
    `  \\small ${contactParts.join(' $|$ ')}`,
    '\\end{center}',
    '',
  ];

  const visible = resume.sectionOrder.filter((s) => !resume.hiddenSections.includes(s));

  for (const sec of visible) {
    if (sec === 'summary' && resume.summary.trim()) {
      lines.push('\\section{Summary}', texEscape(resume.summary.trim()), '');
    } else if (sec === 'education' && resume.education.some((e) => e.school.trim())) {
      lines.push('\\section{Education}');
      for (const e of resume.education) {
        if (!e.school.trim()) continue;
        lines.push(
          `\\textbf{${texEscape(e.school)}} \\hfill ${texEscape(e.location)} \\\\`,
          `\\textit{${texEscape(e.degree)}}${e.gpa ? ` (GPA: ${texEscape(e.gpa)})` : ''} \\hfill ${texEscape(e.dates)}`,
        );
        if (e.coursework.trim()) lines.push(`\\\\ \\small Relevant Coursework: ${texEscape(e.coursework)}`);
        lines.push('\\vspace{4pt}');
      }
      lines.push('');
    } else if (sec === 'experience' && resume.experience.some((e) => e.company.trim() || e.role.trim())) {
      lines.push('\\section{Experience}');
      for (const e of resume.experience) {
        if (!e.company.trim() && !e.role.trim()) continue;
        const dates = `${e.startDate}${e.startDate || e.endDate || e.current ? ' -- ' : ''}${e.current ? 'Present' : e.endDate}`;
        lines.push(
          `\\textbf{${texEscape(e.role)}} \\hfill ${texEscape(dates)} \\\\`,
          `\\textit{${texEscape(e.company)}} \\hfill ${texEscape(e.location)}`,
        );
        const bs = e.bullets.filter((x) => x.trim());
        if (bs.length > 0) {
          lines.push('\\begin{itemize}[leftmargin=0.18in, itemsep=-2pt, topsep=2pt]');
          bs.forEach((bl) => lines.push(`  \\item \\small ${texEscape(bl)}`));
          lines.push('\\end{itemize}');
        }
      }
      lines.push('');
    } else if (sec === 'projects' && resume.projects.some((p) => p.name.trim())) {
      lines.push('\\section{Projects}');
      for (const p of resume.projects) {
        if (!p.name.trim()) continue;
        lines.push(
          `\\textbf{${texEscape(p.name)}} $|$ \\emph{${texEscape(p.stack)}} \\hfill ${texEscape(p.dates)}`,
        );
        const bs = p.bullets.filter((x) => x.trim());
        if (bs.length > 0) {
          lines.push('\\begin{itemize}[leftmargin=0.18in, itemsep=-2pt, topsep=2pt]');
          bs.forEach((bl) => lines.push(`  \\item \\small ${texEscape(bl)}`));
          lines.push('\\end{itemize}');
        }
      }
      lines.push('');
    } else if (sec === 'skills' && resume.skillGroups.some((g) => g.items.length > 0)) {
      lines.push('\\section{Technical Skills}', '\\begin{itemize}[leftmargin=0.15in, label={}, itemsep=-2pt]');
      for (const g of resume.skillGroups) {
        if (g.items.length === 0) continue;
        lines.push(`  \\item \\small \\textbf{${texEscape(g.category)}}: ${texEscape(g.items.join(', '))}`);
      }
      lines.push('\\end{itemize}', '');
    } else if (sec === 'certifications' && resume.certifications.length > 0) {
      lines.push('\\section{Certifications}', '\\begin{itemize}[leftmargin=0.18in, itemsep=-2pt]');
      resume.certifications.forEach((c) =>
        lines.push(`  \\item \\small \\textbf{${texEscape(c.name)}} --- ${texEscape(c.issuer)} (${texEscape(c.date)})`),
      );
      lines.push('\\end{itemize}', '');
    }
  }

  lines.push('\\end{document}');
  return lines.filter((l) => l !== undefined).join('\n');
}

export function exportResumeToMarkdown(resume: ResumeData): string {
  const b = resume.basics;
  const out: string[] = [
    `# ${b.fullName || 'Your Name'}`,
    b.headline ? `**${b.headline}**` : '',
    [b.email, b.phone, b.location, b.linkedin, b.github, b.website].filter(Boolean).join(' · '),
    '',
  ];
  if (resume.summary.trim()) {
    out.push('## Summary', resume.summary.trim(), '');
  }
  if (resume.experience.some((e) => e.role.trim() || e.company.trim())) {
    out.push('## Experience');
    for (const e of resume.experience) {
      if (!e.role.trim() && !e.company.trim()) continue;
      out.push(`### ${e.role} — ${e.company} (${e.startDate} – ${e.current ? 'Present' : e.endDate})`);
      e.bullets.filter((x) => x.trim()).forEach((x) => out.push(`- ${x}`));
      out.push('');
    }
  }
  if (resume.projects.some((p) => p.name.trim())) {
    out.push('## Projects');
    for (const p of resume.projects) {
      if (!p.name.trim()) continue;
      out.push(`### ${p.name} · _${p.stack}_ (${p.dates})`);
      p.bullets.filter((x) => x.trim()).forEach((x) => out.push(`- ${x}`));
      out.push('');
    }
  }
  if (resume.education.some((e) => e.school.trim())) {
    out.push('## Education');
    for (const e of resume.education) {
      if (!e.school.trim()) continue;
      out.push(`- **${e.school}** — ${e.degree} (${e.dates})${e.gpa ? ` · GPA: ${e.gpa}` : ''}`);
    }
    out.push('');
  }
  if (resume.skillGroups.some((g) => g.items.length > 0)) {
    out.push('## Skills');
    for (const g of resume.skillGroups) {
      if (g.items.length > 0) out.push(`- **${g.category}:** ${g.items.join(', ')}`);
    }
    out.push('');
  }
  return out.filter((line) => line !== undefined).join('\n');
}

export const RESUME_PLATFORM_COMPARISON: Array<{
  platform: string;
  vibe: string;
  freePdf: string;
  atsPower: string;
  aiOrCoaching: string;
  bestFeature: string;
  highlight?: boolean;
}> = [
  {
    platform: 'Tech Journal Studio (Ours)',
    vibe: '6 Pro Layouts + Proof-of-Work',
    freePdf: '100% Free Unlimited Vector PDF + .tex',
    atsPower: 'Live 0–100 ATS + JD Keyword Matcher',
    aiOrCoaching: 'Google XYZ Bullet Coach + Live Profile Sync',
    bestFeature: 'Auto-imports your solved DSA/SQL, Cert scores & Verified Portfolio',
    highlight: true,
  },
  {
    platform: 'Overleaf / Jake’s Resume',
    vibe: 'LaTeX Code-First CS Classic',
    freePdf: 'Free (Requires LaTeX coding)',
    atsPower: '99% Pure Text Parseability',
    aiOrCoaching: 'None',
    bestFeature: 'Dense 1-page FAANG/CS layout gold standard',
  },
  {
    platform: 'FlowCV',
    vibe: 'Clean Minimalist Visual Builder',
    freePdf: 'Free for 1 resume',
    atsPower: 'Good (Manual layout checks)',
    aiOrCoaching: 'Basic phrasing tips',
    bestFeature: 'Fine typography, margin & column visual sliders',
  },
  {
    platform: 'Reactive Resume',
    vibe: 'Open-Source Modular',
    freePdf: '100% Free, Zero Watermarks',
    atsPower: 'High clean structure',
    aiOrCoaching: 'BYO OpenAI API key',
    bestFeature: 'Privacy-first JSON import/export & split live preview',
  },
  {
    platform: 'Teal',
    vibe: 'Job Tracker + ATS Tailor',
    freePdf: 'Basic free / Teal+ paywall for deep match',
    atsPower: 'Strong Job Description Keyword Match',
    aiOrCoaching: 'Tailored JD rewrite prompts',
    bestFeature: 'Matching resume versions directly to job descriptions',
  },
  {
    platform: 'Enhancv / Novoresume / Kickresume',
    vibe: 'Design-Forward & Corporate Grids',
    freePdf: 'Paywall for pro templates / multi-page PDF',
    atsPower: 'Readability & cliché checks',
    aiOrCoaching: 'Content scorecard & AI bullet writer',
    bestFeature: 'Dark contrast headers, two-column grids & recruiter polish',
  },
];
