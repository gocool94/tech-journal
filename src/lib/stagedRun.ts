import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'tj:staged-eval-5s';
const CHANGE_EVENT = 'tj:staged-eval-changed';

export const STAGED_DURATION_MS = 5000;

export function getStagedLoadingEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw === null ? true : raw === '1';
}

export function setStagedLoadingEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useStagedLoadingOption(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabled] = useState<boolean>(getStagedLoadingEnabled);

  useEffect(() => {
    const sync = () => setEnabled(getStagedLoadingEnabled());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const update = useCallback((next: boolean) => {
    setStagedLoadingEnabled(next);
    setEnabled(next);
  }, []);

  return [enabled, update];
}

export interface StagedEvalProgress {
  active: boolean;
  /** 0 = executing cases, 1 = Runtime revealed, 2 = Time Complexity revealed, 3 = Space Complexity revealed, 4 = Done */
  stage: 0 | 1 | 2 | 3 | 4;
  progressPct: number;
  remainingSec: number;
  statusLabel: string;
}

const STAGE_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'Step 1/4 · Executing test cases...',
  1: 'Step 2/4 · Measuring Runtime performance...',
  2: 'Step 3/4 · Analyzing Time Complexity...',
  3: 'Step 4/4 · Inspecting Space Complexity...',
  4: 'Analysis complete',
};

/**
 * Coordinates a 5-second progressive reveal for code/SQL solutions:
 * test execution runs immediately, then Runtime -> Time Complexity -> Space Complexity
 * appear one-by-one unless the user toggles Instant mode.
 */
export function useStagedEvaluation() {
  const [stagedEnabled] = useStagedLoadingOption();
  const [state, setState] = useState<StagedEvalProgress>({
    active: false,
    stage: 4,
    progressPct: 100,
    remainingSec: 0,
    statusLabel: STAGE_LABELS[4],
  });

  const intervalRef = useRef<number | null>(null);
  const runTokenRef = useRef(0);

  const cancel = useCallback(() => {
    runTokenRef.current += 1;
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState({
      active: false,
      stage: 4,
      progressPct: 100,
      remainingSec: 0,
      statusLabel: STAGE_LABELS[4],
    });
  }, []);

  useEffect(() => () => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
  }, []);

  const runWithStaging = useCallback(
    async <T extends { fatal?: string }>(
      executeFn: () => Promise<T>,
      onResultReady: (result: T) => void,
    ): Promise<{ result: T; cancelled: boolean }> => {
      const token = ++runTokenRef.current;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      const useDelay = getStagedLoadingEnabled();
      const startedAt = performance.now();

      if (!useDelay) {
        setState({
          active: true,
          stage: 0,
          progressPct: 45,
          remainingSec: 0,
          statusLabel: 'Executing...',
        });
        const res = await executeFn();
        if (runTokenRef.current !== token) return { result: res, cancelled: true };
        onResultReady(res);
        setState({
          active: false,
          stage: 4,
          progressPct: 100,
          remainingSec: 0,
          statusLabel: STAGE_LABELS[4],
        });
        return { result: res, cancelled: false };
      }

      setState({
        active: true,
        stage: 0,
        progressPct: 6,
        remainingSec: 5,
        statusLabel: STAGE_LABELS[0],
      });

      const execPromise = executeFn();

      // Update smooth countdown / progressive stages every 80ms
      let engineReady = false;
      let engineResult: T | null = null;

      execPromise.then((res) => {
        if (runTokenRef.current !== token) return;
        engineReady = true;
        engineResult = res;
        if (!res.fatal) {
          onResultReady(res);
        }
      });

      const result = await execPromise;
      if (runTokenRef.current !== token) return { result, cancelled: true };

      if (result.fatal) {
        onResultReady(result);
        setState({
          active: false,
          stage: 4,
          progressPct: 100,
          remainingSec: 0,
          statusLabel: STAGE_LABELS[4],
        });
        return { result, cancelled: false };
      }

      // Ensure full 5-second staged reveal across Runtime -> Time -> Space
      await new Promise<void>((resolve) => {
        const tick = () => {
          if (runTokenRef.current !== token) {
            resolve();
            return;
          }
          const elapsed = performance.now() - startedAt;
          const remainingMs = Math.max(0, STAGED_DURATION_MS - elapsed);
          const pct = Math.min(100, Math.round((elapsed / STAGED_DURATION_MS) * 100));

          const stage: 0 | 1 | 2 | 3 | 4 =
            elapsed < 1300
              ? 0
              : elapsed < 2500
                ? 1
                : elapsed < 3750
                  ? 2
                  : elapsed < STAGED_DURATION_MS
                    ? 3
                    : 4;

          setState({
            active: elapsed < STAGED_DURATION_MS,
            stage,
            progressPct: pct,
            remainingSec: Math.ceil(remainingMs / 100) / 10,
            statusLabel: engineReady || engineResult ? STAGE_LABELS[stage] : STAGE_LABELS[0],
          });

          if (elapsed >= STAGED_DURATION_MS) {
            if (intervalRef.current !== null) {
              window.clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            resolve();
          }
        };

        tick();
        intervalRef.current = window.setInterval(tick, 90);
      });

      if (runTokenRef.current !== token) return { result, cancelled: true };

      setState({
        active: false,
        stage: 4,
        progressPct: 100,
        remainingSec: 0,
        statusLabel: STAGE_LABELS[4],
      });
      return { result, cancelled: false };
    },
    [],
  );

  return {
    stagedEnabled,
    ...state,
    runWithStaging,
    cancel,
  };
}
