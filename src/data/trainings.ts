// TODO: edit your trainings here.
export interface Training {
  id: string;
  title: string;
  level: string;
  duration: string;
  mode: string;
  status: 'Open' | 'Upcoming' | 'Completed';
  price?: string;
  summary: string;
  topics: string[];
}

export const trainings: Training[] = [
  {
    id: 'de-bootcamp',
    title: 'Data Engineering Bootcamp',
    level: 'Beginner to Job-ready',
    duration: '12 weeks',
    mode: 'Live online - weekends',
    status: 'Upcoming',
    summary:
      'End-to-end data engineering with SQL, Python, Spark, Airflow and cloud, with real projects and interview prep.',
    topics: ['SQL', 'Python', 'PySpark', 'Airflow', 'Cloud', 'Projects'],
  },
  {
    id: 'sql-masterclass',
    title: 'SQL Masterclass',
    level: 'Beginner / Intermediate',
    duration: '4 weeks',
    mode: 'Live online',
    status: 'Open',
    summary: 'From SELECT to window functions and optimisation, with 100+ practice problems.',
    topics: ['Joins', 'Window functions', 'CTEs', 'Tuning'],
  },
  {
    id: 'python-for-data',
    title: 'Python for Data Folks',
    level: 'Beginner',
    duration: '4 weeks',
    mode: 'Live online',
    status: 'Open',
    summary: 'Learn Python the practical way for data work and automation.',
    topics: ['Basics', 'Pandas', 'APIs', 'Automation'],
  },
];

