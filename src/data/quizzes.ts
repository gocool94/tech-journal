import type { QuizDifficulty, QuizQuestion, TopicQuiz } from './quizTypes';
import { quizBankA } from './quizzes/quizBankA';
import { quizBankB } from './quizzes/quizBankB';
import { quizBankC } from './quizzes/quizBankC';

export type { QuizDifficulty, QuizQuestion, TopicQuiz };

export const topicQuizzes: TopicQuiz[] = [
  ...quizBankA,
  ...quizBankB,
  ...quizBankC,
];

export const quizQuestionCount = topicQuizzes.reduce((sum, q) => sum + q.questions.length, 0);

export function getQuizBySlug(slug: string): TopicQuiz | undefined {
  return topicQuizzes.find((q) => q.slug === slug);
}
