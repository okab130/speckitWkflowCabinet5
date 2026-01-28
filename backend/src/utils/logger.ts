import winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Winston Logger Configuration
 * 
 * Features:
 * - Console output for development/debugging
 * - File output for production logging (daily rotation)
 * - Structured JSON logging
 * - Log levels: error, warn, info, debug
 * - Timestamps and correlation IDs
 */
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'approval-workflow-cabinet' },
  transports: [
    // Error logs
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 30, // Keep 30 days of logs
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
    }),
    // All logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 30,
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
    }),
  ],
});

// Console transport for development/debugging
if (process.env.NODE_ENV === 'development') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, stack, ...meta }) => {
          const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
          return `${timestamp} [${level}]: ${message}${stack ? '\n' + stack : ''} ${metaStr}`;
        })
      ),
    })
  );
}

/**
 * Logger convenience methods
 */
export const logError = (message: string, error?: Error | unknown): void => {
  if (error instanceof Error) {
    logger.error(message, { stack: error.stack, error: error.message });
  } else {
    logger.error(message, { error });
  }
};

export const logWarn = (message: string, data?: unknown): void => {
  logger.warn(message, data);
};

export const logInfo = (message: string, data?: unknown): void => {
  logger.info(message, data);
};

export const logDebug = (message: string, data?: unknown): void => {
  logger.debug(message, data);
};

export default logger;
