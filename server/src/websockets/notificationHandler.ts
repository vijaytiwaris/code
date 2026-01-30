// WebSocket notification handler

import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '@/utils/encryption';
import { User } from '@/models';
import logger from '@/utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

class NotificationHandler {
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

    logger.info(`User connected for notifications: ${user.email} (${socket.id})`);

    // Join user to their personal notification room
    socket.join(`notifications:${userId}`);

    // Handle subscribe to notification types
    socket.on('subscribe:notifications', (types: string[]) => {
      types.forEach(type => {
        socket.join(`notification:${type}`);
      });
    });

    // Handle unsubscribe from notification types
    socket.on('unsubscribe:notifications', (types: string[]) => {
      types.forEach(type => {
        socket.leave(`notification:${type}`);
      });
    });

    // Handle mark notification as read
    socket.on('notification:read', (notificationId: string) => {
      this.handleMarkAsRead(socket, notificationId);
    });

    // Handle mark all notifications as read
    socket.on('notifications:read-all', () => {
      this.handleMarkAllAsRead(socket);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      this.handleDisconnection(socket);
    });
  }

  /**
   * Handle mark notification as read
   */
  private handleMarkAsRead(socket: AuthenticatedSocket, notificationId: string) {
    const userId = socket.userId!;
    
    // In a real application, you would update the notification status in the database
    logger.info(`Notification ${notificationId} marked as read by user ${userId}`);
    
    // Acknowledge to client
    socket.emit('notification:read-ack', { notificationId });
  }

  /**
   * Handle mark all notifications as read
   */
  private handleMarkAllAsRead(socket: AuthenticatedSocket) {
    const userId = socket.userId!;
    
    // In a real application, you would update all notifications for the user
    logger.info(`All notifications marked as read by user ${userId}`);
    
    // Acknowledge to client
    socket.emit('notifications:read-all-ack');
  }

  /**
   * Handle disconnection
   */
  private handleDisconnection(socket: AuthenticatedSocket) {
    const userId = socket.userId!;
    const user = socket.user!;

    // Remove user from connected users
    this.connectedUsers.delete(userId);

    logger.info(`User disconnected from notifications: ${user.email} (${socket.id})`);
  }

  /**
   * Send notification to specific user
   */
  public sendToUser(userId: string, notification: any) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit('notification:new', notification);
    }
  }

  /**
   * Send notification to all users with specific type
   */
  public sendToType(type: string, notification: any) {
    this.io.to(`notification:${type}`).emit('notification:new', notification);
  }

  /**
   * Send notification to all connected users
   */
  public broadcast(notification: any) {
    this.io.emit('notification:new', notification);
  }

  /**
   * Send system notification
   */
  public sendSystemNotification(message: string, type: 'info' | 'warning' | 'error' = 'info') {
    const notification = {
      id: Date.now().toString(),
      type: 'system',
      message,
      level: type,
      timestamp: new Date().toISOString(),
    };

    this.broadcast(notification);
  }

  /**
   * Send user-specific notification
   */
  public sendUserNotification(userId: string, title: string, message: string, type: string = 'info') {
    const notification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      userId,
      timestamp: new Date().toISOString(),
    };

    this.sendToUser(userId, notification);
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

export { NotificationHandler };

