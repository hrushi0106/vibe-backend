import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const userSockets = new Map(); // userId -> Set of socketIds

const setupSocketIO = (io) => {
  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.user.username} (${socket.id})`);

    // Add socket to user's socket set
    if (!userSockets.has(socket.userId)) {
      userSockets.set(socket.userId, new Set());
    }
    userSockets.get(socket.userId).add(socket.id);

    // Join user's personal room
    socket.join(socket.userId);

    // Notify user is online
    socket.broadcast.emit('user:online', {
      userId: socket.userId,
      username: socket.user.username
    });

    // Handle typing indicator
    socket.on('typing:start', ({ recipientId }) => {
      io.to(recipientId).emit('typing:start', {
        userId: socket.userId,
        username: socket.user.username
      });
    });

    socket.on('typing:stop', ({ recipientId }) => {
      io.to(recipientId).emit('typing:stop', {
        userId: socket.userId
      });
    });

    // Handle message read receipt
    socket.on('message:read', ({ messageId, senderId }) => {
      io.to(senderId).emit('message:read', {
        messageId,
        readBy: socket.userId,
        readAt: new Date()
      });
    });

    // Handle video call events
    socket.on('call:initiate', ({ recipientId, offer }) => {
      io.to(recipientId).emit('call:incoming', {
        callerId: socket.userId,
        callerName: socket.user.username,
        offer
      });
    });

    socket.on('call:answer', ({ callerId, answer }) => {
      io.to(callerId).emit('call:answered', {
        answer,
        answeredBy: socket.userId
      });
    });

    socket.on('call:ice-candidate', ({ recipientId, candidate }) => {
      io.to(recipientId).emit('call:ice-candidate', {
        candidate,
        from: socket.userId
      });
    });

    socket.on('call:end', ({ recipientId }) => {
      io.to(recipientId).emit('call:ended', {
        endedBy: socket.userId
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.user.username} (${socket.id})`);

      // Remove socket from user's socket set
      const userSocketSet = userSockets.get(socket.userId);
      if (userSocketSet) {
        userSocketSet.delete(socket.id);
        
        // If user has no more active sockets, remove from map and broadcast offline status
        if (userSocketSet.size === 0) {
          userSockets.delete(socket.userId);
          socket.broadcast.emit('user:offline', {
            userId: socket.userId,
            username: socket.user.username
          });
        }
      }
    });
  });

  console.log('🔌 Socket.IO configured');
};

export default setupSocketIO;
