'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ChatRoom } from './ChatRoom';
import { getLanguageFlag } from '@/lib/utils';
import {
  Search,
  Plus,
  Users,
  MessageCircle,
  Zap
} from 'lucide-react';

interface ChatRoomsListProps {
  onCreateRoom?: () => void;
}

export function ChatRoomsList({ onCreateRoom }: ChatRoomsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // Mock data - replace with actual API calls
  const chatRooms = [
    {
      id: '1',
      name: 'Spanish Beginners',
      description: 'Practice basic Spanish conversations',
      language: 'es',
      level: 'beginner',
      participants: 24,
      isActive: true,
      recentActivity: '2 min ago',
      category: 'general'
    },
    {
      id: '2',
      name: 'French Coffee Chat',
      description: 'Casual French conversation over coffee topics',
      language: 'fr',
      level: 'intermediate',
      participants: 12,
      isActive: true,
      recentActivity: '5 min ago',
      category: 'culture'
    },
    {
      id: '3',
      name: 'German Grammar Help',
      description: 'Get help with German grammar questions',
      language: 'de',
      level: 'intermediate',
      participants: 8,
      isActive: true,
      recentActivity: '10 min ago',
      category: 'grammar'
    },
    {
      id: '4',
      name: 'Japanese Anime Discussion',
      description: 'Discuss anime in Japanese',
      language: 'ja',
      level: 'advanced',
      participants: 18,
      isActive: true,
      recentActivity: '1 min ago',
      category: 'entertainment'
    },
    {
      id: '5',
      name: 'English Pronunciation',
      description: 'Practice English pronunciation together',
      language: 'en',
      level: 'beginner',
      participants: 31,
      isActive: true,
      recentActivity: 'Just now',
      category: 'pronunciation'
    },
    {
      id: '6',
      name: 'Italian Cooking Terms',
      description: 'Learn Italian through cooking vocabulary',
      language: 'it',
      level: 'beginner',
      participants: 15,
      isActive: false,
      recentActivity: '1 hour ago',
      category: 'cooking'
    }
  ];

  const languages = [
    { code: 'all', name: 'All Languages', flag: '🌍' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  ];

  const filteredRooms = chatRooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         room.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = selectedLevel === 'all' || room.level === selectedLevel;
    const matchesLanguage = selectedLanguage === 'all' || room.language === selectedLanguage;
    
    return matchesSearch && matchesLevel && matchesLanguage;
  });

  const joinRoom = (roomId: string) => {
    setActiveRoomId(roomId);
  };

  if (activeRoomId) {
    const room = chatRooms.find(r => r.id === activeRoomId);
    if (room) {
      return (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setActiveRoomId(null)}
            >
              ← Back to Rooms
            </Button>
            <span className="text-sm text-muted-foreground">
              You&apos;re in: {room.name}
            </span>
          </div>
          
          <ChatRoom
            roomId={room.id}
            roomName={room.name}
            language={room.language}
          />
        </div>
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Chat Rooms</h1>
          <p className="text-muted-foreground">
            Practice languages with learners from around the world
          </p>
        </div>
        
        <Button onClick={onCreateRoom}>
          <Plus className="h-4 w-4 mr-2" />
          Create Room
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Rooms</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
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

            <div className="space-y-2">
              <label className="text-sm font-medium">Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Popular Categories */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Popular Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {['general', 'grammar', 'pronunciation', 'culture', 'business', 'entertainment'].map(category => (
            <Button
              key={category}
              variant="outline"
              size="sm"
              className="justify-start capitalize"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Rooms Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            Available Rooms ({filteredRooms.length})
          </h2>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className="flex items-center">
              <div className="h-2 w-2 rounded-full bg-green-500 mr-2" />
              <span>Active</span>
            </div>
            <div className="flex items-center">
              <div className="h-2 w-2 rounded-full bg-gray-400 mr-2" />
              <span>Inactive</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <Card 
              key={room.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => joinRoom(room.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                      {getLanguageFlag(room.language)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{room.name}</CardTitle>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span className="capitalize">{room.level}</span>
                        <span>•</span>
                        <span className="capitalize">{room.category}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`h-3 w-3 rounded-full ${room.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {room.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      <span>{room.participants}</span>
                    </div>
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span>{room.recentActivity}</span>
                    </div>
                  </div>
                  
                  {room.isActive && (
                    <div className="flex items-center text-green-600 text-sm">
                      <Zap className="h-4 w-4 mr-1" />
                      <span>Live</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <Card className="p-12 text-center">
            <MessageCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No rooms found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or create a new room to get started
            </p>
            <Button onClick={onCreateRoom}>
              <Plus className="h-4 w-4 mr-2" />
              Create New Room
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
