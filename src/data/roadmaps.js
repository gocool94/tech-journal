// ============================================================================
//  MASTERCLASS TREE ROADMAPS CONFIGURATION (src/data/roadmaps.js)
//
//  Edit this plain JavaScript file to add or customize any masterclass tree!
//  Structure:
//    - id: URL slug (/roadmap/python, /roadmap/data-engineering, ...)
//    - title, subtitle, duration, courseSlug
//    - phases: Trunk nodes of the tree (ordered top-to-bottom).
//      Each phase has `branches` (left & right tree branches) and `skills` (leaf nodes).
// ============================================================================

/**
 * @typedef {Object} RoadmapBranch
 * @property {string} id
 * @property {string} title
 * @property {'core' | 'project' | 'advanced'} [type]
 * @property {string} description
 * @property {string[]} topics
 * @property {string} [lessonUrl]
 */

/**
 * @typedef {Object} RoadmapPhase
 * @property {string} id
 * @property {string} step
 * @property {string} title
 * @property {string} subtitle
 * @property {RoadmapBranch[]} branches
 */

/**
 * @typedef {Object} MasterclassRoadmap
 * @property {string} id
 * @property {string} title
 * @property {string} badge
 * @property {string} subtitle
 * @property {string} courseUrl
 * @property {RoadmapPhase[]} phases
 */

/** @type {MasterclassRoadmap[]} */
export const masterclassRoadmaps = [
  {
    id: 'python',
    title: 'Python Masterclass Roadmap',
    badge: '67 Video Lessons · Zero to Hero',
    subtitle:
      'Complete tree from your first print() statement to OOP, Decorators, Generators, Multithreading, and SQL integration.',
    courseUrl: '/learn/python',
    phases: [
      {
        id: 'py-phase-1',
        step: 'Level 01',
        title: 'Foundations & Syntax Tree',
        subtitle: 'Episodes 1 – 7 · Building core programming intuition',
        branches: [
          {
            id: 'py-b1',
            title: 'Variables & Memory Types',
            type: 'core',
            description: 'How Python stores data dynamically in memory.',
            topics: ['Variables & Naming', 'int, float, bool', 'input() & Type Casting'],
            lessonUrl: '/learn/python/py-lesson-2',
          },
          {
            id: 'py-b2',
            title: 'Operators & Expressions',
            type: 'core',
            description: 'Arithmetic, comparison, and real-world calculations.',
            topics: ['+, -, *, /, //, %, **', 'Comparison Operators', 'Electricity Bill Challenge'],
            lessonUrl: '/learn/python/py-lesson-5',
          },
          {
            id: 'py-b3',
            title: 'Strings & Slicing Engine',
            type: 'core',
            description: 'Manipulate text cleanly with built-in methods and slicing.',
            topics: ['strip(), upper(), split()', 'Index Slicing [start:stop:step]', 'Reverse String [::-1]'],
            lessonUrl: '/learn/python/py-lesson-7',
          },
        ],
      },
      {
        id: 'py-phase-2',
        step: 'Level 02',
        title: 'Control Flow & Loops',
        subtitle: 'Episodes 8 – 13 · Decision trees, iteration & first project',
        branches: [
          {
            id: 'py-b4',
            title: 'Conditional Branching',
            type: 'core',
            description: 'Route program execution with boolean logic.',
            topics: ['if / else blocks', 'elif chains', 'Logical and, or, not'],
            lessonUrl: '/learn/python/py-lesson-9',
          },
          {
            id: 'py-b5',
            title: 'For & While Loops',
            type: 'core',
            description: 'Automate repetitive tasks and nested pattern problems.',
            topics: ['for i in range()', 'Nested Pattern Printing', 'while, break & continue'],
            lessonUrl: '/learn/python/py-lesson-10',
          },
          {
            id: 'py-b6',
            title: 'Milestone Project: Park Ticketing',
            type: 'project',
            description: 'Build a complete interactive Park Ticketing System from scratch.',
            topics: ['Age-based Pricing Rules', 'Input Validation Loop', 'Receipt Summary Output'],
            lessonUrl: '/learn/python/py-lesson-13',
          },
        ],
      },
      {
        id: 'py-phase-3',
        step: 'Level 03',
        title: 'Data Structures & Functional Python',
        subtitle: 'Episodes 14 – 23 · Collections, comprehensions & functions',
        branches: [
          {
            id: 'py-b7',
            title: 'Lists & Tuples',
            type: 'core',
            description: 'Mutable sequences vs immutable fixed records.',
            topics: ['Indexing, append, pop, sort', 'List Mini-Project', 'Tuple Unpacking'],
            lessonUrl: '/learn/python/py-lesson-14',
          },
          {
            id: 'py-b8',
            title: 'Sets & Dictionaries',
            type: 'core',
            description: 'O(1) hash lookups, deduplication, and key-value records.',
            topics: ['Set Union & Intersection', 'Dict .get(), .items()', 'List & Dict Comprehensions'],
            lessonUrl: '/learn/python/py-lesson-18',
          },
          {
            id: 'py-b9',
            title: 'Functions & Functional Tools',
            type: 'advanced',
            description: 'Write modular functions, lambdas, and functional pipelines.',
            topics: ['Parameters & return', '*args & **kwargs', 'lambda, map(), filter(), reduce()'],
            lessonUrl: '/learn/python/py-lesson-20',
          },
        ],
      },
      {
        id: 'py-phase-4',
        step: 'Level 04',
        title: 'Object-Oriented Programming (OOP)',
        subtitle: 'Episodes 24 – 33 · Classes, inheritance, decorators & dunder methods',
        branches: [
          {
            id: 'py-b10',
            title: 'Classes, __init__ & Encapsulation',
            type: 'core',
            description: 'Model real-world blueprints with state and access control.',
            topics: ['Class vs Object', '__init__ & self', 'Public, _Protected & __Private'],
            lessonUrl: '/learn/python/py-lesson-24',
          },
          {
            id: 'py-b11',
            title: 'Inheritance & Polymorphism',
            type: 'core',
            description: 'Extend classes and design flexible interfaces.',
            topics: ['Single & Multilevel Inheritance', 'Method Overriding', 'Duck Typing & Magic Methods'],
            lessonUrl: '/learn/python/py-lesson-27',
          },
          {
            id: 'py-b12',
            title: 'Decorators & Modules',
            type: 'advanced',
            description: 'Wrap functions dynamically and structure multi-file packages.',
            topics: ['First-Class Functions', '@decorator Wrappers', 'import, from, as & @classmethod'],
            lessonUrl: '/learn/python/py-lesson-29',
          },
        ],
      },
      {
        id: 'py-phase-5',
        step: 'Level 05',
        title: 'Advanced Internals, Concurrency & SQL',
        subtitle: 'Episodes 34 – 54 · Production-grade Python engineering',
        branches: [
          {
            id: 'py-b13',
            title: 'Files, Exceptions & Context Managers',
            type: 'core',
            description: 'Safe I/O and resource management in production.',
            topics: ['open() Read/Write', 'try / except / finally', 'with Statement & __enter__/__exit__'],
            lessonUrl: '/learn/python/py-lesson-34',
          },
          {
            id: 'py-b14',
            title: 'Iterators, Generators & Memory',
            type: 'advanced',
            description: 'Stream large datasets lazily with constant memory.',
            topics: ['iter() & next()', 'Generators & yield', 'Shallow vs Deep Copy & Type Hinting'],
            lessonUrl: '/learn/python/py-lesson-45',
          },
          {
            id: 'py-b15',
            title: 'Multithreading, Logging, APIs & SQL',
            type: 'project',
            description: 'Connect Python to databases, REST APIs, and concurrent threads.',
            topics: ['Logging & PEP 8 Standards', 'Multithreading Concurrency', 'Python with SQL Masterclass'],
            lessonUrl: '/learn/python/py-lesson-54',
          },
        ],
      },
    ],
  },

  {
    id: 'data-engineering',
    title: 'Data Engineering Masterclass Roadmap',
    badge: 'End-to-End Pipeline Architecture',
    subtitle:
      'From Linux, SQL, and Python foundations to Spark, Airflow, Cloud Data Lakes, and Real-Time Streaming.',
    courseUrl: '/learn/data-engineering',
    phases: [
      {
        id: 'de-phase-1',
        step: 'Phase 01',
        title: 'Core Engineering Trio',
        subtitle: 'The mandatory foundation before touching Big Data tools',
        branches: [
          {
            id: 'de-b1',
            title: 'Advanced SQL & Query Tuning',
            type: 'core',
            description: 'The #1 language of data engineering.',
            topics: ['Joins & Anti-Joins', 'Window Functions (RANK, LAG)', 'CTEs & Partition Pruning'],
            lessonUrl: '/learn/sql/sql-lesson-1',
          },
          {
            id: 'de-b2',
            title: 'Python for Data Pipelines',
            type: 'core',
            description: 'Scripting ingestion, API extraction, and data cleaning.',
            topics: ['Collections & Comprehensions', 'JSON / CSV / REST APIs', 'Generators & Logging'],
            lessonUrl: '/learn/python/py-lesson-1',
          },
          {
            id: 'de-b3',
            title: 'Linux, Shell & Cron',
            type: 'core',
            description: 'Navigate servers and inspect large files from the CLI.',
            topics: ['grep, awk, sed, sort, uniq', 'Bash Scripting (set -euo pipefail)', 'SSH & Cron Automation'],
            lessonUrl: '/learn/linux/linux-lesson-1',
          },
        ],
      },
      {
        id: 'de-phase-2',
        step: 'Phase 02',
        title: 'Data Modeling & Warehouse Design',
        subtitle: 'Structuring data so analytics stay fast and trustworthy',
        branches: [
          {
            id: 'de-b4',
            title: 'OLTP vs OLAP & File Formats',
            type: 'core',
            description: 'Row-oriented operational DBs vs columnar warehouses.',
            topics: ['Row vs Columnar Storage', 'Parquet, Avro & ORC', 'Compression & Schema Evolution'],
            lessonUrl: '/learn/data-engineering/de-lesson-1',
          },
          {
            id: 'de-b5',
            title: 'Medallion Lakehouse (Bronze / Silver / Gold)',
            type: 'core',
            description: 'Modern layered architecture for raw, cleaned, and business data.',
            topics: ['Bronze Raw Ingestion', 'Silver Deduplication & Quality', 'Gold Business Aggregates'],
            lessonUrl: '/learn/data-engineering/de-lesson-2',
          },
          {
            id: 'de-b6',
            title: 'Dimensional Modeling (Kimball)',
            type: 'advanced',
            description: 'Design Fact and Dimension tables for BI performance.',
            topics: ['Fact vs Dimension Tables', 'Star & Snowflake Schemas', 'Slowly Changing Dimensions (SCD 1 & 2)'],
            lessonUrl: '/learn/data-engineering/de-lesson-3',
          },
        ],
      },
      {
        id: 'de-phase-3',
        step: 'Phase 03',
        title: 'Distributed Processing with Apache Spark',
        subtitle: 'Processing gigabytes to terabytes across clusters',
        branches: [
          {
            id: 'de-b7',
            title: 'Spark Architecture & Lazy Execution',
            type: 'core',
            description: 'How Driver, Executors, and Catalyst Optimizer work.',
            topics: ['Driver vs Executors', 'Narrow vs Wide Transformations', 'DAG & Shuffles'],
            lessonUrl: '/learn/pyspark/spark-lesson-1',
          },
          {
            id: 'de-b8',
            title: 'PySpark DataFrames & Optimization',
            type: 'advanced',
            description: 'Write fast distributed jobs and avoid data skew.',
            topics: ['Broadcast Joins', 'Handling Data Skew & AQE', 'Delta Lake / Iceberg Partitioning'],
            lessonUrl: '/learn/pyspark/spark-lesson-3',
          },
        ],
      },
      {
        id: 'de-phase-4',
        step: 'Phase 04',
        title: 'Orchestration, Cloud & Streaming',
        subtitle: 'Production scheduling, cloud data lakes, and real-time pipelines',
        branches: [
          {
            id: 'de-b9',
            title: 'Apache Airflow Orchestration',
            type: 'core',
            description: 'Schedule, monitor, and backfill idempotent pipelines.',
            topics: ['DAGs, Operators & TaskFlow', 'Retries, Sensors & SLAs', 'Idempotent Backfills'],
            lessonUrl: '/learn/airflow/airflow-lesson-1',
          },
          {
            id: 'de-b10',
            title: 'Cloud Data Platforms (AWS / Azure / GCP)',
            type: 'core',
            description: 'Deploy storage and warehouses in the cloud.',
            topics: ['S3 / ADLS Gen2 / GCS', 'Snowflake, BigQuery & Redshift', 'IAM & Least-Privilege Security'],
            lessonUrl: '/learn/cloud/cloud-lesson-1',
          },
          {
            id: 'de-b11',
            title: 'Streaming & System Design',
            type: 'project',
            description: 'Design real-time event architectures for scale.',
            topics: ['Kafka Topics & Consumer Groups', 'Spark Structured Streaming', 'End-to-End System Design'],
            lessonUrl: '/learn/system-design/sd-lesson-1',
          },
        ],
      },
    ],
  },

  {
    id: 'sql',
    title: 'SQL Masterclass Roadmap',
    badge: 'Querying · Analytics · Performance',
    subtitle:
      'Step-by-step tree from basic filtering and joins to window functions, CTEs, and query optimization.',
    courseUrl: '/learn/sql',
    phases: [
      {
        id: 'sql-phase-1',
        step: 'Stage 01',
        title: 'Query Foundations & Execution Order',
        subtitle: 'Understanding how the SQL engine actually processes a query',
        branches: [
          {
            id: 'sql-b1',
            title: 'Logical Execution Order',
            type: 'core',
            description: 'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.',
            topics: ['WHERE vs HAVING', 'NULL Handling (COALESCE)', 'CASE WHEN Expressions'],
            lessonUrl: '/learn/sql/sql-lesson-1',
          },
          {
            id: 'sql-b2',
            title: 'Aggregations & Grouping',
            type: 'core',
            description: 'Summarize datasets without subtle counting bugs.',
            topics: ['COUNT(*) vs COUNT(col)', 'SUM, AVG, MIN, MAX', 'Multi-column GROUP BY'],
            lessonUrl: '/learn/sql/sql-lesson-1',
          },
        ],
      },
      {
        id: 'sql-phase-2',
        step: 'Stage 02',
        title: 'Joins & Set Operations',
        subtitle: 'Combining multiple tables accurately',
        branches: [
          {
            id: 'sql-b3',
            title: 'Relational Joins',
            type: 'core',
            description: 'Match and preserve records across normalized tables.',
            topics: ['INNER, LEFT, FULL OUTER JOIN', 'Self Joins (Manager-Employee)', 'Avoiding Many-to-Many Fanout'],
            lessonUrl: '/learn/sql/sql-lesson-2',
          },
          {
            id: 'sql-b4',
            title: 'Anti-Joins & Set Logic',
            type: 'core',
            description: 'Find missing rows and combine vertical result sets.',
            topics: ['LEFT JOIN ... WHERE id IS NULL', 'EXISTS vs IN', 'UNION vs UNION ALL'],
            lessonUrl: '/learn/sql/sql-lesson-2',
          },
        ],
      },
      {
        id: 'sql-phase-3',
        step: 'Stage 03',
        title: 'Window Functions & Performance Tuning',
        subtitle: 'The most tested concepts in Data Engineer & Analyst interviews',
        branches: [
          {
            id: 'sql-b5',
            title: 'Ranking & Deduplication Windows',
            type: 'advanced',
            description: 'Compute row rankings within partitions without collapsing rows.',
            topics: ['ROW_NUMBER() for Deduplication', 'RANK() vs DENSE_RANK()', 'Top-N per Category'],
            lessonUrl: '/learn/sql/sql-lesson-3',
          },
          {
            id: 'sql-b6',
            title: 'Time-Series & Running Totals',
            type: 'advanced',
            description: 'Compare period-over-period metrics and cumulative sums.',
            topics: ['LAG() & LEAD()', 'SUM() OVER (ORDER BY date)', 'Rolling 7-Day Averages'],
            lessonUrl: '/learn/sql/sql-lesson-3',
          },
          {
            id: 'sql-b7',
            title: 'CTEs & Query Optimization',
            type: 'project',
            description: 'Write readable modular SQL that scans minimal data.',
            topics: ['Modular WITH Clauses', 'Partition Pruning & Clustering', 'Sargable Predicates'],
            lessonUrl: '/learn/sql/sql-lesson-4',
          },
        ],
      },
    ],
  },
];
