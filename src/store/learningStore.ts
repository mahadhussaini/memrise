import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lesson, Flashcard, Quiz, VoicePractice } from '@/types';

interface LearningState {
  currentLesson: Lesson | null;
  flashcards: Flashcard[];
  quizzes: Quiz[];
  voicePractices: VoicePractice[];
  dailyProgress: {
    lessonsCompleted: number;
    flashcardsReviewed: number;
    quizzesCompleted: number;
    xpEarned: number;
    timeSpent: number; // in minutes
  };
  streak: number;
  totalXP: number;
  isLoading: boolean;
  
  // Actions
  setCurrentLesson: (lesson: Lesson | null) => void;
  addFlashcard: (flashcard: Flashcard) => void;
  updateFlashcard: (id: string, updates: Partial<Flashcard>) => void;
  addQuiz: (quiz: Quiz) => void;
  addVoicePractice: (practice: VoicePractice) => void;
  updateDailyProgress: (progress: Partial<LearningState['dailyProgress']>) => void;
  addXP: (amount: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  setLoading: (loading: boolean) => void;
  resetDailyProgress: () => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set, get) => ({
      currentLesson: null,
      flashcards: [],
      quizzes: [],
      voicePractices: [],
      dailyProgress: {
        lessonsCompleted: 0,
        flashcardsReviewed: 0,
        quizzesCompleted: 0,
        xpEarned: 0,
        timeSpent: 0,
      },
      streak: 0,
      totalXP: 0,
      isLoading: false,

      setCurrentLesson: (lesson) => set({ currentLesson: lesson }),
      
      addFlashcard: (flashcard) => {
        const { flashcards } = get();
        set({ flashcards: [...flashcards, flashcard] });
      },
      
      updateFlashcard: (id, updates) => {
        const { flashcards } = get();
        const updatedFlashcards = flashcards.map(card => 
          card.id === id ? { ...card, ...updates } : card
        );
        set({ flashcards: updatedFlashcards });
      },
      
      addQuiz: (quiz) => {
        const { quizzes } = get();
        set({ quizzes: [...quizzes, quiz] });
      },
      
      addVoicePractice: (practice) => {
        const { voicePractices } = get();
        set({ voicePractices: [...voicePractices, practice] });
      },
      
      updateDailyProgress: (progress) => {
        const { dailyProgress } = get();
        set({ dailyProgress: { ...dailyProgress, ...progress } });
      },
      
      addXP: (amount) => {
        const { totalXP, dailyProgress } = get();
        set({ 
          totalXP: totalXP + amount,
          dailyProgress: { 
            ...dailyProgress, 
            xpEarned: dailyProgress.xpEarned + amount 
          }
        });
      },
      
      incrementStreak: () => {
        const { streak } = get();
        set({ streak: streak + 1 });
      },
      
      resetStreak: () => set({ streak: 0 }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      resetDailyProgress: () => set({
        dailyProgress: {
          lessonsCompleted: 0,
          flashcardsReviewed: 0,
          quizzesCompleted: 0,
          xpEarned: 0,
          timeSpent: 0,
        }
      }),
    }),
    {
      name: 'learning-storage',
      partialize: (state) => ({
        flashcards: state.flashcards,
        dailyProgress: state.dailyProgress,
        streak: state.streak,
        totalXP: state.totalXP,
      }),
    }
  )
);
