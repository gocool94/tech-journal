import { motion } from 'framer-motion';

interface CourseLogoBadgeProps {
  slug: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<NonNullable<CourseLogoBadgeProps['size']>, string> = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-2xl',
  lg: 'h-12 w-12 rounded-2xl',
};

function normalizeSlug(slug: string): string {
  switch (slug) {
    case 'gen-ai-engineering':
      return 'gen-ai';
    case 'data-science-ml':
      return 'machine-learning';
    case 'data-analyst':
      return 'power-bi';
    case 'cloud-data-engineering':
      return 'cloud';
    case 'fastapi-python-backend':
      return 'fastapi-backend';
    case 'mobile-flutter-react-native':
      return 'fastapi-backend';
    case 'linux-networking-cs':
      return 'linux';
    case 'python-projects':
    case 'backend-python-projects':
      return 'python';
    case 'fastapi-projects':
      return 'fastapi-backend';
    case 'ai-projects':
      return 'ai-engineering';
    case 'ml-mlops-projects':
      return 'machine-learning';
    case 'react-typescript-projects':
      return 'javascript-ts';
    case 'java-spring-projects':
      return 'java';
    case 'dsa-visualizer-projects':
      return 'python-dsa-105';
    case 'system-design-lld-projects':
      return 'system-design';
    case 'sql-analytics-projects':
      return 'sql';
    case 'snowflake-de-projects':
      return 'snowflake';
    case 'rust-go-systems-projects':
      return 'rust';
    case 'cloud-devops-security-projects':
      return 'kubernetes';
    default:
      return slug;
  }
}

export default function CourseLogoBadge({ slug, size = 'md' }: CourseLogoBadgeProps) {
  const key = normalizeSlug(slug);

  const renderLogo = () => {
    switch (key) {
      case 'python':
      case 'dsa-python':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Python logo">
            <rect width="40" height="40" rx="11" fill="#F0F6FC" />
            {/* Blue upper snake */}
            <motion.path
              d="M19.8 8.5c-5.4 0-5.1 2.3-5.1 2.3v2.5h5.2v.8H12.7s-3.5-.4-3.5 5.1c0 5.5 3 5.3 3 5.3h1.8v-2.6s-.1-3 3-3h5.1s2.9.1 2.9-2.8V11.4s.4-2.9-5.2-2.9zm-2.8 1.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"
              fill="#3776AB"
              animate={{ y: [0, -1.2, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Yellow lower snake */}
            <motion.path
              d="M20.2 31.5c5.4 0 5.1-2.3 5.1-2.3v-2.5h-5.2v-.8h7.2s3.5.4 3.5-5.1c0-5.5-3-5.3-3-5.3H26v2.6s.1 3-3 3h-5.1s-2.9-.1-2.9 2.8v4.7s-.4 2.9 5.2 2.9zm2.8-1.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
              fill="#FFD43B"
              animate={{ y: [0, 1.2, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'rust':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Rust logo">
            <rect width="40" height="40" rx="11" fill="#FFF3EE" />
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <circle cx="20" cy="20" r="10.2" fill="none" stroke="#CE412B" strokeWidth="2.8" strokeDasharray="3.3 2.4" />
              <circle cx="20" cy="20" r="8.2" fill="none" stroke="#CE412B" strokeWidth="1.6" />
            </motion.g>
            <text
              x="20"
              y="24.2"
              textAnchor="middle"
              fill="#1D1D1F"
              fontSize="13.5"
              fontWeight="900"
              fontFamily="Georgia, serif"
            >
              R
            </text>
          </svg>
        );

      case 'java':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Java logo">
            <rect width="40" height="40" rx="11" fill="#FFF7ED" />
            <motion.path
              d="M16 14c-1.4-1.8 1.5-3.2 0-5M21 13.5c-1.4-1.8 1.5-3.2 0-5M25 14c-1.2-1.4 1.2-2.6 0-4"
              fill="none"
              stroke="#EA580C"
              strokeWidth="1.7"
              strokeLinecap="round"
              animate={{ y: [0, -1.6, 0], opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <path d="M12 18h14v5a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-5z" fill="#EA580C" />
            <path d="M26 19.5h2.4a2.5 2.5 0 0 1 0 5H26" fill="none" stroke="#EA580C" strokeWidth="1.8" />
            <ellipse cx="19" cy="31.2" rx="8.5" ry="1.6" fill="#1D4ED8" opacity="0.75" />
          </svg>
        );

      case 'javascript-ts':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="JavaScript and TypeScript logo">
            <rect width="40" height="40" rx="11" fill="#FEFCE8" />
            <motion.rect
              x="7.5"
              y="9"
              width="13"
              height="13"
              rx="3"
              fill="#F7DF1E"
              animate={{ y: [0, -1, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text x="14" y="18.2" textAnchor="middle" fill="#1D1D1F" fontSize="7.2" fontWeight="900" fontFamily="system-ui">JS</text>
            <motion.rect
              x="19.5"
              y="18"
              width="13"
              height="13"
              rx="3"
              fill="#3178C6"
              animate={{ y: [0, 1, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text x="26" y="27.2" textAnchor="middle" fill="#FFFFFF" fontSize="7.2" fontWeight="900" fontFamily="system-ui">TS</text>
          </svg>
        );

      case 'golang':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Go logo">
            <rect width="40" height="40" rx="11" fill="#ECFEFF" />
            <motion.g
              animate={{ x: [0, 1.5, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <line x1="7" y1="16" x2="12" y2="16" stroke="#00ADD8" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="6" y1="20" x2="11" y2="20" stroke="#00ADD8" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="8" y1="24" x2="12" y2="24" stroke="#00ADD8" strokeWidth="1.8" strokeLinecap="round" />
              <text x="24" y="24.5" textAnchor="middle" fill="#00ADD8" fontSize="13.5" fontWeight="900" fontFamily="system-ui">
                Go
              </text>
            </motion.g>
          </svg>
        );

      case 'python-dsa-105':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="105 Days DSA logo">
            <rect width="40" height="40" rx="11" fill="#EEF4FF" />
            <path d="M20 11L12.5 21M20 11L27.5 21M12.5 21L9.5 29M12.5 21L16.5 29M27.5 21L23.5 29M27.5 21L30.5 29" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
            <motion.circle cx="20" cy="11" r="3" fill="#0071E3" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 2.2, repeat: Infinity }} style={{ transformOrigin: '20px 11px' }} />
            <motion.circle cx="12.5" cy="21" r="2.7" fill="#3776AB" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.4 }} style={{ transformOrigin: '12.5px 21px' }} />
            <motion.circle cx="27.5" cy="21" r="2.7" fill="#FFD43B" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.8 }} style={{ transformOrigin: '27.5px 21px' }} />
            <circle cx="9.5" cy="29" r="2" fill="#0071E3" />
            <circle cx="16.5" cy="29" r="2" fill="#0071E3" />
            <circle cx="23.5" cy="29" r="2" fill="#0071E3" />
            <circle cx="30.5" cy="29" r="2" fill="#0071E3" />
          </svg>
        );

      case 'sql':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="SQL logo">
            <rect width="40" height="40" rx="11" fill="#E6F7F5" />
            <ellipse cx="20" cy="13" rx="9" ry="3.4" fill="#008C7A" />
            <motion.path
              d="M11 18c0 1.9 4 3.4 9 3.4s9-1.5 9-3.4v4.5c0 1.9-4 3.4-9 3.4s-9-1.5-9-3.4V18z"
              fill="#00A896"
              animate={{ opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
            <path d="M11 24.5c0 1.9 4 3.4 9 3.4s9-1.5 9-3.4v3.8c0 1.9-4 3.4-9 3.4s-9-1.5-9-3.4v-3.8z" fill="#028090" />
            <motion.rect
              x="12"
              y="13"
              width="16"
              height="1.6"
              rx="0.8"
              fill="#A7F3D0"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'snowflake':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Snowflake logo">
            <rect width="40" height="40" rx="11" fill="#EBF8FE" />
            <motion.g
              stroke="#29B5E8"
              strokeWidth="2.1"
              strokeLinecap="round"
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <line x1="20" y1="8.5" x2="20" y2="31.5" />
              <line x1="10" y1="14.2" x2="30" y2="25.8" />
              <line x1="30" y1="14.2" x2="10" y2="25.8" />
              <path d="M17.5 11.5L20 14l2.5-2.5M17.5 28.5L20 26l2.5 2.5" fill="none" strokeWidth="1.6" />
            </motion.g>
          </svg>
        );

      case 'databricks':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Databricks logo">
            <rect width="40" height="40" rx="11" fill="#FFF0ED" />
            <motion.polygon
              points="20,9 30,14.5 20,20 10,14.5"
              fill="#FF3621"
              animate={{ y: [0, -1.5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M10 20l10 5.5L30 20M10 25l10 5.5L30 25"
              fill="none"
              stroke="#FF3621"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ y: [0, 1, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'pyspark':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Apache Spark logo">
            <rect width="40" height="40" rx="11" fill="#FFF4ED" />
            <motion.path
              d="M21 8.5l2.5 7.5 7.5-2-5 6 5.5 5.5-7.8-1-2.7 7-2.6-7-7.7 1.2 5.3-5.6-5-6 7.4 1.9z"
              fill="#E25A1C"
              animate={{ scale: [1, 1.1, 1], rotate: [0, 8, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
            <circle cx="20.8" cy="20" r="2.2" fill="#FFD43B" />
          </svg>
        );

      case 'kafka':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Apache Kafka logo">
            <rect width="40" height="40" rx="11" fill="#F4F4F5" />
            <path d="M16 14v12M18.5 18l7-4M18.5 22l7 4" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
            <motion.circle cx="16" cy="20" r="3.2" fill="#18181B" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} style={{ transformOrigin: '16px 20px' }} />
            <circle cx="16" cy="11.5" r="2.5" fill="#fff" stroke="#18181B" strokeWidth="2" />
            <circle cx="16" cy="28.5" r="2.5" fill="#fff" stroke="#18181B" strokeWidth="2" />
            <motion.circle cx="27" cy="13.5" r="2.6" fill="#0071E3" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.8, repeat: Infinity }} />
            <motion.circle cx="27" cy="26.5" r="2.6" fill="#0071E3" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.9 }} />
          </svg>
        );

      case 'airflow':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Apache Airflow logo">
            <rect width="40" height="40" rx="11" fill="#EFF7FF" />
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <path d="M20 20c0-6 4-9.5 7.5-9.5C25 14 23 17 20 20z" fill="#017CEE" />
              <path d="M20 20c6 0 9.5 4 9.5 7.5C26 25 23 23 20 20z" fill="#00C7D4" />
              <path d="M20 20c0 6-4 9.5-7.5 9.5C15 26 17 23 20 20z" fill="#00A859" />
              <path d="M20 20c-6 0-9.5-4-9.5-7.5C14 15 17 17 20 20z" fill="#E43921" />
            </motion.g>
            <circle cx="20" cy="20" r="2.1" fill="#1D1D1F" />
          </svg>
        );

      case 'dbt':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="dbt logo">
            <rect width="40" height="40" rx="11" fill="#FFF1EE" />
            <motion.path
              d="M11 12l9 8-9 8V12zM29 12l-9 8 9 8V12z"
              fill="#FF694B"
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
            <polygon points="20,16 24,20 20,24 16,20" fill="#ffffff" />
          </svg>
        );

      case 'iceberg-lakehouse':
      case 'data-engineering':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Lakehouse Data Engineering logo">
            <rect width="40" height="40" rx="11" fill="#E0F2FE" />
            <motion.polygon
              points="20,9 29,21 11,21"
              fill="#0284C7"
              animate={{ y: [0, -1.2, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.polygon
              points="12,23 28,23 24,31 16,31"
              fill="#38BDF8"
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'duckdb-polars':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="DuckDB and Polars logo">
            <rect width="40" height="40" rx="11" fill="#18181B" />
            <motion.circle
              cx="16"
              cy="20"
              r="6.5"
              fill="#FFF000"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              style={{ transformOrigin: '16px 20px' }}
            />
            <motion.path
              d="M23 14h6.5l-3.5 6 4 6H23l3.5-6z"
              fill="#38BDF8"
              animate={{ x: [0, 1.5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
          </svg>
        );

      case 'pandas-numpy':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Pandas and NumPy logo">
            <rect width="40" height="40" rx="11" fill="#EEF2FF" />
            <motion.rect x="12" y="10" width="3.5" height="14" rx="1" fill="#150458" animate={{ y: [0, -1.5, 0] }} transition={{ duration: 2.2, repeat: Infinity }} />
            <motion.rect x="18" y="14" width="3.5" height="14" rx="1" fill="#4DABCF" animate={{ y: [0, 1.5, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }} />
            <motion.rect x="24" y="10" width="3.5" height="20" rx="1" fill="#E70488" animate={{ y: [0, -1, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }} />
          </svg>
        );

      case 'power-bi':
      case 'microsoft-fabric':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="BI & Fabric Analytics logo">
            <rect width="40" height="40" rx="11" fill="#FEF9C3" />
            <motion.rect x="10.5" y="21" width="4.5" height="9" rx="1.2" fill="#CA8A04" animate={{ scaleY: [0.8, 1.08, 0.8] }} transition={{ duration: 2, repeat: Infinity }} style={{ transformOrigin: '12.7px 30px' }} />
            <motion.rect x="17.5" y="16" width="4.5" height="14" rx="1.2" fill="#EAB308" animate={{ scaleY: [0.85, 1.08, 0.85] }} transition={{ duration: 2, repeat: Infinity, delay: 0.35 }} style={{ transformOrigin: '19.7px 30px' }} />
            <motion.rect x="24.5" y="10.5" width="4.5" height="19.5" rx="1.2" fill="#16A34A" animate={{ scaleY: [0.9, 1.06, 0.9] }} transition={{ duration: 2, repeat: Infinity, delay: 0.7 }} style={{ transformOrigin: '26.7px 30px' }} />
          </svg>
        );

      case 'data-modeling':
      case 'data-quality':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Modeling & Quality logo">
            <rect width="40" height="40" rx="11" fill="#ECFDF5" />
            <motion.path
              d="M20 9.5l8.5 3.8v6.4c0 5.3-3.6 9.9-8.5 11.4-4.9-1.5-8.5-6.1-8.5-11.4v-6.4L20 9.5z"
              fill="#10B981"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2.8, repeat: Infinity }}
              style={{ transformOrigin: '20px 20px' }}
            />
            <motion.path
              d="M15.8 20.3l2.8 2.8 5.6-5.8"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.8, 1, 0.8] }}
              style={{ transformOrigin: '20px 20px' }}
              transition={{ duration: 2.6, repeat: Infinity }}
            />
          </svg>
        );

      case 'ai-engineering':
      case 'gen-ai':
      case 'rag-systems':
      case 'ai-agents':
      case 'machine-learning':
      case 'mlops':
      case 'llms-local-finetuning':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="AI Engineering logo">
            <rect width="40" height="40" rx="11" fill="#1E1033" />
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#A78BFA" strokeWidth="1.6" />
              <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#38BDF8" strokeWidth="1.6" transform="rotate(60 20 20)" />
              <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#F472B6" strokeWidth="1.6" transform="rotate(120 20 20)" />
            </motion.g>
            <motion.circle
              cx="20"
              cy="20"
              r="3"
              fill="#ffffff"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );

      case 'docker-containers':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Docker logo">
            <rect width="40" height="40" rx="11" fill="#EBF5FF" />
            <motion.g animate={{ y: [0, -1.3, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>
              <rect x="12" y="13" width="4" height="3.5" rx="0.6" fill="#2496ED" />
              <rect x="17" y="13" width="4" height="3.5" rx="0.6" fill="#2496ED" />
              <rect x="17" y="8.8" width="4" height="3.5" rx="0.6" fill="#2496ED" />
              <rect x="22" y="13" width="4" height="3.5" rx="0.6" fill="#2496ED" />
              <path d="M9.5 19h19.5c.8 4.6-2.2 9.2-8.8 9.2-6 0-10.7-3.4-10.7-9.2z" fill="#0DB7ED" />
            </motion.g>
          </svg>
        );

      case 'kubernetes':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Kubernetes logo">
            <rect width="40" height="40" rx="11" fill="#EEF4FF" />
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <circle cx="20" cy="20" r="8.5" fill="none" stroke="#326CE5" strokeWidth="2.4" />
              <path
                d="M20 9.5v21M10.5 15l19 10M29.5 15l-19 10"
                stroke="#326CE5"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>
            <circle cx="20" cy="20" r="3" fill="#326CE5" />
          </svg>
        );

      case 'terraform-iac':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Terraform logo">
            <rect width="40" height="40" rx="11" fill="#F5F3FF" />
            <motion.polygon points="10,11 16.5,14.8 16.5,22 10,18.2" fill="#7B42BC" animate={{ y: [0, -1, 0] }} transition={{ duration: 2.2, repeat: Infinity }} />
            <motion.polygon points="17.8,15.5 24.3,19.3 24.3,26.5 17.8,22.7" fill="#5C4EE5" animate={{ y: [0, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }} />
            <polygon points="17.8,24 24.3,27.8 24.3,31 17.8,27.2" fill="#7B42BC" />
            <motion.polygon points="25.6,19.3 31,16.1 31,23.3 25.6,26.5" fill="#A78BFA" animate={{ y: [0, -1, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }} />
          </svg>
        );

      case 'git-github':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Git and GitHub logo">
            <rect width="40" height="40" rx="11" fill="#FFF1EE" />
            <path d="M14 11v18M14 23c0-5 12-4 12-9" fill="none" stroke="#F05032" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="14" cy="11" r="2.7" fill="#F05032" />
            <circle cx="14" cy="29" r="2.7" fill="#F05032" />
            <motion.circle
              cx="26"
              cy="14"
              r="3"
              fill="#1D1D1F"
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: '26px 14px' }}
            />
          </svg>
        );

      case 'linux':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Linux Terminal logo">
            <rect width="40" height="40" rx="11" fill="#141417" />
            <path d="M11 15l5 5-5 5" fill="none" stroke="#30D158" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <motion.rect
              x="19"
              y="23"
              width="9"
              height="2.4"
              rx="1"
              fill="#ffffff"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
          </svg>
        );

      case 'fastapi-backend':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="FastAPI Backend logo">
            <rect width="40" height="40" rx="11" fill="#009688" />
            <motion.path
              d="M21.5 9.5L13 21.5h6.5L18.5 30.5 27 18.5h-6.5z"
              fill="#ffffff"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );

      case 'cloud':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Cloud Architecture logo">
            <rect width="40" height="40" rx="11" fill="#EBF5FF" />
            <motion.path
              d="M14 27h13.5a4.5 4.5 0 0 0 .6-8.9A6 6 0 0 0 16.4 16a5 5 0 0 0-2.4 11z"
              fill="#0071E3"
              animate={{ y: [0, -1.4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'google':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Google Mastery logo">
            <rect width="40" height="40" rx="11" fill="#F8FAFF" />
            <motion.g
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <path d="M29.4 20.2c0-.7-.1-1.3-.2-2H20v3.8h5.3c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 2.9-4.3 2.9-7.3z" fill="#4285F4" />
              <path d="M20 29.8c2.6 0 4.9-.9 6.5-2.4l-3.2-2.5c-.9.6-2 .9-3.3.9-2.5 0-4.7-1.7-5.5-4h-3.3v2.6c1.6 3.2 5 5.4 8.8 5.4z" fill="#34A853" />
              <path d="M14.5 21.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8v-2.6h-3.3c-.7 1.3-1.1 2.8-1.1 4.4s.4 3.1 1.1 4.4l3.3-2.6z" fill="#FBBC05" />
              <path d="M20 14.2c1.4 0 2.7.5 3.7 1.5l2.8-2.8C24.9 11.4 22.6 10.2 20 10.2c-3.8 0-7.2 2.2-8.8 5.4l3.3 2.6c.8-2.3 3-4 5.5-4z" fill="#EA4335" />
            </motion.g>
          </svg>
        );

      case 'system-design':
      case 'interview':
      default:
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="System Design and Engineering logo">
            <rect width="40" height="40" rx="11" fill="#F0F4FF" />
            <path d="M20 12v16M12 20h16" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
            <motion.rect x="16" y="8.5" width="8" height="6" rx="1.5" fill="#0071E3" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.4, repeat: Infinity }} style={{ transformOrigin: '20px 11.5px' }} />
            <motion.rect x="8.5" y="17" width="6" height="6" rx="1.5" fill="#7B61FF" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.4, repeat: Infinity, delay: 0.6 }} style={{ transformOrigin: '11.5px 20px' }} />
            <motion.rect x="25.5" y="17" width="6" height="6" rx="1.5" fill="#7B61FF" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.4, repeat: Infinity, delay: 1.2 }} style={{ transformOrigin: '28.5px 20px' }} />
            <rect x="16" y="25.5" width="8" height="6" rx="1.5" fill="#1D1D1F" />
          </svg>
        );
    }
  };

  return (
    <motion.span
      whileHover={{ scale: 1.12, rotate: -2 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden shadow-xs ring-1 ring-black/[0.06] ${SIZE_CLASS[size]}`}
    >
      {renderLogo()}
    </motion.span>
  );
}
