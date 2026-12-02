export type QuizDifficulty = 'Basic' | 'Intermediate' | 'Advanced';

export interface QuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  question: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface TopicQuiz {
  slug: string;
  examTitle: string;
  durationMinutes: number;
  passingScore: number;
  questions: QuizQuestion[];
}
