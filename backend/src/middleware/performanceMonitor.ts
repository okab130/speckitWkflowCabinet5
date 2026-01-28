import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { AppDataSource } from '../config/database';
import * as os from 'os';

/**
 * Performance Monitoring Middleware
 * 
 * Features:
 * - Track request timing
 * - Log slow queries (>3s)
 * - Monitor database connection pool
 * - Track memory usage
 * - Log performance metrics
 * - Detect performance bottlenecks
 */

interface PerformanceMetrics {
  startTime: number;
  startMemory: NodeJS.MemoryUsage;
  requestId: string;
}

// Store metrics in request object
declare global {
  namespace Express {
    interface Request {
      performanceMetrics?: PerformanceMetrics;
    }
  }
}

/**
 * Generate unique request ID for tracking
 */
const generateRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Performance monitoring middleware
 */
export const performanceMonitor = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestId = generateRequestId();
  const startTime = Date.now();
  const startMemory = process.memoryUsage();
  
  // Store metrics on request
  req.performanceMetrics = {
    startTime,
    startMemory,
    requestId,
  };
  
  // Capture original res.end
  const originalEnd = res.end;
  
  res.end = function (...args: any[]) {
    // Calculate duration
    const duration = Date.now() - startTime;
    const endMemory = process.memoryUsage();
    
    // Calculate memory delta
    const memoryDelta = {
      heapUsed: (endMemory.heapUsed - startMemory.heapUsed) / 1024 / 1024, // Convert to MB
      heapTotal: (endMemory.heapTotal - startMemory.heapTotal) / 1024 / 1024,
      external: (endMemory.external - startMemory.external) / 1024 / 1024,
    };
    
    // Log performance metrics
    const logData = {
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      memory: {
        deltaHeapUsed: `${memoryDelta.heapUsed.toFixed(2)}MB`,
        currentHeapUsed: `${(endMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`,
      },
      dbPool: getDbPoolStatus(),
    };
    
    // Log based on threshold
    if (duration > 3000) {
      logger.warn('Slow Request Detected', logData);
    } else if (duration > 1000) {
      logger.info('Request Performance', logData);
    } else {
      logger.debug('Request Performance', logData);
    }
    
    // Call original end - use type assertion
    return (originalEnd as any).apply(res, args);
  } as any;
  
  next();
};

/**
 * Get database connection pool status
 */
const getDbPoolStatus = (): {
  poolSize: number;
  activeConnections: number;
  idleConnections: number;
} => {
  try {
    if (!AppDataSource.isInitialized) {
      return { poolSize: 0, activeConnections: 0, idleConnections: 0 };
    }
    
    // Access the underlying pool (for PostgreSQL)
    const pool = (AppDataSource.driver as any).pool;
    
    if (!pool) {
      return { poolSize: 0, activeConnections: 0, idleConnections: 0 };
    }
    
    return {
      poolSize: pool._max || 20,
      activeConnections: pool._acquiredQueue?.length || pool._clients?.length || 0,
      idleConnections: pool._availableObjects?.length || 0,
    };
  } catch (error) {
    logger.debug('Could not retrieve pool status', { error: String(error) });
    return { poolSize: 0, activeConnections: 0, idleConnections: 0 };
  }
};

/**
 * Scheduled memory monitoring (run every minute)
 */
export const startMemoryMonitoring = (): NodeJS.Timer => {
  return setInterval(() => {
    const memUsage = process.memoryUsage();
    const systemMemory = os.totalmem();
    const freeMemory = os.freemem();
    
    const heapUsedMb = memUsage.heapUsed / 1024 / 1024;
    const heapTotalMb = memUsage.heapTotal / 1024 / 1024;
    const systemUsedPercent = ((systemMemory - freeMemory) / systemMemory) * 100;
    
    // Log if heap usage exceeds 80% of total heap
    if ((memUsage.heapUsed / memUsage.heapTotal) > 0.8) {
      logger.warn('High Memory Usage', {
        heapUsed: `${heapUsedMb.toFixed(2)}MB`,
        heapTotal: `${heapTotalMb.toFixed(2)}MB`,
        heapPercent: `${((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(1)}%`,
        systemPercent: `${systemUsedPercent.toFixed(1)}%`,
        dbPool: getDbPoolStatus(),
      });
    } else {
      logger.debug('Memory Status', {
        heapUsed: `${heapUsedMb.toFixed(2)}MB`,
        heapTotal: `${heapTotalMb.toFixed(2)}MB`,
        heapPercent: `${((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(1)}%`,
        dbPool: getDbPoolStatus(),
      });
    }
  }, 60000); // Every 60 seconds
};

/**
 * Log slow query threshold configuration
 */
export const SLOW_QUERY_THRESHOLD = 3000; // milliseconds

/**
 * Performance check endpoint (for monitoring)
 */
export const performanceCheckEndpoint = (
  _req: Request,
  res: Response
): void => {
  const memUsage = process.memoryUsage();
  const systemMemory = os.totalmem();
  const freeMemory = os.freemem();
  
  res.json({
    timestamp: new Date().toISOString(),
    memory: {
      heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
      heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
      external: `${(memUsage.external / 1024 / 1024).toFixed(2)}MB`,
      rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)}MB`,
    },
    system: {
      totalMemory: `${(systemMemory / 1024 / 1024).toFixed(2)}MB`,
      freeMemory: `${(freeMemory / 1024 / 1024).toFixed(2)}MB`,
      usedPercent: `${(((systemMemory - freeMemory) / systemMemory) * 100).toFixed(1)}%`,
    },
    database: {
      isConnected: AppDataSource.isInitialized,
      poolStatus: getDbPoolStatus(),
    },
    uptime: `${process.uptime().toFixed(2)}s`,
  });
};

export default {
  performanceMonitor,
  startMemoryMonitoring,
  performanceCheckEndpoint,
  SLOW_QUERY_THRESHOLD,
};
