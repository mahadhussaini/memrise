'use client';

import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FlashcardPractice } from '@/components/learning/FlashcardPractice';
import { QuizPractice } from '@/components/learning/QuizPractice';
import { VoicePractice } from '@/components/voice/VoicePractice';
import { AIConversationPartner } from '@/components/ai/AIConversationPartner';
import { LessonSystem } from '@/components/lessons/LessonSystem';
import { InteractiveStories } from '@/components/stories/InteractiveStories';
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';
import { SocialHub } from '@/components/social/SocialHub';
import { VideoLessons } from '@/components/video/VideoLessons';
import { ContentMarketplace } from '@/components/marketplace/ContentMarketplace';
import { PhoneticTrainer } from '@/components/pronunciation/PhoneticTrainer';
import { TutoringScheduler } from '@/components/calendar/TutoringScheduler';
import { GestureControls } from '@/components/mobile/GestureControls';
import { useAuthStore } from '@/store/authStore';
import {
  BookOpen,
  Brain,
  Mic,
  MessageSquare,
  Target,
  Play,
  ArrowRight,
  Clock,
  Award,
  Users,
  Video,
  ShoppingCart,
  Calendar,
  Hand
} from 'lucide-react';

type LearningMode = 'overview' | 'flashcards' | 'quiz' | 'voice' | 'conversation' | 'lessons' | 'stories' | 'analytics' | 'social' | 'videos' | 'marketplace' | 'phonetics' | 'tutoring' | 'gestures';

// Icon mapping to avoid type conflicts
const iconMap = {
  lessons: BookOpen,
  conversation: MessageSquare,
  stories: BookOpen,
  flashcards: Brain,
  quiz: Target,
  voice: Mic,
  analytics: Award,
  social: Users,
  videos: Video,
  marketplace: ShoppingCart,
  phonetics: Mic,
  tutoring: Calendar,
  gestures: Hand
};

const learningModes = [
  {
    id: 'lessons',
    title: 'Structured Lessons',
    description: 'Follow comprehensive learning paths',
    icon: iconMap.lessons,
    color: 'from-blue-500 to-purple-600',
    duration: '15-45 min',
    difficulty: 'All levels',
    component: LessonSystem
  },
  {
    id: 'conversation',
    title: 'AI Conversation',
    description: 'Practice real conversations with AI tutor',
    icon: iconMap.conversation,
    color: 'from-green-500 to-blue-600',
    duration: '10-30 min',
    difficulty: 'All levels',
    component: AIConversationPartner
  },
  {
    id: 'stories',
    title: 'Interactive Stories',
    description: 'Learn through immersive narratives',
    icon: iconMap.lessons,
    color: 'from-purple-500 to-pink-600',
    duration: '15-45 min',
    difficulty: 'Intermediate to Advanced',
    component: InteractiveStories
  },
  {
    id: 'flashcards',
    title: 'Flashcards',
    description: 'Master vocabulary with spaced repetition',
    icon: iconMap.flashcards,
    color: 'from-indigo-500 to-blue-600',
    duration: '5-15 min',
    difficulty: 'All levels',
    component: FlashcardPractice
  },
  {
    id: 'quiz',
    title: 'Quiz Practice',
    description: 'Test your knowledge with interactive quizzes',
    icon: iconMap.quiz,
    color: 'from-emerald-500 to-teal-600',
    duration: '10-20 min',
    difficulty: 'Beginner to Advanced',
    component: QuizPractice
  },
  {
    id: 'voice',
    title: 'Voice Practice',
    description: 'Improve pronunciation with AI feedback',
    icon: iconMap.voice,
    color: 'from-red-500 to-pink-600',
    duration: '5-30 min',
    difficulty: 'All levels',
    component: VoicePractice
  },
  {
    id: 'analytics',
    title: 'Learning Analytics',
    description: 'Track your progress and insights',
    icon: iconMap.analytics,
    color: 'from-yellow-500 to-orange-600',
    duration: '5-10 min',
    difficulty: 'All levels',
    component: AnalyticsDashboard
  },
  {
    id: 'social',
    title: 'Social Learning',
    description: 'Connect with other learners',
    icon: iconMap.social,
    color: 'from-cyan-500 to-blue-600',
    duration: '10-60 min',
    difficulty: 'All levels',
    component: SocialHub
  },
  {
    id: 'videos',
    title: 'Video Lessons',
    description: 'Learn with native speaker videos',
    icon: iconMap.videos,
    color: 'from-red-500 to-pink-600',
    duration: '15-45 min',
    difficulty: 'All levels',
    component: VideoLessons
  },
  {
    id: 'marketplace',
    title: 'Content Marketplace',
    description: 'Purchase premium learning content',
    icon: iconMap.marketplace,
    color: 'from-yellow-500 to-orange-600',
    duration: '5-30 min',
    difficulty: 'All levels',
    component: ContentMarketplace
  },
  {
    id: 'phonetics',
    title: 'Phonetic Training',
    description: 'Master pronunciation with AI analysis',
    icon: iconMap.phonetics,
    color: 'from-purple-500 to-indigo-600',
    duration: '10-30 min',
    difficulty: 'All levels',
    component: PhoneticTrainer
  },
  {
    id: 'tutoring',
    title: 'Live Tutoring',
    description: '1-on-1 sessions with expert tutors',
    icon: iconMap.tutoring,
    color: 'from-green-500 to-teal-600',
    duration: '30-90 min',
    difficulty: 'All levels',
    component: TutoringScheduler
  },
  {
    id: 'gestures',
    title: 'Gesture Controls',
    description: 'Touch and gesture interactions',
    icon: iconMap.gestures,
    color: 'from-blue-500 to-cyan-600',
    duration: '5-15 min',
    difficulty: 'All levels',
    component: () => (
      <GestureControls>
        <div className="p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Gesture Learning Demo</h3>
          <p className="text-muted-foreground mb-6">
            Try swiping, pinching, and tapping to interact with this content
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h4 className="font-semibold mb-2">Swipe Left/Right</h4>
              <p className="text-sm text-muted-foreground">Navigate between items</p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold mb-2">Double Tap</h4>
              <p className="text-sm text-muted-foreground">Reveal information</p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold mb-2">Pinch to Zoom</h4>
              <p className="text-sm text-muted-foreground">Zoom in/out</p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold mb-2">Long Press</h4>
              <p className="text-sm text-muted-foreground">Show options menu</p>
            </Card>
          </div>
        </div>
      </GestureControls>
    )
  }
];

export default function LearnPage() {
  const [currentMode, setCurrentMode] = useState<LearningMode>('overview');
  const { user } = useAuthStore();

  if (currentMode !== 'overview') {
    const mode = learningModes.find(m => m.id === currentMode);
    if (mode) {
      return (
        <div className="min-h-screen bg-background">
          <Header />
          
          <main className="container mx-auto px-4 py-8">
            <div className="mb-6">
              <Button 
                variant="outline" 
                onClick={() => setCurrentMode('overview')}
                className="mb-4"
              >
                ← Back to Learning Modes
              </Button>
              
              <div className="flex items-center space-x-3 mb-2">
                <div className={`h-8 w-8 rounded-lg bg-gradient-to-r ${mode.color} flex items-center justify-center`}>
                  {(() => {
                    const IconComponent = iconMap[mode.id as keyof typeof iconMap] || BookOpen;
                    return <IconComponent className="h-4 w-4 text-white" />;
                  })()}
                </div>
                <h1 className="text-3xl font-bold">{mode.title}</h1>
              </div>
              <p className="text-muted-foreground">{mode.description}</p>
            </div>

            <mode.component />
          </main>
        </div>
      );
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-16 md:pt-0 pb-20 md:pb-8">
        {/* Welcome Section */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 md:mb-4">
            Ready to learn, {user?.username}? 🚀
          </h1>
          <p className="text-lg text-muted-foreground mb-4 md:mb-6">
            Choose your learning mode and continue your language journey
          </p>
          
          {/* Daily Goal Progress */}
          {user && (
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-none mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">Daily Goal Progress</h3>
                    <p className="text-muted-foreground">
                      {user.profile.dailyProgress?.xpEarned || 0} / {user.profile.dailyGoal} XP
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {Math.round(((user.profile.dailyProgress?.xpEarned || 0) / user.profile.dailyGoal) * 100)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Complete</div>
                  </div>
                </div>
                
                <div className="w-full bg-secondary rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(((user.profile.dailyProgress?.xpEarned || 0) / user.profile.dailyGoal) * 100, 100)}%` 
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Award className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <div className="text-2xl font-bold">{user?.profile.streak || 0}</div>
              <div className="text-muted-foreground">Day Streak</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <div className="text-2xl font-bold">{user?.profile.dailyProgress?.lessonsCompleted || 0}</div>
              <div className="text-muted-foreground">Lessons Today</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Brain className="h-12 w-12 text-purple-500 mx-auto mb-4" />
              <div className="text-2xl font-bold">{user?.profile.totalXP || 0}</div>
              <div className="text-muted-foreground">Total XP</div>
            </CardContent>
          </Card>
        </div>

          {/* Learning Modes Grid */}
          <div className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">
              Choose Your Learning Mode
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {learningModes.map((mode) => {
              return (
              <Card
                key={mode.id}
                className="hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-primary/20"
                onClick={() => setCurrentMode(mode.id as LearningMode)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`h-12 w-12 rounded-lg bg-gradient-to-r ${mode.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        {(() => {
                          const IconComponent = iconMap[mode.id as keyof typeof iconMap] || BookOpen;
                          return <IconComponent className="h-6 w-6 text-white" />;
                        })()}
                      </div>
                      <div>
                        <CardTitle className="text-xl">{mode.title}</CardTitle>
                        <CardDescription className="text-base">
                          {mode.description}
                        </CardDescription>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{mode.duration}</span>
                    </div>
                    <span>{mode.difficulty}</span>
                  </div>

                  <Button className="w-full mt-4 group-hover:bg-primary/90" size="lg">
                    <Play className="h-4 w-4 mr-2" />
                    Start Learning
                  </Button>
                </CardContent>
              </Card>
            );
            })}
            </div>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Continue Where You Left Off</CardTitle>
              <CardDescription>Pick up from your recent learning sessions</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="p-4 hover:bg-accent/50 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-3">
                    <Brain className="h-8 w-8 text-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">Spanish Vocabulary - Food</h4>
                      <p className="text-sm text-muted-foreground">8/20 cards reviewed</p>
                    </div>
                    <Button variant="outline" size="sm" className="flex-shrink-0">Continue</Button>
                  </div>
                </Card>

                <Card className="p-4 hover:bg-accent/50 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-3">
                    <Target className="h-8 w-8 text-green-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">Grammar Quiz - Present Tense</h4>
                      <p className="text-sm text-muted-foreground">3/5 questions completed</p>
                    </div>
                    <Button variant="outline" size="sm" className="flex-shrink-0">Continue</Button>
                  </div>
                </Card>

                <Card className="p-4 hover:bg-accent/50 cursor-pointer transition-colors md:col-span-2 lg:col-span-1">
                  <div className="flex items-center space-x-3">
                    <Mic className="h-8 w-8 text-red-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">Pronunciation Practice</h4>
                      <p className="text-sm text-muted-foreground">Basic greetings - 75% accuracy</p>
                    </div>
                    <Button variant="outline" size="sm" className="flex-shrink-0">Continue</Button>
                  </div>
                </Card>
              </div>
            </CardContent>
          </Card>
      </main>
    </div>
  );
}
