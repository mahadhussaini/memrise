'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import { Quiz } from '@/types';
import { calculateXP } from '@/lib/utils';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trophy, 
  Target,
  ArrowRight,
  RotateCcw,
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuizPracticeProps {
  category?: string;
  language?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export function QuizPractice({ 
  category = 'grammar', 
  language = 'es',
  difficulty = 'easy'
}: QuizPracticeProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  const { addXP, updateDailyProgress } = useLearningStore();

  // Mock quiz data - memoized to avoid dependency issues
  const mockQuizzes = useMemo<Quiz[]>(() => [
    {
      id: '1',
      question: 'How do you say "Hello" in Spanish?',
      options: ['Hola', 'Adiós', 'Gracias', 'Por favor'],
      correctAnswer: 0,
      explanation: 'Hola is the standard greeting in Spanish.',
      type: 'multiple-choice',
      language: 'es',
      difficulty: 'easy'
    },
    {
      id: '2',
      question: 'Complete the sentence: "Yo ___ estudiante"',
      options: ['es', 'soy', 'está', 'son'],
      correctAnswer: 1,
      explanation: 'Use "soy" (I am) with the pronoun "yo".',
      type: 'fill-blank',
      language: 'es',
      difficulty: 'easy'
    },
    {
      id: '3',
      question: 'What does "¿Cómo estás?" mean?',
      options: ['What is your name?', 'How are you?', 'Where are you from?', 'How old are you?'],
      correctAnswer: 1,
      explanation: '"¿Cómo estás?" is asking about someone\'s wellbeing.',
      type: 'translation',
      language: 'es',
      difficulty: 'easy'
    },
    {
      id: '4',
      question: 'Choose the correct verb form: "Ella ___ una profesora"',
      options: ['soy', 'eres', 'es', 'somos'],
      correctAnswer: 2,
      explanation: 'Use "es" (is) with third person singular "ella".',
      type: 'multiple-choice',
      language: 'es',
      difficulty: 'medium'
    },
    {
      id: '5',
      question: 'How do you say "Thank you very much" in Spanish?',
      options: ['Gracias', 'Muchas gracias', 'De nada', 'Por favor'],
      correctAnswer: 1,
      explanation: '"Muchas gracias" means "thank you very much".',
      type: 'translation',
      language: 'es',
      difficulty: 'easy'
    }
  ], []);

  const [quizQuestions, setQuizQuestions] = useState<Quiz[]>([]);

  // Define currentQuestion before useCallback that uses it
  const currentQuestion = quizQuestions[currentQuestionIndex];

  const handleAnswerSelect = useCallback((answerIndex: number) => {
    if (showResult) return;

    setSelectedAnswer(answerIndex);
    setShowResult(true);
    setIsTimerActive(false);

    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    setAnswers(prev => [...prev, isCorrect]);

    if (isCorrect) {
      addXP(calculateXP('quiz_perfect'));
    }

    updateDailyProgress({ quizzesCompleted: 1 });
  }, [showResult, currentQuestion, addXP, updateDailyProgress]);

  const handleTimeUp = useCallback(() => {
    if (selectedAnswer === null) {
      handleAnswerSelect(-1); // Mark as incorrect due to timeout
    }
  }, [selectedAnswer, handleAnswerSelect]);

  useEffect(() => {
    // Filter questions based on criteria
    const filteredQuestions = mockQuizzes.filter(quiz =>
      quiz.language === language &&
      quiz.difficulty === difficulty
    );
    setQuizQuestions(filteredQuestions);
    resetQuiz();
  }, [category, language, difficulty, mockQuizzes]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            handleTimeUp();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timeLeft, handleTimeUp]);

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setAnswers([]);
    setTimeLeft(30);
    setIsTimerActive(true);
    setQuizComplete(false);
  };


  const nextQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimeLeft(30);
      setIsTimerActive(true);
    } else {
      setQuizComplete(true);
      setIsTimerActive(false);
    }
  };

  const getOptionClassName = (optionIndex: number) => {
    if (!showResult) {
      return selectedAnswer === optionIndex 
        ? 'border-primary bg-primary/10' 
        : 'border-border hover:border-primary/50 hover:bg-accent';
    }

    if (optionIndex === currentQuestion.correctAnswer) {
      return 'border-green-500 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-300';
    }

    if (selectedAnswer === optionIndex && optionIndex !== currentQuestion.correctAnswer) {
      return 'border-red-500 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300';
    }

    return 'border-border bg-muted/50';
  };

  const getOptionIcon = (optionIndex: number) => {
    if (!showResult) return null;

    if (optionIndex === currentQuestion.correctAnswer) {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    }

    if (selectedAnswer === optionIndex && optionIndex !== currentQuestion.correctAnswer) {
      return <XCircle className="h-5 w-5 text-red-600" />;
    }

    return null;
  };

  if (quizComplete) {
    const correctAnswers = answers.filter(Boolean).length;
    const accuracy = Math.round((correctAnswers / answers.length) * 100);
    const isPerfect = accuracy === 100;

    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className={`h-16 w-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
              isPerfect 
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                : 'bg-gradient-to-r from-blue-400 to-purple-500'
            }`}>
              {isPerfect ? (
                <Trophy className="h-8 w-8 text-white" />
              ) : (
                <Target className="h-8 w-8 text-white" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {isPerfect ? 'Perfect Score! 🎉' : 'Quiz Complete!'}
            </h2>
            <p className="text-muted-foreground">
              {isPerfect 
                ? 'Outstanding work! You got every question right.'
                : 'Good job practicing! Keep it up to improve your score.'
              }
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{answers.length - correctAnswers}</div>
              <div className="text-sm text-muted-foreground">Incorrect</div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
              <div className="text-sm text-muted-foreground">Accuracy</div>
            </div>
          </div>

          {isPerfect && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
              <div className="flex items-center justify-center space-x-2 text-yellow-700 dark:text-yellow-300">
                <Trophy className="h-5 w-5" />
                <span className="font-medium">Perfect! +{calculateXP('quiz_perfect')} XP earned</span>
              </div>
            </div>
          )}

          <div className="flex space-x-3 justify-center">
            <Button onClick={resetQuiz}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button variant="outline">
              New Quiz
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentQuestion) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <Target className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No questions available</h3>
          <p className="text-muted-foreground">Try selecting a different difficulty or language.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Quiz Practice</h2>
          <p className="text-muted-foreground">
            Question {currentQuestionIndex + 1} of {quizQuestions.length}
          </p>
        </div>
        
        <div className="text-right">
          <div className="flex items-center space-x-2 mb-1">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className={`font-mono text-lg ${timeLeft <= 10 ? 'text-red-600' : 'text-foreground'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="text-sm text-muted-foreground">Time remaining</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-secondary rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{currentQuestion.question}</CardTitle>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    currentQuestion.difficulty === 'easy' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : currentQuestion.difficulty === 'medium'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {currentQuestion.difficulty}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground capitalize">
                    {currentQuestion.type.replace('-', ' ')}
                  </span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                    className={`w-full p-4 text-left rounded-lg border transition-all duration-200 ${getOptionClassName(index)}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{option}</span>
                      {getOptionIcon(index)}
                    </div>
                  </button>
                ))}
              </div>

              {/* Explanation */}
              {showResult && currentQuestion.explanation && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg"
                >
                  <div className="flex items-start space-x-2">
                    <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">Explanation</h4>
                      <p className="text-blue-700 dark:text-blue-300 text-sm">{currentQuestion.explanation}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Next Button */}
              {showResult && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-end"
                >
                  <Button onClick={nextQuestion}>
                    {currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Score Indicator */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Current Score: {answers.filter(Boolean).length} / {answers.length}
            </span>
            <div className="flex space-x-2">
              {answers.map((isCorrect, index) => (
                <div
                  key={index}
                  className={`h-2 w-8 rounded-full ${
                    isCorrect ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
