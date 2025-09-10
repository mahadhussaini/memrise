'use client';

import { Header } from '@/components/layout/Header';
import { ChatRoomsList } from '@/components/chat/ChatRoomsList';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <ChatRoomsList />
      </main>
    </div>
  );
}
