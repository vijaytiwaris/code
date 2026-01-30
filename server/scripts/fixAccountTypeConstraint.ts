// Script to fix account_type constraint in database
// Run with: npx ts-node server/scripts/fixAccountTypeConstraint.ts

import { query } from '../src/config/database';
import logger from '../src/utils/logger';

async function fixAccountTypeConstraint() {
  try {
    logger.info('Starting account_type constraint fix...');

    // Step 1: Drop existing constraint
    logger.info('Dropping existing constraint...');
    await query(`
      ALTER TABLE users.users_account_info 
      DROP CONSTRAINT IF EXISTS chk_account_type;
    `);
    logger.info('✓ Constraint dropped');

    // Step 2: Add new constraint with seeker and provider
    logger.info('Adding new constraint with seeker and provider...');
    await query(`
      ALTER TABLE users.users_account_info 
      ADD CONSTRAINT chk_account_type 
      CHECK (account_type IN ('seeker', 'provider', 'personal', 'business', 'enterprise'));
    `);
    logger.info('✓ New constraint added');

    // Step 3: Update default value
    logger.info('Updating default value to seeker...');
    await query(`
      ALTER TABLE users.users_account_info 
      ALTER COLUMN account_type SET DEFAULT 'seeker';
    `);
    logger.info('✓ Default value updated');

    // Step 4: Verify the constraint
    logger.info('Verifying constraint...');
    const result = await query(`
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conrelid = 'users.users_account_info'::regclass 
      AND conname = 'chk_account_type';
    `);

    if (result.rows.length > 0) {
      logger.info('✓ Constraint verified:');
      logger.info(`  Name: ${result.rows[0].conname}`);
      logger.info(`  Definition: ${result.rows[0].definition}`);
    }

    logger.info('✅ Account type constraint fix completed successfully!');
    logger.info('');
    logger.info('The database now accepts: seeker, provider, personal, business, enterprise');
    
    process.exit(0);
  } catch (error: any) {
    logger.error('❌ Error fixing account_type constraint:', error);
    logger.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
    });
    process.exit(1);
  }
}

// Run the script
fixAccountTypeConstraint();


