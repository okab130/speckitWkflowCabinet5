import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { verifyToken } from '../utils/jwt';

let io: SocketIOServer | null = null;

/**
 * Initialize Socket.IO server
 * @param httpServer HTTP server instance
 */
export const initializeSocket = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Authentication middleware for Socket.IO
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return next(new Error('Invalid token'));
      }

      // Attach user info to socket
      socket.data.user = decoded;
      next();
    } catch (error) {
      console.error('[Socket.IO] Authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const user = socket.data.user;
    console.info(`[Socket.IO] User connected: ${user.email} (${socket.id})`);

    // Join user-specific room
    socket.join(`user:${user.userId}`);

    // Join role-specific rooms if applicable
    if (user.permissions) {
      user.permissions.forEach((permission: string) => {
        socket.join(`permission:${permission}`);
      });
    }

    // Handle disconnection
    socket.on('disconnect', () => {
      console.info(`[Socket.IO] User disconnected: ${user.email} (${socket.id})`);
    });

    // Join workflow application room
    socket.on('join-workflow', (applicationId: string) => {
      socket.join(`workflow:${applicationId}`);
      console.info(`[Socket.IO] User ${user.email} joined workflow:${applicationId}`);
    });

    // Leave workflow application room
    socket.on('leave-workflow', (applicationId: string) => {
      socket.leave(`workflow:${applicationId}`);
      console.info(`[Socket.IO] User ${user.email} left workflow:${applicationId}`);
    });
  });

  console.info('[Socket.IO] Server initialized');
  return io;
};

/**
 * Get Socket.IO server instance
 */
export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initializeSocket first.');
  }
  return io;
};

/**
 * Emit approval notification to workflow room
 * @param applicationId Workflow application ID
 * @param data Notification data
 */
export const emitApprovalNotification = (
  applicationId: string,
  data: {
    action: string;
    status: string;
    actorEmail: string;
    timestamp: Date;
    comment?: string;
  }
): void => {
  try {
    if (!io) {
      console.warn('[Socket.IO] Cannot emit notification - Socket.IO not initialized');
      return;
    }

    io.to(`workflow:${applicationId}`).emit('approval-notification', {
      applicationId,
      ...data,
    });

    console.info(
      `[Socket.IO] Emitted approval notification for workflow:${applicationId}`
    );
  } catch (error) {
    console.error('[Socket.IO] Error emitting notification:', error);
  }
};

/**
 * Emit user-specific notification
 * @param userId User ID
 * @param event Event name
 * @param data Event data
 */
export const emitToUser = (userId: string, event: string, data: any): void => {
  try {
    if (!io) {
      console.warn('[Socket.IO] Cannot emit notification - Socket.IO not initialized');
      return;
    }

    io.to(`user:${userId}`).emit(event, data);
    console.info(`[Socket.IO] Emitted ${event} to user:${userId}`);
  } catch (error) {
    console.error('[Socket.IO] Error emitting to user:', error);
  }
};
