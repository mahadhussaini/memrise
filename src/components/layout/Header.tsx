'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { useSocket } from '@/providers/SocketProvider';
import { AuthModal } from '@/components/auth/AuthModal';
import { ProfileModal } from '@/components/profile/ProfileModal';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Moon, 
  Sun, 
  User, 
  Settings, 
  LogOut, 
  MessageCircle, 
  BookOpen, 
  Trophy
} from 'lucide-react';
import { getLanguageFlag } from '@/lib/utils';

export function Header() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const { setTheme, effectiveTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { isConnected, isUsingMock } = useSocket();

  const toggleTheme = () => {
    if (mounted) {
      setTheme(effectiveTheme === 'dark' ? 'light' : 'dark');
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-2">
            <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <Image
                src="/logo.svg"
                alt="Memrise Logo"
                width={32}
                height={32}
                className="h-8 w-auto"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </Link>
          </div>

          {/* Navigation - Mobile & Desktop */}
          {isAuthenticated && (
            <>
              {/* Mobile Navigation - Bottom */}
              <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border md:hidden z-50">
                <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
                  <a href="/learn" className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-muted/50 transition-colors min-w-0 flex-1">
                    <BookOpen className="h-5 w-5" />
                    <span className="text-xs font-medium">Learn</span>
                  </a>
                  <a href="/chat" className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-muted/50 transition-colors min-w-0 flex-1">
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-xs font-medium">Chat</span>
                  </a>
                  <a href="/leaderboard" className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-muted/50 transition-colors min-w-0 flex-1">
                    <Trophy className="h-5 w-5" />
                    <span className="text-xs font-medium">Rank</span>
                  </a>
                </div>
              </nav>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center space-x-1">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/learn">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Learn
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/chat">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Chat
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/leaderboard">
                  <Trophy className="h-4 w-4 mr-2" />
                  Leaderboard
                </Link>
              </Button>
              </nav>
            </>
          )}


          {/* User Actions */}
          <div className="flex items-center space-x-2">
            {/* Connection Status */}
          {mounted && (
            <div className="hidden md:flex items-center space-x-2 mr-4">
              <div className={`h-2 w-2 rounded-full ${
                isConnected ? (isUsingMock ? 'bg-yellow-500' : 'bg-green-500') : 'bg-red-500'
              }`} />
              <span className="text-xs text-muted-foreground">
                {isConnected
                  ? (isUsingMock ? 'Demo Mode' : 'Connected')
                  : 'Offline'
                }
              </span>
            </div>
          )}

          {/* Theme Toggle */}
            <Button variant="ghost" size="sm" onClick={toggleTheme}>
              {effectiveTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {isAuthenticated && user ? (
              /* User Menu */
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {user.username[0].toUpperCase()}
                  </div>
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-sm font-medium">{user.username}</span>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-muted-foreground">
                        {getLanguageFlag(user.profile.nativeLanguage)} → {user.profile.learningLanguages.map(lang => getLanguageFlag(lang)).join(' ')}
                      </span>
                    </div>
                  </div>
                </Button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-card border border-border">
                    <div className="py-1">
                      <div className="px-4 py-2 border-b border-border">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center text-white font-medium">
                            {user.username[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{user.username}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                            <div className="flex items-center mt-1">
                              <Trophy className="h-3 w-3 text-yellow-500 mr-1" />
                              <span className="text-xs text-muted-foreground">{user.profile.totalXP} XP</span>
                              <span className="mx-1 text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground">{user.profile.streak} day streak</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setIsProfileModalOpen(true);
                          setIsUserMenuOpen(false);
                        }}
                        className="flex w-full items-center px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        <User className="h-4 w-4 mr-3" />
                        Profile
                      </button>
                      
                      <button className="flex w-full items-center px-4 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground">
                        <Settings className="h-4 w-4 mr-3" />
                        Settings
                      </button>
                      
                      <div className="border-t border-border my-1"></div>
                      
                      <button 
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-2 text-sm text-destructive hover:bg-destructive/10"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Auth Buttons */
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsAuthModalOpen(true)}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar - if user is logged in */}
        {isAuthenticated && user && (
          <div className="h-1 bg-secondary">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-300"
              style={{ 
                width: `${Math.min((user.profile.dailyProgress?.xpEarned || 0) / user.profile.dailyGoal * 100, 100)}%` 
              }}
            />
          </div>
        )}
      </header>

      {/* Click outside to close user menu */}
      {isUserMenuOpen && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />

      {/* Profile Modal */}
      <ProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
      />
    </>
  );
}
