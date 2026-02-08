require("dotenv").config();

const app = require('./src/app');
const http = require('http');
const socketIO = require('socket.io');

const PORT = process.env.PORT || 5000;

// Create HTTP server with Socket.io
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Store active chat rooms and messages
const chatRooms = new Map();
const messages = new Map();

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log(`👤 User connected: ${socket.id}`);

  socket.on('join-room', (data) => {
    const { roomId, username } = data;
    socket.join(roomId);
    
    if (!chatRooms.has(roomId)) {
      chatRooms.set(roomId, []);
    }
    
    const users = chatRooms.get(roomId);
    users.push({ id: socket.id, username });
    chatRooms.set(roomId, users);

    if (!messages.has(roomId)) {
      messages.set(roomId, []);
    }

    io.to(roomId).emit('user-joined', {
      username,
      message: `${username} joined the community chat`,
      timestamp: new Date()
    });

    socket.emit('load-messages', messages.get(roomId));
  });

  socket.on('send-message', (data) => {
    const { roomId, username, message } = data;
    const msgObj = {
      username,
      message,
      timestamp: new Date(),
      id: socket.id
    };

    if (!messages.has(roomId)) {
      messages.set(roomId, []);
    }

    const roomMessages = messages.get(roomId);
    roomMessages.push(msgObj);
    if (roomMessages.length > 100) {
      roomMessages.shift();
    }

    io.to(roomId).emit('receive-message', msgObj);
  });

  socket.on('typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user-typing', { username });
  });

  socket.on('leave-room', (data) => {
    const { roomId, username } = data;
    socket.leave(roomId);

    if (chatRooms.has(roomId)) {
      const users = chatRooms.get(roomId).filter(u => u.id !== socket.id);
      if (users.length === 0) {
        chatRooms.delete(roomId);
        messages.delete(roomId);
      } else {
        chatRooms.set(roomId, users);
      }
    }

    io.to(roomId).emit('user-left', {
      username,
      message: `${username} left the chat`,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', () => {
    console.log(`👤 User disconnected: ${socket.id}`);
  });
});

// Server listen
server.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 COSMIC WATCH - MISSION CONTROL BACKEND STARTED');
  console.log('='.repeat(60));
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗄️  Database: ${process.env.MONGO_URI ? 'MongoDB Atlas Connected' : 'NOT configured'}`);
  console.log(`💬 WebSocket (Socket.io) enabled on port ${PORT}`);
  console.log('='.repeat(60) + '\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
