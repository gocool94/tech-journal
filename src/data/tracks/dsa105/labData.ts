import type { DsaDayLabMeta } from './labTypes';
import { labPart1 } from './labPart1';
import { labPart2 } from './labPart2';
import { labPart3 } from './labPart3';

export type { DsaDayLabMeta, VisualKind } from './labTypes';

const ALL_DSA_LAB_META: DsaDayLabMeta[] = [...labPart1, ...labPart2, ...labPart3];
const LAB_BY_DAY = new Map<number, DsaDayLabMeta>(ALL_DSA_LAB_META.map((m) => [m.day, m]));

export function getDsaLabMeta(day: number): DsaDayLabMeta | undefined {
  return LAB_BY_DAY.get(day);
}
