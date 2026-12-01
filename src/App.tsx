import { Suspense, lazy } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';

const Learn = lazy(() => import('./pages/Learn'));
const Course = lazy(() => import('./pages/Course'));
const Roadmap = lazy(() => import('./pages/Roadmap'));
const Practice = lazy(() => import('./pages/Practice'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogPostPage = lazy(() => import('./pages/BlogPost'));
const Trainings = lazy(() => import('./pages/Trainings'));
const About = lazy(() => import('./pages/About'));
const MyLearning = lazy(() => import('./pages/MyLearning'));
const Admin = lazy(() => import('./pages/Admin'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));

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
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/roadmap/:id" element={<Roadmap />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/:slug" element={<Course />} />
          <Route path="/learn/:slug/:lessonId" element={<Course />} />
          <Route path="/my-learning" element={<MyLearning />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/practice/:id" element={<Practice />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blogs/:slug" element={<BlogPostPage />} />
          <Route path="/trainings" element={<Trainings />} />
          <Route path="/resume" element={<Navigate to="/about" replace />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
