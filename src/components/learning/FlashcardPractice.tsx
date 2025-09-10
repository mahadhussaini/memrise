'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
// import { useAuthStore } from '@/store/authStore';
import { Flashcard } from '@/types';
import { calculateXP } from '@/lib/utils';
import { 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X,
  Star,
  Brain,
  Clock,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FlashcardPracticeProps {
  category?: string;
  language?: string;
}

export function FlashcardPractice({ category = 'general', language = 'es' }: FlashcardPracticeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [, setShowAnswer] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    total: 0
  });
  const [reviewMode, setReviewMode] = useState(false);
  const [studyCards, setStudyCards] = useState<Flashcard[]>([]);

  const { addXP, updateDailyProgress } = useLearningStore();


  const mockFlashcards = useMemo(() => [
    {
      id: '1',
      front: 'Hello',
      back: 'Hola',
      language: 'es',
      category: 'greetings',
      difficulty: 1,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '2',
      front: 'Thank you',
      back: 'Gracias',
      language: 'es',
      category: 'greetings',
      difficulty: 1,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '3',
      front: 'How are you?',
      back: '¿Cómo estás?',
      language: 'es',
      category: 'greetings',
      difficulty: 2,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '4',
      front: 'Good morning',
      back: 'Buenos días',
      language: 'es',
      category: 'greetings',
      difficulty: 1,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '5',
      front: 'Excuse me',
      back: 'Disculpe',
      language: 'es',
      category: 'greetings',
      difficulty: 2,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '6',
      front: 'Where is the bathroom?',
      back: '¿Dónde está el baño?',
      language: 'es',
      category: 'travel',
      difficulty: 3,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: new Date(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  ], []);

  useEffect(() => {
    // Filter cards based on category and language
    const filteredCards = mockFlashcards.filter(card =>
      card.language === language &&
      (category === 'all' || card.category === category)
    );
    setStudyCards(filteredCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowAnswer(false);
  }, [category, language, mockFlashcards]);

  const currentCard = studyCards[currentIndex];

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (!currentCard) return;

    setSessionStats(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1),
      total: prev.total + 1
    }));

    // Update card statistics (in a real app, this would sync with the backend)
    if (isCorrect) {
      currentCard.correctCount++;
      addXP(calculateXP('flashcard_review'));
    } else {
      currentCard.incorrectCount++;
    }

    // Update daily progress
    updateDailyProgress({ flashcardsReviewed: 1 });

    // Move to next card or end session
    if (currentIndex < studyCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
      setShowAnswer(false);
    } else {
      // End of session
      setReviewMode(true);
    }
  };

  const nextCard = () => {
    if (currentIndex < studyCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
      setShowAnswer(false);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
      setShowAnswer(false);
    }
  };

  const resetSession = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowAnswer(false);
    setSessionStats({ correct: 0, incorrect: 0, total: 0 });
    setReviewMode(false);
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty === 1) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (difficulty === 2) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty === 1) return 'Easy';
    if (difficulty === 2) return 'Medium';
    return 'Hard';
  };

  if (reviewMode) {
    const accuracy = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;
    
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Session Complete!</h2>
            <p className="text-muted-foreground">Great job practicing your flashcards</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{sessionStats.correct}</div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{sessionStats.incorrect}</div>
              <div className="text-sm text-muted-foreground">Incorrect</div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
              <div className="text-sm text-muted-foreground">Accuracy</div>
            </div>
          </div>

          {accuracy >= 80 && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
              <div className="flex items-center justify-center space-x-2 text-yellow-700 dark:text-yellow-300">
                <Star className="h-5 w-5" />
                <span className="font-medium">Excellent work! +{calculateXP('flashcard_review')} XP earned</span>
              </div>
            </div>
          )}

          <div className="flex space-x-3 justify-center">
            <Button onClick={resetSession}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Study Again
            </Button>
            <Button variant="outline">
              Choose Different Cards
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentCard) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <Brain className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No flashcards available</h3>
          <p className="text-muted-foreground">Try selecting a different category or language.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Flashcard Practice</h2>
          <p className="text-muted-foreground">
            Card {currentIndex + 1} of {studyCards.length}
          </p>
        </div>
        
        <div className="text-right">
          <div className="text-sm text-muted-foreground mb-1">Session Progress</div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Check className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-600">{sessionStats.correct}</span>
            </div>
            <div className="flex items-center space-x-1">
              <X className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-600">{sessionStats.incorrect}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-secondary rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / studyCards.length) * 100}%` }}
        />
      </div>

      {/* Main Flashcard */}
      <div className="relative h-80">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard.id}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <Card 
              className="h-full cursor-pointer hover:shadow-lg transition-shadow"
              onClick={handleCardClick}
            >
              <CardContent className="h-full flex flex-col justify-center items-center p-8 relative">
                {/* Difficulty Badge */}
                <div className={`absolute top-4 right-4 px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentCard.difficulty)}`}>
                  {getDifficultyLabel(currentCard.difficulty)}
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4 px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground capitalize">
                  {currentCard.category}
                </div>

                {/* Card Content */}
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">
                    {isFlipped ? 'Translation' : 'Word/Phrase'}
                  </div>
                  <h3 className="text-3xl font-bold mb-4">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </h3>
                  <p className="text-muted-foreground">
                    {isFlipped ? 'Click to see original' : 'Click to reveal translation'}
                  </p>
                </div>

                {/* Flip Icon */}
                <div className="absolute bottom-4 right-4">
                  <RotateCcw className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation and Answer Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevCard}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        {isFlipped && (
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => handleAnswer(false)}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <X className="h-4 w-4 mr-2" />
              Hard
            </Button>
            <Button
              onClick={() => handleAnswer(true)}
              className="bg-green-600 hover:bg-green-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Easy
            </Button>
          </div>
        )}

        <Button
          variant="outline"
          onClick={nextCard}
          disabled={currentIndex === studyCards.length - 1}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>

      {/* Instructions */}
      {!isFlipped && (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Click the card to reveal the translation, then rate your knowledge</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
