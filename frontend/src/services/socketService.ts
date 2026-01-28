import { io, Socket } from 'socket.io-client';

type NotificationHandler = (notification: any) => void;

class SocketService {
  private socket: Socket | null = null;
  private connected: boolean = false;
  private notificationHandlers: Set<NotificationHandler> = new Set();
  private pollingInterval: NodeJS.Timeout | null = null;
  private pollingEnabled: boolean = false;

  /**
   * Connect to Socket.io server
   */
  connect(): void {
    if (this.socket) {
      console.log('[Socket] Already connected');
      return;
    }

    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';

    console.log('[Socket] Connecting to:', socketUrl);

    this.socket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Connection events
    this.socket.on('connect', () => {
      console.log('[Socket] Connected successfully');
      this.connected = true;
      this.stopPolling(); // Stop polling if WebSocket connection succeeds
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      this.connected = false;
      
      // Fallback to polling on disconnect
      if (!this.pollingEnabled) {
        console.log('[Socket] Falling back to polling');
        this.startPolling();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error);
      
      // Fallback to polling on connection failure
      if (!this.pollingEnabled) {
        console.log('[Socket] Connection failed, falling back to polling');
        this.startPolling();
      }
    });

    // Listen for approval notifications
    this.socket.on('approval_notification', (notification: any) => {
      console.log('[Socket] Received approval notification:', notification);
      this.notifyHandlers(notification);
    });

    // Listen for workflow notifications
    this.socket.on('workflow_notification', (notification: any) => {
      console.log('[Socket] Received workflow notification:', notification);
      this.notifyHandlers(notification);
    });
  }

  /**
   * Disconnect from Socket.io server
   */
  disconnect(): void {
    if (this.socket) {
      console.log('[Socket] Disconnecting');
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
    this.stopPolling();
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * Subscribe to notifications
   */
  onNotification(handler: NotificationHandler): () => void {
    this.notificationHandlers.add(handler);
    
    // Return unsubscribe function
    return () => {
      this.notificationHandlers.delete(handler);
    };
  }

  /**
   * Notify all registered handlers
   */
  private notifyHandlers(notification: any): void {
    this.notificationHandlers.forEach(handler => {
      try {
        handler(notification);
      } catch (error) {
        console.error('[Socket] Error in notification handler:', error);
      }
    });
  }

  /**
   * Start polling as fallback mechanism (5-second interval)
   */
  private startPolling(): void {
    if (this.pollingInterval) {
      return; // Already polling
    }

    console.log('[Socket] Starting polling fallback (5s interval)');
    this.pollingEnabled = true;

    this.pollingInterval = setInterval(async () => {
      try {
        // Attempt to reconnect WebSocket
        if (!this.connected && this.socket) {
          this.socket.connect();
        }

        // In a real implementation, you would also fetch notifications via REST API
        // For now, we just log that polling is active
        if (import.meta.env.DEV) {
          console.log('[Socket] Polling check (WebSocket still disconnected)');
        }
      } catch (error) {
        console.error('[Socket] Polling error:', error);
      }
    }, 5000);
  }

  /**
   * Stop polling fallback
   */
  private stopPolling(): void {
    if (this.pollingInterval) {
      console.log('[Socket] Stopping polling fallback');
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      this.pollingEnabled = false;
    }
  }

  /**
   * Emit an event to the server
   */
  emit(event: string, data?: any): void {
    if (this.socket && this.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('[Socket] Cannot emit, not connected:', event);
    }
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;
