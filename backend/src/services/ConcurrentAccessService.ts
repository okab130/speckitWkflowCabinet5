import { EventEmitter } from 'events';

export interface ConcurrentAccessNotification {
  applicationId: string;
  actorEmail: string;
  action: string;
  timestamp: Date;
}

/**
 * Service to detect and notify concurrent approval attempts
 * In production, this would use WebSocket or Redis pub/sub
 * For pilot, we'll use EventEmitter for in-memory notifications
 */
export class ConcurrentAccessService extends EventEmitter {
  private static instance: ConcurrentAccessService;
  private activeUsers: Map<string, Set<string>> = new Map(); // applicationId -> Set of userEmails

  private constructor() {
    super();
  }

  static getInstance(): ConcurrentAccessService {
    if (!ConcurrentAccessService.instance) {
      ConcurrentAccessService.instance = new ConcurrentAccessService();
    }
    return ConcurrentAccessService.instance;
  }

  /**
   * Register user viewing/processing an application
   */
  registerUserAccess(applicationId: string, userEmail: string): void {
    if (!this.activeUsers.has(applicationId)) {
      this.activeUsers.set(applicationId, new Set());
    }

    const users = this.activeUsers.get(applicationId)!;
    users.add(userEmail);

    // Notify other users viewing the same application
    this.notifyOtherUsers(applicationId, userEmail, 'viewing');
  }

  /**
   * Unregister user from application
   */
  unregisterUserAccess(applicationId: string, userEmail: string): void {
    const users = this.activeUsers.get(applicationId);
    if (users) {
      users.delete(userEmail);
      if (users.size === 0) {
        this.activeUsers.delete(applicationId);
      }
    }
  }

  /**
   * Notify when an application is processed
   */
  notifyApplicationProcessed(
    applicationId: string,
    actorEmail: string,
    action: string
  ): void {
    const notification: ConcurrentAccessNotification = {
      applicationId,
      actorEmail,
      action,
      timestamp: new Date(),
    };

    // Emit event for all active users on this application
    this.emit(`application:${applicationId}`, notification);

    // Also emit a global event for polling clients
    this.emit('application:processed', notification);
  }

  /**
   * Get active users for an application
   */
  getActiveUsers(applicationId: string): string[] {
    const users = this.activeUsers.get(applicationId);
    return users ? Array.from(users) : [];
  }

  /**
   * Subscribe to application updates
   */
  subscribeToApplication(
    applicationId: string,
    callback: (notification: ConcurrentAccessNotification) => void
  ): void {
    this.on(`application:${applicationId}`, callback);
  }

  /**
   * Unsubscribe from application updates
   */
  unsubscribeFromApplication(
    applicationId: string,
    callback: (notification: ConcurrentAccessNotification) => void
  ): void {
    this.off(`application:${applicationId}`, callback);
  }

  /**
   * Get recent notifications for an application
   */
  private notificationHistory: Map<string, ConcurrentAccessNotification[]> = new Map();

  getRecentNotifications(applicationId: string, since: Date): ConcurrentAccessNotification[] {
    const notifications = this.notificationHistory.get(applicationId) || [];
    return notifications.filter((n) => n.timestamp > since);
  }

  /**
   * Store notification in history (keep last 100)
   * Note: Kept for future enhancement
   * @ts-ignore
   */
  // private storeNotification(notification: ConcurrentAccessNotification): void {
  //   const appId = notification.applicationId;
  //   if (!this.notificationHistory.has(appId)) {
  //     this.notificationHistory.set(appId, []);
  //   }
  //
  //   const notifications = this.notificationHistory.get(appId)!;
  //   notifications.push(notification);
  //
  //   // Keep only last 100 notifications
  //   if (notifications.length > 100) {
  //     notifications.shift();
  //   }
  // }

  /**
   * Notify other users viewing the same application
   */
  private notifyOtherUsers(
    applicationId: string,
    userEmail: string,
    action: string
  ): void {
    const users = this.getActiveUsers(applicationId);
    if (users.length > 1) {
      // Multiple users are viewing this application
      const notification: ConcurrentAccessNotification = {
        applicationId,
        actorEmail: userEmail,
        action: `${action}`,
        timestamp: new Date(),
      };

      this.emit(`application:${applicationId}:concurrent`, notification);
    }
  }
}
