import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  GitBranch,
  Layers,
  Lightbulb,
  Loader2,
  MessageSquareQuote,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Terminal,
} from 'lucide-react';
import type {
  CompanyBlueprint,
  CourseLessonRef,
  DsaDayRef,
  ExternalLeetCodeQuestion,
  HldModule,
  LldModule,
  MockCheckpoint,
  RolePrepPath,
  BehavioralPromptItem,
} from '../data/companyPrep';
import type { Problem } from '../data/problems';
import { getQuizBySlug } from '../data/quizzes';
import type { LearnTopic, Lesson } from '../data/learning';
import { useCourses } from '../lib/videosCsv';
import { lessonKey, progress } from '../lib/progress';
import { runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { runSqlProblem, type SqlRunOutput } from '../lib/sqlRunner';
import { rust } from '../lib/rustLang';
import { buildRustStarter } from '../lib/rustHarness';
import VideoPlayer, { resolveVideoUrl } from './VideoPlayer';

type IdeLang = 'py' | 'js' | 'rs';

export type CurriculumItem =
  | {
      id: string;
      sectionId: string;
      kind: 'foundation' | 'course';
      title: string;
      badge: string;
      ref: CourseLessonRef;
      lesson?: Lesson;
      topic?: LearnTopic;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'dsa';
      title: string;
      badge: string;
      dsa: DsaDayRef;
      lesson?: Lesson;
      topic?: LearnTopic;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'hld';
      title: string;
      badge: string;
      hld: HldModule;
      refLesson?: Lesson;
      refTopic?: LearnTopic;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'lld';
      title: string;
      badge: string;
      lld: LldModule;
      refLesson?: Lesson;
      refTopic?: LearnTopic;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'problem';
      title: string;
      badge: string;
      whyAsked: string;
      problem: Problem;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'leetcode';
      title: string;
      badge: string;
      lc: ExternalLeetCodeQuestion;
      portalProblem?: Problem;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'behavioral';
      title: string;
      badge: string;
      behavioral: BehavioralPromptItem;
      behIdx: number;
    }
  | {
      id: string;
      sectionId: string;
      kind: 'mock';
      title: string;
      badge: string;
      mock: MockCheckpoint;
    };

export interface CurriculumSection {
  id: string;
  title: string;
  subtitle: string;
  items: CurriculumItem[];
}

interface CompanyUdemyPlayerProps {
  company: CompanyBlueprint;
  activeRole: RolePrepPath;
  problemsById: Map<string, Problem>;
  lessonSet: Set<string>;
  solvedSet: Set<string>;
  checkedDesigns: Set<string>;
  solvedLcSet: Set<string>;
  toggleDesignCheck: (id: string) => void;
  setDesignDone: (id: string, done: boolean) => void;
  toggleLcSolved: (q: ExternalLeetCodeQuestion) => void;
  setLcDone: (q: ExternalLeetCodeQuestion, done: boolean) => void;
  requestedItemId: string | null;
  onSelectItemId: (itemId: string) => void;
  readinessPct: number;
  completedCount: number;
  totalCount: number;
}

const NOTES_STORAGE_KEY = 'tj:company-notes:v1';

function loadNotes(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function saveNote(key: string, val: string) {
  try {
    const all = loadNotes();
    all[key] = val;
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

function extractParamNames(starterPy: string, argCount: number): string[] {
  const m = starterPy.match(/\(([^)]*)\)/);
  if (m && m[1].trim()) {
    return m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return Array.from({ length: argCount }, (_, i) => `arg${i + 1}`);
}

const DIFF_BADGE: Record<string, string> = {
  Easy: 'bg-[#e6f7f5] text-[#008c7a]',
  Medium: 'bg-[#fff4e0] text-[#b86e00]',
  Hard: 'bg-[#ffe8ed] text-[#d91b42]',
};

const OA_CHEATSHEET = [
  { n: 'N <= 12', complexity: 'O(N!)', algo: 'Backtracking / Permutations' },
  { n: 'N <= 20', complexity: 'O(2^N * N)', algo: 'Bitmask DP / Meet-in-the-Middle' },
  { n: 'N <= 2,000', complexity: 'O(N^2)', algo: '2D DP / Nested Two Pointers' },
  { n: 'N <= 10^5', complexity: 'O(N log N)', algo: 'Sort / Heap / Binary Search / Tree' },
  { n: 'N <= 10^7', complexity: 'O(N)', algo: 'HashMap / Sliding Window / Monotonic Stack' },
];

export default function CompanyUdemyPlayer({
  company,
  activeRole,
  problemsById,
  lessonSet,
  solvedSet,
  checkedDesigns,
  solvedLcSet,
  toggleDesignCheck,
  setDesignDone,
  toggleLcSolved,
  setLcDone,
  requestedItemId,
  onSelectItemId,
  readinessPct,
  completedCount,
  totalCount,
}: CompanyUdemyPlayerProps) {
  const { topics } = useCourses();
  const theaterTopRef = useRef<HTMLDivElement>(null);

  const topicMap = useMemo(() => {
    const m = new Map<string, LearnTopic>();
    for (const t of topics) m.set(t.slug, t);
    return m;
  }, [topics]);

  const findLesson = useCallback(
    (topicSlug: string, lessonId: string): { topic?: LearnTopic; lesson?: Lesson } => {
      const topic = topicMap.get(topicSlug);
      const lesson = topic?.lessons.find((l) => l.id === lessonId);
      return { topic, lesson };
    },
    [topicMap],
  );

  // Build ordered Udemy-style Sections -> Sequential Items tailored to Company + Role
  const sections = useMemo<CurriculumSection[]>(() => {
    const list: CurriculumSection[] = [];

    if (activeRole.foundationLessons.length > 0) {
      list.push({
        id: 'sec-0-basics',
        title: 'Section 1 · Start From Very Basic',
        subtitle: 'Coding syntax, Big-O, Git, Linux & SQL fundamentals',
        items: activeRole.foundationLessons.map((f, i) => {
          const { topic, lesson } = findLesson(f.topicSlug, f.lessonId);
          return {
            id: `found-${i}-${f.topicSlug}-${f.lessonId}`,
            sectionId: 'sec-0-basics',
            kind: 'foundation',
            title: f.title,
            badge: `${f.courseLabel} · ${lesson?.duration ?? f.focusTag}`,
            ref: f,
            topic,
            lesson,
          };
        }),
      });
    }

    if (activeRole.courseLessons.length > 0) {
      list.push({
        id: 'sec-1-courses',
        title: 'Section 2 · Core Engineering & Architecture',
        subtitle: `${company.name} role-specific lectures & hands-on code`,
        items: activeRole.courseLessons.map((c, i) => {
          const { topic, lesson } = findLesson(c.topicSlug, c.lessonId);
          return {
            id: `course-${i}-${c.topicSlug}-${c.lessonId}`,
            sectionId: 'sec-1-courses',
            kind: 'course',
            title: c.title,
            badge: `${c.courseLabel} · ${lesson?.duration ?? c.focusTag}`,
            ref: c,
            topic,
            lesson,
          };
        }),
      });
    }

    if (activeRole.dsaDays.length > 0) {
      list.push({
        id: 'sec-2-dsa',
        title: `Section 3 · ${company.name} High-Frequency DSA`,
        subtitle: 'Tiered patterns from Basic to Advanced',
        items: activeRole.dsaDays.map((d) => {
          const { topic, lesson } = findLesson('python-dsa-105', d.lessonId);
          return {
            id: `dsa-${d.lessonId}`,
            sectionId: 'sec-2-dsa',
            kind: 'dsa',
            title: `Day ${d.dayNumber}: ${d.title}`,
            badge: `${d.tier} · ${d.pattern}`,
            dsa: d,
            topic,
            lesson,
          };
        }),
      });
    }

    if (activeRole.hldModules.length > 0 || activeRole.lldModules.length > 0) {
      list.push({
        id: 'sec-3-design',
        title: 'Section 4 · System Design (HLD) & Machine Coding (LLD)',
        subtitle: 'Distributed architecture prompts, tradeoffs & class design',
        items: [
          ...activeRole.hldModules.map((h) => {
            const linked = h.lessonRef ? findLesson(h.lessonRef.topicSlug, h.lessonRef.lessonId) : {};
            return {
              id: `hld-${h.id}`,
              sectionId: 'sec-3-design',
              kind: 'hld' as const,
              title: `HLD: ${h.title}`,
              badge: h.scaleTarget,
              hld: h,
              refTopic: linked.topic,
              refLesson: linked.lesson,
            };
          }),
          ...activeRole.lldModules.map((l) => {
            const linked = l.lessonRef ? findLesson(l.lessonRef.topicSlug, l.lessonRef.lessonId) : {};
            return {
              id: `lld-${l.id}`,
              sectionId: 'sec-3-design',
              kind: 'lld' as const,
              title: `LLD: ${l.title}`,
              badge: l.patterns.slice(0, 2).join(' · '),
              lld: l,
              refTopic: linked.topic,
              refLesson: linked.lesson,
            };
          }),
        ],
      });
    }

    const ideItems: CurriculumItem[] = activeRole.problems
      .map((ref) => {
        const problem = problemsById.get(ref.id);
        if (!problem) return null;
        return {
          id: `prob-${problem.id}`,
          sectionId: 'sec-4-ide',
          kind: 'problem' as const,
          title: `${problem.number}. ${problem.title}`,
          badge: `${problem.difficulty} · ${problem.kind === 'sql' ? 'DuckDB SQL' : 'Python / JS / Rust'}`,
          whyAsked: ref.whyAsked,
          problem,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (ideItems.length > 0) {
      list.push({
        id: 'sec-4-ide',
        title: `Section 5 · ${company.name} Coding & SQL IDE Gauntlet`,
        subtitle: 'Write, run & auto-grade directly inside this tab',
        items: ideItems,
      });
    }

    if (activeRole.externalQuestions.length > 0) {
      list.push({
        id: 'sec-5-lc',
        title: `Section 6 · ${company.name} Tagged LeetCode Master Bank`,
        subtitle: 'Frequency-ranked OA & technical loop questions',
        items: activeRole.externalQuestions.map((q) => ({
          id: `lc-${q.number}-${q.slug}`,
          sectionId: 'sec-5-lc',
          kind: 'leetcode' as const,
          title: `LC #${q.number}: ${q.title}`,
          badge: `${q.difficulty} · ${q.frequency} · ${q.pattern}`,
          lc: q,
          portalProblem: q.portalProblemId ? problemsById.get(q.portalProblemId) : undefined,
        })),
      });
    }

    const stage7Items: CurriculumItem[] = [
      ...activeRole.behavioralPrompts.map((b, i) => ({
        id: `beh-${activeRole.roleKey}-${i}`,
        sectionId: 'sec-6-final',
        kind: 'behavioral' as const,
        title: `STAR Story: ${b.signal}`,
        badge: 'Behavioral Loop',
        behavioral: b,
        behIdx: i,
      })),
      ...activeRole.mocks.map((m) => ({
        id: `mock-${m.kind}-${m.slug}`,
        sectionId: 'sec-6-final',
        kind: 'mock' as const,
        title: m.label,
        badge: m.kind === 'cert' ? 'Cert Readiness' : 'Timed Mock Quiz',
        mock: m,
      })),
    ];

    if (stage7Items.length > 0) {
      list.push({
        id: 'sec-6-final',
        title: 'Section 7 · STAR Behavioral Loop & Final Mocks',
        subtitle: 'Culture signals, OA constraints & readiness checkpoints',
        items: stage7Items,
      });
    }

    return list;
  }, [activeRole, company.name, findLesson, problemsById]);

  const flatItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  const isItemDone = useCallback(
    (item: CurriculumItem): boolean => {
      switch (item.kind) {
        case 'foundation':
        case 'course':
          return lessonSet.has(lessonKey(item.ref.topicSlug, item.ref.lessonId));
        case 'dsa':
          return lessonSet.has(lessonKey('python-dsa-105', item.dsa.lessonId));
        case 'hld':
          return checkedDesigns.has(item.hld.id);
        case 'lld':
          return checkedDesigns.has(item.lld.id);
        case 'problem':
          return solvedSet.has(item.problem.id);
        case 'leetcode':
          return (
            solvedLcSet.has(`${company.id}:${item.lc.number}`) ||
            Boolean(item.portalProblem && solvedSet.has(item.portalProblem.id))
          );
        case 'behavioral':
          return checkedDesigns.has(`${activeRole.roleKey}-beh-${item.behIdx}`);
        case 'mock':
          return checkedDesigns.has(`mock:${company.id}:${item.mock.slug}`);
      }
    },
    [activeRole.roleKey, checkedDesigns, company.id, lessonSet, solvedLcSet, solvedSet],
  );

  const setItemDone = useCallback(
    (item: CurriculumItem, done: boolean) => {
      switch (item.kind) {
        case 'foundation':
        case 'course': {
          const k = lessonKey(item.ref.topicSlug, item.ref.lessonId);
          if (done && !lessonSet.has(k)) progress.markLessonDone(k);
          else if (!done && lessonSet.has(k)) progress.toggleLesson(k);
          break;
        }
        case 'dsa': {
          const k = lessonKey('python-dsa-105', item.dsa.lessonId);
          if (done && !lessonSet.has(k)) progress.markLessonDone(k);
          else if (!done && lessonSet.has(k)) progress.toggleLesson(k);
          break;
        }
        case 'hld':
          setDesignDone(item.hld.id, done);
          break;
        case 'lld':
          setDesignDone(item.lld.id, done);
          break;
        case 'problem':
          if (done) progress.markSolved(item.problem.id);
          break;
        case 'leetcode':
          setLcDone(item.lc, done);
          if (done && item.portalProblem) progress.markSolved(item.portalProblem.id);
          break;
        case 'behavioral':
          setDesignDone(`${activeRole.roleKey}-beh-${item.behIdx}`, done);
          break;
        case 'mock':
          setDesignDone(`mock:${company.id}:${item.mock.slug}`, done);
          break;
      }
    },
    [activeRole.roleKey, company.id, lessonSet, setDesignDone, setLcDone],
  );

  const toggleItemDone = useCallback(
    (item: CurriculumItem) => {
      setItemDone(item, !isItemDone(item));
    },
    [isItemDone, setItemDone],
  );

  const activeIndex = useMemo(() => {
    if (requestedItemId) {
      const idx = flatItems.findIndex((i) => i.id === requestedItemId);
      if (idx >= 0) return idx;
    }
    const firstUndone = flatItems.findIndex((i) => !isItemDone(i));
    return firstUndone >= 0 ? firstUndone : 0;
  }, [flatItems, isItemDone, requestedItemId]);

  const activeItem = flatItems[activeIndex] ?? flatItems[0];
  const prevItem = activeIndex > 0 ? flatItems[activeIndex - 1] : null;
  const nextItem = activeIndex < flatItems.length - 1 ? flatItems[activeIndex + 1] : null;

  const [openSections, setOpenSections] = useState<Set<string>>(() => new Set(['sec-0-basics', 'sec-1-courses']));
  const [sidebarFilter, setSidebarFilter] = useState<'all' | 'todo'>('all');

  // Auto-open section of active item
  useEffect(() => {
    if (activeItem?.sectionId) {
      setOpenSections((prev) => {
        if (prev.has(activeItem.sectionId)) return prev;
        const next = new Set(prev);
        next.add(activeItem.sectionId);
        return next;
      });
    }
  }, [activeItem?.sectionId]);

  // Inline Lesson IDE state
  const [ideLang, setIdeLang] = useState<IdeLang>(() => (localStorage.getItem('tj:lang') as IdeLang) || 'py');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState<RunOutput | null>(null);
  const [sqlOutput, setSqlOutput] = useState<SqlRunOutput | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [showLcHint, setShowLcHint] = useState(false);
  const [showRefLesson, setShowRefLesson] = useState(false);
  const [miniQuizPick, setMiniQuizPick] = useState<Record<string, number>>({});
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [noteText, setNoteText] = useState('');

  // Resolve inline coding/SQL target for active item
  const activeProblem: Problem | undefined = useMemo(() => {
    if (!activeItem) return undefined;
    if (activeItem.kind === 'problem') return activeItem.problem;
    if (activeItem.kind === 'leetcode' && activeItem.portalProblem) return activeItem.portalProblem;
    return undefined;
  }, [activeItem]);

  const activeLesson: Lesson | undefined = useMemo(() => {
    if (!activeItem) return undefined;
    if (activeItem.kind === 'foundation' || activeItem.kind === 'course' || activeItem.kind === 'dsa') {
      return activeItem.lesson;
    }
    return undefined;
  }, [activeItem]);

  const hasPracticeIde = Boolean(activeProblem || activeLesson?.practice);
  const isSqlIde = Boolean(activeProblem?.kind === 'sql');

  useEffect(() => {
    setCodeOutput(null);
    setSqlOutput(null);
    setShowSolution(false);
    setShowLcHint(false);
    setShowRefLesson(false);
    setMiniQuizPick({});
    setMockAnswers({});
    setMockSubmitted(false);
    if (activeItem) {
      const notes = loadNotes();
      setNoteText(notes[activeItem.id] ?? '');
    }
  }, [activeItem?.id]);

  // Populate editor code cleanly when active item or language switches
  useEffect(() => {
    if (!activeItem) return;
    if (isSqlIde && activeProblem) {
      const key = `tj:sql:${activeProblem.id}`;
      setCode(localStorage.getItem(key) ?? activeProblem.starterSql ?? '');
      return;
    }
    if (activeProblem) {
      const pNames = activeProblem.params ?? extractParamNames(activeProblem.starter.py, activeProblem.tests[0]?.input.length ?? 0);
      const effectiveLang: IdeLang =
        ideLang === 'js' && !(activeProblem.fn.js && activeProblem.starter.js) ? 'py' : ideLang;
      const key = `tj:code:${activeProblem.id}:${effectiveLang}`;
      const starter =
        effectiveLang === 'js'
          ? (activeProblem.starter.js ?? activeProblem.starter.py)
          : effectiveLang === 'rs'
            ? buildRustStarter(activeProblem.fn.py, pNames, activeProblem.tests)
            : activeProblem.starter.py;
      setCode(localStorage.getItem(key) ?? starter);
      return;
    }
    if (activeLesson?.practice) {
      const pNames = extractParamNames(activeLesson.practice.starter.py, activeLesson.practice.tests[0]?.input.length ?? 0);
      const key = `tj:lesson-code:${activeLesson.id}:${ideLang}`;
      const starter =
        ideLang === 'rs'
          ? (activeLesson.practice.starter.rs ??
            buildRustStarter(activeLesson.practice.fn.rs ?? activeLesson.practice.fn.py, pNames, activeLesson.practice.tests))
          : activeLesson.practice.starter[ideLang];
      setCode(localStorage.getItem(key) ?? starter);
    }
  }, [activeItem, activeProblem, activeLesson, ideLang, isSqlIde]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (isSqlIde && activeProblem) {
      localStorage.setItem(`tj:sql:${activeProblem.id}`, val);
    } else if (activeProblem) {
      localStorage.setItem(`tj:code:${activeProblem.id}:${ideLang}`, val);
    } else if (activeLesson) {
      localStorage.setItem(`tj:lesson-code:${activeLesson.id}:${ideLang}`, val);
    }
  };

  const cmExtensions = useMemo(() => {
    if (isSqlIde) return [sqlLang()];
    if (ideLang === 'js') return [javascript()];
    if (ideLang === 'rs') return [rust()];
    return [python()];
  }, [ideLang, isSqlIde]);

  const runInlineTests = async (isSubmit: boolean) => {
    if (!activeItem) return;
    setRunning(true);
    setCodeOutput(null);
    setSqlOutput(null);

    if (isSqlIde && activeProblem) {
      const datasets = activeProblem.sqlTests ?? [];
      const cases = isSubmit ? datasets : datasets.slice(0, 1);
      const out = await runSqlProblem(code, cases, activeProblem.orderMatters !== false);
      setSqlOutput(out);
      setRunning(false);
      if (isSubmit && !out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        progress.recordAttempt(activeProblem.id, true);
        setItemDone(activeItem, true);
      }
      return;
    }

    if (activeProblem) {
      const pNames = activeProblem.params ?? extractParamNames(activeProblem.starter.py, activeProblem.tests[0]?.input.length ?? 0);
      const cases = isSubmit ? activeProblem.tests : activeProblem.tests.slice(0, 3);
      const effectiveLang: IdeLang =
        ideLang === 'js' && !(activeProblem.fn.js && activeProblem.starter.js) ? 'py' : ideLang;
      const fn = effectiveLang === 'js' ? (activeProblem.fn.js ?? activeProblem.fn.py) : activeProblem.fn.py;
      const out =
        effectiveLang === 'js'
          ? await runJavaScript(code, fn, cases)
          : effectiveLang === 'rs'
            ? await runRust(code, activeProblem.fn.py, pNames, cases)
            : await runPython(code, fn, cases);
      setCodeOutput(out);
      setRunning(false);
      if (isSubmit && !out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        progress.recordAttempt(activeProblem.id, true);
        setItemDone(activeItem, true);
      }
      return;
    }

    if (activeLesson?.practice) {
      const pr = activeLesson.practice;
      const pNames = extractParamNames(pr.starter.py, pr.tests[0]?.input.length ?? 0);
      const fn = ideLang === 'rs' ? (pr.fn.rs ?? pr.fn.py) : pr.fn[ideLang];
      const out =
        ideLang === 'js'
          ? await runJavaScript(code, fn, pr.tests)
          : ideLang === 'rs'
            ? await runRust(code, fn, pNames, pr.tests)
            : await runPython(code, fn, pr.tests);
      setCodeOutput(out);
      setRunning(false);
      if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        setItemDone(activeItem, true);
      }
      return;
    }

    setRunning(false);
  };

  const selectAndScroll = (itemId: string) => {
    onSelectItemId(itemId);
    theaterTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const completeAndNext = () => {
    if (!activeItem) return;
    setItemDone(activeItem, true);
    if (nextItem) {
      onSelectItemId(nextItem.id);
      theaterTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!activeItem) return null;

  const activeDone = isItemDone(activeItem);

  const toggleSection = (secId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(secId)) next.delete(secId);
      else next.add(secId);
      return next;
    });
  };

  const iconForKind = (kind: CurriculumItem['kind']) => {
    switch (kind) {
      case 'foundation':
        return <Sprout className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />;
      case 'course':
        return <PlayCircle className="h-3.5 w-3.5 shrink-0 text-apple-blue" />;
      case 'dsa':
        return <Cpu className="h-3.5 w-3.5 shrink-0 text-[#7c3aed]" />;
      case 'hld':
        return <Layers className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />;
      case 'lld':
        return <GitBranch className="h-3.5 w-3.5 shrink-0 text-[#6d28d9]" />;
      case 'problem':
        return <Code2 className="h-3.5 w-3.5 shrink-0 text-[#008c7a]" />;
      case 'leetcode':
        return <Flame className="h-3.5 w-3.5 shrink-0 text-[#d91b42]" />;
      case 'behavioral':
        return <MessageSquareQuote className="h-3.5 w-3.5 shrink-0 text-apple-blue" />;
      case 'mock':
        return <Award className="h-3.5 w-3.5 shrink-0 text-[#d97706]" />;
    }
  };

  return (
    <div ref={theaterTopRef} className="grid items-start gap-6 lg:grid-cols-12">
      {/* LEFT MAIN PLAYER (8 COLS) — Everything renders cleanly IN-PAGE */}
      <div className="min-w-0 space-y-5 lg:col-span-8">
        {/* Top Lecture Control Strip (Udemy Previous / Mark Complete / Complete & Next) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-apple-bg font-mono text-xs font-bold text-apple-text">
              {activeIndex + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                {company.name} · {activeItem.badge}
              </p>
              <h3 className="truncate text-base font-semibold text-apple-text sm:text-lg">{activeItem.title}</h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!prevItem}
              onClick={() => prevItem && selectAndScroll(prevItem.id)}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-semibold text-apple-text transition hover:bg-apple-bg disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Prev
            </button>

            <button
              type="button"
              onClick={() => toggleItemDone(activeItem)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                activeDone
                  ? 'bg-[#e6f7f5] text-[#008c7a] hover:bg-[#d3f0ec]'
                  : 'border border-black/[0.08] bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {activeDone ? 'Completed ✓' : 'Mark Done'}
            </button>

            <button
              type="button"
              onClick={completeAndNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-bluehover"
            >
              {nextItem ? 'Complete & Next' : 'Finish Curriculum'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* MAIN LECTURE BODY BY KIND */}
        <div className="space-y-5 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          {/* KIND 1 & 2 & 3: LESSON / FOUNDATION / DSA */}
          {(activeItem.kind === 'foundation' || activeItem.kind === 'course' || activeItem.kind === 'dsa') && (
            <>
              {activeLesson ? (
                <>
                  {resolveVideoUrl(activeLesson.videoUrl || activeLesson.videoId || activeItem.topic?.playlistId)
                    .kind !== 'empty' && (
                    <VideoPlayer
                      url={activeLesson.videoUrl || activeLesson.videoId || activeItem.topic?.playlistId}
                      title={activeItem.title}
                    />
                  )}

                  {activeLesson.chapterIntro && (
                    <div className="rounded-2xl border border-apple-blue/15 bg-[#f0f7ff]/70 p-4 text-xs leading-relaxed text-apple-text">
                      <span className="font-bold uppercase tracking-wider text-apple-blue">Why {company.name} Asks This: </span>
                      {activeLesson.chapterIntro}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed text-apple-text">{activeLesson.summary}</p>

                  <div className="grid gap-4 lg:grid-cols-12">
                    <div className="rounded-2xl bg-apple-bg/60 p-4 lg:col-span-6">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-gray">
                        <BookOpen className="h-3.5 w-3.5 text-apple-blue" /> Key Takeaways
                      </p>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-apple-text">
                        {activeLesson.keyPoints.map((kp, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue" />
                            <span>{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="min-w-0 rounded-2xl bg-[#141417] p-4 text-white lg:col-span-6">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
                        {activeLesson.codeSnippet.label}
                      </p>
                      <pre className="mt-2 max-h-60 overflow-auto font-mono text-xs leading-relaxed text-white/90">
                        {activeLesson.codeSnippet.code}
                      </pre>
                    </div>
                  </div>

                  {/* Quick Inline Concept Check Quiz */}
                  {activeLesson.miniQuiz && activeLesson.miniQuiz.length > 0 && (
                    <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-apple-bg/40 p-4">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                        <Sparkles className="h-3.5 w-3.5" /> Concept Check
                      </p>
                      {activeLesson.miniQuiz.map((q) => {
                        const chosen = miniQuizPick[q.id];
                        return (
                          <div key={q.id} className="space-y-2 rounded-xl bg-white p-3.5 text-xs">
                            <p className="font-semibold text-apple-text">{q.question}</p>
                            <div className="grid gap-1.5 sm:grid-cols-2">
                              {q.options.map((opt, oi) => {
                                const picked = chosen === oi;
                                const correct = oi === q.correctIndex;
                                return (
                                  <button
                                    key={oi}
                                    type="button"
                                    onClick={() => setMiniQuizPick((prev) => ({ ...prev, [q.id]: oi }))}
                                    className={`rounded-xl border px-3 py-2 text-left transition ${
                                      picked
                                        ? correct
                                          ? 'border-[#16a34a] bg-[#f0fdf4] font-semibold text-[#166534]'
                                          : 'border-[#d91b42] bg-[#ffe8ed] font-semibold text-[#d91b42]'
                                        : 'border-black/[0.07] hover:bg-apple-bg'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {chosen !== undefined && (
                              <p className="text-[11px] text-apple-gray">{q.explanation}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-apple-gray">Lesson syllabus ready — review notes and click Complete &amp; Next.</p>
              )}
            </>
          )}

          {/* KIND 4: HLD MODULE */}
          {activeItem.kind === 'hld' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e0f2fe] px-3 py-1 font-mono text-xs font-bold text-[#0369a1]">
                  Scale Target: {activeItem.hld.scaleTarget}
                </span>
                <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                  {company.name} High-Level System Design
                </span>
              </div>
              <p className="text-base leading-relaxed text-apple-text">{activeItem.hld.prompt}</p>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">Core Building Blocks</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeItem.hld.keyComponents.map((comp) => (
                    <span
                      key={comp}
                      className="rounded-xl border border-black/[0.07] bg-apple-bg/60 px-3 py-1.5 text-xs font-semibold text-apple-text"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#bae6fd] bg-[#f0f9ff] p-4 text-xs leading-relaxed text-apple-text">
                <span className="font-bold text-[#0369a1]">Key {company.name} Architectural Tradeoffs: </span>
                {activeItem.hld.tradeoffs}
              </div>

              {activeItem.refLesson && (
                <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-4">
                  <button
                    type="button"
                    onClick={() => setShowRefLesson((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-bold text-apple-blue"
                  >
                    <span>
                      Inline Deep Dive: {activeItem.refLesson.title} ({activeItem.refLesson.duration})
                    </span>
                    <ChevronDown className={`h-4 w-4 transition ${showRefLesson ? 'rotate-180' : ''}`} />
                  </button>
                  {showRefLesson && (
                    <div className="mt-3 space-y-3 border-t border-black/[0.06] pt-3">
                      <p className="text-xs text-apple-text">{activeItem.refLesson.summary}</p>
                      <pre className="overflow-x-auto rounded-xl bg-[#141417] p-3 font-mono text-xs text-white/90">
                        {activeItem.refLesson.codeSnippet.code}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  Your Architecture Whiteboard Scratchpad (Auto-Saved)
                </label>
                <textarea
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    saveNote(activeItem.id, e.target.value);
                  }}
                  placeholder="Sketch capacity math (QPS, storage/yr), API endpoints, shard keys, and bottleneck mitigation..."
                  className="mt-2 h-32 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 text-sm text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
          )}

          {/* KIND 5: LLD MODULE */}
          {activeItem.kind === 'lld' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {activeItem.lld.patterns.map((pat) => (
                  <span
                    key={pat}
                    className="rounded-full bg-[#f3e8ff] px-3 py-1 text-xs font-semibold text-[#6d28d9]"
                  >
                    {pat}
                  </span>
                ))}
              </div>
              <p className="text-base leading-relaxed text-apple-text">{activeItem.lld.prompt}</p>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-apple-gray">Core Classes:</span>
                {activeItem.lld.coreClasses.map((cls) => (
                  <code
                    key={cls}
                    className="rounded-lg border border-black/[0.07] bg-apple-bg px-2.5 py-1 font-mono text-xs font-bold text-apple-text"
                  >
                    {cls}
                  </code>
                ))}
              </div>

              <div className="rounded-2xl border border-[#ddd6fe] bg-[#f5f3ff] p-4 text-xs leading-relaxed text-apple-text">
                <span className="font-bold text-[#6d28d9]">Concurrency &amp; Edge Cases to Handle: </span>
                {activeItem.lld.edgeCases}
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  Class Interfaces &amp; Locking Notes (Auto-Saved)
                </label>
                <textarea
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    saveNote(activeItem.id, e.target.value);
                  }}
                  placeholder="Write your class signatures, interfaces, concurrency primitives, and edge-case tests..."
                  className="mt-2 h-32 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 font-mono text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
          )}

          {/* KIND 6 & 7: PROBLEM OR LEETCODE DETAILS */}
          {activeItem.kind === 'problem' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFF_BADGE[activeItem.problem.difficulty]}`}>
                  {activeItem.problem.difficulty}
                </span>
                <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-text">
                  {activeItem.problem.category}
                </span>
                {activeItem.problem.pattern && (
                  <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-xs font-semibold text-[#6d28d9]">
                    {activeItem.problem.pattern}
                  </span>
                )}
              </div>
              <p className="rounded-2xl bg-[#f0f7ff] px-4 py-2.5 text-xs text-apple-text">
                <strong className="text-apple-blue">Why {company.name} asks this: </strong>
                {activeItem.whyAsked}
              </p>
              <p className="text-sm leading-relaxed text-apple-text">{activeItem.problem.description}</p>
              <pre className="overflow-x-auto rounded-2xl bg-apple-bg p-3.5 font-mono text-xs text-apple-text">
                {activeItem.problem.examples}
              </pre>
            </div>
          )}

          {activeItem.kind === 'leetcode' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFF_BADGE[activeItem.lc.difficulty]}`}>
                    {activeItem.lc.difficulty}
                  </span>
                  <span className="rounded-full bg-[#ffe8ed] px-2.5 py-0.5 text-xs font-semibold text-[#d91b42]">
                    {activeItem.lc.frequency} Frequency
                  </span>
                  <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-xs font-semibold text-[#6d28d9]">
                    {activeItem.lc.pattern}
                  </span>
                </div>
                <a
                  href={`https://leetcode.com/problems/${activeItem.lc.slug}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-black/[0.09] bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text hover:bg-apple-bg"
                >
                  Open on LeetCode <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-4">
                <button
                  type="button"
                  onClick={() => setShowLcHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b45309]"
                >
                  <Lightbulb className="h-4 w-4" />
                  {showLcHint ? 'Hide Optimal Pattern Hint' : 'Reveal Optimal Pattern Hint'}
                </button>
                {showLcHint && (
                  <p className="mt-2 rounded-xl bg-[#fffbeb] p-3 text-xs leading-relaxed text-[#92400e]">
                    {activeItem.lc.hint}
                  </p>
                )}
              </div>

              {activeProblem ? (
                <div className="space-y-2 rounded-2xl border border-[#86efac] bg-[#f0fdf4]/50 p-4 text-xs text-apple-text">
                  <p className="font-bold text-[#166534]">In-Page IDE Ready Below!</p>
                  <p>{activeProblem.description}</p>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                    Your Approach &amp; Complexity Notes (Auto-Saved)
                  </label>
                  <textarea
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value);
                      saveNote(activeItem.id, e.target.value);
                    }}
                    placeholder="Write time/space complexity, key invariant, and test edge cases before marking solved..."
                    className="mt-2 h-28 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 text-sm text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {/* KIND 8: BEHAVIORAL STAR PROMPT */}
          {activeItem.kind === 'behavioral' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e8f1fd] px-3 py-1 text-xs font-bold text-apple-blue">
                  Rubric Signal: {activeItem.behavioral.signal}
                </span>
                <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                  {company.cultureTitle}
                </span>
              </div>
              <blockquote className="rounded-2xl border-l-4 border-apple-blue bg-apple-bg/50 p-4 text-base font-semibold leading-relaxed text-apple-text">
                "{activeItem.behavioral.prompt}"
              </blockquote>
              <div className="rounded-2xl bg-[#f0f7ff] p-4 text-xs leading-relaxed text-apple-text">
                <span className="font-bold text-apple-blue">How to structure your STAR response: </span>
                {activeItem.behavioral.frameworkHint}
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  Draft Your STAR Story (Situation · Task · Action · Quantified Result)
                </label>
                <textarea
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    saveNote(activeItem.id, e.target.value);
                  }}
                  placeholder="S: Context & scale...\nT: Your exact ownership...\nA: Technical tradeoff & execution...\nR: Metric delta (% latency, $ saved, reliability)..."
                  className="mt-2 h-36 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 text-sm text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
          )}

          {/* KIND 9: TIMED MOCK + OA CHEATSHEET */}
          {activeItem.kind === 'mock' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                  <Terminal className="h-3.5 w-3.5" /> {company.oaPlatform} Constraint Cheat Sheet
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {OA_CHEATSHEET.map((row) => (
                    <div key={row.n} className="rounded-xl bg-white px-3 py-2 text-xs shadow-2xs">
                      <div className="flex items-center justify-between font-mono">
                        <strong className="text-apple-text">{row.n}</strong>
                        <span className="font-bold text-apple-blue">{row.complexity}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-apple-gray">{row.algo}</p>
                    </div>
                  ))}
                </div>
              </div>

              {activeItem.mock.kind === 'quiz' ? (
                (() => {
                  const bank = getQuizBySlug(activeItem.mock.slug);
                  if (!bank) {
                    return <p className="text-sm text-apple-gray">Mock readiness checkpoint ready.</p>;
                  }
                  const qs = bank.questions.slice(0, 6);
                  const score = qs.filter((q) => mockAnswers[q.id] === q.correctIndex).length;
                  const pct = Math.round((score / qs.length) * 100);
                  return (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-base font-semibold text-apple-text">{bank.examTitle}</h4>
                          <p className="text-xs text-apple-gray">
                            In-page checkpoint ({qs.length} questions · pass {bank.passingScore}%)
                          </p>
                        </div>
                        {mockSubmitted && (
                          <span
                            className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                              pct >= bank.passingScore
                                ? 'bg-[#e6f7f5] text-[#008c7a]'
                                : 'bg-[#ffe8ed] text-[#d91b42]'
                            }`}
                          >
                            Score: {score}/{qs.length} ({pct}%)
                          </span>
                        )}
                      </div>

                      <div className="space-y-3">
                        {qs.map((q, qi) => (
                          <div key={q.id} className="rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-4 text-xs">
                            <p className="font-semibold text-apple-text">
                              {qi + 1}. {q.question}
                            </p>
                            {q.code && (
                              <pre className="mt-2 overflow-x-auto rounded-xl bg-[#141417] p-3 font-mono text-[11px] text-white/90">
                                {q.code}
                              </pre>
                            )}
                            <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                              {q.options.map((opt, oi) => {
                                const selected = mockAnswers[q.id] === oi;
                                const isRight = oi === q.correctIndex;
                                return (
                                  <button
                                    key={oi}
                                    type="button"
                                    disabled={mockSubmitted}
                                    onClick={() => setMockAnswers((p) => ({ ...p, [q.id]: oi }))}
                                    className={`rounded-xl border px-3 py-2 text-left transition ${
                                      mockSubmitted
                                        ? isRight
                                          ? 'border-[#16a34a] bg-[#f0fdf4] font-semibold text-[#166534]'
                                          : selected
                                            ? 'border-[#d91b42] bg-[#ffe8ed] text-[#d91b42]'
                                            : 'border-black/[0.06] bg-white opacity-70'
                                        : selected
                                          ? 'border-apple-blue bg-[#f0f7ff] font-semibold text-apple-blue'
                                          : 'border-black/[0.07] bg-white hover:bg-apple-bg'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {mockSubmitted && (
                              <p className="mt-2 text-[11px] text-apple-gray">{q.explanation}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setMockSubmitted(true);
                            if (pct >= bank.passingScore) setItemDone(activeItem, true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white hover:bg-apple-bluehover"
                        >
                          <ShieldCheck className="h-4 w-4" /> Grade Checkpoint
                        </button>
                        {mockSubmitted && (
                          <button
                            type="button"
                            onClick={() => {
                              setMockAnswers({});
                              setMockSubmitted(false);
                            }}
                            className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                          >
                            Retry Quiz
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="rounded-2xl bg-[#141417] p-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">Certification Benchmark</p>
                  <h4 className="mt-1 text-lg font-semibold">{activeItem.mock.label}</h4>
                  <p className="mt-1.5 text-xs text-white/75">
                    This track reinforces {company.name} cloud/data architecture depth. Mark complete once you finish the full certification domain exam.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* INLINE IN-PAGE IDE WORKBENCH (FOR LESSONS, IDE PROBLEMS, & MAPPED LEETCODE) */}
          {hasPracticeIde && (
            <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#fafafa] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-text">
                    {isSqlIde ? (
                      <Database className="h-3.5 w-3.5 text-[#008c7a]" />
                    ) : (
                      <Code2 className="h-3.5 w-3.5 text-apple-blue" />
                    )}
                    {isSqlIde ? 'DuckDB SQL Workbench' : activeProblem ? 'In-Page Coding IDE' : 'Hands-On Lesson Exercise'}
                  </span>

                  {!isSqlIde && (
                    <div className="flex rounded-full bg-apple-bg p-0.5">
                      {(['py', 'js', 'rs'] as IdeLang[])
                        .filter((l) => !(activeProblem && l === 'js' && !(activeProblem.fn.js && activeProblem.starter.js)))
                        .map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setIdeLang(l)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                              ideLang === l ? 'bg-white text-apple-text shadow-2xs' : 'text-apple-gray'
                            }`}
                          >
                            {l === 'py' ? 'Python 3' : l === 'js' ? 'JavaScript' : 'Rust'}
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeLesson?.practice && ideLang !== 'rs' && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowSolution(true);
                        setCode(activeLesson.practice.solution[ideLang]);
                      }}
                      className="text-xs font-semibold text-apple-blue hover:underline"
                    >
                      {showSolution ? 'Loaded' : 'Solution'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCodeOutput(null);
                      setSqlOutput(null);
                      if (isSqlIde && activeProblem) setCode(activeProblem.starterSql ?? '');
                      else if (activeProblem) setCode(activeProblem.starter.py);
                      else if (activeLesson?.practice) setCode(activeLesson.practice.starter[ideLang] ?? activeLesson.practice.starter.py);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-2.5 py-1 text-xs font-medium text-apple-gray hover:text-apple-text"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void runInlineTests(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2cbb5d] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#26a651] disabled:opacity-50"
                  >
                    {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    {running ? 'Running...' : 'Run & Grade'}
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-auto">
                <CodeMirror
                  value={code}
                  height="260px"
                  theme="light"
                  extensions={cmExtensions}
                  onChange={handleCodeChange}
                  basicSetup={{ tabSize: 4 }}
                />
              </div>

              {(codeOutput || sqlOutput) && (
                <div className="border-t border-black/[0.06] bg-apple-bg/50 p-3.5 text-xs">
                  {codeOutput?.fatal && (
                    <pre className="overflow-x-auto rounded-xl bg-[#ffe8ed] p-3 font-mono text-[#d91b42]">
                      {codeOutput.fatal}
                    </pre>
                  )}
                  {sqlOutput?.fatal && (
                    <pre className="overflow-x-auto rounded-xl bg-[#ffe8ed] p-3 font-mono text-[#d91b42]">
                      {sqlOutput.fatal}
                    </pre>
                  )}
                  {codeOutput && !codeOutput.fatal && (
                    <div className="space-y-1.5">
                      <p className="font-semibold text-apple-text">
                        Passed {codeOutput.results.filter((r) => r.pass).length} / {codeOutput.results.length} test cases
                        {codeOutput.results.every((r) => r.pass) ? ` · Saved to ${company.name} Readiness!` : ''}
                      </p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {codeOutput.results.map((r) => (
                          <div
                            key={r.index}
                            className={`rounded-xl border px-3 py-2 font-mono text-[11px] ${
                              r.pass
                                ? 'border-[#86efac] bg-[#f0fdf4] text-[#166534]'
                                : 'border-[#fda4af] bg-[#ffe8ed] text-[#d91b42]'
                            }`}
                          >
                            Case {r.index + 1}: {r.pass ? 'PASS ✓' : `FAIL — got ${show(r.got ?? r.error)}, expected ${show(r.expected)}`}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {sqlOutput && !sqlOutput.fatal && (
                    <p className="font-semibold text-[#008c7a]">
                      Passed {sqlOutput.results.filter((r) => r.pass).length} / {sqlOutput.results.length} SQL datasets!
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDEBAR (4 COLS) — UDEMY-STYLE TOP-TO-BOTTOM ACCORDION CURRICULUM */}
      <aside className="min-w-0 lg:sticky lg:top-20 lg:col-span-4">
        <div className="overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-sm">
          <div className="border-b border-black/[0.06] bg-[#141417] p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                {company.name} Course Content
              </p>
              <span className="font-mono text-sm font-bold text-[#30d158]">{readinessPct}%</span>
            </div>
            <p className="mt-0.5 text-xs text-white/75">
              {completedCount} of {totalCount} steps mastered · Stay in-page
            </p>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[#30d158] transition-all duration-500" style={{ width: `${readinessPct}%` }} />
            </div>

            <div className="mt-3 flex gap-1.5">
              {(['all', 'todo'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSidebarFilter(f)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    sidebarFilter === f ? 'bg-white text-[#141417]' : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {f === 'all' ? `All (${flatItems.length})` : 'Remaining Only'}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[68vh] divide-y divide-black/[0.06] overflow-y-auto">
            {sections.map((sec) => {
              const secDone = sec.items.filter(isItemDone).length;
              const isOpen = openSections.has(sec.id);
              const visibleItems =
                sidebarFilter === 'todo' ? sec.items.filter((i) => !isItemDone(i)) : sec.items;

              return (
                <div key={sec.id}>
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className="flex w-full items-start justify-between gap-2 bg-apple-bg/50 px-4 py-3 text-left transition hover:bg-apple-bg"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-apple-text">{sec.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-apple-gray">
                        {secDone}/{sec.items.length} done · {sec.subtitle}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-apple-gray" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-apple-gray" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-black/[0.04]">
                      {visibleItems.map((item) => {
                        const globalIdx = flatItems.findIndex((f) => f.id === item.id);
                        const done = isItemDone(item);
                        const active = item.id === activeItem.id;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-start gap-2.5 px-3.5 py-2.5 transition ${
                              active ? 'bg-[#eef4ff]' : 'hover:bg-apple-bg/40'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleItemDone(item)}
                              aria-label={`Toggle completion for ${item.title}`}
                              className="mt-0.5 shrink-0"
                            >
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 text-[#16a34a]" />
                              ) : (
                                <Circle className="h-4 w-4 text-black/20 hover:text-apple-blue" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => selectAndScroll(item.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p
                                className={`text-xs font-semibold leading-snug ${
                                  active ? 'text-apple-blue' : done ? 'text-apple-gray line-through' : 'text-apple-text'
                                }`}
                              >
                                {globalIdx + 1}. {item.title}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-apple-gray">
                                {iconForKind(item.kind)}
                                <span className="truncate">{item.badge}</span>
                              </div>
                            </button>

                            {done && <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#16a34a]" />}
                          </div>
                        );
                      })}
                      {visibleItems.length === 0 && (
                        <p className="px-4 py-3 text-[11px] text-[#16a34a]">All items in this section completed!</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
