import { Server } from 'socket.io';
import { env } from './env.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: env.clientUrl, credentials: false },
    maxHttpBufferSize: 100 * 1024,
  });
  io.use(async (socket, next) => {
    try {
      const decoded = verifyAccessToken(socket.handshake.auth?.token);
      const user = await User.findById(decoded.id);
      if (!user || user.isSuspended || decoded.version !== user.tokenVersion) {
        return next(new Error('Authentication required'));
      }
      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch {
      next(new Error('Authentication required'));
    }
  });
  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });
  return io;
};

export const getIO = () => io;
export const disconnectUserSockets = (userId) => {
  if (io && userId) io.in(`user:${userId.toString()}`).disconnectSockets(true);
};

export const emitToUser = (userId, event, payload) => {
  if (!io || !userId) return;
  io.to(`user:${userId.toString()}`).emit(event, payload);
};
