'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { User } from '@/types';
import { 
  User as UserIcon, 
  Globe, 
  Target, 
  Settings, 
  Trophy,
  Camera,
  Save,
  X
} from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'languages' | 'preferences'>('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    nativeLanguage: user?.profile.nativeLanguage || 'en',
    learningLanguages: user?.profile.learningLanguages || [],
    currentLevel: user?.profile.currentLevel || 'beginner',
    dailyGoal: user?.profile.dailyGoal || 30,
    preferences: {
      darkMode: user?.profile.preferences.darkMode || false,
      notifications: user?.profile.preferences.notifications !== undefined ? user.profile.preferences.notifications : true,
      voiceEnabled: user?.profile.preferences.voiceEnabled !== undefined ? user.profile.preferences.voiceEnabled : true,
      autoTranslate: user?.profile.preferences.autoTranslate !== undefined ? user.profile.preferences.autoTranslate : true,
      difficultyLevel: user?.profile.preferences.difficultyLevel || 'medium',
    }
  });

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  ];

  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username,
        email: user.email,
        nativeLanguage: user.profile.nativeLanguage,
        learningLanguages: user.profile.learningLanguages,
        currentLevel: user.profile.currentLevel,
        dailyGoal: user.profile.dailyGoal,
        preferences: user.profile.preferences,
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedUser: User = {
        ...user,
        username: profileData.username,
        email: profileData.email,
        profile: {
          ...user.profile,
          nativeLanguage: profileData.nativeLanguage,
          learningLanguages: profileData.learningLanguages,
          currentLevel: profileData.currentLevel,
          dailyGoal: profileData.dailyGoal,
          preferences: profileData.preferences,
        },
      };

      setUser(updatedUser);
      onClose();
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLearningLanguage = (languageCode: string) => {
    setProfileData(prev => ({
      ...prev,
      learningLanguages: prev.learningLanguages.includes(languageCode)
        ? prev.learningLanguages.filter(lang => lang !== languageCode)
        : [...prev.learningLanguages, languageCode]
    }));
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'languages', label: 'Languages', icon: Globe },
    { id: 'preferences', label: 'Preferences', icon: Settings },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="flex flex-col h-[600px]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Profile Settings</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-48 border-r bg-muted/30 p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'profile' | 'languages' | 'preferences')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                      {user?.username[0].toUpperCase()}
                    </div>
                    <button className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{user?.username}</h3>
                    <p className="text-muted-foreground">{user?.email}</p>
                    <div className="flex items-center mt-2">
                      <Trophy className="h-4 w-4 text-yellow-500 mr-1" />
                      <span className="text-sm">{user?.profile.totalXP} XP</span>
                      <span className="mx-2">•</span>
                      <span className="text-sm">{user?.profile.streak} day streak</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Username"
                    value={profileData.username}
                    onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Enter username"
                  />
                  
                  <Input
                    label="Email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email"
                  />

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Learning Level</label>
                    <select
                      value={profileData.currentLevel}
                      onChange={(e) => setProfileData(prev => ({ ...prev, currentLevel: e.target.value as 'beginner' | 'intermediate' | 'advanced' }))}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Daily XP Goal</label>
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <input
                        type="range"
                        min="10"
                        max="100"
                        step="10"
                        value={profileData.dailyGoal}
                        onChange={(e) => setProfileData(prev => ({ ...prev, dailyGoal: parseInt(e.target.value) }))}
                        className="flex-1"
                      />
                      <span className="text-sm font-medium w-12">{profileData.dailyGoal} XP</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'languages' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Native Language</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {languages.map((language) => (
                      <button
                        key={`native-${language.code}`}
                        onClick={() => setProfileData(prev => ({ ...prev, nativeLanguage: language.code }))}
                        className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                          profileData.nativeLanguage === language.code
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'hover:bg-accent'
                        }`}
                      >
                        <span className="text-xl">{language.flag}</span>
                        <span className="text-sm font-medium">{language.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Learning Languages</h3>
                  <p className="text-sm text-muted-foreground mb-4">Select all languages you want to learn</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {languages
                      .filter(lang => lang.code !== profileData.nativeLanguage)
                      .map((language) => (
                        <button
                          key={`learning-${language.code}`}
                          onClick={() => toggleLearningLanguage(language.code)}
                          className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                            profileData.learningLanguages.includes(language.code)
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'hover:bg-accent'
                          }`}
                        >
                          <span className="text-xl">{language.flag}</span>
                          <span className="text-sm font-medium">{language.name}</span>
                          {profileData.learningLanguages.includes(language.code) && (
                            <div className="ml-auto h-2 w-2 rounded-full bg-primary" />
                          )}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Learning Preferences</CardTitle>
                    <CardDescription>Customize your learning experience</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Auto-translate messages</h4>
                        <p className="text-sm text-muted-foreground">Automatically show translations in chat</p>
                      </div>
                      <button
                        onClick={() => setProfileData(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, autoTranslate: !prev.preferences.autoTranslate }
                        }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          profileData.preferences.autoTranslate ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            profileData.preferences.autoTranslate ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Voice features</h4>
                        <p className="text-sm text-muted-foreground">Enable pronunciation practice and voice chat</p>
                      </div>
                      <button
                        onClick={() => setProfileData(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, voiceEnabled: !prev.preferences.voiceEnabled }
                        }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          profileData.preferences.voiceEnabled ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            profileData.preferences.voiceEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Push notifications</h4>
                        <p className="text-sm text-muted-foreground">Get notified about your progress and reminders</p>
                      </div>
                      <button
                        onClick={() => setProfileData(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, notifications: !prev.preferences.notifications }
                        }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          profileData.preferences.notifications ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            profileData.preferences.notifications ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Difficulty Level</label>
                      <select
                        value={profileData.preferences.difficultyLevel}
                        onChange={(e) => setProfileData(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, difficultyLevel: e.target.value as 'easy' | 'medium' | 'hard' }
                        }))}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isLoading}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}
