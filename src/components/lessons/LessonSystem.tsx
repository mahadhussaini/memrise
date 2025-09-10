'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import { Lesson } from '@/types';
import {
  BookOpen,
  Play,
  Pause,
  CheckCircle,
  Lock,
  Clock,
  Users,
  Trophy,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Target,
  Award,
  Volume2,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

interface Course {
  id: string;
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  totalLessons: number;
  completedLessons: number;
  estimatedHours: number;
  color: string;
  lessons: Lesson[];
  prerequisites?: string[];
}

interface LessonProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  timeSpent: number;
  attempts: number;
}

export function LessonSystem() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentContentIndex, setCurrentContentIndex] = useState(0);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string | number>>({});
  const [showResults, setShowResults] = useState(false);
  const [lessonScore, setLessonScore] = useState(0);

  const { addXP, updateDailyProgress } = useLearningStore();

  // Mock course data
  const courses: Course[] = [
    {
      id: 'spanish-beginner',
      title: 'Spanish for Beginners',
      description: 'Master the fundamentals of Spanish language',
      language: 'es',
      level: 'beginner',
      totalLessons: 15,
      completedLessons: 3,
      estimatedHours: 20,
      color: 'from-red-500 to-orange-500',
      lessons: [
        {
          id: 'lesson-1',
          title: 'Basic Greetings',
          description: 'Learn essential greetings and introductions',
          language: 'es',
          level: 'beginner',
          type: 'vocabulary',
          estimatedTime: 15,
          xpReward: 100,
          content: [
            {
              id: 'content-1',
              type: 'text',
              content: 'Welcome to your first Spanish lesson! Today we\'ll learn basic greetings.',
            },
            {
              id: 'content-2',
              type: 'audio',
              content: 'Hola',
              translation: 'Hello',
              pronunciation: 'OH-lah',
              audioUrl: '/audio/hola.mp3'
            },
            {
              id: 'content-3',
              type: 'audio',
              content: 'Buenos días',
              translation: 'Good morning',
              pronunciation: 'BWAY-nos DEE-ahs',
              audioUrl: '/audio/buenos-dias.mp3'
            },
            {
              id: 'content-4',
              type: 'quiz',
              content: 'How do you say "Hello" in Spanish?',
            }
          ]
        },
        {
          id: 'lesson-2',
          title: 'Numbers 1-10',
          description: 'Learn to count from one to ten',
          language: 'es',
          level: 'beginner',
          type: 'vocabulary',
          estimatedTime: 20,
          xpReward: 120,
          content: [
            {
              id: 'content-1',
              type: 'text',
              content: 'Let\'s learn numbers in Spanish!',
            },
            {
              id: 'content-2',
              type: 'audio',
              content: 'Uno, dos, tres',
              translation: 'One, two, three',
              pronunciation: 'OO-no, dos, tres',
            }
          ]
        }
      ]
    },
    {
      id: 'spanish-intermediate',
      title: 'Intermediate Spanish',
      description: 'Build on your Spanish foundation with complex grammar',
      language: 'es',
      level: 'intermediate',
      totalLessons: 20,
      completedLessons: 0,
      estimatedHours: 35,
      color: 'from-blue-500 to-purple-600',
      lessons: [],
      prerequisites: ['spanish-beginner']
    },
    {
      id: 'french-beginner',
      title: 'French Fundamentals',
      description: 'Start your French journey with essential basics',
      language: 'fr',
      level: 'beginner',
      totalLessons: 18,
      completedLessons: 1,
      estimatedHours: 25,
      color: 'from-blue-600 to-indigo-600',
      lessons: []
    }
  ];

  useEffect(() => {
    // Load lesson progress from localStorage
    const saved = localStorage.getItem('lesson-progress');
    if (saved) {
      setLessonProgress(JSON.parse(saved));
    }
  }, []);

  const saveProgress = (progress: Record<string, LessonProgress>) => {
    setLessonProgress(progress);
    localStorage.setItem('lesson-progress', JSON.stringify(progress));
  };

  const startLesson = (course: Course, lesson: Lesson) => {
    setSelectedCourse(course);
    setSelectedLesson(lesson);
    setCurrentContentIndex(0);
    setUserAnswers({});
    setShowResults(false);
    setLessonScore(0);
  };

  const nextContent = () => {
    if (selectedLesson && currentContentIndex < selectedLesson.content.length - 1) {
      setCurrentContentIndex(currentContentIndex + 1);
    } else {
      completeLesson();
    }
  };

  const prevContent = () => {
    if (currentContentIndex > 0) {
      setCurrentContentIndex(currentContentIndex - 1);
    }
  };

  const completeLesson = () => {
    if (!selectedLesson) return;

    const score = Math.floor(Math.random() * 30) + 70; // Mock score 70-100
    setLessonScore(score);
    setShowResults(true);

    // Update progress
    const newProgress = {
      ...lessonProgress,
      [selectedLesson.id]: {
        lessonId: selectedLesson.id,
        completed: true,
        score,
        timeSpent: selectedLesson.estimatedTime,
        attempts: (lessonProgress[selectedLesson.id]?.attempts || 0) + 1
      }
    };
    saveProgress(newProgress);

    // Award XP
    addXP(selectedLesson.xpReward);
    updateDailyProgress({ lessonsCompleted: 1 });
  };

  const isLessonUnlocked = (course: Course, lessonIndex: number) => {
    if (lessonIndex === 0) return true;
    const prevLessonId = course.lessons[lessonIndex - 1]?.id;
    return prevLessonId ? lessonProgress[prevLessonId]?.completed : false;
  };

  const isCourseUnlocked = (course: Course) => {
    if (!course.prerequisites) return true;
    return course.prerequisites.every(prereq => {
      const prereqCourse = courses.find(c => c.id === prereq);
      return prereqCourse ? prereqCourse.completedLessons >= prereqCourse.totalLessons : false;
    });
  };

  const renderLessonContent = () => {
    if (!selectedLesson) return null;

    const content = selectedLesson.content[currentContentIndex];
    if (!content) return null;

    switch (content.type) {
      case 'text':
        return (
          <Card className="min-h-[300px] flex items-center justify-center">
            <CardContent className="text-center p-8">
              <BookOpen className="h-16 w-16 mx-auto mb-6 text-primary" />
              <p className="text-xl leading-relaxed">{content.content}</p>
            </CardContent>
          </Card>
        );

      case 'audio':
        return (
          <Card className="min-h-[300px]">
            <CardContent className="p-8 text-center">
              <Volume2 className="h-16 w-16 mx-auto mb-6 text-primary" />
              <div className="space-y-4">
                <h3 className="text-3xl font-bold text-primary">{content.content}</h3>
                {content.translation && (
                  <p className="text-xl text-muted-foreground">{content.translation}</p>
                )}
                {content.pronunciation && (
                  <p className="text-lg font-mono bg-muted px-4 py-2 rounded-lg inline-block">
                    [{content.pronunciation}]
                  </p>
                )}
                <div className="flex justify-center space-x-4 mt-6">
                  <Button size="lg" onClick={() => setIsPlaying(!isPlaying)}>
                    {isPlaying ? <Pause className="h-5 w-5 mr-2" /> : <Play className="h-5 w-5 mr-2" />}
                    {isPlaying ? 'Pause' : 'Listen'}
                  </Button>
                  <Button variant="outline" size="lg">
                    <RotateCcw className="h-5 w-5 mr-2" />
                    Repeat
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'quiz':
        return (
          <Card className="min-h-[300px]">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <Target className="h-16 w-16 mx-auto mb-4 text-primary" />
                <h3 className="text-2xl font-bold mb-4">{content.content}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                {['Hola', 'Adiós', 'Gracias', 'Buenos días'].map((option, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="lg"
                    className="h-16 text-lg"
                    onClick={() => setUserAnswers({...userAnswers, [content.id]: option})}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  if (showResults && selectedLesson) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <Card className="text-center">
          <CardContent className="p-8">
            <div className="mb-6">
              <div className="h-20 w-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center">
                <Award className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-2">Lesson Complete!</h2>
              <p className="text-muted-foreground text-lg">
                Great job finishing &ldquo;{selectedLesson.title}&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-lg">
                <div className="text-3xl font-bold text-green-600">{lessonScore}%</div>
                <div className="text-muted-foreground">Score</div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">+{selectedLesson.xpReward}</div>
                <div className="text-muted-foreground">XP Earned</div>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/20 p-6 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">{selectedLesson.estimatedTime}m</div>
                <div className="text-muted-foreground">Time Spent</div>
              </div>
            </div>

            <div className="flex space-x-4 justify-center">
              <Button onClick={() => setShowResults(false)} size="lg">
                Continue Course
              </Button>
              <Button variant="outline" onClick={() => setSelectedLesson(null)} size="lg">
                Back to Lessons
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (selectedLesson) {
    const content = selectedLesson.content[currentContentIndex];
    const progress = ((currentContentIndex + 1) / selectedLesson.content.length) * 100;

    return (
      <div className="space-y-6">
        {/* Lesson Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedLesson.title}</h2>
                <p className="text-muted-foreground">{selectedLesson.description}</p>
              </div>
              <Button variant="outline" onClick={() => setSelectedLesson(null)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{currentContentIndex + 1} / {selectedLesson.content.length}</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lesson Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentContentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderLessonContent()}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={prevContent}
                disabled={currentContentIndex === 0}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="text-sm text-muted-foreground">
                {content?.type === 'quiz' ? 'Select your answer' : 'Review the content'}
              </div>

              <Button onClick={nextContent}>
                {currentContentIndex === selectedLesson.content.length - 1 ? 'Complete' : 'Next'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedCourse) {
    return (
      <div className="space-y-6">
        {/* Course Header */}
        <Card className={`bg-gradient-to-r ${selectedCourse.color} text-white border-none`}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">{selectedCourse.title}</h1>
                <p className="text-lg opacity-90 mb-4">{selectedCourse.description}</p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 mr-2" />
                    {selectedCourse.totalLessons} lessons
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    {selectedCourse.estimatedHours} hours
                  </div>
                  <div className="flex items-center">
                    <Trophy className="h-4 w-4 mr-2" />
                    {selectedCourse.level}
                  </div>
                </div>
              </div>
              
              <Button variant="secondary" onClick={() => setSelectedCourse(null)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Courses
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Progress Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Your Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-primary">
                  {selectedCourse.completedLessons}/{selectedCourse.totalLessons}
                </div>
                <div className="text-muted-foreground">Lessons Completed</div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-primary">
                  {Math.round((selectedCourse.completedLessons / selectedCourse.totalLessons) * 100)}%
                </div>
                <div className="text-muted-foreground">Course Progress</div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-3xl font-bold text-primary">
                  {selectedCourse.completedLessons * 100}
                </div>
                <div className="text-muted-foreground">XP Earned</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lessons List */}
        <Card>
          <CardHeader>
            <CardTitle>Lessons</CardTitle>
            <CardDescription>Complete lessons in order to unlock the next ones</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedCourse.lessons.map((lesson, index) => {
              const isUnlocked = isLessonUnlocked(selectedCourse, index);
              const isCompleted = lessonProgress[lesson.id]?.completed;
              const score = lessonProgress[lesson.id]?.score;

              return (
                <Card 
                  key={lesson.id}
                  className={`transition-all ${isUnlocked ? 'hover:shadow-md cursor-pointer' : 'opacity-50'}`}
                  onClick={() => isUnlocked && startLesson(selectedCourse, lesson)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                          isCompleted 
                            ? 'bg-green-500 text-white'
                            : isUnlocked 
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="h-6 w-6" />
                          ) : isUnlocked ? (
                            <Play className="h-6 w-6" />
                          ) : (
                            <Lock className="h-6 w-6" />
                          )}
                        </div>
                        
                        <div>
                          <h3 className="font-semibold text-lg">{lesson.title}</h3>
                          <p className="text-muted-foreground">{lesson.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {lesson.estimatedTime} min
                            </span>
                            <span className="flex items-center">
                              <Zap className="h-3 w-3 mr-1" />
                              {lesson.xpReward} XP
                            </span>
                            <span className="capitalize">{lesson.type}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        {isCompleted && score && (
                          <div className="text-green-600 font-semibold">{score}%</div>
                        )}
                        {isUnlocked && !isCompleted && (
                          <ArrowRight className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Course selection view
  return (
    <div className="space-y-6">
      <div className="text-center">
        <Image
          src="/logo.svg"
          alt="Memrise Logo"
          width={120}
          height={48}
          className="h-12 w-auto mx-auto mb-4 opacity-80"
        />
        <h1 className="text-4xl font-bold mb-4">Choose Your Course</h1>
        <p className="text-xl text-muted-foreground">
          Structured learning paths to master your target language
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => {
          const isUnlocked = isCourseUnlocked(course);
          const progressPercent = (course.completedLessons / course.totalLessons) * 100;

          return (
            <Card 
              key={course.id}
              className={`hover:shadow-lg transition-all ${isUnlocked ? 'cursor-pointer' : 'opacity-75'}`}
              onClick={() => isUnlocked && setSelectedCourse(course)}
            >
              <CardHeader className="pb-4">
                <div className={`h-20 w-20 rounded-lg bg-gradient-to-r ${course.color} flex items-center justify-center mb-4 mx-auto`}>
                  {isUnlocked ? (
                    <BookOpen className="h-10 w-10 text-white" />
                  ) : (
                    <Lock className="h-10 w-10 text-white" />
                  )}
                </div>
                
                <CardTitle className="text-center text-xl">{course.title}</CardTitle>
                <CardDescription className="text-center">
                  {course.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{course.level}</span>
                    <span>{course.totalLessons} lessons</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{course.completedLessons}/{course.totalLessons}</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className={`bg-gradient-to-r ${course.color} h-2 rounded-full transition-all`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {course.estimatedHours}h
                    </div>
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      12.5k learners
                    </div>
                  </div>

                  {!isUnlocked && course.prerequisites && (
                    <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      Complete {course.prerequisites.join(', ')} first
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
