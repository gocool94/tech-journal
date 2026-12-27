import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Loader2,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { problems, type Problem } from '../data/problems';
import { COMPANY_BLUEPRINTS, type CompanyId } from '../data/companyPrep';
import { runJava, runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { runSqlProblem, type SqlRunOutput } from '../lib/sqlRunner';
import { rust } from '../lib/rustLang';
import { java } from '../lib/javaLang';
import { buildRustStarter } from '../lib/rustHarness';
import { buildJavaStarter } from '../lib/javaHarness';
import { analyzeCodeComplexity } from '../lib/complexityAnalyzer';
import ComplexityBadgeBar, { LoadingOptionToggle } from './ComplexityBadgeBar';
import { useStagedEvaluation } from '../lib/stagedRun';
import LanguageSelector from './LanguageSelector';
import { progress } from '../lib/progress';

type Lang = 'py' | 'js' | 'rs' | 'java';

function pickOaProblems(companyId: CompanyId, count: 2 | 3, includeSql: boolean): Problem[] {
  const tagged = problems.filter((p) => p.companies?.includes(companyId));
  const pool = tagged.length >= 6 ? tagged : problems;
  const codePool = pool.filter((p) => p.kind === 'code');
  const sqlPool = pool.filter((p) => p.kind === 'sql');

  const easy = codePool.filter((p) => p.difficulty === 'Easy');
  const med = codePool.filter((p) => p.difficulty === 'Medium');
  const hard = codePool.filter((p) => p.difficulty === 'Hard');

  const pickOne = (arr: Problem[], used: Set<string>): Problem => {
    const avail = arr.filter((x) => !used.has(x.id));
    const list = avail.length > 0 ? avail : codePool.filter((x) => !used.has(x.id));
    const chosen = list[Math.floor(Math.random() * list.length)] ?? problems[0];
    used.add(chosen.id);
    return chosen;
  };

  const used = new Set<string>();
  const out: Problem[] = [];
  out.push(pickOne(easy.length ? easy : codePool, used));
  out.push(pickOne(med.length ? med : codePool, used));

  if (count === 3) {
    if (includeSql && sqlPool.length > 0) {
      out.push(pickOne(sqlPool, used));
    } else {
      out.push(pickOne(hard.length ? hard : med.length ? med : codePool, used));
    }
  }
  return out;
}

function getParamNames(p: Problem): string[] {
  if (p.params && p.params.length > 0) return p.params;
  const m = p.starter.py.match(/\(([^)]*)\)/);
  if (m && m[1].trim()) return m[1].split(',').map((s) => s.trim()).filter(Boolean);
  return p.tests[0]?.input.map((_, i) => `arg${i + 1}`) ?? [];
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function CompanyOaSimulator({ initialCompanyId = 'google' }: { initialCompanyId?: CompanyId }) {
  const [companyId, setCompanyId] = useState<CompanyId>(initialCompanyId);
  const [problemCount, setProblemCount] = useState<2 | 3>(3);
  const [durationMins, setDurationMins] = useState<60 | 90>(90);
  const [includeSql, setIncludeSql] = useState(true);

  const [stage, setStage] = useState<'setup' | 'running' | 'report'>('setup');
  const [oaProblems, setOaProblems] = useState<Problem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [langs, setLangs] = useState<Record<string, Lang>>({});
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [sampleResults, setSampleResults] = useState<Record<string, RunOutput | SqlRunOutput>>({});
  const [finalResults, setFinalResults] = useState<
    Record<string, { passed: number; total: number; allPassed: boolean; runtimeMs?: number; fatal?: string }>
  >({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [busy, setBusy] = useState(false);
  const sampleStaged = useStagedEvaluation();

  const companyMeta = useMemo(
    () => COMPANY_BLUEPRINTS.find((c) => c.id === companyId) ?? COMPANY_BLUEPRINTS[0],
    [companyId],
  );

  const activeProblem = oaProblems[activeIdx];
  const isSql = activeProblem?.kind === 'sql';
  const activeLang: Lang = activeProblem ? langs[activeProblem.id] ?? 'py' : 'py';
  const activeCode = activeProblem ? codes[activeProblem.id] ?? '' : '';

  const startAssessment = () => {
    const picked = pickOaProblems(companyId, problemCount, includeSql);
    const initCodes: Record<string, string> = {};
    const initLangs: Record<string, Lang> = {};
    for (const p of picked) {
      initLangs[p.id] = 'py';
      initCodes[p.id] = p.kind === 'sql' ? p.starterSql ?? '' : p.starter.py;
    }
    setOaProblems(picked);
    setLangs(initLangs);
    setCodes(initCodes);
    setSampleResults({});
    setFinalResults({});
    setActiveIdx(0);
    setSecondsLeft(durationMins * 60);
    setStartedAt(Date.now());
    setStage('running');
  };

  const evaluateProblem = useCallback(
    async (p: Problem, codeStr: string, langChoice: Lang, fullSuite: boolean) => {
      if (p.kind === 'sql') {
        const cases = fullSuite ? p.sqlTests ?? [] : (p.sqlTests ?? []).slice(0, 1);
        return await runSqlProblem(codeStr, cases, p.orderMatters !== false);
      }
      const pNames = getParamNames(p);
      const cases = fullSuite ? p.tests : p.tests.slice(0, 2);
      const fn = langChoice === 'js' ? p.fn.js ?? p.fn.py : p.fn.py;
      return langChoice === 'js'
        ? await runJavaScript(codeStr, fn, cases)
        : langChoice === 'rs'
          ? await runRust(codeStr, p.fn.py, pNames, cases)
          : langChoice === 'java'
            ? await runJava(codeStr, p.fn.py, pNames, cases)
            : await runPython(codeStr, fn, cases);
    },
    [],
  );

  const finishOa = useCallback(async () => {
    if (stage !== 'running' || busy) return;
    setBusy(true);
    const graded: Record<string, { passed: number; total: number; allPassed: boolean; runtimeMs?: number; fatal?: string }> = {};
    for (const p of oaProblems) {
      const codeStr = codes[p.id] ?? '';
      const langChoice = langs[p.id] ?? 'py';
      const out = await evaluateProblem(p, codeStr, langChoice, true);
      const passed = out.results.filter((r) => r.pass).length;
      const total = out.results.length;
      const allPassed = !out.fatal && total > 0 && passed === total;
      graded[p.id] = { passed, total, allPassed, runtimeMs: out.runtimeMs, fatal: out.fatal };
      if (allPassed) progress.recordAttempt(p.id, true);
    }
    setFinalResults(graded);
    setElapsedSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
    setBusy(false);
    setStage('report');
  }, [stage, busy, oaProblems, codes, langs, evaluateProblem, startedAt]);

  useEffect(() => {
    if (stage !== 'running') return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          void finishOa();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, finishOa]);

  const runSampleCheck = async () => {
    if (!activeProblem || busy) return;
    setBusy(true);
    const { cancelled } = await sampleStaged.runWithStaging(
      () => evaluateProblem(activeProblem, activeCode, activeLang, false),
      (out) => setSampleResults((prev) => ({ ...prev, [activeProblem.id]: out })),
    );
    if (!cancelled) setBusy(false);
  };

  const switchLang = (nextLang: Lang) => {
    if (!activeProblem || activeProblem.kind === 'sql') return;
    setLangs((prev) => ({ ...prev, [activeProblem.id]: nextLang }));
    const pNames = getParamNames(activeProblem);
    const starter =
      nextLang === 'js'
        ? activeProblem.starter.js ?? activeProblem.starter.py
        : nextLang === 'rs'
          ? buildRustStarter(activeProblem.fn.py, pNames, activeProblem.tests)
          : nextLang === 'java'
            ? buildJavaStarter(activeProblem.fn.py, pNames, activeProblem.tests)
            : activeProblem.starter.py;
    setCodes((prev) => ({ ...prev, [activeProblem.id]: starter }));
  };

  const extensions = useMemo(() => {
    if (isSql) return [sqlLang()];
    if (activeLang === 'js') return [javascript()];
    if (activeLang === 'rs') return [rust()];
    if (activeLang === 'java') return [java()];
    return [python()];
  }, [isSql, activeLang]);

  if (stage === 'setup') {
    return (
      <div className="space-y-6 rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#b45309]">
              <Clock className="h-3.5 w-3.5" /> Timed Online Assessment Simulator
            </span>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
              {companyMeta.name} OA Readiness Simulation
            </h2>
            <p className="mt-1 text-sm text-apple-gray">
              Simulate a real multi-problem {companyMeta.oaPlatform} round: one shared timer, hidden edge tests graded on final submit.
            </p>
          </div>
          <span className="rounded-2xl bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text">
            Platform: {companyMeta.oaPlatform}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-apple-bg/70 p-4">
            <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">Target Company</label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value as CompanyId)}
              className="mt-2 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-semibold outline-none"
            >
              {COMPANY_BLUEPRINTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-apple-bg/70 p-4">
            <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">Problem Count &amp; Timer</label>
            <div className="mt-2 flex gap-2">
              {([2, 3] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setProblemCount(cnt);
                    setDurationMins(cnt === 2 ? 60 : 90);
                  }}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                    problemCount === cnt ? 'bg-apple-text text-white' : 'bg-white text-apple-gray'
                  }`}
                >
                  {cnt} Problems ({cnt === 2 ? '60m' : '90m'})
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-apple-bg/70 p-4">
            <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">Track Mix</label>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium text-apple-text">
              <input
                type="checkbox"
                checked={includeSql}
                onChange={(e) => setIncludeSql(e.target.checked)}
                className="h-4 w-4 accent-apple-blue"
              />
              Include DuckDB SQL challenge (if available)
            </label>
          </div>
        </div>

        <button type="button" onClick={startAssessment} className="btn btn-primary !px-6 !py-3 text-sm">
          <Sparkles className="h-4 w-4" /> Start {durationMins}-Minute Timed OA
        </button>
      </div>
    );
  }

  if (stage === 'report') {
    const solvedTotal = oaProblems.filter((p) => finalResults[p.id]?.allPassed).length;
    const pct = Math.round((solvedTotal / oaProblems.length) * 100);
    const hireSignal = solvedTotal === oaProblems.length ? 'Strong Pass (Top 10%)' : solvedTotal >= 1 ? 'Borderline / Needs Speed' : 'Review Patterns';
    return (
      <div className="space-y-6 rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-3 py-1 text-xs font-bold text-[#248a3d]">
              <Trophy className="h-3.5 w-3.5" /> OA Completed in {fmtClock(elapsedSec)}
            </span>
            <h2 className="mt-2 text-2xl font-semibold text-apple-text">
              {companyMeta.name} Hiring Bar Result: {hireSignal}
            </h2>
            <p className="text-sm text-apple-gray">
              Solved {solvedTotal} of {oaProblems.length} problems ({pct}%)
            </p>
          </div>
          <button type="button" onClick={() => setStage('setup')} className="btn btn-primary text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> New OA Simulation
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {oaProblems.map((p, i) => {
            const res = finalResults[p.id];
            const cx = analyzeCodeComplexity(codes[p.id] ?? '', p.kind === 'sql' ? 'sql' : langs[p.id] ?? 'py');
            return (
              <div key={p.id} className="rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-apple-gray">Q{i + 1} · {p.difficulty}</span>
                  {res?.allPassed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#248a3d]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#d91b42]">
                      <XCircle className="h-3.5 w-3.5" /> {res?.passed ?? 0}/{res?.total ?? 0}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-semibold text-apple-text">{p.title}</p>
                <p className="mt-1 font-mono text-[11px] text-apple-gray">
                  {cx.time} · {cx.space}
                  {typeof res?.runtimeMs === 'number' ? ` · ${Math.round(res.runtimeMs)}ms` : ''}
                </p>
                {res?.fatal && <p className="mt-1 text-[11px] text-[#d91b42]">{res.fatal}</p>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentSample = activeProblem ? sampleResults[activeProblem.id] : undefined;

  return (
    <div className="space-y-4 rounded-3xl border border-black/[0.08] bg-white p-4 shadow-sm sm:p-6">
      {/* Top Assessment Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {oaProblems.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeIdx === idx ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              Q{idx + 1}: {p.difficulty} ({p.kind === 'sql' ? 'SQL' : 'Code'})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-bold ${
              secondsLeft <= 300 ? 'bg-[#ffe8ed] text-[#d91b42]' : 'bg-[#e8f1fd] text-apple-blue'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> {fmtClock(secondsLeft)}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => void finishOa()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2cbb5d] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#26a651] disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Finish &amp; Grade OA
          </button>
        </div>
      </div>

      {activeProblem && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl bg-apple-bg/50 p-4 lg:col-span-5">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-apple-blue">
                {activeProblem.category}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-apple-text">
                {activeProblem.difficulty}
              </span>
            </div>
            <h3 className="text-lg font-bold text-apple-text">{activeProblem.title}</h3>
            <p className="whitespace-pre-line text-xs leading-relaxed text-apple-text">{activeProblem.description}</p>
            {activeProblem.examples && (
              <pre className="overflow-x-auto rounded-xl bg-white p-3 font-mono text-[11px] text-apple-text">
                {activeProblem.examples}
              </pre>
            )}
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.06] bg-[#fafafa] px-3.5 py-2">
              <div className="flex items-center gap-2">
                <LanguageSelector
                  compact
                  value={isSql ? 'sql' : activeLang}
                  options={
                    isSql
                      ? ['sql']
                      : activeProblem.fn.js && activeProblem.starter.js
                        ? ['py', 'js', 'rs', 'java']
                        : ['py', 'rs', 'java']
                  }
                  onChange={(nextLang) => switchLang(nextLang)}
                />
              </div>
              <div className="flex items-center gap-2">
                <LoadingOptionToggle compact />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runSampleCheck()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1 text-xs font-semibold text-white hover:bg-apple-bluehover disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                  Run Sample
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-black/[0.08]">
              <CodeMirror
                value={activeCode}
                height="300px"
                theme="light"
                extensions={extensions}
                onChange={(v) => setCodes((prev) => ({ ...prev, [activeProblem.id]: v }))}
                basicSetup={{ tabSize: isSql ? 2 : 4 }}
              />
            </div>

            {currentSample && (
              <div className="rounded-2xl bg-apple-bg/70 p-3 text-xs">
                {currentSample.fatal ? (
                  <pre className="whitespace-pre-wrap font-mono text-[#d91b42]">{currentSample.fatal}</pre>
                ) : (
                  <div className="space-y-2">
                    <ComplexityBadgeBar
                      runtimeMs={currentSample.runtimeMs}
                      complexity={analyzeCodeComplexity(activeCode, isSql ? 'sql' : activeLang)}
                      staging={sampleStaged}
                    />
                    {!sampleStaged.active && (
                      <p className="font-semibold text-apple-text">
                        Sample check: {currentSample.results.filter((r) => r.pass).length} / {currentSample.results.length} passed (Full suite graded on Finish)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
