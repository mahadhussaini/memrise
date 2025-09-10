'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import {
  Clock,
  Target,
  Award,
  Brain,
  Zap,
  MessageCircle,
  Mic,
  BookOpen,
  Eye,
  BarChart3,
  PieChart,
  Activity,
  Star,
  Flame,
  ChevronUp,
  ChevronDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface LearningMetrics {
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  totalStudyTime: number; // in minutes
  lessonsCompleted: number;
  quizzesCompleted: number;
  flashcardsReviewed: number;
  chatMessages: number;
  voicePracticeMinutes: number;
  averageAccuracy: number;
  vocabularyLearned: number;
  grammarPointsMastered: number;
  lastWeekXP: number;
  lastWeekStudyTime: number;
  weakAreas: string[];
  strongAreas: string[];
  dailyGoalAchievement: number;
  weeklyGoalAchievement: number;
}

interface TimeSeriesData {
  date: string;
  xp: number;
  studyTime: number;
  accuracy: number;
  lessons: number;
}

interface SkillBreakdown {
  skill: string;
  level: number;
  progress: number;
  recentImprovement: number;
  color: string;
}

export function AnalyticsDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [showDetailedView, setShowDetailedView] = useState(false);

  const { totalXP, streak } = useLearningStore();

  // Mock analytics data - in a real app, this would come from your analytics service
  const metrics: LearningMetrics = {
    totalXP: totalXP || 2850,
    currentStreak: streak || 12,
    longestStreak: 28,
    totalStudyTime: 1420, // 23.7 hours
    lessonsCompleted: 47,
    quizzesCompleted: 23,
    flashcardsReviewed: 312,
    chatMessages: 189,
    voicePracticeMinutes: 145,
    averageAccuracy: 87,
    vocabularyLearned: 156,
    grammarPointsMastered: 12,
    lastWeekXP: 420,
    lastWeekStudyTime: 185,
    weakAreas: ['Subjunctive Mood', 'Irregular Verbs', 'Pronunciation'],
    strongAreas: ['Basic Vocabulary', 'Present Tense', 'Greetings'],
    dailyGoalAchievement: 85,
    weeklyGoalAchievement: 92
  };

  const timeSeriesData: TimeSeriesData[] = [
    { date: '2024-01-01', xp: 120, studyTime: 25, accuracy: 85, lessons: 2 },
    { date: '2024-01-02', xp: 180, studyTime: 35, accuracy: 88, lessons: 3 },
    { date: '2024-01-03', xp: 95, studyTime: 20, accuracy: 82, lessons: 1 },
    { date: '2024-01-04', xp: 220, studyTime: 45, accuracy: 91, lessons: 4 },
    { date: '2024-01-05', xp: 160, studyTime: 30, accuracy: 89, lessons: 2 },
    { date: '2024-01-06', xp: 200, studyTime: 40, accuracy: 93, lessons: 3 },
    { date: '2024-01-07', xp: 140, studyTime: 28, accuracy: 87, lessons: 2 }
  ];

  const skillBreakdown: SkillBreakdown[] = [
    { skill: 'Speaking', level: 3, progress: 75, recentImprovement: 12, color: 'from-red-500 to-pink-500' },
    { skill: 'Listening', level: 4, progress: 60, recentImprovement: 8, color: 'from-blue-500 to-cyan-500' },
    { skill: 'Reading', level: 3, progress: 85, recentImprovement: 15, color: 'from-green-500 to-emerald-500' },
    { skill: 'Writing', level: 2, progress: 45, recentImprovement: -3, color: 'from-purple-500 to-violet-500' },
    { skill: 'Grammar', level: 3, progress: 70, recentImprovement: 20, color: 'from-orange-500 to-yellow-500' },
    { skill: 'Vocabulary', level: 4, progress: 80, recentImprovement: 10, color: 'from-indigo-500 to-blue-500' }
  ];

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    const isPositive = change > 0;
    return {
      percentage: Math.abs(change),
      isPositive,
      icon: isPositive ? ArrowUp : ArrowDown,
      color: isPositive ? 'text-green-600' : 'text-red-600'
    } as const;
  };

  const StatCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    change, 
    color = 'text-primary' 
  }: {
    title: string;
    value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  change?: { percentage: number; isPositive: boolean; icon: React.ComponentType<{ className?: string }>; color: string };
  color?: string;
  }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div className="flex flex-col items-end">
            <Icon className={`h-8 w-8 ${color}`} />
            {change && (
              <div className={`flex items-center text-xs mt-2 ${change.color}`}>
                <change.icon className="h-3 w-3 mr-1" />
                <span>{change.percentage.toFixed(1)}%</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-4 mb-4">
            <Image
              src="/logo.svg"
              alt="Memrise Logo"
              width={160}
              height={40}
              className="h-10 w-auto opacity-80"
            />
            <h1 className="text-3xl font-bold">Analytics</h1>
          </div>
          <p className="text-muted-foreground">
            Track your progress and discover insights about your learning journey
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button
            variant={selectedPeriod === 'week' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('week')}
          >
            Week
          </Button>
          <Button
            variant={selectedPeriod === 'month' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('month')}
          >
            Month
          </Button>
          <Button
            variant={selectedPeriod === 'year' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('year')}
          >
            Year
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total XP"
          value={metrics.totalXP.toLocaleString()}
          icon={Zap}
          color="text-yellow-600"
          change={getChangeIndicator(metrics.totalXP, metrics.totalXP - metrics.lastWeekXP)}
        />
        
        <StatCard
          title="Current Streak"
          value={`${metrics.currentStreak} days`}
          subtitle={`Best: ${metrics.longestStreak} days`}
          icon={Flame}
          color="text-orange-600"
        />
        
        <StatCard
          title="Study Time"
          value={`${Math.floor(metrics.totalStudyTime / 60)}h ${metrics.totalStudyTime % 60}m`}
          subtitle="This week"
          icon={Clock}
          color="text-blue-600"
          change={getChangeIndicator(metrics.totalStudyTime, metrics.totalStudyTime - metrics.lastWeekStudyTime)}
        />
        
        <StatCard
          title="Average Accuracy"
          value={`${metrics.averageAccuracy}%`}
          icon={Target}
          color="text-green-600"
        />
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Learning Activity
            </CardTitle>
            <CardDescription>Your daily learning pattern over the last week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {timeSeriesData.map((day, index) => (
                <div key={day.date} className="flex items-center space-x-4">
                  <div className="text-sm font-medium w-16">
                    Day {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>{day.xp} XP</span>
                      <span>{day.studyTime}m</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                        style={{ width: `${(day.xp / 250) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground w-12">
                    {day.accuracy}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="h-5 w-5 mr-2" />
              Skill Breakdown
            </CardTitle>
            <CardDescription>Your proficiency across different skills</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {skillBreakdown.map((skill) => (
                <div key={skill.skill}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{skill.skill}</span>
                      <span className="text-sm text-muted-foreground">Level {skill.level}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-sm">{skill.progress}%</span>
                      {skill.recentImprovement !== 0 && (
                        <span className={`text-xs ${skill.recentImprovement > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {skill.recentImprovement > 0 ? '+' : ''}{skill.recentImprovement}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`bg-gradient-to-r ${skill.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${skill.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Detailed Metrics
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetailedView(!showDetailedView)}
            >
              {showDetailedView ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {showDetailedView ? 'Less' : 'More'} Details
            </Button>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">{metrics.lessonsCompleted}</div>
              <div className="text-sm text-muted-foreground">Lessons</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Target className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">{metrics.quizzesCompleted}</div>
              <div className="text-sm text-muted-foreground">Quizzes</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Brain className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold">{metrics.flashcardsReviewed}</div>
              <div className="text-sm text-muted-foreground">Flashcards</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 text-cyan-600" />
              <div className="text-2xl font-bold">{metrics.chatMessages}</div>
              <div className="text-sm text-muted-foreground">Messages</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Mic className="h-8 w-8 mx-auto mb-2 text-red-600" />
              <div className="text-2xl font-bold">{metrics.voicePracticeMinutes}</div>
              <div className="text-sm text-muted-foreground">Voice Min</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Star className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
              <div className="text-2xl font-bold">{metrics.vocabularyLearned}</div>
              <div className="text-sm text-muted-foreground">Words</div>
            </div>
          </div>

          {showDetailedView && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-6"
            >
              {/* Goal Achievement */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Daily Goal Achievement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-green-600 mb-2">
                        {metrics.dailyGoalAchievement}%
                      </div>
                      <div className="w-full bg-secondary rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full"
                          style={{ width: `${metrics.dailyGoalAchievement}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Weekly Goal Achievement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-blue-600 mb-2">
                        {metrics.weeklyGoalAchievement}%
                      </div>
                      <div className="w-full bg-secondary rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full"
                          style={{ width: `${metrics.weeklyGoalAchievement}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Strengths and Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-600">Strong Areas</CardTitle>
                    <CardDescription>Areas where you excel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {metrics.strongAreas.map((area, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-green-50 dark:bg-green-950/20 rounded-lg">
                          <Award className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{area}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-orange-600">Areas for Improvement</CardTitle>
                    <CardDescription>Focus on these to improve faster</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {metrics.weakAreas.map((area, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                          <Target className="h-4 w-4 text-orange-600" />
                          <span className="text-sm">{area}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Insights and Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="h-5 w-5 mr-2" />
            Learning Insights
          </CardTitle>
          <CardDescription>Personalized recommendations based on your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                🎯 Focus Area
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Your listening skills are progressing well. Consider more advanced audio content.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                📈 Trending Up
              </h4>
              <p className="text-sm text-green-700 dark:text-green-300">
                Your consistency has improved 40% this month. Keep up the great work!
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                💡 Tip
              </h4>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                Try voice practice sessions to improve your speaking confidence.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
