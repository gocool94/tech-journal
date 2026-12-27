import { motion } from 'framer-motion';
import type { CompanyId } from '../data/companyPrep';
import CourseLogoBadge from './CourseLogoBadge';

interface ThemePalette {
  bg: string;
  glowA: string;
  glowB: string;
  accent: string;
  tag: string;
}

function getCourseTheme(slug: string): ThemePalette {
  switch (slug) {
    case 'google':
      return {
        bg: 'from-[#eef4ff] via-[#f8fbff] to-[#fef9e7]',
        glowA: 'bg-[#4285F4]/25',
        glowB: 'bg-[#34A853]/25',
        accent: '#4285F4',
        tag: 'GOOGLE · L3–L5',
      };
    case 'python':
    case 'python-projects':
    case 'backend-python-projects':
    case 'dsa-python':
      return {
        bg: 'from-[#e8f2fc] via-[#f4f8ff] to-[#fef9e7]',
        glowA: 'bg-[#3776AB]/20',
        glowB: 'bg-[#FFD43B]/30',
        accent: '#3776AB',
        tag: 'PYTHON',
      };
    case 'rust':
    case 'rust-go-systems-projects':
      return {
        bg: 'from-[#fff1ec] via-[#fff7f4] to-[#ffe6dc]',
        glowA: 'bg-[#CE412B]/25',
        glowB: 'bg-[#f97316]/20',
        accent: '#CE412B',
        tag: 'SYSTEMS · RUST',
      };
    case 'java':
    case 'java-spring-projects':
      return {
        bg: 'from-[#fff7ed] via-[#fffbeb] to-[#eff6ff]',
        glowA: 'bg-[#EA580C]/25',
        glowB: 'bg-[#1D4ED8]/20',
        accent: '#EA580C',
        tag: 'JVM · JAVA',
      };
    case 'javascript-ts':
      return {
        bg: 'from-[#fefce8] via-[#f8fafc] to-[#eff6ff]',
        glowA: 'bg-[#FACC15]/30',
        glowB: 'bg-[#3178C6]/25',
        accent: '#2563EB',
        tag: 'JS & TYPESCRIPT',
      };
    case 'golang':
      return {
        bg: 'from-[#ecfeff] via-[#f0fdfa] to-[#e0f2fe]',
        glowA: 'bg-[#00ADD8]/25',
        glowB: 'bg-[#0284C7]/20',
        accent: '#0891B2',
        tag: 'CONCURRENCY · GO',
      };
    case 'python-dsa-105':
    case 'dsa-visualizer-projects':
      return {
        bg: 'from-[#e8f1fd] via-[#f5f3ff] to-[#eef6ff]',
        glowA: 'bg-[#0071E3]/25',
        glowB: 'bg-[#7B61FF]/20',
        accent: '#0071E3',
        tag: 'ALGORITHMS',
      };
    case 'sql':
    case 'sql-analytics-projects':
    case 'data-modeling':
    case 'data-quality':
      return {
        bg: 'from-[#e6f7f5] via-[#f0fdfa] to-[#ecfeff]',
        glowA: 'bg-[#008C7A]/20',
        glowB: 'bg-[#10B981]/20',
        accent: '#008C7A',
        tag: 'SQL & DATA',
      };
    case 'snowflake':
    case 'snowflake-de-projects':
    case 'iceberg-lakehouse':
    case 'data-engineering':
      return {
        bg: 'from-[#e0f2fe] via-[#f0f9ff] to-[#e6f7ff]',
        glowA: 'bg-[#29B5E8]/25',
        glowB: 'bg-[#0284C7]/20',
        accent: '#0284C7',
        tag: 'LAKEHOUSE',
      };
    case 'databricks':
    case 'pyspark':
    case 'dbt':
      return {
        bg: 'from-[#fff1ee] via-[#fff7f5] to-[#ffeae5]',
        glowA: 'bg-[#FF3621]/20',
        glowB: 'bg-[#FF694B]/20',
        accent: '#FF3621',
        tag: 'SPARK & DBT',
      };
    case 'kafka':
    case 'linux':
    case 'linux-networking-cs':
    case 'duckdb-polars':
      return {
        bg: 'from-[#18181b] via-[#27272a] to-[#111827]',
        glowA: 'bg-[#38bdf8]/25',
        glowB: 'bg-[#30d158]/20',
        accent: '#38bdf8',
        tag: 'ENGINE CORE',
      };
    case 'ai-engineering':
    case 'ai-projects':
    case 'gen-ai':
    case 'gen-ai-engineering':
    case 'rag-systems':
    case 'ai-agents':
    case 'machine-learning':
    case 'ml-mlops-projects':
    case 'data-science-ml':
    case 'mlops':
    case 'llms-local-finetuning':
      return {
        bg: 'from-[#1e1033] via-[#2a1747] to-[#172554]',
        glowA: 'bg-[#a78bfa]/30',
        glowB: 'bg-[#38bdf8]/25',
        accent: '#a78bfa',
        tag: 'AI & NEURAL',
      };
    case 'docker-containers':
    case 'kubernetes':
    case 'cloud':
    case 'cloud-data-engineering':
    case 'cloud-devops-security-projects':
      return {
        bg: 'from-[#e8f3ff] via-[#eff6ff] to-[#e0f2fe]',
        glowA: 'bg-[#326CE5]/20',
        glowB: 'bg-[#0DB7ED]/25',
        accent: '#2563eb',
        tag: 'CLOUD INFRA',
      };
    case 'terraform-iac':
    case 'system-design':
    case 'system-design-lld-projects':
    case 'interview':
      return {
        bg: 'from-[#f3e8ff] via-[#f5f3ff] to-[#eef2ff]',
        glowA: 'bg-[#7B42BC]/25',
        glowB: 'bg-[#6366f1]/20',
        accent: '#7B42BC',
        tag: 'ARCHITECTURE',
      };
    case 'git-github':
      return {
        bg: 'from-[#fff1ee] via-[#fff5f5] to-[#fef2f2]',
        glowA: 'bg-[#F05032]/20',
        glowB: 'bg-[#1d1d1f]/10',
        accent: '#F05032',
        tag: 'VERSIONING',
      };
    case 'fastapi-backend':
    case 'fastapi-python-backend':
    case 'fastapi-projects':
    case 'mobile-flutter-react-native':
      return {
        bg: 'from-[#e6fffa] via-[#f0fdfa] to-[#ccfbf1]',
        glowA: 'bg-[#009688]/25',
        glowB: 'bg-[#14b8a6]/20',
        accent: '#009688',
        tag: 'FAST API',
      };
    case 'react-typescript-projects':
      return {
        bg: 'from-[#fefce8] via-[#fffbeb] to-[#eff6ff]',
        glowA: 'bg-[#007ACC]/25',
        glowB: 'bg-[#EAB308]/25',
        accent: '#007ACC',
        tag: 'REACT & TS',
      };
    case 'power-bi':
    case 'data-analyst':
    case 'microsoft-fabric':
    case 'pandas-numpy':
    default:
      return {
        bg: 'from-[#fefce8] via-[#fffbeb] to-[#ecfdf5]',
        glowA: 'bg-[#EAB308]/25',
        glowB: 'bg-[#10B981]/20',
        accent: '#CA8A04',
        tag: 'ANALYTICS',
      };
  }
}

function isDarkCourseTheme(slug: string): boolean {
  return [
    'kafka',
    'linux',
    'linux-networking-cs',
    'duckdb-polars',
    'ai-engineering',
    'ai-projects',
    'ml-mlops-projects',
    'gen-ai',
    'gen-ai-engineering',
    'rag-systems',
    'ai-agents',
    'machine-learning',
    'data-science-ml',
    'mlops',
    'llms-local-finetuning',
  ].includes(slug);
}

/**
 * Full-width animated mini-stage placed at the top of each Course or Roadmap card,
 * pairing the animated SVG emblem with topic-matched ambient motion inside the tile.
 */
export function CourseTileScene({
  slug,
  rightSlot,
}: {
  slug: string;
  rightSlot?: React.ReactNode;
}) {
  const theme = getCourseTheme(slug);
  const dark = isDarkCourseTheme(slug);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.bg} p-3.5 ring-1 ring-black/[0.05]`}
    >
      {/* Orbiting ambient aura blobs inside the tile */}
      <motion.div
        animate={{ x: [0, 18, -8, 0], y: [0, -10, 8, 0], scale: [1, 1.18, 0.96, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl ${theme.glowA}`}
      />
      <motion.div
        animate={{ x: [0, -14, 10, 0], y: [0, 10, -6, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className={`pointer-events-none absolute -bottom-6 left-10 h-20 w-20 rounded-full blur-2xl ${theme.glowB}`}
      />

      {/* Animated SVG pattern line unique to theme */}
      <svg
        viewBox="0 0 260 56"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d="M0 44 Q 65 24, 130 38 T 260 22"
          fill="none"
          stroke={theme.accent}
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeDasharray="6 6"
          animate={{ strokeDashoffset: [0, -48] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
        />
        <motion.circle
          cx="48"
          cy="14"
          r="2.2"
          fill={theme.accent}
          fillOpacity="0.35"
          animate={{ y: [0, -5, 0], opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="188"
          cy="18"
          r="2.6"
          fill={theme.accent}
          fillOpacity="0.35"
          animate={{ y: [0, 5, 0], opacity: [0.2, 0.75, 0.2] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        />
        <motion.circle
          cx="228"
          cy="40"
          r="1.8"
          fill={theme.accent}
          fillOpacity="0.4"
          animate={{ scale: [1, 1.8, 1], opacity: [0.25, 0.75, 0.25] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          style={{ transformOrigin: '228px 40px' }}
        />
      </svg>

      {/* Hover Sweep Glint */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition duration-700 group-hover:left-[120%] group-hover:opacity-100"
      />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <motion.span
              animate={{ scale: [1, 1.28, 1], opacity: [0.35, 0, 0.35] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute -inset-1 rounded-2xl border"
              style={{ borderColor: theme.accent }}
            />
            <CourseLogoBadge slug={slug} size="md" />
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${
              dark ? 'bg-white/15 text-white' : 'bg-white/85 text-apple-text shadow-2xs'
            }`}
          >
            {theme.tag}
          </span>
        </div>

        {rightSlot && <div className="relative z-10 flex items-center gap-1.5">{rightSlot}</div>}
      </div>
    </div>
  );
}

const COMPANY_RING_COLOR: Record<CompanyId, string> = {
  google: '#4285F4',
  amazon: '#FF9900',
  meta: '#0064E0',
  microsoft: '#00A4EF',
  uber: '#18181b',
  stripe: '#635BFF',
  netflix: '#EF4444',
  'snowflake-databricks': '#29B5E8',
  'ai-labs': '#A78BFA',
};

export function CompanyTileGlow({ companyId }: { companyId: CompanyId }) {
  const color = COMPANY_RING_COLOR[companyId];
  return (
    <>
      <motion.div
        animate={{ scale: [1, 1.22, 1], opacity: [0.16, 0.32, 0.16] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full blur-xl"
        style={{ backgroundColor: color }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition duration-700 group-hover:left-[120%] group-hover:opacity-100"
      />
    </>
  );
}

export function ChallengeCardScene({ kind }: { kind: 'company' | 'sql' | 'de' | 'code' }) {
  const stroke = '#ffffff';
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={{ x: [0, 20, -10, 0], y: [0, -12, 8, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-2xl"
      />
      <motion.div
        animate={{ x: [0, -12, 12, 0], y: [0, 8, -8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -bottom-8 left-4 h-24 w-24 rounded-full bg-white/10 blur-xl"
      />
      <svg viewBox="0 0 240 120" className="h-full w-full opacity-20" preserveAspectRatio="none" aria-hidden="true">
        {kind === 'sql' && (
          <>
            <motion.line
              x1="15"
              y1="25"
              x2="225"
              y2="25"
              stroke={stroke}
              strokeWidth="1.5"
              strokeDasharray="6 6"
              animate={{ strokeDashoffset: [0, -36] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            />
            <motion.rect
              x="160"
              y="48"
              width="65"
              height="36"
              rx="6"
              fill="none"
              stroke={stroke}
              strokeWidth="1.4"
              animate={{ opacity: [0.3, 0.85, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
          </>
        )}
        {kind === 'company' && (
          <motion.circle
            cx="195"
            cy="68"
            r="34"
            fill="none"
            stroke={stroke}
            strokeWidth="1.6"
            strokeDasharray="5 5"
            animate={{ rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '195px 68px' }}
          />
        )}
        {kind === 'de' && (
          <motion.path
            d="M120 90 C150 40, 190 95, 230 35"
            fill="none"
            stroke={stroke}
            strokeWidth="1.8"
            strokeDasharray="7 5"
            animate={{ strokeDashoffset: [0, -48] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
          />
        )}
        {kind === 'code' && (
          <motion.path
            d="M165 45 L145 65 L165 85 M195 45 L215 65 L195 85"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 2.8, repeat: Infinity }}
            style={{ transformOrigin: '180px 65px' }}
          />
        )}
      </svg>
      <motion.div
        aria-hidden="true"
        className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition duration-700 group-hover:left-[120%] group-hover:opacity-100"
      />
    </div>
  );
}
