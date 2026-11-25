import type { TestCase } from '../data/problems';

export interface TestResult {
  index: number;
  pass: boolean;
  input: unknown[];
  expected: unknown;
  got?: unknown;
  error?: string;
}

export interface RunOutput {
  results: TestResult[];
  logs: string[];
  fatal?: string;
}

const fmt = (v: unknown) => {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
};
export const show = fmt;

/* ---------------- JavaScript (sandboxed Web Worker) ---------------- */

const workerSource = `
self.onmessage = (e) => {
  const { code, fn, tests } = e.data;
  const logs = [];
  const log = (...a) => logs.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));
  self.console = { log, info: log, warn: log, error: log };
  const results = [];
  try {
    const f = new Function(code + '\\nreturn ' + fn + ';')();
    if (typeof f !== 'function') throw new Error('Function "' + fn + '" not found');
    tests.forEach((t, index) => {
      try {
        const got = f(...JSON.parse(JSON.stringify(t.input)));
        const pass = JSON.stringify(got) === JSON.stringify(t.expected);
        results.push({ index, pass, input: t.input, expected: t.expected, got: got === undefined ? null : got });
      } catch (err) {
        results.push({ index, pass: false, input: t.input, expected: t.expected, error: String(err && err.message || err) });
      }
    });
    self.postMessage({ results, logs });
  } catch (err) {
    self.postMessage({ results: [], logs, fatal: String(err && err.message || err) });
  }
};
`;

export function runJavaScript(code: string, fn: string, tests: TestCase[]): Promise<RunOutput> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
    const worker = new Worker(url);
    const done = (out: RunOutput) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(out);
    };
    const timer = setTimeout(
      () => done({ results: [], logs: [], fatal: 'Time limit exceeded (3s) - check for an infinite loop.' }),
      3000,
    );
    worker.onmessage = (e) => done(e.data as RunOutput);
    worker.onerror = (e) => done({ results: [], logs: [], fatal: e.message });
    worker.postMessage({ code, fn, tests });
  });
}

/* ---------------- Python (Pyodide, loaded lazily from CDN) ---------------- */

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pyodide = any;
let pyodidePromise: Promise<Pyodide> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not download the Python runtime. Check your internet connection.'));
    document.head.appendChild(s);
  });
}

export function loadPython(): Promise<Pyodide> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadScript(`${PYODIDE_BASE}pyodide.js`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return await (window as any).loadPyodide({ indexURL: PYODIDE_BASE });
    })().catch((e) => {
      pyodidePromise = null;
      throw e;
    });
  }
  return pyodidePromise;
}

export async function runPython(code: string, fn: string, tests: TestCase[]): Promise<RunOutput> {
  let py: Pyodide;
  try {
    py = await loadPython();
  } catch (e) {
    return { results: [], logs: [], fatal: (e as Error).message };
  }
  const logs: string[] = [];
  py.setStdout({ batched: (s: string) => logs.push(s) });
  py.setStderr({ batched: (s: string) => logs.push(s) });
  const ns = py.globals.get('dict')();
  try {
    py.runPython(code, { globals: ns });
  } catch (e) {
    ns.destroy();
    return { results: [], logs, fatal: String((e as Error).message).split('\n').slice(-3).join('\n') };
  }
  const results: TestResult[] = tests.map((t, index) => {
    try {
      ns.set('__args', JSON.stringify(t.input));
      const raw = py.runPython(`import json\njson.dumps(${fn}(*json.loads(__args)))`, { globals: ns }) as string;
      const got = JSON.parse(raw);
      return { index, pass: JSON.stringify(got) === JSON.stringify(t.expected), input: t.input, expected: t.expected, got };
    } catch (e) {
      const msg = String((e as Error).message).trim().split('\n').slice(-1)[0];
      return { index, pass: false, input: t.input, expected: t.expected, error: msg };
    }
  });
  ns.destroy();
  return { results, logs };
}
