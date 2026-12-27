// ============================================================
//  STRUCTURED COURSES & LESSONS (Lesson 1 -> Lesson 2 -> ...)
//
//  32 complete tracks across 5 engineering domains from Basic
//  to Intermediate to Advanced & Production so students follow
//  an end-to-end syllabus and creators know every episode to
//  record and map in src/data/videos.csv.
// ============================================================

import { pythonLessons } from './pythonLessons';
import type {
  LearnTopic,
  Lesson,
  LessonHomework,
  LessonMiniQuizQuestion,
  LessonPractice,
  Level,
  TrackDomain,
} from './sharedPractices';
import { sharedPractices } from './sharedPractices';
import { dataEngTracks } from './tracks/dataEngTracks';
import { analyticsTracks } from './tracks/analyticsTracks';
import { aiTracks } from './tracks/aiTracks';
import { cloudDevopsTracks } from './tracks/cloudDevopsTracks';
import { backendCareerTracks } from './tracks/backendCareerTracks';
import { projectCourses } from './tracks/projectCourses';
import { extraProjectCourses } from './tracks/extraProjectCourses';
import { dsa105Track } from './tracks/dsa105';
import { aiEngineeringTrack } from './tracks/aiEngineeringTrack';
import { COURSE_CONTENT_BY_SLUG } from './tracks/labs/domainLabData';

export type {
  LearnTopic,
  Lesson,
  LessonHomework,
  LessonMiniQuizQuestion,
  LessonPractice,
  LessonSqlPractice,
  Level,
  TrackDomain,
} from './sharedPractices';
export { sharedPractices };

export const TRACK_DOMAINS: TrackDomain[] = [
  'DSA & Algorithms',
  'Data Engineering',
  'Analytics & BI',
  'AI & LLMs',
  'Cloud & DevOps',
  'Backend & Career',
];

export const lessonCount = (t: LearnTopic) => t.lessons.length;

const pythonTopic: LearnTopic = {
  slug: 'python',
  domain: 'Data Engineering',
  title: 'Python (Basic to Advanced)',
  level: 'Beginner',
  blurb:
    'Complete 67-lesson Tech Journal mastery path orchestrated from Episode 1 (Basics) to OOP, Decorators, Generators, Multithreading, SQL & 13 Daily Problems.',
  outcomes: [
    'Start from zero: variables, loops, strings, lists, dicts, and functions',
    'Master OOP, decorators, generators, context managers, logging, and multithreading',
    'Connect Python with SQL & APIs and solve 13 daily coding problems in-browser',
  ],
  playlistId: 'PLXC_BEWCddQCLydL3idqAjhrn_b3I45Gk',
  lessons: pythonLessons,
};

function enrichStructuredTopics(topics: LearnTopic[]): LearnTopic[] {
  return topics.map((topic) => {
    const overrides = COURSE_CONTENT_BY_SLUG[topic.slug];
    if (!overrides) return topic;
    return {
      ...topic,
      lessons: topic.lessons.map((lesson) => {
        const ov = overrides[lesson.number];
        if (!ov) return lesson;
        return {
          ...lesson,
          chapterIntro: ov.chapterIntro,
          sqlPractice: ov.sqlPractice ?? lesson.sqlPractice,
          practice: ov.practice ?? lesson.practice,
          miniQuiz: ov.miniQuiz ?? lesson.miniQuiz,
        };
      }),
    };
  });
}

export const learnTopics: LearnTopic[] = enrichStructuredTopics([
  dsa105Track,
  pythonTopic,
  aiEngineeringTrack,
  ...projectCourses,
  ...extraProjectCourses,
  ...dataEngTracks,
  ...analyticsTracks,
  ...aiTracks,
  ...cloudDevopsTracks,
  ...backendCareerTracks,
]);
