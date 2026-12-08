import type { LessonWalkthrough } from './walkthroughTypes';
import { napkinMathWalkthrough } from './napkinMathWalkthrough';
import { loadBalancingWalkthrough } from './loadBalancingWalkthrough';
import { huffmanCodingWalkthrough } from './huffmanCodingWalkthrough';

export type { LessonWalkthrough } from './walkthroughTypes';

const WALKTHROUGHS_BY_KEY: Record<string, LessonWalkthrough> = {
  'system-design:system-design-lesson-1': napkinMathWalkthrough,
  'system-design:system-design-lesson-2': loadBalancingWalkthrough,
  'python-dsa-105:dsa-day-93': huffmanCodingWalkthrough,
};

export function getWalkthroughForLesson(topicSlug: string, lessonId: string): LessonWalkthrough | null {
  return WALKTHROUGHS_BY_KEY[`${topicSlug}:${lessonId}`] ?? null;
}

export function hasWalkthroughForLesson(topicSlug: string, lessonId: string): boolean {
  return Boolean(WALKTHROUGHS_BY_KEY[`${topicSlug}:${lessonId}`]);
}
