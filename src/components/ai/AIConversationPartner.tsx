'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import { useLearningStore } from '@/store/learningStore';
import { useTranslation } from '@/lib/translation';
import { calculateXP } from '@/lib/utils';
import { GrammarCorrection } from '@/types';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  RefreshCcw, 
  Lightbulb,
  Target,
  BookOpen,
  Coffee,
  Briefcase,
  Plane,
  Heart,
  Users,
  Zap,
  Star,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

interface AIMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  corrections?: Array<{
    original: string;
    corrected: string;
    explanation: string;
  }>;
  context?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

interface ConversationScenario {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  context: string;
  difficulty: 'easy' | 'medium' | 'hard';
  initialPrompt: string;
  color: string;
}

export function AIConversationPartner() {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<ConversationScenario | null>(null);
  const [conversationScore, setConversationScore] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    messagesExchanged: 0,
    correctionsReceived: 0,
    vocabularyLearned: 0,
    timeSpent: 0
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionStartRef = useRef<Date>(new Date());
  
  const { user } = useAuthStore();
  const { addXP, updateDailyProgress } = useLearningStore();
  const { checkGrammar } = useTranslation();

  const conversationScenarios: ConversationScenario[] = [
    {
      id: 'restaurant',
      title: 'Restaurant Visit',
      description: 'Order food and interact with restaurant staff',
      icon: Coffee,
      context: 'restaurant_dining',
      difficulty: 'easy',
      initialPrompt: 'Welcome to our restaurant! How can I help you today?',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'job_interview',
      title: 'Job Interview',
      description: 'Practice professional interview scenarios',
      icon: Briefcase,
      context: 'professional_interview',
      difficulty: 'hard',
      initialPrompt: 'Hello! Thank you for coming in today. Please tell me about yourself.',
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 'travel',
      title: 'Travel & Tourism',
      description: 'Navigate travel situations and ask for directions',
      icon: Plane,
      context: 'travel_tourism',
      difficulty: 'medium',
      initialPrompt: 'Hi! I see you\'re looking at the map. Are you visiting our city?',
      color: 'from-green-500 to-teal-500'
    },
    {
      id: 'social',
      title: 'Social Meetup',
      description: 'Casual conversation and making friends',
      icon: Users,
      context: 'social_casual',
      difficulty: 'easy',
      initialPrompt: 'Hey there! I haven\'t seen you around here before. Are you new to the area?',
      color: 'from-pink-500 to-purple-500'
    },
    {
      id: 'romance',
      title: 'Dating Conversation',
      description: 'Practice romantic and dating conversations',
      icon: Heart,
      context: 'romantic_dating',
      difficulty: 'medium',
      initialPrompt: 'It\'s so nice to finally meet you in person! How has your day been?',
      color: 'from-red-500 to-pink-500'
    },
    {
      id: 'academic',
      title: 'Academic Discussion',
      description: 'Discuss academic topics and research',
      icon: BookOpen,
      context: 'academic_formal',
      difficulty: 'hard',
      initialPrompt: 'I\'d love to hear your thoughts on this topic. What\'s your perspective?',
      color: 'from-indigo-500 to-blue-600'
    }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartRef.current.getTime()) / 1000 / 60);
      setSessionStats(prev => ({ ...prev, timeSpent: elapsed }));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const generateAIResponse = async (userMessage: string, context: string): Promise<string> => {
    // Simulate AI thinking delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    // Mock AI responses based on context and user input
    const responses: Record<string, string[]> = {
      restaurant_dining: [
        'Great choice! Would you like to start with an appetizer?',
        'That sounds delicious. How would you like that prepared?',
        'Excellent! Can I get you something to drink with that?',
        'Perfect! I\'ll get that order started for you right away.',
        'Would you like to see our dessert menu?'
      ],
      professional_interview: [
        'That\'s very impressive. Can you tell me about a challenging project you\'ve worked on?',
        'Interesting background! How do you handle working under pressure?',
        'What would you say is your greatest strength?',
        'Where do you see yourself in five years?',
        'Do you have any questions about our company culture?'
      ],
      travel_tourism: [
        'I\'d be happy to help! Where are you trying to get to?',
        'The best way to get there is by taking the metro. Do you have a map?',
        'That\'s a beautiful area! Have you visited the local market yet?',
        'You should definitely try the local cuisine while you\'re here.',
        'Make sure to visit the historic district - it\'s amazing!'
      ],
      social_casual: [
        'Nice to meet you! What brings you to this part of town?',
        'That sounds really interesting! I love meeting new people.',
        'Have you tried the coffee shop down the street? It\'s fantastic.',
        'You seem really friendly! Do you come here often?',
        'We should definitely hang out sometime. Do you like live music?'
      ],
      romantic_dating: [
        'You look absolutely wonderful tonight!',
        'I\'ve been looking forward to this all week.',
        'Tell me something interesting about yourself that I wouldn\'t guess.',
        'I love how passionate you are about that!',
        'This has been such a lovely evening. Would you like to do this again?'
      ],
      academic_formal: [
        'That\'s a fascinating point. Have you considered the implications of...?',
        'Your research methodology sounds very thorough.',
        'I\'d be interested to hear how you arrived at that conclusion.',
        'That\'s an innovative approach to the problem.',
        'Have you published any papers on this topic?'
      ]
    };

    const contextResponses = responses[context] || responses.social_casual;
    return contextResponses[Math.floor(Math.random() * contextResponses.length)];
  };

  const analyzeUserMessage = async (message: string) => {
    const corrections = await checkGrammar(message, user?.profile.learningLanguages[0] || 'es');
    return corrections;
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || !selectedScenario) return;

    const userMessage: AIMessage = {
      id: `user-${Date.now()}`,
      content: currentMessage,
      sender: 'user',
      timestamp: new Date(),
      context: selectedScenario.context,
      difficulty: selectedScenario.difficulty
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    // Analyze user message for corrections
    const corrections = await analyzeUserMessage(currentMessage);
    if (corrections.length > 0) {
      userMessage.corrections = corrections.map((c: GrammarCorrection) => ({
        original: c.original,
        corrected: c.corrected,
        explanation: c.explanation
      }));
    }

    // Generate AI response
    const aiResponseContent = await generateAIResponse(currentMessage, selectedScenario.context);
    
    const aiMessage: AIMessage = {
      id: `ai-${Date.now()}`,
      content: aiResponseContent,
      sender: 'ai',
      timestamp: new Date(),
      context: selectedScenario.context,
      difficulty: selectedScenario.difficulty
    };

    setMessages(prev => [...prev.slice(0, -1), userMessage, aiMessage]);
    setIsTyping(false);

    // Update stats and score
    setSessionStats(prev => ({
      ...prev,
      messagesExchanged: prev.messagesExchanged + 1,
      correctionsReceived: prev.correctionsReceived + corrections.length,
      vocabularyLearned: prev.vocabularyLearned + Math.floor(Math.random() * 3)
    }));

    setConversationScore(prev => prev + (corrections.length === 0 ? 10 : 5));
    
    // Award XP
    addXP(calculateXP('chat_message'));
    updateDailyProgress({ lessonsCompleted: 1 });
  };

  const startScenario = (scenario: ConversationScenario) => {
    setSelectedScenario(scenario);
    setMessages([{
      id: 'ai-intro',
      content: scenario.initialPrompt,
      sender: 'ai',
      timestamp: new Date(),
      context: scenario.context,
      difficulty: scenario.difficulty
    }]);
    setConversationScore(0);
    setSessionStats({ messagesExchanged: 0, correctionsReceived: 0, vocabularyLearned: 0, timeSpent: 0 });
    sessionStartRef.current = new Date();
  };

  const resetConversation = () => {
    setSelectedScenario(null);
    setMessages([]);
    setConversationScore(0);
    setSessionStats({ messagesExchanged: 0, correctionsReceived: 0, vocabularyLearned: 0, timeSpent: 0 });
  };

  if (!selectedScenario) {
    return (
      <div className="space-y-6">
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-none">
          <CardHeader className="text-center">
            <div className="mb-4">
              <Image
                src="/logo.svg"
                alt="Memrise Logo"
                width={120}
                height={48}
                className="h-12 w-auto mx-auto mb-4 opacity-80"
              />
                <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <Image
                src="/icons/bot-icon.svg"
                alt="AI Assistant"
                width={32}
                height={32}
                className="w-8 h-8 text-white"
                onError={(e) => {
                  // Fallback to Bot icon if image fails to load
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent) {
                    const fallbackIcon = document.createElement('div');
                    fallbackIcon.innerHTML = '<svg class="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
                    parent.appendChild(fallbackIcon.firstChild as Node);
                  }
                }}
              />
            </div>
            </div>
            <CardTitle className="text-2xl">AI Conversation Partner</CardTitle>
            <CardDescription className="text-lg">
              Practice real conversations with our advanced AI tutor
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {conversationScenarios.map((scenario) => (
            <Card 
              key={scenario.id}
              className="hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-primary/20"
              onClick={() => startScenario(scenario)}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`h-12 w-12 rounded-lg bg-gradient-to-r ${scenario.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <scenario.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center space-x-1">
                    {[...Array(scenario.difficulty === 'easy' ? 1 : scenario.difficulty === 'medium' ? 2 : 3)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <CardTitle className="text-xl">{scenario.title}</CardTitle>
                <CardDescription className="text-base">
                  {scenario.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                  <span className="capitalize">{scenario.difficulty}</span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    10-20 min
                  </span>
                </div>
                
                <Button className="w-full group-hover:bg-primary/90" size="lg">
                  <Bot className="h-4 w-4 mr-2" />
                  Start Conversation
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features Overview */}
        <Card>
          <CardHeader>
            <CardTitle>What makes our AI special?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4">
                <Lightbulb className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <h4 className="font-medium mb-1">Smart Corrections</h4>
                <p className="text-sm text-muted-foreground">Real-time grammar and vocabulary feedback</p>
              </div>
              <div className="text-center p-4">
                <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <h4 className="font-medium mb-1">Contextual Learning</h4>
                <p className="text-sm text-muted-foreground">Scenario-based conversations</p>
              </div>
              <div className="text-center p-4">
                <Zap className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <h4 className="font-medium mb-1">Adaptive Difficulty</h4>
                <p className="text-sm text-muted-foreground">Adjusts to your skill level</p>
              </div>
              <div className="text-center p-4">
                <Volume2 className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <h4 className="font-medium mb-1">Voice Support</h4>
                <p className="text-sm text-muted-foreground">Practice speaking naturally</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with scenario info */}
      <Card className={`bg-gradient-to-r ${selectedScenario.color} text-white border-none`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <selectedScenario.icon className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">{selectedScenario.title}</h2>
                <p className="opacity-90">{selectedScenario.description}</p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-3xl font-bold">{conversationScore}</div>
              <div className="text-sm opacity-90">Score</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{sessionStats.messagesExchanged}</div>
            <div className="text-sm text-muted-foreground">Messages</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{sessionStats.correctionsReceived}</div>
            <div className="text-sm text-muted-foreground">Corrections</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{sessionStats.vocabularyLearned}</div>
            <div className="text-sm text-muted-foreground">New Words</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{sessionStats.timeSpent}</div>
            <div className="text-sm text-muted-foreground">Minutes</div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Interface */}
      <Card className="h-96">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted'
                  }`}>
                    {message.sender === 'ai' && (
                      <div className="flex items-center space-x-2 mb-2">
                        <Bot className="h-4 w-4" />
                        <span className="text-xs font-medium">AI Tutor</span>
                      </div>
                    )}
                    
                    <p>{message.content}</p>
                    
                    {message.corrections && message.corrections.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-current/20">
                        <div className="text-xs font-medium mb-1 flex items-center">
                          <Lightbulb className="h-3 w-3 mr-1" />
                          Suggestions:
                        </div>
                        {message.corrections.map((correction, index) => (
                          <div key={index} className="text-xs opacity-90">
                            &ldquo;{correction.corrected}&rdquo; - {correction.explanation}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-muted rounded-lg p-3 flex items-center space-x-2">
                  <Bot className="h-4 w-4" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsListening(!isListening)}
                className={isListening ? 'bg-red-500 text-white' : ''}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              
              <Input
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1"
                disabled={isTyping}
              />
              
              <Button 
                onClick={handleSendMessage}
                disabled={!currentMessage.trim() || isTyping}
                size="sm"
              >
                <Send className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={resetConversation}
              >
                <RefreshCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
