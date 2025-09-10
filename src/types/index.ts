// User and Authentication Types
export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
  profile: UserProfile;
}

export interface UserProfile {
  id: string;
  userId: string;
  nativeLanguage: string;
  learningLanguages: string[];
  currentLevel: 'beginner' | 'intermediate' | 'advanced';
  dailyGoal: number;
  streak: number;
  totalXP: number;
  badges: Badge[];
  preferences: UserPreferences;
  dailyProgress?: {
    lessonsCompleted: number;
    flashcardsReviewed: number;
    quizzesCompleted: number;
    xpEarned: number;
    timeSpent: number;
  };
}

export interface UserPreferences {
  darkMode: boolean;
  notifications: boolean;
  voiceEnabled: boolean;
  autoTranslate: boolean;
  difficultyLevel: 'easy' | 'medium' | 'hard';
}

// Learning Content Types
export interface Lesson {
  id: string;
  title: string;
  description: string;
  language: string;
  level: string;
  type: 'vocabulary' | 'grammar' | 'conversation' | 'pronunciation';
  content: LessonContent[];
  estimatedTime: number;
  xpReward: number;
}

export interface LessonContent {
  id: string;
  type: 'text' | 'audio' | 'image' | 'video' | 'quiz' | 'flashcard';
  content: string;
  translation?: string;
  pronunciation?: string;
  audioUrl?: string;
  imageUrl?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  language: string;
  category: string;
  difficulty: number;
  lastReviewed?: Date;
  nextReview?: Date;
  correctCount: number;
  incorrectCount: number;
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  type: 'multiple-choice' | 'fill-blank' | 'translation' | 'pronunciation';
  language: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

// Chat and Communication Types
export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  language: string;
  level: string;
  participants: User[];
  messages: ChatMessage[];
  isActive: boolean;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  content: string;
  translation?: string;
  originalLanguage: string;
  targetLanguage?: string;
  timestamp: Date;
  corrections?: GrammarCorrection[];
  type: 'text' | 'voice' | 'image';
  audioUrl?: string;
  imageUrl?: string;
}

export interface GrammarCorrection {
  id: string;
  original: string;
  corrected: string;
  explanation: string;
  type: 'grammar' | 'vocabulary' | 'pronunciation';
  confidence: number;
}

// Voice and Audio Types
export interface VoicePractice {
  id: string;
  userId: string;
  text: string;
  language: string;
  audioUrl: string;
  transcription?: string;
  accuracy: number;
  pronunciationScore: number;
  feedback: PronunciationFeedback[];
  createdAt: Date;
}

export interface PronunciationFeedback {
  word: string;
  expected: string;
  actual: string;
  score: number;
  suggestions: string[];
}

// Gamification Types
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  requirement: string;
  earnedAt?: Date;
}

export interface Achievement {
  id: string;
  userId: string;
  type: string;
  value: number;
  description: string;
  earnedAt: Date;
}

export interface Leaderboard {
  id: string;
  type: 'daily' | 'weekly' | 'monthly' | 'all-time';
  language: string;
  entries: LeaderboardEntry[];
  updatedAt: Date;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  score: number;
  rank: number;
  streak: number;
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// WebSocket Types
export interface SocketEvent {
  type: string;
  payload: Record<string, unknown>;
  timestamp: Date;
}

export interface JoinRoomEvent {
  roomId: string;
  userId: string;
}

export interface MessageEvent {
  roomId: string;
  message: ChatMessage;
}

export interface TranslationRequest {
  text: string;
  from: string;
  to: string;
}

export interface TranslationResponse {
  originalText: string;
  translatedText: string;
  confidence: number;
  fromLanguage: string;
  toLanguage: string;
}

// Component Props Types
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
  className?: string;
}
