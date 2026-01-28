import { io, Socket } from 'socket.io-client';
import { showConcurrentApprovalNotification, ConcurrentApprovalEvent } from '../components/ConcurrentApprovalNotification';

class NotificationService {
  private socket: Socket | null = null;
  private pollingInterval: NodeJS.Timeout | null = null;
  private pollingEnabled = false;
  private lastNotificationCheck: string | null = null;

  /**
   * Initialize WebSocket connection
   */
  connect(token: string) {
    try {
      this.socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
        auth: {
          token,
        },
        transports: ['websocket', 'polling'],
      });

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        this.stopPolling();
      });

      this.socket.on('disconnect', () => {
        console.log('WebSocket disconnected, falling back to polling');
        this.startPolling();
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        this.startPolling();
      });

      // Listen for concurrent approval notifications
      this.socket.on('concurrent_approval', (data: ConcurrentApprovalEvent) => {
        showConcurrentApprovalNotification(data);
      });

      // Listen for general workflow notifications
      this.socket.on('workflow_notification', (data: any) => {
        console.log('Workflow notification:', data);
        // Handle other workflow notifications as needed
      });
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      this.startPolling();
    }
  }

  /**
   * Disconnect WebSocket and stop polling
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.stopPolling();
  }

  /**
   * Start polling for notifications (fallback when WebSocket is unavailable)
   */
  private startPolling() {
    if (this.pollingEnabled) return;

    this.pollingEnabled = true;
    this.lastNotificationCheck = new Date().toISOString();

    this.pollingInterval = setInterval(async () => {
      try {
        // Poll for notifications every 5 seconds
        const response = await fetch('/api/notifications/check', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            since: this.lastNotificationCheck,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          this.lastNotificationCheck = new Date().toISOString();

          if (data.notifications && data.notifications.length > 0) {
            data.notifications.forEach((notification: any) => {
              if (notification.type === 'concurrent_approval') {
                showConcurrentApprovalNotification(notification.data);
              }
            });
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 5000); // Poll every 5 seconds
  }

  /**
   * Stop polling for notifications
   */
  private stopPolling() {
    this.pollingEnabled = false;
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  /**
   * Subscribe to application updates
   */
  subscribeToApplication(applicationId: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.emit('subscribe_application', { applicationId });
      this.socket.on(`application_${applicationId}_update`, callback);
    }
  }

  /**
   * Unsubscribe from application updates
   */
  unsubscribeFromApplication(applicationId: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.emit('unsubscribe_application', { applicationId });
      this.socket.off(`application_${applicationId}_update`, callback);
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

export default notificationService;
