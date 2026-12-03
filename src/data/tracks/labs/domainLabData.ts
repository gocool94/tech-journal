import type { DomainDayLabMeta, LessonContentOverride } from '../domainLabTypes';
import { SQL_COURSE_CONTENT } from './sqlLabs';
import { SNOWFLAKE_COURSE_CONTENT } from './snowflakeLabs';
import { DE_COURSE_CONTENT } from './deLabs';
import { AI_CORE_COURSE_CONTENT } from './aiCoreLabs';
import { AI_PLATFORM_COURSE_CONTENT } from './aiPlatformLabs';
import { AI_ENGINEERING_COURSE_CONTENT } from '../aiEngineeringTrack';

export const COURSE_CONTENT_BY_SLUG: Record<string, Record<number, LessonContentOverride>> = {
  'ai-engineering': AI_ENGINEERING_COURSE_CONTENT,
  sql: SQL_COURSE_CONTENT,
  snowflake: SNOWFLAKE_COURSE_CONTENT,
  'data-engineering': DE_COURSE_CONTENT,
  ...AI_CORE_COURSE_CONTENT,
  ...AI_PLATFORM_COURSE_CONTENT,
};

export function getDomainLabMeta(slug: string, lessonNumber: number): DomainDayLabMeta | undefined {
  return COURSE_CONTENT_BY_SLUG[slug]?.[lessonNumber]?.lab;
}
