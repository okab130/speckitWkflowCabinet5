#!/usr/bin/env ts-node
import 'reflect-metadata';
import { initializeDatabase, closeDatabase } from '../config/database';
import { runSeeds } from './index';

/**
 * Seed runner script
 * Usage: npm run seed
 */
const runSeedScript = async (): Promise<void> => {
  try {
    console.info('='.repeat(50));
    console.info('DATABASE SEED SCRIPT');
    console.info('='.repeat(50));
    console.info('');

    // Initialize database
    await initializeDatabase();

    // Run seeds
    await runSeeds();

    console.info('');
    console.info('='.repeat(50));
    console.info('SEED COMPLETED SUCCESSFULLY');
    console.info('='.repeat(50));

    // Close database connection
    await closeDatabase();

    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('='.repeat(50));
    console.error('SEED FAILED');
    console.error('='.repeat(50));
    console.error(error);

    await closeDatabase();
    process.exit(1);
  }
};

runSeedScript();
