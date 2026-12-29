import { Component, Suspense, lazy, useEffect, type ComponentType, type ReactNode } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, Lock, Play, ShieldCheck, UserPlus } from 'lucide-react';
import Layout from './components/Layout';
import Home from './pages/Home';
import { openAuthModal, useAuth } from './lib/auth';

const RELOAD_KEY = 'tj:chunk-reload-at';

function tryRecoverFromStaleChunk() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last > 15_000) {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
}

// Wrap React.lazy so a browser tab left open across a new Vercel deploy reloads cleanly
// instead of failing when requesting the previous deploy's deleted chunk hash.
function lazyRetry<T extends ComponentType<unknown>>(loader: () => Promise<{ default: T }>) {
  return lazy(async () => {
    try {
      return await loader();
    } catch (err) {
      tryRecoverFromStaleChunk();
      throw err;
    }
  });
}

const Learn = lazyRetry(() => import('./pages/Learn'));
const Course = lazyRetry(() => import('./pages/Course'));
const Roadmap = lazyRetry(() => import('./pages/Roadmap'));
const InterviewPrep = lazyRetry(() => import('./pages/InterviewPrep'));
const Practice = lazyRetry(() => import('./pages/Practice'));
const Quiz = lazyRetry(() => import('./pages/Quiz'));
const CertificationsHub = lazyRetry(() => import('./pages/CertificationsHub'));
const CertExam = lazyRetry(() => import('./pages/CertExam'));
const SnowflakeExam = lazyRetry(() => import('./pages/SnowflakeExam'));
const Blogs = lazyRetry(() => import('./pages/Blogs'));
const BlogPostPage = lazyRetry(() => import('./pages/BlogPost'));
const Trainings = lazyRetry(() => import('./pages/Trainings'));
const About = lazyRetry(() => import('./pages/About'));
const MyLearning = lazyRetry(() => import('./pages/MyLearning'));
const CalendarPage = lazyRetry(() => import('./pages/CalendarPage'));
const ProjectIdeas = lazyRetry(() => import('./pages/ProjectIdeas'));
const ProjectWorkspace = lazyRetry(() => import('./pages/ProjectWorkspace'));
const Admin = lazyRetry(() => import('./pages/Admin'));
const Portfolio = lazyRetry(() => import('./pages/Portfolio'));
const Privacy = lazyRetry(() => import('./pages/Privacy'));
const Terms = lazyRetry(() => import('./pages/Terms'));

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-3xl font-semibold">New update available</h1>
          <p className="mt-3 text-sm text-apple-gray">
            A newer version of Tech Journal was just deployed. Reload the page to load the latest files.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary mt-6"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageLoader() {
  return (
    <div className="flex min-h-[55vh] w-full items-center justify-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 text-apple-gray">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-6">
        Back to Dashboard
      </Link>
    </div>
  );
}

function RequireAuth() {
  const user = useAuth();
  const location = useLocation();
  const target = `${location.pathname}${location.search}${location.hash}`;

  useEffect(() => {
    if (!user) {
      openAuthModal('signin', target);
    }
  }, [user, target]);

  if (user) {
    return <Outlet />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:py-24">
      <div className="holo-dark-panel overflow-hidden rounded-[2rem] border border-white/15 p-8 text-white shadow-2xl sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-apple-blue/25 text-[#56ccf2]">
          <Lock className="h-7 w-7" />
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#7ee787]">
          <ShieldCheck className="h-3.5 w-3.5" /> Free Student Sign-In Required
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-4xl">
          Sign in to enter Tech Journal
        </h1>
        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/75 sm:text-sm">
          All interactive courses, the Python/JS/Rust &amp; SQL Practice IDE, Company Interview Prep, Certification Exams, and the ATS Resume Studio unlock immediately after signing in.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('signin', target)}
            className="btn btn-primary !px-6 !py-3 text-xs sm:text-sm"
          >
            <Play className="h-4 w-4" />
            Sign In to Continue
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('signup', target)}
            className="btn border border-white/25 bg-white/10 !px-6 !py-3 text-xs text-white hover:bg-white/20 sm:text-sm"
          >
            <UserPlus className="h-4 w-4" />
            Create Free Account
          </button>
        </div>

        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Interactive Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const onPreloadError = (e: Event) => {
      e.preventDefault();
      tryRecoverFromStaleChunk();
    };
    window.addEventListener('vite:preloadError', onPreloadError);
    return () => window.removeEventListener('vite:preloadError', onPreloadError);
  }, []);

  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />

            <Route element={<RequireAuth />}>
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/roadmap/:id" element={<Roadmap />} />
              <Route path="/interview-prep" element={<InterviewPrep />} />
              <Route path="/interview-prep/:companyId" element={<InterviewPrep />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/learn/:slug" element={<Course />} />
              <Route path="/learn/:slug/:lessonId" element={<Course />} />
              <Route path="/my-learning" element={<MyLearning />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/projects" element={<ProjectIdeas />} />
              <Route path="/projects/:projectId" element={<ProjectWorkspace />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/practice/:id" element={<Practice />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/quiz/:slug" element={<Quiz />} />
              <Route path="/certifications" element={<CertificationsHub />} />
              <Route path="/certifications/:slug" element={<CertExam />} />
              <Route path="/snowflake-exam" element={<SnowflakeExam />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogPostPage />} />
              <Route path="/trainings" element={<Trainings />} />
              <Route path="/resume" element={<Navigate to="/about" replace />} />
              <Route path="/resume-builder" element={<Navigate to="/my-learning?tab=resume" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/admin" element={<Admin />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}
