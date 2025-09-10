'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { ChatMessage, MessageEvent, JoinRoomEvent } from '@/types';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  isUsingMock: boolean;
  connectionError: string | null;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  sendMessage: (roomId: string, message: string) => void;
  sendTyping: (roomId: string, isTyping: boolean) => void;
  disconnect: () => void;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isUsingMock, setIsUsingMock] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { user } = useAuthStore();
  const { addMessage, setConnected, addTypingUser, removeTypingUser } = useChatStore();
  const currentRoomRef = useRef<string | null>(null);

  // Mock socket implementation for when no server is available
  const createMockSocket = useCallback((): Socket => {
    const mockSocket = {
      connected: true,
      on: (event: string, callback: (...args: unknown[]) => void) => {
        // Mock event handlers
        if (event === 'connect') {
          setTimeout(() => callback(), 100);
        }
      },
      off: () => {},
      emit: (event: string, data?: unknown) => {
        // Mock emit responses
        if (event === 'join_room') {
          setTimeout(() => {
            // Simulate other users in room
            const mockUsers = ['Alice', 'Bob', 'Charlie'];
            mockUsers.forEach(username => {
              if (username !== user?.username) {
                addTypingUser(username);
                setTimeout(() => removeTypingUser(username), 2000);
              }
            });
          }, 1000);
        } else if (event === 'message' && data && typeof data === 'object' && 'roomId' in data && 'message' in data) {
          // Simulate AI response after user message
          const messageData = data as { roomId: string; message: { content: string } };
          setTimeout(() => {
            const mockResponse: ChatMessage = {
              id: `mock-${Date.now()}`,
              roomId: messageData.roomId,
              userId: 'ai-assistant',
              username: 'AI Assistant',
              content: getMockResponse(messageData.message.content),
              timestamp: new Date(),
              originalLanguage: 'en',
              type: 'text'
            };
            addMessage(mockResponse);
          }, 1500 + Math.random() * 2000);
        }
        return mockSocket;
      },
      disconnect: () => {
        setIsConnected(false);
        setConnected(false);
      },
      connect: () => {
        setIsConnected(true);
        setConnected(true);
      }
    };
    return mockSocket as Socket;
  }, [addMessage, addTypingUser, removeTypingUser, setConnected, user?.username]);

  // Generate mock AI responses
  const getMockResponse = (userMessage?: string): string => {
    let responses = [
      "That's interesting! Could you tell me more about that?",
      "Great point! I think you're making good progress.",
      "I understand. Let me help you practice that phrase.",
      "Excellent pronunciation! Keep up the good work.",
      "That sounds right to me. Want to try another one?",
      "Perfect! You're really improving quickly.",
      "Good job! Try saying it a bit faster this time.",
      "I can hear your improvement! You're doing great.",
      "That's almost perfect! Just a small adjustment needed.",
      "Wonderful! You're speaking very naturally now."
    ];

    // Generate contextually relevant responses based on user message
    if (userMessage) {
      const message = userMessage.toLowerCase();

      if (message.includes('hello') || message.includes('hi')) {
        responses = [
          "Hello! How are you today?",
          "Hi there! Ready to practice some language?",
          "Greetings! Let's continue your learning journey.",
          "Hey! Great to see you practicing!"
        ];
      } else if (message.includes('help') || message.includes('difficult')) {
        responses = [
          "I'm here to help! Let's break this down together.",
          "No problem! Let me explain that step by step.",
          "I understand this can be challenging. Let's practice slowly.",
          "Don't worry! Everyone finds this tricky at first."
        ];
      } else if (message.includes('good') || message.includes('great') || message.includes('well')) {
        responses = [
          "Excellent! You're doing really well.",
          "Fantastic progress! Keep it up!",
          "That's great! Your hard work is paying off.",
          "Wonderful! I can hear your improvement."
        ];
      } else if (message.includes('sorry') || message.includes('wrong')) {
        responses = [
          "No need to apologize! Let's try again.",
          "That's okay! Everyone makes mistakes when learning.",
          "Don't worry about it! Let's practice that again.",
          "No problem at all! Mistakes help us learn."
        ];
      } else if (message.includes('bye') || message.includes('goodbye')) {
        responses = [
          "Goodbye! Keep practicing and see you next time!",
          "See you later! Don't forget to review what we learned.",
          "Farewell! You're making great progress.",
          "Until next time! Keep up the excellent work!"
        ];
      } else if (message.includes('?') || message.includes('what') || message.includes('how')) {
        responses = [
          "Great question! Let me explain that for you.",
          "That's a very good question. Here's how it works:",
          "I'm glad you asked! This is an important concept.",
          "Excellent question! Let me help clarify that."
        ];
      }
    }

    return responses[Math.floor(Math.random() * responses.length)];
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only initialize socket on client side
    if (!mounted || !user) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

    // First try to connect to real server
    try {
      const newSocket = io(socketUrl, {
        auth: {
          userId: user.id,
          username: user.username,
        },
        timeout: 5000, // 5 second timeout
        forceNew: true,
      });

      // Set up event handlers
      newSocket.on('connect', () => {
        console.log('✅ Connected to Socket.io server');
        setIsConnected(true);
        setConnected(true);
        setConnectionError(null);
        setIsUsingMock(false);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Disconnected from Socket.io server');
        setIsConnected(false);
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.warn('⚠️ Socket.io connection failed, using mock:', error.message);
        setConnectionError(error.message);
        setIsUsingMock(true);

        // Switch to mock socket
        const mockSocket = createMockSocket();
        setSocket(mockSocket);
        setIsConnected(true);
        setConnected(true);
      });

      newSocket.on('message', (data: MessageEvent) => {
        addMessage(data.message);
      });

      newSocket.on('user_typing', ({ username, roomId }: { username: string; roomId: string }) => {
        if (roomId === currentRoomRef.current && username !== user.username) {
          addTypingUser(username);
        }
      });

      newSocket.on('user_stopped_typing', ({ username, roomId }: { username: string; roomId: string }) => {
        if (roomId === currentRoomRef.current) {
          removeTypingUser(username);
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } catch (error) {
      console.warn('❌ Failed to initialize Socket.io, using mock:', error);
      setConnectionError('Socket.io initialization failed');
      setIsUsingMock(true);

      // Use mock socket immediately
      const mockSocket = createMockSocket();
      setSocket(mockSocket);
      setIsConnected(true);
      setConnected(true);
    }
  }, [user, mounted, addMessage, setConnected, addTypingUser, removeTypingUser, isUsingMock, createMockSocket]);

  const joinRoom = (roomId: string) => {
    if (socket && user) {
      if (isUsingMock) {
        // Mock room joining
        currentRoomRef.current = roomId;
        setTimeout(() => {
          addTypingUser('AI Assistant');
          setTimeout(() => removeTypingUser('AI Assistant'), 3000);
        }, 500);
      } else {
        socket.emit('join_room', { roomId, userId: user.id } as JoinRoomEvent);
        currentRoomRef.current = roomId;
      }
    }
  };

  const leaveRoom = (roomId: string) => {
    if (socket && user) {
      if (isUsingMock) {
        // Mock room leaving
        if (currentRoomRef.current === roomId) {
          currentRoomRef.current = null;
        }
      } else {
        socket.emit('leave_room', { roomId, userId: user.id });
        if (currentRoomRef.current === roomId) {
          currentRoomRef.current = null;
        }
      }
    }
  };

  const sendMessage = (roomId: string, content: string) => {
    if (socket && user) {
      const message: Partial<ChatMessage> = {
        roomId,
        userId: user.id,
        username: user.username,
        content,
        originalLanguage: user.profile.nativeLanguage,
        timestamp: new Date(),
        type: 'text',
      };

      if (isUsingMock) {
        // Handle message locally and generate mock response
        addMessage(message as ChatMessage);
        setTimeout(() => {
          const mockResponse: ChatMessage = {
            id: `mock-${Date.now()}`,
            roomId,
            userId: 'ai-assistant',
            username: 'AI Assistant',
            content: getMockResponse(content),
            timestamp: new Date(),
            originalLanguage: 'en',
            type: 'text'
          };
          addMessage(mockResponse);
        }, 1500 + Math.random() * 2000);
      } else {
        socket.emit('message', { roomId, message } as MessageEvent);
      }
    }
  };

  const sendTyping = (roomId: string, isTyping: boolean) => {
    if (socket && user) {
      if (isUsingMock) {
        // Mock typing indicator
        if (isTyping) {
          addTypingUser(user.username);
        } else {
          removeTypingUser(user.username);
        }
      } else {
        socket.emit(isTyping ? 'typing' : 'stop_typing', {
          roomId,
          username: user.username,
        });
      }
    }
  };

  const disconnect = useCallback(() => {
    if (socket) {
      socket.disconnect();
    }
    setIsConnected(false);
    setConnected(false);
  }, [socket, setConnected]);

  const reconnect = useCallback(() => {
    if (socket) {
      socket.connect();
    }
  }, [socket]);

  const value: SocketContextType = {
    socket,
    isConnected,
    isUsingMock,
    connectionError,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    disconnect,
    reconnect,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}
