const app = require('./src/app');
const http = require('http');
const socketio = require('socket.io');
const mongoose = require('mongoose');
const timeSync = require('./src/config/timeSync');
const timeService = require('./src/services/timeService');

const server = http.createServer(app);

// Socket.io setup
const io = socketio(server, {
  cors: {
    origin: process.env.FRONTEND_URL || true,
    credentials: true
  }
});

global.io = io;

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.emit('time-sync', {
    serverTime: timeService.now(),
    serverDate: timeService.today(),
    timezone: timeService.getTimezoneInfo()
  });

  socket.on('join', (userId) => {
    if (userId) {
      socket.join(`user-${userId}`);
    }
  });

  socket.on('private-message', (data) => {
    const { to, message } = data;
    io.to(`user-${to}`).emit('private-message', {
      from: socket.userId,
      message,
      timestamp: timeService.now()
    });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n📥 Received ${signal}, shutting down...`);
  
  server.close(async () => {
    console.log('✅ HTTP server closed');
    
    if (global.io) {
      await global.io.close();
      console.log('✅ Socket.io closed');
    }
    
    try {
      await mongoose.connection.close();
      console.log('✅ MongoDB connection closed');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during shutdown:', err);
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.error('⚠️ Forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log('\n=================================');
  console.log(`🚀 ShuleAI Server v1.0.0`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⏰ Time: ${timeService.format(timeService.now(), 'full')}`);
  console.log(`🎓 Term: ${timeService.getCurrentTerm().term} ${timeService.getCurrentTerm().year}`);
  console.log('=================================\n');
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  gracefulShutdown('unhandledRejection');
});
