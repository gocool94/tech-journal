import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  GraduationCap,
  History,
  Lock,
  LogOut,
  Mail,
  PlayCircle,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { auth, useAuth } from '../lib/auth';
import { streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { lessonCount } from '../data/learning';
import { problems } from '../data/problems';
import { site } from '../data/site';
import { ease } from './motion';

const goalOptions = [
  { label: 'Python (Basic to Advanced)', to: '/learn/python' },
  { label: 'Data Engineering', to: '/roadmap/data-engineering' },
  { label: 'SQL & Data Analytics', to: '/learn/sql' },
  { label: 'Generative AI & LLMs', to: '/roadmap/gen-ai-engineering' },
  { label: 'Coding Interview Practice', to: '/practice' },
];

type AuthMode = 'signin' | 'signup';

export default function AuthModal() {
  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [goal, setGoal] = useState(goalOptions[0].label);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const days = streak(p.days);
  const totalLessons = topics.reduce((sum, t) => sum + lessonCount(t), 0);
  const latestWatch = p.history[0];

  // Dismissible GeeksforGeeks-style auto-prompt on first load
  useEffect(() => {
    if (user || auth.isPromptDismissed()) return;
    const timer = window.setTimeout(() => {
      if (!auth.isPromptDismissed()) {
        setMode('signup');
        setOpen(true);
      }
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode?: AuthMode }>).detail;
      if (detail?.mode) setMode(detail.mode);
      setError(null);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        auth.dismissPrompt();
        setOpen(false);
      }
    };
    window.addEventListener('tj:open-auth-modal', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('tj:open-auth-modal', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleClose = () => {
    auth.dismissPrompt();
    setError(null);
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res =
      mode === 'signup'
        ? await auth.signUp({ name, email, password, goal })
        : await auth.signIn({ email, password });

    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    setPassword('');
    setOpen(false);
  };

  const initials = (user?.name || 'ST')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white shadow-2xl"
          >
            {/* Top-Right Dismiss Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close sign in prompt"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="relative overflow-hidden bg-[#141417] px-7 pb-7 pt-8 text-white">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-apple-blue/30 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 left-1/4 h-40 w-40 rounded-full bg-[#7b61ff]/25 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {user ? 'Signed-In Student Account' : `${site.brand} · Free Student Account`}
                </div>

                {user ? (
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-apple-blue to-[#7b61ff] text-lg font-bold text-white shadow-md">
                      {initials}
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight">{user.name}</h2>
                      <p className="text-xs text-white/65">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90">
                        Track: {user.goal}
                      </span>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                      {mode === 'signup' ? 'Create your free learning account.' : 'Welcome back.'}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/70 sm:text-sm">
                      Automatically track every video you watch, every course you start, and your coding streak under your own profile.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Body */}
            {user ? (
              <div className="space-y-5 p-7">
                {/* Per-User Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <History className="mx-auto h-5 w-5 text-apple-blue" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">{p.history.length}</p>
                    <p className="text-[11px] text-apple-gray">Videos Seen</p>
                  </div>
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <GraduationCap className="mx-auto h-5 w-5 text-[#248a3d]" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">
                      {p.lessons.length}
                      <span className="text-xs font-normal text-apple-gray">/{totalLessons}</span>
                    </p>
                    <p className="text-[11px] text-apple-gray">Completed</p>
                  </div>
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <Flame className="mx-auto h-5 w-5 text-[#ff9500]" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">{days}d</p>
                    <p className="text-[11px] text-apple-gray">Day Streak</p>
                  </div>
                </div>

                {/* Last Watched Video Card */}
                {latestWatch && (
                  <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/50 p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-apple-gray">
                      <span className="inline-flex items-center gap-1.5 text-apple-blue">
                        <Clock className="h-3.5 w-3.5" /> Last Watched Video
                      </span>
                      <span>{latestWatch.courseTitle}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-apple-text">
                      Lesson {latestWatch.lessonNumber}: {latestWatch.lessonTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/learn/${latestWatch.courseSlug}/${latestWatch.lessonId}`);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Resume Video <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate('/my-learning');
                    }}
                    className="btn btn-primary w-full justify-between !py-3 text-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <History className="h-4 w-4" />
                      View My Learning &amp; Watch History
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="flex items-center justify-between rounded-2xl bg-apple-bg px-4 py-2.5 text-xs text-apple-gray">
                    <span className="inline-flex items-center gap-1.5">
                      <Code2 className="h-4 w-4 text-[#248a3d]" />
                      IDE Problems Solved: <strong className="text-apple-text">{p.solved.length}/{problems.length}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        auth.signOut();
                        setOpen(false);
                      }}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-apple-text hover:text-[#d70015]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-7">
                {/* Sign In / Create Account Switcher */}
                <div className="grid grid-cols-2 rounded-2xl bg-apple-bg p-1">
                  {([
                    { id: 'signup', label: 'Create Account' },
                    { id: 'signin', label: 'Sign In' },
                  ] as const).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setMode(t.id);
                        setError(null);
                      }}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        mode === t.id
                          ? 'bg-white text-apple-text shadow-sm'
                          : 'text-apple-gray hover:text-apple-text'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-2xl bg-[#fff2f2] px-4 py-3 text-xs font-medium text-[#d70015]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                      Full Name
                    </label>
                    <div className="flex items-center gap-2.5 rounded-2xl border border-black/10 bg-apple-bg/60 px-4 py-2.5 focus-within:border-apple-blue focus-within:bg-white">
                      <User className="h-4 w-4 text-apple-gray" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Karthik S"
                        className="w-full bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-gray"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                    Email Address
                  </label>
                  <div className="flex items-center gap-2.5 rounded-2xl border border-black/10 bg-apple-bg/60 px-4 py-2.5 focus-within:border-apple-blue focus-within:bg-white">
                    <Mail className="h-4 w-4 text-apple-gray" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-gray"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                    Password
                  </label>
                  <div className="flex items-center gap-2.5 rounded-2xl border border-black/10 bg-apple-bg/60 px-4 py-2.5 focus-within:border-apple-blue focus-within:bg-white">
                    <Lock className="h-4 w-4 text-apple-gray" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                      className="w-full bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-gray"
                    />
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                      Primary Learning Goal
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {goalOptions.map((g) => {
                        const active = goal === g.label;
                        return (
                          <button
                            key={g.label}
                            type="button"
                            onClick={() => setGoal(g.label)}
                            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                              active
                                ? 'bg-apple-text text-white shadow-sm'
                                : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-apple-gray">
                  <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-apple-text">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" /> 100% Free Forever
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-apple-text">
                    <CheckCircle2 className="h-3.5 w-3.5 text-apple-blue" /> Separate History Per User
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary w-full justify-center !py-3 text-sm shadow-lg shadow-apple-blue/20 disabled:opacity-60"
                  >
                    {mode === 'signup' ? `Create Account & Track Progress` : `Sign In to ${site.brand}`}
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full py-1.5 text-center text-xs font-medium text-apple-gray transition hover:text-apple-text"
                  >
                    Skip for now · Continue as Guest
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
