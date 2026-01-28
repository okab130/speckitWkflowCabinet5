import 'reflect-metadata';
import express, { Application } from 'express';
import { createServer } from 'http';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import * as dotenv from 'dotenv';

import { initializeDatabase } from './config/database';
import { initializeSocket } from './config/socket';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Load environment variables
dotenv.config();

// Create Express app
const app: Application = express();
const httpServer = createServer(app);

// Port configuration
const PORT = process.env.PORT || 3001;

/**
 * Configure middleware
 */
const configureMiddleware = (): void => {
  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    })
  );

  // Body parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Cookie parser
  app.use(cookieParser());

  // HTTP request logging
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }
};

/**
 * Configure routes
 */
const configureRoutes = (): void => {
  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // API routes
  const authRoutes = require('./routes/authRoutes').default;
  app.use('/api/auth', authRoutes);
  
  const userRoutes = require('./routes/userRoutes').default;
  app.use('/api/users', userRoutes);
  
  const cabinetRoutes = require('./routes/cabinetRoutes').default;
  app.use('/api/cabinet', cabinetRoutes);
  
  const workflowRoutes = require('./routes/workflowRoutes').default;
  app.use('/api/workflow', workflowRoutes);
  
  const permissionRoutes = require('./routes/permissionRoutes').default;
  app.use('/api/permissions', permissionRoutes);

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);
};

/**
 * Start server
 */
const startServer = async (): Promise<void> => {
  try {
    // Initialize database
    console.info('[Server] Initializing database...');
    await initializeDatabase();

    // Configure middleware
    console.info('[Server] Configuring middleware...');
    configureMiddleware();

    // Initialize Socket.IO
    console.info('[Server] Initializing Socket.IO...');
    initializeSocket(httpServer);

    // Configure routes
    console.info('[Server] Configuring routes...');
    configureRoutes();

    // Start listening
    httpServer.listen(PORT, () => {
      console.info(`[Server] Running on port ${PORT}`);
      console.info(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
      console.info(`[Server] Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.info('[Server] Ready to accept connections');
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const gracefulShutdown = async (): Promise<void> => {
  console.info('[Server] Shutting down gracefully...');

  try {
    // Close HTTP server
    httpServer.close(() => {
      console.info('[Server] HTTP server closed');
    });

    // Close database connection
    const { closeDatabase } = await import('./config/database');
    await closeDatabase();

    console.info('[Server] Shutdown complete');
    process.exit(0);
  } catch (error) {
    console.error('[Server] Error during shutdown:', error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Server] Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown();
});

// Start the server
startServer();

export { app, httpServer };
