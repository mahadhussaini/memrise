'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { AuthModal } from '@/components/auth/AuthModal';
import {
  Play,
  MessageCircle,
  Mic,
  BookOpen,
  Users,
  Trophy,
  Zap,
  Globe,
  Star
} from 'lucide-react';

export default function Home() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();

  const features = [
    {
      icon: MessageCircle,
      title: "Real-time Chat",
      description: "Practice with native speakers and learners worldwide with instant translation"
    },
    {
      icon: Mic,
      title: "Voice Practice",
      description: "Improve pronunciation with AI-powered speech recognition and feedback"
    },
    {
      icon: BookOpen,
      title: "Interactive Lessons",
      description: "Flashcards, quizzes, and role-play scenarios adapted to your level"
    },
    {
      icon: Users,
      title: "Community Learning",
      description: "Join language rooms and practice with peers in real-time"
    },
    {
      icon: Trophy,
      title: "Gamification",
      description: "Earn XP, maintain streaks, and compete on leaderboards"
    },
    {
      icon: Zap,
      title: "AI-Powered",
      description: "Smart grammar corrections and personalized learning recommendations"
    }
  ];

  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user.username}! 👋
            </h1>
            <p className="text-muted-foreground">
              Continue your language learning journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Zap className="h-5 w-5 text-yellow-500 mr-2" />
                  Daily Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>XP Today</span>
                      <span>{user.profile.dailyProgress?.xpEarned || 0} / {user.profile.dailyGoal}</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min((user.profile.dailyProgress?.xpEarned || 0) / user.profile.dailyGoal * 100, 100)}%`
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Streak: {user.profile.streak} days</span>
                    <span>Total XP: {user.profile.totalXP}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Play className="h-4 w-4 mr-2" />
                  Continue Lesson
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Join Chat Room
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Mic className="h-4 w-4 mr-2" />
                  Practice Speaking
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Learning</span>
                    <span className="text-sm font-medium">
                      {user.profile.learningLanguages.map((lang) => '🌍').join(' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Level</span>
                    <span className="text-sm font-medium capitalize">{user.profile.currentLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Badges</span>
                    <span className="text-sm font-medium">{user.profile.badges.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent">
              Learn Languages Together
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join millions of learners in real-time conversations, practice pronunciation with AI,
              and master new languages through interactive lessons and community support.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button size="lg" className="text-lg px-8 py-6" onClick={() => setIsAuthModalOpen(true)}>
                <Play className="mr-2 h-5 w-5" />
                Start Learning Free
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <Globe className="mr-2 h-5 w-5" />
                Explore Languages
              </Button>
            </div>

            {/* Social Proof */}
            <div className="flex items-center justify-center space-x-8 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Star className="h-4 w-4 text-yellow-500 mr-1" />
                <span>4.8/5 from 50K+ users</span>
              </div>
              <div>✓ 100% Free to start</div>
              <div>✓ No credit card required</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose Memrise?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Experience the most effective way to learn languages through real-time interaction,
              AI-powered feedback, and a supportive global community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}