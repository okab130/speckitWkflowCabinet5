import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config();

// Database configuration options
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'pass',
  database: process.env.DATABASE_NAME || 'postgres',
  schema: process.env.DATABASE_SCHEMA || 'wkflowcab5',
  synchronize: true, // Temporarily enabled for initial schema creation
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn', 'schema'] : ['error'],
  entities: [path.join(__dirname, '../models/**/*.{ts,js}')],
  migrations: [path.join(__dirname, '../migrations/**/*.{ts,js}')],
  subscribers: [],
  maxQueryExecutionTime: 3000, // Log slow queries > 3 seconds
  poolSize: parseInt(process.env.DB_POOL_SIZE || '20', 10),
  extra: {
    max: parseInt(process.env.DB_POOL_SIZE || '20', 10), // Maximum connections in pool
    min: 5, // Minimum connections in pool
    idleTimeoutMillis: 30000, // Idle timeout: 30 seconds
    connectionTimeoutMillis: 5000, // Connection timeout: 5 seconds
    statement_timeout: '30000', // Query timeout: 30 seconds
  },
};

// Create and export data source
export const AppDataSource = new DataSource(dataSourceOptions);

// Get data source function
export const getDataSource = (): DataSource => {
  return AppDataSource;
};

// Initialize database connection
export const initializeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    console.info('[Database] Connection established successfully');
    console.info(`[Database] Schema: ${process.env.DATABASE_SCHEMA || 'wkflowcab5'}`);
  } catch (error) {
    console.error('[Database] Connection failed:', error);
    throw error;
  }
};

// Close database connection
export const closeDatabase = async (): Promise<void> => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.info('[Database] Connection closed');
    }
  } catch (error) {
    console.error('[Database] Error closing connection:', error);
    throw error;
  }
};
