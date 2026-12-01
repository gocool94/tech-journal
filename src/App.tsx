import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Learn from './pages/Learn';
import Course from './pages/Course';
import Roadmap from './pages/Roadmap';
import Practice from './pages/Practice';
import Blogs from './pages/Blogs';
import BlogPostPage from './pages/BlogPost';
import Trainings from './pages/Trainings';
import Resume from './pages/Resume';
import About from './pages/About';
import MyLearning from './pages/MyLearning';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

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
        <Route path="/resume" element={<Resume />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
