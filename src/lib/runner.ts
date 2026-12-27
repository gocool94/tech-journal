import type { TestCase } from '../data/problems';
import { buildRustHarnessProgram } from './rustHarness';
import { buildJavaHarnessProgram } from './javaHarness';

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
  runtimeMs?: number;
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
'use strict';
for (const api of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches']) {
  try { Object.defineProperty(self, api, { value: undefined, configurable: false, writable: false }); } catch { try { self[api] = undefined; } catch {} }
}
self.onmessage = (e) => {
  const { code, fn, tests } = e.data;
  const logs = [];
  const log = (...a) => logs.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));
  self.console = { log, info: log, warn: log, error: log };
  const results = [];
  try {
    if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fn)) {
      throw new Error('Invalid function name');
    }
    const t0 = performance.now();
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
    const runtimeMs = performance.now() - t0;
    self.postMessage({ results, logs, runtimeMs });
  } catch (err) {
    self.postMessage({ results: [], logs, fatal: String(err && err.message || err) });
  }
};
`;

export function runJavaScript(code: string, fn: string, tests: TestCase[]): Promise<RunOutput> {
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fn)) {
    return Promise.resolve({ results: [], logs: [], fatal: 'Invalid target function identifier.' });
  }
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
  const t0 = performance.now();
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
  const runtimeMs = performance.now() - t0;
  ns.destroy();
  return { results, logs, runtimeMs };
}

function parseHarnessStdout(
  stdout: string,
  tests: TestCase[],
  t0: number,
): RunOutput {
  const logs: string[] = [];
  const byIndex = new Map<number, unknown>();

  for (const line of stdout.split('\n')) {
    const m = line.match(/^__TJ_RES__:(\d+):(.*)$/);
    if (m) {
      try {
        byIndex.set(Number(m[1]), JSON.parse(m[2]));
      } catch {
        byIndex.set(Number(m[1]), m[2]);
      }
    } else if (line.trim()) {
      logs.push(line);
    }
  }

  const results: TestResult[] = tests.map((t, index) => {
    if (!byIndex.has(index)) {
      return {
        index,
        pass: false,
        input: t.input,
        expected: t.expected,
        error: 'No output produced for test case',
      };
    }
    const got = byIndex.get(index);
    return {
      index,
      pass: JSON.stringify(got) === JSON.stringify(t.expected),
      input: t.input,
      expected: t.expected,
      got,
    };
  });

  return { results, logs, runtimeMs: performance.now() - t0 };
}

/* ---------------- Rust (Official Rust Playground Compiler API) ---------------- */

export async function runRust(
  code: string,
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): Promise<RunOutput> {
  if (/^\s*fn\s+main\s*\(/m.test(code)) {
    return {
      results: [],
      logs: [],
      fatal: `Define only pub fn ${fnName}(...) — the test runner provides main() automatically.`,
    };
  }

  const wrappedCode = buildRustHarnessProgram(code, fnName, paramNames, tests);

  try {
    const t0 = performance.now();
    const response = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: false,
        code: wrappedCode,
      }),
    });

    if (!response.ok) {
      return {
        results: [],
        logs: [],
        fatal: `Rust Playground returned HTTP ${response.status}. Try again shortly.`,
      };
    }

    const payload = (await response.json()) as {
      success: boolean;
      stdout?: string;
      stderr?: string;
    };

    const stdout = payload.stdout ?? '';
    const stderr = payload.stderr ?? '';

    if (!payload.success) {
      const cleanErr = stderr
        .split('\n')
        .filter((l) => !l.trim().startsWith('Compiling playground') && !l.trim().startsWith('Finished '))
        .join('\n')
        .trim();
      return {
        results: [],
        logs: stdout ? stdout.split('\n').filter((l) => !l.startsWith('__TJ_RES__:')) : [],
        fatal: cleanErr || 'Rust compilation or runtime error.',
      };
    }

    return parseHarnessStdout(stdout, tests, t0);
  } catch (e) {
    return {
      results: [],
      logs: [],
      fatal: `Could not reach Rust compiler service: ${(e as Error).message}`,
    };
  }
}

/* ---------------- Java (Codapi Sandbox Compiler API) ---------------- */

export async function runJava(
  code: string,
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): Promise<RunOutput> {
  if (/\bclass\s+Main\b/.test(code)) {
    return {
      results: [],
      logs: [],
      fatal: 'Define your method inside class Solution — the test runner provides class Main automatically.',
    };
  }

  const wrappedCode = buildJavaHarnessProgram(code, fnName, paramNames, tests);

  try {
    const t0 = performance.now();
    const response = await fetch('https://api.codapi.org/v1/exec', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sandbox: 'java',
        command: 'run',
        files: { '': wrappedCode },
      }),
    });

    if (!response.ok) {
      return {
        results: [],
        logs: [],
        fatal: `Java compiler service returned HTTP ${response.status}. Try again shortly.`,
      };
    }

    const payload = (await response.json()) as {
      ok: boolean;
      stdout?: string;
      stderr?: string;
    };

    const stdout = payload.stdout ?? '';
    const stderr = payload.stderr ?? '';

    if (!payload.ok) {
      return {
        results: [],
        logs: stdout ? stdout.split('\n').filter((l) => !l.startsWith('__TJ_RES__:')) : [],
        fatal: stderr.trim() || 'Java compilation or runtime error.',
      };
    }

    return parseHarnessStdout(stdout, tests, t0);
  } catch (e) {
    return {
      results: [],
      logs: [],
      fatal: `Could not reach Java compiler service: ${(e as Error).message}`,
    };
  }
}
