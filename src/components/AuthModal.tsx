import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Flame,
  GraduationCap,
  LogOut,
  Mail,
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

export default function AuthModal() {
  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState(goalOptions[0].label);

  const days = streak(p.days);
  const totalLessons = topics.reduce((sum, t) => sum + lessonCount(t), 0);

  // GeeksforGeeks-style auto-prompt on page load if not signed in & not dismissed this session
  useEffect(() => {
    if (user || auth.isPromptDismissed()) return;
    const timer = window.setTimeout(() => {
      if (!auth.isPromptDismissed()) {
        setOpen(true);
      }
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [user]);

  // Listen for manual "Sign In" or Profile button clicks in the header
  useEffect(() => {
    const onOpen = () => setOpen(true);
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
    setOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || email.split('@')[0] || 'Student';
    const cleanEmail = email.trim();
    if (!cleanEmail) return;
    auth.signIn({
      name: cleanName,
      email: cleanEmail,
      goal,
    });
    setOpen(false);
  };

  const initials = (user?.name || 'ST')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const targetRoute =
    goalOptions.find((g) => g.label === (user?.goal || goal))?.to || '/learn/python';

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
            className="relative w-full max-w-lg overflow-hidden rounded-[2rem] bg-white shadow-2xl"
          >
            {/* Top-Right Dismiss Button (✕) so content is never hard-blocked */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close sign in prompt"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Dark Apple Gradient Header */}
            <div className="relative overflow-hidden bg-[#141417] px-7 pb-7 pt-8 text-white">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-apple-blue/30 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 left-1/4 h-40 w-40 rounded-full bg-[#7b61ff]/25 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {user ? 'Student Profile' : `${site.brand} · Free Student Account`}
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
                      Track your learning flow.
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/70 sm:text-sm">
                      Sign in for free to save your 67-lesson Python progress, roadmap checkmarks, and coding streak in your browser.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Modal Body */}
            {user ? (
              <div className="space-y-6 p-7">
                {/* Student Stats Grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <Flame className="mx-auto h-5 w-5 text-[#ff9500]" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">{days}d</p>
                    <p className="text-[11px] text-apple-gray">Day Streak</p>
                  </div>
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <GraduationCap className="mx-auto h-5 w-5 text-apple-blue" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">
                      {p.lessons.length}
                      <span className="text-xs font-normal text-apple-gray">/{totalLessons}</span>
                    </p>
                    <p className="text-[11px] text-apple-gray">Lessons Done</p>
                  </div>
                  <div className="rounded-2xl bg-apple-bg p-4 text-center">
                    <Code2 className="mx-auto h-5 w-5 text-[#248a3d]" />
                    <p className="mt-1.5 text-xl font-bold text-apple-text">
                      {p.solved.length}
                      <span className="text-xs font-normal text-apple-gray">/{problems.length}</span>
                    </p>
                    <p className="text-[11px] text-apple-gray">Problems Solved</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(targetRoute);
                    }}
                    className="btn btn-primary w-full justify-between !py-3 text-sm"
                  >
                    <span>Continue Your Track ({user.goal})</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      auth.signOut();
                      setOpen(false);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/10 py-2.5 text-xs font-semibold text-apple-gray transition hover:bg-apple-bg hover:text-apple-text"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-7">
                {/* Perks Pills */}
                <div className="flex flex-wrap gap-2 text-[11px] font-medium text-apple-gray">
                  <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-apple-text">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" /> 100% Free Forever
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-apple-text">
                    <CheckCircle2 className="h-3.5 w-3.5 text-apple-blue" /> Saves Lesson &amp; Roadmap Progress
                  </span>
                </div>

                {/* Name Input */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                    Your Name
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

                {/* Email Input */}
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

                {/* Primary Learning Goal */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-apple-text">
                    What are you learning right now?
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

                {/* Submit & Skip Buttons */}
                <div className="space-y-2.5 pt-2">
                  <button
                    type="submit"
                    className="btn btn-primary w-full justify-center !py-3 text-sm shadow-lg shadow-apple-blue/20"
                  >
                    Continue to {site.brand} <ArrowRight className="h-4 w-4" />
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
