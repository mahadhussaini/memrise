import { create } from 'zustand';
import { ChatRoom, ChatMessage } from '@/types';

interface ChatState {
  currentRoom: ChatRoom | null;
  rooms: ChatRoom[];
  messages: ChatMessage[];
  isConnected: boolean;
  isTyping: boolean;
  typingUsers: string[];
  
  // Actions
  setCurrentRoom: (room: ChatRoom | null) => void;
  setRooms: (rooms: ChatRoom[]) => void;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  setConnected: (connected: boolean) => void;
  setTyping: (typing: boolean) => void;
  addTypingUser: (username: string) => void;
  removeTypingUser: (username: string) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  currentRoom: null,
  rooms: [],
  messages: [],
  isConnected: false,
  isTyping: false,
  typingUsers: [],

  setCurrentRoom: (room) => set({ currentRoom: room, messages: [] }),
  
  setRooms: (rooms) => set({ rooms }),
  
  addMessage: (message) => {
    const { messages } = get();
    set({ messages: [...messages, message] });
  },
  
  updateMessage: (messageId, updates) => {
    const { messages } = get();
    const updatedMessages = messages.map(msg => 
      msg.id === messageId ? { ...msg, ...updates } : msg
    );
    set({ messages: updatedMessages });
  },
  
  setConnected: (isConnected) => set({ isConnected }),
  
  setTyping: (isTyping) => set({ isTyping }),
  
  addTypingUser: (username) => {
    const { typingUsers } = get();
    if (!typingUsers.includes(username)) {
      set({ typingUsers: [...typingUsers, username] });
    }
  },
  
  removeTypingUser: (username) => {
    const { typingUsers } = get();
    set({ typingUsers: typingUsers.filter(user => user !== username) });
  },
  
  clearMessages: () => set({ messages: [] }),
}));
