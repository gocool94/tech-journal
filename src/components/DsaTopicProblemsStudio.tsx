import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Code2,
  Database,
  ExternalLink,
  Lightbulb,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getProblemsForCourseLesson } from '../data/dsaTopicProblems';
import type { Difficulty, Problem } from '../data/problems';
import type { Lesson } from '../data/sharedPractices';
import { loadPython, runJava, runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { rust } from '../lib/rustLang';
import { java } from '../lib/javaLang';
import { buildRustStarter } from '../lib/rustHarness';
import { buildJavaStarter } from '../lib/javaHarness';
import { loadDuckDB, runSqlProblem, type SqlRunOutput, type SqlTable, type SqlTestCase } from '../lib/sqlRunner';
import { progress } from '../lib/progress';
import { analyzeCodeComplexity } from '../lib/complexityAnalyzer';
import ComplexityBadgeBar, { LoadingOptionToggle } from './ComplexityBadgeBar';
import { useStagedEvaluation } from '../lib/stagedRun';
import LanguageSelector from './LanguageSelector';

type Lang = 'py' | 'js' | 'rs' | 'java';

interface TopicQuestion {
  id: string;
  kind: 'code' | 'sql';
  isCoreExercise: boolean;
  title: string;
  difficulty: Difficulty;
  pattern: string;
  description: string;
  examples: string;
  // Code fields
  fn: { py: string; js?: string };
  params?: string[];
  starter: { py: string; js?: string };
  solutionPy?: string;
  solutionJs?: string;
  solutionRs?: string;
  tests: Array<{ input: unknown[]; expected: unknown }>;
  // SQL fields
  starterSql?: string;
  solutionSql?: string;
  hint?: string;
  orderMatters?: boolean;
  sqlTables?: SqlTable[];
  sqlTests?: SqlTestCase[];
  practiceProblemId?: string;
}

const DIFF_PILL: Record<Difficulty, string> = {
  Easy: 'bg-[#e8f5e9] text-[#248a3d]',
  Medium: 'bg-[#fff4e0] text-[#b45309]',
  Hard: 'bg-[#fdecea] text-[#d70015]',
};

function extractParamNames(q: TopicQuestion): string[] {
  if (q.params && q.params.length > 0) return q.params;
  const m = q.starter.py.match(/def\s+\w+\s*\(([^)]*)\)/);
  if (m && m[1].trim()) {
    return m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const argCount = q.tests[0]?.input.length ?? 1;
  return Array.from({ length: argCount }, (_, i) => `arg${i + 1}`);
}

export default function DsaTopicProblemsStudio({
  topicSlug,
  lesson,
  solvedIds,
  isLessonDone,
  onMarkLessonDone,
  nextLesson,
  onGoNextLesson,
  canParticipate,
  onRequireAuth,
}: {
  topicSlug: string;
  lesson: Lesson;
  solvedIds: Set<string>;
  isLessonDone: boolean;
  onMarkLessonDone: () => void;
  nextLesson?: Lesson | null;
  onGoNextLesson?: () => void;
  canParticipate: boolean;
  onRequireAuth: () => void;
}) {
  const questions = useMemo<TopicQuestion[]>(() => {
    const matched: Problem[] = getProblemsForCourseLesson(topicSlug, lesson, 6);
    const items: TopicQuestion[] = matched.map((p) => ({
      id: p.id,
      kind: p.kind,
      isCoreExercise: false,
      title: p.title,
      difficulty: p.difficulty,
      pattern: p.pattern ?? p.category,
      description: p.description,
      examples: p.examples,
      fn: p.fn,
      params: p.params,
      starter: p.starter,
      solutionPy: p.solutionPy,
      tests: p.tests,
      starterSql: p.starterSql,
      hint: p.hint,
      orderMatters: p.orderMatters,
      sqlTables: p.tables ?? p.sqlTests?.[0]?.tables,
      sqlTests: p.sqlTests,
      practiceProblemId: p.id,
    }));

    const coreDiff: Difficulty = lesson.number <= 4 ? 'Easy' : lesson.number <= 9 ? 'Medium' : 'Medium';

    if (lesson.sqlPractice) {
      items.unshift({
        id: `lesson-${lesson.id}`,
        kind: 'sql',
        isCoreExercise: true,
        title: lesson.sqlPractice.title,
        difficulty: coreDiff,
        pattern: lesson.sqlPractice.dialectLabel ?? 'DuckDB SQL Exercise',
        description: lesson.sqlPractice.prompt,
        examples: lesson.sqlPractice.tests[0]?.expectedColumns.join(', ') ?? '',
        fn: { py: '' },
        starter: { py: '' },
        tests: [],
        starterSql: lesson.sqlPractice.starterSql,
        solutionSql: lesson.sqlPractice.solutionSql,
        hint: lesson.sqlPractice.hint,
        orderMatters: lesson.sqlPractice.orderMatters ?? true,
        sqlTables: lesson.sqlPractice.tests[0]?.tables ?? [],
        sqlTests: lesson.sqlPractice.tests,
      });
    } else if (lesson.practice) {
      items.unshift({
        id: `lesson-${lesson.id}`,
        kind: 'code',
        isCoreExercise: true,
        title: lesson.practice.title,
        difficulty:
          topicSlug === 'python-dsa-105'
            ? lesson.number <= 20
              ? 'Easy'
              : lesson.number <= 75
                ? 'Medium'
                : 'Hard'
            : coreDiff,
        pattern: 'Lesson Exercise',
        description: lesson.practice.prompt,
        examples: lesson.practice.example,
        fn: lesson.practice.fn,
        starter: lesson.practice.starter,
        solutionPy: lesson.practice.solution.py,
        solutionJs: lesson.practice.solution.js,
        solutionRs: lesson.practice.solution.rs,
        tests: lesson.practice.tests,
      });
    }

    return items;
  }, [topicSlug, lesson]);

  const [diffFilter, setDiffFilter] = useState<'All' | Difficulty>('All');
  const [selectedId, setSelectedId] = useState<string>(() => questions[0]?.id ?? '');
  const [lang, setLang] = useState<Lang>(() => {
    if (topicSlug === 'rust') return 'rs';
    if (topicSlug === 'java') return 'java';
    if (topicSlug === 'javascript-ts') return 'js';
    if (topicSlug === 'python') return 'py';
    const saved = localStorage.getItem('tj:lang');
    if (saved === 'js' || saved === 'rs' || saved === 'py' || saved === 'java') return saved;
    return 'py';
  });

  useEffect(() => {
    if (topicSlug === 'rust') setLang('rs');
    else if (topicSlug === 'java') setLang('java');
    else if (topicSlug === 'javascript-ts') setLang('js');
    else if (topicSlug === 'python') setLang('py');
  }, [topicSlug]);
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const staged = useStagedEvaluation();
  const [codeOutput, setCodeOutput] = useState<RunOutput | null>(null);
  const [sqlOutput, setSqlOutput] = useState<SqlRunOutput | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [ideExpanded, setIdeExpanded] = useState(false);

  const visibleQuestions = useMemo(() => {
    if (diffFilter === 'All') return questions;
    return questions.filter((q) => q.difficulty === diffFilter);
  }, [questions, diffFilter]);

  useEffect(() => {
    setDiffFilter('All');
    setSelectedId(questions[0]?.id ?? '');
    setCodeOutput(null);
    setSqlOutput(null);
    setShowSolution(false);
  }, [lesson.id, questions]);

  const activeQuestion = useMemo(
    () => questions.find((q) => q.id === selectedId) ?? visibleQuestions[0] ?? questions[0],
    [questions, visibleQuestions, selectedId],
  );

  const isSql = activeQuestion?.kind === 'sql';

  const availableLangs = useMemo<Lang[]>(() => {
    if (!activeQuestion || activeQuestion.kind === 'sql') return ['py', 'rs', 'java'];
    return activeQuestion.fn.js && activeQuestion.starter.js ? ['py', 'js', 'rs', 'java'] : ['py', 'rs', 'java'];
  }, [activeQuestion]);

  const effectiveLang: Lang = availableLangs.includes(lang) ? lang : 'py';
  const paramNames = useMemo(
    () => (activeQuestion && activeQuestion.kind === 'code' ? extractParamNames(activeQuestion) : []),
    [activeQuestion],
  );

  const draftKey = activeQuestion
    ? isSql
      ? `tj:lesson-sql-prob:${topicSlug}:${lesson.id}:${activeQuestion.id}`
      : `tj:dsa-prob:${topicSlug}:${lesson.id}:${activeQuestion.id}:${effectiveLang}`
    : '';

  const starterCode = useMemo(() => {
    if (!activeQuestion) return '';
    if (activeQuestion.kind === 'sql') return activeQuestion.starterSql ?? '';
    if (effectiveLang === 'js') return activeQuestion.starter.js ?? activeQuestion.starter.py;
    if (effectiveLang === 'rs') {
      return buildRustStarter(activeQuestion.fn.py, paramNames, activeQuestion.tests);
    }
    if (effectiveLang === 'java') {
      return buildJavaStarter(activeQuestion.fn.py, paramNames, activeQuestion.tests);
    }
    return activeQuestion.starter.py;
  }, [activeQuestion, effectiveLang, paramNames]);

  useEffect(() => {
    if (!activeQuestion) return;
    staged.cancel();
    setCode(localStorage.getItem(draftKey) ?? starterCode);
    setCodeOutput(null);
    setSqlOutput(null);
    setShowSolution(false);
  }, [draftKey, starterCode, activeQuestion]);

  useEffect(() => {
    localStorage.setItem('tj:lang', lang);
    if (isSql) {
      loadDuckDB().catch(() => undefined);
    } else if (effectiveLang === 'py') {
      loadPython().catch(() => undefined);
    }
  }, [isSql, lang, effectiveLang]);

  const onCodeChange = useCallback(
    (v: string) => {
      setCode(v);
      if (draftKey) localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const isQuestionSolved = useCallback(
    (q: TopicQuestion) => (q.isCoreExercise ? isLessonDone : solvedIds.has(q.id)),
    [isLessonDone, solvedIds],
  );

  const runTests = async () => {
    if (!activeQuestion) return;
    setRunning(true);
    setCodeOutput(null);
    setSqlOutput(null);

    if (activeQuestion.kind === 'sql') {
      const { result: res, cancelled } = await staged.runWithStaging(
        () => runSqlProblem(code, activeQuestion.sqlTests ?? [], activeQuestion.orderMatters ?? true),
        (r) => setSqlOutput(r),
      );
      if (cancelled) return;
      setRunning(false);
      if (!res.fatal && res.results.length > 0 && res.results.every((r) => r.pass)) {
        if (activeQuestion.isCoreExercise) {
          onMarkLessonDone();
        } else {
          progress.markSolved(activeQuestion.id);
        }
      }
      return;
    }

    const fnName =
      effectiveLang === 'js'
        ? activeQuestion.fn.js ?? activeQuestion.fn.py
        : activeQuestion.fn.py;

    const { result: res, cancelled } = await staged.runWithStaging(
      () =>
        effectiveLang === 'js'
          ? runJavaScript(code, fnName, activeQuestion.tests)
          : effectiveLang === 'rs'
            ? runRust(code, activeQuestion.fn.py, paramNames, activeQuestion.tests)
            : effectiveLang === 'java'
              ? runJava(code, activeQuestion.fn.py, paramNames, activeQuestion.tests)
              : runPython(code, fnName, activeQuestion.tests),
      (r) => setCodeOutput(r),
    );
    if (cancelled) return;
    setRunning(false);

    if (!res.fatal && res.results.length > 0 && res.results.every((r) => r.pass)) {
      if (activeQuestion.isCoreExercise) {
        onMarkLessonDone();
      } else {
        progress.markSolved(activeQuestion.id);
      }
    }
  };

  const solutionText = isSql
    ? activeQuestion?.solutionSql
    : effectiveLang === 'js'
      ? activeQuestion?.solutionJs
      : effectiveLang === 'rs'
        ? activeQuestion?.solutionRs
        : activeQuestion?.solutionPy;

  const extensions = useMemo(
    () => [
      isSql
        ? sqlLang()
        : effectiveLang === 'js'
          ? javascript()
          : effectiveLang === 'rs'
            ? rust()
            : effectiveLang === 'java'
              ? java()
              : python(),
    ],
    [isSql, effectiveLang],
  );

  const solvedCount = questions.filter((q) => isQuestionSolved(q)).length;
  const passedCount = isSql
    ? (sqlOutput?.results.filter((r) => r.pass).length ?? 0)
    : (codeOutput?.results.filter((r) => r.pass).length ?? 0);
  const totalCount = isSql
    ? (sqlOutput?.results.length ?? 0)
    : (codeOutput?.results.length ?? 0);
  const activeFatal = isSql ? sqlOutput?.fatal : codeOutput?.fatal;
  const hasOutput = Boolean(isSql ? sqlOutput : codeOutput);
  const allPassed = Boolean(hasOutput && !activeFatal && totalCount > 0 && passedCount === totalCount);

  if (!activeQuestion) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white shadow-sm">
      {/* Topic Question Selector Header */}
      <div className="border-b border-black/[0.06] bg-[#fafafa] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                {isSql ? <Database className="h-4 w-4 text-[#008c7a]" /> : <Code2 className="h-4 w-4" />}
                Practice Problems · Basic to Hard ({questions.length})
              </span>
              <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-semibold text-[#248a3d]">
                {solvedCount}/{questions.length} Solved
              </span>
            </div>
            <p className="mt-1 text-xs text-apple-gray">
              Pick any question below from Basic/Easy to Hard and run live tests right below the video.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-2xl bg-apple-bg p-1">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => {
              const cnt = d === 'All' ? questions.length : questions.filter((q) => q.difficulty === d).length;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDiffFilter(d);
                    const first =
                      d === 'All' ? questions[0] : questions.find((q) => q.difficulty === d);
                    if (first) setSelectedId(first.id);
                  }}
                  className={`whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    diffFilter === d
                      ? 'bg-white text-apple-text shadow-sm'
                      : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {d === 'Easy' ? 'Basic' : d} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {/* Selectable Problem Strip */}
        <div className="mt-3.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleQuestions.map((q, idx) => {
            const active = q.id === activeQuestion.id;
            const done = isQuestionSolved(q);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedId(q.id)}
                className={`flex items-start justify-between gap-2 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                    : 'border-black/[0.06] bg-white hover:border-apple-blue/40 hover:bg-[#fafafa]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-apple-gray">#{idx + 1}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${DIFF_PILL[q.difficulty]}`}>
                      {q.difficulty}
                    </span>
                    {q.isCoreExercise && (
                      <span className="rounded-full bg-[#e8f1fd] px-1.5 py-0.5 text-[9.5px] font-bold text-apple-blue">
                        Lesson Task
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs font-semibold text-apple-text">{q.title}</p>
                </div>
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#248a3d]" />
                ) : (
                  <ChevronRight className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-apple-blue' : 'text-black/25'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Question Description + In-Browser Code / SQL IDE */}
      <div className="grid gap-6 p-5 sm:p-7 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFF_PILL[activeQuestion.difficulty]}`}>
                {activeQuestion.difficulty}
              </span>
              {isSql && (
                <span className="rounded-full bg-[#e6f7f5] px-2.5 py-0.5 text-xs font-bold text-[#008c7a]">
                  DuckDB SQL
                </span>
              )}
              <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-gray">
                {activeQuestion.pattern}
              </span>
            </div>
            {activeQuestion.practiceProblemId && (
              <Link
                to={`/practice/${activeQuestion.practiceProblemId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-apple-blue hover:underline"
              >
                Full IDE <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>

          <h3 className="text-xl font-semibold text-apple-text">{activeQuestion.title}</h3>

          <p className="whitespace-pre-line text-sm leading-relaxed text-apple-text">
            {activeQuestion.description.split('`').map((part, i) =>
              i % 2 ? (
                <code key={i} className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-xs text-apple-blue">
                  {part}
                </code>
              ) : (
                <span key={i}>{part}</span>
              ),
            )}
          </p>

          {isSql ? (
            <>
              {activeQuestion.sqlTables && activeQuestion.sqlTables.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Input Tables</p>
                  {activeQuestion.sqlTables.slice(0, 2).map((tbl) => (
                    <div key={tbl.name} className="overflow-x-auto rounded-xl border border-black/[0.07] bg-[#f8f9fb] p-3 font-mono text-[11px]">
                      <p className="font-bold text-[#008c7a]">
                        {tbl.name} ({tbl.columns.map((c) => `${c.name}: ${c.type}`).join(', ')})
                      </p>
                      <div className="mt-1 space-y-0.5 text-apple-gray">
                        {tbl.rows.slice(0, 3).map((r, ri) => (
                          <div key={ri} className="truncate">{show(r)}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeQuestion.hint && (
                <div className="rounded-xl bg-[#fffaf0] px-3.5 py-2.5 text-xs text-[#92400e]">
                  <strong>Hint:</strong> {activeQuestion.hint}
                </div>
              )}
            </>
          ) : (
            <>
              {activeQuestion.examples && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Example</p>
                  <pre className="mt-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-3.5 font-mono text-xs text-apple-text">
                    {activeQuestion.examples}
                  </pre>
                </div>
              )}

              {activeQuestion.tests.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                    Sample Test Cases ({activeQuestion.tests.length})
                  </p>
                  {activeQuestion.tests.slice(0, 2).map((tc, i) => (
                    <div key={i} className="rounded-xl bg-[#f8f9fa] px-3 py-2 font-mono text-[11px] text-apple-text">
                      <div>
                        <span className="font-semibold text-apple-gray">Input:</span>{' '}
                        {tc.input.map((arg, aIdx) => `${paramNames[aIdx] ?? `arg${aIdx + 1}`}=${show(arg)}`).join(', ')}
                      </div>
                      <div>
                        <span className="font-semibold text-[#008c7a]">Expected:</span>{' '}
                        <strong>{show(tc.expected)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {(!isSql || solutionText) && (
            <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/60 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {!isSql ? (
                  <span className="font-medium text-apple-gray">
                    Function: <code className="font-mono font-semibold text-apple-blue">{activeQuestion.fn.py}</code>
                  </span>
                ) : (
                  <span className="font-medium text-apple-gray">Return columns in expected order</span>
                )}
                {solutionText && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSolution((v) => !v);
                      if (!showSolution) setCode(solutionText);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-apple-blue hover:underline"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showSolution ? 'Hide Solution' : 'Reveal & Load Solution'}
                  </button>
                )}
              </div>
              {showSolution && solutionText && (
                <pre className="mt-2.5 max-h-56 overflow-auto rounded-xl bg-[#141417] p-3 font-mono text-[11px] leading-relaxed text-white/90">
                  {solutionText}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Right: CodeMirror Editor + Results */}
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-apple-line shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line bg-apple-bg px-4 py-2.5">
              <LanguageSelector
                value={isSql ? 'sql' : effectiveLang}
                options={isSql ? ['sql'] : availableLangs}
                onChange={(nextLang) => setLang(nextLang)}
              />

              <div className="flex flex-wrap items-center gap-2">
                {solutionText && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSolution(true);
                      setCode(solutionText);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#15803d] hover:bg-[#bbf7d0]"
                  >
                    <Sparkles className="h-3 w-3" /> Solution
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIdeExpanded((e) => !e)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                >
                  {ideExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (draftKey) localStorage.removeItem(draftKey);
                    setCode(starterCode);
                    setCodeOutput(null);
                    setSqlOutput(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => void runTests()}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-apple-bluehover disabled:opacity-60"
                >
                  {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                  {running ? 'Running...' : 'Run & Check'}
                </button>
              </div>
            </div>

            <div
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void runTests();
                }
              }}
            >
              <CodeMirror
                value={code}
                height={ideExpanded ? '520px' : '370px'}
                theme="light"
                extensions={extensions}
                onChange={onCodeChange}
                basicSetup={{ tabSize: isSql ? 2 : 4 }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-apple-bg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                Verification Results
              </span>
              <div className="flex items-center gap-2">
                <LoadingOptionToggle compact />
                {hasOutput && !activeFatal && !staged.active && (
                  <span className={`text-xs font-semibold ${allPassed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                    {passedCount} / {totalCount} passed
                  </span>
                )}
              </div>
            </div>

            {!hasOutput && !running && (
              <p className="mt-2 text-xs text-apple-gray">
                {canParticipate
                  ? `Run your ${isSql ? 'SQL query' : 'code'} to check all ${
                      isSql ? activeQuestion.sqlTests?.length ?? 0 : activeQuestion.tests.length
                    } ${isSql ? 'datasets' : 'test cases'} (Ctrl/Cmd+Enter).`
                  : `Run your ${isSql ? 'SQL query' : 'code'} right here to test all ${
                      isSql ? activeQuestion.sqlTests?.length ?? 0 : activeQuestion.tests.length
                    } ${isSql ? 'datasets' : 'test cases'} — Sign in free anytime to sync progress.`}
              </p>
            )}

            {running && !hasOutput && (
              <p className="mt-2 text-xs text-apple-gray">
                {isSql
                  ? 'Executing query in DuckDB WebAssembly...'
                  : effectiveLang === 'py'
                    ? 'Loading in-browser Python runtime (first run takes a few seconds)...'
                    : 'Running test cases...'}
              </p>
            )}

            {activeFatal && (
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-xs text-[#d70015]">
                {activeFatal}
              </pre>
            )}

            {hasOutput && !activeFatal && (
              <div className="mt-3 space-y-2.5">
                <ComplexityBadgeBar
                  runtimeMs={isSql ? sqlOutput?.runtimeMs : codeOutput?.runtimeMs}
                  complexity={analyzeCodeComplexity(code, isSql ? 'sql' : effectiveLang)}
                  staging={staged}
                />

                {allPassed && !staged.active && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#e8f5e9] px-4 py-2.5 text-xs font-semibold text-[#248a3d]">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" />
                      All tests passed &amp; saved to your profile!
                    </span>
                    <div className="flex items-center gap-2">
                      {(() => {
                        const curIdx = visibleQuestions.findIndex((q) => q.id === activeQuestion.id);
                        const nextQ = curIdx >= 0 && curIdx < visibleQuestions.length - 1 ? visibleQuestions[curIdx + 1] : null;
                        if (nextQ) {
                          return (
                            <button
                              type="button"
                              onClick={() => setSelectedId(nextQ.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#248a3d] px-3 py-1 text-white hover:opacity-90"
                            >
                              Next Problem ({nextQ.difficulty}) <ArrowRight className="h-3 w-3" />
                            </button>
                          );
                        }
                        if (nextLesson && onGoNextLesson) {
                          return (
                            <button
                              type="button"
                              onClick={onGoNextLesson}
                              className="inline-flex items-center gap-1 rounded-full bg-[#248a3d] px-3 py-1 text-white hover:opacity-90"
                            >
                              Next Lesson <ArrowRight className="h-3 w-3" />
                            </button>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                )}

                {isSql && sqlOutput ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {sqlOutput.results.map((r) => (
                      <div key={r.index} className="rounded-xl bg-white p-3 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold">
                          {r.pass ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-[#d70015]" />
                          )}
                          {r.name}
                        </div>
                        {r.error ? (
                          <p className="mt-1 font-mono text-[11px] text-[#d70015]">{r.error}</p>
                        ) : r.reason ? (
                          <p className="mt-1 text-[11px] text-[#d70015]">{r.reason}</p>
                        ) : (
                          <p className="mt-1 font-mono text-[11px] text-apple-gray">
                            {r.gotRows.length} rows matched ({r.expectedColumns.join(', ')})
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-3">
                    {codeOutput?.results.slice(0, staged.active ? staged.stage + 1 : codeOutput.results.length).map((r) => (
                      <div key={r.index} className="rounded-xl bg-white p-3 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold">
                          {r.pass ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-[#d70015]" />
                          )}
                          Test {r.index + 1}
                        </div>
                        <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-apple-gray">
                          <div className="truncate">in: {r.input.map(show).join(', ')}</div>
                          <div className="truncate">exp: {show(r.expected)}</div>
                          {r.error ? (
                            <div className="truncate text-[#d70015]">err: {r.error}</div>
                          ) : (
                            <div className={`truncate ${r.pass ? '' : 'text-[#d70015]'}`}>got: {show(r.got)}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
