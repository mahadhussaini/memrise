'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import { calculateXP } from '@/lib/utils';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Subtitles,
  Eye,
  EyeOff,
  Maximize,
  Minimize,
  Download,
  Share,
  Heart,
  BookOpen,
  CheckCircle,
  Star,
  Clock,
  Users,
  ThumbsUp,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Subtitle {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  translation?: string;
  pronunciation?: string;
  words?: Array<{
    word: string;
    definition: string;
    pronunciation?: string;
  }>;
}

interface VideoLesson {
  id: string;
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in seconds
  videoUrl: string;
  thumbnailUrl: string;
  subtitles: Subtitle[];
  category: string;
  instructor: string;
  views: number;
  likes: number;
  rating: number;
  difficulty: number;
  tags: string[];
  relatedLessons: string[];
}

interface VideoProgress {
  lessonId: string;
  currentTime: number;
  completed: boolean;
  watchedPercentage: number;
  subtitlesEnabled: boolean;
  translationEnabled: boolean;
  playbackSpeed: number;
  volume: number;
}

export function VideoLessons() {
  const [selectedLesson, setSelectedLesson] = useState<VideoLesson | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [translationEnabled, setTranslationEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentSubtitle, setCurrentSubtitle] = useState<Subtitle | null>(null);
  const [videoProgress, setVideoProgress] = useState<Record<string, VideoProgress>>({});
  const [showVocabulary, setShowVocabulary] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { addXP, updateDailyProgress } = useLearningStore();

  // Mock video lessons data
  const videoLessons: VideoLesson[] = [
    {
      id: 'spanish-restaurant',
      title: 'Ordering Food in a Spanish Restaurant',
      description: 'Learn essential vocabulary and phrases for dining out in Spanish-speaking countries',
      language: 'es',
      level: 'beginner',
      duration: 420, // 7 minutes
      videoUrl: '/videos/restaurant-lesson.mp4',
      thumbnailUrl: '/thumbnails/restaurant.jpg',
      category: 'Daily Life',
      instructor: 'María García',
      views: 15420,
      likes: 2340,
      rating: 4.8,
      difficulty: 2,
      tags: ['food', 'restaurant', 'dining', 'vocabulary'],
      relatedLessons: ['spanish-greetings', 'spanish-numbers'],
      subtitles: [
        {
          id: 'sub1',
          startTime: 0,
          endTime: 8,
          text: 'Bienvenidos al restaurante La Rosa. Hoy vamos a aprender a pedir comida.',
          translation: 'Welcome to La Rosa restaurant. Today we will learn to order food.',
          pronunciation: 'bee-en-veh-NEE-dos al res-tau-RAN-te La RO-sa. Oy VA-mos a ap-ren-DER a pe-DIR koh-MEE-da.',
          words: [
            {
              word: 'bienvenidos',
              definition: 'welcome (plural)',
              pronunciation: 'bee-en-veh-NEE-dos'
            },
            {
              word: 'restaurante',
              definition: 'restaurant',
              pronunciation: 'res-tau-RAN-te'
            },
            {
              word: 'pedir',
              definition: 'to order, to ask for',
              pronunciation: 'pe-DIR'
            }
          ]
        },
        {
          id: 'sub2',
          startTime: 8,
          endTime: 15,
          text: 'Primero, necesitamos ver el menú. ¿Qué quiere tomar?',
          translation: 'First, we need to see the menu. What would you like to drink?',
          pronunciation: 'pree-MEH-ro, neh-seh-see-TAH-mos ver el meh-NOO. keh kee-EH-reh tom-AR',
          words: [
            {
              word: 'primero',
              definition: 'first',
              pronunciation: 'pree-MEH-ro'
            },
            {
              word: 'menú',
              definition: 'menu',
              pronunciation: 'meh-NOO'
            },
            {
              word: 'tomar',
              definition: 'to drink',
              pronunciation: 'tom-AR'
            }
          ]
        }
      ]
    },
    {
      id: 'french-travel',
      title: 'Travel Phrases for Paris',
      description: 'Essential French phrases for navigating Paris and asking for directions',
      language: 'fr',
      level: 'intermediate',
      duration: 385,
      videoUrl: '/videos/paris-travel.mp4',
      thumbnailUrl: '/thumbnails/paris.jpg',
      category: 'Travel',
      instructor: 'Pierre Dubois',
      views: 12850,
      likes: 1980,
      rating: 4.6,
      difficulty: 3,
      tags: ['travel', 'directions', 'paris', 'city'],
      relatedLessons: ['french-greetings', 'french-numbers'],
      subtitles: [
        {
          id: 'sub1',
          startTime: 0,
          endTime: 10,
          text: 'Bonjour! Bienvenue à Paris. Aujourd\'hui nous allons apprendre des phrases pour voyager.',
          translation: 'Hello! Welcome to Paris. Today we will learn phrases for traveling.',
          pronunciation: 'bon-ZHOOR! bee-en-vuh-NEW ah pah-REE. oh-zhoor-dwee noo zah-LON ah-pron-DRE day fraz poor vwah-yah-ZHEH'
        }
      ]
    },
    {
      id: 'german-business',
      title: 'German Business Meeting Etiquette',
      description: 'Professional German for business meetings and formal conversations',
      language: 'de',
      level: 'advanced',
      duration: 540,
      videoUrl: '/videos/business-meeting.mp4',
      thumbnailUrl: '/thumbnails/business.jpg',
      category: 'Business',
      instructor: 'Dr. Hans Müller',
      views: 8950,
      likes: 1450,
      rating: 4.9,
      difficulty: 4,
      tags: ['business', 'professional', 'meetings', 'formal'],
      relatedLessons: ['german-formal', 'german-presentations'],
      subtitles: []
    }
  ];

  useEffect(() => {
    if (selectedLesson) {
      // Load progress for this lesson
      const progress = videoProgress[selectedLesson.id] || {
        lessonId: selectedLesson.id,
        currentTime: 0,
        completed: false,
        watchedPercentage: 0,
        subtitlesEnabled: true,
        translationEnabled: false,
        playbackSpeed: 1,
        volume: 1
      };

      setCurrentTime(progress.currentTime);
      setSubtitlesEnabled(progress.subtitlesEnabled);
      setTranslationEnabled(progress.translationEnabled);
      setPlaybackSpeed(progress.playbackSpeed);
      setVolume(progress.volume);
    }
  }, [selectedLesson, videoProgress]);

  // Control video playback rate and volume
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    // Update current subtitle based on video time
    if (selectedLesson && selectedLesson.subtitles.length > 0) {
      const currentSub = selectedLesson.subtitles.find(
        sub => currentTime >= sub.startTime && currentTime <= sub.endTime
      );
      setCurrentSubtitle(currentSub || null);
    }
  }, [currentTime, selectedLesson]);

  useEffect(() => {
    // Auto-hide controls
    const resetControlsTimeout = () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      setShowControls(true);

      if (isPlaying) {
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
        }, 3000);
      }
    };

    resetControlsTimeout();

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);

      if (selectedLesson) {
        const progress = (time / selectedLesson.duration) * 100;
        const updatedProgress: VideoProgress = {
          ...videoProgress[selectedLesson.id],
          lessonId: selectedLesson.id,
          currentTime: time,
          watchedPercentage: progress,
          completed: progress >= 95
        };

        setVideoProgress(prev => ({
          ...prev,
          [selectedLesson.id]: updatedProgress
        }));

        // Save to localStorage
        localStorage.setItem('video-progress', JSON.stringify({
          ...videoProgress,
          [selectedLesson.id]: updatedProgress
        }));

        // Award XP for watching
        if (progress >= 95 && !updatedProgress.completed) {
          addXP(calculateXP('lesson_complete'));
          updateDailyProgress({ lessonsCompleted: 1 });
          setLessonCompleted(true);
        }
      }
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (newTime: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const skipForward = () => {
    handleSeek(Math.min(currentTime + 10, duration));
  };

  const skipBackward = () => {
    handleSeek(Math.max(currentTime - 10, 0));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyStars = (difficulty: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < difficulty ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  if (selectedLesson) {
    return (
      <div className="space-y-6">
        {/* Video Player */}
        <Card className="overflow-hidden">
          <div
            ref={containerRef}
            className="relative bg-black"
            onMouseMove={() => setShowControls(true)}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            <video
              ref={videoRef}
              className="w-full h-auto"
              poster={selectedLesson.thumbnailUrl}
              onTimeUpdate={handleVideoTimeUpdate}
              onLoadedMetadata={() => setDuration(selectedLesson.duration)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            >
              <source src={selectedLesson.videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            {/* Subtitles */}
            {subtitlesEnabled && currentSubtitle && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute bottom-20 left-4 right-4 text-center"
              >
                <div className="bg-black/80 text-white p-3 rounded-lg inline-block max-w-2xl">
                  <p className="text-lg font-medium">{currentSubtitle.text}</p>
                  {translationEnabled && currentSubtitle.translation && (
                    <p className="text-sm text-blue-300 mt-1">{currentSubtitle.translation}</p>
                  )}
                  {currentSubtitle.pronunciation && (
                    <p className="text-xs text-gray-400 mt-1 italic">[{currentSubtitle.pronunciation}]</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Controls */}
            <AnimatePresence>
              {showControls && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4"
                >
                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Control Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" onClick={skipBackward}>
                        <SkipBack className="h-4 w-4" />
                      </Button>

                      <Button variant="ghost" size="lg" onClick={togglePlayPause}>
                        {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                      </Button>

                      <Button variant="ghost" size="sm" onClick={skipForward}>
                        <SkipForward className="h-4 w-4" />
                      </Button>

                      <span className="text-white text-sm">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setVolume(volume > 0 ? 0 : 1)}
                      >
                        {volume > 0 ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
                      >
                        <Subtitles className={`h-4 w-4 ${subtitlesEnabled ? 'text-blue-400' : ''}`} />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTranslationEnabled(!translationEnabled)}
                      >
                        <Globe className={`h-4 w-4 ${translationEnabled ? 'text-green-400' : ''}`} />
                      </Button>

                      <Button variant="ghost" size="sm" onClick={toggleFullscreen}>
                        {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>

        {/* Lesson Info and Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{selectedLesson.title}</CardTitle>
                    <CardDescription className="text-lg">{selectedLesson.description}</CardDescription>
                  </div>

                  {lessonCompleted && (
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircle className="h-6 w-6" />
                      <span className="font-semibold">Completed!</span>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{selectedLesson.views.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(selectedLesson.duration)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{selectedLesson.rating}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>by {selectedLesson.instructor}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedLesson.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-muted rounded-full text-xs">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm">
                      <Heart className="h-4 w-4 mr-1" />
                      {selectedLesson.likes}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="h-4 w-4 mr-1" />
                      Share
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>

                  <div className="flex items-center space-x-2">
                    {getDifficultyStars(selectedLesson.difficulty)}
                    <span className="text-sm text-muted-foreground capitalize">
                      {selectedLesson.level}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Vocabulary Panel */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Vocabulary
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowVocabulary(!showVocabulary)}
                  >
                    {showVocabulary ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </CardTitle>
              </CardHeader>

              <CardContent>
                {showVocabulary && currentSubtitle?.words ? (
                  <div className="space-y-3">
                    {currentSubtitle.words.map((word, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedWord === word.word ? 'bg-blue-50 dark:bg-blue-950/20' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => setSelectedWord(selectedWord === word.word ? null : word.word)}
                      >
                        <div className="font-semibold text-primary">{word.word}</div>
                        <div className="text-sm text-muted-foreground">{word.definition}</div>
                        {word.pronunciation && (
                          <div className="text-xs font-mono text-muted-foreground mt-1">
                            [{word.pronunciation}]
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Vocabulary panel hidden</p>
                    <p className="text-sm">Click the eye icon to show</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Lesson selection view
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Video Lessons</h1>
        <p className="text-xl text-muted-foreground">
          Learn with native speakers through interactive video content
        </p>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Language</label>
              <select className="w-full p-2 border rounded-md">
                <option value="all">All Languages</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Level</label>
              <select className="w-full p-2 border rounded-md">
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <select className="w-full p-2 border rounded-md">
                <option value="all">All Categories</option>
                <option value="daily">Daily Life</option>
                <option value="travel">Travel</option>
                <option value="business">Business</option>
                <option value="culture">Culture</option>
                <option value="education">Education</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Video Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videoLessons.map((lesson) => {
          const progress = videoProgress[lesson.id];
          const watchedPercent = progress?.watchedPercentage || 0;

          return (
            <Card
              key={lesson.id}
              className="hover:shadow-lg transition-all cursor-pointer group"
              onClick={() => setSelectedLesson(lesson)}
            >
              <CardHeader className="p-0">
                <div className="relative">
                  <Image
                    src={lesson.thumbnailUrl}
                    alt={lesson.title}
                    width={400}
                    height={192}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                    {formatTime(lesson.duration)}
                  </div>

                  {/* Progress Bar */}
                  {watchedPercent > 0 && (
                    <div className="absolute bottom-0 left-0 right-0">
                      <div className="w-full bg-black/50 h-1">
                        <div
                          className="bg-blue-500 h-1"
                          style={{ width: `${watchedPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="absolute top-2 left-2">
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      lesson.level === 'beginner' ? 'bg-green-500 text-white' :
                      lesson.level === 'intermediate' ? 'bg-yellow-500 text-white' :
                      'bg-red-500 text-white'
                    }`}>
                      {lesson.level}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2 line-clamp-2">{lesson.title}</h3>
                <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                  {lesson.description}
                </p>

                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <span>{lesson.category}</span>
                  <span>by {lesson.instructor}</span>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1">
                    {getDifficultyStars(lesson.difficulty)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {lesson.views.toLocaleString()} views
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{lesson.rating}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <ThumbsUp className="h-4 w-4" />
                    <span className="text-sm">{lesson.likes.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
