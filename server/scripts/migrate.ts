// Database migration script (PostgreSQL)

import { connectDatabase } from '../src/config/database';
import createUsersTable from './createUsersTable';
import logger from '../src/utils/logger';

const runMigrations = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();

    logger.info('Running database migrations...');

    // Create users table
    await createUsersTable();

    logger.info('Database migrations completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Database migration failed:', error);
    process.exit(1);
  }
};

runMigrations();
