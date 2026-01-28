import { AppDataSource } from './src/config/database';
import * as dotenv from 'dotenv';
dotenv.config();

async function resetMigrations() {
  let source: any = null;
  try {
    source = AppDataSource;
    await source.initialize();
    console.log('Connected to database');
    
    const schema = process.env.DATABASE_SCHEMA || 'wkflowcab5';
    
    // Delete all migration records
    const deleteQuery = `DELETE FROM "${schema}"."migrations"`;
    await source.query(deleteQuery);
    console.log('Migration records cleared');
    
    // Also delete the schema and recreate it
    await source.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await source.query(`CREATE SCHEMA "${schema}"`);
    console.log('Schema reset complete');
    
    await source.destroy();
    process.exit(0);
  } catch (error: any) {
    console.log('Info:', error.message || error);
    if (source && source.isInitialized) await source.destroy();
    process.exit(0);
  }
}

resetMigrations();
