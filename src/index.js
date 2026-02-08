// Load environment variables FIRST before anything else
require('dotenv').config();

const app = require('./app');
const alertScheduler = require('./scheduler/alertScheduler');
const dataSync = require('./services/dataSync');
const http = require('http');
const socketIO = require('socket.io');

const PORT = process.env.PORT || 5000;
const ENV = process.env.NODE_ENV || 'development';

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

  // Join a chat room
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

    // Notify others
    io.to(roomId).emit('user-joined', {
      username,
      message: `${username} joined the community chat`,
      timestamp: new Date()
    });

    // Send existing messages to new user
    socket.emit('load-messages', messages.get(roomId));
  });

  // Handle chat messages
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
      roomMessages.shift(); // Keep last 100 messages
    }

    // Broadcast to all in room
    io.to(roomId).emit('receive-message', msgObj);
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user-typing', { username });
  });

  // Leave room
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

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`👤 User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 COSMIC WATCH - MISSION CONTROL BACKEND STARTED');
  console.log('='.repeat(60));
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${ENV}`);
  console.log(`🗄️  Database: ${process.env.MONGO_URI || 'NOT configured'}`);
  console.log(`💬 WebSocket (Socket.io) enabled on port ${PORT}`);
  console.log('='.repeat(60));
  
  // Start alert scheduler
  alertScheduler.start();
  console.log('='.repeat(60) + '\n');
  
  // Start NASA data sync (fetch every 30 minutes)
  dataSync.startScheduledSync();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  alertScheduler.stop();
  dataSync.stopScheduledSync();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, shutting down...');
  alertScheduler.stop();
  dataSync.stopScheduledSync();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
