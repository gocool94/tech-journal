import { motion } from 'framer-motion';

interface ChallengeLogoBadgeProps {
  kind: 'code' | 'sql' | 'company' | 'de';
  size?: 'sm' | 'md';
}

export default function ChallengeLogoBadge({ kind, size = 'sm' }: ChallengeLogoBadgeProps) {
  const dim = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-11 w-11 rounded-2xl';

  const renderSvg = () => {
    switch (kind) {
      case 'sql':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="SQL Challenge">
            <rect width="40" height="40" rx="11" fill="#E6F7F5" />
            <ellipse cx="20" cy="14" rx="8.5" ry="3.2" fill="#008C7A" />
            <path d="M11.5 18.5c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2V26c0 1.8-3.8 3.2-8.5 3.2s-8.5-1.4-8.5-3.2v-7.5z" fill="#00A896" />
            <motion.rect
              x="12.5"
              y="14"
              width="15"
              height="1.8"
              rx="0.9"
              fill="#A7F3D0"
              animate={{ y: [0, 11, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        );

      case 'company':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Company Challenge">
            <rect width="40" height="40" rx="11" fill="#FEF3C7" />
            <rect x="10" y="15" width="20" height="14" rx="3" fill="#D97706" />
            <path d="M15.5 15v-2.2c0-1 .8-1.8 1.8-1.8h5.4c1 0 1.8.8 1.8 1.8V15" fill="none" stroke="#92400E" strokeWidth="2.2" />
            <motion.circle
              cx="20"
              cy="22"
              r="2.4"
              fill="#FFFBEB"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: '20px 22px' }}
            />
          </svg>
        );

      case 'de':
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Data Pipeline Challenge">
            <rect width="40" height="40" rx="11" fill="#18181B" />
            <path d="M11 20h18" stroke="#52525B" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="11" cy="20" r="3" fill="#30D158" />
            <motion.circle
              cx="20"
              cy="20"
              r="3.2"
              fill="#56CCF2"
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{ transformOrigin: '20px 20px' }}
            />
            <circle cx="29" cy="20" r="3" fill="#FF9F0A" />
          </svg>
        );

      case 'code':
      default:
        return (
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-label="Coding Challenge">
            <rect width="40" height="40" rx="11" fill="#E8F1FD" />
            <motion.path
              d="M15.5 14l-5.5 6 5.5 6"
              fill="none"
              stroke="#0071E3"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ x: [0, -1.2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
            <motion.path
              d="M24.5 14l5.5 6-5.5 6"
              fill="none"
              stroke="#CE412B"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ x: [0, 1.2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
            <path d="M21.5 13l-3 14" stroke="#1D1D1F" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <motion.span
      whileHover={{ scale: 1.12, rotate: -3 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden shadow-2xs ring-1 ring-black/[0.06] ${dim}`}
    >
      {renderSvg()}
    </motion.span>
  );
}
