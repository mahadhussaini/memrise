'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
// import { useTranslation } from '@/lib/translation';
// import { useAuthStore } from '@/store/authStore';
import { useLearningStore } from '@/store/learningStore';
import { calculateXP } from '@/lib/utils';
import {
  Mic,
  MicOff,
  RotateCcw,
  Check,
  Play,
  Pause,
  Award,
  Target,
  TrendingUp
} from 'lucide-react';

interface VoicePracticeProps {
  targetText?: string;
  targetLanguage?: string;
  // mode?: 'pronunciation' | 'conversation' | 'reading';
}

export function VoicePractice({
  targetText,
  targetLanguage = 'es'
}: VoicePracticeProps) {
  const [currentText, setCurrentText] = useState(targetText || '');
  const [userTranscript, setUserTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [practiceLevel, setPracticeLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [isPlaying, setIsPlaying] = useState(false);

  const { addXP } = useLearningStore();

  const {
    isListening,
    isSupported: speechRecognitionSupported,
    startListening,
    stopListening
  } = useSpeechRecognition({
    language: getLanguageCode(targetLanguage),
    continuous: false,
    interimResults: true,
    onResult: (result) => {
      if (result.isFinal) {
        setUserTranscript(result.transcript);
        analyzePronunciation(result.transcript, currentText);
      }
    },
    onError: (error) => {
      console.error('Speech recognition error:', error);
    }
  });

  const {
    speak,
    isSpeaking,
    isSupported: speechSynthesisSupported,
    getPreferredVoice
  } = useSpeechSynthesis({
    onStart: () => setIsPlaying(true),
    onEnd: () => setIsPlaying(false)
  });

  // Practice phrases for different levels - memoized to avoid dependency issues
  const practicePhrases = useMemo(() => ({
    beginner: [
      'Hola, ¿cómo estás?',
      'Buenos días',
      'Gracias',
      'Por favor',
      'De nada',
      'Disculpe'
    ],
    intermediate: [
      '¿Dónde está el baño?',
      'Me gustaría una mesa para dos',
      '¿Cuánto cuesta esto?',
      'No hablo español muy bien',
      '¿Puede ayudarme, por favor?'
    ],
    advanced: [
      'Me encantaría conocer más sobre la cultura local',
      'Estoy interesado en aprender sobre la historia de este lugar',
      'Creo que hay un malentendido entre nosotros',
      'Mi experiencia en este país ha sido muy enriquecedora'
    ]
  }), []);

  useEffect(() => {
    if (!targetText) {
      const phrases = practicePhrases[practiceLevel];
      setCurrentText(phrases[Math.floor(Math.random() * phrases.length)]);
    }
  }, [practiceLevel, targetText, practicePhrases]);

  function getLanguageCode(language: string): string {
    const codes: Record<string, string> = {
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'it': 'it-IT',
      'pt': 'pt-PT',
      'en': 'en-US'
    };
    return codes[language] || 'en-US';
  }

  function analyzePronunciation(spoken: string, target: string) {
    // Simple pronunciation analysis (in a real app, use a proper API)
    const spokenWords = spoken.toLowerCase().split(' ');
    const targetWords = target.toLowerCase().split(' ');
    
    let matches = 0;
    const feedbackItems: string[] = [];
    
    targetWords.forEach((word, index) => {
      if (spokenWords[index] && spokenWords[index].includes(word.substring(0, 2))) {
        matches++;
      } else {
        feedbackItems.push(`Try pronouncing "${word}" more clearly`);
      }
    });
    
    const accuracy = Math.round((matches / targetWords.length) * 100);
    setScore(accuracy);
    setFeedback(feedbackItems);
    
    // Award XP based on accuracy
    if (accuracy >= 80) {
      const xpGained = calculateXP('voice_practice');
      addXP(xpGained);
    }
  }

  const playTargetAudio = () => {
    if (!speechSynthesisSupported) return;
    
    const voice = getPreferredVoice(getLanguageCode(targetLanguage));
    speak({
      text: currentText,
      language: getLanguageCode(targetLanguage),
      voice,
      rate: 0.8
    });
  };

  const startRecording = () => {
    if (!speechRecognitionSupported) {
      alert('Speech recognition is not supported in your browser');
      return;
    }
    startListening();
  };

  const getNewPhrase = () => {
    const phrases = practicePhrases[practiceLevel];
    let newPhrase;
    do {
      newPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    } while (newPhrase === currentText && phrases.length > 1);
    
    setCurrentText(newPhrase);
    setUserTranscript('');
    setScore(null);
    setFeedback([]);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 90) return <Award className="h-5 w-5 text-green-600" />;
    if (score >= 70) return <Target className="h-5 w-5 text-yellow-600" />;
    return <TrendingUp className="h-5 w-5 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mic className="h-5 w-5" />
            <span>Voice Practice</span>
          </CardTitle>
          <CardDescription>
            Practice pronunciation and improve your speaking skills
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Level Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Practice Level</label>
            <div className="flex space-x-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                <Button
                  key={level}
                  variant={practiceLevel === level ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setPracticeLevel(level)}
                  className="capitalize"
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>

          {/* Target Text */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Practice this phrase:</h3>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={playTargetAudio}
                    disabled={isSpeaking}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={getNewPhrase}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="text-lg font-medium text-center py-4">
                {currentText}
              </p>
            </CardContent>
          </Card>

          {/* Recording Controls */}
          <div className="text-center space-y-4">
            <Button
              onClick={isListening ? stopListening : startRecording}
              size="lg"
              variant={isListening ? "destructive" : "primary"}
              className="h-16 w-16 rounded-full"
              disabled={!speechRecognitionSupported}
            >
              {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
            
            <p className="text-sm text-muted-foreground">
              {isListening ? 'Listening... Speak now!' : 'Click to start recording'}
            </p>
            
            {!speechRecognitionSupported && (
              <p className="text-sm text-red-500">
                Speech recognition is not supported in your browser
              </p>
            )}
          </div>

          {/* User Transcript */}
          {userTranscript && (
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-2">What you said:</h4>
                <p className="text-lg">{userTranscript}</p>
              </CardContent>
            </Card>
          )}

          {/* Score and Feedback */}
          {score !== null && (
            <Card className={`border-2 ${score >= 70 ? 'border-green-200' : 'border-red-200'}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium">Pronunciation Score</h4>
                  <div className="flex items-center space-x-2">
                    {getScoreIcon(score)}
                    <span className={`text-2xl font-bold ${getScoreColor(score)}`}>
                      {score}%
                    </span>
                  </div>
                </div>

                {feedback.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium">Feedback:</h5>
                    <ul className="space-y-1">
                      {feedback.map((item, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start">
                          <span className="mr-2">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {score >= 90 && (
                  <div className="mt-4 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center space-x-2 text-green-700 dark:text-green-300">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Excellent pronunciation! +{calculateXP('voice_practice')} XP</span>
                    </div>
                  </div>
                )}

                {score < 70 && (
                  <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                    <div className="flex items-center space-x-2 text-yellow-700 dark:text-yellow-300">
                      <Target className="h-4 w-4" />
                      <span className="text-sm font-medium">Keep practicing! Try listening to the audio again.</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex space-x-2">
                  <Button onClick={getNewPhrase} variant="outline" size="sm">
                    Try Another Phrase
                  </Button>
                  <Button onClick={() => {
                    setUserTranscript('');
                    setScore(null);
                    setFeedback([]);
                  }} variant="outline" size="sm">
                    Try Again
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
