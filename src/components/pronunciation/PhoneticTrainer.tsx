'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import { calculateXP } from '@/lib/utils';
import {
  Mic,
  MicOff,
  Play,
  Eye,
  EyeOff,
  CheckCircle,
  Waves
} from 'lucide-react';

export function PhoneticTrainer() {
  const [selectedLanguage, setSelectedLanguage] = useState('es');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [currentPhoneme] = useState({
    phoneme: '/r/',
    ipa: '[r̝]',
    example: 'carro',
    description: 'Spanish rolled R',
    difficulty: 'hard'
  });
  const [isRecording, setIsRecording] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState({
    phoneme: '/r/',
    accuracy: 75,
    feedback: ['Good attempt!', 'Try rolling your tongue more']
  });
  const [showVisualGuide, setShowVisualGuide] = useState(true);

  const { addXP } = useLearningStore();

  const languages = [
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' }
  ];


  const startRecording = () => {
    setIsRecording(true);
    // Mock recording start
    setTimeout(() => {
      setIsRecording(false);
      setCurrentAttempt({
        phoneme: currentPhoneme.phoneme,
        accuracy: Math.floor(Math.random() * 30) + 60,
        feedback: ['Good attempt!', 'Keep practicing this sound']
      });
      setShowAnalysis(true);
      addXP(calculateXP('voice_practice'));
    }, 2000);
  };

  const playExample = () => {
    // Mock audio playback
    console.log('Playing example for', currentPhoneme.phoneme);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Phonetic Pronunciation Trainer</h1>
        <p className="text-xl text-muted-foreground">
          Master native pronunciation with phonetic analysis
        </p>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Difficulty</label>
      <select
        value={selectedDifficulty}
        onChange={(e) => setSelectedDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
        className="w-full p-2 border rounded-md"
              >
                <option value="easy">Beginner</option>
                <option value="medium">Intermediate</option>
                <option value="hard">Advanced</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => setShowVisualGuide(!showVisualGuide)}
                className="w-full"
              >
                {showVisualGuide ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {showVisualGuide ? 'Hide Guide' : 'Show Guide'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Practice Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Practice Area</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {currentPhoneme ? (
              <>
                <div className="text-center py-8">
                  <div className="text-6xl font-bold text-primary mb-2">
                    {currentPhoneme.phoneme}
                  </div>
                  <div className="text-2xl text-muted-foreground mb-4">
                    {currentPhoneme.ipa}
                  </div>
                  <div className="text-xl font-medium">
                    Example: <span className="text-primary">{currentPhoneme.example}</span>
                  </div>
                </div>

                <div className="flex justify-center space-x-4">
                  <Button onClick={playExample} size="lg">
                    <Play className="h-5 w-5 mr-2" />
                    Listen
                  </Button>

                  <Button
                    onClick={isRecording ? () => setIsRecording(false) : startRecording}
                    variant={isRecording ? "destructive" : "primary"}
                    size="lg"
                  >
                    {isRecording ? <MicOff className="h-5 w-5 mr-2" /> : <Mic className="h-5 w-5 mr-2" />}
                    {isRecording ? 'Stop' : 'Record'}
                  </Button>
                </div>

                {isRecording && (
                  <div className="text-center">
                    <div className="inline-flex items-center space-x-2 bg-red-100 dark:bg-red-950/20 px-4 py-2 rounded-full">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-red-700 dark:text-red-300 font-medium">Recording...</span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Waves className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Select settings to start practicing</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Visual Guide */}
        {showVisualGuide && currentPhoneme && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Pronunciation Guide
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div>
                    <h4 className="font-semibold">Mouth Position</h4>
                    <p className="text-sm text-muted-foreground">Keep your mouth slightly open</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div>
                    <h4 className="font-semibold">Tongue Placement</h4>
                    <p className="text-sm text-muted-foreground">Position your tongue correctly</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div>
                    <h4 className="font-semibold">Air Flow</h4>
                    <p className="text-sm text-muted-foreground">Control your breath properly</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Analysis */}
      {showAnalysis && currentAttempt && (
        <Card>
          <CardHeader>
            <CardTitle>Pronunciation Analysis</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="text-center mb-6">
              <div className={`text-6xl font-bold mb-2 ${
                currentAttempt.accuracy >= 80 ? 'text-green-600' :
                currentAttempt.accuracy >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {currentAttempt.accuracy}%
              </div>
              <div className="text-muted-foreground">Accuracy Score</div>
            </div>

            <div className="space-y-3">
              {currentAttempt.feedback.map((feedback, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm">{feedback}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-center">
              <Button onClick={() => setShowAnalysis(false)}>
                Continue Practicing
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
