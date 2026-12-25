import { Suspense, lazy, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import type { ThreeSceneVariant } from './ThreeHeroShowcase';

const LazyThreeHeroShowcase = lazy(() => import('./ThreeHeroShowcase'));

const ease = [0.22, 1, 0.36, 1] as const;

/** Fade + slide up when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  y = 40,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Headline where each word slides up from a mask. */
export function Words({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
}) {
  return (
    <motion.span
      className={`inline ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
    >
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block ${wordClassName}`}
            variants={{ hidden: { y: '110%' }, show: { y: 0 } }}
            transition={{ duration: 0.9, ease }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

function ScrollWord({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

/** Paragraph whose words light up as you scroll (Apple style). */
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord key={i} word={w} range={[i / words.length, (i + 1) / words.length]} progress={scrollYProgress} />
      ))}
    </p>
  );
}

interface TechLogoItem {
  name: string;
  to: string;
  svg: ReactNode;
}

const techLogos: TechLogoItem[] = [
  {
    name: 'Python',
    to: '/learn/python',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path
          fill="#387EB8"
          d="M63.4 8c-28 0-26.3 12.1-26.3 12.1l.1 12.6h26.8v3.8H26.6S8 34.4 8 62.6s16.2 27.2 16.2 27.2h9.7V76.7s-.5-16.2 15.9-16.2h26.6s15.4.2 15.4-14.9V20.9S94.1 8 63.4 8zm-14.8 8.6a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6z"
        />
        <path
          fill="#FFE052"
          d="M64.6 120c28 0 26.3-12.1 26.3-12.1l-.1-12.6H64v-3.8h37.4S120 93.6 120 65.4s-16.2-27.2-16.2-27.2h-9.7v13.1s.5 16.2-15.9 16.2H51.6s-15.4-.2-15.4 14.9v24.7S33.9 120 64.6 120zm14.8-8.6a4.8 4.8 0 1 1 0-9.6 4.8 4.8 0 0 1 0 9.6z"
        />
      </svg>
    ),
  },
  {
    name: 'Apache Airflow',
    to: '/learn/airflow',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path fill="#017CEE" d="M64 64L30 12c-4 6-4 18 4 28l30 24z" />
        <path fill="#00C7D4" d="M64 64L96 98c10-6 18-18 20-34H64z" />
        <path fill="#00D46A" d="M64 64l52-34c-6-4-18-4-28 4L64 64z" />
        <path fill="#E43921" d="M64 64L32 30C22 36 14 48 12 64h52z" />
        <path fill="#FF7A00" d="M64 64L12 98c6 4 18 4 28-4l24-30z" />
        <path fill="#7B61FF" d="M64 64l34 52c4-6 4-18-4-28L64 64z" />
        <circle cx="64" cy="64" r="8" fill="#1D1D1F" />
      </svg>
    ),
  },
  {
    name: 'Microsoft Azure',
    to: '/learn/cloud',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path fill="#0078D4" d="M43.2 14h28.4L41.8 102.6a6 6 0 0 1-5.7 4H14.5a5 5 0 0 1-4.7-6.7L37.5 18a6 6 0 0 1 5.7-4z" />
        <path fill="#00BCF2" d="M98.8 75.5H49.4a3 3 0 0 0-2.1 5.2l31.4 30.2a6 6 0 0 0 4.2 1.7h30.6a5 5 0 0 0 4.7-6.7L97.5 44l-21 31.5h22.3z" />
        <path fill="#005BA1" d="M43.2 14a6 6 0 0 0-5.7 4.1L10 99.8a5 5 0 0 0 4.7 6.8h22a6 6 0 0 0 5.4-3.8l12.2-31.2 26.8 33.3a6 6 0 0 0 4.4 1.7h27.8L75.6 14H43.2z" opacity=".35" />
      </svg>
    ),
  },
  {
    name: 'Apache Spark',
    to: '/learn/pyspark',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path
          fill="#E25A1C"
          d="M77 10l6 32 31-9-20 25 22 24-32-3-11 31-9-31-31 8 19-26-21-24 32 4L77 10zm-3 36l-10 15 16 11 10-16-16-10z"
        />
      </svg>
    ),
  },
  {
    name: 'AWS',
    to: '/learn/cloud',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <text x="14" y="68" fill="#232F3E" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="42">
          aws
        </text>
        <path
          fill="#FF9900"
          d="M18 82c26 17 62 17 88 2 2-1 4 1 2 3-18 17-66 19-92-2-2-1 0-4 2-3zm84-5c4-2 10-1 11 1 1 2-1 8-4 12-1 2-3 1-2-1 2-4 3-8 1-9-1-2-5-1-7 0-2 0-1-2 1-3z"
        />
      </svg>
    ),
  },
  {
    name: 'Google Cloud',
    to: '/learn/cloud',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path fill="#EA4335" d="M81 44l14-14 1-6C81 11 58 9 41 21c-9 6-15 16-18 27l6-1 20-3s2-3 4-4c9-9 23-8 28 4z" />
        <path fill="#4285F4" d="M106 51c-3-11-10-20-19-26L73 39c6 5 10 12 10 21v3c10 0 18 8 18 18s-8 18-18 18H65l-3 4v14l3 3h18c20 0 37-17 37-37 0-13-6-25-14-32z" />
        <path fill="#34A853" d="M45 120h20V99H45c-3 0-6-1-8-2l-6 2-12 12-1 5c6 3 13 4 22 4z" />
        <path fill="#FBBC05" d="M45 46C25 46 8 63 8 83c0 12 6 23 15 30l15-15c-6-3-9-9-9-15 0-10 8-18 18-18 7 0 12 3 15 9l15-15C70 51 58 46 45 46z" />
      </svg>
    ),
  },
  {
    name: 'SQL & Databases',
    to: '/learn/sql',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <ellipse cx="64" cy="28" rx="42" ry="14" fill="#336791" />
        <path fill="#4479A1" d="M22 28v24c0 8 19 14 42 14s42-6 42-14V28c0 8-19 14-42 14S22 36 22 28z" />
        <path fill="#336791" d="M22 52v24c0 8 19 14 42 14s42-6 42-14V52c0 8-19 14-42 14S22 60 22 52z" />
        <path fill="#264D6E" d="M22 76v24c0 8 19 14 42 14s42-6 42-14V76c0 8-19 14-42 14S22 84 22 76z" />
      </svg>
    ),
  },
  {
    name: 'Snowflake',
    to: '/learn/data-engineering',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <g fill="none" stroke="#29B5E8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M64 14v100M21 39l86 50M107 39L21 89" />
          <path d="M50 24l14 12 14-12M50 104l14-12 14 12M23 55l16-4-4-16M105 73l-16 4 4 16M93 35l-4 16 16 4M35 93l4-16-16-4" />
        </g>
      </svg>
    ),
  },
  {
    name: 'Apache Kafka',
    to: '/learn/system-design',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <g fill="none" stroke="#1D1D1F" strokeWidth="7">
          <circle cx="46" cy="64" r="14" />
          <circle cx="88" cy="28" r="11" />
          <circle cx="88" cy="100" r="11" />
          <circle cx="96" cy="64" r="11" />
          <circle cx="46" cy="20" r="9" />
          <circle cx="46" cy="108" r="9" />
          <path d="M46 29v21M46 78v21M57 55l22-19M57 73l22 19M60 64h25" />
        </g>
      </svg>
    ),
  },
  {
    name: 'Linux',
    to: '/learn/linux',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <rect x="14" y="22" width="100" height="84" rx="18" fill="#1D1D1F" />
        <path d="M36 52l16 12-16 12" fill="none" stroke="#30D158" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 76h26" fill="none" stroke="#FCC624" strokeWidth="8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Docker',
    to: '/learn/data-engineering',
    svg: (
      <svg viewBox="0 0 128 128" className="h-10 w-10">
        <path
          fill="#2496ED"
          d="M72 48h12v11H72zm-15 0h12v11H57zm-15 0h12v11H42zm-15 0h12v11H27zm15-14h12v11H42zm15 0h12v11H57zm15 0h12v11H72zM57 20h12v11H57zm53 38c-3-2-10-3-15-1-1-5-4-9-8-12l-3-2-2 3c-3 4-3 11-1 15-3 2-8 2-11 2H14c-1 10 1 23 9 31 8 8 20 12 35 12 29 0 50-13 59-38 4 0 11 0 15-7-1-1-1-2-2-3z"
        />
      </svg>
    ),
  },
];

/** Infinite horizontal train marquee of official technology logos. */
export function Marquee({ items: _items }: { items?: string[] }) {
  const row = [...techLogos, ...techLogos];
  return (
    <div className="overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-marquee items-center gap-6 whitespace-nowrap hover:[animation-play-state:paused]">
        {row.map((tech, i) => (
          <Link
            key={`${tech.name}-${i}`}
            to={tech.to}
            title={tech.name}
            className="group flex items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white px-6 py-4 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-apple-blue/30 hover:shadow-lg"
          >
            <div className="shrink-0 transition-transform duration-300 group-hover:scale-110">
              {tech.svg}
            </div>
            <span className="text-sm font-semibold tracking-tight text-apple-text group-hover:text-apple-blue">
              {tech.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Page heading used across inner pages. */
export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <header className="w-full pb-10 pt-10 text-center sm:pt-14">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="text-lg font-semibold text-apple-blue"
      >
        {eyebrow}
      </motion.p>
      <h1 className="mt-2 text-5xl font-semibold leading-[1.05] sm:text-7xl">
        <Words text={title} />
      </h1>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease }}
          className="mx-auto mt-5 max-w-2xl text-xl text-apple-gray"
        >
          {subtitle}
        </motion.p>
      )}
    </header>
  );
}

/** Futuristic 3D tilt container with magnetic cursor glare & smooth depth. */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      animate={{
        rotateX: tilt.rx,
        rotateY: tilt.ry,
        scale: tilt.active ? 1.015 : 1,
      }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className={`relative ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 55%)`,
        }}
      />
    </motion.div>
  );
}

/** Holographic 3D Three.js header stage for inner hubs and banners. */
export function ThreeBannerStage({
  eyebrow,
  title,
  subtitle,
  variant = 'hero',
  badge,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  variant?: ThreeSceneVariant;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="holo-dark-panel overflow-hidden rounded-3xl border border-white/10 p-6 text-white sm:rounded-[2rem] sm:p-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px] opacity-30" />
      <div className="relative grid items-center gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#56ccf2] backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#30d158]" />
              {eyebrow}
            </span>
            {badge}
          </div>
          <h1 className="text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            <Words text={title} wordClassName="text-white" />
          </h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease }}
              className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base"
            >
              {subtitle}
            </motion.p>
          )}
          {actions && <div className="flex flex-wrap items-center gap-3 pt-1">{actions}</div>}
        </div>

        <div className="relative hidden h-52 sm:block lg:col-span-4 lg:h-60">
          <Suspense fallback={null}>
            <LazyThreeHeroShowcase variant={variant} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

export { ease };
