'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import {
  Users,
  UserPlus,
  MessageCircle,
  Search,
  Heart,
  MessageSquare,
  Share,
  Video,
  Plus,
  Check,
  Globe,
  Target,
  Clock,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

interface Friend {
  id: string;
  username: string;
  avatar?: string;
  level: string;
  language: string;
  streak: number;
  totalXP: number;
  status: 'online' | 'offline' | 'studying';
  lastActive: Date;
  mutualFriends: number;
  studyCompatibility: number;
}

interface StudyGroup {
  id: string;
  name: string;
  description: string;
  language: string;
  level: string;
  members: number;
  maxMembers: number;
  isPrivate: boolean;
  schedule: {
    day: string;
    time: string;
    timezone: string;
  }[];
  topics: string[];
  admin: string;
  joined: boolean;
  lastActivity: Date;
}

interface Post {
  id: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
    level: string;
  };
  content: string;
  type: 'achievement' | 'question' | 'tip' | 'milestone';
  timestamp: Date;
  likes: number;
  comments: number;
  liked: boolean;
  language?: string;
  achievement?: {
    title: string;
    icon: string;
    description: string;
  };
}

export function SocialHub() {
  const [activeTab, setActiveTab] = useState<'friends' | 'groups' | 'feed' | 'discover'>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const {} = useAuthStore();

  // Mock data
  const friends: Friend[] = [
    {
      id: '1',
      username: 'SpanishMaster',
      level: 'Advanced',
      language: 'Spanish',
      streak: 45,
      totalXP: 5420,
      status: 'online',
      lastActive: new Date(),
      mutualFriends: 3,
      studyCompatibility: 85
    },
    {
      id: '2',
      username: 'FrenchLearner',
      level: 'Intermediate',
      language: 'French',
      streak: 12,
      totalXP: 2150,
      status: 'studying',
      lastActive: new Date(Date.now() - 30 * 60000),
      mutualFriends: 1,
      studyCompatibility: 72
    },
    {
      id: '3',
      username: 'PolyglotPro',
      level: 'Expert',
      language: 'Multiple',
      streak: 120,
      totalXP: 15680,
      status: 'offline',
      lastActive: new Date(Date.now() - 2 * 60 * 60000),
      mutualFriends: 5,
      studyCompatibility: 95
    }
  ];

  const studyGroups: StudyGroup[] = [
    {
      id: '1',
      name: 'Spanish Conversation Circle',
      description: 'Practice Spanish conversation in a friendly environment',
      language: 'Spanish',
      level: 'Intermediate',
      members: 12,
      maxMembers: 15,
      isPrivate: false,
      schedule: [
        { day: 'Tuesday', time: '7:00 PM', timezone: 'EST' },
        { day: 'Friday', time: '6:00 PM', timezone: 'EST' }
      ],
      topics: ['Daily Life', 'Travel', 'Food'],
      admin: 'SpanishMaster',
      joined: true,
      lastActivity: new Date(Date.now() - 1 * 60 * 60000)
    },
    {
      id: '2',
      name: 'French Grammar Workshop',
      description: 'Master French grammar together',
      language: 'French',
      level: 'Advanced',
      members: 8,
      maxMembers: 10,
      isPrivate: false,
      schedule: [
        { day: 'Sunday', time: '3:00 PM', timezone: 'EST' }
      ],
      topics: ['Grammar', 'Writing', 'Literature'],
      admin: 'FrenchProfessor',
      joined: false,
      lastActivity: new Date(Date.now() - 30 * 60000)
    }
  ];

  const feedPosts: Post[] = [
    {
      id: '1',
      author: {
        id: '1',
        username: 'SpanishMaster',
        level: 'Advanced'
      },
      content: 'Just completed my 50th lesson! The subjunctive mood is finally making sense 🎉',
      type: 'milestone',
      timestamp: new Date(Date.now() - 30 * 60000),
      likes: 24,
      comments: 5,
      liked: false,
      language: 'Spanish',
      achievement: {
        title: '50 Lessons Completed',
        icon: '🎓',
        description: 'Completed 50 language lessons'
      }
    },
    {
      id: '2',
      author: {
        id: '2',
        username: 'FrenchLearner',
        level: 'Intermediate'
      },
      content: 'Can anyone explain the difference between "savoir" and "connaître"? I keep mixing them up!',
      type: 'question',
      timestamp: new Date(Date.now() - 2 * 60 * 60000),
      likes: 8,
      comments: 12,
      liked: true,
      language: 'French'
    },
    {
      id: '3',
      author: {
        id: '3',
        username: 'PolyglotPro',
        level: 'Expert'
      },
      content: 'Pro tip: Listen to podcasts in your target language while commuting. It\'s amazing how much you pick up passively!',
      type: 'tip',
      timestamp: new Date(Date.now() - 4 * 60 * 60000),
      likes: 156,
      comments: 23,
      liked: true
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'studying': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'studying': return 'Studying';
      default: return 'Offline';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return `${minutes}m ago`;
  };

  const renderFriendsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Friends ({friends.length})</h2>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Find Friends
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {friends.map((friend) => (
          <Card key={friend.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="relative">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {friend.username[0].toUpperCase()}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${getStatusColor(friend.status)}`} />
                </div>
                
                <div className="flex-1">
                  <h3 className="font-semibold">{friend.username}</h3>
                  <p className="text-sm text-muted-foreground">{friend.level} • {friend.language}</p>
                  <p className="text-xs text-muted-foreground">{getStatusText(friend.status)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center text-sm mb-4">
                <div>
                  <div className="font-bold text-orange-600">{friend.streak}</div>
                  <div className="text-muted-foreground">Streak</div>
                </div>
                <div>
                  <div className="font-bold text-blue-600">{friend.totalXP.toLocaleString()}</div>
                  <div className="text-muted-foreground">XP</div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button size="sm" className="flex-1">
                  <MessageCircle className="h-4 w-4 mr-1" />
                  Chat
                </Button>
                <Button variant="outline" size="sm">
                  <Video className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderGroupsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Study Groups</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Group
        </Button>
      </div>

      <div className="space-y-4">
        {studyGroups.map((group) => (
          <Card key={group.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold">{group.name}</h3>
                  <p className="text-muted-foreground">{group.description}</p>
                </div>
                
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">
                    {group.members}/{group.maxMembers} members
                  </div>
                  {group.joined ? (
                    <Button variant="outline" size="sm" className="mt-2">
                      <Check className="h-4 w-4 mr-1" />
                      Joined
                    </Button>
                  ) : (
                    <Button size="sm" className="mt-2">
                      Join Group
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{group.language}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{group.level}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formatTimeAgo(group.lastActivity)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {group.topics.map((topic, index) => (
                  <span key={index} className="px-2 py-1 bg-muted rounded-full text-xs">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="text-sm text-muted-foreground">
                <strong>Schedule:</strong> {group.schedule.map(s => `${s.day} ${s.time}`).join(', ')}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderFeedTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Community Feed</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Share Update
        </Button>
      </div>

      <div className="space-y-4">
        {feedPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center text-white font-bold">
                  {post.author.username[0].toUpperCase()}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-semibold">{post.author.username}</h4>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{post.author.level}</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{formatTimeAgo(post.timestamp)}</span>
                  </div>

                  {post.achievement && (
                    <div className="mb-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{post.achievement.icon}</span>
                        <div>
                          <h5 className="font-semibold text-yellow-800 dark:text-yellow-200">
                            {post.achievement.title}
                          </h5>
                          <p className="text-sm text-yellow-700 dark:text-yellow-300">
                            {post.achievement.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-sm mb-3">{post.content}</p>

                  <div className="flex items-center space-x-4">
                    <button className={`flex items-center space-x-1 text-sm ${post.liked ? 'text-red-500' : 'text-muted-foreground'} hover:text-red-500 transition-colors`}>
                      <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                      <span>{post.likes}</span>
                    </button>
                    
                    <button className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-blue-500 transition-colors">
                      <MessageSquare className="h-4 w-4" />
                      <span>{post.comments}</span>
                    </button>
                    
                    <button className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-green-500 transition-colors">
                      <Share className="h-4 w-4" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderDiscoverTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Discover</h2>
        <p className="text-muted-foreground">Find new friends and study partners</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search by username or language..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Mock suggested users */}
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 text-center">
              <div className="h-16 w-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                U{i}
              </div>
              
              <h3 className="font-semibold mb-1">User{i}Learning</h3>
              <p className="text-sm text-muted-foreground mb-2">Intermediate Spanish</p>
              <p className="text-xs text-muted-foreground mb-4">
                {Math.floor(Math.random() * 5) + 1} mutual friends
              </p>
              
              <div className="flex space-x-2">
                <Button size="sm" className="flex-1">
                  <UserPlus className="h-4 w-4 mr-1" />
                  Add
                </Button>
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <Image
          src="/logo.svg"
          alt="Memrise Logo"
          width={120}
          height={48}
          className="h-12 w-auto mx-auto mb-4 opacity-80"
        />
        <h1 className="text-4xl font-bold mb-4">Social Learning Hub</h1>
        <p className="text-xl text-muted-foreground">
          Connect with fellow learners and accelerate your progress together
        </p>
      </div>

      {/* Navigation Tabs */}
      <Card>
        <CardContent className="p-2">
          <div className="flex space-x-1">
            {[
              { id: 'feed', label: 'Feed', icon: MessageSquare },
              { id: 'friends', label: 'Friends', icon: Users },
              { id: 'groups', label: 'Groups', icon: Users },
              { id: 'discover', label: 'Discover', icon: Search }
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'ghost'}
                onClick={() => setActiveTab(tab.id as 'friends' | 'groups' | 'feed' | 'discover')}
                className="flex-1"
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'friends' && renderFriendsTab()}
          {activeTab === 'groups' && renderGroupsTab()}
          {activeTab === 'feed' && renderFeedTab()}
          {activeTab === 'discover' && renderDiscoverTab()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
