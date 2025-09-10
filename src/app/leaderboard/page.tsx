'use client';

import { Header } from '@/components/layout/Header';
import { Leaderboard } from '@/components/gamification/Leaderboard';

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Leaderboard />
      </main>
    </div>
  );
}
