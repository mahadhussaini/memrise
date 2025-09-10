'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { LeaderboardEntry } from '@/types';
import {
  Trophy,
  Medal,
  Award,
  Crown,
  TrendingUp,
  Calendar,
  Zap,
  Users
} from 'lucide-react';

interface LeaderboardProps {
  type?: 'daily' | 'weekly' | 'monthly' | 'all-time';
  language?: string;
}

export function Leaderboard({ type = 'weekly', language = 'all' }: LeaderboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'all-time'>(type);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);

  const { user } = useAuthStore();

  // Mock leaderboard data - moved outside component to avoid dependency issues
  const mockLeaderboardData = useMemo(() => ({
    daily: [
      { userId: '1', username: 'LanguageMaster', avatar: '', score: 850, rank: 1, streak: 45 },
      { userId: '2', username: 'SpanishPro', avatar: '', score: 720, rank: 2, streak: 28 },
      { userId: '3', username: 'FrenchFanatic', avatar: '', score: 680, rank: 3, streak: 33 },
      { userId: '4', username: 'GermanGuru', avatar: '', score: 650, rank: 4, streak: 19 },
      { userId: '5', username: 'PolyglotPrime', avatar: '', score: 620, rank: 5, streak: 22 },
      { userId: '6', username: 'VocabViper', avatar: '', score: 580, rank: 6, streak: 15 },
      { userId: '7', username: 'GrammarGod', avatar: '', score: 550, rank: 7, streak: 31 },
      { userId: '8', username: 'ChatChampion', avatar: '', score: 520, rank: 8, streak: 12 },
      { userId: '9', username: 'PronunPro', avatar: '', score: 490, rank: 9, streak: 18 },
      { userId: '10', username: 'FlashcardFan', avatar: '', score: 460, rank: 10, streak: 25 },
    ],
    weekly: [
      { userId: '1', username: 'LanguageMaster', avatar: '', score: 5850, rank: 1, streak: 45 },
      { userId: '2', username: 'SpanishPro', avatar: '', score: 4720, rank: 2, streak: 28 },
      { userId: '3', username: 'FrenchFanatic', avatar: '', score: 4180, rank: 3, streak: 33 },
      { userId: '4', username: 'GermanGuru', avatar: '', score: 3950, rank: 4, streak: 19 },
      { userId: '5', username: 'PolyglotPrime', avatar: '', score: 3620, rank: 5, streak: 22 },
      { userId: '6', username: 'VocabViper', avatar: '', score: 3380, rank: 6, streak: 15 },
      { userId: '7', username: 'GrammarGod', avatar: '', score: 3150, rank: 7, streak: 31 },
      { userId: '8', username: 'ChatChampion', avatar: '', score: 2920, rank: 8, streak: 12 },
      { userId: '9', username: 'PronunPro', avatar: '', score: 2690, rank: 9, streak: 18 },
      { userId: '10', username: 'FlashcardFan', avatar: '', score: 2460, rank: 10, streak: 25 },
    ],
    monthly: [
      { userId: '1', username: 'LanguageMaster', avatar: '', score: 25850, rank: 1, streak: 45 },
      { userId: '2', username: 'SpanishPro', avatar: '', score: 22720, rank: 2, streak: 28 },
      { userId: '3', username: 'FrenchFanatic', avatar: '', score: 21180, rank: 3, streak: 33 },
      { userId: '4', username: 'GermanGuru', avatar: '', score: 19950, rank: 4, streak: 19 },
      { userId: '5', username: 'PolyglotPrime', avatar: '', score: 18620, rank: 5, streak: 22 },
      { userId: '6', username: 'VocabViper', avatar: '', score: 17380, rank: 6, streak: 15 },
      { userId: '7', username: 'GrammarGod', avatar: '', score: 16150, rank: 7, streak: 31 },
      { userId: '8', username: 'ChatChampion', avatar: '', score: 14920, rank: 8, streak: 12 },
      { userId: '9', username: 'PronunPro', avatar: '', score: 13690, rank: 9, streak: 18 },
      { userId: '10', username: 'FlashcardFan', avatar: '', score: 12460, rank: 10, streak: 25 },
    ],
    'all-time': [
      { userId: '1', username: 'LanguageMaster', avatar: '', score: 125850, rank: 1, streak: 45 },
      { userId: '2', username: 'SpanishPro', avatar: '', score: 98720, rank: 2, streak: 28 },
      { userId: '3', username: 'FrenchFanatic', avatar: '', score: 87180, rank: 3, streak: 33 },
      { userId: '4', username: 'GermanGuru', avatar: '', score: 76950, rank: 4, streak: 19 },
      { userId: '5', username: 'PolyglotPrime', avatar: '', score: 68620, rank: 5, streak: 22 },
      { userId: '6', username: 'VocabViper', avatar: '', score: 61380, rank: 6, streak: 15 },
      { userId: '7', username: 'GrammarGod', avatar: '', score: 55150, rank: 7, streak: 31 },
      { userId: '8', username: 'ChatChampion', avatar: '', score: 49920, rank: 8, streak: 12 },
      { userId: '9', username: 'PronunPro', avatar: '', score: 45690, rank: 9, streak: 18 },
      { userId: '10', username: 'FlashcardFan', avatar: '', score: 42460, rank: 10, streak: 25 },
    ]
  }), []);

  useEffect(() => {
    // Load leaderboard data based on selected period and language
    const data = mockLeaderboardData[selectedPeriod] || [];
    setLeaderboardData(data);

    // Find user's rank
    if (user) {
      // Add current user to leaderboard if not in top 10
      const userEntry = data.find(entry => entry.userId === user.id);
      if (userEntry) {
        setUserRank(userEntry.rank);
      } else {
        // User is not in top 10, assign a mock rank
        setUserRank(Math.floor(Math.random() * 500) + 11);
      }
    }
  }, [selectedPeriod, selectedLanguage, user, mockLeaderboardData]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Award className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
  };

  const getRankBackground = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-yellow-200';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-950/20 dark:to-slate-950/20 border-gray-200';
    if (rank === 3) return 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200';
    return 'bg-card border-border';
  };

  const periods = [
    { key: 'daily', label: 'Today', icon: Calendar },
    { key: 'weekly', label: 'This Week', icon: TrendingUp },
    { key: 'monthly', label: 'This Month', icon: Users },
    { key: 'all-time', label: 'All Time', icon: Trophy },
  ];

  const languages = [
    { code: 'all', name: 'All Languages', flag: '🌍' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Trophy className="h-8 w-8 text-yellow-500 mr-3" />
            Leaderboard
          </h1>
          <p className="text-muted-foreground">
            See how you rank against other language learners
          </p>
        </div>
        
        {userRank && (
          <Card className="bg-primary/10 border-primary/20">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Your Rank</div>
                <div className="text-2xl font-bold text-primary">#{userRank}</div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Time Period</label>
              <div className="flex flex-wrap gap-2">
                {periods.map(period => (
                  <Button
                    key={period.key}
                    variant={selectedPeriod === period.key ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPeriod(period.key as 'daily' | 'weekly' | 'monthly' | 'all-time')}
                    className="flex items-center"
                  >
                    <period.icon className="h-4 w-4 mr-2" />
                    {period.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Top Performers
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          {leaderboardData.map((entry) => (
            <Card 
              key={entry.userId}
              className={`transition-all hover:shadow-md ${getRankBackground(entry.rank)}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Rank */}
                    <div className="flex items-center justify-center w-12 h-12">
                      {getRankIcon(entry.rank)}
                    </div>

                    {/* Avatar */}
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {entry.username[0].toUpperCase()}
                    </div>

                    {/* User Info */}
                    <div>
                      <h3 className="font-semibold text-lg">{entry.username}</h3>
                      <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <Zap className="h-4 w-4 mr-1" />
                          <span>{entry.score.toLocaleString()} XP</span>
                        </div>
                        <div className="flex items-center">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span>{entry.streak} day streak</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {entry.score.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">XP</div>
                  </div>
                </div>

                {/* Special effects for top 3 */}
                {entry.rank <= 3 && (
                  <div className="mt-3 pt-3 border-t border-current/10">
                    <div className="flex items-center justify-center space-x-2">
                      {entry.rank === 1 && (
                        <>
                          <Crown className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm text-yellow-700 dark:text-yellow-300 font-medium">
                            👑 Current Champion
                          </span>
                        </>
                      )}
                      {entry.rank === 2 && (
                        <>
                          <Medal className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                            🥈 Silver Medalist
                          </span>
                        </>
                      )}
                      {entry.rank === 3 && (
                        <>
                          <Award className="h-4 w-4 text-amber-600" />
                          <span className="text-sm text-amber-700 dark:text-amber-300 font-medium">
                            🥉 Bronze Medalist
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      {/* User's Position (if not in top 10) */}
      {user && userRank && userRank > 10 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-12 h-12">
                  <span className="text-lg font-bold text-primary">#{userRank}</span>
                </div>

                <div className="h-12 w-12 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center text-white font-bold">
                  {user.username[0].toUpperCase()}
                </div>

                <div>
                  <h3 className="font-semibold text-lg">{user.username}</h3>
                  <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Zap className="h-4 w-4 mr-1" />
                      <span>{user.profile.totalXP.toLocaleString()} XP</span>
                    </div>
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span>{user.profile.streak} day streak</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-2xl font-bold text-primary">
                  {user.profile.totalXP.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">XP</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
