import { motion } from 'framer-motion';
import type { CompanyId } from '../data/companyPrep';

interface CompanyLogoProps {
  companyId: CompanyId;
  className?: string;
  animated?: boolean;
}

export default function CompanyLogo({
  companyId,
  className = 'h-8 w-8',
  animated = false,
}: CompanyLogoProps) {
  const wrapClass = `inline-flex shrink-0 items-center justify-center ${className}`;

  const renderSvg = () => {
    switch (companyId) {
      case 'google':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Google logo">
            <rect width="40" height="40" rx="12" fill="#ffffff" />
            <motion.g
              animate={animated ? { scale: [1, 1.07, 1], rotate: [0, 4, 0] } : undefined}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <path
                d="M29.6 20.2c0-.7-.1-1.4-.2-2H20v3.9h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"
                fill="#4285F4"
              />
              <path
                d="M20 30c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H11v2.6C12.6 27.7 16 30 20 30z"
                fill="#34A853"
              />
              <path
                d="M14.3 21.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9v-2.6H11c-.7 1.4-1.1 2.9-1.1 4.5s.4 3.1 1.1 4.5l3.3-2.6z"
                fill="#FBBC05"
              />
              <path
                d="M20 13.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C24.9 10.9 22.7 10 20 10c-4 0-7.4 2.3-9 5.5l3.3 2.6c.8-2.4 3.1-4.2 5.7-4.2z"
                fill="#EA4335"
              />
            </motion.g>
          </svg>
        );

      case 'amazon':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Amazon logo">
            <rect width="40" height="40" rx="12" fill="#131921" />
            <text
              x="20"
              y="22"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="16"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              a
            </text>
            <motion.g
              animate={animated ? { x: [-1, 1.5, -1], scale: [1, 1.04, 1] } : undefined}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 27px' }}
            >
              <path
                d="M10.5 26.8c5.2 3.2 13.3 3.4 18.6.2"
                fill="none"
                stroke="#FF9900"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M26.8 25.3l2.9 1.3-1 3"
                fill="none"
                stroke="#FF9900"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          </svg>
        );

      case 'meta':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Meta logo">
            <rect width="40" height="40" rx="12" fill="#ffffff" />
            <motion.path
              d="M11.2 25.2c-2.3 0-3.7-1.9-3.7-4.8 0-3.7 2.2-6.9 5-6.9 2.3 0 4.3 2.1 7.5 6.5 3.2-4.4 5.2-6.5 7.5-6.5 2.8 0 5 3.2 5 6.9 0 2.9-1.4 4.8-3.7 4.8-2.2 0-3.9-1.8-6.9-5.8-3 4-4.7 5.8-6.9 5.8h-3.8z"
              fill="none"
              stroke="#0064E0"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={animated ? { scale: [1, 1.06, 1], opacity: [0.82, 1, 0.82] } : undefined}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );

      case 'microsoft':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Microsoft logo">
            <rect width="40" height="40" rx="12" fill="#ffffff" />
            <motion.rect
              x="9.5"
              y="9.5"
              width="9.5"
              height="9.5"
              rx="1.2"
              fill="#F25022"
              animate={animated ? { opacity: [0.75, 1, 0.75] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity, delay: 0 }}
            />
            <motion.rect
              x="21"
              y="9.5"
              width="9.5"
              height="9.5"
              rx="1.2"
              fill="#7FBA00"
              animate={animated ? { opacity: [0.75, 1, 0.75] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity, delay: 0.4 }}
            />
            <motion.rect
              x="9.5"
              y="21"
              width="9.5"
              height="9.5"
              rx="1.2"
              fill="#00A4EF"
              animate={animated ? { opacity: [0.75, 1, 0.75] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity, delay: 0.8 }}
            />
            <motion.rect
              x="21"
              y="21"
              width="9.5"
              height="9.5"
              rx="1.2"
              fill="#FFB900"
              animate={animated ? { opacity: [0.75, 1, 0.75] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity, delay: 1.2 }}
            />
          </svg>
        );

      case 'uber':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Uber logo">
            <rect width="40" height="40" rx="12" fill="#09090b" />
            <motion.rect
              x="11.5"
              y="11.5"
              width="17"
              height="17"
              rx="4.5"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              animate={animated ? { scale: [1, 1.08, 1] } : undefined}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
            <motion.rect
              x="17"
              y="17"
              width="6"
              height="6"
              rx="1.2"
              fill="#ffffff"
              animate={animated ? { rotate: [0, 90, 90] } : undefined}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );

      case 'stripe':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Stripe logo">
            <rect width="40" height="40" rx="12" fill="#635BFF" />
            <motion.path
              d="M19.3 15.8c0-1.1.9-1.6 2.3-1.6 2 0 4.5.6 6.4 1.7V10.6c-2.1-.9-4.3-1.3-6.4-1.3-5.2 0-8.7 2.7-8.7 7.2 0 7 9.6 5.9 9.6 8.9 0 1.3-1.1 1.7-2.6 1.7-2.3 0-5.1-.9-7.4-2.2v5.4c2.5 1.1 5 1.5 7.4 1.5 5.4 0 9.1-2.6 9.1-7.2 0-7.5-9.7-6.2-9.7-8.8z"
              fill="#ffffff"
              animate={animated ? { y: [0, -1.3, 0] } : undefined}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'netflix':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Netflix logo">
            <rect width="40" height="40" rx="12" fill="#141414" />
            <path d="M13 9.5h4.2v21H13z" fill="#B91C1C" />
            <path d="M22.8 9.5H27v21h-4.2z" fill="#B91C1C" />
            <motion.path
              d="M13 9.5h4.2l9.8 21h-4.2z"
              fill="#EF4444"
              animate={animated ? { opacity: [0.85, 1, 0.85] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
          </svg>
        );

      case 'snowflake-databricks':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Snowflake and Databricks logo">
            <rect width="40" height="40" rx="12" fill="#0B3A66" />
            <motion.g
              stroke="#29B5E8"
              strokeWidth="2.1"
              strokeLinecap="round"
              animate={animated ? { rotate: 360 } : undefined}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <line x1="20" y1="9" x2="20" y2="31" />
              <line x1="10.5" y1="14.5" x2="29.5" y2="25.5" />
              <line x1="29.5" y1="14.5" x2="10.5" y2="25.5" />
            </motion.g>
            <motion.polygon
              points="20,14.5 25,17.5 25,22.5 20,25.5 15,22.5 15,17.5"
              fill="#FF3621"
              stroke="#ffffff"
              strokeWidth="1.4"
              animate={animated ? { scale: [1, 1.12, 1] } : undefined}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );

      case 'ai-labs':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="AI Labs logo">
            <rect width="40" height="40" rx="12" fill="#1E1033" />
            <motion.g
              animate={animated ? { rotate: 360 } : undefined}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '20px 20px' }}
            >
              <circle cx="20" cy="20" r="8.5" fill="none" stroke="#A78BFA" strokeWidth="2" />
              <path
                d="M20 9.5v4.5M20 26v4.5M9.5 20H14M26 20h4.5M12.6 12.6l3.2 3.2M24.2 24.2l3.2 3.2M27.4 12.6l-3.2 3.2M15.8 24.2l-3.2 3.2"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>
            <motion.circle
              cx="20"
              cy="20"
              r="3.2"
              fill="#F472B6"
              animate={animated ? { scale: [1, 1.25, 1] } : undefined}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '20px 20px' }}
            />
          </svg>
        );
    }
  };

  if (!animated) {
    return <span className={wrapClass}>{renderSvg()}</span>;
  }

  return (
    <motion.span
      whileHover={{ scale: 1.12, rotate: -2 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
      className={wrapClass}
    >
      {renderSvg()}
    </motion.span>
  );
}
