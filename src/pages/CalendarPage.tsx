import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';

const LearningCalendar = lazy(() => import('../components/LearningCalendar'));

export default function CalendarPage() {
  useSeo({
    title: 'Calendar & Productivity',
    description:
      'Google-style study calendar with tasks, video meetings, focus time blocking, daily activity tracking, and personalized productivity score.',
    path: '/calendar',
  });

  const user = useAuth();

  return (
    <div className="w-full space-y-5 py-2 pb-16 sm:py-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/[0.07] bg-white px-5 py-4 shadow-xs sm:px-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <CalendarIcon className="h-3.5 w-3.5" /> Study &amp; Productivity Calendar
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#248a3d]">
              <Sparkles className="h-3 w-3" /> Tasks · Meetings · Daily Learning Score
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-apple-text sm:text-2xl">
            Schedule Tasks &amp; Meetings · Track What You Learnt Each Day
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/my-learning?tab=interview"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#248a3d]" /> Interview Prep
          </Link>
          <Link
            to="/my-learning"
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            <Flame className="h-3.5 w-3.5 text-[#ff9500]" /> My Learning Hub
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="flex min-h-[45vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
          </div>
        }
      >
        <LearningCalendar variant="full" userId={user?.id} />
      </Suspense>
    </div>
  );
}
