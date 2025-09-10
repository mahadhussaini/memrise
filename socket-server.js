import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Store connected users and rooms
const connectedUsers = new Map();
const chatRooms = new Map();

// Mock responses for AI assistant
const getMockResponse = () => {
  const responses = [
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
  return responses[Math.floor(Math.random() * responses.length)];
};

io.on('connection', (socket) => {
  console.log('🟢 User connected:', socket.id);

  // Handle authentication
  socket.on('authenticate', (data) => {
    const { userId, username } = data;
    connectedUsers.set(socket.id, { userId, username });
    console.log(`✅ Authenticated: ${username} (${userId})`);
  });

  // Handle joining rooms
  socket.on('join_room', (data) => {
    const { roomId } = data;
    socket.join(roomId);

    if (!chatRooms.has(roomId)) {
      chatRooms.set(roomId, new Set());
    }
    chatRooms.get(roomId).add(socket.id);

    console.log(`📥 ${connectedUsers.get(socket.id)?.username} joined room: ${roomId}`);

    // Notify other users in the room
    socket.to(roomId).emit('user_joined', {
      username: connectedUsers.get(socket.id)?.username,
      roomId
    });

    // Send room info
    const roomSize = chatRooms.get(roomId).size;
    io.to(roomId).emit('room_info', { roomId, userCount: roomSize });
  });

  // Handle leaving rooms
  socket.on('leave_room', (data) => {
    const { roomId } = data;
    socket.leave(roomId);

    if (chatRooms.has(roomId)) {
      chatRooms.get(roomId).delete(socket.id);

      if (chatRooms.get(roomId).size === 0) {
        chatRooms.delete(roomId);
      }
    }

    console.log(`📤 ${connectedUsers.get(socket.id)?.username} left room: ${roomId}`);

    // Notify other users in the room
    socket.to(roomId).emit('user_left', {
      username: connectedUsers.get(socket.id)?.username,
      roomId
    });
  });

  // Handle messages
  socket.on('message', (data) => {
    const { roomId, message } = data;
    const user = connectedUsers.get(socket.id);

    if (!user) return;

    console.log(`💬 ${user.username} in ${roomId}: ${message.content}`);

    // Broadcast message to room
    io.to(roomId).emit('message', {
      message: {
        ...message,
        userId: user.userId,
        username: user.username,
        timestamp: new Date()
      }
    });

    // Generate AI response if in a room (simulate AI assistant)
    setTimeout(() => {
      if (chatRooms.has(roomId) && chatRooms.get(roomId).size > 0) {
        const aiResponse = {
          id: `ai-${Date.now()}`,
          userId: 'ai-assistant',
          username: 'AI Assistant',
          content: getMockResponse(),
          timestamp: new Date(),
          originalLanguage: 'en',
          type: 'text'
        };

        io.to(roomId).emit('message', { message: aiResponse });
      }
    }, 1500 + Math.random() * 2000);
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user_typing', { username, roomId });
  });

  socket.on('stop_typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user_stopped_typing', { username, roomId });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    console.log('🔴 User disconnected:', user?.username || socket.id);

    // Remove from all rooms
    for (const [roomId, sockets] of chatRooms.entries()) {
      if (sockets.has(socket.id)) {
        sockets.delete(socket.id);

        if (sockets.size === 0) {
          chatRooms.delete(roomId);
        } else {
          // Notify others in room
          socket.to(roomId).emit('user_left', {
            username: user?.username,
            roomId
          });
        }
      }
    }

    connectedUsers.delete(socket.id);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    connections: io.engine.clientsCount,
    rooms: chatRooms.size,
    users: connectedUsers.size
  });
});

// Get server info
app.get('/info', (req, res) => {
  res.json({
    server: 'Socket.io Language Learning Server',
    version: '1.0.0',
    connections: io.engine.clientsCount,
    rooms: Array.from(chatRooms.keys()),
    users: Array.from(connectedUsers.values()).map(u => u.username)
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Socket.io server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`ℹ️  Server info: http://localhost:${PORT}/info`);
  console.log(`💡 Frontend should connect to: http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  console.log('🛑 Shutting down server...');
  io.close();
  server.close();
  process.exit(0);
});
