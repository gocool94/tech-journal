import { Component, Suspense, lazy, useEffect, type ComponentType, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';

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
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/roadmap/:id" element={<Roadmap />} />
            <Route path="/interview-prep" element={<InterviewPrep />} />
            <Route path="/interview-prep/:companyId" element={<InterviewPrep />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:slug" element={<Course />} />
            <Route path="/learn/:slug/:lessonId" element={<Course />} />
            <Route path="/my-learning" element={<MyLearning />} />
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
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}
