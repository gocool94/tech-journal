import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { CheckCircle2, Loader2, Play, RotateCcw, XCircle } from 'lucide-react';
import { problems } from '../data/problems';
import { loadPython, runJavaScript, runPython, show, type RunOutput } from '../lib/runner';
import { progress, useProgress } from '../lib/progress';
import { PageHeader, ease } from '../components/motion';

type Lang = 'js' | 'py';

const diffColor = { Easy: 'text-[#248a3d]', Medium: 'text-[#c93400]' } as const;

export default function Practice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const problem = problems.find((p) => p.id === id) ?? problems[0];

  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('tj:lang') as Lang) || 'py');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const { solved } = useProgress();

  const draftKey = `tj:code:${problem.id}:${lang}`;

  useEffect(() => {
    setCode(localStorage.getItem(draftKey) ?? problem.starter[lang]);
    setOutput(null);
  }, [draftKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    localStorage.setItem('tj:lang', lang);
    if (lang === 'py') loadPython().catch(() => undefined);
  }, [lang]);

  const onChange = useCallback(
    (v: string) => {
      setCode(v);
      localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const extensions = useMemo(() => [lang === 'js' ? javascript() : python()], [lang]);

  const run = async () => {
    setRunning(true);
    setOutput(null);
    const fn = problem.fn[lang];
    const out = lang === 'js' ? await runJavaScript(code, fn, problem.tests) : await runPython(code, fn, problem.tests);
    setOutput(out);
    setRunning(false);
    if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
      progress.markSolved(problem.id);
    }
  };

  const reset = () => {
    localStorage.removeItem(draftKey);
    setCode(problem.starter[lang]);
    setOutput(null);
  };

  const passed = output?.results.filter((r) => r.pass).length ?? 0;
  const total = output?.results.length ?? 0;
  const allPassed = output && !output.fatal && total > 0 && passed === total;

  return (
    <div>
      <PageHeader eyebrow="Practice" title="Write code. Run it." subtitle={`Solved ${solved.length} of ${problems.length} - everything runs in your browser.`} />

      <div className="mx-auto grid max-w-[88rem] gap-5 px-6 pb-24 lg:grid-cols-[280px_1fr]">
        {/* Problem list */}
        <aside className="card h-fit p-2">
          {problems.map((p, i) => (
            <button
              key={p.id}
              onClick={() => navigate(`/practice/${p.id}`)}
              className="relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm"
            >
              {p.id === problem.id && (
                <motion.span layoutId="problem-pill" className="absolute inset-0 rounded-2xl bg-white shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className="relative flex flex-1 items-center gap-3">
                {solved.includes(p.id) ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                ) : (
                  <span className="w-4 shrink-0 text-center text-xs text-apple-gray">{i + 1}</span>
                )}
                <span className="flex-1 font-medium">{p.title}</span>
                <span className={`text-xs ${diffColor[p.difficulty]}`}>{p.difficulty}</span>
              </span>
            </button>
          ))}
        </aside>

        <div className="grid gap-5 xl:grid-cols-2">
          <AnimatePresence mode="wait">
            <motion.section
              key={problem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease }}
              className="card p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-semibold">{problem.title}</h2>
                <span className={`text-sm font-semibold ${diffColor[problem.difficulty]}`}>{problem.difficulty}</span>
              </div>
              <p className="mt-1 text-sm text-apple-gray">{problem.topic}</p>
              <p className="mt-5 leading-relaxed">
                {problem.description.split('`').map((part, i) =>
                  i % 2 ? (
                    <code key={i} className="rounded bg-white px-1.5 py-0.5 font-mono text-sm text-apple-blue">
                      {part}
                    </code>
                  ) : (
                    <span key={i}>{part}</span>
                  ),
                )}
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-apple-gray">Example</p>
              <pre className="mt-2 overflow-x-auto rounded-2xl bg-white p-4 font-mono text-sm">{problem.examples}</pre>
              <p className="mt-5 text-sm text-apple-gray">
                Implement <code className="text-apple-blue">{problem.fn[lang]}</code>. It is called with the arguments shown in each test case.
              </p>
            </motion.section>
          </AnimatePresence>

          <section className="flex flex-col gap-5">
            <div className="overflow-hidden rounded-3xl border border-apple-line bg-white">
              <div className="flex items-center justify-between border-b border-apple-line bg-apple-bg px-4 py-2.5">
                <div className="relative flex rounded-full bg-white p-0.5">
                  {(['py', 'js'] as Lang[]).map((l) => (
                    <button key={l} onClick={() => setLang(l)} className="relative rounded-full px-4 py-1.5 text-xs font-medium">
                      {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-apple-text" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                      <span className={`relative ${lang === l ? 'text-white' : 'text-apple-gray'}`}>{l === 'py' ? 'Python' : 'JavaScript'}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={reset} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-apple-gray transition hover:bg-white hover:text-apple-text">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                  <button onClick={run} disabled={running} className="flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-medium text-white transition hover:bg-apple-bluehover active:scale-95 disabled:opacity-60">
                    {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                    {running ? 'Running' : 'Run tests'}
                  </button>
                </div>
              </div>
              <CodeMirror value={code} height="320px" theme="light" extensions={extensions} onChange={onChange} basicSetup={{ tabSize: 4 }} />
            </div>

            <div className="card p-6">
              <h3 className="font-semibold">Results</h3>
              {running && lang === 'py' && <p className="mt-2 text-sm text-apple-gray">The first Python run downloads the runtime (about 10 MB). Please wait a moment.</p>}
              {!output && !running && <p className="mt-2 text-sm text-apple-gray">Press “Run tests” to check your solution.</p>}
              {output?.fatal && <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-white p-4 font-mono text-xs text-[#d70015]">{output.fatal}</pre>}
              {output && !output.fatal && (
                <>
                  <motion.p initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`mt-2 font-semibold ${allPassed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                    {allPassed ? 'All tests passed. Nicely done!' : `${passed} of ${total} tests passed`}
                  </motion.p>
                  <ul className="mt-4 space-y-2">
                    {output.results.map((r, i) => (
                      <motion.li key={r.index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-2xl bg-white p-4 text-xs">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          {r.pass ? <CheckCircle2 className="h-4 w-4 text-[#248a3d]" /> : <XCircle className="h-4 w-4 text-[#d70015]" />}
                          Test {r.index + 1}
                        </div>
                        <div className="mt-2 space-y-0.5 font-mono text-apple-gray">
                          <div>input: {r.input.map(show).join(', ')}</div>
                          <div>expected: {show(r.expected)}</div>
                          {r.error ? <div className="text-[#d70015]">error: {r.error}</div> : <div className={r.pass ? '' : 'text-[#d70015]'}>got: {show(r.got)}</div>}
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </>
              )}
              {output && output.logs.length > 0 && (
                <>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-apple-gray">Console</p>
                  <pre className="mt-1 max-h-32 overflow-auto rounded-2xl bg-white p-4 font-mono text-xs">{output.logs.join('\n')}</pre>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
