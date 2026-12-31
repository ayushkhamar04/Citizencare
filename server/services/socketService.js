const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

// Tracks userId -> Set of socket ids, so we can push events to every tab/
// device a user has open, and so officers auto-join their department room.
const userSockets = new Map();

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(); // allow anonymous connections for public dashboard
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(); // treat as anonymous rather than rejecting the connection
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      if (!userSockets.has(socket.userId)) userSockets.set(socket.userId, new Set());
      userSockets.get(socket.userId).add(socket.id);
    }

    socket.on('join-department', (departmentId) => {
      if (socket.userRole === 'officer' || socket.userRole === 'admin') {
        socket.join(`department:${departmentId}`);
      }
    });

    socket.on('join-public-dashboard', () => {
      socket.join('public-dashboard');
    });

    socket.on('disconnect', () => {
      if (socket.userId && userSockets.has(socket.userId)) {
        userSockets.get(socket.userId).delete(socket.id);
        if (userSockets.get(socket.userId).size === 0) userSockets.delete(socket.userId);
      }
    });
  });

  return io;
}

function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to([...(userSockets.get(String(userId)) || [])]).emit(event, payload);
}

function emitToDepartment(departmentId, event, payload) {
  if (!io) return;
  io.to(`department:${departmentId}`).emit(event, payload);
}

function emitToPublicDashboard(event, payload) {
  if (!io) return;
  io.to('public-dashboard').emit(event, payload);
}

module.exports = { initSocket, emitToUser, emitToDepartment, emitToPublicDashboard };
