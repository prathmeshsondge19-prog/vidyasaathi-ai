export type NavTab = 'home' | 'roadmap' | 'tutor' | 'quiz' | 'progress';

export type PreferredLanguage = 'English' | 'Hindi' | 'Marathi';

export interface RoadmapItem {
  id: string;
  day: number;
  dateISO: string;
  dateLabel: string;
  module: string;
  topic: string;
  estimatedHours: number;
  isRevision: boolean;
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  module: string;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface TopicResult {
  topic: string;
  module: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface QuizAttempt {
  id: string;
  timestamp: string;
  scopeLabel: string;
  score: number;
  total: number;
  percentage: number;
  topicResults: TopicResult[];
}

export interface WeakTopic {
  topic: string;
  module: string;
  lastAccuracy: number;
  attempts: number;
  lastTestedAt: string;
}

export interface StudyState {
  syllabusText: string;
  examDate: string;
  dailyHours: number;
  roadmap: RoadmapItem[];
  quizHistory: QuizAttempt[];
  weakTopics: WeakTopic[];
  preferredLanguage: PreferredLanguage;
  activeTutorTopic: string | null;
}
