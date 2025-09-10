'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import { calculateXP } from '@/lib/utils';
import { 
  BookOpen,
  Play,
  User,
  MapPin,
  Clock,
  Star,
  Heart,
  Eye,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  Volume2
} from 'lucide-react';
import { motion } from 'framer-motion';

interface StoryChoice {
  id: string;
  text: string;
  nextSceneId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  vocabularyWords?: string[];
  grammarPoint?: string;
}

interface StoryScene {
  id: string;
  title: string;
  content: string;
  translation?: string;
  audioUrl?: string;
  imageUrl?: string;
  character?: string;
  location?: string;
  choices: StoryChoice[];
  vocabularyHighlights?: Array<{
    word: string;
    definition: string;
    pronunciation?: string;
  }>;
  grammarNotes?: Array<{
    concept: string;
    explanation: string;
    examples: string[];
  }>;
}

interface Story {
  id: string;
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  genre: 'adventure' | 'romance' | 'mystery' | 'comedy' | 'drama' | 'fantasy';
  estimatedTime: number;
  totalScenes: number;
  difficulty: number;
  rating: number;
  completions: number;
  cover: string;
  author: string;
  scenes: Record<string, StoryScene>;
  startSceneId: string;
  tags: string[];
}

interface StoryProgress {
  storyId: string;
  currentSceneId: string;
  visitedScenes: string[];
  choices: Record<string, string>;
  vocabularyLearned: string[];
  completedAt?: Date;
  score: number;
}

export function InteractiveStories() {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [currentScene, setCurrentScene] = useState<StoryScene | null>(null);
  const [storyProgress, setStoryProgress] = useState<Record<string, StoryProgress>>({});
  const [showVocabulary, setShowVocabulary] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [selectedGenre, setSelectedGenre] = useState<'all' | string>('all');

  const { addXP, updateDailyProgress } = useLearningStore();

  // Mock story data
  const stories: Story[] = [
    {
      id: 'cafe-romance',
      title: 'A Chance Encounter',
      description: 'A romantic story about meeting someone special in a cozy café',
      language: 'es',
      level: 'beginner',
      genre: 'romance',
      estimatedTime: 15,
      totalScenes: 8,
      difficulty: 2,
      rating: 4.8,
      completions: 15420,
      cover: '/images/stories/cafe-romance.jpg',
      author: 'María González',
      tags: ['romance', 'daily life', 'emotions'],
      startSceneId: 'scene-1',
      scenes: {
        'scene-1': {
          id: 'scene-1',
          title: 'El Café Acogedor',
          content: 'Entras en el pequeño café de la esquina. El aroma del café recién hecho llena el aire. Hay una mesa libre junto a la ventana.',
          translation: 'You enter the small corner café. The aroma of fresh coffee fills the air. There\'s a free table by the window.',
          character: 'You',
          location: 'Café Luna',
          choices: [
            {
              id: 'choice-1a',
              text: 'Me siento junto a la ventana',
              nextSceneId: 'scene-2a',
              difficulty: 'easy',
              vocabularyWords: ['ventana', 'sentarse']
            },
            {
              id: 'choice-1b',
              text: 'Voy al mostrador a pedir',
              nextSceneId: 'scene-2b',
              difficulty: 'easy',
              vocabularyWords: ['mostrador', 'pedir']
            }
          ],
          vocabularyHighlights: [
            {
              word: 'aroma',
              definition: 'pleasant smell',
              pronunciation: 'ah-ROH-mah'
            },
            {
              word: 'recién',
              definition: 'recently, freshly',
              pronunciation: 'reh-THEE-en'
            }
          ]
        },
        'scene-2a': {
          id: 'scene-2a',
          title: 'Junto a la Ventana',
          content: 'Te sientas junto a la ventana y observas la vida pasar por la calle. Una persona atractiva en la mesa de al lado te sonríe.',
          translation: 'You sit by the window and watch life pass by on the street. An attractive person at the next table smiles at you.',
          character: 'You',
          location: 'Café Luna',
          choices: [
            {
              id: 'choice-2a1',
              text: 'Le devuelvo la sonrisa',
              nextSceneId: 'scene-3a',
              difficulty: 'easy'
            },
            {
              id: 'choice-2a2',
              text: 'Miro hacia otro lado',
              nextSceneId: 'scene-3b',
              difficulty: 'easy'
            }
          ],
          vocabularyHighlights: [
            {
              word: 'atractiva',
              definition: 'attractive',
              pronunciation: 'ah-trahk-TEE-vah'
            },
            {
              word: 'sonríe',
              definition: 'smiles',
              pronunciation: 'son-REE-eh'
            }
          ]
        }
      }
    },
    {
      id: 'mystery-museum',
      title: 'The Lost Artifact',
      description: 'Solve a mystery in an ancient museum filled with secrets',
      language: 'es',
      level: 'intermediate',
      genre: 'mystery',
      estimatedTime: 25,
      totalScenes: 12,
      difficulty: 4,
      rating: 4.6,
      completions: 8950,
      cover: '/images/stories/mystery-museum.jpg',
      author: 'Carlos Rivera',
      tags: ['mystery', 'history', 'adventure'],
      startSceneId: 'scene-1',
      scenes: {
        'scene-1': {
          id: 'scene-1',
          title: 'El Museo Misterioso',
          content: 'El museo está extrañamente silencioso esta noche. Como guardia de seguridad nocturno, debes investigar un ruido extraño que viene del ala egipcia.',
          translation: 'The museum is strangely quiet tonight. As a night security guard, you must investigate a strange noise coming from the Egyptian wing.',
          character: 'Security Guard',
          location: 'Ancient History Museum',
          choices: [
            {
              id: 'choice-1a',
              text: 'Voy directamente al ala egipcia',
              nextSceneId: 'scene-2a',
              difficulty: 'medium'
            },
            {
              id: 'choice-1b',
              text: 'Primero busco mi linterna',
              nextSceneId: 'scene-2b',
              difficulty: 'medium'
            }
          ]
        }
      }
    },
    {
      id: 'adventure-mountain',
      title: 'Mountain Expedition',
      description: 'An epic adventure through the Andes mountains',
      language: 'es',
      level: 'advanced',
      genre: 'adventure',
      estimatedTime: 35,
      totalScenes: 15,
      difficulty: 5,
      rating: 4.9,
      completions: 5230,
      cover: '/images/stories/mountain-adventure.jpg',
      author: 'Ana Mendoza',
      tags: ['adventure', 'nature', 'survival'],
      startSceneId: 'scene-1',
      scenes: {
        'scene-1': {
          id: 'scene-1',
          title: 'La Expedición Comienza',
          content: 'Te encuentras al pie de los imponentes Andes. El viento sopla fuertemente y las nubes se acumulan en el horizonte. Tu guía local parece preocupado por el clima.',
          translation: 'You find yourself at the foot of the imposing Andes. The wind blows strongly and clouds gather on the horizon. Your local guide seems worried about the weather.',
          character: 'Explorer',
          location: 'Andes Mountains - Base Camp',
          choices: [
            {
              id: 'choice-1a',
              text: 'Propongo esperar hasta mañana',
              nextSceneId: 'scene-2a',
              difficulty: 'hard'
            },
            {
              id: 'choice-1b',
              text: 'Insisto en continuar hoy',
              nextSceneId: 'scene-2b',
              difficulty: 'hard'
            }
          ]
        }
      }
    }
  ];

  useEffect(() => {
    // Load story progress from localStorage
    const saved = localStorage.getItem('story-progress');
    if (saved) {
      setStoryProgress(JSON.parse(saved));
    }
  }, []);

  const saveProgress = (progress: Record<string, StoryProgress>) => {
    setStoryProgress(progress);
    localStorage.setItem('story-progress', JSON.stringify(progress));
  };

  const startStory = (story: Story) => {
    setSelectedStory(story);
    const startScene = story.scenes[story.startSceneId];
    setCurrentScene(startScene);
    
    // Initialize or load progress
    const existingProgress = storyProgress[story.id];
    if (existingProgress && !existingProgress.completedAt) {
      // Continue from where left off
      const savedScene = story.scenes[existingProgress.currentSceneId];
      if (savedScene) {
        setCurrentScene(savedScene);
      }
    } else {
      // Start new story
      const newProgress: StoryProgress = {
        storyId: story.id,
        currentSceneId: story.startSceneId,
        visitedScenes: [story.startSceneId],
        choices: {},
        vocabularyLearned: [],
        score: 0
      };
      saveProgress({ ...storyProgress, [story.id]: newProgress });
    }
  };

  const makeChoice = (choice: StoryChoice) => {
    if (!selectedStory || !currentScene) return;

    const nextScene = selectedStory.scenes[choice.nextSceneId];
    if (!nextScene) return;

    // Update progress
    const currentProgress = storyProgress[selectedStory.id] || {
      storyId: selectedStory.id,
      currentSceneId: currentScene.id,
      visitedScenes: [],
      choices: {},
      vocabularyLearned: [],
      score: 0
    };

    const updatedProgress: StoryProgress = {
      ...currentProgress,
      currentSceneId: choice.nextSceneId,
      visitedScenes: [...currentProgress.visitedScenes, choice.nextSceneId],
      choices: { ...currentProgress.choices, [currentScene.id]: choice.id },
      vocabularyLearned: [
        ...currentProgress.vocabularyLearned,
        ...(choice.vocabularyWords || [])
      ],
      score: currentProgress.score + (choice.difficulty === 'hard' ? 15 : choice.difficulty === 'medium' ? 10 : 5)
    };

    saveProgress({ ...storyProgress, [selectedStory.id]: updatedProgress });
    setCurrentScene(nextScene);

    // Award XP
    addXP(calculateXP('lesson_complete'));
    updateDailyProgress({ lessonsCompleted: 1 });
  };

  const filteredStories = stories.filter(story => {
    const levelMatch = selectedFilter === 'all' || story.level === selectedFilter;
    const genreMatch = selectedGenre === 'all' || story.genre === selectedGenre;
    return levelMatch && genreMatch;
  });

  const getDifficultyStars = (difficulty: number): React.ReactElement[] => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < difficulty ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
      />
    ));
  };

  const getGenreIcon = (genre: string) => {
    const icons: Record<string, React.ComponentType<{ className?: string }>> = {
      romance: Heart,
      mystery: Eye,
      adventure: MapPin,
      comedy: MessageCircle,
      drama: User,
      fantasy: Star
    };
    const Icon = icons[genre] || BookOpen;
    return <Icon className="h-4 w-4" />;
  };

  const getGenreColor = (genre: string) => {
    const colors: Record<string, string> = {
      romance: 'from-pink-500 to-red-500',
      mystery: 'from-purple-500 to-indigo-600',
      adventure: 'from-green-500 to-teal-500',
      comedy: 'from-yellow-500 to-orange-500',
      drama: 'from-gray-500 to-slate-600',
      fantasy: 'from-violet-500 to-purple-600'
    };
    return colors[genre] || 'from-blue-500 to-purple-600';
  };

  if (currentScene && selectedStory) {
    const progress = storyProgress[selectedStory.id];
    const progressPercent = progress ? (progress.visitedScenes.length / selectedStory.totalScenes) * 100 : 0;

    return (
      <div className="space-y-6">
        {/* Story Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedStory.title}</h2>
                <p className="text-muted-foreground flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {currentScene.location}
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => setShowTranslation(!showTranslation)}>
                  {showTranslation ? 'Hide Translation' : 'Show Translation'}
                </Button>
                <Button variant="outline" onClick={() => setSelectedStory(null)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{progress?.visitedScenes.length || 1} / {selectedStory.totalScenes} scenes</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div 
                  className={`bg-gradient-to-r ${getGenreColor(selectedStory.genre)} h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Scene */}
        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{currentScene.title}</span>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <Volume2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowVocabulary(!showVocabulary)}
                >
                  <BookOpen className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Scene Content */}
            <div className="text-lg leading-relaxed p-6 bg-muted/30 rounded-lg">
              <p className="mb-4">{currentScene.content}</p>
              
              {showTranslation && currentScene.translation && (
                <div className="pt-4 border-t border-muted-foreground/20">
                  <p className="text-muted-foreground italic">{currentScene.translation}</p>
                </div>
              )}
            </div>

            {/* Vocabulary Panel */}
            {showVocabulary && currentScene.vocabularyHighlights && (
              <Card className="bg-blue-50 dark:bg-blue-950/20">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Vocabulary in this scene
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentScene.vocabularyHighlights.map((vocab, index) => (
                      <div key={index} className="p-3 bg-background rounded-lg">
                        <div className="font-semibold text-primary">{vocab.word}</div>
                        <div className="text-sm text-muted-foreground">{vocab.definition}</div>
                        {vocab.pronunciation && (
                          <div className="text-xs font-mono mt-1">[{vocab.pronunciation}]</div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Choices */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">What do you do?</h3>
              {currentScene.choices.map((choice) => (
                <motion.div
                  key={choice.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant="outline"
                    className="w-full p-4 h-auto text-left justify-start text-wrap"
                    onClick={() => makeChoice(choice)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{choice.text}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          choice.difficulty === 'easy' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : choice.difficulty === 'medium'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {choice.difficulty}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Progress Stats */}
        {progress && (
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{progress.score}</div>
                  <div className="text-sm text-muted-foreground">Score</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{progress.vocabularyLearned.length}</div>
                  <div className="text-sm text-muted-foreground">Words Learned</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{Object.keys(progress.choices).length}</div>
                  <div className="text-sm text-muted-foreground">Choices Made</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Story selection view
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Interactive Stories</h1>
        <p className="text-xl text-muted-foreground">
          Learn through immersive, choice-driven narratives
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Level</label>
              <div className="flex flex-wrap gap-2">
                {['all', 'beginner', 'intermediate', 'advanced'].map(level => (
                  <Button
                    key={level}
                    variant={selectedFilter === level ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedFilter(level as 'all' | 'beginner' | 'intermediate' | 'advanced')}
                    className="capitalize"
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Genre</label>
              <div className="flex flex-wrap gap-2">
                {['all', 'romance', 'mystery', 'adventure', 'comedy', 'drama', 'fantasy'].map(genre => (
                  <Button
                    key={genre}
                    variant={selectedGenre === genre ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedGenre(genre)}
                    className="capitalize flex items-center"
                  >
                    {genre !== 'all' && getGenreIcon(genre)}
                    <span className={genre !== 'all' ? 'ml-1' : ''}>{genre}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStories.map((story) => {
          const progress = storyProgress[story.id];
          const isCompleted = progress?.completedAt;
          const progressPercent = progress ? (progress.visitedScenes.length / story.totalScenes) * 100 : 0;

          return (
            <Card 
              key={story.id}
              className="hover:shadow-lg transition-all cursor-pointer group"
              onClick={() => startStory(story)}
            >
              <CardHeader className="pb-4">
                <div className={`h-32 w-full rounded-lg bg-gradient-to-r ${getGenreColor(story.genre)} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                  <div className="text-white text-center">
                    {getGenreIcon(story.genre)}
                    <div className="mt-2 text-4xl font-bold">{story.title.charAt(0)}</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1">
                    {getDifficultyStars(story.difficulty)}
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{story.estimatedTime}m</span>
                  </div>
                </div>
                
                <CardTitle className="text-xl">{story.title}</CardTitle>
                <CardDescription>{story.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="capitalize">{story.level} • {story.genre}</span>
                    <span>by {story.author}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{story.rating}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {story.completions.toLocaleString()} completions
                    </span>
                  </div>

                  {progress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{progress.visitedScenes.length}/{story.totalScenes}</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-1">
                        <div 
                          className={`bg-gradient-to-r ${getGenreColor(story.genre)} h-1 rounded-full transition-all`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1">
                    {story.tags.slice(0, 3).map(tag => (
                      <span 
                        key={tag}
                        className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Button className="w-full group-hover:bg-primary/90" size="lg">
                    <Play className="h-4 w-4 mr-2" />
                    {progress && !isCompleted ? 'Continue' : isCompleted ? 'Read Again' : 'Start Reading'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
