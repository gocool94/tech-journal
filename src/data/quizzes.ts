import type { QuizDifficulty, QuizQuestion, TopicQuiz } from './quizTypes';
import { quizBankA } from './quizzes/quizBankA';
import { quizBankB } from './quizzes/quizBankB';
import { quizBankC } from './quizzes/quizBankC';
import { dsaQuizzes } from './quizzes/dsaQuizzes';

export type { QuizDifficulty, QuizQuestion, TopicQuiz };

const rawBanks: TopicQuiz[] = [...quizBankA, ...quizBankB, ...quizBankC];

const AI_ENG_SOURCE_SLUGS = ['gen-ai', 'rag-systems', 'ai-agents', 'llms-local-finetuning', 'mlops'];
const aiEngQuestions: QuizQuestion[] = AI_ENG_SOURCE_SLUGS.flatMap((srcSlug) => {
  const bank = rawBanks.find((q) => q.slug === srcSlug);
  if (!bank) return [];
  return bank.questions.slice(0, 4).map((q, idx) => ({
    ...q,
    id: `ai-engineering-${srcSlug}-${idx + 1}`,
  }));
});

const aiEngineeringQuiz: TopicQuiz = {
  slug: 'ai-engineering',
  domain: 'AI & LLMs',
  examTitle: 'AI Engineering Comprehensive Certification Exam',
  durationMinutes: 25,
  passingScore: 70,
  questions: aiEngQuestions,
};

export const topicQuizzes: TopicQuiz[] = [
  ...dsaQuizzes,
  aiEngineeringQuiz,
  ...quizBankA,
  ...quizBankB,
  ...quizBankC,
];

export const quizQuestionCount = topicQuizzes.reduce((sum, q) => sum + q.questions.length, 0);

export function getQuizBySlug(slug: string): TopicQuiz | undefined {
  return topicQuizzes.find((q) => q.slug === slug);
}
