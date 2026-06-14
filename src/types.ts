export interface User {
  id: string; // 学号 / email
  username: string;
  name: string;
  role: 'student' | 'editor' | 'moderator' | 'admin';
  targetScore: number;
  currentScore: number;
  avatarUrl: string;
  subjectsPerformance?: Record<string, number>; // subject -> mastery level (0-100)
}

export type SubjectName = '语文' | '数学' | '英语' | '物理' | '政治' | '历史' | '生物' | '化学' | '地理';

export const SUBJECT_ICONS: Record<SubjectName, string> = {
  '语文': 'language',
  '数学': 'calculate',
  '英语': 'translate',
  '物理': 'science',
  '政治': 'gavel',
  '历史': 'history_edu',
  '生物': 'biotech',
  '化学': 'experiment',
  '地理': 'public'
};

export const SUBJECT_GRADIENTS: Record<SubjectName, string> = {
  '语文': 'linear-gradient(135deg, #ef4444 0%, #fca5a5 100%)',
  '数学': 'linear-gradient(135deg, #3b82f6 0%, #93c5fd 100%)',
  '英语': 'linear-gradient(135deg, #8b5cf6 0%, #ddd6fe 100%)',
  '物理': 'linear-gradient(135deg, #06b6d4 0%, #a5f3fc 100%)',
  '政治': 'linear-gradient(135deg, #f59e0b 0%, #fde68a 100%)',
  '历史': 'linear-gradient(135deg, #10b981 0%, #a7f3d0 100%)',
  '生物': 'linear-gradient(135deg, #ec4899 0%, #fbcfe8 100%)',
  '化学': 'linear-gradient(135deg, #6366f1 0%, #c7d2fe 100%)',
  '地理': 'linear-gradient(135deg, #14b8a6 0%, #99f6e4 100%)'
};

export interface Question {
  id: string;
  subject: SubjectName;
  type: 'practice' | 'test';
  questionText: string;
  options: string[];
  correctAnswer: string; // "A", "B", "C", "D"
  explanation: string;
  difficulty: '简单' | '中等' | '困难';
  topic: string;
}

export interface StudyLog {
  id: string;
  userId: string;
  subject: SubjectName;
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timestamp: string;
}

export interface TestSession {
  id: string;
  userId: string;
  subject: SubjectName;
  score: number;
  totalQuestions: number;
  correctCount: number;
  answers: Array<{
    questionId: string;
    selectedAnswer: string;
    isCorrect: boolean;
  }>;
  timestamp: string;
}

export interface SystemAnnouncement {
  id: string;
  title: string;
  content: string;
  sender: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success';
}

export interface DatabaseSchema {
  users: User[];
  questions: Question[];
  studyLogs: StudyLog[];
  testSessions: TestSession[];
  announcements: SystemAnnouncement[];
}
