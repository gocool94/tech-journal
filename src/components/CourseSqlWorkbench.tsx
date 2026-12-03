import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Lightbulb,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Table as TableIcon,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { LessonSqlPractice } from '../data/sharedPractices';
import { loadDuckDB, runSqlProblem, type SqlRunOutput, type SqlTable } from '../lib/sqlRunner';

interface CourseSqlWorkbenchProps {
  lessonId: string;
  lessonNumber: number;
  sqlPractice: LessonSqlPractice;
  stepLabel: string;
  canParticipate: boolean;
  onRequireAuth: () => void;
  onAllPassed: () => void;
  nextLessonNumber?: number;
  onGoNext?: () => void;
}

function TablePreview({ table }: { table: SqlTable }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-apple-line/80 bg-white">
      <div className="flex items-center justify-between border-b border-apple-line/70 bg-apple-bg/70 px-3.5 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-apple-text">
          <TableIcon className="h-3.5 w-3.5 text-apple-blue" />
          {table.name}
        </span>
        <span className="text-[11px] text-apple-gray">{table.rows.length} rows (Case 1)</span>
      </div>
      <div className="max-h-52 overflow-auto">
        <table className="w-full border-collapse text-left font-mono text-[11px]">
          <thead className="sticky top-0 bg-apple-bg text-apple-gray">
            <tr>
              {table.columns.map((c) => (
                <th key={c.name} className="border-b border-apple-line/60 px-3 py-1.5 font-semibold whitespace-nowrap">
                  {c.name} <span className="font-normal opacity-65">({c.type})</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.slice(0, 8).map((row, idx) => (
              <tr key={idx} className="border-b border-black/[0.04] last:border-b-0">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap text-apple-text">
                    {cell === null ? <span className="italic text-apple-gray">NULL</span> : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CourseSqlWorkbench({
  lessonId,
  lessonNumber,
  sqlPractice,
  stepLabel,
  canParticipate,
  onRequireAuth,
  onAllPassed,
  nextLessonNumber,
  onGoNext,
}: CourseSqlWorkbenchProps) {
  const draftKey = `tj:lesson-sql:${lessonId}`;
  const [sqlCode, setSqlCode] = useState('');
  const [output, setOutput] = useState<SqlRunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeTestIdx, setActiveTestIdx] = useState(0);

  useEffect(() => {
    setSqlCode(localStorage.getItem(draftKey) ?? sqlPractice.starterSql);
    setOutput(null);
    setShowSolution(false);
    setShowHint(false);
    setActiveTestIdx(0);
    loadDuckDB().catch(() => undefined);
  }, [draftKey, sqlPractice.starterSql]);

  const onChange = useCallback(
    (v: string) => {
      setSqlCode(v);
      localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const runSql = useCallback(async () => {
    if (!canParticipate) {
      onRequireAuth();
      return;
    }
    setRunning(true);
    setOutput(null);
    try {
      const out = await runSqlProblem(sqlCode, sqlPractice.tests, Boolean(sqlPractice.orderMatters));
      setOutput(out);
      setActiveTestIdx(0);
      if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        onAllPassed();
      }
    } finally {
      setRunning(false);
    }
  }, [canParticipate, onRequireAuth, sqlCode, sqlPractice.tests, sqlPractice.orderMatters, onAllPassed]);

  const extensions = useMemo(() => [sqlLang()], []);

  const resetCode = () => {
    localStorage.removeItem(draftKey);
    setSqlCode(sqlPractice.starterSql);
    setOutput(null);
    setShowSolution(false);
  };

  const fillSolution = () => {
    setShowSolution(true);
    setSqlCode(sqlPractice.solutionSql);
  };

  const passed = output?.results.filter((r) => r.pass).length ?? 0;
  const total = output?.results.length ?? 0;
  const allPassed = Boolean(output && !output.fatal && total > 0 && passed === total);
  const activeResult = output?.results[activeTestIdx] ?? output?.results[0];

  return (
    <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-4">
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold">
          <Database className="h-4 w-4 text-[#008c7a]" />
          <span>
            {stepLabel} · {sqlPractice.title}
          </span>
          <span className="rounded-full bg-[#e6f7f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#007364]">
            {sqlPractice.dialectLabel ?? 'SQL (DuckDB Engine)'}
          </span>
        </div>
        <span className="text-xs text-apple-gray">
          Pass all SQL verification cases to complete Lesson {lessonNumber} · Ctrl/Cmd+Enter runs query
        </span>
      </div>

      {!canParticipate ? (
        <div className="p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-apple-text">
            Sign in to run live SQL Lab: {sqlPractice.title}
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-apple-gray">
            Preview the lesson video and flow explorer freely. Sign in for free to write real SQL against in-browser
            DuckDB tables, inspect query output rows, and track completion.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRequireAuth}
              className="btn btn-primary !py-2.5 text-xs sm:text-sm"
            >
              <UserCheck className="h-4 w-4" /> Sign In to Run SQL Lab
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 p-6 sm:p-8 xl:grid-cols-12">
          {/* Left column: Prompt + Input Schema Tables Preview + Hint */}
          <div className="space-y-4 xl:col-span-5">
            <div>
              <h3 className="text-xl font-semibold text-apple-text">{sqlPractice.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-apple-text">
                {sqlPractice.prompt.split('`').map((part, i) =>
                  i % 2 ? (
                    <code
                      key={i}
                      className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-xs font-semibold text-apple-blue"
                    >
                      {part}
                    </code>
                  ) : (
                    <span key={i}>{part}</span>
                  ),
                )}
              </p>
            </div>

            {sqlPractice.tests[0]?.tables?.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                  Live Input Tables ({sqlPractice.tests[0].tables.length})
                </p>
                {sqlPractice.tests[0].tables.map((tbl) => (
                  <TablePreview key={tbl.name} table={tbl} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-apple-bg p-4 text-xs text-apple-gray">
              {sqlPractice.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 font-semibold text-apple-text hover:text-apple-blue"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-[#c93400]" />
                  {showHint ? 'Hide hint' : 'Need a hint?'}
                </button>
              )}
              <button
                type="button"
                onClick={fillSolution}
                className="inline-flex items-center gap-1.5 font-semibold text-apple-blue hover:underline"
              >
                {showSolution ? 'Reference SQL loaded' : 'Load reference SQL'}
              </button>
            </div>

            {showHint && sqlPractice.hint && (
              <p className="rounded-2xl border border-[#f2d0a9] bg-[#fffaf2] p-3.5 text-xs leading-relaxed text-[#7c3d00]">
                <strong>Hint:</strong> {sqlPractice.hint}
              </p>
            )}
          </div>

          {/* Right column: Spacious SQL Editor + Output Comparison Table */}
          <div className="flex flex-col gap-4 xl:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-apple-line shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line bg-apple-bg px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#141417] px-3.5 py-1 text-xs font-semibold text-white">
                    SQL Query
                  </span>
                  <span className="hidden text-[11px] font-medium text-apple-gray sm:inline">
                    {sqlPractice.orderMatters ? 'Row order matters' : 'Any row order accepted'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpanded((e) => !e)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                    title={expanded ? 'Compact editor' : 'Expand editor'}
                  >
                    {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{expanded ? 'Compact' : 'Expand'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetCode}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={runSql}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#008c7a] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#007364] disabled:opacity-60"
                  >
                    {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    {running ? 'Executing SQL...' : 'Run SQL & Check'}
                  </button>
                </div>
              </div>

              <div
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    void runSql();
                  }
                }}
              >
                <CodeMirror
                  value={sqlCode}
                  height={expanded ? '500px' : '340px'}
                  theme="light"
                  extensions={extensions}
                  onChange={onChange}
                  basicSetup={{ tabSize: 2 }}
                />
              </div>
            </div>

            {/* Verification Results */}
            <div className="rounded-2xl bg-apple-bg p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                  DuckDB Verification Results
                </span>
                {output && !output.fatal && (
                  <span className={`text-xs font-semibold ${allPassed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                    {passed} / {total} test cases passed
                  </span>
                )}
              </div>

              {running && (
                <p className="mt-2 text-xs text-apple-gray">
                  Running SQL inside in-browser DuckDB WASM engine...
                </p>
              )}

              {!output && !running && (
                <p className="mt-2 text-xs text-apple-gray">
                  Write your <code className="font-mono font-semibold">SELECT</code> query above and press{' '}
                  <strong>Ctrl/Cmd + Enter</strong> or click <strong>Run SQL &amp; Check</strong> against{' '}
                  {sqlPractice.tests.length} automated datasets.
                </p>
              )}

              {output?.fatal && (
                <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-xs text-[#d70015]">
                  {output.fatal}
                </pre>
              )}

              {output && !output.fatal && (
                <div className="mt-3 space-y-3">
                  {allPassed && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#e8f5e9] px-4 py-3 text-xs font-semibold text-[#248a3d]">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        SQL verified! Lesson {lessonNumber} marked complete.
                      </span>
                      {onGoNext && nextLessonNumber && (
                        <button
                          type="button"
                          onClick={onGoNext}
                          className="inline-flex items-center gap-1 rounded-full bg-[#248a3d] px-3.5 py-1.5 text-white transition hover:opacity-90"
                        >
                          Continue to Lesson {nextLessonNumber} <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Case selector pills */}
                  <div className="flex flex-wrap gap-2">
                    {output.results.map((r, i) => (
                      <button
                        key={r.index}
                        type="button"
                        onClick={() => setActiveTestIdx(i)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          activeTestIdx === i
                            ? 'border-apple-blue bg-white text-apple-text shadow-sm'
                            : 'border-transparent bg-white/60 text-apple-gray hover:bg-white'
                        }`}
                      >
                        {r.pass ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-[#d70015]" />
                        )}
                        {r.name}
                      </button>
                    ))}
                  </div>

                  {activeResult && (
                    <div className="rounded-xl border border-apple-line/70 bg-white p-3.5 text-xs">
                      {activeResult.error ? (
                        <p className="font-mono text-[#d70015]">{activeResult.error}</p>
                      ) : (
                        <>
                          {!activeResult.pass && activeResult.reason && (
                            <p className="mb-2 font-medium text-[#d70015]">{activeResult.reason}</p>
                          )}
                          <div className="grid gap-3 lg:grid-cols-2">
                            <div>
                              <p className="mb-1 text-[11px] font-semibold uppercase text-apple-gray">Your Output</p>
                              <div className="max-h-40 overflow-auto rounded-lg border border-black/[0.06]">
                                <table className="w-full border-collapse text-left font-mono text-[11px]">
                                  <thead className="bg-apple-bg text-apple-gray">
                                    <tr>
                                      {activeResult.gotColumns.map((c) => (
                                        <th key={c} className="px-2.5 py-1 font-semibold">
                                          {c}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {activeResult.gotRows.slice(0, 8).map((row, idx) => (
                                      <tr key={idx} className="border-t border-black/[0.04]">
                                        {row.map((v, cIdx) => (
                                          <td key={cIdx} className="px-2.5 py-1">
                                            {v === null ? 'NULL' : String(v)}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            <div>
                              <p className="mb-1 text-[11px] font-semibold uppercase text-apple-gray">
                                Expected Output
                              </p>
                              <div className="max-h-40 overflow-auto rounded-lg border border-black/[0.06]">
                                <table className="w-full border-collapse text-left font-mono text-[11px]">
                                  <thead className="bg-apple-bg text-apple-gray">
                                    <tr>
                                      {activeResult.expectedColumns.map((c) => (
                                        <th key={c} className="px-2.5 py-1 font-semibold">
                                          {c}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {activeResult.expectedRows.slice(0, 8).map((row, idx) => (
                                      <tr key={idx} className="border-t border-black/[0.04]">
                                        {row.map((v, cIdx) => (
                                          <td key={cIdx} className="px-2.5 py-1">
                                            {v === null ? 'NULL' : String(v)}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
