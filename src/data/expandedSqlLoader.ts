import rawFixtures from './expandedSqlFixtures.json';
import rawCompactSql from './expandedSqlProblems.json';
import type { SqlTable, SqlTestCase } from '../lib/sqlRunner';
import type { Difficulty, SqlCategory } from './problems';

interface CompactSqlTestCase {
  name: string;
  fixtureKey: string;
  expectedColumns: string[];
  expectedRows: unknown[][];
}

interface CompactSqlProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: SqlCategory;
  topic: string;
  description: string;
  orderMatters: boolean;
  hint?: string;
  starterSql: string;
  tests: CompactSqlTestCase[];
}

export interface HydratedSqlProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: SqlCategory;
  topic: string;
  description: string;
  orderMatters: boolean;
  hint?: string;
  starterSql: string;
  tables: SqlTable[];
  tests: SqlTestCase[];
}

const fixtures = rawFixtures as Record<string, SqlTable[]>;

export const expandedSqlProblems: HydratedSqlProblem[] = (rawCompactSql as CompactSqlProblem[]).map((p) => {
  const tests: SqlTestCase[] = p.tests.map((tc) => ({
    name: tc.name,
    tables: fixtures[tc.fixtureKey] ?? [],
    expectedColumns: tc.expectedColumns,
    expectedRows: tc.expectedRows,
  }));
  return {
    id: p.id,
    title: p.title,
    difficulty: p.difficulty,
    category: p.category,
    topic: p.topic,
    description: p.description,
    orderMatters: p.orderMatters,
    hint: p.hint,
    starterSql: p.starterSql,
    tables: tests[0]?.tables ?? [],
    tests,
  };
});
