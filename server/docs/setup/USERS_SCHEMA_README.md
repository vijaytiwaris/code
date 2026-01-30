# Users Schema Setup Guide

## Overview
Yeh SQL file **3 tables** create karta hai ek naye `users` schema me:

1. **`users_credentials`** - Username aur password storage
2. **`users_account_info`** - Account creation information
3. **`users_logging_details`** - Login sessions aur activity logging

## Installation Steps

### Option 1: PostgreSQL Command Line (psql)
```bash
# Database me connect karein
psql -U postgres -d postgres

# SQL file run karein
\i scripts/create-users-schema.sql

# Ya directly:
psql -U postgres -d postgres -f scripts/create-users-schema.sql
```

### Option 2: pgAdmin
1. pgAdmin open karein
2. Database right-click → Query Tool
3. `scripts/create-users-schema.sql` file open karein
4. Execute button click karein

### Option 3: From Application Code
```typescript
import { pool } from '@/config/database';
import fs from 'fs';
import path from 'path';

const setupSchema = async () => {
  const sqlFile = fs.readFileSync(
    path.join(__dirname, '../scripts/create-users-schema.sql'),
    'utf8'
  );
  await pool.query(sqlFile);
};
```

## Schema Structure

### 1. `users.users_credentials`
User authentication credentials:
- `username` - Unique username
- `password_hash` - Bcrypt hashed password
- `email` - Unique email
- `failed_login_attempts` - Security tracking
- `account_locked_until` - Account locking mechanism

### 2. `users.users_account_info`
Account creation aur profile information:
- `user_id` - Foreign key to `users_credentials`
- `first_name`, `last_name` - User names
- `account_status` - active, suspended, deleted
- `account_type` - personal, business, enterprise
- `email_verified`, `phone_verified` - Verification status

### 3. `users.users_logging_details`
Login sessions aur activity logs:
- `user_id` - Foreign key to `users_credentials`
- `login_at`, `logout_at` - Session timestamps
- `ip_address`, `user_agent` - Client information
- `login_status` - success, failed, blocked
- `duration_minutes` - Auto-calculated session duration

## Usage Examples

### Complete User Registration Flow:
```sql
-- Step 1: Create credentials
INSERT INTO users.users_credentials (username, password_hash, email)
VALUES ('john_doe', '$2b$12$hashedpasswordhere', 'john@example.com')
RETURNING id;

-- Step 2: Add account info (use id from step 1)
INSERT INTO users.users_account_info (user_id, first_name, last_name, email_verified)
VALUES ('<user_id_from_step_1>', 'John', 'Doe', true);

-- Step 3: Log initial login
INSERT INTO users.users_logging_details (user_id, ip_address, login_status)
VALUES ('<user_id>', '192.168.1.1', 'success');
```

### Query Active Users:
```sql
SELECT 
    uc.username,
    uc.email,
    uai.first_name,
    uai.last_name,
    uai.account_status,
    uc.created_at as account_created
FROM users.users_credentials uc
JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uai.account_status = 'active';
```

### Get User Login History:
```sql
SELECT 
    login_at,
    logout_at,
    ip_address,
    login_status,
    duration_minutes
FROM users.users_logging_details
WHERE user_id = '<user_id>'
ORDER BY login_at DESC
LIMIT 10;
```

### Update Logout Time (auto-calculates duration):
```sql
UPDATE users.users_logging_details
SET logout_at = CURRENT_TIMESTAMP
WHERE id = '<session_id>';
-- duration_minutes automatically calculated by trigger
```

## Security Features

1. **Password Hashing**: Always store hashed passwords in `password_hash`
2. **Account Locking**: Automatic locking after failed attempts
3. **Session Tracking**: Complete login/logout tracking
4. **Indexes**: Optimized for security queries

## Important Notes

- Schema name is `users` (separate from `public` schema)
- All tables use UUID as primary keys
- Foreign keys have CASCADE delete (user delete hone par related records delete ho jayenge)
- `updated_at` automatically updated via triggers
- `duration_minutes` automatically calculated on logout

## Verification

Schema create hone ke baad verify karein:
```sql
-- Check schema exists
SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'users';

-- Check all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'users';

-- Check table structures
\d users.users_credentials
\d users.users_account_info
\d users.users_logging_details
```





