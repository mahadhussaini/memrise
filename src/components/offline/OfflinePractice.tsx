'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
// import { useLearningStore } from '@/store/learningStore';
import { Flashcard } from '@/types';
import { 
  WifiOff, 
  Download, 
  Check, 
  Brain, 
  Zap,
  Cloud,
  HardDrive
} from 'lucide-react';

export function OfflinePractice() {
  const [isOnline, setIsOnline] = useState(true);
  const [downloadedCards, setDownloadedCards] = useState<Flashcard[]>([]);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // const { flashcards } = useLearningStore();

  useEffect(() => {
    // Monitor online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check initial status
    setIsOnline(navigator.onLine);

    // Load cached flashcards from localStorage
    const cached = localStorage.getItem('offline-flashcards');
    if (cached) {
      setDownloadedCards(JSON.parse(cached));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const downloadForOffline = async () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    // Simulate download progress
    const mockCards = [
      { id: '1', front: 'Hello', back: 'Hola', language: 'es', category: 'greetings', difficulty: 1, correctCount: 0, incorrectCount: 0 },
      { id: '2', front: 'Thank you', back: 'Gracias', language: 'es', category: 'greetings', difficulty: 1, correctCount: 0, incorrectCount: 0 },
      { id: '3', front: 'Goodbye', back: 'Adiós', language: 'es', category: 'greetings', difficulty: 1, correctCount: 0, incorrectCount: 0 },
      { id: '4', front: 'Please', back: 'Por favor', language: 'es', category: 'greetings', difficulty: 1, correctCount: 0, incorrectCount: 0 },
      { id: '5', front: 'Excuse me', back: 'Disculpe', language: 'es', category: 'greetings', difficulty: 2, correctCount: 0, incorrectCount: 0 },
    ] as Flashcard[];

    for (let i = 0; i <= 100; i += 10) {
      setDownloadProgress(i);
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Cache in localStorage
    localStorage.setItem('offline-flashcards', JSON.stringify(mockCards));
    setDownloadedCards(mockCards);
    setIsDownloading(false);
  };

  const clearOfflineData = () => {
    localStorage.removeItem('offline-flashcards');
    setDownloadedCards([]);
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className={`border-2 ${isOnline ? 'border-green-200 bg-green-50 dark:bg-green-950/20' : 'border-red-200 bg-red-50 dark:bg-red-950/20'}`}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            {isOnline ? (
              <>
                <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                <span className="font-medium text-green-700 dark:text-green-300">Connected</span>
                <Cloud className="h-4 w-4 text-green-600" />
              </>
            ) : (
              <>
                <WifiOff className="h-5 w-5 text-red-600" />
                <span className="font-medium text-red-700 dark:text-red-300">Offline Mode</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Offline Download Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <HardDrive className="h-5 w-5 mr-2" />
            Offline Learning
          </CardTitle>
          <CardDescription>
            Download content to continue learning without an internet connection
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {downloadedCards.length === 0 ? (
            <div className="text-center py-8">
              <Download className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold mb-2">No offline content yet</h3>
              <p className="text-muted-foreground mb-4">
                Download flashcards and lessons to practice while offline
              </p>
              
              {isDownloading ? (
                <div className="space-y-3">
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${downloadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Downloading... {downloadProgress}%
                  </p>
                </div>
              ) : (
                <Button onClick={downloadForOffline} disabled={!isOnline}>
                  <Download className="h-4 w-4 mr-2" />
                  Download for Offline Use
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-600" />
                  <div>
                    <h4 className="font-medium">Spanish Flashcards</h4>
                    <p className="text-sm text-muted-foreground">
                      {downloadedCards.length} cards available offline
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={clearOfflineData}
                  >
                    Clear
                  </Button>
                  <Button size="sm">
                    <Brain className="h-4 w-4 mr-2" />
                    Practice
                  </Button>
                </div>
              </div>

              {!isOnline && (
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
                      <Zap className="h-4 w-4" />
                      <span className="font-medium">
                        You&apos;re offline! Using downloaded content.
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Storage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Storage Information</CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">{downloadedCards.length}</div>
              <div className="text-sm text-muted-foreground">Flashcards</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {Math.round(downloadedCards.length * 0.5)}KB
              </div>
              <div className="text-sm text-muted-foreground">Storage Used</div>
            </div>
            
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">∞</div>
              <div className="text-sm text-muted-foreground">Available Space</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offline Features */}
      <Card>
        <CardHeader>
          <CardTitle>What works offline?</CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">✅ Available Offline</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Downloaded flashcards</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Progress tracking</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Local quiz practice</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Vocabulary review</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium text-red-600">❌ Requires Internet</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <WifiOff className="h-4 w-4 text-red-600" />
                  <span>Real-time chat</span>
                </li>
                <li className="flex items-center space-x-2">
                  <WifiOff className="h-4 w-4 text-red-600" />
                  <span>Live translation</span>
                </li>
                <li className="flex items-center space-x-2">
                  <WifiOff className="h-4 w-4 text-red-600" />
                  <span>Voice recognition</span>
                </li>
                <li className="flex items-center space-x-2">
                  <WifiOff className="h-4 w-4 text-red-600" />
                  <span>Leaderboard updates</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
