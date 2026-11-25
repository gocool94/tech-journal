import { useSyncExternalStore } from 'react';
import { learnTopics as defaultTopics, type LearnTopic, type Lesson } from '../data/learning';
import bundledCsvText from '../../public/videos.csv?raw';

export interface CsvVideoRow {
  topic_slug: string;
  lesson_number: number;
  lesson_title?: string;
  duration?: string;
  video_url: string;
  summary?: string;
}

const STORAGE_KEY = 'tj:custom-videos-csv';

/** Parse standard CSV text (handles quoted fields and commas inside quotes). */
function parseCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;
  const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      current.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      current.push(field.trim());
      if (current.some((cell) => cell.length > 0)) {
        rows.push(current);
      }
      current = [];
      field = '';
    } else {
      field += ch;
    }
  }
  current.push(field.trim());
  if (current.some((cell) => cell.length > 0)) {
    rows.push(current);
  }
  return rows;
}

/** Parse a CSV string into normalized CsvVideoRow objects. */
export function parseVideosCsv(csvText: string): CsvVideoRow[] {
  const matrix = parseCsvLines(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase().replace(/[\s-]+/g, '_'));
  const idx = {
    topic: header.findIndex((h) => ['topic_slug', 'topic', 'course', 'slug', 'track'].includes(h)),
    num: header.findIndex((h) => ['lesson_number', 'lesson', 'number', 'lesson_no', 'step'].includes(h)),
    title: header.findIndex((h) => ['lesson_title', 'title', 'name'].includes(h)),
    duration: header.findIndex((h) => ['duration', 'length', 'time'].includes(h)),
    url: header.findIndex((h) => ['video_url', 'url', 'link', 'video', 'youtube_url', 'video_link'].includes(h)),
    summary: header.findIndex((h) => ['summary', 'description', 'notes'].includes(h)),
  };

  // Fallback positional mapping if headers were omitted or custom
  const topicCol = idx.topic >= 0 ? idx.topic : 0;
  const numCol = idx.num >= 0 ? idx.num : 1;
  const urlCol = idx.url >= 0 ? idx.url : matrix[0].length >= 5 ? 4 : 2;

  const out: CsvVideoRow[] = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    const rawTopic = (row[topicCol] ?? '').trim();
    const rawUrl = (row[urlCol] ?? '').trim();
    if (!rawTopic && !rawUrl) continue;

    const slug = rawTopic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const parsedNum = Number.parseInt(row[numCol] ?? '', 10);

    out.push({
      topic_slug: slug || 'data-engineering',
      lesson_number: Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : out.length + 1,
      lesson_title: idx.title >= 0 ? row[idx.title] : undefined,
      duration: idx.duration >= 0 ? row[idx.duration] : undefined,
      video_url: rawUrl,
      summary: idx.summary >= 0 ? row[idx.summary] : undefined,
    });
  }
  return out;
}

/** Merge CSV video rows into our structured courses list. */
export function applyCsvToTopics(base: LearnTopic[], rows: CsvVideoRow[]): LearnTopic[] {
  const cloned: LearnTopic[] = base.map((t) => ({
    ...t,
    lessons: t.lessons.map((l) => ({ ...l })),
  }));

  const defaultPractice = cloned[0].lessons[0].practice;
  const defaultSnippet = cloned[0].lessons[0].codeSnippet;

  for (const row of rows) {
    let topic = cloned.find(
      (t) => t.slug === row.topic_slug || t.title.toLowerCase() === row.topic_slug.replace(/-/g, ' '),
    );

    if (!topic) {
      topic = {
        slug: row.topic_slug,
        title: row.topic_slug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        level: 'Beginner',
        blurb: 'Custom course track imported from CSV.',
        outcomes: ['Master each lesson in order', 'Practice with built-in coding checkpoints'],
        lessons: [],
      };
      cloned.push(topic);
    }

    const existing = topic.lessons.find((l) => l.number === row.lesson_number);
    if (existing) {
      if (row.video_url) existing.videoUrl = row.video_url;
      if (row.lesson_title) existing.title = row.lesson_title;
      if (row.duration) existing.duration = row.duration;
      if (row.summary) existing.summary = row.summary;
    } else {
      const newLesson: Lesson = {
        id: `${topic.slug}-lesson-${row.lesson_number}`,
        number: row.lesson_number,
        title: row.lesson_title || `Lesson ${row.lesson_number}`,
        duration: row.duration || '15 min',
        videoUrl: row.video_url,
        summary: row.summary || `Structured lesson ${row.lesson_number} for ${topic.title}.`,
        keyPoints: [
          'Watch the embedded video lesson directly on this page',
          'Review the code blueprint and complete the hands-on practice below',
        ],
        codeSnippet: defaultSnippet,
        practice: defaultPractice,
      };
      topic.lessons.push(newLesson);
      topic.lessons.sort((a, b) => a.number - b.number);
    }
  }

  return cloned;
}

/** Export current topics & lessons back to a clean CSV string. */
export function exportTopicsToCsv(topics: LearnTopic[]): string {
  const esc = (v: string) => (v.includes(',') || v.includes('"') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = ['topic_slug,lesson_number,lesson_title,duration,video_url,summary'];
  for (const t of topics) {
    for (const l of t.lessons) {
      lines.push(
        [
          esc(t.slug),
          String(l.number),
          esc(l.title),
          esc(l.duration),
          esc(l.videoUrl ?? l.videoId ?? ''),
          esc(l.summary),
        ].join(','),
      );
    }
  }
  return lines.join('\n');
}

/* ---------------- Reactive Course Store ---------------- */

interface CsvStoreState {
  topics: LearnTopic[];
  csvRowCount: number;
  hasCustomOverride: boolean;
  rawCsv: string;
}

let serverCsvText = bundledCsvText;

function computeState(): CsvStoreState {
  const customCsv = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  const activeCsv = customCsv || serverCsvText;
  const rows = activeCsv ? parseVideosCsv(activeCsv) : [];
  const topics = rows.length > 0 ? applyCsvToTopics(defaultTopics, rows) : defaultTopics;
  return {
    topics,
    csvRowCount: rows.length,
    hasCustomOverride: Boolean(customCsv),
    rawCsv: activeCsv || exportTopicsToCsv(topics),
  };
}

let state: CsvStoreState = computeState();
const listeners = new Set<() => void>();

function notify() {
  state = computeState();
  listeners.forEach((cb) => cb());
}

// Fetch `/videos.csv` automatically when the app starts
if (typeof window !== 'undefined') {
  fetch('/videos.csv', { cache: 'no-cache' })
    .then((res) => (res.ok ? res.text() : ''))
    .then((text) => {
      if (text && text.trim().length > 0) {
        serverCsvText = text;
        notify();
      }
    })
    .catch(() => undefined);
}

export const csvStore = {
  uploadCsv(csvText: string): number {
    const rows = parseVideosCsv(csvText);
    if (rows.length > 0) {
      localStorage.setItem(STORAGE_KEY, csvText);
      notify();
    }
    return rows.length;
  },
  resetToPublicCsv() {
    localStorage.removeItem(STORAGE_KEY);
    notify();
  },
};

export function useCourses(): CsvStoreState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}
