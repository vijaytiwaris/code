/**
 * Database Setup Script
 * 
 * This script reads and executes code.sql to set up the complete database schema.
 * It's idempotent - can be run multiple times safely.
 * 
 * Usage: npm run setup-db or ts-node scripts/setupDatabase.ts
 */

import fs from 'fs';
import path from 'path';
import { connectDatabase, pool } from '../src/config/database';
import logger from '../src/utils/logger';

// Expected schemas from code.sql
const EXPECTED_SCHEMAS = [
  'users',
  'problems',
  'submissions',
  'contests',
  'community',
  'learning',
  'system',
  'admin',
  'interviews',
  'ratings',
];

// Key tables to verify (one per schema)
const KEY_TABLES = {
  users: 'users_credentials',
  problems: 'problems',
  submissions: 'submissions',
  contests: 'contests',
  community: 'discussions',
  learning: 'learning_paths',
  system: 'notifications',
  admin: 'admin_users',
  interviews: 'mock_interviews',
  ratings: 'user_ratings',
};

/**
 * Check if a schema exists
 */
async function schemaExists(schemaName: string): Promise<boolean> {
  try {
    const result = await pool.query(
      `SELECT schema_name 
       FROM information_schema.schemata 
       WHERE schema_name = $1`,
      [schemaName]
    );
    return result.rows.length > 0;
  } catch (error) {
    logger.error(`Error checking schema ${schemaName}:`, error);
    return false;
  }
}

/**
 * Check if a table exists in a schema
 */
async function tableExists(schemaName: string, tableName: string): Promise<boolean> {
  try {
    const result = await pool.query(
      `SELECT table_name 
       FROM information_schema.tables 
       WHERE table_schema = $1 AND table_name = $2`,
      [schemaName, tableName]
    );
    return result.rows.length > 0;
  } catch (error) {
    logger.error(`Error checking table ${schemaName}.${tableName}:`, error);
    return false;
  }
}

/**
 * Verify all schemas exist
 */
async function verifySchemas(): Promise<boolean> {
  logger.info('Verifying schemas...');
  const missingSchemas: string[] = [];

  for (const schema of EXPECTED_SCHEMAS) {
    const exists = await schemaExists(schema);
    if (!exists) {
      missingSchemas.push(schema);
      logger.warn(`Schema '${schema}' not found`);
    } else {
      logger.info(`✅ Schema '${schema}' exists`);
    }
  }

  if (missingSchemas.length > 0) {
    logger.warn(`Missing schemas: ${missingSchemas.join(', ')}`);
    return false;
  }

  logger.info('✅ All schemas verified');
  return true;
}

/**
 * Verify key tables exist
 */
async function verifyTables(): Promise<boolean> {
  logger.info('Verifying key tables...');
  const missingTables: string[] = [];

  for (const [schema, table] of Object.entries(KEY_TABLES)) {
    const exists = await tableExists(schema, table);
    if (!exists) {
      missingTables.push(`${schema}.${table}`);
      logger.warn(`Table '${schema}.${table}' not found`);
    } else {
      logger.info(`✅ Table '${schema}.${table}' exists`);
    }
  }

  if (missingTables.length > 0) {
    logger.warn(`Missing tables: ${missingTables.join(', ')}`);
    return false;
  }

  logger.info('✅ All key tables verified');
  return true;
}

/**
 * Read and execute code.sql file
 */
async function executeCodeSql(): Promise<void> {
  const sqlFilePath = path.join(__dirname, 'database', 'code.sql');

  if (!fs.existsSync(sqlFilePath)) {
    throw new Error(`code.sql file not found at: ${sqlFilePath}`);
  }

  logger.info(`Reading code.sql from: ${sqlFilePath}`);
  const sqlContent = fs.readFileSync(sqlFilePath, 'utf-8');

  // Split SQL into statements (semicolon-separated)
  // Remove comments and empty lines
  const statements = sqlContent
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => {
      // Remove empty statements and comments-only statements
      const cleaned = stmt.replace(/--.*$/gm, '').trim();
      return cleaned.length > 0 && !cleaned.startsWith('--');
    });

  logger.info(`Found ${statements.length} SQL statements to execute`);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let executedCount = 0;
    let errorCount = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip SET search_path statements (they're session-level)
      if (statement.toUpperCase().includes('SET SEARCH_PATH')) {
        continue;
      }

      try {
        await client.query(statement);
        executedCount++;
        
        // Log progress for every 10 statements
        if (executedCount % 10 === 0) {
          logger.info(`Progress: ${executedCount}/${statements.length} statements executed`);
        }
      } catch (error: any) {
        // Ignore "already exists" errors (idempotent)
        if (
          error.code === '42P07' || // duplicate_table
          error.code === '42P16' || // duplicate_object
          error.code === '42710'   // duplicate_object (another variant)
        ) {
          logger.debug(`Statement ${i + 1} skipped (already exists): ${statement.substring(0, 50)}...`);
          executedCount++;
        } else {
          errorCount++;
          logger.error(`Error executing statement ${i + 1}:`, error.message);
          logger.debug(`Failed statement: ${statement.substring(0, 200)}...`);
          
          // Don't fail on non-critical errors, but log them
          if (error.severity === 'ERROR' && !error.message.includes('already exists')) {
            logger.warn(`Non-critical error, continuing...`);
          }
        }
      }
    }

    await client.query('COMMIT');

    logger.info(`✅ SQL execution completed:`);
    logger.info(`   - Executed: ${executedCount} statements`);
    logger.info(`   - Errors (ignored): ${errorCount} statements`);
  } catch (error: any) {
    await client.query('ROLLBACK');
    logger.error('Error executing SQL, transaction rolled back:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Main setup function
 */
async function setupDatabase(): Promise<void> {
  try {
    logger.info('🚀 Starting database setup...');
    logger.info('='.repeat(60));

    // Step 1: Connect to database
    logger.info('Step 1: Connecting to database...');
    await connectDatabase();
    logger.info('✅ Database connected');

    // Step 2: Execute code.sql
    logger.info('\nStep 2: Executing code.sql...');
    await executeCodeSql();
    logger.info('✅ code.sql executed');

    // Step 3: Verify schemas
    logger.info('\nStep 3: Verifying schemas...');
    const schemasOk = await verifySchemas();

    // Step 4: Verify key tables
    logger.info('\nStep 4: Verifying key tables...');
    const tablesOk = await verifyTables();

    // Summary
    logger.info('\n' + '='.repeat(60));
    logger.info('📊 Setup Summary:');
    logger.info(`   - Schemas: ${schemasOk ? '✅ All present' : '⚠️  Some missing'}`);
    logger.info(`   - Tables: ${tablesOk ? '✅ All present' : '⚠️  Some missing'}`);

    if (schemasOk && tablesOk) {
      logger.info('\n✅ Database setup completed successfully!');
    } else {
      logger.warn('\n⚠️  Database setup completed with warnings. Some schemas/tables may be missing.');
      logger.warn('   Please check the logs above for details.');
    }

    logger.info('='.repeat(60));
  } catch (error: any) {
    logger.error('❌ Database setup failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run if executed directly
if (require.main === module) {
  setupDatabase()
    .then(() => {
      logger.info('Setup script completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Setup script failed:', error);
      process.exit(1);
    });
}

export default setupDatabase;

