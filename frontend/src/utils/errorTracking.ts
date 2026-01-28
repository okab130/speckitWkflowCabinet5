/**
 * Error Tracking Utilities
 * 
 * Features:
 * - Log errors to console
 * - Track error context and stack traces
 * - Prepare for external error tracking service integration
 * - Error categorization and severity levels
 * - Breadcrumb tracking for error context
 */

export type ErrorSeverity = 'debug' | 'info' | 'warning' | 'error' | 'fatal';

export interface ErrorContext {
  userId?: string;
  page?: string;
  action?: string;
  additionalData?: Record<string, any>;
}

export interface ErrorEvent {
  message: string;
  stack?: string;
  severity: ErrorSeverity;
  context?: ErrorContext;
  timestamp: string;
  breadcrumbs: Breadcrumb[];
}

export interface Breadcrumb {
  message: string;
  timestamp: string;
  level: 'log' | 'warning' | 'error' | 'info';
  data?: Record<string, any>;
}

// Global state for error tracking
class ErrorTracker {
  private breadcrumbs: Breadcrumb[] = [];
  private maxBreadcrumbs = 50;
  private context: ErrorContext = {};

  /**
   * Set error context
   */
  setContext(context: Partial<ErrorContext>): void {
    this.context = { ...this.context, ...context };
  }

  /**
   * Add breadcrumb
   */
  addBreadcrumb(message: string, level: Breadcrumb['level'] = 'info', data?: Record<string, any>): void {
    const breadcrumb: Breadcrumb = {
      message,
      timestamp: new Date().toISOString(),
      level,
      data,
    };

    this.breadcrumbs.push(breadcrumb);

    // Keep only recent breadcrumbs
    if (this.breadcrumbs.length > this.maxBreadcrumbs) {
      this.breadcrumbs = this.breadcrumbs.slice(-this.maxBreadcrumbs);
    }

    // Log to console
    const color = level === 'error' ? 'color: red' : level === 'warning' ? 'color: orange' : 'color: blue';
    console.log(`%c[Breadcrumb] ${message}`, color, data);
  }

  /**
   * Clear breadcrumbs
   */
  clearBreadcrumbs(): void {
    this.breadcrumbs = [];
  }

  /**
   * Get breadcrumbs
   */
  getBreadcrumbs(): Breadcrumb[] {
    return [...this.breadcrumbs];
  }

  /**
   * Log error
   */
  logError(error: Error | string, severity: ErrorSeverity = 'error', additionalContext?: ErrorContext): void {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    const errorEvent: ErrorEvent = {
      message,
      stack,
      severity,
      context: { ...this.context, ...additionalContext },
      timestamp: new Date().toISOString(),
      breadcrumbs: this.getBreadcrumbs(),
    };

    // Log to console
    const logLevel = severity === 'fatal' || severity === 'error' ? 'error' : severity === 'warning' ? 'warn' : 'log';
    console[logLevel]('[ErrorTracking]', errorEvent);

    // Send to external service (when configured)
    this.sendToExternalService(errorEvent);
  }

  /**
   * Log debug message
   */
  logDebug(message: string, data?: Record<string, any>): void {
    this.addBreadcrumb(message, 'info', data);
  }

  /**
   * Log warning
   */
  logWarning(message: string, data?: Record<string, any>): void {
    this.addBreadcrumb(message, 'warning', data);
  }

  /**
   * Log application event
   */
  logEvent(message: string, data?: Record<string, any>): void {
    this.addBreadcrumb(message, 'log', data);
  }

  /**
   * Send error to external service
   * This is a placeholder for integration with services like:
   * - Sentry
   * - DataDog
   * - LogRocket
   * - Custom error tracking backend
   */
  private sendToExternalService(errorEvent: ErrorEvent): void {
    // Check if external service is configured
    const externalServiceUrl = process.env.REACT_APP_ERROR_TRACKING_URL;
    
    if (!externalServiceUrl) {
      // Service not configured, only log to console
      return;
    }

    // Send to external service
    try {
      fetch(externalServiceUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorEvent),
      }).catch((err) => {
        console.error('Failed to send error to tracking service:', err);
      });
    } catch (err) {
      console.error('Error sending to tracking service:', err);
    }
  }
}

// Create global error tracker instance
export const errorTracker = new ErrorTracker();

/**
 * React Hook for error tracking
 */
export const useErrorTracking = () => {
  return {
    logError: errorTracker.logError.bind(errorTracker),
    logDebug: errorTracker.logDebug.bind(errorTracker),
    logWarning: errorTracker.logWarning.bind(errorTracker),
    logEvent: errorTracker.logEvent.bind(errorTracker),
    setContext: errorTracker.setContext.bind(errorTracker),
    addBreadcrumb: errorTracker.addBreadcrumb.bind(errorTracker),
    getBreadcrumbs: errorTracker.getBreadcrumbs.bind(errorTracker),
    clearBreadcrumbs: errorTracker.clearBreadcrumbs.bind(errorTracker),
  };
};

/**
 * Setup global error handlers
 */
export const setupGlobalErrorHandlers = (): void => {
  // Unhandled promise rejection
  window.addEventListener('unhandledrejection', (event) => {
    errorTracker.logError(
      event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
      'error'
    );
  });

  // Global error handler
  window.addEventListener('error', (event) => {
    errorTracker.logError(event.error || new Error(event.message), 'error');
  });

  // Log page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      errorTracker.addBreadcrumb('Page hidden', 'log');
    } else {
      errorTracker.addBreadcrumb('Page visible', 'log');
    }
  });
};

export default {
  errorTracker,
  useErrorTracking,
  setupGlobalErrorHandlers,
};
