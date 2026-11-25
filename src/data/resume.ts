// TODO: replace ALL placeholder content with your real resume details.

export interface Role {
  title: string;
  org: string;
  period: string;
  location?: string;
  points: string[];
}

export const professional = {
  summary:
    'Data Engineer with X+ years of experience building scalable data platforms and pipelines. Passionate about teaching technology.',
  skills: [
    { group: 'Languages', items: ['Python', 'SQL', 'Scala', 'Shell'] },
    { group: 'Big Data', items: ['Apache Spark', 'Hadoop', 'Kafka', 'Airflow'] },
    { group: 'Cloud', items: ['AWS', 'Azure', 'GCP'] },
    { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'Snowflake', 'BigQuery'] },
  ],
  experience: [
    {
      title: 'Senior Data Engineer',
      org: 'Company Name',
      period: '2021 - Present',
      location: 'City, India',
      points: [
        'Designed and maintained batch and streaming pipelines processing TB-scale data.',
        'Reduced pipeline runtime by X% through Spark optimisation.',
        'Mentored junior engineers and led code reviews.',
      ],
    },
    {
      title: 'Data Engineer',
      org: 'Previous Company',
      period: '2018 - 2021',
      location: 'City, India',
      points: ['Built ETL workflows using Python and SQL.', 'Implemented data quality checks and monitoring.'],
    },
  ] as Role[],
  education: [{ title: 'B.E. / B.Tech - Your Branch', org: 'Your College', period: '2014 - 2018' }],
  certifications: ['Certification name - Issuer (Year)', 'Certification name - Issuer (Year)'],
};

export const teaching = {
  summary:
    'Running the Tech Journal YouTube channel and live trainings, helping students and professionals learn technology.',
  highlights: [
    { label: 'YouTube subscribers', value: 'TODO' },
    { label: 'Students trained', value: 'TODO' },
    { label: 'Videos published', value: 'TODO' },
    { label: 'Years teaching', value: 'TODO' },
  ],
  experience: [
    {
      title: 'Founder & Instructor',
      org: 'Tech Journal (YouTube)',
      period: '20XX - Present',
      points: [
        'Create tutorials on Data Engineering, SQL, Python, Spark and Cloud.',
        'Built free playlists and interview preparation series used by thousands of learners.',
      ],
    },
    {
      title: 'Trainer - Live Online Batches',
      org: 'Tech Journal',
      period: '20XX - Present',
      points: [
        'Conduct weekend bootcamps with hands-on projects and doubt-clearing sessions.',
        'Guide students through resume building and mock interviews.',
      ],
    },
  ] as Role[],
  topicsTaught: ['Data Engineering', 'SQL', 'Python', 'PySpark', 'Airflow', 'Cloud', 'System Design', 'Interview Prep'],
};

