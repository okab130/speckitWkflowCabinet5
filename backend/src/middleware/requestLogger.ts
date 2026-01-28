import morgan, { StreamOptions } from 'morgan';
import { logger } from '../utils/logger';

/**
 * Morgan Request Logger Configuration
 * 
 * Features:
 * - HTTP request/response logging
 * - Request timing and performance metrics
 * - Status code tracking
 * - Method and URL logging
 * - Response size tracking
 * - User-Agent and IP tracking
 */

// Custom stream for Morgan to write to Winston logger
const stream: StreamOptions = {
  write: (message: string) => {
    // Remove trailing newline
    const logMessage = message.trim();
    
    // Parse and log as structured data
    // Morgan format: :method :url :status :response-time ms
    const parts = logMessage.match(/(\w+)\s+(.+?)\s+(\d{3})\s+(\d+(?:\.\d+)?)\s+ms/);
    
    if (parts) {
      const [, method, url, status, responseTime] = parts;
      const statusNum = parseInt(status, 10);
      
      logger.info('HTTP Request', {
        method,
        url,
        status: statusNum,
        responseTime: parseFloat(responseTime),
        timestamp: new Date().toISOString(),
      });
    } else {
      logger.debug('HTTP Log', { message: logMessage });
    }
  },
};

// Custom Morgan format combining standard and custom tokens
const morganFormat = ':method :url :status :response-time ms - :res[content-length] bytes - :remote-addr - :user-agent';

/**
 * Create configured Morgan middleware
 */
export const requestLogger = morgan(morganFormat, {
  stream,
  skip: (req: any, _res) => {
    // Skip health checks and static assets
    if (req.path === '/health' || req.path === '/favicon.ico') {
      return true;
    }
    return false;
  },
});

export default requestLogger;
