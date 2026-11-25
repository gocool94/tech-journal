// ============================================================
//  LEARNING TOPICS  ->  YouTube videos
//
//  For each technology you can give EITHER:
//    playlistId : the part after "list=" in a YouTube playlist URL
//                 (the whole playlist is embedded)
//    videos     : individual videos [{ id: 'VIDEO_ID', title: '...' }]
//                 (id = the part after "v=" in the video URL).
//                 Videos become a checklist so students can track progress.
//  You can use both. If both are empty, the page links to a channel search.
//
//  Topics are listed in the recommended learning order.
//  TODO: replace the empty values with your real playlist / video IDs.
// ============================================================

export interface LearnVideo {
  id: string;
  title: string;
  duration?: string;
}

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface LearnTopic {
  slug: string;
  title: string;
  level: Level;
  blurb: string;
  outcomes: string[];
  playlistId?: string;
  videos?: LearnVideo[];
}

export const lessonCount = (t: LearnTopic) => t.videos?.length || (t.playlistId ? 1 : 0);

export const learnTopics: LearnTopic[] = [
  {
    slug: 'linux',
    title: 'Linux & Shell',
    level: 'Beginner',
    blurb: 'Command line essentials every data engineer needs.',
    outcomes: ['Navigate and manage files from the terminal', 'Write simple shell scripts', 'Work confidently on remote servers'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'python',
    title: 'Python',
    level: 'Beginner',
    blurb: 'Python from zero for data work - basics, OOP, files, APIs and automation.',
    outcomes: ['Write clean Python programs', 'Work with files, JSON and APIs', 'Automate everyday data tasks'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'sql',
    title: 'SQL',
    level: 'Beginner',
    blurb: 'Joins, window functions, CTEs and query tuning with real interview examples.',
    outcomes: ['Query data with joins and aggregations', 'Use window functions and CTEs', 'Tune slow queries'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'data-engineering',
    title: 'Data Engineering',
    level: 'Intermediate',
    blurb: 'Pipelines, data lakes, warehouses, batch and streaming - the complete roadmap.',
    outcomes: ['Understand ETL, ELT and data modelling', 'Design batch and streaming pipelines', 'Know how lakes and warehouses fit together'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'pyspark',
    title: 'Spark / PySpark',
    level: 'Intermediate',
    blurb: 'Distributed processing, DataFrames, transformations and optimisation.',
    outcomes: ['Process large data with DataFrames', 'Understand partitions and shuffles', 'Optimise Spark jobs'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'airflow',
    title: 'Airflow & Orchestration',
    level: 'Intermediate',
    blurb: 'Schedule and monitor pipelines with Apache Airflow.',
    outcomes: ['Build and schedule DAGs', 'Handle retries and dependencies', 'Monitor pipeline runs'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'cloud',
    title: 'Cloud (AWS / Azure / GCP)',
    level: 'Intermediate',
    blurb: 'Hands-on data engineering on the major clouds.',
    outcomes: ['Use cloud storage and compute', 'Build a data lake end to end', 'Compare services across clouds'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'system-design',
    title: 'System Design',
    level: 'Advanced',
    blurb: 'Design scalable data systems and crack design interviews.',
    outcomes: ['Reason about scale and trade-offs', 'Design reliable data platforms', 'Communicate designs clearly'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'gen-ai',
    title: 'Generative AI',
    level: 'Beginner',
    blurb: 'LLMs, prompts and building with AI, explained simply.',
    outcomes: ['Understand how LLMs work', 'Write effective prompts', 'Build a small AI-powered tool'],
    playlistId: '',
    videos: [],
  },
  {
    slug: 'interview',
    title: 'Interview Preparation',
    level: 'Advanced',
    blurb: 'Frequently asked questions and mock interviews.',
    outcomes: ['Answer common technical questions', 'Structure your answers clearly', 'Practise with mock interviews'],
    playlistId: '',
    videos: [],
  },
];
