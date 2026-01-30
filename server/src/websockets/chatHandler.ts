// WebSocket chat handler

import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '@/utils/encryption';
import { User } from '@/models';
import logger from '@/utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

class ChatHandler {
  private io: SocketIOServer;
  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(io: SocketIOServer) {
    this.io = io;
    this.setupMiddleware();
    this.setupEventHandlers();
  }

  /**
   * Setup authentication middleware
   */
  private setupMiddleware() {
    this.io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = verifyToken(token);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user || !user.isActive) {
          return next(new Error('Invalid or inactive user'));
        }

        socket.userId = user._id.toString();
        socket.user = user.toJSON();
        next();
      } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      this.handleConnection(socket);
    });
  }

  /**
   * Handle new connection
   */
  private handleConnection(socket: AuthenticatedSocket) {
    const userId = socket.userId!;
    const user = socket.user!;

    // Store user connection
    this.connectedUsers.set(userId, socket.id);

    logger.info(`User connected: ${user.email} (${socket.id})`);

    // Join user to their personal room
    socket.join(`user:${userId}`);

    // Notify user is online
    socket.broadcast.emit('user:online', {
      userId,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
    });

    // Handle join room
    socket.on('join:room', (roomId: string) => {
      socket.join(`room:${roomId}`);
      socket.to(`room:${roomId}`).emit('user:joined', {
        userId,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
        },
      });
    });

    // Handle leave room
    socket.on('leave:room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
      socket.to(`room:${roomId}`).emit('user:left', {
        userId,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
        },
      });
    });

    // Handle send message
    socket.on('message:send', (data: any) => {
      this.handleSendMessage(socket, data);
    });

    // Handle typing indicator
    socket.on('typing:start', (data: any) => {
      this.handleTypingStart(socket, data);
    });

    socket.on('typing:stop', (data: any) => {
      this.handleTypingStop(socket, data);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      this.handleDisconnection(socket);
    });
  }

  /**
   * Handle send message
   */
  private handleSendMessage(socket: AuthenticatedSocket, data: any) {
    const { roomId, message, type = 'text' } = data;
    const userId = socket.userId!;
    const user = socket.user!;

    const messageData = {
      id: Date.now().toString(),
      userId,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
      message,
      type,
      timestamp: new Date().toISOString(),
    };

    // Broadcast to room
    this.io.to(`room:${roomId}`).emit('message:received', messageData);

    logger.info(`Message sent in room ${roomId} by ${user.email}`);
  }

  /**
   * Handle typing start
   */
  private handleTypingStart(socket: AuthenticatedSocket, data: any) {
    const { roomId } = data;
    const userId = socket.userId!;
    const user = socket.user!;

    socket.to(`room:${roomId}`).emit('typing:started', {
      userId,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  }

  /**
   * Handle typing stop
   */
  private handleTypingStop(socket: AuthenticatedSocket, data: any) {
    const { roomId } = data;
    const userId = socket.userId!;

    socket.to(`room:${roomId}`).emit('typing:stopped', { userId });
  }

  /**
   * Handle disconnection
   */
  private handleDisconnection(socket: AuthenticatedSocket) {
    const userId = socket.userId!;
    const user = socket.user!;

    // Remove user from connected users
    this.connectedUsers.delete(userId);

    logger.info(`User disconnected: ${user.email} (${socket.id})`);

    // Notify user is offline
    socket.broadcast.emit('user:offline', {
      userId,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  }

  /**
   * Send message to specific user
   */
  public sendToUser(userId: string, event: string, data: any) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  /**
   * Send message to room
   */
  public sendToRoom(roomId: string, event: string, data: any) {
    this.io.to(`room:${roomId}`).emit(event, data);
  }

  /**
   * Broadcast to all connected users
   */
  public broadcast(event: string, data: any) {
    this.io.emit(event, data);
  }

  /**
   * Get connected users count
   */
  public getConnectedUsersCount(): number {
    return this.connectedUsers.size;
  }

  /**
   * Get connected users list
   */
  public getConnectedUsers(): string[] {
    return Array.from(this.connectedUsers.keys());
  }
}

export { ChatHandler };

