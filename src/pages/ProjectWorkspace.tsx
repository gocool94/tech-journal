import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Briefcase,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Copy,
  Database,
  ExternalLink,
  FileCode2,
  FileText,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Layers,
  Lightbulb,
  ListChecks,
  Loader2,
  Lock,
  Play,
  PlayCircle,
  Rocket,
  RotateCcw,
  Share2,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import { loadPython, runJavaScript, runPython, show, type RunOutput } from '../lib/runner';
import { loadDuckDB, runSqlProblem, type SqlRunOutput } from '../lib/sqlRunner';
import {
  findNextFreeSlot,
  loadLearningCalendar,
  saveLearningCalendar,
  todayIsoDate,
  type CalendarBlockEvent,
} from '../data/learningCalendar';
import { recordDailyActivity } from '../lib/dailyActivity';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';
import {
  buildProjectBlueprint,
  getCachedProjectDataset,
  loadProjectIdeasDataset,
  loadProjectProgress,
  normalizeGitHubRepoUrl,
  projectDiffBadgeClass,
  saveProjectProgress,
  type ProjectIdeaItem,
  type ProjectIdeasDataset,
  type ProjectProgressState,
  type SandboxMode,
} from '../lib/projectWorkspaceHelpers';
import { resolveCourseFallbackVideo } from '../data/curatedVideos';
import VideoPlayer from '../components/VideoPlayer';
import { ease } from '../components/motion';

type SpecTab = 'overview' | 'knowledge' | 'plan' | 'github';

function codeStorageKey(projectId: string, mode: SandboxMode): string {
  return `tj:proj-sandbox:${projectId}:${mode}`;
}

export default function ProjectWorkspace() {
  const { projectId } = useParams<{ projectId: string }>();
  const user = useAuth();
  const { topics } = useCourses();

  const [dataset, setDataset] = useState<ProjectIdeasDataset | null>(() => getCachedProjectDataset());
  const [loading, setLoading] = useState(!getCachedProjectDataset());
  const [loadError, setLoadError] = useState<string | null>(null);

  const [prog, setProg] = useState<ProjectProgressState>(() => loadProjectProgress(user?.id));
  const [specTab, setSpecTab] = useState<SpecTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  // Knowledge preview video drawer state
  const [previewLesson, setPreviewLesson] = useState<{
    courseTitle: string;
    lessonTitle: string;
    videoUrl: string;
    route: string;
  } | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  // Sandbox runner state
  const [sandboxMode, setSandboxMode] = useState<SandboxMode>('python');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [codeOut, setCodeOut] = useState<RunOutput | null>(null);
  const [sqlOut, setSqlOut] = useState<SqlRunOutput | null>(null);

  // GitHub link input state
  const [githubDraft, setGithubDraft] = useState('');
  const [githubError, setGithubError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    setProg(loadProjectProgress(user?.id));
  }, [user?.id]);

  useEffect(() => {
    if (dataset) return;
    let cancelled = false;
    setLoading(true);
    loadProjectIdeasDataset()
      .then((json) => {
        if (cancelled) return;
        setDataset(json);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError('Could not load the project workspace. Please try again.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dataset]);

  const rawProject = useMemo<ProjectIdeaItem | null>(() => {
    if (!dataset || !projectId) return null;
    return dataset.projects.find((p) => p.id.toLowerCase() === projectId.toLowerCase()) ?? null;
  }, [dataset, projectId]);

  const blueprint = useMemo(() => {
    if (!rawProject || !dataset) return null;
    return buildProjectBlueprint(rawProject, dataset.categories[rawProject.c] ?? 'Engineering');
  }, [rawProject, dataset]);

  useSeo({
    title: blueprint ? `${blueprint.title} — Interactive Project Workspace` : 'Project Workspace',
    description: blueprint
      ? `${blueprint.problemStatement} Includes required knowledge content, expected output, interactive sandbox, and GitHub link sharing.`
      : 'Interactive engineering project solver with learning content, live code runner, and GitHub solution sharing.',
    path: projectId ? `/projects/${projectId}` : '/projects',
  });

  // Match prerequisite courses & lessons from courses catalog
  const matchedCourseLessons = useMemo(() => {
    if (!blueprint?.mapping) return [];
    const slugs = [
      blueprint.mapping.projectCourseSlug,
      ...blueprint.mapping.relatedCourses.map((c) => c.slug),
    ];
    const collected: Array<{
      courseSlug: string;
      courseTitle: string;
      lessonId: string;
      lessonNumber: number;
      lessonTitle: string;
      duration: string;
      summary: string;
      videoUrl: string;
    }> = [];

    for (const slug of slugs) {
      const course = topics.find((t) => t.slug === slug);
      if (!course) continue;
      for (const l of course.lessons.slice(0, 2)) {
        const videoUrl =
          l.videoUrl ||
          l.videoId ||
          resolveCourseFallbackVideo(course.slug, l.id, l.title) ||
          course.playlistId ||
          '';
        collected.push({
          courseSlug: course.slug,
          courseTitle: course.title,
          lessonId: l.id,
          lessonNumber: l.number,
          lessonTitle: l.title,
          duration: l.duration,
          summary: l.summary,
          videoUrl,
        });
      }
    }
    return collected.slice(0, 6);
  }, [blueprint, topics]);

  // Initialize sandbox language, code & github draft when blueprint changes
  useEffect(() => {
    if (!blueprint) return;
    setSandboxMode(blueprint.defaultMode);
    setQuizChoice(null);
    setPreviewLesson(null);
    setCodeOut(null);
    setSqlOut(null);
    const savedGh = prog.githubUrls[blueprint.id] ?? '';
    setGithubDraft(savedGh);
    setGithubError(null);
  }, [blueprint?.id]);

  useEffect(() => {
    if (!blueprint) return;
    const starter =
      sandboxMode === 'sql'
        ? blueprint.sqlSandbox.starterSql
        : sandboxMode === 'javascript'
          ? blueprint.jsSandbox.starterCode
          : blueprint.pythonSandbox.starterCode;
    try {
      const saved = localStorage.getItem(codeStorageKey(blueprint.id, sandboxMode));
      setCode(saved !== null ? saved : starter);
    } catch {
      setCode(starter);
    }
    setCodeOut(null);
    setSqlOut(null);
  }, [blueprint, sandboxMode]);

  const persistProg = (next: ProjectProgressState) => {
    setProg(next);
    saveProjectProgress(next, user?.id);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-3xl border border-slate-200/80 bg-white p-12">
        <Loader2 className="h-7 w-7 animate-spin text-apple-blue" />
        <span className="ml-3 text-sm font-medium text-apple-gray">Opening Interactive Project Window...</span>
      </div>
    );
  }

  if (loadError || !blueprint || !rawProject) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-xs">
        <AlertCircle className="mx-auto h-10 w-10 text-[#d91b42]" />
        <h1 className="mt-4 text-2xl font-bold text-apple-text">
          {loadError || 'Project Not Found'}
        </h1>
        <p className="mt-2 text-sm text-apple-gray">
          Explore all 20,000 projects inside the Courses tab or return to the full catalog.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/learn?view=projects" className="btn btn-primary text-xs">
            Explore Projects in Courses
          </Link>
          <Link to="/projects" className="btn border border-slate-200 bg-white text-xs text-apple-text">
            Browse 20,000 Projects
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = prog.savedIds.includes(blueprint.id);
  const milestoneChecks = prog.milestoneChecks[blueprint.id] ?? [false, false, false];
  const checkedCount = milestoneChecks.filter(Boolean).length;
  const allMilestonesChecked = checkedCount >= blueprint.milestones.length;
  const sandboxPassed = prog.sandboxPassedIds.includes(blueprint.id);
  const isCompletedFlag = prog.completedIds.includes(blueprint.id);
  const isSolved = isCompletedFlag || sandboxPassed || allMilestonesChecked;
  const savedGithubUrl = prog.githubUrls[blueprint.id] ?? '';

  const markProjectSolved = (viaSandbox: boolean) => {
    const nextCompleted = prog.completedIds.includes(blueprint.id)
      ? prog.completedIds
      : [blueprint.id, ...prog.completedIds];
    const nextSandbox =
      viaSandbox && !prog.sandboxPassedIds.includes(blueprint.id)
        ? [blueprint.id, ...prog.sandboxPassedIds]
        : prog.sandboxPassedIds;
    persistProg({
      ...prog,
      completedIds: nextCompleted,
      sandboxPassedIds: nextSandbox,
    });
    recordDailyActivity(
      {
        kind: 'manual-study',
        title: `Solved Project: ${blueprint.title}`,
        subtitle: `${blueprint.categoryName} · ${blueprint.topic}`,
        durationMin: Math.min(120, blueprint.hours * 10),
        route: `/projects/${blueprint.id}`,
      },
      user?.id,
    );
  };

  const toggleSolvedManual = () => {
    if (isSolved && isCompletedFlag) {
      persistProg({
        ...prog,
        completedIds: prog.completedIds.filter((x) => x !== blueprint.id),
      });
      showToast('Marked as in-progress.');
    } else {
      markProjectSolved(false);
      showToast('Project marked solved! GitHub share unlocked.');
    }
  };

  const toggleBookmark = () => {
    const next = isSaved
      ? prog.savedIds.filter((x) => x !== blueprint.id)
      : [blueprint.id, ...prog.savedIds];
    persistProg({ ...prog, savedIds: next });
    showToast(isSaved ? 'Removed from saved bookmarks.' : 'Bookmarked to your projects.');
  };

  const toggleMilestone = (idx: number) => {
    const nextArr = [0, 1, 2].map((i) => (i === idx ? !milestoneChecks[i] : Boolean(milestoneChecks[i])));
    const nowAllDone = nextArr.every(Boolean);
    const nextCompleted =
      nowAllDone && !prog.completedIds.includes(blueprint.id)
        ? [blueprint.id, ...prog.completedIds]
        : prog.completedIds;
    persistProg({
      ...prog,
      completedIds: nextCompleted,
      milestoneChecks: { ...prog.milestoneChecks, [blueprint.id]: nextArr },
    });
    if (nowAllDone) {
      showToast('All milestones done — GitHub sharing unlocked!');
    }
  };

  const handleRunVerification = async () => {
    setRunning(true);
    setCodeOut(null);
    setSqlOut(null);
    try {
      if (sandboxMode === 'sql') {
        await loadDuckDB();
        const out = await runSqlProblem(code, blueprint.sqlSandbox.tests, true);
        setSqlOut(out);
        if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
          markProjectSolved(true);
          showToast('All SQL verification tests passed! GitHub sharing unlocked.');
        }
      } else if (sandboxMode === 'javascript') {
        const out = await runJavaScript(code, blueprint.jsSandbox.fn, blueprint.jsSandbox.tests);
        setCodeOut(out);
        if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
          markProjectSolved(true);
          showToast('All JS verification tests passed! GitHub sharing unlocked.');
        }
      } else {
        await loadPython();
        const out = await runPython(code, blueprint.pythonSandbox.fn, blueprint.pythonSandbox.tests);
        setCodeOut(out);
        if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
          markProjectSolved(true);
          showToast('All Python verification tests passed! GitHub sharing unlocked.');
        }
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSaveGithubUrl = () => {
    const valid = normalizeGitHubRepoUrl(githubDraft);
    if (!valid) {
      setGithubError('Enter a valid GitHub repository URL like https://github.com/username/project-repo');
      return;
    }
    setGithubError(null);
    persistProg({
      ...prog,
      githubUrls: { ...prog.githubUrls, [blueprint.id]: valid },
    });
    showToast('Solved GitHub repository link saved & ready to share!');
  };

  const scheduleOnCalendar = () => {
    const cal = loadLearningCalendar(user?.id);
    const today = todayIsoDate();
    const free = findNextFreeSlot(cal.events, today, 60, '09:00');
    const ev: CalendarBlockEvent = {
      id: `cal-proj-${Date.now()}`,
      date: today,
      startTime: free,
      durationMin: 60,
      category: 'learning',
      eventKind: 'focus',
      color: '#0071e3',
      title: `Build: ${blueprint.title}`,
      notes: `${blueprint.problemStatement}\nStack: ${blueprint.stack.join(', ')}`,
      done: false,
      blocked: true,
      availability: 'busy',
      linkedUrl: `/projects/${blueprint.id}`,
      createdAt: new Date().toISOString(),
    };
    saveLearningCalendar({ ...cal, events: [...cal.events, ev] }, user?.id);
    showToast(`Scheduled today at ${free} on your Study Calendar!`);
  };

  const sendToResumeCapstones = () => {
    const key = user?.id ? `tj:capstone-projects:v1:${user.id}` : 'tj:capstone-projects:v1';
    try {
      const existing = JSON.parse(localStorage.getItem(key) || '[]') as Array<{ id: string; name: string }>;
      if (!existing.some((x) => x.name === blueprint.title)) {
        const next = [
          {
            id: `cap-${blueprint.id}`,
            name: blueprint.title,
            stack: blueprint.stack.join(', '),
            repoUrl: savedGithubUrl || '',
            problemSolved: blueprint.problemStatement,
            metricResult: `${blueprint.topic} validated end-to-end`,
            architectureMethod: rawProject.l,
            checks: {
              readme: Boolean(milestoneChecks[2]),
              diagram: Boolean(milestoneChecks[0]),
              benchmarks: Boolean(milestoneChecks[1]),
              tests: Boolean(milestoneChecks[2] || sandboxPassed),
            },
          },
          ...existing,
        ];
        localStorage.setItem(key, JSON.stringify(next));
        saveCloudWorkspaceSlice('capstoneProjects', next);
      }
      showToast('Added to Resume Studio → Proof Projects!');
    } catch {
      // ignore
    }
  };

  const copyShareSnippet = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://techjournal.in';
    const text = `Solved "${blueprint.title}" (${blueprint.categoryName} · ${blueprint.difficultyLabel}) on Tech Journal!\n${
      savedGithubUrl ? `GitHub Repo: ${savedGithubUrl}\n` : ''
    }Interactive Project Brief: ${origin}/projects/${blueprint.id}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied solved GitHub & project share link!');
    } catch {
      // ignore
    }
  };

  return (
    <div className="w-full space-y-5 py-2 pb-16 sm:py-4">
      {toast && (
        <div className="fixed bottom-5 right-5 z-[130] rounded-2xl bg-apple-text px-4 py-3 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* INTERACTIVE PROJECT WINDOW HEADER */}
      <header className="rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/learn?view=projects"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-apple-text transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Courses → Projects
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-apple-gray transition hover:text-apple-text"
            >
              All 20,000 Projects
            </Link>
            <a
              href={`/projects/${blueprint.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-apple-blue transition hover:bg-[#f0f7ff]"
              title="Open this interactive project window in a separate browser tab"
            >
              New Window <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleBookmark}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isSaved ? 'bg-[#e8f1fd] text-apple-blue' : 'border border-slate-200 bg-white text-apple-gray hover:text-apple-text'
              }`}
            >
              {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={scheduleOnCalendar}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-3 py-1.5 text-xs font-semibold text-[#6d28d9] hover:bg-[#e9d5ff]"
            >
              <CalendarPlus className="h-3.5 w-3.5" /> Schedule
            </button>
            <button
              type="button"
              onClick={sendToResumeCapstones}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-apple-text hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5 text-apple-blue" /> Resume XYZ
            </button>
            <button
              type="button"
              onClick={toggleSolvedManual}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                isSolved
                  ? 'bg-[#248a3d] text-white shadow-xs'
                  : 'bg-apple-text text-white hover:bg-apple-blue'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isSolved ? 'Solved · GitHub Unlocked' : 'Mark Solved'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-0.5 font-bold ${projectDiffBadgeClass(rawProject.d)}`}>
            {blueprint.difficultyLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-apple-text">
            {blueprint.categoryName}
          </span>
          <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 font-semibold text-apple-blue">
            {blueprint.topic}
          </span>
          <span className="inline-flex items-center gap-1 text-apple-gray">
            <Clock className="h-3.5 w-3.5" /> ~{blueprint.hours} hrs est.
          </span>
          <span className="font-mono text-[11px] text-apple-gray">{blueprint.id.toUpperCase()}</span>
          {savedGithubUrl && (
            <button
              type="button"
              onClick={() => setSpecTab('github')}
              className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] px-2.5 py-0.5 font-bold text-[#059669]"
            >
              <GitBranch className="h-3 w-3" /> GitHub Repo Linked ✓
            </button>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-apple-text sm:text-3xl">
          {blueprint.title}
        </h1>
      </header>

      {/* MAIN 2-PANE INTERACTIVE PROJECT WORKSPACE */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT PANE: 4-TAB INTERACTIVE BRIEF, KNOWLEDGE CONTENT, PLAN & GITHUB */}
        <section className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-xs lg:col-span-6">
          {/* Interactive Tab Strip */}
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-200/80 bg-slate-50/70 p-2">
            {([
              { id: 'overview', label: 'Problem & Expect', icon: Layers },
              { id: 'knowledge', label: 'Knowledge Content', icon: BookOpen },
              { id: 'plan', label: `What To Do (${checkedCount}/3)`, icon: Compass },
              { id: 'github', label: isSolved ? 'GitHub Share ✓' : 'GitHub Solution', icon: GitBranch },
            ] as const).map((tab) => {
              const active = specTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSpecTab(tab.id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active ? 'text-white' : 'text-apple-gray hover:bg-white hover:text-apple-text'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="proj-workspace-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-apple-text shadow-xs"
                    />
                  )}
                  <Icon className={`relative z-10 h-3.5 w-3.5 ${active ? 'text-[#56ccf2]' : ''}`} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {/* TAB 1: PROBLEM DESCRIPTION & WHAT TO EXPECT */}
            {specTab === 'overview' && (
              <div className="space-y-5">
                <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                        <Briefcase className="h-3.5 w-3.5" /> Problem Description &amp; Objective to Solve
                      </p>
                      <p className="mt-0.5 text-[11px] text-apple-gray">
                        Assigned by <strong className="text-apple-text">{blueprint.managerBrief.managerRole}</strong> · {blueprint.managerBrief.teamName}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-[10px] font-bold text-apple-blue">
                      {blueprint.managerBrief.priorityBadge}
                    </span>
                  </div>

                  {/* Engineering Manager Ticket Memo */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#6d28d9]">
                      Manager Brief — Why Leadership Needs This Built
                    </p>
                    <p className="mt-1.5 text-xs italic leading-relaxed text-apple-text">
                      {blueprint.managerBrief.ticketMemo}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-apple-gray">
                      {blueprint.managerBrief.businessContext}
                    </p>
                  </div>

                  {/* What Your Manager Expects From You */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-apple-text">
                      What Your Manager Expects From You (Employee Ownership)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {blueprint.managerBrief.managerExpectations.map((exp) => (
                        <div key={exp.title} className="rounded-xl border border-slate-200/80 bg-white p-3">
                          <p className="text-xs font-bold text-apple-text">{exp.title}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-apple-gray">{exp.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Edge Cases & PR Review Sign-Off */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#b45309]">
                        Production Edge Cases to Handle
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-[#78350f]">
                        {blueprint.managerBrief.edgeCasesToGuard.map((ec) => (
                          <li key={ec} className="flex items-start gap-1.5">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#b45309]" />
                            <span>{ec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3">
                      <p className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#15803d]">
                        <ShieldCheck className="h-3.5 w-3.5" /> PR Review Sign-Off Standards
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-[#166534]">
                        {blueprint.managerBrief.prReviewCriteria.map((pr) => (
                          <li key={pr} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#15803d]" />
                            <span>{pr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {blueprint.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-apple-text"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* WHAT TO EXPECT */}
                <div className="space-y-3 rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff]/70 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    <ListChecks className="h-3.5 w-3.5" /> What To Expect (Expected Outputs &amp; Deliverables)
                  </p>
                  <ul className="space-y-1.5 text-xs text-apple-text">
                    {blueprint.whatToExpect.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px]">
                      <p className="font-bold uppercase text-apple-gray">Sample Input</p>
                      <p className="mt-1 break-words text-apple-text">{blueprint.whatToExpect.sampleInput}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-[#0b0e17] p-3 font-mono text-[11px] text-[#7ee787]">
                      <p className="font-bold uppercase text-white/60">Expected Output</p>
                      <p className="mt-1 break-words">{blueprint.whatToExpect.expectedOutput}</p>
                    </div>
                  </div>
                </div>

                {/* Acceptance Criteria */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    Acceptance Criteria
                  </p>
                  <ul className="mt-2 space-y-2 text-xs text-apple-text">
                    {blueprint.whatToExpect.acceptanceCriteria.map((ac) => (
                      <li key={ac} className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue" />
                        <span>{ac}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* XYZ Resume Impact Preview */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d28d9]">
                      Google XYZ Resume Impact When Completed
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(blueprint.xyzBullet);
                        showToast('Copied XYZ Resume Bullet!');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-apple-blue hover:underline"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-apple-text">{blueprint.xyzBullet}</p>
                </div>
              </div>
            )}

            {/* TAB 2: SELF-CONTAINED KNOWLEDGE CONTENT FOR PROJECT-ONLY LEARNERS */}
            {specTab === 'knowledge' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    Required Knowledge Primer (Self-Contained Study Content)
                  </p>
                  <p className="mt-1 text-xs text-apple-text">
                    Learning purely by building? Everything you need to understand before writing code is summarized below — plus matched video lessons you can watch right inside this window.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs font-medium text-apple-text">
                    {blueprint.knowledgeRequired.prerequisites.map((pre) => (
                      <li key={pre} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-apple-blue" />
                        <span>{pre}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 3 Concept Study Cards */}
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    Core Concepts &amp; Production Pitfalls ({blueprint.categoryName})
                  </p>
                  {blueprint.knowledgeRequired.coreConcepts.map((c, idx) => (
                    <div key={c.title} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                      <h3 className="text-sm font-bold text-apple-text">
                        {idx + 1}. {c.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-apple-gray">{c.summary}</p>
                      <p className="mt-2 rounded-xl bg-[#fff4e0] px-3 py-1.5 text-[11px] font-medium text-[#b86e00]">
                        Watch out: {c.pitfall}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Interactive Knowledge Check */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d28d9]">
                    Quick Knowledge Check
                  </p>
                  <p className="mt-1 text-xs font-semibold text-apple-text">
                    {blueprint.knowledgeRequired.selfCheckQuestion.prompt}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {blueprint.knowledgeRequired.selfCheckQuestion.options.map((opt, idx) => {
                      const selected = quizChoice === idx;
                      const correct = idx === blueprint.knowledgeRequired.selfCheckQuestion.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizChoice(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                            selected
                              ? correct
                                ? 'border-[#248a3d] bg-[#ecfdf5] font-semibold text-[#15803d]'
                                : 'border-[#d91b42] bg-[#fff1f2] text-[#d91b42]'
                              : 'border-slate-200 bg-white text-apple-text hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt}</span>
                          {selected && <span className="text-[11px] font-bold">{correct ? '✓' : 'Try again'}</span>}
                        </button>
                      );
                    })}
                  </div>
                  {quizChoice === blueprint.knowledgeRequired.selfCheckQuestion.correctIndex && (
                    <p className="mt-2 text-[11px] font-medium text-[#15803d]">
                      {blueprint.knowledgeRequired.selfCheckQuestion.explanation}
                    </p>
                  )}
                </div>

                {/* Matched Course Lessons & Inline Video Player */}
                {matchedCourseLessons.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                        Recommended Course Lessons to Watch
                      </p>
                      {blueprint.mapping && (
                        <Link
                          to={`/learn/${blueprint.mapping.projectCourseSlug}`}
                          className="text-[11px] font-semibold text-apple-blue hover:underline"
                        >
                          Open Full Track →
                        </Link>
                      )}
                    </div>

                    {previewLesson && (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-bold text-apple-text">
                            {previewLesson.courseTitle} · {previewLesson.lessonTitle}
                          </span>
                          <div className="flex items-center gap-3">
                            <Link to={previewLesson.route} className="font-semibold text-apple-blue hover:underline">
                              Open Lesson Page →
                            </Link>
                            <button
                              type="button"
                              onClick={() => setPreviewLesson(null)}
                              className="text-apple-gray hover:text-apple-text"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                        <VideoPlayer url={previewLesson.videoUrl} title={previewLesson.lessonTitle} />
                      </div>
                    )}

                    <div className="space-y-2">
                      {matchedCourseLessons.map((ml) => (
                        <div
                          key={`${ml.courseSlug}:${ml.lessonId}`}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-apple-text">
                              <span className="text-apple-blue">{ml.courseTitle}</span> · L{ml.lessonNumber}: {ml.lessonTitle}
                            </p>
                            <p className="truncate text-[11px] text-apple-gray">{ml.summary}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewLesson({
                                  courseTitle: ml.courseTitle,
                                  lessonTitle: ml.lessonTitle,
                                  videoUrl: ml.videoUrl,
                                  route: `/learn/${ml.courseSlug}/${ml.lessonId}`,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-2.5 py-1 text-[11px] font-bold text-apple-blue hover:bg-[#dbeafe]"
                            >
                              <PlayCircle className="h-3 w-3" /> Watch
                            </button>
                            <Link
                              to={`/learn/${ml.courseSlug}/${ml.lessonId}`}
                              className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-apple-text hover:bg-slate-200"
                            >
                              Lesson
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: WHAT TO DO — SUGGESTED STEP-BY-STEP PLAN & MILESTONES */}
            {specTab === 'plan' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    <Lightbulb className="h-3.5 w-3.5" /> Suggested Execution Plan — What To Do
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {blueprint.suggestedPlan.map((step) => (
                      <div key={step.phase} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-apple-blue">
                          {step.phase}
                        </span>
                        <h3 className="mt-0.5 text-xs font-bold text-apple-text sm:text-sm">{step.action}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-apple-gray">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Build Milestones */}
                <div>
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                      <FolderGit2 className="h-3.5 w-3.5" /> Interactive Build Checkpoints ({checkedCount}/3)
                    </p>
                    <span className="text-[11px] font-semibold text-[#059669]">
                      Check all 3 to unlock GitHub Sharing
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {blueprint.milestones.map((ms, idx) => {
                      const checked = Boolean(milestoneChecks[idx]);
                      return (
                        <label
                          key={idx}
                          className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-xs transition ${
                            checked
                              ? 'border-[#86efac] bg-[#f0fdf4]'
                              : 'border-slate-200/80 bg-white hover:border-apple-blue/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleMilestone(idx)}
                            className="mt-0.5 h-4 w-4 accent-[#248a3d]"
                          />
                          <span className={checked ? 'line-through opacity-75' : 'font-medium text-apple-text'}>
                            {ms}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: GITHUB LINK SHARING & REFERENCE SOLUTIONS (UNLOCKED WHEN SOLVED) */}
            {specTab === 'github' && (
              <div className="space-y-5">
                {!isSolved ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                    <Lock className="mx-auto h-8 w-8 text-apple-gray" />
                    <h3 className="mt-3 text-base font-bold text-apple-text">
                      Solve the Project to Share &amp; Unlock GitHub Solutions
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">
                      Pass all interactive verification tests in the Sandbox on the right, check off all 3 Build Milestones, or click{' '}
                      <strong>Mark Solved</strong> once your build works.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleRunVerification}
                        className="btn btn-primary !px-4 !py-2 text-xs"
                      >
                        <Play className="h-3.5 w-3.5" /> Run Sandbox Verification
                      </button>
                      <button
                        type="button"
                        onClick={toggleSolvedManual}
                        className="btn border border-slate-200 bg-white !px-4 !py-2 text-xs text-apple-text"
                      >
                        Mark Solved Now
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-[#86efac] bg-[#f0fdf4] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803d]">
                          <CheckCircle2 className="h-4 w-4" /> Project Solved! Share Your GitHub Repository
                        </span>
                        <button
                          type="button"
                          onClick={copyShareSnippet}
                          className="inline-flex items-center gap-1 rounded-full bg-[#15803d] px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                        >
                          <Share2 className="h-3 w-3" /> Copy Share Card
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#166534]">
                        Save your solved GitHub repository link below to showcase verified code in your Portfolio &amp; Resume Studio, and explore community reference implementations.
                      </p>
                    </div>

                    {/* User's Solved GitHub URL Submission */}
                    <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-apple-text">
                        Your Solved GitHub Repository Link
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="url"
                          value={githubDraft}
                          onChange={(e) => {
                            setGithubDraft(e.target.value);
                            setGithubError(null);
                          }}
                          placeholder="https://github.com/your-handle/project-repo"
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleSaveGithubUrl}
                          className="btn btn-primary !rounded-xl !px-4 !py-2 text-xs"
                        >
                          Save GitHub Link
                        </button>
                      </div>
                      {githubError && <p className="text-xs font-medium text-[#d91b42]">{githubError}</p>}
                      {savedGithubUrl && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <a
                            href={savedGithubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-apple-blue hover:underline"
                          >
                            <GitBranch className="h-3.5 w-3.5" /> {savedGithubUrl}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={sendToResumeCapstones}
                            className="font-semibold text-[#059669] hover:underline"
                          >
                            Sync to Resume Studio →
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Reference GitHub Search & Solutions Link */}
                    <div className="rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                        Reference GitHub Repositories (Unlocked After Solving)
                      </p>
                      <p className="mt-1 text-xs text-apple-gray">
                        Compare your architecture against open-source {blueprint.topic} repositories on GitHub:
                      </p>
                      <a
                        href={blueprint.githubSearchUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                      >
                        <GitBranch className="h-3.5 w-3.5" /> Browse Reference Implementations on GitHub
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* Auto-Generated README.md Spec */}
                    <div className="rounded-2xl border border-slate-200 bg-[#0b0e17] p-4 text-white">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#56ccf2]">
                          <FileCode2 className="h-3.5 w-3.5" /> README.md Template for Your Repo
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(blueprint.githubTemplateReadme);
                            showToast('Copied README.md template!');
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
                        >
                          <Copy className="h-3 w-3" /> Copy README
                        </button>
                      </div>
                      <pre className="max-h-52 overflow-auto font-mono text-[11px] leading-relaxed text-white/85">
                        {blueprint.githubTemplateReadme}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANE: LIVE INTERACTIVE SANDBOX & VERIFICATION RUNNER */}
        <section className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-[#0b0e17] text-white shadow-xl lg:col-span-6">
          {/* Interactive Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#121726] px-4 py-3">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'python', label: 'Python 3', icon: Code2 },
                  { id: 'sql', label: 'DuckDB SQL', icon: Database },
                  { id: 'javascript', label: 'JavaScript', icon: Terminal },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = sandboxMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSandboxMode(m.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active ? 'bg-apple-blue text-white' : 'bg-white/[0.06] text-white/75 hover:bg-white/15'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const fresh =
                    sandboxMode === 'sql'
                      ? blueprint.sqlSandbox.starterSql
                      : sandboxMode === 'javascript'
                        ? blueprint.jsSandbox.starterCode
                        : blueprint.pythonSandbox.starterCode;
                  setCode(fresh);
                  try {
                    localStorage.removeItem(codeStorageKey(blueprint.id, sandboxMode));
                  } catch {
                    // ignore
                  }
                  setCodeOut(null);
                  setSqlOut(null);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/15"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button
                type="button"
                onClick={handleRunVerification}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158] px-4 py-1.5 text-xs font-bold text-[#0b0d14] transition hover:opacity-90 disabled:opacity-60"
              >
                {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                {running ? 'Verifying...' : 'Run & Verify Project'}
              </button>
            </div>
          </div>

          {/* CodeMirror Editor */}
          <div className="min-h-[300px] flex-1 overflow-auto bg-[#0b0e17] text-sm">
            <CodeMirror
              value={code}
              theme="dark"
              height="320px"
              extensions={[
                sandboxMode === 'sql' ? sqlLang() : sandboxMode === 'javascript' ? javascript() : python(),
              ]}
              onChange={(val) => {
                setCode(val);
                try {
                  localStorage.setItem(codeStorageKey(blueprint.id, sandboxMode), val);
                } catch {
                  // ignore
                }
              }}
            />
          </div>

          {/* Verification Output Console */}
          <div className="border-t border-white/10 bg-[#101421] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[#56ccf2]">
                Interactive Verification Output
              </span>
              {isSolved && (
                <button
                  type="button"
                  onClick={() => setSpecTab('github')}
                  className="inline-flex items-center gap-1 rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-bold text-[#7ee787] hover:bg-[#30d158]/30"
                >
                  <GitBranch className="h-3 w-3" /> Solved! Share GitHub Link →
                </button>
              )}
            </div>

            {!codeOut && !sqlOut && (
              <p className="text-xs text-white/60">
                Edit the interactive starter above and click <strong className="text-white">Run &amp; Verify Project</strong> to test your logic live inside this browser window and unlock GitHub link sharing.
              </p>
            )}

            {codeOut?.fatal && (
              <div className="rounded-xl border border-[#ff375f]/40 bg-[#ff375f]/15 p-3 font-mono text-xs text-[#ff8fa3]">
                {codeOut.fatal}
              </div>
            )}

            {sqlOut?.fatal && (
              <div className="rounded-xl border border-[#ff375f]/40 bg-[#ff375f]/15 p-3 font-mono text-xs text-[#ff8fa3]">
                {sqlOut.fatal}
              </div>
            )}

            {codeOut && !codeOut.fatal && (
              <div className="space-y-2">
                {codeOut.results.map((r) => (
                  <div
                    key={r.index}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      r.pass
                        ? 'border-[#30d158]/40 bg-[#30d158]/10 text-[#d1fae5]'
                        : 'border-[#ff375f]/40 bg-[#ff375f]/10 text-[#fecdd3]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {r.pass ? (
                        <CheckCircle2 className="h-4 w-4 text-[#30d158]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[#ff375f]" />
                      )}
                      Test Case {r.index + 1}
                    </span>
                    <span className="font-mono text-[11px]">
                      {r.pass ? `Passed (${codeOut.runtimeMs?.toFixed(1) ?? '0'}ms)` : r.error || `Got ${show(r.got)}`}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {sqlOut && !sqlOut.fatal && (
              <div className="space-y-2">
                {sqlOut.results.map((r) => (
                  <div
                    key={r.index}
                    className={`rounded-xl border px-3 py-2.5 text-xs ${
                      r.pass
                        ? 'border-[#30d158]/40 bg-[#30d158]/10 text-[#d1fae5]'
                        : 'border-[#ff375f]/40 bg-[#ff375f]/10 text-[#fecdd3]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {r.pass ? (
                          <CheckCircle2 className="h-4 w-4 text-[#30d158]" />
                        ) : (
                          <XCircle className="h-4 w-4 text-[#ff375f]" />
                        )}
                        {r.name}
                      </span>
                      <span className="font-mono text-[11px]">{sqlOut.runtimeMs?.toFixed(1) ?? '0'}ms</span>
                    </div>
                    {!r.pass && r.reason && <p className="mt-1 text-[11px]">{r.reason}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Quick link to matched full course if user wants full curriculum */}
            {blueprint.mapping && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-white/65">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#56ccf2]" />
                  Course Track: <strong className="text-white">{blueprint.mapping.projectCourseTitle}</strong>
                </span>
                <Link
                  to={`/learn/${blueprint.mapping.projectCourseSlug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#56ccf2] hover:underline"
                >
                  <Rocket className="h-3 w-3" /> Open Guided Course
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
