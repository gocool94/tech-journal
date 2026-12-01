export interface Training {
  id: string;
  title: string;
  level: string;
  duration: string;
  mode: string;
  status: 'Open' | 'Upcoming' | 'Completed';
  nextBatch: string;
  summary: string;
  topics: string[];
  outcomes: string[];
}

export const trainings: Training[] = [
  {
    id: 'de-bootcamp',
    title: 'Data Engineering Bootcamp',
    level: 'Beginner to Job-ready',
    duration: '12 weeks',
    mode: 'Live online · Weekends',
    status: 'Upcoming',
    nextBatch: 'Next Cohort Forming',
    summary:
      'End-to-end production Data Engineering with SQL, Python, PySpark, Airflow, Snowflake, and Cloud — complete with 3 portfolio projects and mock interviews.',
    topics: ['SQL', 'Python', 'PySpark', 'Airflow', 'Snowflake', 'Cloud ETL'],
    outcomes: [
      'Design Bronze / Silver / Gold lakehouse pipelines from scratch',
      'Debug Spark partition skew, OOM errors, and slow SQL joins',
      'Live resume & technical mock interview rounds with feedback',
    ],
  },
  {
    id: 'sql-masterclass',
    title: 'SQL & Data Modeling Masterclass',
    level: 'Beginner / Intermediate',
    duration: '4 weeks',
    mode: 'Live online · Weekends',
    status: 'Open',
    nextBatch: 'Enrolling Waitlist',
    summary:
      'Go from basic SELECT queries to window functions, recursive CTEs, query execution plans, and dimensional modeling with 100+ interview drills.',
    topics: ['Joins', 'Window Functions', 'CTEs', 'Star Schema', 'Query Tuning'],
    outcomes: [
      'Write bug-free LAG, LEAD, DENSE_RANK, and sessionization queries',
      'Spot missing indexes, full table scans, and join explosion bugs',
      'Crack analytical SQL rounds for Data Engineer & Analyst roles',
    ],
  },
  {
    id: 'python-for-data',
    title: 'Python for Data & Automation',
    level: 'Beginner Friendly',
    duration: '4 weeks',
    mode: 'Live online · Weekends',
    status: 'Open',
    nextBatch: '30 Hours Guided',
    summary:
      'Hands-on Python built specifically for data workflows, API ingestion, file automation, testing, and coding interviews — designed so every beginner finishes.',
    topics: ['Core Python', 'APIs & JSON', 'Data Cleaning', 'Automation', 'OOP'],
    outcomes: [
      'Solve 100+ Python coding & data-cleaning problems confidently',
      'Build REST API ingestion and automated ETL scripts cleanly',
      'Direct doubt-clearing support between live sessions',
    ],
  },
];
