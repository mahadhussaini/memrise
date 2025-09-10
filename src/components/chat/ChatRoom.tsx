'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSocket } from '@/providers/SocketProvider';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { formatDistanceToNow } from 'date-fns';
import {
  Send,
  Languages,
  Volume2,
  Users,
  Settings,
  Mic,
  MicOff,
  Phone
} from 'lucide-react';

interface ChatRoomProps {
  roomId: string;
  roomName: string;
  language: string;
}

export function ChatRoom({ roomId, roomName, language }: ChatRoomProps) {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { isConnected, isUsingMock, joinRoom, leaveRoom, sendMessage, sendTyping } = useSocket();
  const { messages, typingUsers } = useChatStore();
  const { user } = useAuthStore();

  // Join room on mount
  useEffect(() => {
    if (isConnected && roomId) {
      joinRoom(roomId);
    }

    return () => {
      if (roomId) {
        leaveRoom(roomId);
      }
    };
  }, [isConnected, roomId, joinRoom, leaveRoom]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing indicator
  useEffect(() => {
    if (isTyping) {
      sendTyping(roomId, true);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        sendTyping(roomId, false);
      }, 1000);
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [isTyping, roomId, sendTyping]);

  const handleSendMessage = () => {
    if (!message.trim() || !user) return;

    sendMessage(roomId, message.trim());
    setMessage('');
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (value: string) => {
    setMessage(value);
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
    }
  };

  const translateMessage = async (messageId: string, text: string) => {
    // Mock translation - replace with actual translation API
    const mockTranslations: Record<string, string> = {
      'hello': 'hola',
      'how are you': 'cómo estás',
      'good morning': 'buenos días',
      'thank you': 'gracias',
    };
    
    const translated = mockTranslations[text.toLowerCase()] || `[Translated: ${text}]`;
    
    // Update message with translation (this would typically be done via API)
    console.log(`Translating message ${messageId}: ${translated}`);
  };

  const speakMessage = (text: string, language: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'es' ? 'es-ES' : 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      {/* Header */}
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center text-white font-medium">
              {roomName[0].toUpperCase()}
            </div>
            <div>
              <CardTitle className="text-lg">{roomName}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground">
                  <div className={`h-2 w-2 rounded-full mr-2 ${
                    isConnected ? (isUsingMock ? 'bg-yellow-500' : 'bg-green-500') : 'bg-red-500'
                  }`} />
                  <span>
                    {isConnected
                      ? (isUsingMock ? 'Mock Mode' : 'Connected')
                      : 'Connecting...'
                    }
                  </span>
                  {isUsingMock && (
                    <span className="ml-2 text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                      Demo
                    </span>
                  )}
                  <span className="mx-2">•</span>
                  <Users className="h-3 w-3 mr-1" />
                  <span>{isUsingMock ? 'AI Assistant' : '12 online'}</span>
                </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTranslations(!showTranslations)}
              className={showTranslations ? 'bg-primary/10 text-primary' : ''}
            >
              <Languages className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" size="sm">
              <Phone className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Welcome to {roomName}!</p>
              <p className="text-sm">Start a conversation to practice {language}</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.userId === user?.id ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[70%] ${msg.userId === user?.id ? 'order-1' : 'order-2'}`}>
                {/* Message bubble */}
                <div
                  className={`rounded-lg px-4 py-2 ${
                    msg.userId === user?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {msg.userId !== user?.id && (
                    <div className="text-xs font-medium mb-1 opacity-70">
                      {msg.username}
                    </div>
                  )}
                  <p className="text-sm">{msg.content}</p>
                  
                  {/* Translation */}
                  {showTranslations && msg.translation && (
                    <div className="mt-2 pt-2 border-t border-current/20">
                      <p className="text-xs opacity-75">{msg.translation}</p>
                    </div>
                  )}
                  
                  {/* Grammar corrections */}
                  {msg.corrections && msg.corrections.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-current/20">
                      <p className="text-xs opacity-75">💡 Suggestions:</p>
                      {msg.corrections.map((correction, index) => (
                        <p key={index} className="text-xs opacity-75">
                          &ldquo;{correction.corrected}&rdquo; - {correction.explanation}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Message actions */}
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                  </span>
                  
                  {msg.userId !== user?.id && (
                    <>
                      <button
                        onClick={() => speakMessage(msg.content, msg.originalLanguage)}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                      
                      {!msg.translation && (
                        <button
                          onClick={() => translateMessage(msg.id, msg.content)}
                          className="text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Languages className="h-3 w-3" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* Typing indicators */}
        {typingUsers.length > 0 && (
          <div className="flex items-center space-x-2 text-muted-foreground">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
            <span className="text-sm">
              {typingUsers.length === 1 
                ? `${typingUsers[0]} is typing...`
                : `${typingUsers.length} people are typing...`
              }
            </span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsRecording(!isRecording)}
            className={isRecording ? 'bg-red-500 text-white' : ''}
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          
          <div className="flex-1">
            <Input
              value={message}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Type a message in ${language}...`}
              disabled={!isConnected}
            />
          </div>
          
          <Button 
            onClick={handleSendMessage}
            disabled={!message.trim() || !isConnected}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
